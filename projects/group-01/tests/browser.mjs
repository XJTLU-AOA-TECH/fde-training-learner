import {spawn,execFile} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,cpSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {promisify} from 'node:util';
import {provider} from './mock.mjs';
const dir=mkdtempSync(join(tmpdir(),'se-chrome-'));
for(const path of ['site','server','se-module-analysis-sdd','se-module-spec-analysis'])cpSync(path,join(dir,path),{recursive:true});
const edit=(path,fn)=>writeFileSync(join(dir,path),fn(readFileSync(join(dir,path),'utf8')));
edit('site/index.html',s=>s.replace('</body>','<script type="module" src="browser.js"></script></body>'));
edit('server/local.mjs',s=>s.replace("const mime={","const mime={'.pdf':'application/pdf',"));
cpSync('tests/browser.js',join(dir,'site/browser.js'));
const guide=readFileSync('se-module-spec-analysis/references/23Nov26_SE_Practical_Guide_Part1_V2.0.pdf');
writeFileSync(join(dir,'site/test.pdf'),guide);
provider.listen(0,'127.0.0.1');await once(provider,'listening');
const server=spawn(process.execPath,['server/local.mjs'],{cwd:dir,env:{...process.env,NODE_ENV:'test',PORT:18995,REVIEW_DATA:join(dir,'data'),SE_ANALYSIS_KEY:'test',SE_ANALYSIS_URL:'http://127.0.0.1:'+provider.address().port},stdio:['ignore','pipe','inherit']});
try{
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Startup failed')})]);
  const {stdout}=await promisify(execFile)(process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--user-data-dir='+join(dir,'profile'),'--virtual-time-budget=120000','--dump-dom','http://127.0.0.1:18995/'],{timeout:45000,maxBuffer:5000000});
  if(!stdout.includes('PASS BROWSER'))throw Error(stdout.split('<body>')[1]?.slice(-500));
  console.log('PASS BROWSER: login, extract, save, PDF pages, report, map, supplement, compare and reopen');
}finally{server.kill();provider.close()}
