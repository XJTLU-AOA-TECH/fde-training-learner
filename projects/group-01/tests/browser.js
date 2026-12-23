// Runs only in an isolated temporary copy of the app, served by tests/browser.mjs.
(async()=>{
  const qs=s=>document.querySelector(s);
  const check=(condition,label)=>{if(!condition)throw Error(label)};
  const wait=async selector=>{
    for(let i=0;i<500;i++){
      if(qs(selector))return qs(selector);
      await new Promise(resolve=>setTimeout(resolve,40));
    }
    throw Error('Missing '+selector+' '+document.body.innerText.slice(-300));
  };
  const go=path=>{history.replaceState(null,'','#/'+path);SE.route()};
  try{
    await import('./vendor/build/pdf.worker.min.mjs');
    await SE.api('session');
    go('login');
    qs('#mode').click();
    qs('#auth').elements.name.value='browser_test';
    qs('#auth').elements.password.value='temporary-password';
    qs('#auth button').click();
    await wait('#search');
    go('upload');
    const file=new File([await (await fetch('/test.pdf')).arrayBuffer()],'test.pdf',{type:'application/pdf'});
    async function select(){
      const transfer=new DataTransfer();transfer.items.add(file);
      qs('#pdf').files=transfer.files;qs('#pdf').dispatchEvent(new Event('change'));
      await qs('#read').onclick();
      check(qs('#pages details'),'PDF extraction');
    }
    await select();
    const form=qs('#save-draft');
    form.elements.code.value='TEST';
    form.elements.title.value='Browser flow';
    form.querySelector('button').click();
    await wait('[data-preview]');
    qs('[data-preview]').click();
    await wait('canvas');
    qs('#viewer button:last-child').click();
    await wait('canvas');
    check(qs('#viewer').innerText.includes('Page 2'),'PDF navigation');
    qs('dialog button').click();
    await qs('#analyse').onclick();
    await wait('.overview');
    check(qs('.overview').innerText.includes('L3'),'L3');
    qs('a[href$="/map"]').click();await wait('[data-refs]');
    qs('[data-refs]').click();check(qs('dialog blockquote'),'citation');
    qs('dialog button').click();
    qs('a[href$="/add"]').click();
    await wait('#confirmed');
    await select();qs('#confirmed').checked=true;
    await qs('#analyse').onclick();await wait('.comparison');
    check(qs('.comparison').innerText.includes('L4'),'L4');
    go('reviews');await wait('#results a');
    qs('#results a').click();await wait('.overview');
    check(qs('.overview').innerText.includes('L4'),'latest');
    document.body.textContent='PASS BROWSER';
  }catch(err){document.body.textContent='FAIL '+err.message}
})();
