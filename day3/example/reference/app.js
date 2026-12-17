(function () {
  'use strict';
  var Core = window.TwinCore;
  var STORE = 'fde-day3-linlin-self-v3';
  var state, selectedId = null, filter = 'all', prototype = false, toastTimer;
  var names = { known: '已知', pending: '待确认', corrected: '已纠正' };
  var $ = function (id) { return document.getElementById(id); };
  function node(tag, className, text) {
    var item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function notify(message) {
    $('toast').textContent = message; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { $('toast').hidden = true; }, 4500);
  }
  function warning(message) { $('storage-notice').textContent = message; $('storage-notice').hidden = false; }
  function load() {
    try {
      var saved = localStorage.getItem(STORE);
      if (saved) {
        var result = Core.validateImport(saved);
        if (result.ok) return result.state;
        warning('这个浏览器里保存的旧档案无法读取，已显示课堂样例。原保存内容没有被上传。');
      }
    } catch (error) { warning('当前浏览器无法读取本地存储。可以继续体验，并用“下载当前档案”保留修改。'); }
    return Core.createInitialState();
  }
  function persist() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); $('saved-label').textContent = '已在此浏览器保存'; }
    catch (error) { $('saved-label').textContent = '本次页面内有效'; warning('浏览器没有保存这次更改。关闭页面前，可用“下载当前档案”保留结果。'); }
  }
  function claimById(id) { return state.claims.find(function (c) { return c.id === id; }); }
  function summaryName(id) {
    var claim = claimById(id);
    return claim && claim.label ? claim.label.replace(/记录$/, '概括') : '概括';
  }
  function sourceName(id) {
    var evidence = state.evidence.find(function (e) { return e.id === id; });
    return evidence && evidence.title ? evidence.title.replace(/^(学习|工作)记录/, '$1原文') : '原始记录';
  }
  function pulse() {
    $('pet-button').classList.remove('wave');
    void $('pet-button').offsetWidth;
    $('pet-button').classList.add('wave');
    setTimeout(function () { $('pet-button').classList.remove('wave'); }, 900);
  }
  function speak(text) { $('speech').textContent = text; pulse(); }
  function render() {
    $('profile-name').textContent = state.profile.name;
    $('profile-role').textContent = state.profile.role;
    $('profile-about').textContent = state.profile.about;
    $('revision').textContent = '档案版本 ' + state.revision;
    $('count-all').textContent = state.claims.length;
    $('count-pending').textContent = state.claims.filter(function(c){return c.status === 'pending';}).length;
    $('count-corrected').textContent = state.claims.filter(function(c){return c.status === 'corrected';}).length;
    document.querySelectorAll('[data-filter]').forEach(function (button) {
      var active = button.dataset.filter === filter;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    $('claims').replaceChildren();
    var visible = state.claims.filter(function(c){return filter === 'all' || c.status === filter;});
    $('empty-state').hidden = visible.length > 0;
    visible.forEach(function (claim) {
      var button = node('button', 'claim-card' + (selectedId === claim.id ? ' selected' : ''));
      button.type = 'button'; button.dataset.claim = claim.id;
      button.setAttribute('aria-expanded', String(selectedId === claim.id));
      button.setAttribute('aria-controls', 'detail');
      var top = node('span', 'claim-top');
      top.append(node('span', 'claim-type', summaryName(claim.id)), node('span', 'pill ' + claim.status, names[claim.status]));
      var bottom = node('span', 'claim-bottom');
      bottom.append(node('span', '', claim.evidenceIds.length ? claim.evidenceIds.length + ' 条原始记录' : '还没有足够依据'), node('strong', '', '查看原文 / 依据'));
      button.append(top, node('span', 'claim-text', claim.text), bottom);
      button.addEventListener('click', function () { select(claim.id); });
      $('claims').append(button);
    });
    $('prototype-body').replaceChildren();
    state.claims.forEach(function (claim) {
      var row = node('tr');
      row.append(node('td', '', claim.text), node('td', '', names[claim.status]), node('td', '', claim.evidenceIds.map(sourceName).join('、') || '未提供'));
      $('prototype-body').append(row);
    });
    renderDetail(); renderHistory();
  }
  function select(id) {
    selectedId = id; $('edit-form').hidden = true; render();
    $('detail-title').focus({ preventScroll: true });
    if (window.innerWidth < 1000) $('detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
    speak('我们先看看这句话的依据。发现不准确时，可以保留理由再纠正。');
  }
  function renderDetail() {
    var claim = claimById(selectedId);
    $('detail').hidden = !claim;
    if (!claim) return;
    $('detail-status').className = 'pill ' + claim.status;
    $('detail-status').textContent = names[claim.status];
    $('detail-text').textContent = claim.text;
    $('sources').replaceChildren();
    if (!claim.evidenceIds.length) {
      var missing = node('div', 'source missing');
      missing.append(node('p', 'source-title', '依据暂缺'), node('blockquote', '', '这条信息还没有原始记录支持。先保留“待确认”，补充材料或请本人说明。'));
      $('sources').append(missing);
    }
    claim.evidenceIds.forEach(function (id) {
      var evidence = state.evidence.find(function (e) { return e.id === id; });
      if (!evidence) return;
      var source = node('div', 'source');
      source.append(node('p', 'source-title', sourceName(evidence.id) + ' · 整理/确认：' + evidence.collectedOn), node('blockquote', '', evidence.text));
      $('sources').append(source);
    });
    $('review-status').textContent = claim.reviewedAt
      ? '已记录人工复核 · ' + formatDate(claim.reviewedAt) + '。表示摘要与原文经过核对，不代表公开放行或能力认证。'
      : claim.status === 'corrected'
        ? '修改已留痕。核对摘要与原文后，可记录一次人工复核。'
        : claim.status === 'pending'
          ? '待确认不等于已经具备。请先查看依据，必要时把表述改准确。'
          : '可以直接核对摘要与原文，无需先修改；只有确实需要时才修订。';
    $('review-button').hidden = claim.status === 'pending' || !claim.evidenceIds.length || !!claim.reviewedAt;
    $('detail-actions').hidden = !$('edit-form').hidden;
  }
  function formatDate(value) {
    var d = new Date(value);
    return Number.isNaN(d.valueOf()) ? String(value) : d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
  function renderHistory() {
    $('history').replaceChildren();
    if (!state.history.length) { $('history').append(node('p', 'history-empty', '还没有操作记录。你可以先核对摘要与原文；确有需要时再修订，修改和理由也会留在这里。')); return; }
    state.history.slice().reverse().slice(0, 8).forEach(function (event) {
      var row = node('article', 'history-row');
      var isReview = event.action === 'review' || event.type === 'review';
      row.append(node('small', '', (isReview ? '人工复核' : '人工纠正') + ' · ' + summaryName(event.claimId) + ' · ' + formatDate(event.at || event.timestamp || '')));
      if (isReview) row.append(node('p', '', '已核对摘要与原文，原有内容状态不变；本操作不代表材料公开放行。'));
      else {
        var before = event.beforeText || event.before || event.oldText;
        var after = event.afterText || event.after || event.newText;
        if (before) row.append(node('p', 'history-before', typeof before === 'string' ? before : before.text || ''));
        if (after) row.append(node('p', 'history-after', typeof after === 'string' ? after : after.text || ''));
        if (event.reason) row.append(node('p', '', '理由：' + event.reason));
      }
      $('history').append(row);
    });
  }
  $('pet-button').addEventListener('click', function () {
    speak('你好，我是' + state.profile.name + '。这个机器人是我的视觉头像。你可以看我提供的学习和工作记录，也可以展开原文核对。');
  });
  document.querySelectorAll('[data-topic]').forEach(function (button) {
    button.addEventListener('click', function () {
      var answer = Core.querySnapshot(state, button.dataset.topic);
      speak(answer.text + (answer.evidenceIds.length ? '（依据：' + answer.evidenceIds.map(sourceName).join('、') + '）' : ''));
    });
  });
  document.querySelectorAll('[data-filter]').forEach(function (button) {
    button.addEventListener('click', function () { filter = button.dataset.filter; render(); });
  });
  $('close-detail').addEventListener('click', function () {
    var last = selectedId; selectedId = null; $('edit-form').hidden = true; render();
    var button = document.querySelector('[data-claim="' + last + '"]'); if (button) button.focus();
  });
  $('edit-button').addEventListener('click', function () {
    var claim = claimById(selectedId); if (!claim) return;
    $('edit-form').hidden = false; $('detail-actions').hidden = true;
    $('correction-text').value = claim.text; $('correction-reason').value = ''; $('form-error').hidden = true;
    $('correction-text').focus();
  });
  $('cancel-edit').addEventListener('click', function () { $('edit-form').hidden = true; renderDetail(); $('edit-button').focus(); });
  $('edit-form').addEventListener('submit', function (event) {
    event.preventDefault();
    try {
      state = Core.correctClaim(state, selectedId, $('correction-text').value, $('correction-reason').value);
      persist(); $('edit-form').hidden = true; render();
      speak('谢谢你把这句话改准确了。原来的说法和修改理由都留下了，现在可以再复核一次。');
      notify('纠正已记录。请核对依据后再记录复核。');
      $('review-button').focus();
    } catch (error) { $('form-error').textContent = error.message; $('form-error').hidden = false; }
  });
  $('review-button').addEventListener('click', function () {
    try { state = Core.reviewClaim(state, selectedId); persist(); render(); notify('已记录摘要与原文的核对，内容状态不变。'); $('edit-button').focus(); }
    catch (error) { notify(error.message); }
  });
  $('view-toggle').addEventListener('click', function () {
    prototype = !prototype; $('prototype').hidden = !prototype; $('workspace').hidden = prototype;
    $('view-toggle').textContent = prototype ? '回到产品视图' : '对照原型';
    $('view-toggle').setAttribute('aria-pressed', String(prototype));
    $('view-toggle').classList.toggle('primary', prototype);
  });
  $('export-button').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob), link = node('a');
    link.href = url; link.download = 'linlin-self-records-v3.json'; document.body.append(link); link.click(); link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000); $('tools').open = false;
    notify('已下载当前档案。导入、编辑及操作历史须本人核对后再公开。');
  });
  $('import-button').addEventListener('click', function () { $('tools').open = false; $('import-file').click(); });
  $('import-file').addEventListener('change', async function (event) {
    var file = event.target.files[0]; if (!file) return;
    try {
      if (file.size > 250000) throw new Error('请导入小于 250 KB 的档案 JSON。');
      var result = Core.validateImport(await file.text());
      if (!result.ok) throw new Error(result.errors.slice(0, 2).join('；'));
      state = result.state; selectedId = null; filter = 'all'; $('edit-form').hidden = true;
      persist(); render(); speak('档案已载入。格式校验不代表本人公开放行，请先核对内容。'); notify('档案已导入。新内容及操作历史须本人核对后再公开。');
    } catch (error) { notify('未导入：' + error.message); }
    event.target.value = '';
  });
  $('reset-button').addEventListener('click', function () { $('tools').open = false; $('reset-dialog').showModal(); });
  $('cancel-reset').addEventListener('click', function () { $('reset-dialog').close(); });
  $('confirm-reset').addEventListener('click', function () {
    state = Core.createInitialState(); selectedId = null; filter = 'all'; $('edit-form').hidden = true;
    persist(); render(); $('reset-dialog').close(); speak('已回到我本人确认的两条课堂记录。页面复核与材料公开放行分别处理。'); notify('已恢复当前浏览器中的课堂初始记录。');
  });
  if (!Core) { warning('案例脚本未载入。请确认 twin-core.js 与 index.html 位于同一目录。'); return; }
  state = load(); render();
})();
