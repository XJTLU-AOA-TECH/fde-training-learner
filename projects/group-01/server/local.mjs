import {initialize,reviews} from './reviews.mjs';
import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes, randomUUID, scryptSync, timingSafeEqual} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {extname,join} from 'node:path';

const port = Number(process.env.PORT || 18766);
const production=process.env.NODE_ENV==='production';
const origin=production?process.env.PUBLIC_ORIGIN:'http://127.0.0.1:'+port;
const host=new URL(origin).host;
const shared=process.env.GATEWAY_SECRET;
if(production && (!origin.startsWith('https://')||new URL(origin).origin!==origin||!shared||shared.length<32||!process.env.REVIEW_DATA))throw Error('Missing HTTPS origin, data path or gateway secret');
const dir = process.env.REVIEW_DATA || join(homedir(),'.se-review-local');
process.umask(0o077);
mkdirSync(dir,{recursive:true,mode:0o700});
const db = new DatabaseSync(join(dir,'reviews.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,salt TEXT,hash BLOB);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,owner TEXT,expires INTEGER);
CREATE TABLE IF NOT EXISTS drafts(id TEXT PRIMARY KEY,owner TEXT,code TEXT,title TEXT,filename TEXT,pages TEXT,updated INTEGER);
CREATE INDEX IF NOT EXISTS by_owner ON drafts(owner,updated);`);
initialize(db);
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.bcmap':'application/octet-stream'};
const attempts=new Map();
createServer(async(req,res)=>{
  function send(status,data={}) {
    res.writeHead(status,{'Content-Type':'application/json'});
    res.end(JSON.stringify(data));
  }
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob:; worker-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'");
  if(req.url==='/healthz')return send(200,{ok:true});
  if(req.headers.host!==host) return send(403);
  const subject=req.headers['x-se-user'];
  if(production && (req.headers['x-se-gateway']!==shared||typeof subject!=='string'||!/^[-A-Za-z0-9_@.:]{1,120}$/.test(subject)))return send(403);
  const path=req.url.split('?')[0];
  const method=req.method;
  try {
    if(!path.startsWith('/api/')){
      const file=path==='/'?'/index.html':path;
      if(method!=='GET'||!/^\/[a-zA-Z0-9_./-]+$/.test(file)||file.includes('..')||!mime[extname(file)]) return send(404);
      const data=await readFile(new URL('../site'+file,import.meta.url)).catch(()=>null);
      if(!data) return send(404);
      res.writeHead(200,{'Content-Type':mime[extname(file)]});
      return res.end(data);
    }
    let body={};
    if(method!=='GET'){
      if(req.headers.origin!==origin || req.headers['content-type']!=='application/json')return send(403);
      let size=0,parts=[];
      for await(const p of req){if((size+=p.length)>24000000)return send(413,{error:'Request exceeds 24 MB.'});parts.push(p)}
      try{body=JSON.parse(Buffer.concat(parts).toString())}catch{return send(400)}
      if(!body||typeof body!=='object')return send(400);
    }
    const token=req.headers.cookie?.match(/(?:^|; *)se_local=([a-f0-9]{64})/)?.[1] || '';
    const now=Date.now();
    db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
    const sessionOwner=()=>production?'sso:'+subject:db.prepare('SELECT owner FROM sessions WHERE token=? AND expires>?').get(token,Date.now())?.owner;
    const owner=sessionOwner();
    if(path==='/api/session'&&method==='GET')return send(200,{user:production?subject:owner||null,sso:production});
    if(production&&['/api/register','/api/login','/api/logout'].includes(path))return send(403);
    if(method==='POST' && ['/api/register','/api/login'].includes(path)){
      const {name,password}=body;
      if(typeof name!=='string'||!/^[a-zA-Z0-9_-]{3,32}$/.test(name)||typeof password!=='string'||password.length<12||password.length>128)return send(400,{error:'Use a valid username and a 12–128 character password.'});
      const minute=Math.floor(now/60000);
      attempts.delete(minute-1);
      attempts.set(minute,(attempts.get(minute)||0)+1);
      if(attempts.get(minute)>20)return send(429,{error:'Please retry in a minute.'});
      const record=db.prepare('SELECT * FROM users WHERE name=?').get(name);
      const salt=record?.salt || randomBytes(16).toString('hex');
      const hash=scryptSync(password,salt,64,{N:32768,maxmem:64*1024*1024});
      if(path==='/api/register'){
        if(record)return send(409,{error:'Choose a different local username.'});
        db.prepare('INSERT INTO users VALUES(?,?,?)').run(name,salt,hash);
      }else if(!record||!timingSafeEqual(hash,record.hash))return send(401,{error:'Check your local username and password.'});
      db.prepare('DELETE FROM sessions WHERE token=?').run(token);
      const key=randomBytes(32).toString('hex');
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(key,name,now+28800000);
      res.setHeader('Set-Cookie','se_local='+key+'; Path=/api; HttpOnly; SameSite=Strict; Max-Age=28800');
      return send(200,{user:name});
    }
    if(path==='/api/logout'&&method==='POST'){
      db.prepare('DELETE FROM sessions WHERE token=?').run(token);
      res.setHeader('Set-Cookie','se_local=; Path=/api; HttpOnly; SameSite=Strict; Max-Age=0');
      return send(200);
    }
    if(!owner)return send(401,{error:'Sign in again.'});
    if(path.startsWith('/api/reviews'))return await reviews({db,owner,method,path,body,send,res,stillSignedIn:()=>sessionOwner()===owner});
    if(path==='/api/drafts'){
      if(method==='GET')return send(200,db.prepare('SELECT id,code,title,updated,EXISTS(SELECT 1 FROM sources WHERE review=drafts.id) AS original,(SELECT COUNT(*) FROM revisions WHERE review=drafts.id) AS versions FROM drafts WHERE owner=? ORDER BY updated DESC').all(owner));
      if(method==='POST'){
        const {code,title,filename,pages}=body;
        if(![code,title,filename].every(t=>typeof t==='string'&&t.trim()&&t.length<=255)||!Array.isArray(pages)||pages.length>2000||!pages.every(p=>typeof p==='string')||!pages.some(p=>p.trim()))return send(400,{error:'Check the module details and readable pages.'});
        const id=randomUUID();
        db.prepare('INSERT INTO drafts VALUES(?,?,?,?,?,?,?)').run(id,owner,code,title,filename,JSON.stringify(pages),now);
        return send(201,{id});
      }
    }
    if(/^\/api\/drafts\/[a-f0-9-]{36}$/.test(path)){
      const id=path.split('/').pop();
      if(method==='DELETE')return send(db.prepare('DELETE FROM drafts WHERE id=? AND owner=?').run(id,owner).changes?200:404);
      if(method==='GET'){
        const row=db.prepare('SELECT code,title,filename,pages FROM drafts WHERE id=? AND owner=? AND NOT EXISTS(SELECT 1 FROM sources WHERE review=drafts.id)').get(id,owner);
        return row?send(200,{...row,pages:JSON.parse(row.pages)}):send(404);
      }
    }
    send(404);
  }catch{send(500,{error:'Local service unavailable. Retry.'})}
}).listen(port,production?'0.0.0.0':'127.0.0.1',()=>console.log('Workspace '+origin));
