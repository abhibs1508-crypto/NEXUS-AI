const fs = require('fs');
const data = JSON.parse(fs.readFileSync('scratch/jest-results.json', 'utf8'));

const domains = {
  'Production Certification & Core API': [],
  'Foundation, Auth & RBAC (Sprint 1)': [],
  'HRMS, Attendance & Leaves (Sprints 2 & 3)': [],
  'Payroll Engine (Sprint 4)': [],
  'Performance Management (Sprint 5)': [],
  'Workforce Management (Sprint 6)': [],
  'Recruitment & ATS (Sprint 7)': [],
  'LMS & Leadership Development (Sprint 8)': [],
  'Enterprise Document Management (Sprint 9)': [],
  'Enterprise Workflow Engine (Sprint 10)': [],
  'Employee Experience Platform (Sprint 11)': [],
  'AI Knowledge Layer & Copilots (Sprint 12)': []
};

data.testResults.forEach(tr => {
  const name = tr.name.replace(/\\/g, '/');
  const count = tr.assertionResults ? tr.assertionResults.length : tr.numPassingTests;
  const item = { path: name.substring(name.indexOf('tests/')), count };

  if (name.includes('production-readiness-audit') || name.includes('api.integration') || name.includes('infrastructure')) {
    domains['Production Certification & Core API'].push(item);
  } else if (name.includes('auth.service') || name.includes('organizations.service') || name.includes('rbac.middleware')) {
    domains['Foundation, Auth & RBAC (Sprint 1)'].push(item);
  } else if (name.includes('hrms.service') || name.includes('sprint3-hrms')) {
    domains['HRMS, Attendance & Leaves (Sprints 2 & 3)'].push(item);
  } else if (name.includes('sprint4-payroll')) {
    domains['Payroll Engine (Sprint 4)'].push(item);
  } else if (name.includes('sprint5-performance')) {
    domains['Performance Management (Sprint 5)'].push(item);
  } else if (name.includes('sprint6-workforce')) {
    domains['Workforce Management (Sprint 6)'].push(item);
  } else if (name.includes('sprint7-recruitment')) {
    domains['Recruitment & ATS (Sprint 7)'].push(item);
  } else if (name.includes('sprint8-learning')) {
    domains['LMS & Leadership Development (Sprint 8)'].push(item);
  } else if (name.includes('sprint9-document')) {
    domains['Enterprise Document Management (Sprint 9)'].push(item);
  } else if (name.includes('sprint10-workflow')) {
    domains['Enterprise Workflow Engine (Sprint 10)'].push(item);
  } else if (name.includes('sprint11-experience')) {
    domains['Employee Experience Platform (Sprint 11)'].push(item);
  } else if (name.includes('sprint12-')) {
    domains['AI Knowledge Layer & Copilots (Sprint 12)'].push(item);
  } else {
    console.log('Unclassified:', name);
  }
});

let total = 0;
let totalSuites = 0;
Object.entries(domains).forEach(([d, files]) => {
  const sum = files.reduce((acc, f) => acc + f.count, 0);
  total += sum;
  totalSuites += files.length;
  console.log(`${d.padEnd(45)} | ${files.length.toString().padStart(2)} suites | ${sum.toString().padStart(3)} tests`);
});

console.log('Total across domains:', total, 'Tests | Suites:', totalSuites);
