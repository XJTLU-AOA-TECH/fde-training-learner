SE.encodePDF=async file=>{
  if(file.size>12*1024*1024)throw Error('Choose a PDF up to 12 MiB.');
  const bytes=new Uint8Array(await file.arrayBuffer());
  let raw='';
  for(let i=0;i<bytes.length;i+=16384)raw+=String.fromCharCode(...bytes.subarray(i,i+16384));
  return btoa(raw);
};

SE.privateReview=async(id,selection,tab)=>{
  const panel=document.getElementById('private-review'), esc=SE.esc;
  if(!/^[a-f0-9-]{36}$/.test(id)){panel.textContent='Review unavailable.';return}
  const path='reviews/'+id;
  const route='#/review/'+id;
  const dialog=document.querySelector('dialog');
  const version=/^[1-9]\d{0,4}$/.test(selection)?Number(selection):0;
  const url=n=>'/api/'+path+'/sources/'+n;
  let data;
  try{
    data=await SE.api(path+(version?'/versions/'+version:''));
  }catch(err){panel.textContent=err.message;return}
  if(!panel.isConnected)return;
  const {n,report:r,sources,history}=data;
  const latest=history[0]?.n||0;
  const base=route+'/'+n+'/';
  const source=s=>`<div class="saved-row"><div><strong>${s.n}. ${esc(s.filename)}</strong>
    <div class="small muted">${esc(s.role)} · ${esc(s.note)}</div></div>
    <button class="btn secondary small" data-preview="${s.n}">Preview</button>
    <a href="${url(s.n)}" download>Download PDF</a></div>`;
  const links={report:'Report',map:'Evidence map',compare:'Compare versions',add:'Add evidence'};
  if(!Object.hasOwn(links,tab))tab='report';
  let html=`<p class="eyebrow">${esc(data.code)} · ${n?'Version '+n:'Saved specification'}</p>
    <h1>${esc(data.title)}</h1>
    <div class="btn-row"><a href="#/reviews">← My reviews</a>
    ${history.map(h=>`<a class="btn small ${n===h.n?'':'secondary'}" href="${route}/${h.n}/report">V${h.n} · ${h.level}</a>`).join('')}</div>
    <details class="finding" ${!r?'open':''}><summary><strong>Source documents (${sources.length})</strong><span>Original PDFs</span></summary>${sources.map(source).join('')}</details>`;
  if(r)html+=`<p class="small muted">Completed ${new Date(history.find(h=>h.n===n).created).toLocaleString('en-GB')} · SE Practical Guide V2.0</p><nav class="btn-row review-tabs" aria-label="Saved review">${Object.entries(links).map(([key,title])=>
    `<a href="${base+key}" class="btn ${key===tab?'':'secondary'}">${title}</a>`).join('')}</nav>`;
  const buttons=[];
  function evidence(refs,label='View evidence ↗'){
    const i=buttons.push(refs)-1;
    return `<button class="evidence-link" data-refs="${i}" aria-haspopup="dialog">${label}</button>`;
  }
  if(!r||tab==='add'){
    if(n!==latest)html+=`<p>New evidence can be added to the latest version. <a href="${route}/${latest}/add">Open version ${latest}</a></p>`;
    else html+=`<section class="revision"><h2>${r?'Add supporting evidence':'Analyse this specification'}</h2>
      ${!data.enabled?'<p class="notice info">Your documents are saved. University analysis is not connected. No judgement has been generated for this step.</p>':
      '<p>Starting analysis sends extracted text, module details, notes and the previous report to the configured university service. Original PDFs stay on this server.</p>'}
      ${r?`<div>${SE.pdfPicker()}<button class="btn secondary" id="read">Check supporting PDF</button>
        <div role="status" id="status"></div><div id="pages"></div></div>
        <label>Document role<select id="role"><option>Assessment brief</option><option>Rubric</option><option>Timetable</option><option>Other supporting document</option></select></label>
        <label>Review note or clarification<textarea id="note" maxlength="500" placeholder="Identify any instructions this replaces."></textarea></label>
        <p id="association"></p><label><input type="checkbox" id="confirmed"> I confirm this PDF belongs to ${esc(data.code)} and the same offering.</label>`:''}
      <button id="analyse" class="btn" ${data.enabled?'':'disabled'}>${r?'Save supplement and reassess':'Start analysis'}</button>
      <p role="status" id="progress"></p></section>`;
  }else if(tab==='report'){
    html+=SE.readReport(r,sources[0],base,true);
  }else if(tab==='map'){
    html+=['features','dimensions'].map(group=>`<section class="evidence"><h2>${group==='features'?'Six SE features':'Four SE-DE dimensions'}</h2>${r[group].map(f=>
      `<div class="evidence-row"><strong>${esc(f.name)}</strong><span>${esc(f.status)}</span>${evidence(f.citations)}</div>`).join('')}</section>`).join('');
  }else if(n===1){
    html+='<p>Choose a later version to compare it with its predecessor.</p>';
  }else{
    const prev=history.find(h=>h.n===n-1);
    let earlier;
    try{earlier=await SE.api(path+'/versions/'+(n-1))}
    catch(err){panel.textContent=err.message;return}
    if(!panel.isConnected)return;
    html+=`<section class="revision"><h2>Version ${n-1} → Version ${n}</h2>
      <div class="comparison"><div><h3>${prev.level}</h3>${esc(earlier.report.rationale)}<a href="${route}/${n-1}/report">Open earlier report</a></div>
      <div><h3>${r.level}</h3>${esc(r.rationale)}<a href="${base}report">Open revised report</a></div></div>
      <h3>${prev.level===r.level?'Why the level stayed the same':'Why the level changed'}</h3><p>${esc(r.change.before)}</p><p>${esc(r.change.reason)}</p><div class="pair"><p><strong>Earlier priority</strong><br>${esc(earlier.report.mainImprovement)}</p><p><strong>Current priority</strong><br>${esc(r.mainImprovement)}</p></div>${evidence(r.change.citations,'Inspect new evidence ↗')}</section>`;
  }
  panel.innerHTML=html;
  document.title=data.code+' · SE Module Review';
  const context=document.getElementById('context-nav');
  context.innerHTML=`<p class="eyebrow">${esc(data.code)}</p>${r?Object.entries(links).map(([key,title])=>`<a href="${base+key}" ${key===tab?'aria-current="page"':''}>${title}</a>`).join(''):'<a href="#/reviews">My reviews</a>'}`;
  const heading=panel.querySelector('h1');
  heading.tabIndex=-1;heading.focus({preventScroll:true});
  function openRefs(refs){
    dialog.innerHTML=`<form method="dialog"><button autofocus class="btn secondary">← Back</button></form>
      <h2 id="source-title">Source evidence</h2>${refs.map(c=>`<article><strong>${c.source}. ${esc(sources[c.source-1].filename)} · p.${c.page}</strong>
      ${c.quote?`<blockquote>${esc(c.quote)}</blockquote>`:''}
      <button class="evidence-link" data-pdf="${c.source}" data-num="${c.page}">Open page ${c.page}</button></article>`).join('')}
      <div id="viewer"></div>`;
    dialog.showModal();dialog.scrollTop=0;
    let task;
    dialog.onclose=()=>{task?.destroy();if(!dialog.open)dialog.replaceChildren();dialog.onclose=null};
    async function preview(sourceNum,num){
      task?.destroy();
      const viewer=dialog.querySelector('#viewer');
      const box=document.createElement('div');
      viewer.replaceChildren(box);box.textContent='Opening PDF…';
      try{
        const pdf=await import('./vendor/build/pdf.min.mjs');
        if(!box.isConnected)return;
        pdf.GlobalWorkerOptions.workerSrc='./vendor/build/pdf.worker.min.mjs';
        task=pdf.getDocument({url:url(sourceNum),cMapUrl:'./vendor/cmaps/',cMapPacked:true});
        const doc=await task.promise;

        const page=await doc.getPage(num);
        const normal=page.getViewport({scale:1});
        const viewport=page.getViewport({scale:Math.min(1200/normal.width,2200/normal.height)});
        const canvas=document.createElement('canvas');
        canvas.width=viewport.width;canvas.height=viewport.height;
        canvas.style.width='100%';canvas.setAttribute('aria-label','PDF page '+num);
        await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;
        box.innerHTML=`<div class="btn-row"><button ${num===1?'disabled':''}>Previous</button> Page ${num} of ${doc.numPages} <button ${num===doc.numPages?'disabled':''}>Next</button></div>`;
        box.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
          preview(sourceNum,num+(i?1:-1));
        });
        box.append(canvas);box.scrollIntoView({block:'nearest'});
      }catch{box.textContent='Page preview unavailable. Use the original PDF download in Source documents.'}
    };
    for(const b of dialog.querySelectorAll('[data-pdf]'))b.onclick=()=>preview(b.dataset.pdf,Number(b.dataset.num));
    if(refs.length===1)dialog.querySelector('[data-pdf]').click();
  }
  panel.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>openRefs([{source:Number(b.dataset.preview),page:1}]));
  panel.querySelectorAll('[data-refs]').forEach(b=>b.onclick=()=>openRefs(buttons[b.dataset.refs]));
  panel.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>openRefs(r[b.dataset.group].find(f=>f.name===b.dataset.source).citations));
  panel.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>document.getElementById('part-'+b.dataset.jump).scrollIntoView());
  panel.querySelectorAll('[data-reason]').forEach(b=>b.onclick=()=>openRefs(b.dataset.reason==='level'?r.citations:r.priorities[Number(b.dataset.reason)].citations));
  const run=panel.querySelector('#analyse');
  if(!run)return;
  const state={};
  const check=panel.querySelector('#confirmed');
  if(r)SE.bindUpload(state,()=>{
    check.checked=false;
    panel.querySelector('#association').textContent=state.pages&&!state.pages.some(t=>t.toLowerCase().includes(data.code.toLowerCase()))?'Module code not found. Verify the association before continuing.':'';
  });
  run.onclick=async()=>{
    const status=panel.querySelector('#progress');
    if(r&&(!state.pages||!check.checked)){status.textContent='Check a readable PDF and confirm the module first.';return}
    const controls=panel.querySelectorAll('.revision button,.revision select,.revision input,.revision textarea');
    controls.forEach(c=>c.disabled=true);
    status.textContent='Analysing the selected evidence…';
    try{
      const payload={base:n};
      if(r)Object.assign(payload,{filename:state.file.name,pages:state.pages,role:panel.querySelector('#role').value,
        note:panel.querySelector('#note').value,confirmed:true,pdf:await SE.encodePDF(state.file)});
      const result=await SE.api(path+'/analyse','POST',payload);
      if(!panel.isConnected)return;
      if(result.conflict){
        status.innerHTML=esc(result.question)+result.citations.map(c=>`<blockquote>${esc(sources[c.source-1]?.filename||state.file.name)} · p.${c.page} · ${esc(c.quote)}</blockquote>`).join('')+'Clarify the applicable document in your note and retry.';
      }else location.hash=route+'/'+result.n+'/'+(n?'compare':'report');
    }catch(err){status.textContent=err.message}
    finally{controls.forEach(c=>c.disabled=false)}
  };
};
