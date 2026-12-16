process.chdir(__dirname);
const {chromium}=require('playwright'),assert=require('assert');
(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true});
try{
const p=await b.newPage({viewport:{width:1360,height:820}});p.setDefaultTimeout(4000);let errors=[];
p.on('pageerror',e=>{errors.push(e);console.log(e.stack)});
await p.goto(require('url').pathToFileURL(require('path').resolve('../index.html')).href);
const click=s=>p.locator(s).first().click(),text=s=>p.locator(s).innerText(),shot=name=>p.screenshot({path:'../'+name+'.png'}),tab=async t=>click('[data-tab='+t+']'),back=async()=>{await click('.return');await p.waitForTimeout(250)};
await click('#side [data-go=people]');await p.fill('#find','S018');await p.selectOption('#mode','3');await click('[data-person=S018]');await tab('personal');await tab('compare');
assert.equal(await text('.side-item.active'),'居民档案');console.log(await text('#path'),await text('.local'));
await shot('compare');await click('[data-ind=hr]');await shot('source');await click('#drawer [data-source]');await click('#sourceDialog button');await click('.close');await back();assert.equal(await text('[aria-pressed=true]'),'个人指标总表');
await p.goBack();await p.waitForTimeout(200);assert.equal(await text('[aria-pressed=true]'),'历史检查记录');await p.goForward();await p.waitForTimeout(200);await shot('personal');
await click('#path button:first-child');await p.waitForTimeout(300);assert.equal(await p.inputValue('#find'),'S018');assert.equal(await p.inputValue('#mode'),'3');
await p.fill('#find','S');await p.selectOption('#mode','0');await click('[data-step="1"]');const id=await text('[data-person]:first-child b');await click('[data-person]');await back();assert.equal(await text('[data-person]:first-child b'),id);
await click('#side [data-go=wide]');await p.fill('#find','S010');await tab('compare');await p.locator('tr').filter({hasText:'009'}).locator('[data-inspect]').click();
await click('#drawer [data-extra]');await p.fill('.celledit','78');await p.press('.celledit','Enter');await p.getByText(/手抄 · 人工补录/).click();await click('#confirmValue');console.log(await text('#msg'));await back();assert.equal(await p.inputValue('#find'),'S010');assert((await text('#results')).includes('78'));assert(!errors.length);console.log('PASS')
}finally{await b.close()}
})()
