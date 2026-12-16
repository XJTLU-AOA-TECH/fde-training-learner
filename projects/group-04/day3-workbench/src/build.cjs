process.chdir(__dirname);
const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
let js=read('simple-app.js').replace("r.side+' · '+addr","(r.side==='A'?'手抄':'设备')+' · '+addr").replace("onlyA: '仅 A 侧', onlyB: '仅 B 侧'","onlyA: '仅手抄', onlyB: '仅设备'").replace("msg(act==='note'?'本指标已核实，已移出待审核。可在操作记录中查看或撤销。':'已记录，相关行已重新归类。')","msg([log.at(-1)?.p,log.at(-1)?.mid,log.at(-1)?.type,log.at(-1)?.to,'可在修改记录中查看或撤销。'].join('　'))").replace("$('msg').textContent = t || '';","$('msg').textContent = t || '';if($('tip'))$('tip').textContent=t;")
.replace("switchView('data');","switchView('data');")
.replace("if (o || (!bad","if (!e.rows.some(r=>indCols[r.side][ind.id]) && v.state!=='choose') continue; if (o || (!bad")
.replace("if (ok) msg(","if (ok) msg(");
let html=read('index-simple.html').replace('<link rel="stylesheet" href="simple.css">',()=>'<style>'+read('simple.css')+read('desk.css')+'</style>').replace('<script src="simple-app.js"></script>','<script src="simple-app.js"></script><script src="workbench.js"></script>').replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+(f==='simple-app.js'?js:read(f)).replace(/<\/script/gi,'<\\/script')+'\n</script>');
fs.writeFileSync('../index.html',html);
