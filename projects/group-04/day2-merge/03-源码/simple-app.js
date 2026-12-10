'use strict';
/* 两表合并 · 多指标可编辑版
   看（合并数据，按指标）→ 核（待审核，改 A/B/合并值）→ 导出（带修改标记与修改记录）。 */
const $ = id => document.getElementById(id);
const E = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const msg = t => { $('msg').textContent = t || ''; };
const now = () => new Date().toISOString();
const fmt = t => { const d = new Date(t); const p = n => String(n).padStart(2, '0'); return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };

const ROLES = { p: '居民代号', v: '就诊号', dev: '设备域', mid: '采集号', ref: '转抄自采集号', kind: '记录性质', cond: '测量条件', val: '读数' };
const ALIASES = { v: ['访视编码'], mid: ['ExamID'], val: ['登记心率', '采集心率', 'HR'] };

/* 两张空表共有的指标（用你给的表头做字段字典；a/b 为两侧列名，按规范化匹配） */
const INDICATORS = [
  { id: 'hr', label: '心率', unit: '次/分', a: ['HR', '登记心率'], b: ['HR', '采集心率'] },
  { id: 'sbp', label: '收缩压', unit: 'mmHg', a: ['BSBP'], b: ['bSBP'] },
  { id: 'dbp', label: '舒张压', unit: 'mmHg', a: ['BDBP'], b: ['bDBP'] },
  { id: 'sevr', label: '心内膜下心肌存活率', unit: '%', a: ['SEVR% 心内膜下心肌 存活率〈100', 'SEVR%'], b: ['SEVR'] },
  { id: 'csbp', label: '中心动脉收缩压', unit: 'mmHg', a: ['CSBP 中心动脉收缩压', 'CSBP'], b: ['cSBP'] },
  { id: 'cpp', label: '中心脉压', unit: 'mmHg', a: ['CPP 中心脉压） 50', 'CPP'], b: ['cPP'] },
  { id: 'aix', label: '增强指数', unit: '%', a: ['Aix% 增强指数 25-30〉30', 'Aix%'], b: ['Aix'] },
  { id: 'ap', label: '反射波增强', unit: '', a: ['AP'], b: ['AP'] },
  { id: 'pwv', label: '脉搏波速度', unit: 'm/s', a: ['PWV 7-10 〉10', 'PWV'], b: [] },
];
const IND_LABEL = { same: '一致', onlyA: '仅 A 侧', onlyB: '仅 B 侧', conflict: '数值冲突', format: '数值格式', empty: '未填' };

const norm = s => String(s == null ? '' : s).replace(/\s+/g, '').toUpperCase();
const numOf = v => { if (v == null) return null; const s = String(v).trim(); if (s === '') return null; const n = Number(s); return Number.isFinite(n) ? n : null; };
const display = v => { if (v == null || v === '') return '—'; const n = numOf(v); return n == null ? String(v) : String(Math.round(n * 100) / 100); };

let books = [], rows = [], config = [], model = null, busy = false, q = '', view = 'data', selInd = 'hr';
let indCols = { A: {}, B: {} };
let mainFilter = 'all', reviewFilter = 'all';
let edits = {}, decisions = {}, notes = {}, log = [], ov = {};
let ignored = new Set();

function cell(c) {
  let v = c.value; if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') { if ('formula' in v || 'sharedFormula' in v) return v.result ?? ''; if (v.richText) return v.richText.map(x => x.text).join(''); return v.text ?? c.text; }
  return v;
}
function headers(ws, h) { const a = []; ws.getRow(h).eachCell((c, i) => { if (cell(c) !== '') a.push([i, String(cell(c))]); }); return a; }
function guessRow(ws) { for (let i = 1; i <= Math.min(12, ws.rowCount); i++) { if (new Set(headers(ws, i).map(a => a[1])).size >= 3) return i; } return 1; }
function findCol(hs, names) { for (const nm of names) { const hit = hs.find(a => norm(a[1]) === norm(nm)); if (hit) return hit[0]; } return 0; }
function defaults(b, sheet, h) {
  const ws = b.wb.getWorksheet(sheet), hs = headers(ws, h), cols = {};
  for (const k of Object.keys(ROLES)) cols[k] = findCol(hs, [ROLES[k], ...(ALIASES[k] || [])]);
  return { sheet, h, cols };
}
function buildIndCols() {
  indCols = { A: {}, B: {} };
  ['A', 'B'].forEach(side => {
    const i = side === 'A' ? 0 : 1, c = config[i];
    const hs = headers(books[i].wb.getWorksheet(c.sheet), c.h);
    for (const ind of INDICATORS) {
      const names = side === 'A' ? ind.a : ind.b;
      const col = findCol(hs, names);
      if (col) indCols[side][ind.id] = col;
    }
  });
}

function mapUI() {
  $('mapPanel').hidden = false;
  $('maps').innerHTML = books.map((b, i) => {
    const c = config[i], hs = headers(b.wb.getWorksheet(c.sheet), c.h);
    return '<div class="note"><h3>' + ('AB'[i]) + ' · ' + E(b.name) + '</h3>' +
      '<label>工作表 <select data-i="' + i + '" data-k="sheet">' + b.wb.worksheets.map(w => '<option' + (w.name === c.sheet ? ' selected' : '') + '>' + E(w.name) + '</option>').join('') + '</select></label>' +
      '<label>表头行 <input type="number" min="1" max="50" data-i="' + i + '" data-k="h" value="' + c.h + '"></label>' +
      Object.keys(ROLES).map(k => '<label>' + E(ROLES[k]) + ' <select data-i="' + i + '" data-k="col-' + k + '"><option value="0">（不用）</option>' +
        hs.map(([n, name]) => '<option value="' + n + '"' + (c.cols[k] === n ? ' selected' : '') + '>' + E(name) + ' · 第' + n + '列</option>').join('') + '</select></label>').join('') +
      '</div>';
  }).join('');
}
$('maps').onchange = e => {
  const d = e.target.dataset; if (!d.k) return;
  const i = +d.i;
  if (d.k === 'sheet') { config[i] = defaults(books[i], e.target.value, config[i].h); mapUI(); }
  else if (d.k === 'h') { config[i] = defaults(books[i], config[i].sheet, Math.max(1, Math.min(50, +e.target.value || 1))); mapUI(); }
  else { config[i].cols[d.k.slice(4)] = +e.target.value; }
  $('mergeBtn').disabled = false; msg('列对应有改动，点「合并这两张表」重新生成。');
};

function rebuildRows() {
  const out = [];
  books.forEach((b, i) => {
    const side = 'AB'[i], c = config[i], ws = b.wb.getWorksheet(c.sheet);
    for (const k of ['p', 'v', 'val']) if (!c.cols[k]) throw Error('表 ' + side + ' 缺少「' + ROLES[k] + '」列，请在"列对应"里选一下');
    if (!c.cols.mid && !c.cols.ref) throw Error('表 ' + side + ' 需要「采集号」或「转抄自采集号」其中一列');
    for (let n = c.h + 1; n <= ws.rowCount; n++) {
      const row = ws.getRow(n);
      if (!row.hasValues || !row.values.some(x => x != null && x !== '')) continue;
      const r = { side, num: n, sheet: c.sheet, file: b.name, id: b.hash + ':' + c.sheet + ':' + n, addr: ws.getCell(n, c.cols.val).address, ind: {} };
      for (const [k, col] of Object.entries(c.cols)) r[k] = col ? String(cell(ws.getCell(n, col))).trim() : '';
      for (const ind of INDICATORS) {
        const col = indCols[side][ind.id];
        if (!col) continue;
        const v = cell(ws.getCell(n, col));
        if (v !== '' && v != null) r.ind[ind.id] = String(v).trim();
      }
      /* 病人上下文 */
      const meta = {};
      for (const [hdr, key] of [['日期', 'date'], ['年龄', 'age'], ['性别\n（男1女2）', 'sex'], ['性别（男1女2）', 'sex']]) {
        const col = (() => { const hs = headers(ws, c.h); const hit = hs.find(a => a[1] === hdr || norm(a[1]) === norm(hdr)); return hit ? hit[0] : 0; })();
        if (col) meta[key] = String(cell(ws.getCell(n, col))).trim();
      }
      if (!meta.age) { const hs = headers(ws, c.h); const hit = hs.find(a => norm(a[1]) === 'AGE'); if (hit) meta.age = String(cell(ws.getCell(n, hit[0]))).trim(); }
      if (!meta.sex) { const hs = headers(ws, c.h); const hit = hs.find(a => norm(a[1]) === 'SEX'); if (hit) meta.sex = String(cell(ws.getCell(n, hit[0]))).trim(); }
      r.meta = meta;
      r.val = r.ind.hr != null ? r.ind.hr : r.val;
      out.push(r);
    }
  });
  return out;
}

function remerge() {
  model = MergeCore.merge(rows.filter(r => !ignored.has(r.id)), decisions, true);
  render();
}
function apply() {
  try {
    buildIndCols();
    rows = rebuildRows().map(r => ({ ...r, cond: r.cond || '（未标注条件）' }));
    remerge();
    $('export').disabled = false;
    msg('');
    return true;
  } catch (e) { msg('合并失败：' + e.message); return false; }
}

function indOf(id) { return INDICATORS.find(i => i.id === id); }
function indValues(e, ind) {
  const pick = side => { for (const r of e.rows.filter(x => x.side === side)) { const v = r.ind ? r.ind[ind.id] : undefined; if (v != null && String(v).trim() !== '') return v; } return null; };
  const ra = pick('A'), rb = pick('B');
  const na = numOf(ra), nb = numOf(rb);
  let state;
  if (ra != null && rb != null) state = (na == null || nb == null) ? 'format' : (na === nb ? 'same' : 'conflict');
  else if (ra != null) state = na == null ? 'format' : 'onlyA';
  else if (rb != null) state = nb == null ? 'format' : 'onlyB';
  else state = 'empty';
  return { a: ra, b: rb, na, nb, state, merged: state === 'same' ? na : state === 'onlyA' ? na : state === 'onlyB' ? nb : null };
}
function ovKey(e, ind) { return e.id + '|' + ind.id; }
function ovOf(e, ind) { return ov[ovKey(e, ind)]; }
function finalMerged(e, ind) { const o = ovOf(e, ind), v = indValues(e, ind); return o ? o.merged : v.merged; }
function metaOf(e) {
  const rs = e.rows || [e];
  const ra = rs.find(r => r.side === 'A'), rb = rs.find(r => r.side === 'B');
  const pick = (k) => (ra && ra.meta && ra.meta[k]) || (rb && rb.meta && rb.meta[k]) || '';
  const sex = String(pick('sex'));
  return { date: pick('date') || '—', age: pick('age') || '—', sex: sex === '1' ? '男' : sex === '2' ? '女' : (sex || '—') };
}
function stateClass(st) { return st === 'same' ? 'ok' : (st === 'onlyA' || st === 'onlyB') ? 'one' : st === 'conflict' ? 'warn' : st === 'format' ? 'danger' : 'empty'; }
function labelOf(st) { return IND_LABEL[st] || st; }
function eventHit(e, kw) { return !kw || e.rows.some(r => [r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)); }
function isDup(e) { return e.state === '编号重复，归属待核'; }

function switchView(v) {
  view = v;
  for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'view-' + v;
  for (const b of document.querySelectorAll('.side-item')) b.classList.toggle('active', b.dataset.view === v);
}
function setIndHeaders() {
  const ind = indOf(selInd);
  const u = ind.unit ? '（' + ind.unit + '）' : '';
  $('thA').textContent = '手抄·' + ind.label + u;
  $('thB').textContent = '设备·' + ind.label + u;
  $('thM').textContent = '合并值' + u;
}

function render() {
  if (!model) return;
  const ind = indOf(selInd);
  setIndHeaders();
  const groups = model.groups.slice().sort((a, b) => a.p.localeCompare(b.p) || a.v.localeCompare(b.v));
  const n = { all: 0, same: 0, onlyA: 0, onlyB: 0, conflict: 0, format: 0, empty: 0 };
  for (const g of groups) for (const e of g.events.values()) { n.all++; n[indValues(e, ind).state]++; }
  const kw = q.trim().toLowerCase();

  /* ---- 合并数据 ---- */
  let mainHtml = '', mainCount = 0, mainTotal = 0;
  for (const g of groups) for (const e of g.events.values()) {
    if (isDup(e)) continue;
    const v = indValues(e, ind), o = ovOf(e, ind);
    const usable = o || ['same', 'onlyA', 'onlyB'].includes(v.state);
    if (!usable) continue;
    mainTotal++;
    const cls = stateClass(v.state);
    if (mainFilter !== 'all' && mainFilter !== v.state && !o) continue;
    if (!eventHit(e, kw)) continue;
    mainCount++;
    const meta = metaOf(e), src = e.rows.map(r => r.side + '·' + r.addr).join(' ');
    const cellChanged = e.rows.some(r => log.some(L => L.kind === 'cell' && L.key === r.id + '|' + ind.id));
    const mod = o || cellChanged;
    const txt = (o && o.side ? '人工（采用 ' + o.side + ' 侧）' : (o ? '人工修改' : labelOf(v.state))) + (cellChanged ? ' · 读数已改' : '');
    mainHtml += '<tr class="' + (mod ? 'mod' : cls) + '"><td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(meta.date) + '</td><td>' + E(meta.age + ' / ' + meta.sex) + '</td>' +
      '<td>' + E(e.mid) + '<br><small>' + E(e.dev || '—') + '</small></td>' +
      '<td>' + E(display(v.a)) + '</td><td>' + E(display(v.b)) + '</td>' +
      '<td class="ed" data-e="' + E(e.id) + '"><span>' + E(display(finalMerged(e, ind))) + '</span></td>' +
      '<td>' + E(txt) + '</td><td><small>' + E(src) + '</small></td></tr>';
  }
  $('out').querySelector('tbody').innerHTML = mainHtml || '<tr><td colspan="10">（没有匹配的可用行）</td></tr>';
  $('count').textContent = '可用 ' + mainTotal + ' 条 · 当前指标：' + ind.label + (mainFilter !== 'all' ? ' · 只看「' + labelOf(mainFilter) + '」显示 ' + mainCount + ' 条' : '') + (kw ? ' · 搜索「' + E(q.trim()) + '」' : '');

  /* ---- 待审核 ---- */
  let revHtml = '', revCount = 0, revTotal = 0, extraCount = 0;
  const actBtn = (label, act, key, cls) => '<button class="act' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" ' + key + '>' + label + '</button>';
  const edCell = (r, val) => r ? '<td class="ed" data-r="' + E(r.id) + '"><span>' + (E(display(val))) + '</span></td>' : '<td>—</td>';
  for (const g of groups) for (const e of g.events.values()) {
    const v = indValues(e, ind), o = ovOf(e, ind), dup = isDup(e);
    const bad = !o && ['conflict', 'format', 'empty'].includes(v.state);
    if (!dup && !bad) continue;
    revTotal++;
    if (reviewFilter !== 'all' && reviewFilter !== v.state && !(dup && reviewFilter === 'dup')) continue;
    if (!eventHit(e, kw)) continue;
    revCount++;
    const meta = metaOf(e), src = e.rows.map(r => r.side + '·' + r.addr).join(' ');
    const rowA = e.rows.find(r => r.side === 'A'), rowB = e.rows.find(r => r.side === 'B');
    let actions = '';
    if (v.state === 'conflict' || v.state === 'format') {
      if (rowA) actions += actBtn('采用 A（' + E(display(v.a)) + '）', 'useA', 'data-e="' + E(e.id) + '"', 'primary');
      if (rowB) actions += actBtn('采用 B（' + E(display(v.b)) + '）', 'useB', 'data-e="' + E(e.id) + '"', 'primary');
    }
    actions += actBtn('标记已核', 'note', 'data-e="' + E(e.id) + '"', '');
    actions += actBtn('忽略此行', 'ignore', 'data-e="' + E(e.id) + '"', '');
    actions += '<br><small>当前指标：' + E(ind.label) + '；A/B 可直接点改</small>';
    const label = (dup ? '同号重复' : '') + (dup && bad ? ' + ' : '') + (bad ? labelOf(v.state) : '') + (!dup && !bad ? '（已处理）' : '');
    revHtml += '<tr><td><b>' + E(label) + '</b><br><small>' + (dup ? '同一采集号出现两次' : bad ? (v.state === 'conflict' ? '两侧数值不同' : v.state === 'format' ? '读数不是数字' : '两侧都没读数') : '') + '</small></td>' +
      '<td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(meta.date) + '</td><td>' + E(e.mid) + '</td>' +
      edCell(rowA, v.a) + edCell(rowB, v.b) + '<td><small>' + E(src) + '</small></td><td>' + actions + '</td></tr>';
  }
  for (const g of groups) for (const x of g.pending) {
    const r = x.r;
    revTotal++;
    if (reviewFilter !== 'all' && reviewFilter !== 'pending') continue;
    if (kw && ![r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)) continue;
    revCount++;
    const key = 'data-row="' + E(r.id) + '"';
    revHtml += '<tr><td><b>测量归属待核</b><br><small>缺采集凭据：补采集号或忽略</small></td><td>' + E(r.p) + '</td><td>' + E(r.v) + '</td><td>' + E(metaOf(r).date) + '</td><td>（待补）</td>' +
      (r.side === 'A' ? edCell(r, r.ind ? r.ind[ind.id] : '') : '<td>—</td>') + (r.side === 'B' ? edCell(r, r.ind ? r.ind[ind.id] : '') : '<td>—</td>') +
      '<td><small>' + E(r.side + '·' + r.addr) + '</small></td><td>' +
      '<select class="act-select" data-role="action"><option value="copy">同一次副本</option><option value="independent">独立复测</option></select> ' +
      '<input class="act-input" data-role="dev" value="' + E(r.dev || '') + '" placeholder="设备域"> ' +
      '<input class="act-input" data-role="mid" placeholder="采集号"> ' +
      '<button class="act primary" data-act="assign" ' + key + '>补上并归属</button> ' +
      actBtn('忽略此行', 'ignoreRow', key, '') + '</td></tr>';
  }
  for (const g of groups) for (const x of g.excluded) {
    const r = x.r;
    if (kw && ![r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)) continue;
    extraCount++;
    revHtml += '<tr><td><b>已排除</b><br><small>设备汇总读数，不参与合并</small></td><td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(metaOf(r).date) + '</td><td>' + E(r.mid) + '</td>' +
      '<td>' + (r.side === 'A' ? E(display(r.ind ? r.ind[ind.id] : '')) : '—') + '</td><td>' + (r.side === 'B' ? E(display(r.ind ? r.ind[ind.id] : '')) : '—') + '</td>' +
      '<td><small>' + E(r.side + '·' + r.addr) + '</small></td><td><small>' + E(x.why) + '</small></td></tr>';
  }
  for (const r of rows) {
    if (!ignored.has(r.id)) continue;
    if (kw && ![r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)) continue;
    extraCount++;
    revHtml += '<tr><td><b>人工忽略</b><br><small>不参与合并</small></td><td>' + E(r.p) + '</td><td>' + E(r.v) + '</td><td>' + E(metaOf(r).date) + '</td><td>' + E(r.mid || '—') + '</td>' +
      '<td>' + (r.side === 'A' ? E(display(r.ind ? r.ind[ind.id] : '')) : '—') + '</td><td>' + (r.side === 'B' ? E(display(r.ind ? r.ind[ind.id] : '')) : '—') + '</td>' +
      '<td><small>' + E(r.side + '·' + r.addr) + '</small></td><td>' + actBtn('恢复此行', 'restore', 'data-row="' + E(r.id) + '"', '') + '</td></tr>';
  }
  $('reviewCount').textContent = revTotal + ' 条' + (extraCount ? ' · 另有 ' + extraCount + ' 条已排除/已忽略' : '') + (reviewFilter !== 'all' ? ' · 只看「' + (reviewFilter === 'pending' ? '待归属' : reviewFilter === 'dup' ? '同号重复' : labelOf(reviewFilter)) + '」显示 ' + revCount + ' 条' : '') + (kw ? ' · 搜索「' + E(q.trim()) + '」' : '');
  $('review').querySelector('tbody').innerHTML = revHtml || '<tr><td colspan="9">（没有待审核的行）</td></tr>';

  /* ---- 修改记录 ---- */
  $('logCount').textContent = log.length + ' 条';
  $('log').querySelector('tbody').innerHTML = log.length ? log.map((L, i) =>
    '<tr><td>' + E(fmt(L.time)) + '</td><td>' + E(L.type) + '</td><td>' + E(L.p + ' / ' + L.v) + '</td><td>' + E(L.mid || '') + '</td>' +
    '<td>' + E(L.from || '—') + '</td><td><b>' + E(L.to || '—') + '</b></td><td><button class="act" data-undo="' + i + '">撤销</button></td></tr>').join('') :
    '<tr><td colspan="7">（还没有修改）</td></tr>';

  /* ---- 统计标签 ---- */
  $('stats').innerHTML = [['all', '全部', n.all], ['same', '一致', n.same], ['onlyA', '仅A', n.onlyA], ['onlyB', '仅B', n.onlyB], ['conflict', '冲突', n.conflict], ['format', '格式', n.format], ['empty', '未填', n.empty]]
    .map(([k, t, c]) => {
      const active = (k === 'all') ? (mainFilter === 'all' && reviewFilter === 'all') : (mainFilter === k || reviewFilter === k);
      return '<button class="chip ' + stateClass(k === 'all' ? 'same' : k) + (k === 'all' ? ' all' : '') + (active ? ' active' : '') + '" data-f="' + k + '">' + t + ' <b>' + c + '</b></button>';
    }).join('');

  $('cntData').textContent = mainTotal;
  $('cntReview').textContent = revTotal;
  $('cntLog').textContent = log.length;
}

/* ---- 合并值：点击即改（按当前指标） ---- */
$('out').addEventListener('click', ev => {
  const td = ev.target.closest('td.ed'); if (!td || td.querySelector('input')) return;
  const e = eventById(td.dataset.e), ind = indOf(selInd); if (!e) return;
  const cur = display(finalMerged(e, ind));
  td.innerHTML = '<input class="celledit" value="' + E(cur === '—' ? '' : cur) + '">';
  const inp = td.querySelector('input'); inp.focus(); inp.select();
  inp.addEventListener('keydown', k => { if (k.key === 'Enter') inp.blur(); if (k.key === 'Escape') { inp.value = cur === '—' ? '' : cur; inp.blur(); } });
  inp.addEventListener('blur', () => commitMerge(e.id, inp.value));
});
function eventById(eid) { return (model ? [...model.groups].flatMap(g => [...g.events.values()]).find(e => e.id === eid) : null) || null; }
function commitMerge(eid, raw) {
  const e = eventById(eid), ind = indOf(selInd); if (!e) return;
  const cur = display(finalMerged(e, ind));
  const val = String(raw).trim();
  if (val === (cur === '—' ? '' : cur)) { render(); return; }
  const num = numOf(val);
  ov[ovKey(e, ind)] = { merged: val === '' ? null : (num == null ? val : num), side: null, time: now() };
  log.push({ time: now(), kind: 'merge', key: ovKey(e, ind), fromVal: cur === '—' ? '' : cur, type: '修改合并值（' + ind.label + '）', p: e.p, v: e.v, mid: e.mid, from: cur, to: display(val) });
  render(); msg('已修改合并值。');
}

/* ---- 待审核：A/B 读数点击即改 ---- */
$('review').addEventListener('click', ev => {
  const td = ev.target.closest('td.ed'); if (!td || td.querySelector('input')) return;
  const rowId = td.dataset.r; if (!rowId) return;
  const row = rows.find(r => r.id === rowId); if (!row) return;
  const cur = display(row.ind ? row.ind[selInd] : '');
  td.innerHTML = '<input class="celledit" value="' + E(cur === '—' ? '' : cur) + '">';
  const inp = td.querySelector('input'); inp.focus(); inp.select();
  inp.addEventListener('keydown', k => { if (k.key === 'Enter') inp.blur(); if (k.key === 'Escape') { inp.value = cur === '—' ? '' : cur; inp.blur(); } });
  inp.addEventListener('blur', () => commitRowInd(rowId, inp.value));
});
function commitRowInd(rowId, raw) {
  const row = rows.find(r => r.id === rowId), ind = indOf(selInd); if (!row) return;
  const cur = display(row.ind ? row.ind[ind.id] : '');
  const val = String(raw).trim();
  if (val === (cur === '—' ? '' : cur)) { render(); return; }
  if (!row.ind) row.ind = {};
  row.ind[ind.id] = val === '' ? null : val;
  if (ind.id === 'hr') row.val = row.ind.hr;
  log.push({ time: now(), kind: 'cell', key: rowId + '|' + ind.id, fromVal: cur === '—' ? '' : cur, type: '修改 ' + row.side + ' 侧·' + ind.label, p: row.p, v: row.v, mid: row.mid || '', from: cur, to: display(val) });
  render(); msg('已修改读数，相关状态已重新计算。');
}

/* ---- 待审核：动作 ---- */
$('review').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, ind = indOf(selInd);
  try {
    if (act === 'useA' || act === 'useB') {
      const e = eventById(b.dataset.e); if (!e) return;
      const side = act === 'useA' ? 'A' : 'B';
      const v = indValues(e, ind);
      const val = side === 'A' ? v.na : v.nb;
      if (val == null) throw Error('这一侧没有可用数值，不能采用');
      ov[ovKey(e, ind)] = { merged: val, side: side, time: now() };
      log.push({ time: now(), kind: 'merge', key: ovKey(e, ind), fromVal: '', type: '采用 ' + side + ' 侧（' + ind.label + '）', p: e.p, v: e.v, mid: e.mid, from: '待核', to: display(val) });
    } else if (act === 'note') {
      const e = eventById(b.dataset.e); if (!e) return;
      notes[e.id] = '已核实';
      log.push({ time: now(), kind: 'note', key: e.id, type: '标记已核实', p: e.p, v: e.v, mid: e.mid, from: '', to: '' });
    } else if (act === 'ignore') {
      const e = eventById(b.dataset.e); if (!e) return;
      const ids = e.rows.map(r => r.id); ids.forEach(id => ignored.add(id));
      log.push({ time: now(), kind: 'ignore', key: e.id, ids: ids, type: '忽略整组', p: e.p, v: e.v, mid: e.mid, from: '', to: '忽略' });
    } else if (act === 'ignoreRow') {
      const rid = b.dataset.row, row = rows.find(r => r.id === rid);
      ignored.add(rid);
      log.push({ time: now(), kind: 'ignore', key: rid, ids: [rid], type: '忽略此行', p: row ? row.p : '', v: row ? row.v : '', mid: row ? (row.mid || '') : '', from: '', to: '忽略' });
    } else if (act === 'assign') {
      const tr = b.closest('tr');
      const mid = tr.querySelector('[data-role=mid]').value.trim();
      const dev = tr.querySelector('[data-role=dev]').value.trim() || 'LAB1';
      const action = tr.querySelector('[data-role=action]').value;
      if (!mid) throw Error('请先填采集号（如 M01）');
      const rid = b.dataset.row;
      let row = null;
      for (const g of model.groups) for (const x of g.pending) if (x.r.id === rid) row = x.r;
      if (!row) throw Error('找不到这一行');
      decisions['r:' + rid] = { action: action, mid: mid, dev: dev, time: now() };
      log.push({ time: now(), kind: 'row', key: 'r:' + rid, type: action === 'copy' ? '补采集号（副本）' : '补采集号（独立）', p: row.p, v: row.v, mid: mid, from: '', to: mid });
    } else if (act === 'restore') {
      ignored.delete(b.dataset.row);
      const i = log.findIndex(L => L.kind === 'ignore' && L.key === b.dataset.row);
      if (i >= 0) log.splice(i, 1);
    }
    remerge(); if (act !== 'restore') msg('已记录，相关行已重新归类。');
  } catch (e) { msg('处理失败：' + e.message); }
});

/* ---- 撤销 ---- */
$('log').addEventListener('click', ev => {
  const b = ev.target.closest('[data-undo]'); if (!b) return;
  const idx = +b.dataset.undo, L = log[idx]; if (!L) return;
  if (L.kind === 'merge') delete ov[L.key];
  else if (L.kind === 'cell') {
    const [rid, indId] = L.key.split('|');
    const row = rows.find(r => r.id === rid);
    if (row && row.ind) row.ind[indId] = L.fromVal === '' ? null : L.fromVal;
    if (row && indId === 'hr') row.val = row.ind.hr;
  } else if (L.kind === 'decision') delete decisions[L.key];
  else if (L.kind === 'note') delete notes[L.key];
  else if (L.kind === 'row') delete decisions[L.key];
  else if (L.kind === 'ignore') (L.ids || [L.key]).forEach(id => ignored.delete(id));
  log.splice(idx, 1);
  remerge(); msg('已撤销该条修改。');
});

/* ---- 搜索 / 指标 / 标签 / 侧边栏 ---- */
$('q').oninput = () => { q = $('q').value; render(); };
$('ind').onchange = () => { selInd = $('ind').value; mainFilter = 'all'; reviewFilter = 'all'; render(); };
$('stats').onclick = e => {
  const btn = e.target.closest('[data-f]'); if (!btn) return;
  const f = btn.dataset.f;
  if (f === 'all') { mainFilter = 'all'; reviewFilter = 'all'; }
  else if (['same', 'onlyA', 'onlyB'].includes(f)) { mainFilter = mainFilter === f ? 'all' : f; }
  else { reviewFilter = reviewFilter === f ? 'all' : f; switchView('review'); }
  render();
};
$('side').addEventListener('click', ev => { const b = ev.target.closest('[data-view]'); if (b) switchView(b.dataset.view); });
$('sideToggle').onclick = () => { document.body.classList.toggle('collapsed'); };

/* ---- 读取文件 ---- */
async function pairLoad(files) {
  if (busy) return; busy = true;
  try {
    const pair = await Promise.all(files.map(async f => {
      if (!f.bytes.length) throw Error('文件为空');
      if (f.bytes.length > 12 * 1024 * 1024) throw Error('文件超过 12MB');
      const wb = new ExcelJS.Workbook(); await wb.xlsx.load(f.bytes);
      if (!wb.worksheets.length) throw Error('没有工作表');
      const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', f.bytes)), v => v.toString(16).padStart(2, '0')).join('');
      return { ...f, hash, wb };
    }));
    if (pair[0].hash === pair[1].hash) throw Error('两张表是同一个文件，请选两个不同的文件');
    books = pair;
    edits = {}; decisions = {}; notes = {}; log = []; ov = {}; ignored = new Set(); q = ''; $('q').value = '';
    config = books.map(b => { const ws = b.wb.worksheets[0]; return defaults(b, ws.name, guessRow(ws)); });
    mapUI();
    const ok = apply();
    $('mergeBtn').disabled = !ok;
    if (ok) msg('已读取：A = ' + books[0].name + '　B = ' + books[1].name + '。可切指标查看，侧边可切「待审核」。');
  } catch (e) { msg('读取失败：' + e.message); }
  finally { busy = false; }
}
$('sample').onclick = () => pairLoad(SAMPLES['标准'].map(x => ({ name: x.name, bytes: Uint8Array.from(atob(x.bytes), c => c.charCodeAt(0)) })));
$('mergeBtn').onclick = () => { if (books.length) apply(); };
$('upA').onchange = $('upB').onchange = async () => {
  const fa = $('upA').files[0], fb = $('upB').files[0];
  if (fa && fb) await pairLoad(await Promise.all([fa, fb].map(async f => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) }))));
  else msg('还差一张表：请把两张 .xlsx 都选上（表 A 和表 B）。');
};

/* ---- 导出 ---- */
$('export').onclick = async () => {
  try {
    if (!model) throw Error('还没有可导出的数据');
    const wb = new ExcelJS.Workbook(); wb.creator = '两表合并 · 课堂版';
    const groups = model.groups.slice().sort((a, b) => a.p.localeCompare(b.p) || a.v.localeCompare(b.v));
    const sh = wb.addWorksheet('合并数据');
    const head = ['居民代号', '就诊号', '日期', '年龄', '性别', '采集号', '设备域'];
    for (const ind of INDICATORS) head.push('手抄·' + ind.label + (ind.unit ? '(' + ind.unit + ')' : ''), '设备·' + ind.label + (ind.unit ? '(' + ind.unit + ')' : ''), '合并·' + ind.label);
    head.push('是否修改', '问题说明', '修改备注', '来源单元格');
    sh.addRow(head); sh.getRow(1).font = { bold: true }; sh.views = [{ state: 'frozen', ySplit: 1, xSplit: 7 }];
    let rowIdx = 1;
    for (const g of groups) for (const e of g.events.values()) {
      if (isDup(e)) continue;
      const meta = metaOf(e);
      const cells = [g.p, g.v, meta.date, meta.age, meta.sex, e.mid, e.dev];
      const problems = [];
      let anyMod = false;
      for (const ind of INDICATORS) {
        const v = indValues(e, ind), o = ovOf(e, ind);
        const cellChanged = e.rows.some(r => log.some(L => L.kind === 'cell' && L.key === r.id + '|' + ind.id));
        const mod = o || cellChanged;
        if (mod) anyMod = true;
        if (!o && ['conflict', 'format', 'empty'].includes(v.state)) problems.push(ind.label + '：' + labelOf(v.state));
        cells.push(v.a == null ? '' : display(v.a), v.b == null ? '' : display(v.b), o ? display(o.merged) : (v.merged == null ? '' : display(v.merged)));
      }
      cells.push(anyMod ? '是' : '否', problems.join('；'), notes[e.id] || (anyMod ? '人工修改' : ''), e.rows.map(r => r.side + '!' + r.addr).join(' '));
      const row = sh.addRow(cells);
      if (anyMod) row.eachCell({ includeEmpty: true }, c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3CD' } }; });
    }
    const lg = wb.addWorksheet('修改记录');
    lg.addRow(['时间', '类型', '居民 / 就诊', '采集号', '原值', '新值']); lg.getRow(1).font = { bold: true };
    for (const L of log) lg.addRow([fmt(L.time), L.type, L.p + ' / ' + L.v, L.mid || '', L.from || '', L.to || '']);
    const loose = [];
    for (const g of model.groups) { for (const x of g.pending) loose.push([g.p, g.v, x.why, x.r]); for (const x of g.excluded) loose.push([g.p, g.v, x.why, x.r]); }
    for (const x of model.loose) loose.push([x.r.p || '', x.r.v || '', x.why, x.r]);
    for (const r of rows) if (ignored.has(r.id)) loose.push([r.p, r.v, '人工忽略', r]);
    if (loose.length) {
      const lsh = wb.addWorksheet('待审核与排除');
      lsh.addRow(['居民代号', '就诊号', '原因', '来源', '原值']); lsh.getRow(1).font = { bold: true };
      for (const [p, v, why, r] of loose) lsh.addRow([p, v, why, r.side + '!' + r.addr, r.ind && r.ind[selInd] != null ? r.ind[selInd] : r.val]);
    }
    books.forEach((b, i) => {
      const c = config[i], ws = b.wb.getWorksheet(c.sheet), copy = wb.addWorksheet('原表' + 'AB'[i]);
      for (let n = 1; n <= ws.rowCount; n++) { const row = ws.getRow(n); row.eachCell((x, col) => { copy.getCell(n, col).value = cell(x); }); }
    });
    const buf = await wb.xlsx.writeBuffer();
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a'); a.href = url; a.download = '两表合并结果.xlsx'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    msg('已导出「两表合并结果.xlsx」：合并数据（含全部指标）+ 修改记录 + 待审核与排除 + 两张原表。');
  } catch (e) { msg('导出失败：' + e.message); }
};

/* 初始化 */
$('ind').innerHTML = INDICATORS.map(i => '<option value="' + i.id + '">' + i.label + (i.unit ? '（' + i.unit + '）' : '') + '</option>').join('');
$('ind').value = selInd;
switchView('data');
try { $('sample').click(); } catch (e) { msg('样例数据不可用：' + e.message); }
