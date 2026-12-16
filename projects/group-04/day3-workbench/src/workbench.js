'use strict';
const paths={
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 people:'M15 21v-2a6 5 0 0 0-12 0v2 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M17 4q6 3 0 7 M18 15q4 1 3 6',
 incoming:'M12 16V3m-5 5 5-5 5 5 M3 14v6h18v-6',
 queue:'M9 4H5v17h14V4h-4 M9 2h6v5H9z M8 14l3 3 5-6',
 wide:'M3 4h18v16H3z M3 10h18 M3 15h18 M10 10v10',
 log:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l4 2',
 export:'M12 3v12m-5-5 5 5 5-5 M3 15v5h18v-5',
 save:'M4 3h12l5 5v13H3V3z M8 3v6h7V3 M8 21v-7h8v7',
 pulse:'M1 12h5l4-9 4 18 4-9h5',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
 next:'M9 5l7 7-7 7',safe:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M8 12l3 3 5-6',
 plus:'M12 5v14 M5 12h14', data:'M4 20V9m8 11V4m8 16v-7', menu:'M3 5h18M3 12h18M3 19h18'
};
function icon(k){return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`}
const pages={home:'工作概览',people:'居民档案',queue:'待审核',wide:'全体指标总表',incoming:'导入与规则',log:'操作记录',export:'导出与恢复',detail:'居民详情',review:'按指标审核',data:'单指标对照'};
const navKeys=['home','people','queue','wide','incoming','log','export'];
const jump=(id,t,cls='')=>`<button class="${cls}" data-go="${id}">${t}</button>`;
const main=document.querySelector('main');
$('side').innerHTML=`<div class="brand"><i>${icon('pulse')}</i><strong>社区检查<small>数据工作台</small></strong></div>`+
 navKeys.map((k,i)=>(i===0?'<small>工作空间</small>':i===4?'<small>数据管理</small>':'')+jump(k,icon(k)+pages[k]+(k==='queue'?'<b id="badge"></b>':''),'side-item')).join('')+
 `<div class="security">${icon('safe')}本地离线处理</div><div hidden><b id="cntData"></b><b id="cntReview"></b><b id="cntLog"></b></div>`;
$('sideToggle').innerHTML=icon('menu');
document.querySelector('header').innerHTML=`<button onclick="document.body.classList.toggle('collapsed')" aria-label="切换导航">${icon('menu')}</button><strong id="title"></strong><span class="push" id="batch">正在读取样本</span><button id="quick">${icon('save')}保存进度</button>${jump('incoming',icon('plus')+'导入数据','primary')}`;
main.prepend(document.querySelector('header'),$('msg'));
main.insertAdjacentHTML('afterbegin',`<section class="view" id="view-incoming" hidden><div class="panel"><h2>1　选择两份 Excel 文件</h2><p>仅使用虚构样本。选齐后自动读取并预览，当前批次会被替换，请先保存审核进度。</p><div id="pair"></div><p id="files"></p></div><div class="panel"><h2>2　核对表头与取值规则</h2><div id="mapping"></div></div><div class="panel"><h2>3　生成本批档案</h2><div id="finish"></div></div></section>
<section class="view" id="view-desk" hidden><div id="summary"></div><div class="panel" id="listing"><div class="tools"><h2 id="listTitle"></h2><label class="find">${icon('search')}<input id="find" type="search" placeholder="搜索居民编号" aria-label="搜索居民编号"></label><select id="mode" aria-label="筛选档案"></select></div><div id="results"></div></div></section>
<section id="view-detail" class="view" hidden></section>
<dialog id="drawer"><div id="inspect"></div></dialog>`);
main.prepend(document.querySelector('header'),$('msg'));
$('pair').append($('upA').parentElement,$('upB').parentElement,$('sample'));
$('mapping').append($('policy').parentElement,$('mapPanel'));
$('finish').append($('mergeBtn'),$('loadReview').parentElement);
$('view-export').querySelector('.panel').append(jump('incoming','恢复进度文件 →'));
$('view-review').before(document.querySelector('.bar'));
document.querySelector('.bar').replaceChildren($('q').parentElement,$('ind').parentElement,jump('queue','返回全部待审'));
$('quick').onclick=()=>$('saveReview').click();
let screen='home',person='',back='home',page=0,people=[],events=[],tasks=[],pending=[],active=null,synthetic=true;
const dateText=e=>metaOf(e).date==='—'?'日期缺失':metaOf(e).date;
const status=(s,bad=false)=>`<span class="tag ${bad?'amber':''}">${E(s)}</span>`;
function needs(e,i){
 if(ovOf(e,i))return false;
 const st=indValues(e,i).state;
 return st==='choose'||(e.rows.some(r=>indCols[r.side][i.id])&&!verified(e,i)&&['format','empty','conflict'].includes(st))
}
function collect(){document.querySelectorAll('#maps input,#maps select').forEach(el=>el.disabled=!!log.length);$('mergeBtn').textContent=log.length?'返回工作概览':'合并这两张表';
 const map=new Map();events=[];tasks=[];pending=[];
 function resident(p){if(!map.has(p))map.set(p,{p,visits:new Map(),list:[],n:0});return map.get(p)}
 for(const g of model.groups){
  for(const e of g.events.values()){
   let r=resident(e.p);
   if(!r.visits.has(e.v))r.visits.set(e.v,[]);
   r.visits.get(e.v).push(e);r.list.push(e);events.push(e);
   e.todo=INDICATORS.filter(i=>needs(e,i));
   for(const i of e.todo){tasks.push({e,i,p:e.p});r.n++}
  }
  pending.push(...g.pending)
 }
 pending.push(...model.loose);
 for(const x of pending){if(x.r.p)resident(x.r.p).n++;tasks.push({p:x.r.p||'',x})}
 people=[...map.values()].sort((a,b)=>a.p.localeCompare(b.p, 'zh',{numeric:true}));
 $('badge').textContent=tasks.length;
 $('batch').textContent=(synthetic?'合成样本':'本地文件')+'  ·  '+rows.length+' 条原始记录';
 $('files').textContent=books.map(b=>b.name).join('　/　');
}
const pct=(a,b)=>b?Math.round(a*100/b):0;
function overview(){
 const done=people.filter(r=>!r.n).length, repeat=people.filter(r=>r.visits.size>1).length;
 function card(k,title,n,desc){return jump(k,`<div><i>${icon(k)}</i>${title}${icon('next')}</div><strong>${n}</strong><small>${desc}</small>`,'metric '+k)}
 return `<div class="metrics">${card('people','居民档案',people.length,repeat+' 人有多次就诊')}${card('wide','采集分组',events.length,events.filter(includedEvent).length+' 条已纳入 · 查看全体')}${card('queue','待审核任务',tasks.length,(tasks.length-pending.length)+' 项读数 · '+pending.length+' 条归属待核')}
 <div class="progress"><div>档案处理进度</div><strong>${pct(done,people.length)}%</strong><progress value="${done}" max="${people.length||1}"></progress><small>${done} / ${people.length} 份档案无待审项</small></div></div>`
}
function go(k,reset=true){
 if(!model && k!=='incoming')return;
 if(k==='detail'&&screen!=='detail')back=screen;
 screen=k;pathUI();
 let desk=['home','people','wide','queue'].includes(k);
 switchView(desk?'desk':k);
 $('title').textContent=pages[k];
 document.querySelector('.bar').hidden=!['data','review'].includes(k);
 for(const b of document.querySelectorAll('.side-item'))b.classList.toggle('active',b.dataset.go===({detail:'people',review:'queue',data:'wide'}[k]||k));
 if(reset){
  page=0;$('find').value='';q=$('q').value='';mainFilter=reviewFilter='all';
  $('mode').innerHTML=({queue:['全部任务','读数待核','归属待核'],wide:['全部采集','有待审项','无待审项']}[k]||['全部档案','有待审项','无待审项','多次就诊']).map((t,n)=>`<option value="${n}">${t}</option>`).join('');
 }
 if(['data','review'].includes(k))render();else paint();
 window.scrollTo(0,0);
}
function paint(){
 if(!model)return;
 if(screen==='detail'){historyPage();return}
 if(!['home','people','queue','wide'].includes(screen))return;
 $('summary').innerHTML=screen==='home'?overview():screen==='wide'?tabs(['visits','compare'])+'<div class="notice">当前批次 · '+events.length+' 个采集分组　点击读数可核对来源'+(tab==='compare'?picker():'')+'</div>':screen==='queue'?'<div class="notice">每个待核读数或待定归属计一项。'+jump('review','按指标审核 →','link')+'</div>':'';
 $('listTitle').textContent=screen==='wide'?(tab==='compare'?labels.compare:'全体指标总表'):screen==='queue'?'审核任务':'居民档案';
 let m=+$('mode').value,kw=$('find').value.trim().toLowerCase();
 let arr=(screen==='wide'?events:screen==='queue'?tasks:people).filter(r=>String(r.p).toLowerCase().includes(kw)&&(!m||(screen==='queue'?m===1?!r.x:!!r.x:m===3?r.visits.size>1:Boolean(r.n||r.todo?.length)===(m===1))));
 const size=10;
 page=Math.min(page,Math.max(0,Math.ceil(arr.length/size)-1));
 const headers=screen==='wide'?(tab==='compare'?compareHead():columns()):screen==='queue'?['居民','就诊 / 采集','审核内容','原因','操作']:['居民编号','性别 / 年龄','最近已知检查','就诊次数','采集记录','审核状态','操作'];
 const body=arr.slice(page*size,page*size+size).map(r=>{
 if(screen==='wide')return tab==='compare'?compareRow(r):wideRow(r);
 if(screen==='queue')return `<tr><td><b>${E(r.p||'编号缺失')}</b></td><td>${E(r.x?r.x.r.v:r.e.v+' / '+r.e.mid)}</td><td>${r.x?'测量归属':r.i.label}</td><td>${status(r.x?r.x.why:isDup(r.e)?'同号重复':labelOf(indValues(r.e,r.i).state),true)}</td><td>${r.x?`<button class="link" data-assign="${E(r.p)}">核对归属 →</button>`:openButton(r.e,r.i,'查看并审核')}</td></tr>`;
 const latest=r.list.slice().sort((a,b)=>(metaOf(b).date==='—'?'':String(metaOf(b).date)).localeCompare(metaOf(a).date==='—'?'':String(metaOf(a).date)))[0];
 const meta=latest?metaOf(latest):null;
 return `<tr data-person="${E(r.p)}"><td><b>${E(r.p)}</b></td><td>${meta?E(meta.sex+' / '+meta.age):'待核归属'}</td><td>${latest?E(dateText(latest)):'待核归属'}</td><td>${r.visits.size} 次</td><td>${r.list.length} 条</td><td>${r.n?status(r.n+' 项待审',true):status('无待审项')}</td><td><button class="link">查看居民详情 ${icon('next')}</button></td></tr>`
 }).join('');
 $('results').innerHTML=`<div class="scroll"><table><thead><tr>${headers.map(t=>'<th>'+t+'</th>').join('')}</tr></thead><tbody>${body}</tbody></table></div>${!arr.length?'<p>没有符合条件的记录，请调整筛选或搜索内容。</p>':''}<div class="pager">当前显示 ${arr.length} ${screen==='wide'?'条采集':screen==='queue'?'项任务':'份档案'}<button data-step="-1" ${!page?'disabled':''}>上一页</button>${page+1} / ${Math.ceil(arr.length/size)||1}<button data-step="1" ${arr.length<=(page+1)*size?'disabled':''}>下一页</button></div>`
}
$('find').oninput=$('mode').onchange=()=>{page=0;paint()};
function openButton(e,i,label){
 return `<button class="link ${needs(e,i)?'pending':''}" data-inspect="${E(e.id)}" data-ind="${i.id}">${label}</button>`
}
function valueLabel(e,i){
 const v=finalMerged(e,i);
 return v==null?(needs(e,i)?'待审核':e.rows.some(r=>indCols[r.side][i.id])?'未取值':'无对应列'):E(display(v))
}
function wideRow(e){return `<tr><td>${screen==='detail'?'<b>'+E(e.p)+'</b>':'<button class="link" data-person="'+E(e.p)+'">'+E(e.p)+'</button>'}</td><td>${E(e.v+' / '+e.mid)}</td><td>${E(dateText(e))}</td>${INDICATORS.map(i=>'<td>'+openButton(e,i,valueLabel(e,i))+'</td>').join('')}</tr>`}
function historyPage(){
 const r=people.find(r=>r.p===person);
 if(!r){$('view-detail').textContent='当前批次没有该居民的可用档案。';return}
 const latest=ls=>ls.map(e=>metaOf(e).date).filter(d=>d!=='—').sort().at(-1)||'';
 const intro=`<div class="patient"><i>${icon('people')}</i><h1>${E(person)}</h1>${status(r.n?r.n+' 项待审':'无待审项',!!r.n)}<span class="push">仅此居民　·　${r.visits.size} 次就诊　·　${r.list.length} 条采集</span></div>
 ${tabs(['visits','personal','trend','compare'])}
 ${pending.some(x=>x.r.p===person)?`<button data-assign="${E(person)}">前往待审核 · 核对该居民的归属 →</button>`:''}
 `;
 if(tab!=='visits'){$('view-detail').innerHTML=intro+personalView(r);return}
 $('view-detail').innerHTML=intro+`<h2>历史检查记录 <small>最近就诊在前 · 点击指标查看依据或修订</small></h2>`+
 [...r.visits].sort((a,b)=>latest(b[1]).localeCompare(latest(a[1]))).map(([v,ls])=>`<div class="panel visit"><h2>${E(v)}　<small>${ls.length} 条采集</small></h2>${ls.map(e=>`<div class="measure"><b>${E(dateText(e))}　·　采集 ${E(e.mid)}</b>　<small>${E(e.cond+' / '+e.dev)}　${e.rows.length} 条来源记录</small><div class="values">${INDICATORS.map(i=>openButton(e,i,'<span>'+i.label+'</span><strong>'+valueLabel(e,i)+'</strong> '+(finalMerged(e,i)!=null?i.unit:''))).join('')}</div></div>`).join('')}</div>`).join('')
}
function inspect(){
 const e=eventById(active),i=indOf(selInd);
 if(!e)return;
 const o=ovOf(e,i),v=indValues(e,i),items=candidates(e,i);
 $('inspect').innerHTML=`<button class="close" onclick="$('drawer').close()">关闭 ×</button><small>${E(e.p+' · '+e.v+' · '+e.mid)}</small><h1>${i.label} <small>${i.unit}</small></h1><p>${E(dateText(e)+'　'+e.cond+'　'+e.dev)}</p>
 <div class="decision">合并值　<b>${valueLabel(e,i)}</b><p>采用依据　${reasonText(e,i)}</p></div>
 <h2>来源对照</h2><p>点击数值修订，按回车暂存。补录或修订后仍需选择来源并确认。</p>
 <table><tbody>${['A','B'].map(side=>'<tr><th>'+(side==='A'?'手抄':'设备')+'</th>'+sideCell(e,side,i).replaceAll('>—</button>','>补录</button>')+'<td>'+e.rows.filter(r=>r.side===side).map(r=>sourceLink(r,i)).join('<br>')+'</td></tr>').join('')}</tbody></table>
 <p id="tip" role="status"></p>
 ${needs(e,i)?'<h2>选择要采用的读数</h2>'+items.filter(c=>numOf(c.value)!=null).map(c=>`<label class="choice"><input type="radio" name="choice" value="${E(c.id)}"> ${c.side==='A'?'手抄':'设备'} · ${c.short}　<b>${E(display(c.value))}</b></label>`).join('')+`<button class="primary" id="confirmValue" disabled>确认采用</button> ${v.state!=='choose'?'<button id="noteValue">已核实，保留空值</button>':''}<button onclick="$('drawer').close()">暂跳</button>`:''}`;
 $('inspect').insertAdjacentHTML('beforeend',trace(e,i));
 if($('confirmValue')){
 $('inspect').onchange=()=>{$('confirmValue').disabled=!document.querySelector('input[name=choice]:checked')};
 $('confirmValue').onclick=()=>decide('choose',document.querySelector('input[name=choice]:checked').value);
 if($('noteValue'))$('noteValue').onclick=()=>decide('note')
 }
 if(!$('drawer').open)$('drawer').showModal()
}
function decide(act,sourceId){
 const b=document.createElement('button');Object.assign(b.dataset,{act,e:active,sourceId});$('review').append(b);b.click();b.remove();$('drawer').close()
}
$('drawer').addEventListener('click',editSide);
$('drawer').onclose=()=>{active=null;$('inspect').replaceChildren()};
document.addEventListener('click',ev=>{
 const el=ev.target.closest('[data-go],[data-person],[data-step],[data-inspect],[data-back],[data-total],[data-assign]');
 if(!el)return;
 const d=el.dataset;
 if(d.go)travel(d.go);
 else if(d.person){travel('detail','visits',d.person)}
 else if(d.step){page+=+d.step;paint();$('listing').scrollIntoView({block:'nearest'})}
 else if(d.inspect){active=d.inspect;selInd=$('ind').value=d.ind;inspect()}
 else if('assign'in d){travel('review','visits',undefined,d.assign)}
});
const labels={visits:'历史检查记录',personal:'个人指标总表',trend:'单指标历史对照',compare:'单指标来源对照'};
let tab='visits',metric='hr',trail=[],cursor=-1,session=0;
const browser=window.history;
browser.scrollRestoration='manual';
function remember(){
 if(cursor<0)return;
 const section=document.querySelector('.view:not([hidden]) .scroll');
 trail[cursor]={screen,tab,person,metric,page,find:$('find').value,mode:$('mode').value,q,selInd,reviewFilter,mainFilter,y:scrollY,top:section?.scrollTop,left:section?.scrollLeft}
}
function restart(k){
 session++;trail=[];cursor=0;tab='visits';metric='hr';person='';
 browser.replaceState({session,cursor},'');go(k);remember()
}
function travel(k,t='visits',id,assign){
 remember();
 const preserve=k===screen;msg('');
 tab=t;if(id!==undefined)person=id;
 if(!preserve)metric='hr';
 trail.length=++cursor;browser.pushState({session,cursor},'');
 go(k,!preserve);
 if(assign!==undefined){reviewFilter='pending';q=$('q').value=assign;render()}
 remember()
}
function restore(n){
 const s=trail[n];if(!s)return;
 remember();cursor=n;msg('');
 $('sourceDialog').close();$('drawer').close();
 tab=s.tab;person=s.person;metric=s.metric;selInd=$('ind').value=s.selInd;
 go(s.screen);
 page=s.page;$('find').value=s.find;$('mode').value=s.mode;q=$('q').value=s.q;
 reviewFilter=s.reviewFilter;mainFilter=s.mainFilter;
 if(screen==='review')render();else paint();
 window.scrollTo(0,s.y);
 const section=document.querySelector('.view:not([hidden]) .scroll');
 if(section){section.scrollLeft=s.left||0;section.scrollTop=s.top||0}
}
window.onpopstate=ev=>{if(ev.state?.session===session)restore(ev.state.cursor);else if(model)restart('home')};
function titleFor(s){
 return s.screen==='detail'?s.person+' · '+labels[s.tab]:s.screen==='wide'&&s.tab==='compare'?labels.compare:pages[s.screen]
}
function pathUI(){
 const prev=trail[cursor-1];
 const backBtn=prev?`<button class="return" data-offset="-1">← 返回 ${E(titleFor(prev))}</button>`:'';
 let crumbs=[];
 const link=(name,k,t='visits')=>{
  const idx=trail.slice(0,cursor).findLastIndex(s=>s.screen===k&&s.tab===t&&(k!=='detail'||s.person===person));
  return `<button ${idx>=0?'data-offset="'+(idx-cursor)+'"':'data-go="'+k+'"'}>${E(name)}</button>`
 };
 if(screen==='detail')crumbs=[trail.slice(0,cursor).findLast(s=>s.screen!=='detail')?.screen==='home'?link('工作概览','home'):link('居民档案','people'),tab==='visits'?E(person):link(person,'detail'),labels[tab]];
 if(screen==='wide')crumbs=tab==='compare'?[link('全体指标总表','wide'),labels.compare]:['合并数据','全体指标总表'];
 if(screen==='review')crumbs=[link('待审核','queue'),'按指标审核'];
 $('path').innerHTML=crumbs.length||prev?`<div class="crumb">${crumbs.join(icon('next'))}${backBtn}</div>`:'';
 document.title=titleFor({screen,person,tab})+' · 社区检查';
}
function tabs(keys){
 return '<div class="tabs">'+keys.map(k=>`<button data-tab="${k}" aria-pressed="${tab===k}">${labels[k]||'全体指标总表'}</button>`).join('')+'</div>'
}
function picker(){
 return `<label>对照指标　<select id="metric">${INDICATORS.map(i=>`<option value="${i.id}" ${i.id===metric?'selected':''}>${i.label} ${i.unit}</option>`).join('')}</select></label>`
}
function columns(){
 return ['居民','就诊 / 采集','检查日期',...INDICATORS.map(i=>i.label+'<br><small>'+i.unit+'</small>')]
}
function compareHead(){
 return ['居民','就诊 / 采集','检查日期',...(tab==='compare'?['手抄登记表','设备记录表']:[]),'合并值','采用依据','操作']
}
function reasonText(e,i){
 const v=indValues(e,i),o=ovOf(e,i);
 return o?'人工采用'+(o.side==='A'?'手抄':'设备'):verified(e,i)?'已审核 · 未取值':isDup(e)?'同号重复，待确认':({choose:'待确认采用值',same:'两侧一致',preferred:'按规则采用设备',empty:'缺少读数',format:'格式待核',conflict:'两侧冲突',onlyA:'仅手抄有值',onlyB:'仅设备有值'})[v.state]
}
function compareRow(e){
 const i=indOf(metric),items=candidates(e,i);
 const values=side=>{
 const vals=items.filter(c=>c.side===side);
 return vals.length?vals.map(c=>c.value==null||c.value===''?'未填':E(display(c.value))).join(' / '):'无记录'
 };
 return `<tr><td><b>${E(e.p)}</b></td><td>${E(e.v+' / '+e.mid)}</td><td>${E(dateText(e))}</td>${tab==='compare'?'<td>'+values('A')+'</td><td>'+values('B')+'</td>':''}<td><b>${valueLabel(e,i)}</b></td><td>${reasonText(e,i)}</td><td>${openButton(e,i,needs(e,i)?'查看并审核':'查看来源')}</td></tr>`
}
function personalView(r){
 const records=[...r.list].sort((a,b)=>String(a.v).localeCompare(String(b.v),'zh',{numeric:true})||String(a.mid).localeCompare(String(b.mid),'zh',{numeric:true}));
 const head=tab==='personal'?columns():compareHead();
 return `<div class="panel local"><div class="tools"><h2>${labels[tab]}</h2>${tab==='personal'?'<small>点击读数查看来源与采用依据</small>':picker()}</div>
 <div class="scroll"><table><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${records.map(e=>tab==='personal'?wideRow(e):compareRow(e)).join('')}</tbody></table></div>
 <p>仅显示 ${E(person)} · ${records.length} 条采集 · 按就诊号和采集号排列${tab==='trend'?'，缺失日期不作推算':''}</p></div>`
}
function trace(e,i){
 const keys=new Set([ovKey(e,i),...['A','B'].map(s=>ovKey(e,i)+'|'+s),...e.rows.map(r=>r.id+'|'+i.id)]);
 const changes=log.filter(l=>keys.has(l.key));
 return `<h2>原始记录</h2>${e.rows.map(r=>{
 const n=indCols[r.side][i.id],ws=books[r.side==='A'?0:1].wb.getWorksheet(r.sheet);
 return '<div class="origin">'+sourceLink(r,i)+' '+E(r.file)+'<br><small>'+E(r.sheet)+' · 第 '+r.num+' 行 · '+(n?E(cell(ws.getCell(config[r.side==='A'?0:1].h,n)))+'　原值 '+E(display(cell(ws.getCell(r.num,n)))):'无对应列')+'</small></div>'
 }).join('')}<h2>该读数的操作记录</h2>${changes.map(l=>'<p>'+E(fmt(l.time)+'　'+l.type+'　'+l.from+' → '+l.to)+'</p>').join('')||'<p>本批尚无人工修改</p>'}`
}
$('msg').after(Object.assign(document.createElement('div'),{id:'path'}));
document.addEventListener('change',ev=>{if(ev.target.id==='metric'){metric=ev.target.value;paint()}});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-tab],[data-offset]');
 if(!b)return;
 if(b.dataset.offset)browser.go(+b.dataset.offset);
 else if(tab!==b.dataset.tab)travel(screen,b.dataset.tab)
});

const originalRender=render;
render=function(){
 if(!model)return;
 originalRender();collect();paint();if(active&&$('drawer').open)inspect()
};
afterEdit=function(){
 if(active&&$('drawer').open){remerge();$('tip').textContent='已暂存，请选择来源后确认。'}
 else{reviewFilter='all';remerge();msg('已暂存，请选择来源后确认。')}
};
const loadPair=pairLoad;
pairLoad=async function(files){
 if(log.length&&!confirm('切换批次将清除当前审核进度。已保存并继续？'))return;
 const last=books,previousSample=synthetic;
 synthetic=files.every((f,j)=>f.name===SAMPLES['标准'][j].name&&f.bytes.length===atob(SAMPLES['标准'][j].bytes).length);
 await loadPair(files);if(last===books)synthetic=previousSample;
 if(last!==books&&model&&!$('mergeBtn').disabled){
 msg('');restart(synthetic?'home':'incoming')
 }
};
$('mergeBtn').onclick=()=>{if(log.length){travel('home');return}if(apply()){msg('已按当前规则生成本批档案。');travel('home')}};
$('saveReview').onclick=()=>{saveProgress();msg('已请求下载进度文件。下次请载入相同原表，再恢复进度。')};
$('sample').textContent='载入合成样本';
$('review').addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;
 if(['ignore','ignoreRow'].includes(b.dataset.act)&&!confirm('将忽略这条记录涉及的所有指标，确认继续？'))ev.stopImmediatePropagation()
},true);
$('msg').textContent='正在载入合成样本…';
go('incoming');
$('sample').click();



