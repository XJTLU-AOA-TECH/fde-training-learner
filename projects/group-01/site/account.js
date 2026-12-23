SE.api = async (path,method='GET',body={}) => {
  if(path!=='session' && !SE.localAvailable)throw Error('Local account service unavailable.');
  const response=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},
    body:method==='GET'?undefined:JSON.stringify(body)});
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Launch the local workspace server to use accounts.');
  const data=await response.json();
  if(response.status===401 && SE.user){location.reload();throw Error('Session expired.')}
  if(!response.ok) throw Error(data.error || 'This draft is unavailable.');
  return data;
};
SE.loginView = () => `<section class="auth">
  <div class="auth-art"><p class="eyebrow">SE module review</p><h1>Your workspace</h1><p>Keep your module drafts together and return to the source text.</p></div>
  <form id="auth" class="fields">
    <h2>Sign in</h2>
    <p class="muted">Local test accounts only. Use a new test password. University sign-in is not connected.</p>
    <label>Username<input name="name" required pattern="[a-zA-Z0-9_\\-]{3,32}" autocomplete="username" placeholder="3–32 letters, digits, _ or -"></label>
    <label>Password<input type="password" required minlength="12" maxlength="128" name="password" autocomplete="current-password" placeholder="At least 12 characters"></label>
    <p role="alert"></p><button class="btn">Sign in</button>
    <button type="button" class="btn ghost" id="mode">Create local account</button>
  </form></section>`;
SE.bindLogin = () => {
  const form=document.getElementById('auth');
  if(SE.localAvailable===false){
    form.innerHTML='<h2>Sign in</h2><p>Accounts require the local workspace service. University sign-in is not connected.</p>' +
      (location.hostname==='127.0.0.1' && location.port==='18765' ? '<a class="btn" href="http://127.0.0.1:18766/#/login">Open local workspace →</a>' : '<a href="#/reviews">Back to workspace</a>');
    return;
  }
  const button=form.querySelector('button'), mode=form.querySelector('#mode');
  let register=false;
  mode.onclick=()=>{
    register=!register;
    form.querySelector('h2').textContent=button.textContent=register?'Create local account':'Sign in';
    mode.textContent=register?'Back to sign in':'Create local account';
    form.elements.password.autocomplete=register?'new-password':'current-password';
    form.querySelector('[role=alert]').textContent='';
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    button.disabled=mode.disabled=true;
    try{
      const data=await SE.api(register?'register':'login','POST',Object.fromEntries(new FormData(form)));
      SE.user=data.user;
      SE.authChannel?.postMessage('changed');
      location.hash='/reviews';
    }catch(err){form.querySelector('[role=alert]').textContent=err.message}
    finally{button.disabled=mode.disabled=false}
  };
};
SE.library = () => `<section class="library">
  <div class="map-heading"><h2>Saved reviews</h2><input id="search" type="search" aria-label="Search reviews" placeholder="Search code or title"></div>
  <p id="feedback" role="status">Loading reviews…</p><div id="results"></div>
</section>`;
SE.bindLibrary = async () => {
  const results=document.getElementById('results'), search=document.getElementById('search'), status=document.getElementById('feedback');
  try{
    let rows=await SE.api('drafts');
    function draw(){
      const subset=rows.filter(x=>(x.code+' '+x.title).toLowerCase().includes(search.value.trim().toLowerCase()));
      status.textContent=!rows.length?'No saved reviews yet. Check a PDF and save it to start.':subset.length+' of '+rows.length+' reviews';
      results.innerHTML=subset.map(x=>`<div class="saved-row"><div><strong>${SE.esc(x.code)} · ${SE.esc(x.title)}</strong>
        <div class="muted small">${x.versions ? "V"+x.versions : x.original ? "PDF saved" : "Text draft"} · Saved ${new Date(x.updated).toLocaleString('en-GB')}</div></div>
        <a class="btn secondary" href="#/${x.original?'review':'draft'}/${x.id}">Open</a><button class="btn ghost" data-remove="${x.id}">Delete</button></div>`).join('');
    }
    search.oninput=draw;
    results.onclick=async e=>{
      const id=e.target.dataset.remove;
      if(!id||!confirm('Delete this review, all versions and saved sources?'))return;
      try{await SE.api('drafts/'+id,'DELETE'); rows=rows.filter(x=>x.id!==id);draw()}
      catch(err){status.textContent=err.message}
    };
    draw();
  }catch(err){status.textContent=err.message}
};
SE.bindDraft=async id=>{
  const panel=document.getElementById('draft-content');
  try{
    if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Draft unavailable.');
    const data=await SE.api('drafts/'+id);
    panel.innerHTML=`<h2>${SE.esc(data.code)} · ${SE.esc(data.title)}</h2><p>${SE.esc(data.filename)} · Extracted text only</p><div id="pages">${data.pages.map((p,i)=>`<details><summary>Page ${i+1}</summary><p>${SE.esc(p)||'No readable text.'}</p></details>`).join('')}</div>`;
  }catch(err){panel.textContent=err.message}
};
SE.savePanel = () => SE.user ? `<form hidden id="save-draft" class="fields">
  <h3>Save specification</h3><p>This saves the original PDF, module details and extracted text to your account on this server. Use de-identified test files only.</p>
  <label>Module code<input name="code" required maxlength="40"></label>
  <label>Module title<input name="title" required maxlength="180"></label>
  <button class="btn">Save PDF and continue</button><p role="status"></p></form>` :
  '<p><a href="#/login">Sign in to save a PDF →</a></p>';
SE.bindPrimary=()=>{
  const form=document.getElementById('save-draft');
  SE.bindUpload(SE,state=>{
    if(form){form.hidden=!state.pages;form.querySelector('[role=status]').textContent='';form.querySelector('button').disabled=false}
  });
  if(!form)return;
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('button'),status=form.querySelector('[role=status]'), pages=SE.pages;
    button.disabled=true;
    try{
      const data=await SE.api('reviews','POST',{...Object.fromEntries(new FormData(form)),filename:SE.file.name,pages,pdf:await SE.encodePDF(SE.file)});
      if(form.isConnected && SE.pages===pages)location.hash='/review/'+data.id;
    }catch(err){status.textContent=err.message;button.disabled=false}
  };
};
