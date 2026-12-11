const CourseCategory = require('../models/CourseCategory');
const Course = require('../models/Course');
const CourseNote = require('../models/CourseNote');
const RecordedLecture = require('../models/RecordedLecture');
const LiveClass = require('../models/LiveClass');
const FileAsset = require('../models/FileAsset');
const Service = require('../models/Service');
const Job = require('../models/Job');
const PortfolioProject = require('../models/PortfolioProject');
const AdminSetting = require('../models/AdminSetting');

/**
 * Generates a valid standalone PDF buffer (PDF-1.4) so paid students have immediate
 * downloadable PDF study notes even before an admin uploads additional custom PDFs.
 */
function createSamplePdfBuffer(title, lines) {
  const safeText = (str) => String(str).replace(/[()\\]/g, '\\$&');
  const contentLines = [
    'BT',
    '/F1 16 Tf',
    '50 750 Td',
    `(${safeText(title)}) Tj`,
    '/F1 11 Tf',
    '0 -28 Td',
    '(HelperImmerse Academy - Protected Student Study Notes) Tj',
    '0 -24 Td',
    ...lines.flatMap((line) => [`(${safeText(line)}) Tj`, '0 -18 Td']),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj',
    `4 0 obj << /Length ${Buffer.byteLength(contentLines, 'utf8')} >> stream\n${contentLines}\nendstream endobj`,
    '5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj + '\n';
  }
  const xrefPos = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, 'utf8');
}

async function upsertBySlug(Model, doc) {
  return Model.findOneAndUpdate(
    { slug: doc.slug },
    { $setOnInsert: doc },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
}

let activeSeedingPromise = null;

async function runSeedCatalog() {
  await AdminSetting.findOneAndUpdate(
    { key: 'site_settings' },
    { $setOnInsert: { key: 'site_settings' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const serviceCount = await Service.countDocuments();
  if (serviceCount === 0) {
    const serviceSeeds = [
      {
        title: 'Custom Software Development',
        slug: 'custom-software-development',
        category: 'Engineering',
        shortDescription: 'End-to-end enterprise software architecture, clean APIs, and scalable cloud-ready applications.',
        fullDescription:
          'We design and build maintainable software systems tailored to enterprise workflows, operational automation, and multi-tenant SaaS requirements.',
        deliverables: ['System Architecture Blueprint', 'Production Codebase', 'Automated QA & Security Audit', 'Deployment Runbook'],
        technologies: ['Node.js', 'React', 'MongoDB Atlas', 'Express', 'REST APIs'],
        iconName: 'Code2',
        orderIndex: 1,
      },
      {
        title: 'Web Application Development',
        slug: 'web-application-development',
        category: 'Web Platforms',
        shortDescription: 'High-performance MERN web applications with responsive design, RBAC portals, and real-time analytics.',
        fullDescription:
          'Modern single-page applications and role-based enterprise portals engineered with React, Tailwind CSS, and Node.js.',
        deliverables: ['Responsive UI/UX', 'Role-Based Dashboards', 'JWT Security Layer', 'Vercel / Cloud Deployment'],
        technologies: ['React.js', 'Vite', 'Tailwind CSS', 'Express.js', 'MongoDB'],
        iconName: 'Globe',
        orderIndex: 2,
      },
      {
        title: 'API Development & Integrations',
        slug: 'api-development-integrations',
        category: 'Backend & Integration',
        shortDescription: 'Secure RESTful APIs, third-party system integrations, webhook pipelines, and data governance.',
        fullDescription:
          'Hardened Express REST APIs with express-validator, rate limiting, structured error handling, and enterprise system connectors.',
        deliverables: ['OpenAPI Specification', 'Authenticated Endpoints', 'Rate-Limited Gateway', 'Integration Tests'],
        technologies: ['Express.js', 'JWT', 'REST', 'MongoDB Atlas', 'Nodemailer'],
        iconName: 'Workflow',
        orderIndex: 3,
      },
      {
        title: 'ServiceNow Development (ITSM / ITOM)',
        slug: 'servicenow-development',
        category: 'ServiceNow',
        shortDescription: 'ServiceNow ITSM workflows, ITOM Discovery, CMDB IRE optimization, and enterprise portal customization.',
        fullDescription:
          'Certified ServiceNow implementation covering Incident, Problem, Change, Service Catalog, Discovery, MID Servers, and CMDB health.',
        deliverables: ['ITSM Workflow Automation', 'CMDB & IRE Governance', 'Service Portal Widgets', 'MID Server & Discovery Tuning'],
        technologies: ['ServiceNow ITSM', 'ServiceNow ITOM', 'CMDB', 'Discovery', 'Flow Designer'],
        iconName: 'Layers',
        orderIndex: 4,
      },
      {
        title: 'IT Consulting & Architecture Advisory',
        slug: 'it-consulting-advisory',
        category: 'Advisory',
        shortDescription: 'Technical audits, cloud migration roadmaps, security hardening, and digital transformation strategy.',
        fullDescription:
          'Pragmatic engineering leadership to modernize legacy stacks, reduce cloud spend, and align delivery teams.',
        deliverables: ['Technical Due Diligence', 'Architecture Roadmap', 'Security Hardening Plan', 'Team Enablement'],
        technologies: ['Cloud Architecture', 'Security', 'MERN', 'ServiceNow'],
        iconName: 'ShieldCheck',
        orderIndex: 5,
      },
      {
        title: 'Managed Technical Support',
        slug: 'managed-technical-support',
        category: 'Support',
        shortDescription: 'Dedicated L2/L3 application support, SLA incident management, and continuous platform maintenance.',
        fullDescription:
          'Reliable post-launch operations with ticket tracking, proactive monitoring, bug resolution, and release management.',
        deliverables: ['SLA Incident Triage', 'Root Cause Analysis', 'Patch Management', 'Monthly Health Reports'],
        technologies: ['SLA Operations', 'Monitoring', 'Node.js', 'ServiceNow'],
        iconName: 'Headphones',
        orderIndex: 6,
      },
    ];
    for (const s of serviceSeeds) {
      await upsertBySlug(Service, s);
    }
  }

  let courses = await Course.find({ isDeleted: false });
  if (courses.length === 0) {
    const categorySeeds = [
      { name: 'ServiceNow ITSM & Admin', slug: 'servicenow-itsm', description: 'Enterprise IT Service Management, Flow Designer, and Scripting.' },
      { name: 'ServiceNow ITOM & CMDB', slug: 'servicenow-itom', description: 'Discovery, MID Servers, Event Management, and CMDB IRE.' },
      { name: 'Full-Stack MERN Engineering', slug: 'mern-fullstack', description: 'Production MongoDB, Express, React, and Node.js systems.' },
    ];

    const categories = [];
    for (const cat of categorySeeds) {
      const existing = await CourseCategory.findOne({ $or: [{ slug: cat.slug }, { name: cat.name }] });
      if (existing) {
        if (existing.isDeleted) {
          existing.isDeleted = false;
          existing.isActive = true;
          await existing.save();
        }
        categories.push(existing);
      } else {
        categories.push(await upsertBySlug(CourseCategory, cat));
      }
    }

    const courseSeeds = [
      {
        title: 'ServiceNow ITSM & Developer Mastery',
        slug: 'servicenow-itsm-developer-mastery',
        category: categories[0]._id,
        shortDescription: 'Master Incident, Problem, Change, Catalog, Business Rules, GlideRecord, and Flow Designer with real projects.',
        description:
          'A comprehensive career-ready ServiceNow ITSM & Developer program covering platform administration, client/server scripting, REST integrations, SLA definitions, and two end-to-end capstone implementations.',
        level: 'All Levels',
        duration: '10 Weeks',
        price: 0,
        priceLabel: 'To Be Discussed',
        instructorName: 'Laxmi & Senior ServiceNow Architects',
        toolsCovered: ['ServiceNow Studio', 'Flow Designer', 'GlideRecord & GlideAjax', 'REST Explorer', 'Update Sets', 'Service Portal'],
        projectsIncluded: ['Enterprise IT Self-Service Portal', 'Automated Incident & Change SLA Engine'],
        syllabus: [
          'Module 1: ServiceNow Architecture, Tables, Forms & Update Sets',
          'Module 2: ITSM Core — Incident, Problem, Change & Knowledge Management',
          'Module 3: Service Catalog, Record Producers & Flow Designer',
          'Module 4: Client Scripts, UI Policies, Business Rules & Script Includes',
          'Module 5: GlideRecord, GlideAjax & Scripted REST APIs',
          'Module 6: Enterprise Capstone Project & Interview Prep',
        ],
        roadmap: [
          {
            phase: 'Phase 1 (Weeks 1-2)',
            title: 'Platform Foundations & Data Modeling',
            topics: ['Tables, Dictionary & ACLs', 'Forms, Lists & UI Actions', 'Update Sets & App Scoping'],
            outcome: 'Configure custom enterprise tables & security rules confidently.',
          },
          {
            phase: 'Phase 2 (Weeks 3-5)',
            title: 'ITSM Processes & Flow Designer',
            topics: ['Incident, Problem, Change Lifecycle', 'SLAs & Escalations', 'Service Catalog & Subflows'],
            outcome: 'Automate multi-approval IT fulfillment workflows.',
          },
          {
            phase: 'Phase 3 (Weeks 6-8)',
            title: 'Server/Client Scripting & Integrations',
            topics: ['Business Rules & Script Includes', 'GlideAjax Async Calls', 'Outbound & Scripted REST APIs'],
            outcome: 'Integrate ServiceNow with external third-party REST systems.',
          },
          {
            phase: 'Phase 4 (Weeks 9-10)',
            title: 'Capstone Delivery & Job Readiness',
            topics: ['End-to-End Capstone Review', 'Resume & LinkedIn Audit', 'Mock Technical Interviews'],
            outcome: 'Graduate with portfolio-ready ServiceNow projects.',
          },
        ],
        highlights: ['Live Zoom Mentor Sessions', 'Downloadable PDF Playbooks', 'Real-World ITSM Capstone', 'Resume & Mock Interview Support'],
      },
      {
        title: 'ServiceNow ITOM, Discovery & CMDB Specialist',
        slug: 'servicenow-itom-discovery-cmdb',
        category: categories[1]._id,
        shortDescription: 'Deep dive into MID Servers, Horizontal Discovery, SNMP OIDs, Service Mapping, and CMDB IRE Rules.',
        description:
          'Hands-on ServiceNow ITOM specialization engineered for IT Operations and CMDB professionals. Learn Discovery schedules, credentials, patterns, IRE reconciliation, and Discovery Health troubleshooting.',
        level: 'Intermediate',
        duration: '8 Weeks',
        price: 0,
        priceLabel: 'To Be Discussed',
        instructorName: 'Enterprise ITOM Practice Lead',
        toolsCovered: ['MID Server', 'Horizontal Discovery', 'CMDB CI Class Manager', 'IRE Rules', 'SNMP OID Classifier', 'Cloud Tag Discovery'],
        projectsIncluded: ['Multi-Subnet Discovery & CMDB Health Dashboard', 'Custom IRE Identification & Reconciliation Pipeline'],
        syllabus: [
          'Module 1: CMDB Data Model, CSDM & CI Class Manager',
          'Module 2: MID Server Deployment, Security & Capabilities',
          'Module 3: Horizontal Discovery, Probes, Sensors & Patterns',
          'Module 4: SNMP OID Classification & Cloud Tag Discovery',
          'Module 5: Identification & Reconciliation Engine (IRE) Rules',
          'Module 6: CMDB Health Dashboards & Troubleshooting Lab',
        ],
        roadmap: [
          {
            phase: 'Phase 1 (Weeks 1-2)',
            title: 'CSDM & CMDB Foundations',
            topics: ['CI Class Hierarchy', 'CSDM 4.0 Domains', 'Dependent vs Independent CIs'],
            outcome: 'Design clean CMDB schemas aligned with CSDM.',
          },
          {
            phase: 'Phase 2 (Weeks 3-4)',
            title: 'MID Server & Discovery Mechanics',
            topics: ['MID Server Installation & Validation', 'Shazzam, Classify, Identify, Explore', 'Credentials & IP Ranges'],
            outcome: 'Run zero-error Horizontal Discovery schedules.',
          },
          {
            phase: 'Phase 3 (Weeks 5-6)',
            title: 'SNMP, Cloud Tags & IRE Governance',
            topics: ['SNMP OID Mapping', 'AWS/Azure Tag Discovery', 'IRE Reconciliation Precedence'],
            outcome: 'Eliminate duplicate CIs and stale payload errors.',
          },
          {
            phase: 'Phase 4 (Weeks 7-8)',
            title: 'Discovery Health & Production Tuning',
            topics: ['Discovery Health Analytics', 'Pattern Debugging', 'Enterprise Interview Scenarios'],
            outcome: 'Manage large-scale enterprise ITOM environments.',
          },
        ],
        highlights: ['Real Production Scenarios', 'IRE & Discovery PDF Guides', 'Live Zoom Q&A Sessions', 'Career Guidance'],
      },
      {
        title: 'Production MERN Stack Architect Bootcamp',
        slug: 'production-mern-stack-architect',
        category: categories[2]._id,
        shortDescription: 'Build secure, scalable MongoDB Atlas, Express, React + Vite, Tailwind, and JWT RBAC applications.',
        description:
          'Learn how senior engineers design, secure, and deploy full-stack MERN platforms to Vercel and MongoDB Atlas—covering Mongoose modeling, JWT RBAC, Multer file security, Nodemailer, and clean UI architecture.',
        level: 'Beginner',
        duration: '12 Weeks',
        price: 0,
        priceLabel: 'To Be Discussed',
        instructorName: 'HelperImmerse Principal Engineering Team',
        toolsCovered: ['React 18 + Vite', 'Tailwind CSS', 'Node.js & Express', 'MongoDB Atlas & Mongoose', 'JWT & bcrypt', 'Vercel Serverless'],
        projectsIncluded: ['Multi-Role SaaS Operations Portal', 'Authenticated Document Vault & Payment Workflow'],
        syllabus: [
          'Module 1: Modern React, Vite, Tailwind CSS & Form Validation (RHF + Zod)',
          'Module 2: Node.js, Express Architecture & REST API Design',
          'Module 3: MongoDB Atlas, Mongoose Indexing & Aggregation',
          'Module 4: JWT Authentication, bcrypt & Role-Based Access Control',
          'Module 5: File Security, Nodemailer SMTP & Rate Limiting',
          'Module 6: Vercel Serverless Deployment & Portfolio Project',
        ],
        roadmap: [
          {
            phase: 'Phase 1 (Weeks 1-3)',
            title: 'Modern React & UI Engineering',
            topics: ['React Router, Hooks & Context', 'Tailwind Responsive Systems', 'React Hook Form + Zod'],
            outcome: 'Build polished, accessible corporate interfaces.',
          },
          {
            phase: 'Phase 2 (Weeks 4-6)',
            title: 'Express REST APIs & MongoDB Atlas',
            topics: ['MVC Modular Controllers', 'Mongoose Schemas & Indexes', 'Aggregation & Pagination'],
            outcome: 'Design scalable database-backed APIs.',
          },
          {
            phase: 'Phase 3 (Weeks 7-9)',
            title: 'Security, Auth & File Storage',
            topics: ['JWT + RBAC Middleware', 'Multer Protected Downloads', 'Nodemailer Transactional Email'],
            outcome: 'Ship hardened, audit-ready full-stack apps.',
          },
          {
            phase: 'Phase 4 (Weeks 10-12)',
            title: 'Serverless Deployment & Career Prep',
            topics: ['Vercel Frontend + Backend Split', 'CORS & Env Management', 'Resume & Mock Interviews'],
            outcome: 'Deploy and defend a production MERN portfolio.',
          },
        ],
        highlights: ['100% Hands-On Codebase', 'Recorded HD Walkthroughs', 'Downloadable PDF Architecture Guides', 'Job-Ready Capstone'],
      },
    ];

    courses = [];
    for (const c of courseSeeds) {
      courses.push(await upsertBySlug(Course, c));
    }

    const existingNotesCount = await CourseNote.countDocuments();
    if (existingNotesCount === 0) {
      const pdfSpecs = [
        {
          course: courses[0],
          fileName: 'ServiceNow-ITSM-Architecture-Playbook.pdf',
          title: 'ITSM Architecture & GlideRecord Playbook',
          moduleName: 'Module 1 & 4',
          description: 'Protected PDF study guide covering table inheritance, Business Rules order, and GlideAjax patterns.',
          lines: [
            '1. Execution Order: Display -> Before -> Database -> After -> Async.',
            '2. Use GlideAggregate instead of getRowCount() for performance.',
            '3. Never run synchronous GlideRecord inside Client Scripts; use GlideAjax.',
            '4. Package all changes in modular Update Sets and peer-review XML.',
            '5. Configure SLA definitions with pause/stop conditions cleanly.',
          ],
        },
        {
          course: courses[1],
          fileName: 'ServiceNow-ITOM-CMDB-IRE-Checklist.pdf',
          title: 'CMDB IRE & Discovery Troubleshooting Guide (PDF)',
          moduleName: 'Module 3 & 5',
          description: 'Practical PDF checklist for resolving duplicate CIs, SNMP OID classification gaps, and MID Server timeouts.',
          lines: [
            '1. Verify Identification Rules match unique hardware/OS serial attributes.',
            '2. Configure Reconciliation Precedence by trusted discovery source.',
            '3. Audit cmdb_ire_incomplete_payloads and ECC Queue logs regularly.',
            '4. Validate SNMP community strings & OID classifiers in Discovery.',
            '5. Keep MID Server JVM memory and thread pools tuned for scale.',
          ],
        },
        {
          course: courses[2],
          fileName: 'MERN-Production-Security-Blueprint.pdf',
          title: 'MERN Security & Serverless MongoDB Blueprint (PDF)',
          moduleName: 'Module 3 & 4',
          description: 'Reference PDF architecture for connection caching on Vercel, JWT RBAC middleware, and NoSQL sanitization.',
          lines: [
            '1. Hash passwords with bcryptjs (12+ salt rounds); exclude hashes from JSON.',
            '2. Enforce RBAC in Express middleware; never trust frontend role claims.',
            '3. Cache Mongoose connections across Vercel serverless invocations.',
            '4. Serve private PDFs exclusively through authenticated RBAC endpoints.',
            '5. Whitelist exact frontend origins in CORS with credentials enabled.',
          ],
        },
      ];

      for (const spec of pdfSpecs) {
        const pdfBuf = createSamplePdfBuffer(spec.title, spec.lines);
        const asset = await FileAsset.create({
          originalName: spec.fileName,
          mimeType: 'application/pdf',
          size: pdfBuf.length,
          category: 'course_pdf',
          visibility: 'enrolled_course',
          course: spec.course._id,
          storageType: 'mongodb',
          bufferData: pdfBuf,
        });

        await CourseNote.create({
          course: spec.course._id,
          title: spec.title,
          moduleName: spec.moduleName,
          description: spec.description,
          contentMarkdown: spec.lines.join('\n'),
          fileAsset: asset._id,
          orderIndex: 1,
        });
      }
    }

    const existingLecturesCount = await RecordedLecture.countDocuments();
    if (existingLecturesCount === 0) {
      await RecordedLecture.insertMany([
        {
          course: courses[0]._id,
          title: 'Lecture 01: ServiceNow Platform Architecture & ITSM Lifecycle',
          moduleName: 'Module 1',
          durationMinutes: 52,
          description: 'Walkthrough of Incident, Problem, and Change workflows with live instance demonstrations.',
          isPreview: true,
          orderIndex: 1,
        },
        {
          course: courses[0]._id,
          title: 'Lecture 02: Business Rules, Script Includes & GlideAjax Deep Dive',
          moduleName: 'Module 4',
          durationMinutes: 64,
          description: 'Hands-on server and client scripting patterns for enterprise ServiceNow instances.',
          isPreview: false,
          orderIndex: 2,
        },
        {
          course: courses[1]._id,
          title: 'Lecture 01: MID Server Setup & Horizontal Discovery Flow',
          moduleName: 'Module 2',
          durationMinutes: 48,
          description: 'Step-by-step discovery lifecycle from Shazzam port scan to IRE CI creation.',
          isPreview: true,
          orderIndex: 1,
        },
        {
          course: courses[1]._id,
          title: 'Lecture 02: CMDB IRE Reconciliation & SNMP OID Troubleshooting',
          moduleName: 'Module 5',
          durationMinutes: 56,
          description: 'Resolving multi-source payload conflicts and network device classification.',
          isPreview: false,
          orderIndex: 2,
        },
        {
          course: courses[2]._id,
          title: 'Lecture 01: Designing Multi-Role MERN Platforms from Scratch',
          moduleName: 'Module 1',
          durationMinutes: 58,
          description: 'Folder structure, Vite setup, Express middleware pipeline, and MongoDB Atlas connection.',
          isPreview: true,
          orderIndex: 1,
        },
        {
          course: courses[2]._id,
          title: 'Lecture 02: JWT RBAC, Protected File Downloads & Vercel Deployment',
          moduleName: 'Module 4',
          durationMinutes: 62,
          description: 'Securing private PDFs, Multer uploads, and serverless Express routes.',
          isPreview: false,
          orderIndex: 2,
        },
      ]);
    }
  }

  const liveCount = await LiveClass.countDocuments();
  if (liveCount === 0 && courses.length > 0) {
    const dayMs = 24 * 60 * 60 * 1000;
    await LiveClass.insertMany([
      {
        course: courses[0]._id,
        title: 'FREE LIVE DEMO: ServiceNow Career Roadmap & Live ITSM Instance Walkthrough',
        description: 'Open orientation session for students & professionals exploring ServiceNow ITSM & Developer careers.',
        instructorName: 'Laxmi Sharma (Principal Architect)',
        platform: 'Zoom',
        isFreeDemo: true,
        scheduledAt: new Date(Date.now() + 2 * dayMs),
        durationMinutes: 60,
        meetingLink: 'https://zoom.us/j/91000011223',
        meetingId: '910 0001 1223',
        passcode: 'DEMO2026',
        status: 'Scheduled',
      },
      {
        course: courses[2]._id,
        title: 'FREE LIVE DEMO: Building Production MERN Apps for Enterprise Careers',
        description: 'Live architecture walkthrough covering React, Node.js, MongoDB Atlas, and Vercel deployment.',
        instructorName: 'HelperImmerse Engineering Lead',
        platform: 'Zoom',
        isFreeDemo: true,
        scheduledAt: new Date(Date.now() + 4 * dayMs),
        durationMinutes: 60,
        meetingLink: 'https://zoom.us/j/92000044556',
        meetingId: '920 0004 4556',
        passcode: 'MERNFREE',
        status: 'Scheduled',
      },
      {
        course: courses[0]._id,
        title: 'Cohort Live Class: Flow Designer, SLA Engine & GlideAjax Workshop',
        description: 'Paid cohort live Zoom workshop. Zoom link unlocks automatically after enrollment payment approval.',
        instructorName: 'Laxmi Sharma',
        platform: 'Zoom',
        isFreeDemo: false,
        scheduledAt: new Date(Date.now() + 5 * dayMs),
        durationMinutes: 90,
        meetingLink: 'https://zoom.us/j/93000077889',
        meetingId: '930 0007 7889',
        passcode: 'ITSMPRO',
        status: 'Scheduled',
      },
      {
        course: courses[1]._id,
        title: 'Cohort Live Class: ITOM Discovery Health & CMDB IRE Deep Dive',
        description: 'Hands-on troubleshooting of Discovery schedules, MID Servers, and IRE payloads on Zoom.',
        instructorName: 'Enterprise ITOM Practice Lead',
        platform: 'Zoom',
        isFreeDemo: false,
        scheduledAt: new Date(Date.now() + 7 * dayMs),
        durationMinutes: 90,
        meetingLink: 'https://zoom.us/j/94000088990',
        meetingId: '940 0008 8990',
        passcode: 'ITOMPRO',
        status: 'Scheduled',
      },
    ]);
  }

  const jobCount = await Job.countDocuments();
  if (jobCount === 0) {
    const jobSeeds = [
      {
        title: 'ServiceNow ITSM / ITOM Developer',
        slug: 'servicenow-itsm-itom-developer',
        department: 'ServiceNow Practice',
        location: 'Remote / India',
        employmentType: 'Full-Time',
        experienceLevel: '2-5 Years',
        salaryRange: 'Competitive + Performance Bonus',
        description:
          'Design, configure, and maintain enterprise ServiceNow ITSM and ITOM Discovery implementations for global clients.',
        requirements: [
          'Hands-on experience with ServiceNow ITSM, Flow Designer, and Script Includes',
          'Understanding of CMDB, Discovery, and MID Server operations',
          'Strong JavaScript and REST integration fundamentals',
        ],
        responsibilities: [
          'Build scalable catalog items, integrations, and custom scoped apps',
          'Collaborate directly with client stakeholders on technical requirements',
          'Maintain clean Update Sets and peer-review code',
        ],
        skills: ['ServiceNow', 'ITSM', 'ITOM', 'JavaScript', 'REST APIs'],
      },
      {
        title: 'Full-Stack MERN Engineer',
        slug: 'full-stack-mern-engineer',
        department: 'Engineering',
        location: 'Remote / Hybrid',
        employmentType: 'Full-Time',
        experienceLevel: '1-4 Years',
        salaryRange: 'Competitive',
        description:
          'Build production-grade web applications, REST APIs, and enterprise dashboards using React, Node.js, Express, and MongoDB Atlas.',
        requirements: [
          'Strong proficiency in React.js, Tailwind CSS, Node.js, Express, and Mongoose',
          'Experience with JWT authentication, RBAC, and REST security best practices',
          'Familiarity with Git workflows and Vercel deployments',
        ],
        responsibilities: [
          'Develop end-to-end features across frontend and backend',
          'Design clean MongoDB schemas and optimize queries',
          'Participate in architecture reviews and automated testing',
        ],
        skills: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS'],
      },
      {
        title: 'Technical Trainer — ServiceNow & Web Engineering',
        slug: 'technical-trainer-servicenow-web',
        department: 'Education & Training',
        location: 'Remote',
        employmentType: 'Part-Time',
        experienceLevel: '3+ Years',
        salaryRange: 'Per Cohort / Retainer',
        description:
          'Mentor aspiring engineers through live Zoom classes, practical labs, project code reviews, and career readiness coaching.',
        requirements: [
          'Proven industry experience in ServiceNow or MERN stack',
          'Excellent communication and live demonstration skills',
          'Passion for mentoring students into production-ready engineers',
        ],
        responsibilities: [
          'Conduct interactive live Zoom classes and doubt-clearing sessions',
          'Author structured course PDFs and practical assignments',
          'Evaluate student capstone projects',
        ],
        skills: ['Teaching', 'ServiceNow', 'MERN', 'Mentorship'],
      },
    ];
    for (const j of jobSeeds) {
      await upsertBySlug(Job, j);
    }
  }

  const portfolioCount = await PortfolioProject.countDocuments();
  if (portfolioCount === 0) {
    const portfolioSeeds = [
      {
        title: 'Enterprise CMDB & Discovery Health Suite',
        slug: 'enterprise-cmdb-discovery-health',
        category: 'ServiceNow ITOM',
        clientSector: 'FinTech Enterprise',
        duration: '10 Weeks',
        outcomeMetrics: '64% reduction in stale CIs & 3x faster discovery triage',
        summary:
          'Automated CMDB reconciliation, SNMP OID classification, and Discovery schedule optimization for a 45,000-CI infrastructure.',
        architectureNotes: 'ServiceNow ITOM Discovery + Custom IRE Rules + Executive Health Portal.',
        technologies: ['ServiceNow ITOM', 'CMDB', 'IRE', 'MID Server', 'SNMP'],
      },
      {
        title: 'Multi-Tenant Client Delivery & Operations Portal',
        slug: 'multi-tenant-client-delivery-portal',
        category: 'MERN Web Platform',
        clientSector: 'SaaS & Consulting',
        duration: '8 Weeks',
        outcomeMetrics: '100% digital onboarding & role-gated document vault',
        summary:
          'Full-stack MERN platform unifying client onboarding, project milestone tracking, RBAC dashboards, and protected PDF vaults.',
        architectureNotes: 'React + Vite + Tailwind + Express Serverless + MongoDB Atlas.',
        technologies: ['MongoDB Atlas', 'Express.js', 'React.js', 'JWT RBAC', 'Vercel'],
      },
      {
        title: 'Automated ITSM Self-Service & Support Hub',
        slug: 'automated-itsm-self-service-hub',
        category: 'ServiceNow ITSM',
        clientSector: 'Healthcare Technology',
        duration: '6 Weeks',
        outcomeMetrics: '48% faster L1 incident turnaround across 12 hospitals',
        summary:
          'Custom Service Catalog workflows, SLA escalations, and integrated incident triage platform cutting manual ticket routing.',
        architectureNotes: 'ServiceNow ITSM + Flow Designer + Scripted REST APIs.',
        technologies: ['ServiceNow ITSM', 'Flow Designer', 'Service Portal', 'REST APIs'],
      },
      {
        title: 'High-Throughput Partner API Gateway & Analytics',
        slug: 'high-throughput-partner-api-gateway',
        category: 'API & Backend Engineering',
        clientSector: 'Logistics & Supply Chain',
        duration: '7 Weeks',
        outcomeMetrics: '99.95% uptime with automated rate limiting & audit trails',
        summary:
          'Hardened Node.js and Express integration hub synchronizing ERP shipments, webhook events, and live KPI dashboards.',
        architectureNotes: 'Node.js + Express + MongoDB Aggregation + Recharts Telemetry.',
        technologies: ['Node.js', 'Express.js', 'MongoDB', 'Recharts', 'Zod'],
      },
      {
        title: 'Cloud Tag Governance & Asset Discovery Analyzer',
        slug: 'cloud-tag-governance-analyzer',
        category: 'Cloud & ITOM',
        clientSector: 'Enterprise Retail',
        duration: '5 Weeks',
        outcomeMetrics: '92% cloud resource ownership compliance in 30 days',
        summary:
          'Cross-account AWS/Azure tag ingestion pipeline linked to ServiceNow CMDB business services and cost centers.',
        architectureNotes: 'ServiceNow Cloud Discovery + Custom Script Includes + React UI.',
        technologies: ['ServiceNow', 'Cloud Discovery', 'CMDB', 'JavaScript', 'REST'],
      },
      {
        title: 'Corporate Learning & Talent Assessment Platform',
        slug: 'corporate-learning-talent-platform',
        category: 'EdTech MERN Platform',
        clientSector: 'IT Workforce Enablement',
        duration: '9 Weeks',
        outcomeMetrics: '1,200+ learners onboarded with verified certification tracking',
        summary:
          'End-to-end LMS featuring manual payment verification, live Zoom session gating, protected PDF notes, and resume review workflows.',
        architectureNotes: 'MERN Stack + Multer Security + Nodemailer SMTP + Recharts.',
        technologies: ['React', 'Tailwind CSS', 'Node.js', 'MongoDB Atlas', 'Nodemailer'],
      },
    ];
    for (const p of portfolioSeeds) {
      await upsertBySlug(PortfolioProject, p);
    }
  }
}

/**
 * Ensures ONLY AdminSetting (site_settings) exists automatically so website branding,
 * announcements, and manual payment settings remain available on a fresh database.
 * Courses, categories, services, jobs, portfolio projects, live classes, notes, and
 * lectures are NEVER auto-inserted on server startup or page load — Admin creates them
 * manually from the Admin Dashboard.
 */
async function ensurePublicCatalogSeeded() {
  if (!activeSeedingPromise) {
    activeSeedingPromise = AdminSetting.findOneAndUpdate(
      { key: 'site_settings' },
      { $setOnInsert: { key: 'site_settings' } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).finally(() => {
      activeSeedingPromise = null;
    });
  }
  return activeSeedingPromise;
}

if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  connectDB()
    .then(() => runSeedCatalog())
    .then(() => {
      console.log('Manual catalog seed completed.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Manual catalog seed failed:', err);
      process.exit(1);
    });
}

module.exports = { ensurePublicCatalogSeeded, runSeedCatalog };
