const fs = require('fs');
const data = JSON.parse(fs.readFileSync('scratch/jest-results.json', 'utf8'));

let integrationTests = 0, integrationSuites = 0;
let unitTests = 0, unitSuites = 0;

data.testResults.forEach(tr => {
  const name = tr.name.replace(/\\/g, '/');
  const count = tr.assertionResults ? tr.assertionResults.length : tr.numPassingTests;
  if (name.includes('tests/integration/')) {
    integrationSuites++;
    integrationTests += count;
  } else if (name.includes('tests/unit/')) {
    unitSuites++;
    unitTests += count;
  }
});

console.log('Integration Suites:', integrationSuites, 'Tests:', integrationTests);
console.log('Unit Suites:', unitSuites, 'Tests:', unitTests);
console.log('Total Suites:', integrationSuites + unitSuites, 'Total Tests:', integrationTests + unitTests);
