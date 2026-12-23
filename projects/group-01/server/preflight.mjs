import {existsSync,readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const prod=process.argv.includes('--production');
const checks=[];
function check(name,ok){checks.push(!!ok);console.log(ok?'OK':'MISSING',name)}
check('Node 24+',Number(process.versions.node.split('.')[0])>=24);
for(const path of ['site/vendor/build/pdf.min.mjs','site/vendor/build/pdf.worker.min.mjs','server/contract.json','site/index.html','se-module-analysis-sdd/analysis-protocol.md','se-module-spec-analysis/SKILL.md','se-module-spec-analysis/references/se-framework.md','Dockerfile.workspace','compose.yaml'])check(path,existsSync(path));
check('Contract',JSON.parse(readFileSync('server/contract.json')).schema==='se-review-v1');
if(prod){
  const {PUBLIC_ORIGIN,GATEWAY_SECRET,SE_ANALYSIS_URL,SE_ANALYSIS_KEY}=process.env;
  check('HTTPS public origin',!!PUBLIC_ORIGIN&&URL.canParse(PUBLIC_ORIGIN)&&new URL(PUBLIC_ORIGIN).origin===PUBLIC_ORIGIN&&PUBLIC_ORIGIN.startsWith('https://'));
  check('Gateway secret',GATEWAY_SECRET?.length>=32);
  check('Analysis gateway credentials',SE_ANALYSIS_URL?.startsWith('https://')&&SE_ANALYSIS_KEY);
  check('Compose configuration',spawnSync('docker',['compose','config','--quiet']).status===0);
}
if(checks.includes(false))process.exitCode=1;
