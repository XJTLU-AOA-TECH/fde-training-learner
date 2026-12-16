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
const IND_LABEL = { choose:'待确认采用值', preferred: '有差异 · 采用设备值', same: '一致', onlyA: '仅 A 侧', onlyB: '仅 B 侧', conflict: '数值冲突', format: '数值格式', empty: '未填' };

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

function fields(side) {
  const i = side === 'A' ? 0 : 1;
  const cfg = config[i];
  const ws = books[i].wb.getWorksheet(cfg.sheet);
  return headers(ws, cfg.h).map(([col, name]) => ({side, col, name, ws}));
}
function sourceLink(r, ind) {
  const i = r.side === 'A' ? 0 : 1;
  const col = indCols[r.side][ind.id];
  const addr = col ? books[i].wb.getWorksheet(r.sheet).getCell(r.num,col).address : '第'+r.num+'行';
  return '<button class="act" data-source="'+E(r.id)+'">'+E(r.side+' · '+addr)+'</button>';
}
document.addEventListener('click', ev => {
  const target = ev.target.closest('[data-source]');
  if (!target) return;
  const r = rows.find(x => x.id === target.dataset.source);
  if (!r) return;
  $('sourceBody').innerHTML = '<p>'+E(r.file+' / '+r.sheet+' / 第 '+r.num+' 行')+'</p><table>'+
    fields(r.side).map(f => '<tr><th>'+E(f.name)+'</th><td>'+E(cell(f.ws.getCell(r.num,f.col)) || (cell(f.ws.getCell(r.num,f.col))===0?'0':'—'))+'</td></tr>').join('')+'</table>';
  $('sourceDialog').showModal();
});
function mapUI() {
  $('columns').innerHTML = ['A','B'].map(side => {
    const fs = fields(side);
    return '<p><b>表 '+side+' · '+fs.length+' 列</b><br>'+fs.map(f=>E(f.name)).join(' · ')+'</p>';
  }).join('');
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
    rows = rebuildRows();
    remerge();
    $('export').disabled = false;
    msg('');
    return true;
  } catch (e) { msg('合并失败：' + e.message); return false; }
}

function indOf(id) { return INDICATORS.find(i => i.id === id); }
function candidates(e,ind) {
  const items=e.rows.map(r=>({id:r.id,side:r.side,value:r.ind[ind.id],origin:r.file+' / '+r.sheet+' 第'+r.num+'行',short:'第'+r.num+'行'}));
  for (const side of ['A','B']) {
    const key=ovKey(e,ind)+'|'+side;
    if (!items.some(c=>c.side===side) && edits[key]!=null)
      items.push({id:key,side,value:edits[key],origin:'审核员补录',short:'人工补录'});
  }
  return items;
}
function candidateSignature(items) {
  return JSON.stringify(items.map(c=>[c.id,String(c.value??'')]));
}
function indValues(e, ind) {
  const items=candidates(e,ind);
  const sideText=side=>{
    const list=items.filter(c=>c.side===side);
    if(list.length>1) return list.map(c=>c.short+' '+display(c.value)).join(' / ');
    return list[0]?.value || (list[0]?.value===0 ? 0 : null);
  };
  const ra=sideText('A'), rb=sideText('B');
  const na = numOf(ra), nb = numOf(rb);
  let state;
  if (ra != null && rb != null) state = (na == null || nb == null) ? 'format' : (na === nb ? 'same' : 'conflict');
  else if (ra != null) state = na == null ? 'format' : 'onlyA';
  else if (rb != null) state = nb == null ? 'format' : 'onlyB';
  else state = 'empty';
  if (state === 'conflict' && $('policy').value === 'device' && !isDup(e)) state = 'preferred';
  const edited=log.some(l=>l.kind==='cell' && e.rows.some(r=>l.key===r.id+'|'+ind.id) ||
    l.kind==='extra' && ['A','B'].some(side=>l.key===ovKey(e,ind)+'|'+side));
  const multiSide = ['A','B'].some(side => items.filter(c=>c.side===side && numOf(c.value)!=null).length>1);
  if(edited || isDup(e) || multiSide) state='choose';
  return { a: ra, b: rb, na, nb, state, merged: state === 'preferred' ? nb : state === 'same' ? na : state === 'onlyA' ? na : state === 'onlyB' ? nb : null };
}
function ovKey(e, ind) { return e.id + '|' + ind.id; }
function ovOf(e, ind) {
  const o=ov[ovKey(e,ind)];
  if (!o) return null;
  if (!o.source) return !isDup(e) && indValues(e,ind).state!=='choose' ? o : null;
  return o.signature===candidateSignature(candidates(e,ind)) ? o : null;
}
function includedEvent(e){return !isDup(e) || INDICATORS.some(i=>ovOf(e,i));}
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

function signature(e, ind) {
  const v=indValues(e,ind);
  return JSON.stringify([e.rows.map(r=>r.id),v.a,v.b,finalMerged(e,ind)]);
}
function verified(e, ind) { return notes[ovKey(e,ind)] === signature(e,ind); }
function editorRow(r, ind) {
  const value=r.ind[ind.id];
  return '<button class="reading" data-r="'+E(r.id)+'" title="点击修订这条读数">'+E(value==null || value==='' ? '—' : value)+'</button>';
}
function sideCell(e, side, ind) {
  const rr=e.rows.filter(r=>r.side===side);
  if (rr.length) return '<td>'+rr.map(r=>editorRow(r,ind)+(rr.length>1?' <small>第'+r.num+'行</small>':'')).join('<br>')+'</td>';
  const value=edits[ovKey(e,ind)+'|'+side];
  return '<td><button class="reading" data-extra="'+E(e.id)+'" data-side="'+side+'" title="点击补录这一侧读数">'+E(value==null?'—':value)+'</button></td>';
}
function reviewReasons(e) {
  return INDICATORS.flatMap(ind => {
        if (ovOf(e,ind)) return [];
        if (indValues(e,ind).state==='choose') return [ind.label+'：待确认采用值'];
        if (!e.rows.some(r => indCols[r.side][ind.id]) || verified(e,ind)) return [];
        const v = indValues(e, ind);
        return ['conflict','format','empty'].includes(v.state) ? [ind.label+'：'+labelOf(v.state)] : [];
      });
}
function renderBalance() {
  const buckets = {A:[0,0,0,0,0], B:[0,0,0,0,0]};
  let output = 0;
  for (const group of model.groups) {
    for (const e of group.events.values()) {
      const paired = new Set(e.rows.map(r=>r.side)).size === 2;
      const category = reviewReasons(e).length ? 2 : paired ? 0 : 1;
      for (const r of e.rows) buckets[r.side][category]++;
      if (includedEvent(e)) output++;
    }
    for (const x of group.pending) buckets[x.r.side][2]++;
    for (const x of group.excluded) buckets[x.r.side][3]++;
  }
  for (const x of model.loose) buckets[x.r.side][2]++;
  for (const r of rows) if (ignored.has(r.id)) buckets[r.side][4]++;
  $('balance').innerHTML='<h3>导出前对账</h3><p>按原表行数统计，覆盖全部指标。含待核字段的记录统一计入待核。</p><table><thead><tr><th>来源</th><th>导入</th><th>已配对</th><th>仅单侧</th><th>待核</th><th>已排除</th><th>已忽略</th></tr></thead><tbody>'+
    ['A','B'].map(side=>'<tr><th>表 '+side+'</th><td>'+rows.filter(r=>r.side===side).length+'</td>'+buckets[side].map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+
    '</tbody></table><p>预计导出 '+output+' 条合并记录，来源对账 '+rows.length+' 行。已确定归属但有字段待核的记录仍保留在合并表。</p>';
}
$('reason').onchange=()=>{reviewFilter=$('reason').value;render();};
function render() {
  if (!model) return;
  const ind = indOf(selInd);
  renderBalance();
  $('reason').value = reviewFilter;
  setIndHeaders();
  const groups = model.groups.slice().sort((a, b) => a.p.localeCompare(b.p) || a.v.localeCompare(b.v));
  const n = { choose:0, all: 0, preferred: 0, same: 0, onlyA: 0, onlyB: 0, conflict: 0, format: 0, empty: 0 };
  for (const g of groups) for (const e of g.events.values()) { n.all++; if(!ovOf(e,ind)) n[indValues(e, ind).state]++; }
  const kw = q.trim().toLowerCase();

  /* ---- 合并数据 ---- */
  let mainHtml = '', mainCount = 0, mainTotal = 0;
  for (const g of groups) for (const e of g.events.values()) {
    if (!includedEvent(e)) continue;
    const v = indValues(e, ind), o = ovOf(e, ind);
    if (!o && v.state === 'choose') continue;
    mainTotal++;
    const cls = stateClass(v.state);
    if (mainFilter !== 'all' && mainFilter !== v.state && !o) continue;
    if (!eventHit(e, kw)) continue;
    mainCount++;
    const meta = metaOf(e), src = e.rows.map(r => sourceLink(r,ind)).join(' ');
    const cellChanged = e.rows.some(r => log.some(L => L.kind === 'cell' && L.key === r.id + '|' + ind.id));
    const mod = o || cellChanged || edits[ovKey(e,ind)+'|A']!=null || edits[ovKey(e,ind)+'|B']!=null;
    const txt = (o && o.side ? '人工（采用 ' + o.side + ' 侧 · '+(o.origin||'已确认')+'）' : (o ? '人工修改' : labelOf(v.state))) + (cellChanged ? ' · 读数已改' : '');
    mainHtml += '<tr class="' + (mod ? 'mod' : cls) + '"><td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(meta.date) + '</td><td>' + E(meta.age + ' / ' + meta.sex) + '</td>' +
      '<td>' + E(e.mid) + '<br><small>' + E(e.dev || '—') + '</small></td>' +
      sideCell(e,'A',ind) + sideCell(e,'B',ind) +
      '<td><span>' + E(display(finalMerged(e, ind))) + '</span></td>' +
      '<td>' + (verified(e,ind)?'已核实 · ':'') + E(txt) + '</td><td><small>' + src + '</small></td></tr>';
  }
  $('out').querySelector('tbody').innerHTML = mainHtml || '<tr><td colspan="10">（没有符合当前筛选条件的已归属记录）</td></tr>';
  $('count').textContent = '已归属 ' + mainTotal + ' 条 · 当前指标：' + ind.label + (mainFilter !== 'all' ? ' · 只看「' + labelOf(mainFilter) + '」显示 ' + mainCount + ' 条' : '') + (kw ? ' · 搜索「' + E(q.trim()) + '」' : '');

  /* ---- 待审核 ---- */
  let revHtml = '', revCount = 0, revTotal = 0, extraCount = 0;
  const actBtn = (label, act, key, cls) => '<button class="act' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" ' + key + '>' + label + '</button>';
  const edCell = r => r ? '<td>'+editorRow(r,ind)+'</td>' : '<td>—</td>';
  for (const g of groups) for (const e of g.events.values()) {
    const v = indValues(e, ind), o = ovOf(e, ind), dup = isDup(e);
    const bad = !o && ['choose','conflict', 'format', 'empty'].includes(v.state);
    if (o || (!bad && !dup) || (v.state!=='choose' && verified(e,ind))) continue;
    revTotal++;
    if (reviewFilter !== 'all' && reviewFilter !== v.state && !(dup && reviewFilter === 'dup')) continue;
    if (!eventHit(e, kw)) continue;
    revCount++;
    const meta = metaOf(e), src = e.rows.map(r => sourceLink(r,ind)).join(' ');
    const items=candidates(e,ind);
    let actions=items.filter(c=>numOf(c.value)!=null).map(c=>
      actBtn('采用 '+(c.side==='A'?'手抄':'设备')+' · '+E(display(c.value))+'（'+E(c.short)+'）','choose',
        'data-e="'+E(e.id)+'" data-source-id="'+E(c.id)+'"','primary')).join('');
    if (v.state!=='choose')
      actions+=actBtn('标记已核','note','data-e="'+E(e.id)+'"','');
    actions += actBtn('忽略此行', 'ignore', 'data-e="' + E(e.id) + '"', '');
    actions += '<br><small>当前指标：' + E(ind.label) + '；点击读数可修订</small>';
    const label = (dup ? '同号重复' : '') + (dup && bad ? ' + ' : '') + (bad ? labelOf(v.state) : '') + (!dup && !bad ? '（已处理）' : '');
    revHtml += '<tr><td><b>' + E(label) + '</b><br><small>' + (dup ? '同一采集号出现两次' : bad ? (v.state === 'choose' ? '请选择要采用的具体读数' : v.state === 'conflict' ? '两侧数值不同' : v.state === 'format' ? '读数不是数字' : '两侧都没读数') : '') + '</small></td>' +
      '<td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(meta.date) + '</td><td>' + E(e.mid) + '</td>' +
      sideCell(e,'A',ind) + sideCell(e,'B',ind) + '<td><small>' + src + '</small></td><td>' + actions + '</td></tr>';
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
      '<td><small>' + sourceLink(r,ind) + '</small></td><td>' +
      '<select class="act-select" data-role="action"><option value="copy">同一次副本</option><option value="independent">独立复测</option></select> ' +
      '<input class="act-input" data-role="dev" value="' + E(r.dev || '') + '" placeholder="设备域"> ' +
      '<input class="act-input" data-role="mid" placeholder="采集号"> ' +
      '<button class="act primary" data-act="assign" ' + key + '>补上并归属</button> ' +
      actBtn('忽略此行', 'ignoreRow', key, '') + '</td></tr>';
  }
  for (const g of groups) for (const x of g.excluded) {
    if (!['all','excluded'].includes(reviewFilter)) continue;
    const r = x.r;
    if (kw && ![r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)) continue;
    extraCount++;
    revHtml += '<tr><td><b>已排除</b><br><small>设备汇总读数，不参与合并</small></td><td>' + E(g.p) + '</td><td>' + E(g.v) + '</td><td>' + E(metaOf(r).date) + '</td><td>' + E(r.mid) + '</td>' +
      edCell(r.side==='A'?r:null)+edCell(r.side==='B'?r:null) +
      '<td><small>' + sourceLink(r,ind) + '</small></td><td><small>' + E(x.why) + '</small></td></tr>';
  }
  for (const x of model.loose) {
    const r = x.r;
    revTotal++;
    if (!['all','pending'].includes(reviewFilter)) continue;
    if (kw && !eventHit({rows:[r]}, kw)) continue;
    revCount++;
    revHtml += '<tr><td>归属待核</td><td>'+E(r.p)+'</td><td>'+E(r.v)+'</td><td>—</td><td>'+E(r.mid||r.ref)+'</td>'+edCell(r.side==='A'?r:null)+edCell(r.side==='B'?r:null)+'<td>'+sourceLink(r,ind)+'</td><td>'+E(x.why)+'，核对原表后重新导入</td></tr>';
  }
  for (const r of rows) {
    if (!ignored.has(r.id) || !['all','ignored'].includes(reviewFilter)) continue;
    if (kw && ![r.p, r.v, r.mid, r.dev, r.side + r.addr].join(' ').toLowerCase().includes(kw)) continue;
    extraCount++;
    revHtml += '<tr><td><b>人工忽略</b><br><small>不参与合并</small></td><td>' + E(r.p) + '</td><td>' + E(r.v) + '</td><td>' + E(metaOf(r).date) + '</td><td>' + E(r.mid || '—') + '</td>' +
      edCell(r.side==='A'?r:null)+edCell(r.side==='B'?r:null) +
      '<td><small>' + sourceLink(r,ind) + '</small></td><td>' + actBtn('恢复此行', 'restore', 'data-row="' + E(r.id) + '"', '') + '</td></tr>';
  }
  $('reviewCount').textContent = '待审核 '+revTotal+' 项 · 本次显示 '+(revCount+extraCount)+' 项';
  $('review').querySelector('tbody').innerHTML = revHtml || '<tr><td colspan="9">（没有待审核的行）</td></tr>';

  /* ---- 修改记录 ---- */
  $('logCount').textContent = log.length + ' 条';
  $('log').querySelector('tbody').innerHTML = log.length ? log.map((L, i) =>
    '<tr><td>' + E(fmt(L.time)) + '</td><td>' + E(L.type) + '</td><td>' + E(L.p + ' / ' + L.v) + '</td><td>' + E(L.mid || '') + '</td>' +
    '<td>' + E(L.from || '—') + '</td><td><b>' + E(L.to || '—') + '</b></td><td><button class="act" data-undo="' + i + '">撤销</button></td></tr>').join('') :
    '<tr><td colspan="7">（还没有修改）</td></tr>';

  /* ---- 统计标签 ---- */
  $('stats').innerHTML = [['all', '全部', n.all], ['same', '一致', n.same], ['onlyA', '仅A', n.onlyA], ['onlyB', '仅B', n.onlyB], ['preferred', '按规则取设备值', n.preferred], ['choose','待确认采用值',n.choose], ['conflict', '冲突', n.conflict], ['format', '格式', n.format], ['empty', '未填', n.empty]]
    .map(([k, t, c]) => {
      const active = (k === 'all') ? (mainFilter === 'all' && reviewFilter === 'all') : (mainFilter === k || reviewFilter === k);
      return '<button class="chip ' + stateClass(k === 'all' ? 'same' : k) + (k === 'all' ? ' all' : '') + (active ? ' active' : '') + '" data-f="' + k + '">' + t + ' <b>' + c + '</b></button>';
    }).join('');

  $('cntData').textContent = mainTotal;
  $('cntReview').textContent = revTotal;
  $('cntLog').textContent = log.length;
}


function eventById(eid) { return (model ? [...model.groups].flatMap(g => [...g.events.values()]).find(e => e.id === eid) : null) || null; }
/* ---- 待审核：A/B 读数点击即改 ---- */
function afterEdit() {
  reviewFilter='all';mainFilter='all';
  remerge();switchView('review');msg('读数已暂存。请在待审核中选择采用的来源。');
}
function editSide(ev) {
  const button=ev.target.closest('button[data-r],button[data-extra]');
  if (!button) return;
  const td=button.closest('td');
  if (td.querySelector('input')) return;
  const ind=indOf(selInd), row=rows.find(r=>r.id===button.dataset.r);
  const e=button.dataset.extra ? eventById(button.dataset.extra) : null;
  if (!row && !e) return;
  const side=button.dataset.side, key=e ? ovKey(e,ind)+'|'+side : '';
  const previous=row ? row.ind[ind.id] : edits[key];
  const input=document.createElement('input');
  input.className='celledit'; input.value=previous??''; input.setAttribute('aria-label','审核读数');
  button.replaceWith(input); input.focus(); input.select();
  input.onkeydown=k=>{
    if(k.key==='Escape'){input.onblur=null;render();}
    if(k.key==='Enter')input.blur();
  };
  input.onblur=()=>{
    const val=input.value.trim();
    if(val===String(previous??'')){render();return;}
    if(val && numOf(val)==null){render();msg('请输入数值，或清空以保留缺失。');return;}
    if(row){commitRowInd(row.id,val);return;}
    if(val) edits[key]=val; else delete edits[key];
    delete ov[ovKey(e,ind)];
    log.push({kind:'extra',key,time:now(),type:'人工补录 '+(side==='A'?'手抄':'设备')+'（'+ind.label+'）',p:e.p,v:e.v,mid:e.mid,from:previous??'—',to:val||'—',fromVal:previous??null});
    afterEdit();
  };
}
$('out').addEventListener('click',editSide);
$('review').addEventListener('click',editSide);
function commitRowInd(rowId, raw) {
  const row = rows.find(r => r.id === rowId), ind = indOf(selInd); if (!row) return;
  const cur = String(row.ind[ind.id] ?? '—');
  const val = String(raw).trim();
  if (val === (cur === '—' ? '' : cur)) { render(); return; }
  if (!row.ind) row.ind = {};
  row.ind[ind.id] = val === '' ? null : val;
  if (ind.id === 'hr') row.val = row.ind.hr;
  log.push({ time: now(), kind: 'cell', key: rowId + '|' + ind.id, fromVal: cur === '—' ? '' : cur, type: '修改 ' + row.side + ' 侧·' + ind.label, p: row.p, v: row.v, mid: row.mid || '', from: cur, to: display(val) });
  for(const group of model.groups) for(const e of group.events.values()) if(e.rows.some(r=>r.id===rowId)) delete ov[ovKey(e,ind)];
  afterEdit();
}

/* ---- 待审核：动作 ---- */
$('review').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, ind = indOf(selInd);
  try {
    if (act==='choose') {
      const e=eventById(b.dataset.e);
      if(!e) return;
      const items=candidates(e,ind), choice=items.find(c=>c.id===b.dataset.sourceId);
      if(!choice || numOf(choice.value)==null) throw Error('候选读数已变化，请重新核对');
      const key=ovKey(e,ind);
      ov[key]={merged:numOf(choice.value),side:choice.side,source:choice.id,origin:choice.origin,signature:candidateSignature(items),time:now()};
      log.push({time:now(),kind:'merge',key,type:'采用 '+(choice.side==='A'?'手抄':'设备')+'（'+ind.label+'） · '+choice.origin,p:e.p,v:e.v,mid:e.mid,from:'待核',to:String(choice.value)});
    } else if (act === 'note') {
      const e = eventById(b.dataset.e); if (!e) return;
      notes[ovKey(e,ind)] = signature(e,ind);
      log.push({ time: now(), kind: 'note', key: ovKey(e,ind), type: '已核实（'+ind.label+'）', p: e.p, v: e.v, mid: e.mid, from: '待核', to: finalMerged(e,ind)==null?'已核实 · 未取值':'已核实' });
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
    remerge(); if(act==='restore')msg('已恢复该记录。');else{
 const l=log.at(-1);
 const result=act==='choose'?ind.label+'已采用'+(ov[l.key].side==='A'?'手抄':'设备')+'值 '+l.to+' '+ind.unit:l.type+' · '+l.to;
 msg([l.p,l.v,l.mid,result,'可在操作记录中查看或撤销。'].filter(Boolean).join('　'))
 }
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
  } else if (L.kind === 'extra') {if(L.fromVal==null) delete edits[L.key];else edits[L.key]=L.fromVal;}
  else if (L.kind === 'decision') delete decisions[L.key];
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
  else if (['same', 'onlyA', 'onlyB', 'preferred'].includes(f)) { mainFilter = mainFilter === f ? 'all' : f; }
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
    if (ok) msg('已读取 '+rows.filter(r=>r.side==='A').length+' 条登记记录、'+rows.filter(r=>r.side==='B').length+' 条设备侧记录。A = ' + books[0].name + '　B = ' + books[1].name + '。可切指标查看，侧边可切「待审核」。');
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
    const wb = new ExcelJS.Workbook(); wb.creator = '社区检查记录核对';
    const groups = model.groups.slice().sort((a, b) => a.p.localeCompare(b.p) || a.v.localeCompare(b.v));
    const summary=wb.addWorksheet('合并结果');
    summary.addRow(['居民代号','就诊号','采集号','日期','审核状态',...INDICATORS.map(i=>i.label+(i.unit?'（'+i.unit+'）':'')),'核对明细（点击查看原始手抄/设备值）']);
    const sh = wb.addWorksheet('核对明细');
    const head = ['居民代号', '就诊号', '日期', '年龄', '性别', '采集号', '设备域'];
    for (const ind of INDICATORS) head.push('手抄·' + ind.label + (ind.unit ? '(' + ind.unit + ')' : ''), '设备·' + ind.label + (ind.unit ? '(' + ind.unit + ')' : ''), '合并·' + ind.label);
    head.push('是否修改', '问题说明', '修改备注', '来源单元格');
    sh.addRow(head); sh.getRow(1).font = { bold: true }; sh.views = [{ state: 'frozen', ySplit: 1, xSplit: 7 }];
    const sourceFields = [...fields('A'), ...fields('B')];
    sourceFields.forEach(f => sh.getRow(1).getCell(sh.getRow(1).cellCount+1).value = f.side+'原表·'+f.name);
    const reconciliation = new Map();
    for (const g of groups) for (const e of g.events.values()) {
      for (const r of e.rows) reconciliation.set(r.id, isDup(e) ? '同号重复待核' : e.cover);
      if (!includedEvent(e)) continue;
      const meta = metaOf(e);
      const cells = [g.p, g.v, meta.date, meta.age, meta.sex, e.mid, e.dev];
      const problems = [];
      let anyMod = false;
      for (const ind of INDICATORS) {
        const v = indValues(e, ind), o = ovOf(e, ind);
        const cellChanged = e.rows.some(r => log.some(L => L.kind === 'cell' && L.key === r.id + '|' + ind.id));
        const mod = o || cellChanged || edits[ovKey(e,ind)+'|A']!=null || edits[ovKey(e,ind)+'|B']!=null;
        if (mod) anyMod = true;
        if (!o && v.state === 'preferred') problems.push(ind.label+'：两侧不同，采用设备值');
        if (e.rows.some(r => indCols[r.side][ind.id]) && !o && !verified(e,ind) && ['conflict', 'format', 'empty'].includes(v.state)) problems.push(ind.label + '：' + labelOf(v.state));
        if(v.state==='choose' && !o) problems.push(ind.label+'：待确认采用值');
        if(o?.origin) problems.push(ind.label+'：采用 '+o.side+' · '+o.origin);
        if(verified(e,ind)) problems.push(ind.label+'：已核实'+(finalMerged(e,ind)==null?'，未取值':''));
        cells.push(v.a == null ? '' : display(v.a), v.b == null ? '' : display(v.b), o ? o.merged : v.merged);
      }
      cells.push(anyMod ? '是' : '否', problems.join('；'), notes[e.id] || (anyMod ? '人工修改' : ''), e.rows.map(r => r.side + '!' + r.addr).join(' '));
      for (const f of sourceFields) {
        const rr = e.rows.filter(item => item.side === f.side);
        cells.push(rr.length>1 ? rr.map(r=>'第'+r.num+'行：'+cell(f.ws.getCell(r.num,f.col))).join(' / ') : rr.length ? cell(f.ws.getCell(rr[0].num,f.col)) : null);
      }
      const row = sh.addRow(cells);
      const checked=INDICATORS.filter(i=>ovOf(e,i) || verified(e,i)).map(i=>i.label);
      const remaining=reviewReasons(e);
      const status=[remaining.length?'有待核字段':'',checked.length?'已核实：'+checked.join('、'):''].filter(Boolean).join(' / ') || '可用';
      const result=summary.addRow([g.p,g.v,e.mid,meta.date,status,...INDICATORS.map(i=>finalMerged(e,i)),{formula:'HYPERLINK("#核对明细!A'+row.number+'","查看明细")',result:'查看明细'}]);
      result.getCell(result.cellCount).font={color:{argb:'FF166E76'},underline:true};
      if (anyMod) row.eachCell({ includeEmpty: true }, c => { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3CD' } }; });
    }
    summary.views=[{state:'frozen',xSplit:3,ySplit:1}];
    summary.autoFilter={from:'A1',to:{row:summary.rowCount,column:summary.columnCount}};
    summary.columns.forEach((col,i)=>{col.width=i===4?32:Math.max(13,String(summary.getRow(1).getCell(i+1).value).length*2+4);});
    summary.getRow(1).height=30;
    summary.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF225F63'}};});
    const lg = wb.addWorksheet('修改记录');
    lg.addRow(['时间', '类型', '居民 / 就诊', '采集号', '原值', '新值']); lg.getRow(1).font = { bold: true };
    for (const L of log) lg.addRow([fmt(L.time), L.type, L.p + ' / ' + L.v, L.mid || '', L.from || '', L.to || '']);
    const loose = [];
    for (const g of model.groups) { for (const x of g.pending) loose.push([g.p, g.v, x.why, x.r]); for (const x of g.excluded) loose.push([g.p, g.v, x.why, x.r]); }
    for (const x of model.loose) loose.push([x.r.p || '', x.r.v || '', x.why, x.r]);
    for (const r of rows) if (ignored.has(r.id)) loose.push([r.p, r.v, '人工忽略', r]);
    for (const g of groups) for (const e of g.events.values()) {
      const reasons = reviewReasons(e);
      if (reasons.length) for (const r of e.rows) loose.push([g.p,g.v,reasons.join('；'),r]);
    }
    for (const [, , why, r] of loose) reconciliation.set(r.id, [reconciliation.get(r.id),why].filter((v,i,a)=>v && a.indexOf(v)===i).join(' · '));
    const audit = wb.addWorksheet('来源对账');
    audit.addRow(['来源','文件','工作表','原行','居民','就诊','采集号','处理结果','取值规则']);
    for (const r of rows) {
      if (!reconciliation.has(r.id)) throw Error('原行缺少处理结果：'+r.file+' / '+r.num);
      audit.addRow([r.side,r.file,r.sheet,r.num,r.p,r.v,r.mid||r.ref,reconciliation.get(r.id),$('policy').selectedOptions[0].text]);
    }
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
    msg('已导出「两表合并结果.xlsx」：合并结果 + 核对明细 + 修改记录 + 待审核与排除 + 两张原表。');
  } catch (e) { msg('导出失败：' + e.message); }
};

function saveProgress() {
  if (!model) return msg('请先合并两张表。');
  const state = {version:1, hashes:books.map(b=>b.hash), config, policy:$('policy').value,
    decisions, notes, log, ov, supplements:edits, ignored:[...ignored], edits:[]};
  for (const r of rows) {
    for (const ind of INDICATORS) {
      if (log.some(l=>l.kind==='cell' && l.key===r.id+'|'+ind.id))
        state.edits.push([r.id,ind.id,r.ind[ind.id]]);
    }
  }
  const url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
  const a=document.createElement('a'); a.href=url; a.download='双表审核进度.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
$('saveReview').onclick=saveProgress;
$('loadReview').onchange=async ev=>{
  try {
    if (!model) throw Error('请先载入原来的两张表');
    const st=JSON.parse(await ev.target.files[0].text());
    if (st.version!==1 || JSON.stringify(st.hashes)!==JSON.stringify(books.map(b=>b.hash)))
      throw Error('进度文件版本或两份原文件不一致');
    if (JSON.stringify(config)!==JSON.stringify(st.config)) throw Error('请先恢复保存时的列对应设置');
    if (!['manual','device'].includes(st.policy) || !Array.isArray(st.edits) || !Array.isArray(st.log) ||
      !Array.isArray(st.ignored) || ![st.ov,st.decisions,st.notes].every(x=>x && typeof x==='object' && !Array.isArray(x))) throw Error('进度格式有误');
    const next=rebuildRows(), byId=new Map(next.map(r=>[r.id,r]));
    for(const [id,field,value] of st.edits){
      if(!byId.has(id)||!indOf(field)) throw Error('记录或字段不存在');
      const r=byId.get(id); r.ind[field]=value; if(field==='hr')r.val=value;
    }
    if(st.ignored.some(id=>!byId.has(id))) throw Error('忽略记录不存在');
    edits=st.supplements || {}; rows=next; decisions=st.decisions; ov=st.ov; notes=st.notes; log=st.log; ignored=new Set(st.ignored);
    $('policy').value=st.policy; remerge(); msg('审核进度已恢复。');
  } catch(err){msg('恢复失败：'+err.message)} finally{ev.target.value=''}
};
/* 初始化 */
$('ind').innerHTML = INDICATORS.map(i => '<option value="' + i.id + '">' + i.label + (i.unit ? '（' + i.unit + '）' : '') + '</option>').join('');
$('ind').value = selInd;
switchView('data');
$('policy').onchange = () => { if (model) render(); };
msg('请选择两份 Excel，或载入合成样本查看核对流程。');
