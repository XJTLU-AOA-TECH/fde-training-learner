/* 科研画像 TRP · DOM 仿真测试（模拟手动复核 5 步）
 * 用法：node dom-sim.js
 * 用最小 DOM 垫片在 Node 中真实加载 app.js，程序化驱动界面操作并断言观察值。
 * 明确边界：这是仿真环境（非真实浏览器），不覆盖网络面板/渲染布局/控制台；
 * 结果标注为「模拟」，不替代正式手动复核（规格缺口②仍开放）。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./rules.js');
const sample = require('./data/sample.js');
const cases = require('./cases.js');

/* ---- 最小 DOM 垫片 ---- */
class El {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase();
    this.children = [];
    this._text = '';
    this._innerHTML = '';
    this.style = {};
    this.attrs = {};
    this.hidden = false;
    this.className = '';
    this.value = '';
    this.colSpan = 1;
    this._handlers = {};
  }
  appendChild(c) { this.children.push(c); return c; }
  set textContent(v) { this.children = []; this._text = String(v); }
  get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  set innerHTML(v) { this._innerHTML = String(v); this.children = []; this._text = ''; }
  get innerHTML() { return this._innerHTML; }
  querySelector(sel) {
    const tag = sel.toUpperCase();
    const find = el => {
      for (const c of el.children) {
        if (c.tagName === tag) return c;
        const r = find(c);
        if (r) return r;
      }
      return null;
    };
    return find(this);
  }
  addEventListener(ev, fn) { (this._handlers[ev] = this._handlers[ev] || []).push(fn); }
  click() { (this._handlers.click || []).forEach(f => f()); }
  setAttribute(k, v) { this.attrs[k] = v; }
}

const ids = {};
function mk(id, tag) { const e = new El(tag || 'div'); ids[id] = e; return e; }
mk('teacherSelect', 'select');
mk('generateBtn', 'button'); mk('runCasesBtn', 'button'); mk('selectMsg', 'span');
const card = mk('panoramaCard', 'section'); card.hidden = true;
mk('pName', 'h2'); mk('pMeta', 'p');
const hint = mk('pHint', 'p'); hint.hidden = true;
mk('overviewCards', 'div'); mk('pSummary', 'p'); mk('pCompleteness', 'p');
mk('typeChart', 'svg'); mk('yearChart', 'svg'); mk('levelChart', 'svg');
const detail = mk('detailTable', 'table'); detail.appendChild(new El('thead')); detail.appendChild(new El('tbody'));
mk('importInput', 'textarea'); mk('importBtn', 'button'); mk('importMsg', 'span');
const caseLog = mk('caseLog', 'section'); caseLog.hidden = true;
const caseTable = mk('caseTable', 'table'); caseTable.appendChild(new El('thead')); caseTable.appendChild(new El('tbody'));

global.document = { getElementById: id => ids[id] || null, createElement: t => new El(t) };
global.window = { TRPRules: R, TRP_SAMPLE: sample, TRPCases: cases };
require('./app.js');

/* ---- 断言与记录 ---- */
const steps = [];
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function step(id, name, expected, fn) {
  try {
    const actual = fn();
    steps.push({ id, name, expected, actual, pass: true, verdict: '通过（模拟）' });
    console.log('[通过·模拟] ' + id + ' ' + name);
  } catch (e) {
    steps.push({ id, name, expected, actual: '断言失败：' + e.message, pass: false, verdict: '失败（模拟）' });
    console.log('[失败·模拟] ' + id + ' ' + name + ' → ' + e.message);
  }
}
const $ = id => ids[id];
const overviewValues = () => $('overviewCards').children.map(c => c.children[1].textContent);
const detailRows = () => detail.querySelector('tbody').children;
function selectTeacher(id) { $('teacherSelect').value = id; $('generateBtn').click(); }

/* S1 加载（对应真实步骤①的可仿真部分） */
step('S1', '页面加载：下拉 5 项、画像卡初始隐藏', '选项=5（含占位），panoramaCard.hidden=true', () => {
  assert($('teacherSelect').children.length === 5, '选项数=' + $('teacherSelect').children.length);
  assert(card.hidden === true, '画像卡未隐藏');
  return { options: $('teacherSelect').children.length, cardHidden: card.hidden };
});

/* S2 手动②：T002 空态 */
step('S2', '手动② T002 空态展示', '提示/摘要「暂无科研记录」，概览全 0，被引「暂无登记数据」，明细空态行', () => {
  selectTeacher('T002');
  assert(card.hidden === false, '画像卡未显示');
  assert(hint.hidden === false && hint.textContent === '暂无科研记录', 'hint=' + hint.textContent);
  assert($('pSummary').textContent === '暂无科研记录。', '摘要=' + $('pSummary').textContent);
  const ov = overviewValues();
  assert(JSON.stringify(ov) === JSON.stringify(['0 项', '0 项', '0 项', '0/5', '暂无登记数据']), '概览=' + JSON.stringify(ov));
  const rows = detailRows();
  assert(rows.length === 1 && rows[0].textContent === '暂无科研记录', '明细空态行异常');
  assert($('yearChart').innerHTML.includes('暂无科研记录'), '年度图无空态文案');
  return { hint: hint.textContent, overview: ov, detailEmptyRow: rows[0].textContent };
});

/* S3 手动③：T004 未登记 */
step('S3', '手动③ T004「未登记」桶与完整性提示', '级别图含未登记:1，提示含 r12 四缺失字段，摘要逐字基准', () => {
  selectTeacher('T004');
  assert($('levelChart').innerHTML.includes('未登记'), '级别图无未登记桶');
  assert($('pCompleteness').textContent.includes('r12：级别、年份、认定状态、被引'), '完整性提示=' + $('pCompleteness').textContent);
  const expected = '台账登记成果 1 项：已认定 0 项，未认定 1 项；覆盖 1/5 类（论文）；年份均未登记；论文被引合计暂无登记数据。';
  assert($('pSummary').textContent === expected, '摘要=' + $('pSummary').textContent);
  assert(overviewValues()[4] === '暂无登记数据', '被引展示=' + overviewValues()[4]);
  return { completeness: $('pCompleteness').textContent, summary: $('pSummary').textContent };
});

/* S4 手动④：非法导入保持 + 合法导入重置 */
step('S4', '手动④ 非法导入画像保持；合法导入重置', '错误文案逐字；摘要不变；合法导入后卡片隐藏、下拉重建', () => {
  selectTeacher('T001');
  const before = $('pSummary').textContent;
  $('importInput').value = '{bad json';
  $('importBtn').click();
  assert($('importMsg').textContent === '导入失败：JSON 无法解析', '错误=' + $('importMsg').textContent);
  assert($('pSummary').textContent === before, '摘要被改动');
  assert(card.hidden === false, '画像卡被隐藏');
  $('importInput').value = '{"teachers":[]}';
  $('importBtn').click();
  assert($('importMsg').textContent === '导入失败：缺少 records 数组', '错误2=' + $('importMsg').textContent);
  assert($('pSummary').textContent === before, '摘要被改动2');
  $('importInput').value = JSON.stringify(sample);
  $('importBtn').click();
  assert($('importMsg').textContent === '导入成功：4 名教师、12 条记录', '成功文案=' + $('importMsg').textContent);
  assert(card.hidden === true && $('teacherSelect').children.length === 5, '合法导入后未重置');
  return { error1: '导入失败：JSON 无法解析', error2: '导入失败：缺少 records 数组', summaryKept: true, success: $('importMsg').textContent };
});

/* S5 手动⑤：页内用例与 test-run.json 一致 */
step('S5', '手动⑤ 页内「运行自动用例 A–K」', '11 行全部「通过」，与 test-run.json 判定一致', () => {
  $('runCasesBtn').click();
  assert(caseLog.hidden === false, '用例日志未显示');
  const rows = caseTable.querySelector('tbody').children;
  assert(rows.length === 11, '行数=' + rows.length);
  const verdicts = rows.map(r => r.children[3].textContent);
  assert(verdicts.every(v => v === '通过'), '存在非通过行：' + JSON.stringify(verdicts));
  const official = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-run.json'), 'utf8'));
  const officialVerdicts = official.cases.map(c => c.verdict);
  assert(JSON.stringify(verdicts) === JSON.stringify(officialVerdicts), '与 test-run.json 不一致');
  return { rows: rows.length, verdicts: '11×通过', matchesOfficial: true };
});

/* S6 R3 界面层扫描（含用例日志在内的全部可见文本） */
step('S6', 'R3 加严扫描：全部界面文本（含用例日志）禁用词零命中', 'hits=[]', () => {
  selectTeacher('T003');
  const texts = Object.values(ids).map(e => e.textContent);
  texts.push($('typeChart').innerHTML, $('yearChart').innerHTML, $('levelChart').innerHTML);
  const hits = R.scanForbidden(texts);
  assert(hits.length === 0, '命中：' + JSON.stringify(hits));
  return { hits };
});

const passed = steps.filter(s => s.pass).length;
const log = {
  work: '科研画像 · DOM 仿真测试（模拟手动复核）',
  specVersion: 'v0.4',
  dateUtc: new Date().toISOString(),
  environment: 'Node ' + process.version + ' ＋ 最小 DOM 垫片（仿真，非真实浏览器）',
  boundary: '不覆盖：真实网络面板、渲染布局、浏览器控制台；正式手动复核（缺口②）仍待学员在真实浏览器执行。本记录为模拟证据，不得冒充真实观察。',
  summary: { total: steps.length, passed, failed: steps.length - passed },
  steps
};
fs.writeFileSync(path.join(__dirname, 'dom-sim-result.json'), JSON.stringify(log, null, 2) + '\n', 'utf8');
console.log('----------------------------------------');
console.log('DOM 仿真：' + passed + '/' + steps.length + ' 通过（模拟环境，非真实浏览器）');
console.log('结果已写入 dom-sim-result.json');
process.exitCode = passed === steps.length ? 0 : 1;
