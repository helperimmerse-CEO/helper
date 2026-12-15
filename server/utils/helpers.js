const crypto = require('crypto');

function generateCode(prefix) {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-4);
  return `${prefix}-${stamp}${rand}`;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getPagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function sanitizeHttpUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

const SERVICENOW_ALL_MODULES = [
  'ITSM (Incident, Problem, Change, Request)',
  'ITOM (Discovery, Service Mapping, Event Mgmt)',
  'CMDB & CSDM',
  'HAM (Hardware Asset Management)',
  'SAM (Software Asset Management)',
  'SPM / ITBM (Strategic Portfolio Management)',
  'CSM (Customer Service Management)',
  'HRSD (HR Service Delivery)',
  'SecOps (Security Operations)',
  'IRM / GRC',
  'Flow Designer, IntegrationHub & Scripting',
  'Service Portal & UI Builder',
  'Custom Scoped App Development',
];

function isServiceNowCourse(course) {
  const title = String(course?.title || '');
  const categoryName = String(course?.category?.name || '');
  return /servicenow/i.test(title) || /servicenow/i.test(categoryName);
}

function sortCoursesServiceNowFirst(courses = []) {
  return [...courses].sort((a, b) => {
    const aIsSn = isServiceNowCourse(a) ? 0 : 1;
    const bIsSn = isServiceNowCourse(b) ? 0 : 1;
    if (aIsSn !== bIsSn) return aIsSn - bIsSn;
    return 0;
  });
}

module.exports = {
  generateCode,
  slugify,
  getPagination,
  sanitizeHttpUrl,
  SERVICENOW_ALL_MODULES,
  isServiceNowCourse,
  sortCoursesServiceNowFirst,
};
