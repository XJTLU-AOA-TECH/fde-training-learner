SE.pdfPicker = () => `    <div class="dropzone">
      <div class="file-icon">PDF</div>
      <div id="filename" class="file-name"></div>
      <input id="pdf" type="file" accept=".pdf,application/pdf" hidden>
      <button id="choose" class="btn secondary"></button>
    </div>
`;
SE.uploadView = () => `
  <p class="eyebrow">01 / Module review</p>
  <h1>Review a module specification</h1>
  <p class="lede">Choose one credit-bearing module. Check the extracted text, especially assessment criteria, tables and appendices.</p>
  <section class="block">
    <h2>Module specification</h2>
    ${SE.pdfPicker()}
    <div class="btn-row"><button id="read" class="btn">Check PDF text</button>
    <a class="btn secondary" href="#/preview">View example report</a></div>
    <p class="small muted">Text extraction runs in this tab. Only saving sends your PDF and text to the workspace server. Maximum PDF size 12 MiB.</p>
    <div role="status" id="status"></div>
    ${SE.savePanel()}
    <div id="pages"></div>
  </section>`;

SE.bindUpload = function (state = SE, update = () => {}) {
  const get = id => document.getElementById(id);
  const input = get('pdf'), choose = get('choose'), read = get('read');
  const status = get('status'), pages = get('pages');
  function show() {
    update(state);
    get('filename').textContent = state.file?.name || 'One text-readable PDF';
    choose.textContent = state.file ? 'Replace PDF' : 'Choose PDF';
    pages.replaceChildren();
    status.className = state.pages ? 'notice info' : '';
    status.textContent = '';
    if (!state.pages) return;
    const empty = state.pages.filter(t => !t).length;
    status.textContent = state.pages.length + ' pages checked. ' + (empty ? empty + ' pages without text. Check for scanned content.' : 'Check the text below.');
    state.pages.forEach((text, i) => {
      const row = document.createElement('details');
      row.innerHTML = '<summary>Page ' + (i+1) + '</summary><p></p>';
      row.lastChild.textContent = text || 'No readable text.';
      pages.append(row);
    });
  }
  show();
  choose.onclick = () => input.click();
  input.onchange = () => {
    if (!input.files.length) return;
    state.file = input.files[0];
    input.value = '';
    state.pages = null;
    show();
  };
  read.onclick = async () => {
    const file = state.file;
    let task;
    read.disabled = choose.disabled = true;
    state.pages = null;
    show();
    status.className = 'notice info';
    status.textContent = 'Reading PDF…';
    try {
      if(file?.size>12*1024*1024){status.className="notice error"; status.textContent="Choose a PDF up to 12 MiB.";return}
      if (!file || !/\.pdf$/i.test(file.name)) throw Error();
      const pdf = await import('./vendor/build/pdf.min.mjs');
      pdf.GlobalWorkerOptions.workerSrc = './vendor/build/pdf.worker.min.mjs';
      task = pdf.getDocument({data: await file.arrayBuffer(), cMapUrl: './vendor/cmaps/', cMapPacked:true});
      const doc = await task.promise;
      const result = [];
      for (let i=1; i<=doc.numPages; i++) {
        if (!read.isConnected) return;
        status.textContent = 'Reading page ' + i + ' of ' + doc.numPages;
        const page = await doc.getPage(i);
        const content = await page.getTextContent();
        result.push(content.items.map(item => item.str + (item.hasEOL ? '\n' : ' ')).join('').trim());
        page.cleanup();
      }
      if (!result.some(Boolean)) throw Error();
      if (read.isConnected) {
        state.pages = result;
        show();
      }
    } catch {
      status.className = 'notice error';
      status.textContent = file ? 'Could not extract text. Choose an unlocked PDF with selectable text or use an OCR copy.' : 'Choose a PDF first.';
    } finally {
      read.disabled = choose.disabled = false;
      await task?.destroy();
    }
  };
};
