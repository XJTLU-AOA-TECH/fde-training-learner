import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {request} from 'node:http';
import assert from 'node:assert/strict';
const dir=mkdtempSync(join(tmpdir(),'se-prod-'));
const env={...process.env,PORT:18994,NODE_ENV:'production',REVIEW_DATA:dir,PUBLIC_ORIGIN:'https://workspace.invalid',GATEWAY_SECRET:'a'.repeat(40),SE_ANALYSIS_KEY:'',SE_ANALYSIS_URL:''};
const server=spawn(process.execPath,['server/local.mjs'],{env,stdio:['ignore','pipe','inherit']});
function call(path,headers={},body){
  return new Promise((resolve,reject)=>{
    const req=request({hostname:'127.0.0.1',port:18994,path:'/api/'+path,method:body?'POST':'GET',
      headers:{Host:'workspace.invalid',Origin:env.PUBLIC_ORIGIN,'Content-Type':'application/json',...headers}},res=>{
      let text='';res.on('data',d=>text+=d);res.on('end',()=>resolve([res.statusCode,JSON.parse(text)]));
    });req.on('error',reject);req.end(JSON.stringify(body));
  });
}
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})]);
  const headers={'X-SE-Gateway':env.GATEWAY_SECRET,'X-SE-User':'teacher'};
  assert.equal((await call('session',{'X-SE-User':'teacher'}))[0],403);
  assert.deepEqual(await call('session',headers),[200,{user:'teacher',sso:true}]);
  assert.equal((await call('register',headers,{}))[0],403);
  assert.equal((await call('drafts',{...headers,Origin:'https://other.invalid'},{}))[0],403);
  const [status,{id}]=await call('drafts',headers,{code:'test',title:'test',filename:'1.pdf',pages:['text']});
  assert.equal(status,201);
  assert.equal((await call('drafts/'+id,{...headers,'X-SE-User':'other'}))[0],404);
  const file=join(dir,'snapshot.sqlite');
  execFileSync(process.execPath,['server/backup.mjs','backup',file],{env});
  execFileSync(process.execPath,['server/backup.mjs','restore',file],{env:{...env,REVIEW_DATA:join(dir,'restored')}});
  const {DatabaseSync}=await import('node:sqlite');
  const copy=new DatabaseSync(join(dir,'restored','reviews.sqlite'));
  assert.equal(copy.prepare('SELECT id FROM drafts').get().id,id);copy.close();
  console.log('PASS: gateway identity, local registration disabled, origin, ownership, snapshot restore');
}finally{server.kill()}
