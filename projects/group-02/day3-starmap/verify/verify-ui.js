/* 科创画像 · 星图（教学简化演示）— 离线交互验证脚本
 * 用法：先让 Chrome 以远程调试端口启动，再运行本脚本：
 *   chrome --headless=new --remote-debugging-port=9360 --user-data-dir=<临时目录> about:blank
 *   node verify/verify-ui.js
 * 说明：需要 Node 22+（内置 WebSocket）与本机 Chrome；仅本地 file:// 打开，不联网。
 *       手机段使用 Chrome 移动设备仿真 + 触摸事件 + 微信内置浏览器 UA（MicroMessenger），
 *       验证手机版布局/触控交互/多宽度适配；不等同于真机微信实测。
 * 产出：preview/ 下截图 + verify/verify-result.json（通过项、关键状态、外部请求与报错记录）。
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = Number(process.env.VERIFY_PORT || 9360);
const ROOT = path.resolve(__dirname, '..');
const FILE = path.join(ROOT, '科创画像-星图-教学演示.html').replace(/\\/g, '/');
const URL = 'file:///' + encodeURI(FILE);
const SHOTS = path.join(ROOT, 'preview');
const OUT_JSON = path.join(__dirname, 'verify-result.json');
const WECHAT_UA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 MicroMessenger/8.0.50.2701(0x28003253) WeChat/arm64 Weixin NetType/WIFI Language/zh_CN ABI/arm64';
const report = { file: path.basename(FILE), testedAt: new Date().toISOString(), checks: [], desktop: {}, mobile: {}, externalRequests: [], errors: [] };
function check(name, ok, detail) { report.checks.push({ name, pass: !!ok, detail: detail === undefined ? '' : detail }); console.log((ok ? '[PASS] ' : '[FAIL] ') + name + (detail !== undefined ? ' — ' + JSON.stringify(detail) : '')); }
function req(method, p) {
  return new Promise((res, rej) => {
    const r = http.request({ host: '127.0.0.1', port: PORT, path: p, method }, resp => {
      let d = ''; resp.on('data', c => d += c); resp.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(new Error(d.slice(0, 200))); } });
    });
    r.on('error', rej); r.end();
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function openPage(width, height, mobile, ua) {
  const tab = await req('PUT', '/json/new?url=about:blank');
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  let id = 0; const pending = new Map(); const events = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method) events.push(m); };
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const send = (method, params = {}) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: !!mobile });
  if (mobile) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    if (ua) await send('Emulation.setUserAgentOverride', { userAgent: ua });
  }
  await send('Page.navigate', { url: URL });
  await sleep(4300);
  return { ws, send, events };
}
async function ev(send, expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400));
  return r.result && r.result.result ? r.result.result.value : undefined;
}
async function shot(send, name) {
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
  fs.mkdirSync(SHOTS, { recursive: true });
  fs.writeFileSync(path.join(SHOTS, name + '.jpg'), Buffer.from(s.result.data, 'base64'));
}
async function clickAt(send, x, y) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
  await sleep(80);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function tapAt(send, x, y) {
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  await sleep(60);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
async function tapSel(send, sel) {
  const c = await ev(send, `(function(){var el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; el.scrollIntoView({block:'center'}); var r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2};})()`);
  if (!c) return null;
  await sleep(150);
  await tapAt(send, c.x, c.y);
  return c;
}
async function centerOf(send, sel) {
  return await ev(send, `(function(){var el=document.querySelector(${JSON.stringify(sel)}); if(!el) return null; var r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2, w:r.width, h:r.height};})()`);
}
function externalRequests(events) {
  return events.filter(e => e.method === 'Network.requestWillBeSent').map(e => e.params.request.url).filter(u => !u.startsWith('file://') && !u.startsWith('data:') && !u.startsWith('blob:'));
}
function errors(events) {
  return events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level))).map(e => JSON.stringify(e.params).slice(0, 300));
}
const INTERNAL = /R4\.|Phase1|miGo|XJTLU|西浦|Review|合成样例|合成演示|骨架|名额|画像待接|六人|v0\.6/;

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  // ---------- Desktop 1440x900 ----------
  const d = await openPage(1440, 900, false);
  const { send } = d;
  const init = await ev(send, `(function(){
    return {
      title: document.title,
      clusters: document.querySelectorAll('.cluster').length,
      ghosts: document.querySelectorAll('.cluster.is-ghost').length,
      links: document.querySelectorAll('.link-group').length,
      counts: document.getElementById('mapCounts').textContent,
      sideKicker: (document.querySelector('#sideContent .side-kicker')||{}).textContent,
      hasHorizontalScroll: document.documentElement.scrollWidth > window.innerWidth + 1,
      internalTerms: ${INTERNAL}.test(document.body.innerText)
    };
  })()`);
  report.desktop.init = init;
  check('桌面加载：标题与计数正确', init.title === '科创画像 · 星图（教学简化演示）' && init.counts === '10 位示例教师 · 6 位有画像 · 4 位预留位 · 7 条关系', init.counts);
  check('星图节点：10 位教师（6 画像 + 4 预留位）、7 条关系', init.clusters === 10 && init.ghosts === 4 && init.links === 7, { clusters: init.clusters, ghosts: init.ghosts, links: init.links });
  check('桌面无横向滚动', init.hasHorizontalScroll === false);
  check('地图视图无内部术语/品牌残留', init.internalTerms === false);
  await shot(send, '桌面-星图默认');

  // drag: big drag should be clamped so stars cannot be dragged off-screen
  const stage = await ev(send, `(function(){var r=document.getElementById('mapStage').getBoundingClientRect();return {x:r.left+r.width*0.55,y:r.top+r.height*0.42};})()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: stage.x, y: stage.y });
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: stage.x, y: stage.y, button: 'left', clickCount: 1 });
  for (let i = 1; i <= 6; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: stage.x + i * 100, y: stage.y + i * 70, button: 'left', buttons: 1 });
    await sleep(30);
  }
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: stage.x + 600, y: stage.y + 420, button: 'left', clickCount: 1 });
  await sleep(500);
  const drag = await ev(send, `(function(){var st=window.__StarMapDemo.state; var sg=document.getElementById('mapStage').getBoundingClientRect(); var vis=Array.from(document.querySelectorAll('.cluster')).filter(function(g){var r=g.getBoundingClientRect(); return r.right>sg.left && r.left<sg.right && r.bottom>sg.top && r.top<sg.bottom;}).length; return {tx:st.tx, ty:st.ty, k:st.k, visible:vis};})()`);
  report.desktop.drag = drag;
  check('拖动边界：大幅拖动后平移被夹在边界内、星团未丢失', drag.tx >= -121 && drag.tx <= 121 && drag.ty >= -81 && drag.ty <= 81 && drag.visible >= 9, drag);
  await ev(send, `(function(){document.getElementById('fitView').click();})()`);
  await sleep(600);

  // hover teacher 01 (default zoom)
  const c1 = await centerOf(send, '.cluster[data-teacher="01"] .core');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c1.x, y: c1.y });
  await sleep(700);
  const hover = await ev(send, `(function(){return {hovered:document.querySelectorAll('.cluster.is-hover').length};})()`);
  report.desktop.hover = hover;
  check('悬停教师 01：邻接点亮状态出现', hover.hovered >= 1, hover);
  await shot(send, '桌面-悬停邻接');

  // zoom to 156% and hover teacher 03 (evidence for blur fix)
  await ev(send, `(function(){document.getElementById('zoomIn').click();document.getElementById('zoomIn').click();})()`);
  await sleep(900);
  const zoom = await ev(send, `(function(){return {label: document.getElementById('zoomLabel').textContent, k: window.__StarMapDemo.state.k};})()`);
  const c3 = await centerOf(send, '.cluster[data-teacher="03"] .core');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c3.x, y: c3.y });
  await sleep(900);
  report.desktop.zoom = { label: zoom.label, k: zoom.k, hovered: await ev(send, `document.querySelectorAll('.cluster.is-hover').length`) };
  check('缩放至约 156% 后悬停教师 03', zoom.label === '156%' && report.desktop.zoom.hovered >= 1, report.desktop.zoom);
  await shot(send, '桌面-放大156悬停');
  await ev(send, `(function(){document.getElementById('fitView').click();})()`);
  await sleep(700);

  // click teacher 01 -> profile
  const c1b = await centerOf(send, '.cluster[data-teacher="01"] .core');
  await clickAt(send, c1b.x, c1b.y);
  await sleep(1900);
  const prof = await ev(send, `(function(){
    var pv = document.getElementById('profileView');
    return {
      hidden: pv.hidden, title: document.title, h1: (document.querySelector('#profileMain h1')||{}).textContent,
      evTabs: Array.from(document.querySelectorAll('.p-ev-tabs span')).map(function(s){return s.textContent;}),
      hasQualityTab: /质量 \\/ 人审|版本 \\/ 更新/.test(document.body.innerText),
      internalTerms: ${INTERNAL}.test(document.body.innerText),
      hasHorizontalScroll: document.documentElement.scrollWidth > window.innerWidth + 1
    };
  })()`);
  report.desktop.profile = prof;
  check('点教师 01：打开画像弹窗', prof.hidden === false && prof.h1 === '教师 01' && prof.title === '教师 01 · 教师画像 · 科创画像', prof.title);
  check('画像只保留「证据 01」，无未完成质量/版本 tab', prof.evTabs.length === 1 && prof.evTabs[0] === '证据 01' && prof.hasQualityTab === false, prof.evTabs);
  check('画像页无内部术语残留、无横向滚动', prof.internalTerms === false && prof.hasHorizontalScroll === false);
  await shot(send, '桌面-教师画像');

  // back to map
  await ev(send, `(function(){document.querySelector('.p-back').click();})()`);
  await sleep(1700);
  const back = await ev(send, `(function(){return {profileHidden: document.getElementById('profileView').hidden, mapHidden: document.getElementById('mapView').hidden, title: document.title};})()`);
  report.desktop.back = back;
  check('返回星图：恢复地图视图与标题', back.profileHidden === true && back.mapHidden === false && back.title === '科创画像 · 星图（教学简化演示）', back);

  // list view
  await ev(send, `(function(){document.getElementById('toggleList').click();})()`);
  await sleep(700);
  const list = await ev(send, `(function(){
    return {head: (document.querySelector('#sideContent h2')||{}).textContent, teachers: document.querySelectorAll('#sideContent .sl-row[data-action="open-teacher"]').length, relations: document.querySelectorAll('#sideContent .sl-row[data-action="open-relation"]').length};
  })()`);
  report.desktop.list = list;
  check('列表视图：10 位教师、7 条关系、单列可读', list.head === '10 位示例教师' && list.teachers === 10 && list.relations === 7, list);

  // relation 01-03
  await ev(send, `(function(){document.getElementById('toggleList').click();})()`);
  await sleep(300);
  await ev(send, `(function(){var g=document.querySelector('.link-group[data-rel="01-03"]'); g.dispatchEvent(new MouseEvent('click',{bubbles:true}));})()`);
  await sleep(800);
  const rel = await ev(send, `(function(){return {h2: (document.querySelector('#sideContent h2')||{}).textContent, hasEvidence: /共同论文/.test(document.getElementById('sideContent').textContent) && /虚构示例/.test(document.getElementById('sideContent').textContent)};})()`);
  report.desktop.relation = rel;
  check('点实线 01-03：打开合作交集与证据摘录', rel.h2 === '教师 01 × 教师 03' && rel.hasEvidence === true, rel);
  await shot(send, '桌面-合作交集');

  // ghost 07
  await ev(send, `(function(){var b=document.querySelector('[data-action="close-relation"]'); if(b) b.click();})()`);
  await sleep(400);
  await ev(send, `(function(){var g=document.querySelector('.cluster[data-teacher="07"]'); g.dispatchEvent(new MouseEvent('click',{bubbles:true}));})()`);
  await sleep(500);
  const ghost = await ev(send, `(function(){return {profileHidden: document.getElementById('profileView').hidden, text: document.getElementById('sideContent').textContent.replace(/\\s+/g,' ').slice(0,120), hasReserved: /预留位/.test(document.getElementById('sideContent').textContent)};})()`);
  report.desktop.ghost = ghost;
  check('点预留位教师 07：只出占位说明，不打开画像', ghost.profileHidden === true && ghost.hasReserved === true, ghost);

  // keyboard: focus teacher 02, Enter -> profile; Escape -> map
  await ev(send, `(function(){var g=document.querySelector('.cluster[data-teacher="02"]'); g.focus(); g.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));})()`);
  await sleep(1900);
  const kbOpen = await ev(send, `(function(){return {profileHidden: document.getElementById('profileView').hidden, h1: (document.querySelector('#profileMain h1')||{}).textContent};})()`);
  await ev(send, `(function(){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));})()`);
  await sleep(1600);
  const kbClose = await ev(send, `(function(){return {profileHidden: document.getElementById('profileView').hidden, mapHidden: document.getElementById('mapView').hidden};})()`);
  report.desktop.keyboard = { open: kbOpen, close: kbClose };
  check('键盘：聚焦教师 02 按 Enter 可打开画像', kbOpen.profileHidden === false && kbOpen.h1 === '教师 02', kbOpen);
  check('键盘：Esc 可关闭画像回到星图', kbClose.profileHidden === true && kbClose.mapHidden === false, kbClose);

  report.externalRequests = externalRequests(d.events);
  report.errors = errors(d.events);
  check('桌面：零外部网络请求', report.externalRequests.length === 0, report.externalRequests);
  check('桌面：无控制台错误/警告', report.errors.length === 0, report.errors);
  d.ws.close();

  // ---------- Mobile 390x844 (touch + WeChat-like UA) ----------
  const m = await openPage(390, 844, true, WECHAT_UA);
  const msend = m.send;
  report.mobile.ua = await ev(msend, 'navigator.userAgent');
  report.mobile.touch = await ev(msend, '("ontouchstart" in window) || navigator.maxTouchPoints > 0');
  check('手机：以微信内置浏览器 UA + 触摸仿真运行（仿真，非真机微信）', /MicroMessenger/.test(report.mobile.ua) && report.mobile.touch === true, { ua: report.mobile.ua.slice(0, 90), touch: report.mobile.touch });

  const minit = await ev(msend, `(function(){
    var mv=document.getElementById('mapView');
    var sw=document.querySelector('.mobile-viewswitch'); var sb=sw?sw.querySelector('button'):null;
    var h2=document.querySelector('#sideContent h2'); var row=document.querySelector('#sideContent .sl-row');
    return {
      title: document.title, vw: innerWidth, sw: document.documentElement.scrollWidth,
      mList: mv.classList.contains('m-list'), mapMainDisplay: getComputedStyle(document.querySelector('.map-main')).display,
      listHead: h2 ? h2.textContent.trim() : '', sideTop: h2 ? Math.round(h2.getBoundingClientRect().top) : null,
      switchVisible: sw ? getComputedStyle(sw).display !== 'none' : false, switchH: sb ? Math.round(sb.getBoundingClientRect().height) : 0,
      rowH: row ? +row.getBoundingClientRect().height.toFixed(1) : 0,
      activeSwitch: ((sw && sw.querySelector('button[aria-pressed="true"]'))||{}).textContent.trim(),
      hasHorizontalScroll: document.documentElement.scrollWidth > innerWidth + 1,
      internalTerms: ${INTERNAL}.test(document.body.innerText)
    };
  })()`);
  report.mobile.init = minit;
  check('手机 390：默认「教师列表」首屏可见（星图收起）', minit.mList === true && minit.mapMainDisplay === 'none' && minit.listHead === '10 位示例教师' && minit.sideTop < 260 && minit.activeSwitch === '教师列表', { mList: minit.mList, sideTop: minit.sideTop, head: minit.listHead, active: minit.activeSwitch });
  check('手机 390：列表/星图切换条可见，触控目标 ≥44px', minit.switchVisible === true && minit.switchH >= 44 && minit.rowH >= 44, { switchH: minit.switchH, rowH: minit.rowH });
  check('手机 390：初始无横向滚动、无内部术语', minit.hasHorizontalScroll === false && minit.internalTerms === false, { sw: minit.sw });
  await shot(msend, '手机390-列表');

  // switch to map by touch, check mobile guidance & readability
  await tapSel(msend, '[data-mobile-view="map"]');
  await sleep(900);
  const mmap = await ev(msend, `(function(){
    var mv=document.getElementById('mapView'); var st=window.__StarMapDemo.state;
    var labels=Array.from(document.querySelectorAll('.cluster:not(.is-ghost) .label')).map(function(el){return el.getBoundingClientRect().height;}).filter(function(x){return x>0;});
    var ghostLabels=Array.from(document.querySelectorAll('.cluster.is-ghost .label')).map(function(el){return el.getBoundingClientRect().height;}).filter(function(x){return x>0;});
    var c=document.querySelector('.map-counts').getBoundingClientRect();
    var zi=document.getElementById('zoomIn').getBoundingClientRect();
    return {mList:mv.classList.contains('m-list'), listOpen:st.listOpen, mapMainDisplay:getComputedStyle(document.querySelector('.map-main')).display, guideMobileNote: !!document.querySelector('.guide-mobile-note'), helpMobileVisible: getComputedStyle(document.querySelector('.help-mobile')).display !== 'none', labelH: labels.length ? +Math.min.apply(null, labels).toFixed(1) : 0, ghostLabelH: ghostLabels.length ? +Math.min.apply(null, ghostLabels).toFixed(1) : 0, countsH:+c.height.toFixed(1), zoomInH:+zi.height.toFixed(1), activeSwitch:((document.querySelector('.mobile-viewswitch button[aria-pressed="true"]'))||{}).textContent.trim(), hasHorizontalScroll: document.documentElement.scrollWidth > innerWidth + 1};
  })()`);
  report.mobile.map = mmap;
  check('手机 390：点「领域星图」切入星图（手机提示与引导可见）', mmap.mList === false && mmap.mapMainDisplay === 'flex' && mmap.listOpen === false && mmap.helpMobileVisible === true && mmap.guideMobileNote === true && mmap.activeSwitch === '领域星图', { active: mmap.activeSwitch, help: mmap.helpMobileVisible, note: mmap.guideMobileNote });
  check('手机 390：地图标签放大（正常 ≥18px、预留位 ≥14px 高）、计数 ≥10px、缩放按钮 ≥44px、无横向滚动', mmap.labelH >= 18 && mmap.ghostLabelH >= 14 && mmap.countsH >= 10 && mmap.zoomInH >= 44 && mmap.hasHorizontalScroll === false, { labelH: mmap.labelH, ghostLabelH: mmap.ghostLabelH, countsH: mmap.countsH, zoomInH: mmap.zoomInH });
  await shot(msend, '手机390-星图');

  // touch drag on map -> moves and clamps
  const mb = await ev(msend, `(function(){var b=document.getElementById('mapStage').getBoundingClientRect(); return {x:b.left+b.width*0.5, y:b.top+b.height*0.45};})()`);
  await msend('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: mb.x, y: mb.y, id: 11 }] });
  for (let i = 1; i <= 6; i++) { await msend('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: mb.x - i * 18, y: mb.y - i * 10, id: 11 }] }); await sleep(25); }
  await msend('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(500);
  const mdrag = await ev(msend, `(function(){var s=window.__StarMapDemo.state; return {tx:s.tx, ty:s.ty, k:s.k};})()`);
  report.mobile.drag = mdrag;
  check('手机 390：单指拖拽星图生效并被夹在边界内', mdrag.tx !== 0 && mdrag.tx >= -121 && mdrag.tx <= 121 && mdrag.ty >= -81 && mdrag.ty <= 81, mdrag);
  await ev(msend, `document.getElementById('fitView').click()`); await sleep(500);

  // touch tap star 01 -> profile
  const mstar = await ev(msend, `(function(){var b=document.querySelector('.cluster[data-teacher="01"] .core').getBoundingClientRect(); return {x:b.left+b.width/2, y:b.top+b.height/2, w:+b.width.toFixed(1)};})()`);
  await tapAt(msend, mstar.x, mstar.y);
  await sleep(2100);
  const mprof = await ev(msend, `(function(){var pb=document.querySelector('.p-back').getBoundingClientRect(); var evb=document.querySelector('.p-ev-back button'); var eb=evb?evb.getBoundingClientRect():null; return {profileHidden: document.getElementById('profileView').hidden, h1:(document.querySelector('#profileMain h1')||{}).textContent, pbackH:+pb.height.toFixed(1), evbackH: eb?+eb.height.toFixed(1):0, hasHorizontalScroll: document.documentElement.scrollWidth > innerWidth + 1};})()`);
  report.mobile.profile = mprof;
  check('手机 390：触摸点星团打开画像，返回/证据按钮 ≥44px、无横向滚动', mprof.profileHidden === false && mprof.h1 === '教师 01' && mprof.pbackH >= 44 && mprof.evbackH >= 44 && mprof.hasHorizontalScroll === false, mprof);
  await shot(msend, '手机390-教师画像');
  await ev(msend, `window.scrollTo(0,0)`); await sleep(250);
  await tapSel(msend, '.p-back');
  await sleep(1800);
  const mback = await ev(msend, `(function(){return {profileHidden: document.getElementById('profileView').hidden, mapHidden: document.getElementById('mapView').hidden, mapMainDisplay:getComputedStyle(document.querySelector('.map-main')).display};})()`);
  report.mobile.back = mback;
  check('手机 390：触摸返回星图（仍在星图页）', mback.profileHidden === true && mback.mapHidden === false && mback.mapMainDisplay === 'flex', mback);

  // back to list via tab; touch relation row -> relation stays in list context
  await tapSel(msend, '[data-mobile-view="list"]');
  await sleep(800);
  await ev(msend, `(function(){var row=document.querySelector('#sideContent .sl-row[data-action="open-relation"]'); if(row) row.scrollIntoView({block:'center'});})()`);
  await sleep(400);
  const relRow = await ev(msend, `(function(){var row=document.querySelector('#sideContent .sl-row[data-action="open-relation"]'); var b=row.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2};})()`);
  await tapAt(msend, relRow.x, relRow.y);
  await sleep(900);
  const mrel = await ev(msend, `(function(){return {relationId: window.__StarMapDemo.state.relationId, listOpen: window.__StarMapDemo.state.listOpen, mList: document.getElementById('mapView').classList.contains('m-list'), mapMainDisplay:getComputedStyle(document.querySelector('.map-main')).display, h2:(document.querySelector('#sideContent h2')||{}).textContent, text: document.getElementById('sideContent').textContent.replace(/\\s+/g,' ').slice(0,80), scrollY: Math.round(window.scrollY), activeSwitch:((document.querySelector('.mobile-viewswitch button[aria-pressed="true"]'))||{}).textContent.trim()};})()`);
  report.mobile.relation = mrel;
  check('手机 390：列表里触摸关系 → 合作交集（保持列表上下文、不跳回星图）', mrel.relationId === '01-03' && mrel.listOpen === true && mrel.mList === true && mrel.mapMainDisplay === 'none' && mrel.h2 === '教师 01 × 教师 03' && /共同论文/.test(mrel.text), { relationId: mrel.relationId, mList: mrel.mList, h2: mrel.h2 });
  await shot(msend, '手机390-合作交集');
  await tapSel(msend, '.side-x[data-action="close-relation"]');
  await sleep(700);
  const mrelClosed = await ev(msend, `(function(){return {relationId: window.__StarMapDemo.state.relationId, listOpen: window.__StarMapDemo.state.listOpen, mList: document.getElementById('mapView').classList.contains('m-list'), rowCount: document.querySelectorAll('#sideContent .sl-row[data-action="open-teacher"]').length};})()`);
  report.mobile.relationClosed = mrelClosed;
  check('手机 390：关闭关系回到教师列表', mrelClosed.relationId === null && mrelClosed.listOpen === true && mrelClosed.mList === true && mrelClosed.rowCount === 10, mrelClosed);

  // ghost row 07 -> placeholder; close -> list
  await ev(msend, `(function(){var r=document.querySelector('#sideContent .sl-row[data-teacher="07"]'); if(r) r.scrollIntoView({block:'center'});})()`); await sleep(400);
  const ghostBtn = await ev(msend, `(function(){var r=document.querySelector('#sideContent .sl-row[data-teacher="07"]'); if(!r) return null; var b=r.getBoundingClientRect(); return {x:b.left+b.width/2,y:b.top+b.height/2};})()`);
  await tapAt(msend, ghostBtn.x, ghostBtn.y);
  await sleep(700);
  const mghost = await ev(msend, `(function(){return {profileHidden: document.getElementById('profileView').hidden, text: document.getElementById('sideContent').textContent.replace(/\\s+/g,' ').slice(0,80), hasReserved: /预留位/.test(document.getElementById('sideContent').textContent), mList: document.getElementById('mapView').classList.contains('m-list')};})()`);
  report.mobile.ghost = mghost;
  check('手机 390：列表触摸预留位教师 07 → 只出占位说明、不打开画像', mghost.profileHidden === true && mghost.hasReserved === true && mghost.mList === true, mghost);
  await tapSel(msend, '.side-x[data-action="close-ghost"]');
  await sleep(650);
  const mghostClosed = await ev(msend, `(function(){return {mList: document.getElementById('mapView').classList.contains('m-list'), rowCount: document.querySelectorAll('#sideContent .sl-row[data-action="open-teacher"]').length};})()`);
  check('手机 390：关闭预留位说明回到列表', mghostClosed.mList === true && mghostClosed.rowCount === 10, mghostClosed);

  // multi-width: 320 / 360 / 430 — list and map no horizontal overflow, switch & targets work
  for (const [w, h] of [[320, 568], [360, 800], [430, 932]]) {
    await msend('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: true });
    await ev(msend, `window.scrollTo(0,0)`); await sleep(500);
    const listW = await ev(msend, `(function(){var rows=document.querySelectorAll('#sideContent .sl-row[data-action="open-teacher"]'); var sb=document.querySelector('.mobile-viewswitch button').getBoundingClientRect(); return {vw:innerWidth, sw:document.documentElement.scrollWidth, mList:document.getElementById('mapView').classList.contains('m-list'), switchH:Math.round(sb.height), rowH: rows.length? +rows[0].getBoundingClientRect().height.toFixed(1):0, overflow: document.documentElement.scrollWidth > innerWidth + 1};})()`);
    await tapSel(msend, '[data-mobile-view="map"]');
    await sleep(700);
    const mapW = await ev(msend, `(function(){var labels=Array.from(document.querySelectorAll('.cluster .label')).map(function(el){return el.getBoundingClientRect().height;}).filter(function(x){return x>0;}); var sb=document.querySelector('.mobile-viewswitch button').getBoundingClientRect(); return {vw:innerWidth, sw:document.documentElement.scrollWidth, mList:document.getElementById('mapView').classList.contains('m-list'), labelH: labels.length? +Math.min.apply(null, labels).toFixed(1):0, switchH:Math.round(sb.height), overflow: document.documentElement.scrollWidth > innerWidth + 1};})()`);
    report.mobile['width' + w] = { list: listW, map: mapW };
    check('手机 ' + w + 'px：列表与星图均无横向滚动，切换正常、触控目标 ≥44px', listW.overflow === false && mapW.overflow === false && listW.vw === w && mapW.mList === false && listW.switchH >= 44 && mapW.switchH >= 44 && mapW.labelH >= 10.5, { listSw: listW.sw, mapSw: mapW.sw, labelH: mapW.labelH });
    await tapSel(msend, '[data-mobile-view="list"]');
    await sleep(650);
  }
  await msend('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(300);

  const mreqs = externalRequests(m.events), merrs = errors(m.events);
  report.externalRequests = report.externalRequests.concat(mreqs);
  report.errors = report.errors.concat(merrs);
  check('手机：零外部网络请求', mreqs.length === 0, mreqs);
  check('手机：无控制台错误/警告', merrs.length === 0, merrs);
  m.ws.close();

  report.summary = { total: report.checks.length, passed: report.checks.filter(c => c.pass).length, failed: report.checks.filter(c => !c.pass).length };
  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log('---'); console.log('Checks: ' + report.summary.passed + '/' + report.summary.total + ' passed; failed=' + report.summary.failed);
  process.exit(report.summary.failed === 0 ? 0 : 1);
})().catch(e => { console.error('ERR', e); process.exit(1); });
