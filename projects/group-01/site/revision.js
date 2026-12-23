SE.supplements = {A1:{}, A2:{}};
SE.addView = version => `
<section class="revision">
  <p class="eyebrow">Current report · ${version} · ${SE.reports[version].level}</p>
  <h2>Add evidence to ARC301</h2>
  <p>Check a supporting document locally. It stays in this tab until you reload or clear it. The sample report will stay unchanged.</p>
  <div class="sample-path">
    <div><h3>Try a worked example</h3>See how a revised task and rubric change the judgement from A1 to A2.</div>
    <a class="btn" href="#/preview/${version}/compare">Compare examples →</a>
  </div>
  <h3>Check your own PDF</h3>
  ${SE.pdfPicker()}
  <label>Document type<select id="role"><option>Assessment brief</option><option>Rubric</option><option>Timetable</option><option>Other supporting document</option></select></label>
  <label>Review note (optional)<textarea id="note" rows="3" maxlength="500" placeholder="Which finding should be revisited? Does this replace an earlier document?"></textarea></label>
  <div class="btn-row"><button class="btn" id="read">Check supporting PDF</button>
  <button class="btn secondary" id="clear">Clear draft</button></div>
  <div id="status" role="status"></div><div id="association" role="status"></div><div id="pages"></div>
  <p class="page-foot">Automated reassessment requires the university analysis service. No files are sent.</p>
  <a href="#/preview/${version}/report">← Return to ${version} report</a>
</section>`;

SE.bindAdd = version => {
  const draft = SE.supplements[version];
  for (const key of ['role','note']) {
    const field = document.getElementById(key);
    field.value = draft[key] || field.value;
    field.oninput = () => draft[key] = field.value;
  }
  document.getElementById('clear').onclick = () => {
    SE.supplements[version] = {};
    SE.route();
    document.getElementById('choose').focus();
  };
  SE.bindUpload(draft, state => {
    const box = document.getElementById('association');
    const found = state.pages?.some(text => /\bARC\s*301\b/i.test(text));
    box.className = state.pages ? 'notice ' + (found ? 'info' : 'warn') : '';
    box.textContent = !state.pages ? '' : found
      ? 'ARC301 appears in the text. Check the offering and dates before using this document.'
      : 'Module unclear. Check that this file belongs to ARC301 or choose a replacement.';
  });
};

SE.compareView = () => {
  const versions = ['A1','A2'];
  const stages = [
    ['Assessment task','Internal studio simulation after tutor critique.','On-site testing with users against supplied criteria, followed by revision and retesting.'],
    ['Submission','A final proposal. Drafts and critique records are checkpoints.','Test results and a revision rationale accompany the final route map.'],
    ['Rubric','Only the final proposal is assessed.','Using test evidence to justify changes accounts for 40%.']
  ];
  return `<section class="revision">
    <p class="eyebrow">ARC301 · Worked example</p><h2>Compare versions</h2>
    <p>Two fictional specifications share a filename. This comparison uses their original text, independent of any local draft.</p>
    <div class="comparison">
      ${versions.map((id,i)=>`<div><p class="eyebrow">${i?'Revised':'Earlier'} · ${id}</p>
      <h3>Provisional ${SE.reports[id].level}</h3>${SE.reports[id].levelName}
      <a href="#/preview/${id}/report">Open ${id} report →</a></div>`).join('')}
    </div>
    <h3>Why the level changes</h3>
    <p>Students now use evidence from testing against relevant criteria to refine their design. The rubric rewards how they justify changes. Staff still define the scope, so independent framing remains unconfirmed.</p>
    ${stages.map(([label,...texts],i)=>`<section class="diff"><h3>${label}</h3><div class="pair">
      ${texts.map((text,j)=>`<div><strong>${versions[j]}</strong><p>${text}</p>
      <button class="evidence-link" data-source="Iterative Development" data-group="dimensions" data-version="${versions[j]}" data-page="${i+2}" data-summary="${SE.esc(text)}" aria-haspopup="dialog">View ${versions[j]} · p.${i+2} ↗</button></div>`).join('')}
    </div></section>`).join('')}
    <h3>How the priority changes</h3>
    <div class="pair">${versions.map(id=>`<div><strong>${id}</strong><p>${SE.esc(SE.reports[id].mainImprovement)}</p><a href="#/preview/${id}/map">Explore ${id} evidence map →</a></div>`).join('')}</div>
    <p class="page-foot">Both versions describe intended design. Student performance has not been evaluated.</p></section>`;
};
