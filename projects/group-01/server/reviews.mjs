import {randomUUID} from 'node:crypto';
import {analyse,enabled} from './analysis.mjs';
export function initialize(db){
  db.exec(`PRAGMA foreign_keys=ON;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS sources(
      review TEXT REFERENCES drafts(id) ON DELETE CASCADE, n INTEGER,
      filename TEXT, role TEXT, note TEXT, pages TEXT, pdf BLOB, PRIMARY KEY(review,n));
    CREATE TABLE IF NOT EXISTS revisions(
      review TEXT REFERENCES drafts(id) ON DELETE CASCADE, n INTEGER,
      created INTEGER, report TEXT, PRIMARY KEY(review,n));`);
}
function transaction(db,fn){
  db.exec('BEGIN IMMEDIATE');
  try{fn();db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error}
}
const text=(x,max=255)=>typeof x==='string' && x.trim() && x.length<=max;
function source(body,n){
  const {filename,pages,pdf}=body;
  if(!text(filename)||!filename.toLowerCase().endsWith('.pdf')||typeof pdf!=='string'||
    !Array.isArray(pages)||pages.length>1000||!pages.every(p=>typeof p==='string')||
    !pages.some(p=>p.trim())||JSON.stringify(pages).length>2000000)return;
  const bytes=Buffer.from(pdf,'base64');
  if(bytes.length>12*1024*1024||bytes.subarray(0,5).toString()!=='%PDF-'||!bytes.subarray(-2048).includes('%%EOF'))return;
  if(n>1&&(!text(body.role,60)||typeof body.note!=='string'||body.note.length>500||body.confirmed!==true))return;
  return {n,filename,pages,bytes,role:n===1?'Specification':body.role,note:n===1?'':body.note};
}
function insert(db,id,s){
  db.prepare('INSERT INTO sources VALUES(?,?,?,?,?,?,?)').run(id,s.n,s.filename,s.role,s.note,JSON.stringify(s.pages),s.bytes);
}
const running=new Set();
export async function reviews({db,owner,method,path,body,send,res,stillSignedIn}){
  if(path==='/api/reviews'&&method==='POST'){
    const s=source(body,1);
    if(!s||!text(body.code,40)||!text(body.title,180))return send(400,{error:'Use a readable PDF up to 12 MiB and enter the module details.'});
    const id=randomUUID();
    transaction(db,()=>{
      db.prepare('INSERT INTO drafts VALUES(?,?,?,?,?,?,?)').run(id,owner,body.code,body.title,s.filename,'[]',Date.now());
      insert(db,id,s);
    });
    return send(201,{id});
  }
  const match=path.match(/^\/api\/reviews\/([a-f0-9-]{36})(?:\/(sources|versions|analyse)(?:\/([1-9]\d{0,4}))?)?$/);
  if(!match)return send(404);
  const [,id,action,index]=match;
  const module=db.prepare('SELECT code,title FROM drafts WHERE id=? AND owner=?').get(id,owner);
  if(!module)return send(404);
  const history=db.prepare('SELECT n,created,json_extract(report,\'$.level\') AS level FROM revisions WHERE review=? ORDER BY n DESC').all(id);
  const latest=history[0]?.n||0;
  if(method==='GET'&&action==='sources'&&index){
    const file=db.prepare('SELECT pdf FROM sources WHERE review=? AND n=?').get(id,Number(index));
    if(!file)return send(404);
    res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="source-'+index+'.pdf"'});
    return res.end(file.pdf);
  }
  const docs=db.prepare('SELECT n,filename,role,note FROM sources WHERE review=? ORDER BY n').all(id);
  if(!docs.length)return send(404);
  const report=n=>JSON.parse(db.prepare('SELECT report FROM revisions WHERE review=? AND n=?').get(id,n)?.report||'null');
  if(method==='GET'&&(!action||action==='versions')){
    const n=index?Number(index):latest;
    if(n>latest)return send(404);
    return send(200,{...module,history,n,enabled,report:report(n),sources:docs.slice(0,n||1)});
  }
  if(method!=='POST'||action!=='analyse'||index)return send(404);
  if(!enabled)return send(503,{error:'The university analysis service is not connected.'});
  if(running.has(id)||body.base!==latest)return send(409,{error:'Review in progress or updated. Reopen the latest version.'});
  const supplement=latest?source(body,latest+1):null;
  if(latest&&!supplement)return send(400,{error:'Check the supplement and confirm the module.'});
  const sources=db.prepare('SELECT n,filename,role,note,pages FROM sources WHERE review=? ORDER BY n').all(id).map(s=>({...s,pages:JSON.parse(s.pages)}));
  if(supplement){const {bytes,...s}=supplement;sources.push(s)}
  if(sources.length>20||JSON.stringify(sources).length>6000000)return send(413,{error:'Source set exceeds the configured review limit.'});
  running.add(id);
  try{
    let result;
    try{result=await analyse(module,sources,report(latest))}
    catch{return send(502,{error:'Analysis failed or the citations could not be verified. Retry with the previous report intact.'})}
    if(!stillSignedIn()||!db.prepare('SELECT 1 FROM drafts WHERE id=? AND owner=?').get(id,owner))return send(404);
    if(result.conflict)return send(200,result);
    const now=Date.now();
    transaction(db,()=>{
      if(supplement)insert(db,id,supplement);
      db.prepare('INSERT INTO revisions VALUES(?,?,?,?)').run(id,latest+1,now,JSON.stringify(result));
      db.prepare('UPDATE drafts SET updated=? WHERE id=?').run(now,id);
    });
    send(201,{n:latest+1});
  }finally{running.delete(id)}
}
