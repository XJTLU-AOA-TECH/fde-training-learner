import {provider,setMode,callCount} from './mock.mjs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {tmpdir} from 'node:os';
import {mkdtempSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';

const dir=mkdtempSync(join(tmpdir(),'se-test-'));
const origin='http://127.0.0.1:18993';

provider.listen(0,'127.0.0.1');await once(provider,'listening');
let server,cookie='';
async function start(enable=true){
  const env={...process.env,NODE_ENV:'test',REVIEW_DATA:dir,PORT:18993,SE_ANALYSIS_URL:enable?'http://127.0.0.1:'+provider.address().port:'',SE_ANALYSIS_KEY:'test'};
  server=spawn(process.execPath,['server/local.mjs'],{env,stdio:['ignore','pipe','inherit']});
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})]);
}
async function stop(){server.kill();await once(server,'exit')}
async function api(path,body,status=200,method=body?'POST':'GET'){
  const res=await fetch(origin+'/api/'+path,{method,headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal(res.status,status,path);
  if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
  return res.headers.get('content-type')==='application/pdf'?Buffer.from(await res.arrayBuffer()):res.json();
}
try{
  await start(false);
  const user={name:'owner',password:'test-only-secret'};
  await api('register',user);
  const raw=readFileSync('se-module-spec-analysis/references/23Nov26_SE_Practical_Guide_Part1_V2.0.pdf');
  const doc={code:'TEST',title:'Storage test',filename:'same.pdf',pages:['Initial test source'],pdf:raw.toString('base64')};
  await api('reviews',{...doc,pdf:'bad'},400);
  const {id}=await api('reviews',doc,201);
  const path='reviews/'+id;
  assert.equal((await api(path)).enabled,false);
  await api(path+'/analyse',{base:0},503);
  await stop();await start();
  assert.deepEqual(await api(path+'/sources/1'),raw);
  await api(path+'/analyse',{base:0},201);
  const v1=await api(path);
  assert.equal(v1.report.level,'L3');
  const revised=Buffer.concat([raw,Buffer.from('\n')]);
  const extra={...doc,pdf:revised.toString('base64'),pages:['Second test source'],base:1,role:'Rubric',note:'Updated',confirmed:true};
  await api(path+'/analyse',{...extra,confirmed:false},400);
  setMode('conflict');
  assert.equal((await api(path+'/analyse',extra)).conflict,true);
  setMode('invalid');
  await api(path+'/analyse',extra,502);
  setMode('ok');
  const db=new DatabaseSync(join(dir,'reviews.sqlite'));
  db.exec("CREATE TRIGGER fail BEFORE INSERT ON revisions BEGIN SELECT RAISE(ABORT,'simulated'); END;");
  await api(path+'/analyse',extra,500);
  assert.deepEqual(await api(path),v1);
  await api(path+'/sources/2',undefined,404);
  db.exec('DROP TRIGGER fail');db.close();
  await api(path+'/analyse',extra,201);
  await api(path+'/analyse',extra,409);
  const count=callCount();
  await api('logout',{});
  const privatePaths=[path,path+'/versions/1',path+'/sources/1',path+'/sources/2'];
  for(const p of privatePaths)await api(p,undefined,401);
  await api('register',{...user,name:'another'});
  for(const p of privatePaths)assert.deepEqual(await api(p,undefined,404),{});
  await api('drafts/'+id,{},404,'DELETE');
  await api('logout',{});
  await stop();await start();
  await api('login',user);
  assert.equal((await api(path)).report.level,'L4');
  const earlier=await api(path+'/versions/1');
  assert.deepEqual(earlier.report,v1.report);
  assert.equal(earlier.sources.length,1);
  assert.deepEqual(await api(path+'/sources/2'),revised);
  assert.equal(callCount(),count);
  setMode('confirm');
  await api(path+'/analyse',{...extra,base:2,role:'Timetable'},201);
  const confirmation=await api(path);
  assert.equal(confirmation.report.level,'L4');
  assert.equal(confirmation.n,3);
  assert.equal(confirmation.report.change.citations.at(-1).source,3);
  assert.equal((await api(path+'/versions/2')).sources.length,2);
  await api('drafts/'+id,{},200,'DELETE');
  for(const p of privatePaths)await api(p,undefined,404);
  console.log('PASS: disabled adapter, PDF round trip, revision rollback, retry, conflict, invalid citation, stale base, session isolation, restart, deletion');
}finally{server?.kill();provider.close()}
