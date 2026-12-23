import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {once} from 'node:events';
const origin='http://127.0.0.1:18992';
const server=spawn(process.execPath,['server/local.mjs'],{env:{...process.env,PORT:18992,REVIEW_DATA:mkdtempSync(join(tmpdir(),'review-test-'))}});
try{
 await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Unable to start')})]);
 let cookie='';
 async function api(path,method='GET',body={},expected=200){
   const res=await fetch(origin+'/api/'+path,{method,headers:{origin,cookie,'Content-Type':'application/json'},body:method==='GET'?undefined:JSON.stringify(body)});
   assert.equal(res.status,expected,path);
   if(res.headers.get('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0];
   return res.json();
 }
 const user={name:'test_a',password:'temporary-only-456'};
 await api('register','POST',user);
 const data={code:'ARC301',title:'Demo',pages:['Page A','Page B'],filename:'test.pdf'};
 const {id}=await api('drafts','POST',data,201);
 const path='drafts/'+id;
 const old=cookie;
 await api('logout','POST');
 cookie=old;
 await api(path,'GET',{},401);
 await api('register','POST',{...user,name:'test_b'});
 assert.deepEqual(await api('drafts'),[]);
 assert.deepEqual(await api(path,'GET',{},404),{});
 await api(path,'DELETE',{},404);
 await api('logout','POST');
 await api('login','POST',user);
 assert.deepEqual(await api(path),data);
 await api(path,'DELETE');
 await api(path,'GET',{},404);
 console.log('PASS: sign-in, save, logout, owner isolation, reopen, deletion');
} finally {server.kill()}
