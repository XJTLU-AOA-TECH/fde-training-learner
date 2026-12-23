// The three stages describe the example assessment, not scores for the module.
SE.evidenceView = function (report) {
  const a1 = report.id === 'A1';
  const stages = a1 ? [
    ['Required','Internal simulation','Students discuss a draft with a tutor, test it in the studio and revise it.',2],
    ['Submitted','Final proposal','The draft and critique record are checkpoints, excluded from grading.',3],
    ['Assessed','Final product only','The rubric excludes testing and revision records.',4]
  ] : [
    ['Required','On-site testing','Students test with users against accessibility criteria, revise and retest.',2],
    ['Submitted','Results and rationale','Students submit test results and explain their revisions alongside the route map.',3],
    ['Assessed','Use of evidence','The rubric awards 40% for using test evidence to justify changes.',4]
  ];
  const icons = [
    '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M7 10l2 2 4-4"/>',
    '<path d="M5 3h9l5 5v13H5zM14 3v6h5M9 13h6m-6 4h4"/>',
    '<path d="M8 5H4v16h16V5h-4M8 3h8v4H8zm0 11 3 3 6-6"/>'
  ];
  const groups = [['features','SE features','Guide Table 1.2'],['dimensions','SE-DE dimensions','Guide §5']];
  return `<section class="evidence">
    <div class="map-heading"><h2>Evidence map</h2>
    <nav aria-label="Example design">${['A1','A2'].map(id=>`<a href="#/preview/${id}/map" ${report.id===id?'aria-current="page"':''}>${id} · ${SE.reports[id].level}</a>`).join('')}</nav></div>
    <p class="eyebrow">Testing and revision · Provisional ${report.level}</p>
    <div class="trail">${stages.map(([label,title,body,page],i)=>`
      <button data-source="Iterative Development" data-group="dimensions" data-page="${page}" aria-haspopup="dialog">
        <span class="stage-label"><svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true">${icons[i]}</svg>${label}</span>
        <strong>${title}</strong><span>${body}</span><u>View page ${page} ↗</u>
      </button>`).join('')}</div>
    <div class="filters" role="group" aria-label="Filter evidence">
      ${[['all','All findings'],['features','SE features'],['dimensions','SE-DE dimensions'],['key','Testing & revision']].map(([id,title])=>`<button data-filter="${id}" aria-pressed="${id==='all'}">${title}</button>`).join('')}
    </div>
    <p class="sr-only" role="status" id="count"></p>
    ${groups.map(([group,title,guide])=>`<section data-set="${group}">
      <div class="map-heading"><h3>${title}</h3><span class="small muted">${guide}</span></div>
      ${report.evidenceMap[group].map(item=>`<div class="evidence-row" data-key="${item.key}">
        <strong>${SE.esc(item.name)}</strong><span>${SE.esc(item.status)}</span>${SE.sourceButton(item.name,group)}
      </div>`).join('')}</section>`).join('')}
    <p class="page-foot">These findings describe the module design. Student work would be needed to check how the learning was demonstrated.</p>
    <a class="btn secondary" href="#/preview/${report.id}/report">← Back to report</a>
  </section>`;
};

SE.bindMap = function (view) {
  const filters = view.querySelectorAll('[data-filter]');
  filters.forEach(button => button.onclick = () => {
    const key = button.dataset.filter;
    filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let count = 0;
    view.querySelectorAll('[data-set]').forEach(group => {
      group.hidden = !['all','key',group.dataset.set].includes(key);
      group.querySelectorAll('[data-key]').forEach(row => {
        row.hidden = key === 'key' && row.dataset.key !== 'true';
        if (!group.hidden && !row.hidden) count++;
      });
    });
    view.querySelector('#count').textContent = count + ' findings shown';
  });
};
