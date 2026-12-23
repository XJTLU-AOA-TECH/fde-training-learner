import {createServer} from 'node:http';
let mode='ok',calls=0;
export const provider=createServer(async(req,res)=>{
  calls++;
  const chunks=[];
  for await(const p of req)chunks.push(p);
  const {sources,features,dimensions,previous,schema}=JSON.parse(Buffer.concat(chunks));
  if(schema!=='se-review-v1')throw Error('Missing schema');
  if(req.headers.authorization!=='Bearer test')throw Error('Missing key');
  if(sources.some(s=>s.pdf||s.bytes))throw Error('Unexpected raw upload');
  const citations=sources.map(s=>({source:s.n,page:s.pages.findIndex(p=>p.trim())+1,quote:s.pages.find(p=>p.trim()).slice(0,18)}));
  if(mode==='invalid')citations[0].quote='not present';
  if(mode==='conflict')return res.end(JSON.stringify({conflict:true,question:'Which brief applies?',citations}));
  const item=name=>({name,status:'Test',current:'Test',enhancement:'Test',evidence:'Test',citations});
  const report={level:previous?(mode==='confirm'?previous.level:'L4'):'L3',strength:'Test',mainImprovement:'Test',rationale:'Test',retain:'Test',
    evidenceBasis:'Test',direction:{headline:'Test',rationale:'Test',verification:'Test'},citations,
    features:features.map(item),dimensions:dimensions.map(item),priorities:[{area:'Test',action:'Test',evidence:'Test',citations}],
    change:{before:'Earlier design',reason:'Revised design',citations}};
  res.end(JSON.stringify(report));
});
export function setMode(value){mode=value}
export function callCount(){return calls}
