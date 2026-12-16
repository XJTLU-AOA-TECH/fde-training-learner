/* 师研画像 TRP · 界面交互 app.js（v0.3 全景版）
 * 只做展示与交互；全部统计走 TRPRules。无任何评分/层级/建议渲染代码（R3）。
 * 用户数据一律 textContent 写入；明细全量渲染不截断（R10）；无导出/下载/打印入口（R9）。
 */
(function () {
  'use strict';
  var R = window.TRPRules;
  var L = R.LABELS;
  var sample = window.TRP_SAMPLE;
  var cases = window.TRPCases;
  var state = { data: sample, panorama: null };

  function $(id) { return document.getElementById(id); }

  /* ---- 教师下拉 ---- */
  function populateSelect() {
    var sel = $('teacherSelect');
    sel.innerHTML = '';
    var ph = document.createElement('option');
    ph.value = '';
    ph.textContent = L.selectPlaceholder;
    sel.appendChild(ph);
    state.data.teachers.forEach(function (t) {
      var o = document.createElement('option');
      o.value = t.id;
      o.textContent = t.name + '（' + t.id + '）';
      sel.appendChild(o);
    });
  }
  function findTeacher(id) {
    for (var i = 0; i < state.data.teachers.length; i++) {
      if (state.data.teachers[i].id === id) { return state.data.teachers[i]; }
    }
    return null;
  }

  /* ---- 计数条形图（手写 SVG，条长=数量，无分数） ---- */
  function hbarSvg(rows, dual) {
    if (rows.length === 0) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 30"><text x="0" y="18" font-size="13" fill="#6b7280">' + L.emptyRecord + '</text></svg>';
    }
    var left = 76, barMax = 210, rh = dual ? 32 : 24;
    var max = 1;
    rows.forEach(function (r) { max = Math.max(max, r.a, dual ? r.b : 0); });
    var h = rows.length * rh + 6;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 ' + h + '">';
    rows.forEach(function (r, i) {
      var y = i * rh + 4;
      s += '<text x="0" y="' + (y + (dual ? 15 : 12)) + '" font-size="12" fill="#6b7280">' + r.label + '</text>';
      var w1 = r.a / max * barMax;
      if (dual) {
        s += '<rect x="' + left + '" y="' + (y + 2) + '" width="' + w1.toFixed(1) + '" height="9" rx="2" fill="#0f766e"/>';
        s += '<text x="' + (left + w1 + 6).toFixed(1) + '" y="' + (y + 11) + '" font-size="11" fill="#1f2937">' + r.a + '</text>';
        var w2 = r.b / max * barMax;
        s += '<rect x="' + left + '" y="' + (y + 16) + '" width="' + w2.toFixed(1) + '" height="9" rx="2" fill="#94a3b8"/>';
        s += '<text x="' + (left + w2 + 6).toFixed(1) + '" y="' + (y + 25) + '" font-size="11" fill="#1f2937">' + r.b + '</text>';
      } else {
        s += '<rect x="' + left + '" y="' + (y + 3) + '" width="' + w1.toFixed(1) + '" height="11" rx="2" fill="#0f766e"/>';
        s += '<text x="' + (left + w1 + 6).toFixed(1) + '" y="' + (y + 13) + '" font-size="11" fill="#1f2937">' + r.a + '</text>';
      }
    });
    return s + '</svg>';
  }
  function setChart(el, rows, dual) {
    var markup = hbarSvg(rows, dual);
    el.innerHTML = markup.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    var vb = /viewBox="([^"]+)"/.exec(markup);
    if (vb) { el.setAttribute('viewBox', vb[1]); }
  }

  /* ---- 全景渲染 ---- */
  function statCard(label, value, small) {
    var card = document.createElement('div');
    card.className = 'stat-card';
    var lab = document.createElement('div');
    lab.className = 'stat-label';
    lab.textContent = label;
    var val = document.createElement('div');
    val.className = 'stat-value' + (small ? ' small' : '');
    val.textContent = value;
    card.appendChild(lab); card.appendChild(val);
    return card;
  }

  function renderPanorama(p) {
    $('panoramaCard').hidden = false;
    $('pName').textContent = p.name;
    $('pMeta').textContent = p.dept + ' · ' + p.title + ' · ' + L.seniority + ' ' + (p.years === null ? L.dash : p.years + ' ' + L.unitNian);
    var hint = $('pHint');
    if (p.hint) { hint.textContent = p.hint; hint.hidden = false; } else { hint.hidden = true; }

    var cards = $('overviewCards');
    cards.innerHTML = '';
    cards.appendChild(statCard(L.registered, p.recordCount + ' ' + L.unitXiang));
    cards.appendChild(statCard(L.verified, p.verifiedCount + ' ' + L.unitXiang));
    cards.appendChild(statCard(L.unverified, p.unverifiedCount + ' ' + L.unitXiang));
    cards.appendChild(statCard(L.coverage, p.coveredCount + '/5'));
    cards.appendChild(statCard(L.citationsLabel, p.citations === null ? L.noCitationData : p.citations + ' ' + L.unitCi, p.citations === null));

    $('pSummary').textContent = p.summary;
    $('pCompleteness').textContent = p.completenessNote;

    setChart($('typeChart'), R.TYPE_ORDER.map(function (t) {
      return { label: R.TYPE_LABELS[t], a: p.typeCounts[t].registered, b: p.typeCounts[t].verified };
    }), true);
    setChart($('yearChart'), p.yearCounts.map(function (yc) {
      return { label: yc.year === null ? L.unregistered : String(yc.year), a: yc.count };
    }), false);
    setChart($('levelChart'), R.LEVEL_ORDER.map(function (lv) {
      return { label: R.LEVEL_LABELS[lv], a: p.levelCounts[lv] };
    }).concat([{ label: L.unregistered, a: p.levelCounts.unregistered }]), false);

    var tbody = $('detailTable').querySelector('tbody');
    tbody.innerHTML = '';
    if (p.records.length === 0) {
      var tr0 = document.createElement('tr');
      var td0 = document.createElement('td');
      td0.colSpan = 6;
      td0.textContent = L.emptyRecord;
      tr0.appendChild(td0);
      tbody.appendChild(tr0);
    } else {
      p.records.forEach(function (r) {
        var tr = document.createElement('tr');
        [r.name, r.typeLabel, r.level, String(r.year), r.verified, String(r.citations)].forEach(function (v, idx) {
          var td = document.createElement('td');
          if (idx >= 3) { td.className = 'num'; }
          td.textContent = v;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
    }
  }

  function generate() {
    var msg = $('selectMsg');
    var id = $('teacherSelect').value;
    var t = id ? findTeacher(id) : null;
    if (!t) { msg.textContent = L.selectTeacherFirst; msg.className = 'msg error'; return; }
    msg.textContent = '';
    state.panorama = R.computePanorama(t, state.data.records);
    renderPanorama(state.panorama);
  }

  /* ---- 导入（R6：失败保持当前数据与画像） ---- */
  function doImport() {
    var res = R.applyImport(state.data, $('importInput').value);
    var msg = $('importMsg');
    if (!res.ok) {
      msg.textContent = res.error;
      msg.className = 'msg error';
      return;
    }
    state.data = res.data;
    state.panorama = null;
    $('panoramaCard').hidden = true;
    populateSelect();
    msg.textContent = L.importSuccessPrefix + res.data.teachers.length + ' ' + L.importUnitTeachers + res.data.records.length + ' ' + L.importUnitRecords;
    msg.className = 'msg ok';
  }

  /* ---- 页内自动用例（与 Node 运行器共用 cases.js） ---- */
  function runCases() {
    var tbody = $('caseTable').querySelector('tbody');
    tbody.innerHTML = '';
    cases.forEach(function (c) {
      var r;
      try { r = c.run(R, sample); } catch (e) { r = { expected: null, actual: L.caseError + e.message, pass: false }; }
      var tr = document.createElement('tr');
      var td1 = document.createElement('td');
      td1.textContent = c.id + ' · ' + c.clause + ' · ' + c.title;
      var td2 = document.createElement('td');
      var pre2 = document.createElement('pre');
      pre2.textContent = JSON.stringify(r.expected);
      td2.appendChild(pre2);
      var td3 = document.createElement('td');
      var pre3 = document.createElement('pre');
      pre3.textContent = JSON.stringify(r.actual);
      td3.appendChild(pre3);
      var td4 = document.createElement('td');
      td4.textContent = r.pass ? '通过' : '失败';
      td4.className = r.pass ? 'verdict-pass' : 'verdict-fail';
      tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
      tbody.appendChild(tr);
    });
    $('caseLog').hidden = false;
  }

  $('generateBtn').addEventListener('click', generate);
  $('importBtn').addEventListener('click', doImport);
  $('runCasesBtn').addEventListener('click', runCases);
  populateSelect();
})();
