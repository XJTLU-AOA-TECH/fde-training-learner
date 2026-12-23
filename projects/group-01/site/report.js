// Both the report and map use these page references for the synthetic examples.
SE.sourceButton = (name, group = 'features') =>
  `<button type="button" class="evidence-link" data-source="${SE.esc(name)}" data-group="${group}" aria-haspopup="dialog" aria-label="View evidence for ${SE.esc(name)}">View evidence ↗</button>`;

SE.showEvidence = (dialog, version, button) => {
  const {source, group, page: selectedPage} = button.dataset;
  const doc = SE.docs[version], report = SE.reports[version];
  const finding = report[group].find(item => item.name === source);
  const pages = selectedPage ? [Number(selectedPage)] : {
    'Authentic Context':[1,2],
    'Problem / Opportunity Framing':[1,2],
    'Iterative Development':[2,3,4],
    'Validation':[2,4],
    'Value Creation':[2,3],
    'Professional Judgement':[1,3,4],
    'Professional Judgement & Value Creation':[2,3,4]
  }[source];
  const esc = SE.esc;
  dialog.innerHTML = `<form method="dialog"><button autofocus class="btn secondary">← Back to finding</button></form>
    <p class="eyebrow">Example ${version} · ${esc(doc.code)}</p>
    <h2 id="source-title">${esc(source)}</h2>
    <div class="notice info"><strong>Interpretation</strong><br>${esc(selectedPage ? button.dataset.summary || button.querySelector('strong + span').textContent : finding.evidence || finding.current)}</div>
    <h3>Source text</h3>
    <p class="small muted">${esc(doc.filename)} · Fictional text only. No original PDF is available.</p>
    ${pages.map(n => {
      const page = doc.pages.find(p => p.n === n);
      const excerpt = SE.citations[version].find(c => c.page === n && c.findings.includes(source))?.excerpt;
      const quote = excerpt && page.text.includes(excerpt)
        ? esc(page.text).replace(esc(excerpt), '<mark>' + esc(excerpt) + '</mark>') : esc(page.text);
      return `<article><strong>p.${n} · ${['Module context','Assessment task','Submission requirements','Assessment rubric'][n-1]}</strong><blockquote>${quote}</blockquote></article>`;
    }).join('')}`;
  dialog.showModal();
  dialog.scrollTop = 0;
};

SE.readReport = (r, doc, base, saved=false) => {
  const esc = SE.esc;
  function findings(group) {
    return r[group].map((item,i) => {
      const status = r.evidenceMap[group].find(row => row.name === item.name).status;
      return `<details class="finding" ${item.name === 'Validation' && group === 'features' ? 'open' : ''}>
        <summary><strong>${esc(item.name)}</strong><span>${esc(status)}</span></summary>
        <div><p>${esc(item.evidence || item.current)}</p>
        ${item.enhancement ? '<p><strong>Consider</strong> · ' + esc(item.enhancement) + '</p>' : ''}
        ${SE.sourceButton(item.name,group)}</div></details>`;
    }).join('');
  }
  const section = (n,title,body) => `<section class="chapter" id="part-${n}">
    <p class="eyebrow">0${n} / 05</p><h2>${title}</h2>${body}</section>`;
  return `<article class="report">
    <header class="overview">
      <p class="eyebrow">Indicative SE level</p>
      <h2>Provisional ${r.level} · ${esc(r.levelName)}</h2>
      <ol class="scale" aria-label="SE developmental levels">${SE.levels.map(l =>
        `<li ${l.id === r.level ? 'aria-current="step"' : ''}>${l.id === r.level ? '● ' : ''}${l.id}<small>${esc(l.name)}</small></li>`).join('')}</ol>
      <div class="pair"><div><h3>What works</h3>${esc(r.strength)}</div>
      <div><h3>Where to focus</h3>${esc(r.mainImprovement)}</div></div>
      <button class="evidence-link" data-jump="3">Why ${r.level}? ↓</button>
    </header>
    <p class="small muted">${esc(doc.filename)} · ${esc(r.evidenceBasis)} · Guide Table 4.2, p.10</p>
    <nav class="chapters" aria-label="Report sections">${['Features','Dimensions','Level','Priorities','Direction'].map((t,i)=>`<button data-jump="${i+1}">0${i+1} &nbsp;${t}</button>`).join('')}</nav>
    ${section(1,'SE features', findings('features'))}
    ${section(2,'SE-DE review dimensions',findings('dimensions'))}
    ${section(3,'Why ' + r.level + '?',`<p>${esc(r.rationale)}</p><p>${esc(r.retain)}</p>${saved?'<button class="evidence-link" data-reason="level">View evidence ↗</button>':SE.sourceButton('Validation','dimensions')}`)}
    ${section(4,'Priorities for improvement',r.priorities.length===0?'No priorities proposed.':r.priorities.map((p,i)=>`<div class="priority"><h3>${i+1}. ${esc(p.area)}</h3><p>${esc(p.action)}</p><p><strong>Expected student evidence</strong> · ${esc(p.evidence)}</p>${saved?`<button class="evidence-link" data-reason="${i}">View evidence ↗</button>`:''}</div>`).join(''))}
    ${section(5,'Developmental direction',`<h3>${esc(r.direction.headline)}</h3><p>${esc(r.direction.rationale)}</p><p><strong>Evidence to verify</strong> · ${esc(r.direction.verification)}</p>`)}
    <p class="muted">${esc(SE.qualification)}</p>
    <div class="btn-row"><a class="btn" href="${base}map">Explore evidence map →</a><a class="btn secondary" href="${base}compare">Compare versions</a></div>
  </article>`;
};
