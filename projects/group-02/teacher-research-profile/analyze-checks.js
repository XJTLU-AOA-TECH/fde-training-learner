/* 科研画像 TRP · 一致性检查脚本（Analyze，SDD 第 2 步）
 * 用法：node analyze-checks.js
 * 独立于 rules.js 的逻辑重算统计、逐分支探测 R6、核对规格逐字基准与禁用词清单。
 * 只读审计＋探针，不修改任何交付文件。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./rules.js');
const sample = require('./data/sample.js');
const cases = require('./cases.js');

let passCount = 0, failCount = 0;
function check(name, ok, detail) {
  console.log('[' + (ok ? '符合' : '漂移') + '] ' + name + (ok ? '' : ' → ' + detail));
  ok ? passCount++ : failCount++;
}

/* ---- 1. R3 禁用词清单：规格 ↔ rules.js 逐字一致 ---- */
const spec = fs.readFileSync(path.join(__dirname, '教师科研画像-SDD规格.md'), 'utf8');
const m = spec.match(/禁用词清单：([^。]+)。/);
const specWords = m ? m[1].split('、') : [];
check('R3 禁用词清单与规格一致（18 词）',
  JSON.stringify(specWords) === JSON.stringify(R.FORBIDDEN_WORDS),
  '规格=' + JSON.stringify(specWords) + ' 实现=' + JSON.stringify(R.FORBIDDEN_WORDS));

/* ---- 2. 独立重算：不用 rules.js，直接按规格 4.2 口径从样例数据计算 ---- */
function indep(tid) {
  const types = ['paper', 'project', 'award', 'patent', 'service'];
  const levels = ['national', 'provincial', 'municipal', 'school'];
  const seen = new Set(); const rs = [];
  for (const r of sample.records) {
    if (!r || typeof r.id !== 'string' || !r.id.trim()) continue;
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    if (r.teacherId !== tid) continue;
    if (!types.includes(r.type)) continue;
    rs.push(r);
  }
  const N = rs.length, K = rs.filter(r => r.verified === true).length;
  const tc = {};
  types.forEach(t => { const g = rs.filter(r => r.type === t); tc[t] = [g.length, g.filter(r => r.verified === true).length]; });
  const ym = {}; let miss = 0;
  rs.forEach(r => { Number.isInteger(r.year) ? ym[r.year] = (ym[r.year] || 0) + 1 : miss++; });
  const lc = { national: 0, provincial: 0, municipal: 0, school: 0, unregistered: 0 };
  rs.forEach(r => { levels.includes(r.level) ? lc[r.level]++ : lc.unregistered++; });
  let cit = null;
  rs.forEach(r => { if (r.type === 'paper' && Number.isInteger(r.citations) && r.citations >= 0) cit = (cit === null ? 0 : cit) + r.citations; });
  const cov = types.filter(t => tc[t][0] > 0).length;
  return { N, K, U: N - K, tc, ym, miss, lc, cit, cov };
}
sample.teachers.forEach(t => {
  const a = indep(t.id);
  const p = R.computePanorama(t, sample.records);
  const tc = {};
  R.TYPE_ORDER.forEach(k => { tc[k] = [p.typeCounts[k].registered, p.typeCounts[k].verified]; });
  const ym = {};
  p.yearCounts.forEach(yc => { if (yc.year !== null) ym[yc.year] = yc.count; });
  const missBucket = p.yearCounts.filter(yc => yc.year === null).reduce((s, yc) => s + yc.count, 0);
  const ok = p.recordCount === a.N && p.verifiedCount === a.K && p.unverifiedCount === a.U &&
    JSON.stringify(tc) === JSON.stringify(a.tc) && JSON.stringify(ym) === JSON.stringify(a.ym) &&
    missBucket === a.miss && JSON.stringify(p.levelCounts) === JSON.stringify(a.lc) &&
    p.citations === a.cit && p.coveredCount === a.cov;
  check('4.2 独立重算一致 · ' + t.id + ' ' + t.name, ok,
    '独立=' + JSON.stringify(a) + ' 实现=' + JSON.stringify({ N: p.recordCount, K: p.verifiedCount, tc, ym, missBucket, lc: p.levelCounts, cit: p.citations, cov: p.coveredCount }));
});

/* ---- 3. 摘要逐字基准：cases 预期 ↔ 规格 5.5 原文 ---- */
['A', 'C', 'F'].forEach(id => {
  const c = cases.find(x => x.id === id);
  const r = c.run(R, sample);
  check('5.5 摘要逐字基准存在于规格 · 用例 ' + id, spec.includes(r.expected.summary), r.expected.summary);
});

/* ---- 4. R7/R9：页脚逐字、无导出入口 ---- */
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
check('R7/R9 页脚免责声明逐字存在',
  html.includes('演示数据均为虚构，画像不构成学术评价。仅供科研处内部盘点参考，不用于绩效考核。'), '页脚文案缺失或不一致');
const visible = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]*>/g, ' ');
check('R9 页面无导出/下载/打印字样', !/导出|下载|打印/.test(visible), '页面出现导出类字样');

/* ---- 5. R6 全分支探测（规格列举的每种失败情形） ---- */
const big = 'a'.repeat(1048577); /* 非空白内容，隔离测试 1MB 分支（全空白串先命中「内容为空」属合理优先级） */
const teachers101 = JSON.stringify({ teachers: Array.from({ length: 101 }, (_, i) => ({ id: 'X' + i, name: 'n' + i })), records: [] });
const records2001 = JSON.stringify({ teachers: [{ id: 'X0', name: 'n' }], records: Array.from({ length: 2001 }, (_, i) => ({ id: 'x' + i, teacherId: 'X0', type: 'paper' })) });
const branches = [
  ['空内容', '', '导入失败：导入内容为空'],
  ['超过 1MB', big, '导入失败：JSON 超过 1MB 上限'],
  ['解析失败', '{bad json', '导入失败：JSON 无法解析'],
  ['顶层非对象', '[]', '导入失败：顶层必须是对象'],
  ['缺 teachers', '{"records":[]}', '导入失败：缺少 teachers 数组'],
  ['缺 records', '{"teachers":[]}', '导入失败：缺少 records 数组'],
  ['教师超限', teachers101, '导入失败：教师数超过上限 100'],
  ['记录超限', records2001, '导入失败：记录数超过上限 2000'],
  ['教师缺必填', '{"teachers":[{"id":"T1"}],"records":[]}', '导入失败：第 1 条教师缺少必填字段 id/name'],
  ['教师 id 重复', '{"teachers":[{"id":"T1","name":"a"},{"id":"T1","name":"b"}],"records":[]}', '导入失败：教师 id 重复（T1）'],
  ['记录缺必填', '{"teachers":[{"id":"T1","name":"a"}],"records":[{"id":"r1","teacherId":"T1"}]}', '导入失败：第 1 条记录缺少必填字段 id/teacherId/type']
];
branches.forEach(([name, input, expected]) => {
  const r = R.validateImport(input);
  check('R6 分支 · ' + name, !r.ok && r.error === expected, '实际=' + (r.error || 'ok=true'));
});

/* ---- 6. 特殊 id 探针（原型链键名） ---- */
const probeRec = [{ id: 'toString', teacherId: 'T001', type: 'paper', level: 'national', year: 2026, verified: true, citations: 1 }];
const pp = R.computePanorama(sample.teachers[0], probeRec);
check('R1 探针 · 记录 id="toString" 应计 1 条', pp.recordCount === 1, '实际 recordCount=' + pp.recordCount);
const probeImp = R.validateImport('{"teachers":[{"id":"constructor","name":"a"}],"records":[]}');
check('R6 探针 · 教师 id="constructor" 不应误报重复', probeImp.ok === true, '实际=' + (probeImp.error || 'ok'));

/* ---- 7. 文案常量集中度（规格第 7 节约定） ---- */
const app = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');
['请选择教师', '教龄', '名教师、', '条记录', '异常：'].forEach(s => {
  const inLabels = Object.values(R.LABELS).some(v => typeof v === 'string' && v.includes(s));
  check('第 7 节 · 显示文案「' + s + '」集中于 LABELS', inLabels, 'app.js 使用裸字面量，未进禁用词扫描范围');
});

console.log('----------------------------------------');
console.log('一致性检查：符合 ' + passCount + '，漂移 ' + failCount);
process.exitCode = failCount === 0 ? 0 : 1;
