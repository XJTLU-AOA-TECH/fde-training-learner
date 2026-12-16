/* 科研画像 TRP · 自动用例运行器（Node，v0.3 全景版）
 * 用法：node run-checks.js
 * 运行 A–K ＋ index.html 静态禁用词扫描，写 test-run.json；全部通过退出码 0。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./rules.js');
const cases = require('./cases.js');
const sample = require('./data/sample.js');

const results = cases.map(function (c) {
  let r;
  try {
    r = c.run(R, sample);
  } catch (e) {
    r = { expected: null, actual: '运行抛出异常：' + e.message, pass: false, note: '' };
  }
  return {
    id: c.id, title: c.title, clause: c.clause,
    expected: r.expected, actual: r.actual,
    pass: r.pass, verdict: r.pass ? '通过' : '失败', note: r.note || ''
  };
});

/* R3 静态扫描：index.html 去脚本、去标签后的可见文本 */
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const visibleText = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ');
const staticHits = R.scanForbidden([visibleText]);
const staticPass = staticHits.length === 0;

const passed = results.filter(function (r) { return r.pass; }).length;
const allPass = passed === results.length && staticPass;
const log = {
  work: '科研画像 · 教师科研全景画像（Teacher Research Panorama）',
  specVersion: 'v0.4',
  recordedBy: 'FDE 学员（AI 代跑自动用例，浏览器手动复核见测试用例.md 备注）',
  dateUtc: new Date().toISOString(),
  runner: 'run-checks.js · Node ' + process.version,
  howToOpen: '双击 index.html（file://，现代 Chrome/Edge，无需联网）',
  logLocation: 'projects/group-02/teacher-research-profile/test-run.json',
  archive: 'v0.2 评分版记录已废止存档于 test-run-v0.2.json',
  summary: { total: results.length, passed: passed, failed: results.length - passed, staticScanPass: staticPass },
  staticChecks: { indexHtmlForbiddenHits: staticHits },
  cases: results
};

/* 保留既有修正历史，重跑不丢留痕 */
let history = [];
try {
  const prev = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-run.json'), 'utf8'));
  if (Array.isArray(prev.revisionHistory)) { history = prev.revisionHistory; }
} catch (e) { /* 首次运行无历史 */ }
log.revisionHistory = history;

fs.writeFileSync(path.join(__dirname, 'test-run.json'), JSON.stringify(log, null, 2) + '\n', 'utf8');

console.log('科研画像 · 自动用例 A–K（规格 v0.4 全景版）');
console.log('----------------------------------------');
results.forEach(function (r) {
  console.log('[' + r.verdict + '] ' + r.id + ' · ' + r.clause + ' · ' + r.title);
  if (!r.pass) {
    console.log('  预期: ' + JSON.stringify(r.expected));
    console.log('  实际: ' + JSON.stringify(r.actual));
  }
});
console.log('[' + (staticPass ? '通过' : '失败') + '] 静态 · R3 · index.html 可见文本禁用词扫描（命中 ' + staticHits.length + '）');
console.log('----------------------------------------');
console.log('合计 ' + results.length + ' 条用例：通过 ' + passed + '，失败 ' + (results.length - passed) + '；静态扫描' + (staticPass ? '通过' : '失败'));
console.log('自测记录已写入 test-run.json');
process.exitCode = allPass ? 0 : 1;
