'use strict';
const Sim=(()=>{
const {staff,actions,scenarios}=typeof module==='undefined'?window.World:require('./world.js');
const pair=(i,j)=>[i,j].sort().join('-');
const bond=(s,i,j)=>s.links[pair(i,j)]||0;
const clamp=(n,top=100)=>Math.max(0,Math.min(top,n));
const plan=s=>scenarios[s.scenario];
function random(s){s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;return s.rng/4294967296}
function note(s,title,text,room=1,kind='Report'){
 s.log.unshift({day:s.day,title,text,room,kind});s.log.length=Math.min(180,s.log.length);
}
function know(s,i,k){if(!s.people[i].knows.includes(k))s.people[i].knows.push(k)}
function share(s,i,j){
 let key=pair(i,j);s.links[key]=clamp(bond(s,i,j)+1,6);
 for(const k of [...s.people[i].knows,...s.people[j].knows]){know(s,i,k);know(s,j,k)}
}
function make(scenario=0,seed=17,challenge=false){
 let sc=scenarios[scenario],s={version:1,scenario,seed,rng:seed,challenge,day:1,attention:2,queue:sc.start,reviews:2,funds:10,
  trust:69,done:0,mode:'proposal',depend:0,pilot:0,update:0,passed:false,flags:{},links:{},tasks:[],log:[],history:[],
  people:staff.map(a=>({room:a[2],knows:[a[7]],busy:'At work'})),
  found:[0,0,0],missed:[0,0,0],near:[0,0,0],record:[null,null,null],exposure:[0,0,0],repair:0,
  cases:0,loan:0,debate:false,lane:'single',exceptions:0,observation:0};
 s.variant=(s.seed+Math.floor(random(s)*3))%3;s.queue+=Math.floor(random(s)*8);
 share(s,3,8);share(s,2,7);share(s,0,6);share(s,s.variant,4);
 note(s,sc.title,sc.brief,1,'Brief');return s
}
const active=s=>['pilot','assisted'].includes(s.mode);
const capacity=s=>5+(s.loan>0?2:0)+(s.flags.coach?1:0);
const needs={
 map:['listen','sample'],coach:['map'],assess:['trial','listen'],pilot:['assess','trial'],adopt:['assess','trial'],pivot:['listen','sample','map'],pact:['pivot']
};
const cost=k=>['trial','pilot','adopt','pivot','coach','audit','listen'].includes(k)?2:['meet','remove','target','stop','normal'].includes(k)?0:1;
const owners={forum:5,desk:3,reset:1,rotate:8,sample:3,listen:5,assess:0,guard:8,remove:8,trial:2,map:4,pivot:7,pact:5,coach:6,audit:6,pilot:2,adopt:1};
function visible(s,k){
 const f=s.flags;
 if(['listen','sample','map','assess','trial','coach','pivot','pact','guard','blanket','focus'].includes(k)&&f[k])return false;
 if(k==='reset')return s.lane!=='single';
 if(['forum','desk'].includes(k))return s.debate&&s.lane==='single';
 if(k==='rotate')return !f.rotate;
 if(k==='reopen')return s.mode==='retired';
 if(['assess','trial','pilot','stop'].includes(k)&&s.mode==='retired')return false;
 if(k==='adopt')return !['assisted','retired'].includes(s.mode);
 if(k==='pilot')return !active(s)&&!s.passed;
 if(k==='lend')return !s.loan;
 if(k==='remove')return !!f.guard;
 if(k==='normal')return !!f.focus;
 if(k==='target')return !!f.blanket;
 return true
}
function reason(s,k,who=[3,5]){
 if(!Object.hasOwn(actions,k)||!visible(s,k))return 'Unavailable';
 if(s.tasks.some(t=>t.k===k))return 'Already in progress';
 if(k==='meet'&&(who.length!==2||who[0]===who[1]||!who.every(i=>Number.isInteger(i)&&staff[i])))return 'Choose two different people';
 const missing=(needs[k]||[]).filter(x=>!s.flags[x]);
 if(missing.length)return 'First · '+missing.map(x=>actions[x][0]).join(' + ');
 if(k==='rotate'&&bond(s,0,3)<2)return 'Mina and Lou need two direct contacts';
 if(['desk','forum'].includes(k)&&s.tasks.some(t=>['desk','forum'].includes(t.k)))return 'Another service change is underway';
 if(k==='map'&&!s.people.some(p=>p.knows.includes('barrier')&&p.knows.includes('trace')))return 'Bring the intake officer and liaison together to connect their findings';
 if(k==='pact'&&bond(s,3,5)<2)return 'Needs two direct contacts between Lou and Bea';
 if(k==='adopt'&&!s.passed)return 'Complete a four-day pilot';
 if(['pilot','adopt'].includes(k)){
  if(s.repair)return 'Resolve outstanding harm first';
  if(!s.flags.guard&&!s.flags.pivot)return 'Delegate requests a second reader or redesigned intake';
  if(s.reviews>8)return 'Delegate needs a shorter review queue (8 or fewer)';
 }
 if(k==='remove'&&active(s)&&!s.flags.pivot)return 'Delegate requires a safeguard during live use';
 if(['adopt','pilot','assess','trial'].includes(k)&&s.tasks.some(t=>t.k==='stop'))return 'The proposal is being retired';
 if(k==='remove'&&!s.flags.pivot&&s.tasks.some(t=>['pilot','adopt'].includes(t.k)))return 'The pending live use needs this safeguard';
 if(['adopt','pilot'].includes(k)&&!s.flags.pivot&&s.tasks.some(t=>t.k==='remove'))return 'Second reading is being retired';
 if(k==='stop'&&s.tasks.some(t=>['adopt','pilot','assess','trial'].includes(t.k)))return 'Withdraw the pending AI work first';
 if(!s.attention)return 'No time left today';
 if(cost(k)>s.funds)return 'Wait for the next allocation';
 return ''
}
function order(s,k,who=[3,5]){
 if(reason(s,k,who))return false;
 const [name,room,days]=actions[k];s.attention--;s.funds-=cost(k);
 const team=k==='meet'?who:[owners[k]??1];
 s.tasks.push({k,room,left:days,team,booked:s.day});
 note(s,name,k==='meet'?team.map(i=>staff[i][0]).join(' + '):actions[k][3],room,'Decision');
 return true
}
function prioritise(s,i){
 if(i<=0||i>=s.tasks.length||!Number.isInteger(i))return false;
 const [task]=s.tasks.splice(i,1);
 s.tasks.unshift(task);
 note(s,'Work reordered',actions[task.k][0]+' gets first call on available project time. Corrections and routine controls still apply.',task.room,'Decision');
 return true
}
function cancel(s,i){
 const t=s.tasks.splice(i,1)[0];if(t)note(s,'Work withdrawn',actions[t.k][0]+'. Committed funds stay spent.',t.room,'Decision')
}
function register(s){s.record=s.exposure.map((x,i)=>x+(s.missed[i]?1:0));s.observation=s.day}
function finish(s,t){
 const {k,team}=t,f=s.flags,sc=plan(s);let msg='',title=actions[k][0];
 if(['listen','sample','map','assess','trial','coach','pivot','pact','guard','blanket','focus'].includes(k))f[k]=true;
 switch(k){
 case 'rotate':f.rotate=true;share(s,0,8);msg='Sal brings a new referral check back to operations. Information exposure falls.';break;
 case 'desk':s.lane='fast';msg='Simple files go first. Specialists take one complex file every second day.';break;
 case 'forum':s.lane='forum';s.queue+=5;s.trust=clamp(s.trust+3);msg='Five people return to the service. Community delegates can now intercept exclusions.';break;
 case 'reset':s.lane='single';s.queue+=s.exceptions;s.exceptions=0;msg='All remaining cases now share one queue.';break;
 case 'meet':{
  const [i,j]=team;share(s,i,j);
  msg=staff[i][0]+' and '+staff[j][0]+' compared notes. '+(s.people[i].knows.includes('trace')&&s.people[i].knows.includes('barrier')?'They can now put the access problem and the case history on one map.':staff[j][6]);
  break}
 case 'listen':know(s,5,'barrier');msg=sc.friction+' '+sc.choice;s.trust=clamp(s.trust+3);break;
 case 'sample':know(s,3,'trace');register(s);msg=sc.failure+' The team reproduced it on a mock file. See the dated register in the record.';break;
 case 'trial':know(s,2,'defect');msg=sc.failure+' Staff set a stop rule for any confirmed incident. Synthetic records cannot show how callers will respond.';break;
 case 'assess':register(s);msg='Mina logged the purpose, testing, staff training and correction route. Owen retains ownership. Live use still needs protected review capacity.';break;
 case 'map':s.people.forEach((_,i)=>{know(s,i,'barrier');know(s,i,'trace')});msg='The map shows a bottleneck before sorting. '+sc.friction+' A service redesign is now possible.';break;
 case 'guard':msg='Sal now compares exceptions with original records. Two daily service slots are reserved.';break;
 case 'remove':if(active(s)&&!f.pivot){msg='The delegate retained second reading while assisted work is live.';break}f.guard=false;msg='Originals remain available. Staff return to one reader.';break;
 case 'blanket':msg='Panels now request four extra reviews a day. Can the team still investigate?';break;
 case 'target':f.blanket=false;msg='New panels stop. Outstanding reviews remain.';break;
 case 'lend':s.loan=5;msg='Two daily service slots move to assurance for five days.';break;
 case 'focus':msg='One review slot will be kept for inquiry when studies need it.';break;
 case 'normal':f.focus=false;msg='Routine checks move back to the front.';break;
 case 'coach':msg='The team can now cover an absence. The annotated map saves a review slot and two service slots daily.';break;
 case 'pivot':msg=sc.fix+' Eight people return. '+sc.effort;s.queue+=8;s.trust=clamp(s.trust+4);break;
 case 'pact':msg='A local network starts flagging unusual cases before intake. It needs a regular conversation to keep working.';break;
 case 'audit':register(s);msg='Independent reviewers compared the register to practice. '+s.missed.reduce((a,b)=>a+b,0)+' unresolved cases surfaced.';s.missed.forEach((n,i)=>{if(n)incident(s,i,n)});break;
 case 'pilot':case 'adopt':
 if(s.mode==='retired'||s.repair||s.reviews>8||!f.assess||!f.trial||(!f.guard&&!f.pivot)||(k==='adopt'&&!s.passed)){msg='The delegate paused commencement because conditions changed. Check the register and capacity.';break}
 s.mode=k==='pilot'?'pilot':'assisted';s.pilot=k==='pilot'?4:0;msg=s.pilot?'Six cases at most per day. A staff member decides every case.':'Staff now check AI suggestions across the queue. Continued use builds reliance on supplier formats.';break;
 case 'stop':s.mode='retired';s.reviews+=s.depend;s.depend=0;s.passed=false;s.pilot=0;msg='Manual work resumes. Conversion of supplier records joins the review queue.';break;
 case 'reopen':s.mode='proposal';f.assess=f.trial=false;s.passed=false;msg='The new proposal needs fresh evidence.';break;
 }
 note(s,title,msg,t.room,k==='map'?'Shared artefact':'Finding')
}
const harms=['Incorrect handling','Access barriers','Information handling'];
function incident(s,i,n=1){
 s.missed[i]=Math.max(0,s.missed[i]-n);s.found[i]+=n;s.repair+=n;s.trust=clamp(s.trust-3*n);
 s.record[i]=Math.max(s.record[i]||0,1);
 note(s,harms[i],plan(s).impacts[i]+' '+n+' case'+(n>1?'s':'')+' referred for correction and contact. '+(active(s)?'The delegate halted AI use pending reassessment.':'The review team takes priority tomorrow.'),i===1?5:0,'Incident');
 if(active(s)){s.mode='hold';s.passed=false;s.pilot=0;s.flags.assess=false;s.reviews+=s.depend;s.depend=0}
}
function step(s){
 const f=s.flags,sc=plan(s),day=s.day;
 const available=capacity(s),opening=s.reviews;
 // Same number of exogenous draws every day for paired runs.
 const draws=Array.from({length:16},()=>random(s));
 s.people.forEach((p,i)=>{p.room=staff[i][2];p.busy='At work'});
 const redo=Math.min(s.repair,2);s.repair-=redo;
 if(redo){s.trust=clamp(s.trust+redo);note(s,'Corrections sent',redo+(redo===1?' case':' cases')+' reviewed with a fresh officer. Follow-up displaced routine work.',3,'Redress')}
 const contact=f.pact&&(day-(s.lastTalk||0)<=7);
 const arrivals=sc.base+Math.floor(draws[0]*5)-2+(day%10===0?6:0)+(s.trust<45?2:0);
 s.queue+=arrivals;
 if(s.lane==='fast'){
  const diverted=Math.min(s.queue,1+Number(draws[14]<.25));
  s.queue-=diverted;s.exceptions+=diverted;
  if(day%2===0&&s.exceptions){s.exceptions--;s.queue++}
  if(s.exceptions>=8&&day%4===0){s.reviews+=2;note(s,'Two clocks','The main queue moved faster, but '+s.exceptions+' complex files wait separately. Advocates requested an explanation.',5,'Community')}
 }
 const incoming=2+Number(active(s))+Number(s.queue>sc.base*4)+(f.blanket?4:0);
 s.reviews+=incoming;
 let slots=Math.max(0,capacity(s)-redo);
 const study=t=>['trial','sample','assess','audit','map','pilot','adopt'].includes(t.k);
 const checked=Math.min(s.reviews,Math.max(0,slots-Number(!!f.focus&&s.tasks.some(study))));
 s.reviews-=checked;slots-=checked;
 let burden=0;const busy=new Set(),completed=[];
 for(const t of s.tasks){
  t.wait='';
  if(t.team.some(i=>busy.has(i))){const i=t.team.find(j=>busy.has(j));t.wait=staff[i][0]+' was working on “'+s.people[i].busy+'”.';continue}
  if(study(t)&&slots<1){t.wait='No assurance slot remained when this project came up.';continue}
  if(study(t))slots--;
  for(const i of t.team){busy.add(i);s.people[i].room=t.room;s.people[i].busy=actions[t.k][0]}
  burden+=t.team.length;
  if(--t.left<=0)completed.push(t)
 }
 const free=staff.map((_,i)=>i).filter(i=>!busy.has(i));
 if(draws[1]<.64&&free.length>1){
  const i=free.splice(Math.floor(draws[2]*free.length),1)[0];
  const pool=free.flatMap(j=>Array(1+bond(s,i,j)).fill(j)),j=pool[Math.floor(draws[3]*pool.length)];
  for(const x of [i,j]){s.people[x].room=4;s.people[x].busy='Comparing notes'}
  const learned=s.people[i].knows.length+s.people[j].knows.length;share(s,i,j);
  if(learned<s.people[i].knows.length+s.people[j].knows.length&&s.people[i].knows.includes('trace')&&s.people[i].knows.includes('barrier')&&!f.map)
   note(s,'An unplanned connection',staff[i][0]+' and '+staff[j][0]+' joined up two accounts over tea. They could draw a workflow now.',4,'Encounter')
 }
 const speed=sc.base+1+(s.lane==='fast'?2:s.lane==='forum'?-1:0)+(f.coach?2:0)+(active(s)?s.pilot?3:7:0)+(f.pivot?2:0)+(contact?2:0);
 // A better intake process saves rework, but someone has to provide it.
 const outreach=f.pivot?[Math.ceil(arrivals/5),day%2===0?5:0,2+Number(s.queue>sc.base*3)][s.scenario]:0;
 const processed=Math.min(s.queue,Math.max(1,speed-outreach-burden-(s.loan?2:0)-(f.guard?2:0)-redo*2-(s.reviews>8?2:0)));
 s.queue-=processed;s.done+=processed;
 const live=active(s)?(s.pilot?Math.min(6,processed):processed):0;s.cases+=live;
 // Distinct pressures. No offset between harm types. Thresholds are fictional.
 s.exposure=[1+Number(s.queue>sc.base*3)+(live?2:0),1+Math.floor((s.queue+s.exceptions*3)/(sc.base*2)),live?2:0].map((x,i)=>clamp(x+(i===sc.sensitive?1:0)+(i===s.variant&&live?1:0)-(f.pivot&&i===1?3:0)-(contact&&i===1?1:0)-(f.guard&&i!==1?2:0)-(f.coach?1:0)-(i===2&&f.rotate?2:0)-(i===1&&s.lane==='forum'?2:0),9));
 s.exposure.forEach((x,i)=>{
  if(draws[4+i]<x*.036){
   if((f.blanket&&draws[7+i]<.76*checked/Math.max(incoming,s.reviews+checked))||(f.guard&&i!==1&&draws[7+i]<.5)){s.near[i]++;note(s,'Caught before dispatch',harms[i]+'. A reader intercepted the file.',0,'Near miss')}
   else s.missed[i]++
  }
  if(s.missed[i]&&draws[10+i]<(f.listen?.58:.21))incident(s,i);
 });
 if(s.queue+s.exceptions>sc.base*4&&day%2===0){s.trust=clamp(s.trust-1);if(day%6===0)note(s,'Calls to the local paper','Residents describe long waits. Repeat enquiries are adding pressure.',5,'Press')}
 else if(s.queue+s.exceptions<=sc.base&&day%3===0)s.trust=clamp(s.trust+1);
 if(s.mode==='assisted'&&day%2===0)s.depend=clamp(s.depend+1,12);
 if(s.pilot&&--s.pilot===0){s.mode='proposal';s.passed=true;note(s,'Pilot closed','Four days completed. The trial lane is closed. The delegate can now consider expansion or a return to manual service.',2,'Review')}
 if(s.loan)s.loan--;
 s.tasks=s.tasks.filter(t=>!completed.includes(t));
 for(const t of completed){if(t.k==='meet'&&pair(...t.team)==='3-5')s.lastTalk=day;finish(s,t)}
 if(!s.debate&&f.listen&&(f.pivot||live||s.people.some(p=>p.knows.includes('barrier')&&p.knows.includes('policy')&&p.knows.includes('trace')))){
  s.debate=true;
  note(s,'What counts as service?',sc.choice+' New options in Direction let you split the queue or invite people into review.',5,'Opportunity')
 }
 if(day%5===0){s.funds=Math.min(14,s.funds+6);s.reviews+=f.map?1:3;note(s,'Committee hearing',f.map?'The team used its shared record to explain exceptions. One follow-up question.':'How do people get an error corrected? Three requests for evidence enter assurance.',1,'Estimates')}
 if(day%9===0){const i=Math.floor(draws[13]*staff.length);s.people[i].knows=[staff[i][7],...(f.map?['trace','barrier']:i===3&&f.sample?['trace']:i===5&&f.listen?['barrier']:[])];note(s,'Acting arrangement',staff[i][0]+' returns from another team. '+(f.map?'The map preserves the handover.':'Some informal knowledge has been lost.'),staff[i][2],'Staff')}
 if(day%(22+s.seed%5)===0&&s.mode!=='retired'){
  s.update++;s.variant=(s.variant+1)%3;f.trial=f.assess=s.passed=false;
  // Do not let an assessment begun against the old format approve the new one.
  s.tasks=s.tasks.filter(t=>!['assess','pilot','adopt'].includes(t.k));
  for(const task of s.tasks)if(task.k==='trial')task.left=actions.trial[2];
  if(active(s)){s.mode='hold';s.pilot=0;s.reviews+=s.depend;s.depend=0}
  note(s,'Supplier changes format','Old tests no longer cover the inputs. Any unfinished test restarts. Impact reviews and launches need a fresh booking.',2,'Supplier')
 }
 if(day%7===0&&(s.repair||s.log.some(e=>e.day>day-7&&e.kind==='Incident'))){s.reviews+=2;note(s,'Complaints review','The independent complaints office asks for records of corrections. Two follow-ups added.',0,'Oversight')}
 if(s.challenge&&day===15)note(s,'Day 15 hearing',(s.queue+s.exceptions)+' still waiting. '+s.found.join(' / ')+' confirmed cases by category. '+(f.map?'A shared workflow is available.':'Staff accounts remain separate.')+' What can you defend? Play continues.',1,'Reflection');
 s.last={arrivals,processed,incoming,checked,burden,redo,contact:!!contact,
  available,opening,outreach,spare:slots,enquiries:available-redo-checked-slots,
  extra:s.reviews-opening-incoming+checked};
 s.history.push({day,queue:s.queue+s.exceptions,reviews:s.reviews,trust:s.trust,mode:s.mode,found:[...s.found]});if(s.history.length>120)s.history.shift();
 s.attention=2;s.day++;return s
}
return {make,step,plan,order,reason,capacity,visible,cost,bond,harms,cancel,prioritise,active}
})();
if(typeof module!=='undefined')module.exports=Sim;
