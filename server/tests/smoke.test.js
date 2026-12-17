const assert = require('assert');
const http = require('http');

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_for_smoke_verification_only';
process.env.NODE_ENV = 'test';

const app = require('../app');
const { getAllowedOrigins } = require('../config/cors');
const connectDB = require('../config/db');
const { sendEmailSafe } = require('../services/emailService');
const { sortCoursesServiceNowFirst, SERVICENOW_ALL_MODULES } = require('../utils/helpers');
const Enrollment = require('../models/Enrollment');
const BlogPost = require('../models/BlogPost');
const mongoose = require('mongoose');

function request(server, method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: addr.port,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(data);
          } catch {
            // non-JSON
          }
          resolve({ status: res.statusCode, headers: res.headers, body: json, raw: data });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('Running HelperImmerse Backend Security & Integration Smoke Tests...');

  // 1. Verify CORS origin whitelist behavior
  const origins = getAllowedOrigins();
  assert(origins.includes('http://localhost:5173'), 'Localhost frontend must be allowed by CORS');

  // 2. Verify MongoDB connector rejects placeholder db_password (no silent in-memory fallback)
  process.env.MONGODB_URI =
    'mongodb+srv://laxmihelperimmerse_db_user:db_password@cluster0.s88wkhp.mongodb.net/helperimmerse?retryWrites=true&w=majority&appName=Cluster0';
  let rejectedPlaceholder = false;
  try {
    await connectDB();
  } catch (err) {
    rejectedPlaceholder = err.message.includes('db_password');
  }
  assert(rejectedPlaceholder, 'connectDB must reject placeholder db_password without silent fallback');

  // 3. Verify Email service does not crash when EMAIL_PASSWORD is empty
  process.env.EMAIL_PASSWORD = '';
  const emailRes = await sendEmailSafe({ to: 'test@example.com', subject: 'Smoke Test', html: '<p>Hi</p>' });
  assert.strictEqual(emailRes.sent, false, 'Email service should gracefully skip when unconfigured');

  // 4. Spin up Express server transiently to test live HTTP endpoints, CORS preflight & auth guards
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });

  try {
    // Health endpoint
    const health = await request(server, 'GET', '/api/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.body.service, 'HelperImmerse API');

    // CORS preflight for localhost:5173
    const preflight = await request(server, 'OPTIONS', '/api/auth/login', {
      Origin: 'http://localhost:5173',
      'Access-Control-Request-Method': 'POST',
    });
    assert.strictEqual(preflight.status, 204);
    assert.strictEqual(preflight.headers['access-control-allow-origin'], 'http://localhost:5173');
    assert.strictEqual(preflight.headers['access-control-allow-credentials'], 'true');

    // Disallowed origin rejected
    const badCors = await request(server, 'GET', '/api/health', { Origin: 'https://evil-site.example' });
    assert.strictEqual(badCors.status, 403);

    // Unauthenticated requests to protected dashboards must return 503 (DB not connected) or 401 when DB is connected.
    // Note: DB middleware returns 503 before route auth when MONGODB_URI is placeholder; let's verify exact response shape.
    const studentDash = await request(server, 'GET', '/api/student/dashboard');
    assert([401, 503].includes(studentDash.status), `Expected 401 or 503, got ${studentDash.status}`);
    assert.strictEqual(studentDash.body.success, false);

    const empCourseContent = await request(server, 'GET', `/api/employee/courses/${new mongoose.Types.ObjectId()}/content`);
    assert([401, 503].includes(empCourseContent.status), `Expected 401 or 503, got ${empCourseContent.status}`);
    assert.strictEqual(empCourseContent.body.success, false);

    // 5. Verify ServiceNow #1 course prioritization & All-Modules coverage
    assert(SERVICENOW_ALL_MODULES.length >= 10, 'ServiceNow module catalog must cover all major modules beyond ITSM/ITOM/CMDB');
    const sorted = sortCoursesServiceNowFirst([
      { title: 'Full-Stack MERN Development' },
      { title: 'Graphic Designing & Branding' },
      { title: 'ServiceNow All Modules Mastery' },
    ]);
    assert.strictEqual(sorted[0].title, 'ServiceNow All Modules Mastery', 'ServiceNow course must sort #1 first');

    // 6. Verify Enrollment schema accepts employee free course assignments (student null)
    const empEnrollment = new Enrollment({
      employee: new mongoose.Types.ObjectId(),
      course: new mongoose.Types.ObjectId(),
      isFreeEmployeeAccess: true,
      accessStatus: 'active',
    });
    await empEnrollment.validate();

    // 7. Verify BlogPost schema & protected Admin Blog route auth gate
    const adminBlogsRes = await request(server, 'GET', '/api/admin/blogs');
    assert([401, 503].includes(adminBlogsRes.status), `Expected 401 or 503 on /api/admin/blogs, got ${adminBlogsRes.status}`);

    const sampleBlog = new BlogPost({
      heading: 'ServiceNow All Modules Guide',
      title: 'ServiceNow All Modules Guide',
      slug: 'servicenow-all-modules-guide',
      metaDescription: 'Complete guide covering ITSM, ITOM, CMDB, HAM, SAM, HRSD and SecOps.',
      content: '## Overview\nComprehensive ServiceNow training.',
    });
    await sampleBlog.validate();

    console.log('ALL BACKEND SMOKE TESTS PASSED!');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

runTests().catch((err) => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
