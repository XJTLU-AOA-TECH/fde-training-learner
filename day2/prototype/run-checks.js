// Maintainer entry point. The browser and this runner execute the same A–D cases.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { focusAcceptanceCases } = require('./cases.js');

const sourceFiles = ['rules.js', 'cases.js', 'app.js', 'styles.css', 'index.html', '规格.md', '测试用例.md'];
const sourceSha256 = Object.fromEntries(sourceFiles.map(file => [
  file,
  crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, file))).digest('hex')
]));
const cases = focusAcceptanceCases.map(test => ({
  id: test.id,
  name: test.name,
  expected: test.expected,
  ...test.run()
}));
const report = {
  prototype: 'AI+X 专注伙伴 / Focus Companion',
  specificationVersion: '1.0',
  executedAt: new Date().toISOString(),
  clock: 'Controlled clock. Each case starts from a new session with zero completed rounds.',
  sourceSha256,
  passed: cases.filter(test => test.passed).length,
  total: cases.length,
  cases
};
const json = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--write')) {
  const destination = path.join(__dirname, 'test-run.json');
  const temporary = destination + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(temporary, json);
    fs.renameSync(temporary, destination);
  } finally {
    if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
  }
}
process.stdout.write(json);
process.exitCode = report.passed === report.total ? 0 : 1;
