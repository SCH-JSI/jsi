const M=require('./model.js');
function play(seed,k,sc=0,days=35,verbose=false){
let s=M.make(sc,seed);let live=0,extended=0,blocked=0;
for(let i=0;i<days;i++){
let f=s.flags
let path={ignore:[],guard:['guard'],panels:['blanket','sample','trial','audit'],pilot:['listen','trial','guard','assess','pilot','adopt'],redesign:['sample','listen','map','pivot','coach','stop'],balanced:['listen','trial','guard','assess','pilot','adopt','sample','map','coach','pivot']}[k]
if(s.reviews>=5&&path.length&&k!=='panels'&&k!=='guard')M.order(s,'lend')
if(f.sample&&f.listen&&!f.map&&M.reason(s,'map').includes('Bring'))M.order(s,'meet')
for(let a of path)M.order(s,a)
if(verbose)console.log(s.day,s.mode,s.queue,s.reviews,s.tasks.map(t=>t.k+':'+t.left),M.reason(s,'pilot'),s.funds)
M.step(s)
live+=+(s.mode==='pilot');extended+=+(s.mode==='assisted');blocked+=+s.tasks.some(x=>x.wait)
}
return [s.queue,s.reviews,...s.found.map((n,i)=>n+s.missed[i]),s.trust,live,extended,blocked,+!!s.flags.pivot,s.cases]
}
console.log('policy / waiting / reviews / incorrect / access / information / trust / pilot days / assisted days / blocked days / redesign fraction / AI uses / runs reaching extended use')
for(let k of ['ignore','guard','panels','pilot','redesign','balanced']){
let a=Array.from({length:120},(_,i)=>play(i*7079+17,k,i%3));console.log(k,a[0].map((_,j)=>(a.reduce((n,row)=>n+row[j],0)/a.length).toFixed(1)).join(' '),'adopted',a.filter(row=>row[7]).length)
}

