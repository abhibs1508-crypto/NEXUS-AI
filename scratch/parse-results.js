const fs = require('fs');
const data = JSON.parse(fs.readFileSync('scratch/jest-results.json', 'utf8'));

console.log('Total test suites in JSON:', data.testResults.length);
console.log('numTotalTests:', data.numTotalTests);
console.log('numPassedTests:', data.numPassedTests);
console.log('numFailedTests:', data.numFailedTests);
console.log('numPendingTests:', data.numPendingTests);
console.log('success:', data.success);

let sumTests = 0;
const suites = data.testResults.map((tr, index) => {
  const filePath = tr.name || tr.testFilePath || '';
  let relPath = filePath.replace(/\\/g, '/');
  const testsIdx = relPath.indexOf('tests/');
  if (testsIdx !== -1) {
    relPath = relPath.substring(testsIdx);
  }
  const count = tr.assertionResults ? tr.assertionResults.length : (tr.numPassingTests || 0);
  sumTests += count;
  const durationMs = (tr.endTime && tr.startTime) ? (tr.endTime - tr.startTime) : 0;
  const durationSec = (durationMs / 1000).toFixed(2);
  return {
    index: index + 1,
    path: relPath,
    passed: count,
    failed: tr.numFailingTests || 0,
    durationSec: durationSec + 's',
    status: tr.status
  };
});

suites.sort((a, b) => a.path.localeCompare(b.path));

console.log('\n--- VERIFIED JEST TEST SUITES BREAKDOWN (ALPHABETICAL) ---');
suites.forEach((s, idx) => {
  console.log(`${(idx + 1).toString().padStart(2)}. ${s.path.padEnd(72)} | ${s.passed.toString().padStart(2)} passed | ${s.status} | ${s.durationSec}`);
});

console.log('\nSum of individual suite test counts:', sumTests);
