import {DatabaseSync,backup} from 'node:sqlite';
import {mkdirSync,existsSync,rmSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {homedir} from 'node:os';
process.umask(0o077);
const [action,path]=process.argv.slice(2);
if(!['backup','restore'].includes(action)||!path)throw Error('Use backup or restore followed by a snapshot file path.');
const live=resolve(process.env.REVIEW_DATA||resolve(homedir(),'.se-review-local'),'reviews.sqlite');
const [src,dest]=action==='backup'?[live,resolve(path)]:[resolve(path),live];
if(!existsSync(src)||existsSync(dest))throw Error('Source missing or destination already exists. Use an empty destination.');
mkdirSync(dirname(dest),{recursive:true,mode:0o700});
const input=new DatabaseSync(src,{readOnly:true});
try{
  await backup(input,dest);
  const copy=new DatabaseSync(dest);
  try{
    copy.exec('DELETE FROM sessions; VACUUM;');
    if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||copy.prepare('PRAGMA foreign_key_check').all().length)throw Error('Invalid snapshot');
  }finally{copy.close()}
  console.log(action+' verified: '+dest);
}catch(err){rmSync(dest,{force:true});throw err}
finally{input.close()}
