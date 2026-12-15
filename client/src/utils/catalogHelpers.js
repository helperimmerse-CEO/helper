export const SERVICENOW_ALL_MODULES = [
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

export const PAID_CAREER_SUPPORT_OFFERINGS = [
  'Resume Building & Reviews',
  'Interview Preparation',
  'Mock Interviews',
  'Job Application Guidance',
  'Career Roadmaps',
  'Job Opportunities in Other Companies & Application Support',
];

export function isServiceNowCourse(course) {
  const title = String(course?.title || '');
  const catName = String(course?.category?.name || '');
  return /servicenow/i.test(title) || /servicenow/i.test(catName);
}

export function sortCoursesServiceNowFirst(courses = []) {
  return [...courses].sort((a, b) => {
    const aIsSn = isServiceNowCourse(a) ? 0 : 1;
    const bIsSn = isServiceNowCourse(b) ? 0 : 1;
    return aIsSn - bIsSn;
  });
}
