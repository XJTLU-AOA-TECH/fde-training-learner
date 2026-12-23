/* Step 3 deliverable: shell, design system in real context, reusable UI helpers. */
window.SE = window.SE || {};

SE.navItems = [
  { id: 'reviews', label: 'My reviews', caption: 'Your module workspace' },
  { id: 'upload', label: 'New review', caption: 'Check a specification' },
  { id: 'preview', label: 'Example review', caption: 'Explore a sample report' }
];

SE.esc = function (s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
};

SE.ui = {
  block: function (inner, opts) {
    var cls = 'block' + (opts && opts.tight ? ' tight' : '') + (opts && opts.sunken ? ' sunken' : '');
    return '<section class="' + cls + '">' + inner + '</section>';
  },
  head: function (index, title, right) {
    return '<div class="block-head"><h2>' + SE.esc(title) + '</h2>' +
      (right ? '<div>' + right + '</div>' : '<span class="block-index">' + SE.esc(index || '') + '</span>') + '</div>';
  },
  table: function (headers, rows, compact) {
    var h = '<table class="table' + (compact ? ' compact' : '') + '"><thead><tr>' +
      headers.map(function (x) { return '<th>' + SE.esc(x) + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      h += '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
    });
    return h + '</tbody></table>';
  },
  levelScale: function (current) {
    var steps = SE.levels.map(function (l) {
      var on = l.id === current;
      return '<div class="level-step' + (on ? ' is-current' : '') + '"' + (on ? ' aria-current="step"' : '') + '>' +
        '<div class="lv">' + l.id + '</div>' +
        '<div class="lv-name">' + SE.esc(l.name) + '</div>' +
        '<div class="lv-marker">' + (on ? '● Current indicative level' : '—') + '</div></div>';
    }).join('');
    return '<div class="level-scale" role="img" aria-label="Indicative level ' + SE.esc(current) +
      ' of five developmental levels">' + steps + '</div>' +
      '<p class="level-legend">Marker, text label and border identify the current level; the diagram does not rely on colour. Levels describe development, not quality. Guide Table 4.2, p.10.</p>';
  },
  citation: function (c) {
    return '<div class="citation">“' + SE.esc(c.excerpt) + '”' +
      '<span class="cite-src">' + SE.esc(SE.docs[c.docId].filename) + ' · ' + SE.esc(c.locator) +
      '</span></div>';
  }
};

/* ---------- shell rendering ---------- */
SE.renderNav = function (active) {
  document.getElementById('nav-list').innerHTML = SE.navItems.map(function (n) {
    return '<li class="nav-item"><a class="nav-link' + (n.id === active ? ' is-active' : '') +
      '" href="#/' + n.id + '"><span>' +
      SE.esc(n.label) + '<span class="nav-caption">' + SE.esc(n.caption) + '</span></span></a></li>';
  }).join('');
};

SE.renderUserChip = function () {
  const chip=document.getElementById('user-chip');
  chip.innerHTML=SE.user ? `<span>${SE.esc(SE.user)}</span> <button class="btn secondary small">Sign out</button>` : '<a class="btn secondary small" href="#/login">Sign in</a>';
  if(SE.user)chip.querySelector('button').onclick=async()=>{
    if(SE.sso){location.assign('/sso/logout');return}
    try{await SE.api('logout','POST');SE.authChannel?.postMessage('changed');history.replaceState(null,'',location.pathname);location.reload()}
    catch(err){alert(err.message)}
  };
};

/* ---------- step 3 view: design system in real context ---------- */
SE.views = {review:()=>'<section id="private-review"><h1>Opening review…</h1></section>',upload: SE.uploadView,login:SE.loginView,draft:()=>'<h1>Saved draft</h1><a href="#/reviews">← My reviews</a><section class="block" id="draft-content">Loading…</section>'};


SE.views.reviews = () => `
  <section class="cover">
    <p class="eyebrow">SE Practical Guide · Part 1</p>
    <h1>My reviews</h1>
    <p class="lede">Explore how your module supports learning through practice, feedback and revision.</p>
    <a class="btn" href="#/upload">${SE.file ? 'Resume draft' : '<span aria-hidden="true">＋</span> New review'}</a>
  </section>
  ${SE.user ? SE.library() : `<section class="library"><h2>${SE.file ? 'Current draft' : 'Saved reviews'}</h2>
    ${SE.file ? `<a class="draft" href="#/upload">${SE.esc(SE.file.name)} →</a><p>Reloading this tab clears your draft.</p>` :
    `<div class="starter"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M4 10h15l5 6h19v23H4Z" fill="#dcefe8" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 39l5-18h37l-5 18Z" fill="#f2faf7" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>
    <h3>No saved reviews yet</h3>
    <p>Try an example to explore a report and its supporting evidence.</p>
    <a href="#/preview">Explore example review &nbsp; →</a></div>`}
  </section>
  <p class="preview-note"><a href="#/login">Sign in</a> to save and reopen reviews.</p>`}`;

SE.views.preview = function (tab, version) {
  const r = SE.reports[version], d = SE.docs[r.docId];
  const base = '#/preview/' + version + '/';
  let h = `<p class="eyebrow">Example review · ${d.code} · ${version}</p>
    <h1>${d.title}</h1>
    <p class="small muted">Fictional example · No uploaded file is used.</p>
    <nav class="btn-row review-tabs" aria-label="Review">
    ${Object.entries({report:'Report',map:'Evidence map',add:'Add evidence',compare:'Compare versions'}).map(([key,label]) =>
      `<a class="btn ${tab===key?'':'secondary'}" ${tab===key?'aria-current="page"':''} href="${base+key}">${label}</a>`).join('')}
    </nav>`;
  if (tab === 'compare') return h + SE.compareView();
  if (tab === 'add') return h + SE.addView(version);
  if (tab === 'map') return h + SE.evidenceView(r);
  return h + SE.readReport(r,d,base);
};

const menu = document.getElementById('menu');
const workspace = document.getElementById('workspace');
function toggleMenu(open) {
  workspace.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggleMenu(!workspace.classList.contains('is-open'));
workspace.onclick = e => { if (e.target.closest('a')) toggleMenu(false); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && workspace.classList.contains('is-open')) {
    toggleMenu(false);
    menu.focus();
  }
});
SE.route = function () {
  const path = location.hash.replace(/^#\/?/, '');
  const aliases = {saved:'reviews', evidence:'preview/A2/map', reassess:'preview/A2/add'};
  const [page, id, section, subtab] = (Object.hasOwn(aliases,path) ? aliases[path] : path).split('/');
  const current = page==='login' && SE.user ? 'reviews' : ['upload','preview','login','draft','review'].includes(page) ? page : 'reviews';
  const version = id === 'A1' ? id : 'A2';
  const tab = ['map','add','compare'].includes(section) ? section : 'report';
  const dialog = document.querySelector('dialog');
  if (dialog.open) dialog.close();
  toggleMenu(false);
  SE.renderNav(['login','draft','review'].includes(current)?'reviews':current);
  workspace.querySelector('.is-active').setAttribute('aria-current','page');
  document.getElementById('context-nav').innerHTML = current === 'preview' ?
    `<p class="eyebrow">ARC301 · ${version}</p>${Object.entries({report:'Report',map:'Evidence map',add:'Add evidence',compare:'Compare versions'}).map(([id,label]) =>
    `<a href="#/preview/${version}/${id}" ${tab===id?'aria-current="page"':''}>${label}</a>`).join('')}` : '';
  SE.renderUserChip();
  const view = document.getElementById('view');
  view.dataset.page = current;
  view.innerHTML = SE.views[current](tab,version);
  if (current === 'preview' && tab === 'map') SE.bindMap(view);
  if (current === 'upload') SE.bindPrimary();
  if (current === 'login') SE.bindLogin();
  if (current === 'reviews' && SE.user) SE.bindLibrary();
  if (current === 'review') SE.privateReview(id,section,subtab);
  if (current === 'draft') SE.bindDraft(id);
  if (current === 'preview' && tab === 'add') SE.bindAdd(version);
  view.querySelectorAll('[data-source]').forEach(button => {
    button.onclick = () => SE.showEvidence(dialog,button.dataset.version || version,button);
  });
  view.querySelectorAll('[data-jump]').forEach(button => {
    button.onclick = () => {
      const chapter = document.getElementById('part-' + button.dataset.jump);
      chapter.tabIndex = -1;
      chapter.focus({preventScroll:true});
      chapter.scrollIntoView();
    };
  });
  const heading = view.querySelector('h1');
  heading.tabIndex = -1;
  heading.focus({preventScroll:true});
  document.title = heading.textContent + ' · SE Module Review';
  window.scrollTo(0,0);
};
window.addEventListener('hashchange', SE.route);
if (window.BroadcastChannel) {
  SE.authChannel=new BroadcastChannel('se-account');
  SE.authChannel.onmessage=()=>location.reload();
}
SE.api('session').then(data=>{
  SE.localAvailable=true; SE.sso=data.sso;
  if(data.user && !SE.user){SE.user=data.user;SE.route()}
}).catch(()=>{
  SE.localAvailable=false;
  if(document.getElementById('auth')) SE.bindLogin();
});
SE.route();

window.addEventListener('pageshow', event=>{if(event.persisted)location.reload()});
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden || !SE.user)return;
  try{
    const session=await SE.api('session');
    if(session.user!==SE.user)location.reload();
  }catch{location.reload()}
});
