/* 合成课堂数据的确定性合并规则；UI 与导出共用这一份计算结果。 */
(function(root){
'use strict';
const key=(...parts)=>JSON.stringify(parts);
const missing=v=>v==null||['','—','未填','不详'].includes(String(v).trim());
const numeric=v=>!missing(v)&&Number.isFinite(Number(v))?Number(v):null;
function merge(rows,decisions={},mapped=true){
 const groups=new Map(),loose=[],excluded=[],duplicates=new Map();
 function group(r){const id=key(r.p,r.v,r.cond);if(!groups.has(id)) groups.set(id,{id,p:r.p,v:r.v,cond:r.cond,events:new Map(),pending:[],excluded:[]});return groups.get(id)}
 const incomplete=new Set(rows.filter(r=>!r.cond && r.p && r.v && r.dev && (r.ref||r.mid)).map(r=>key(r.p,r.v,r.dev,r.ref||r.mid)));
 for(const raw of rows){
  const r={...raw},d=decisions['r:'+r.id];r.decision=d;
  if(duplicates.has(r.id))continue;
  duplicates.set(r.id,true);
  if(!r.p||!r.v||!r.cond){loose.push({r,why:'居民、就诊或测量条件缺失，先核对原表'});continue}
  if(incomplete.has(key(r.p,r.v,r.dev,r.ref||r.mid))){loose.push({r,why:'同一采集凭据另有记录缺少测量条件，双方待核'});continue}
  const g=group(r);
  if(r.kind==='设备均值'){g.excluded.push({r,why:'设备汇总读数，排除二次平均'});continue}
  let m=r.ref||r.mid,domain=r.dev;
  if(d?.action==='hold')m='';
  if(d?.action==='copy'||d?.action==='independent'){m=d.mid;domain=d.dev}
  if(!m||!domain||(r.ref&&r.mid&&r.ref!==r.mid&&!d)){g.pending.push({r,why:'测量归属待核：缺少或冲突的采集凭据'});continue}
  const eid=key(r.p,r.v,r.cond,domain,m);
  if(!g.events.has(eid))g.events.set(eid,{id:eid,mid:m,dev:domain,gid:g.id,p:r.p,v:r.v,cond:r.cond,rows:[]});
  g.events.get(eid).rows.push(r);
 }
 for(const g of groups.values()){
  let sum=0,n=0;g.reasons=[];g.included=[];
  if(g.pending.length)g.reasons.push('测量归属待核');
  if(loose.some(x=>(!x.r.p||x.r.p===g.p)&&(!x.r.v||x.r.v===g.v)&&(!x.r.cond||x.r.cond===g.cond)))g.reasons.push('可能属于本组的上报缺少归属信息');
  for(const e of g.events.values()){
   const rr=e.rows, d=decisions['e:'+e.id], values=rr.filter(r=>!missing(r.val));
   const rawSameSide=['A','B'].some(side=>rr.filter(r=>r.side===side).length>1);
   e.value=null;e.used=[];e.cover=rr.some(r=>r.side==='A')?(rr.some(r=>r.side==='B')?'两表都有':'仅 A'):'仅 B';
   if(rawSameSide){e.state='编号重复，归属待核'}
   else if(!mapped){e.state='字段口径待确认'}
   else if(values.some(r=>numeric(r.val)==null)){e.state='数值格式待核'}
   else if(!values.length){e.state='未填'}
   else if(new Set(values.map(r=>numeric(r.val))).size===1){
    e.value=numeric(values[0].val);e.used=values.map(r=>r.id);e.state=values.length>1?'两侧或副本一致':'单侧有值'
   }else{
    const chosen=values.find(r=>r.id===d?.source);
    if(chosen&&d.signature===JSON.stringify(rr.map(r=>r.id))){e.value=numeric(chosen.val);e.used=[chosen.id];e.state='人工已选值';e.decision=d}
    else e.state='数值冲突待核';
   }
   if(e.value!==null){sum+=e.value;n++;g.included.push(e)}
   else if(e.state!=='未填')g.reasons.push(e.state)
  }
  g.n=n;g.sum=sum;g.reasons=[...new Set(g.reasons)];if(!g.reasons.length&&n<2)g.reasons.push('有效独立测量不足两次');
  g.mean=g.reasons.length?null:sum/n;
 }
 return {groups:[...groups.values()],loose};
}
root.MergeCore={merge,key,missing};
})(globalThis);
