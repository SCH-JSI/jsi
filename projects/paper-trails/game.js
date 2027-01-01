'use strict';
const $=x=>document.getElementById(x),panel=$('panel'),page=$('page'),storeKey='paper-trails.1';
const palette=['#f4a961','#95daa2','#8ed8ff','#ff8d82','#ffcf50','#beacfa'];
const el=(id,label,cls='secondary')=>`<button class="${cls}" data-go="${id}">${label}</button>`;
const icons={
 people:['     kkk    ','  kkkyyyk   ',' kbbkyyykkk ',' kbbkkkkrrrk',' kkkkggkrrrk',' kbbkgggkkk ','kbbbkggkrrrk','kkkkkkkkkkkk'],
 moves:['  kkkkkkk  ',' kyyyyyyyk ','kwwwwwwwwwk','kwkkkkkwwwk','kwwwwwwwggk','kwkkkwwggwk','kwwwwwggwwk','kwkkwggwwwk','kwwwywwwwwk','kkkkkkkkkkk'],
 record:['    kkkk    ','   kyyyyk   ','kkkkkkkkkkkk','krrrrrrrrrrk','krwwwwwwwwrk','krwkkkkwwwrk','krwwwwwwwwrk','krwkkkkkkwrk','krwwwwwwwwrk','kkkkkkkkkkkk'],
 library:['    kk      ',' kkkyykk    ','kbkkyykkk   ','kbkgyykrrk  ','kwkgwwkrrk  ','kbkgyykrrk  ','kbkgyykwrwk ','kwkgwwkkrrk ','kbkgyykkrrk ','kkkkkkkkkkkk'],
 help:['   kkkkk   ','  kbbbbbk  ',' kbbwwwbbk ','kbbwbbbwbbk','kbbbbbwbbbk','kbbbbwbbbbk','kbbbbbbbbbk',' kbbbwbbbk ','  kbbbbbk  ','   kkkkk   '],
 save:['kkkkkkkkkk ','kbrwwwwrbbk','kbrwwwkrbbk','kbrwwwkrbbk','kbbbbbbbbbk','kbwwwwwwwbk','kbwkkkkwwbk','kbwwwwwwwbk','kbwkkkkwwbk','kkkkkkkkkkk'],
 sound:['    kk    ','   kwk  k ','  kwwk k k','kkwwwk  k ','kwwwwk  k ','kkwwwk k k','  kwwk  k ','   kwk    ','    kk    '],
 mute:['    kk    ','   kwk    ','  kwwkr  r','kkwwwk rr ','kwwwwk rr ','kkwwwkr  r','  kwwk    ','   kwk    ','    kk    '],
 mail:['            kkkk','       kkkkkwwkk','  kkkkkwwwwwyyk ','kkwwwwwwwwyyyk  ','  kkwwwyykwwyk  ','    kkyykwwyk   ','     kykwwyyk   ','     kyykkwk    ','     kyk  kk    ','     kk         ']
};
function icon(canvas,key){
 const ctx=canvas.getContext('2d'),p=icons[key];
 const col={r:'#fc8565',b:'#84bcf5',g:'#6dc8a4',w:'#fff4d9',k:'#10172b',y:'#ffce59'};
 p.forEach((line,y)=>[...line].forEach((v,x)=>{if(col[v]){ctx.fillStyle=col[v];ctx.fillRect(x+1,y+(key==='mail'?4:2),1,1)}}))
}
function logo(){
 const ctx=$('logo').getContext('2d');icon($('logo'),'mail');
 const glyph={P:'111101101101111100100',A:'010101101111101101101',E:'111100100110100100111',R:'111101101110101101101',T:'111010010010010010010',I:'111010010010010010111',L:'100100100100100100111',S:'111100100111001001111'};
 let x=21;for(let l of 'PAPER TRAILS'){
  if(l===' '){x+=5;continue}
  for(let i=0;i<21;i++)if(glyph[l][i]==='1'){
   ctx.fillStyle=x<70?'#fff4d9':'#ffce59';ctx.fillRect(x+i%3*2,2+Math.floor(i/3)*2,2,2)
  }
  x+=10
 }
}
logo();
document.querySelector('nav').innerHTML=[['people','People'],['moves','Actions'],['record','Record'],['library','Library'],['help','Field guide'],['save','Save']].map(([id,label])=>el(id,`<canvas width="14" height="14" id="ico${id}"></canvas>${label}`,'')).join('');
for(const c of document.querySelectorAll('nav canvas'))icon(c,c.id.slice(3));
$('signs').innerHTML=rooms.map((name,i)=>{const [x,y]=Art.origin(i);return `<button class="sign" data-go="room:${i}" style="left:${(x+68)/4.8}%;top:${(y+3)/3.1}%;--dot:${palette[i]}">${name}</button>`}).join('');
let s=Sim.make(),paused=true,speed=1,progress=0,volume=0,ctx,stack=[],hover=-1,hits=[],anim=0,last=performance.now(),lastFrame=0,toastTimer,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,unsaved=false;
const sc=()=>Sim.plan(s),dayName=()=>['Mon','Tue','Wed','Thu','Fri'][(s.day-1)%5];
const modeNames={proposal:'AI proposed',pilot:'Pilot live',assisted:'AI assisted',hold:'AI on hold',retired:'Manual service'};
function sound(key){
 if(!volume||!ctx)return;
 const dur=key==='paper'?.22:.045,buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*dur),ctx.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2);
 const src=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=buf;b.type='bandpass';b.frequency.value=key==='paper'?3400:950;g.gain.value=volume*.4;src.connect(b).connect(g).connect(ctx.destination);src.start()
}
function toast(msg){$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3200)}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(s));unsaved=false}catch{unsaved=true}
}
function validate(data){
 const a=JSON.parse(data);
 if(!a||!Number.isInteger(a.scenario)||!scenarios[a.scenario]||!Number.isInteger(a.seed)||a.version!==1)throw Error();
 const base=Sim.make(a.scenario,a.seed);
 const integer=(v,limit=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=limit;
 const room=v=>integer(v,rooms.length-1);
 if(!Object.keys(base).every(k=>typeof base[k]!=='number'||integer(a[k],k==='rng'?4294967295:1e9))||
    !integer(a.variant,2)||!integer(a.attention,2)||!integer(a.pilot,4)||
    !a.people?.every(p=>p&&room(p.room)&&typeof p.busy==='string'&&p.knows?.every(k=>typeof k==='string'))||
    !a.log?.every(e=>e&&room(e.room)&&integer(e.day)&&[e.title,e.text,e.kind].every(v=>typeof v==='string'))||
    !a.history?.every(e=>e&&integer(e.queue)&&integer(e.reviews)&&integer(e.day))||
    !Object.values(a.flags||{}).every(x=>typeof x==='boolean')||
    (Sim.active(a)&&(!a.flags.assess||!a.flags.trial||(!a.flags.guard&&!a.flags.pivot)))||
    (a.mode==='pilot')!==(a.pilot>0))throw Error();
 function safe(x){
  if(typeof x==='string')return x.length<1200&&!/[<>&"\\]/.test(x);
  if(typeof x==='number')return Number.isFinite(x)&&Math.abs(x)<1e12;
  if(x===null||typeof x==='boolean')return true;
  return typeof x==='object'&&Object.keys(x).every(k=>/^[a-zA-Z0-9-]+$/.test(k)&&!['constructor','prototype'].includes(k)&&safe(x[k]))
 }
 if(!safe(a)||a.tasks?.length>30||a.log?.length>180||a.history?.length>120||
 (a.last!=null&&(typeof a.last!=='object'||Object.entries(a.last).some(([k,v])=>k==='contact'?typeof v!=='boolean':!Number.isInteger(v)||v<0)))||
 a.tasks?.some(t=>!t||!Number.isInteger(t.left)||t.left<1||t.left>3||!Number.isInteger(t.room)||!rooms[t.room]||(t.wait!=null&&typeof t.wait!=='string')||!Array.isArray(t.team)||t.team.length!==(t.k==='meet'?2:1))||
 Object.keys(a.flags||{}).some(k=>!Object.hasOwn(actions,k))||
 Object.entries(a.links||{}).some(([k,v])=>!/^\d-\d$/.test(k)||!Number.isInteger(v)||v<0||v>6)||
 !['single','fast','forum'].includes(a.lane)||!Number.isInteger(a.day)||a.day<1||!Number.isInteger(a.attention)||a.seed<1||a.seed>99999999||!Object.keys(base).every(k=>typeof a[k]===typeof base[k]&&Array.isArray(a[k])===Array.isArray(base[k]))||!a.flags||Array.isArray(a.flags)||!a.links||Array.isArray(a.links)||!Object.hasOwn(modeNames,a.mode)||a.people.length!==9||!a.people.every(p=>rooms[p.room]&&Array.isArray(p.knows))||!a.tasks.every(t=>Object.hasOwn(actions,t.k)&&Array.isArray(t.team)&&t.team.every(i=>Number.isInteger(i)&&staff[i]))||!a.log.length||a.log.some(e=>!e||!rooms[e.room])||a.history.some(e=>!e||!Object.hasOwn(modeNames,e.mode))||['near','exposure','missed','record','found'].some(k=>a[k].length!==3||a[k].some(v=>v!==null&&!Number.isInteger(v))))throw Error();
 return a
}
try{const data=localStorage.getItem(storeKey);if(data)s=validate(data)}catch{unsaved=true}
function faces(){document.querySelectorAll('canvas[data-face]').forEach(c=>Art.portrait(c,+c.dataset.face))}
function face(i,sub=staff[i][1]){
 return `<button class="face" data-go="person:${i}"><canvas width="32" height="32" data-face="${i}"></canvas><span><strong>${staff[i][0]}</strong><small>${sub}</small></span></button>`
}
function clock(){
 const hour=9+Math.floor(progress*8),minutes=Math.floor(progress*32)%4*15;
 $('date').innerHTML=`<span>Day ${s.day}</span> · ${dayName()} ${hour}:${('0'+minutes).slice(-2)}`;
 $('pause').textContent=paused?'▶':'Ⅱ';$('speed').textContent=speed+'×';
 $('pause').title=(paused?'Play':'Pause')+' (Space)';$('pause').setAttribute('aria-label',paused?'Play simulation':'Pause simulation');$('speed').setAttribute('aria-label',`Change speed, currently ${speed} times`);
}
function render(){
 clock();$('speaker').innerHTML='<canvas width="12" height="12" style="width:22px;height:22px"></canvas>';icon($('speaker').firstChild,volume?'sound':'mute');
 const recent=s.log[0],first=recent.kind==='Brief',i=sc().lead;
 const label=s.challenge&&s.day<=15?'Hearing · Day 15':'Sandbox';
 $('pad').innerHTML=`<div class="brief"><div class="between"><span class="label">On your desk</span>${el('new',label+' ⌄','tag')}</div>
 <h1>${sc().title}</h1><p>${s.flags.pivot?sc().fix:sc().brief}</p></div>
 <button class="metrics" data-go="record:Today" title="Open today’s record"><span><b>${s.queue+s.exceptions}</b><span>Waiting</span></span><span><b>${s.reviews}</b><span>Reviews</span></span><span><b>${s.attention}/2</b><span>Moves left</span></span></button>
 <div class="message">${first?face(i)+`<p>“${sc().clue}”</p><p class="muted starttip">Select a room or a colleague to investigate. Press ▶ to let the day unfold.</p>`:`<div class="between"><span class="tiny">Day ${recent.day} · ${recent.kind}</span>${el('record:History','Open log','link')}</div><h3 style="margin-top:8px">${recent.title}</h3><p>${recent.text}</p>`}</div>
 <div class="stack"><div class="between"><span class="tag">${modeNames[s.mode]}</span>${el('tasks',s.tasks.some(t=>t.wait)?s.tasks.filter(t=>t.wait).length+' delayed ↗':s.tasks.length+' in progress','link')}</div>
 ${el(s.attention?'moves':'next',s.attention?'Make a move <span>→</span>':'Next day <span>→</span>','primary')}</div>`;
 faces();lastFrame=0;
}
function tick(){
 clearTimeout(toastTimer);$('toast').textContent='';
 const count=s.found.join(),before=s.log[0];Sim.step(s);progress=0;save();render();sound('paper');
 if(s.found.join()!==count||(s.challenge&&s.day===16)){paused=true;clock();toast(s.challenge&&s.day===16?'Hearing recorded · Open Record':'Incident recorded · Time paused')}
 else if(s.log[0]===before&&paused)toast(`Day ${s.day} · ${s.last.processed} files handled`)
}
function frame(now){
 const dt=Math.min(.15,(now-last)/1000);last=now;
 if(!document.hidden&&!panel.open){
  if(!paused){progress+=dt*speed/30;if(progress>=1)tick();else if(Math.floor(progress*32)!==Math.floor((progress-dt*speed/30)*32))clock()}
  if(!reduce)anim+=dt*(paused?.5:1);
  if(!lastFrame||(!reduce&&now-lastFrame>65)){hits=Art.draw($('town'),s,anim,hover,reduce);lastFrame=now}
 }
 requestAnimationFrame(frame)
}
function open(id,replace=false){
 if(!panel.open){stack=[];panel.showModal()}
 if(replace)stack.pop();stack.push(id);paint()
}
function close(){panel.close();stack=[];render()}
function back(){if(stack.length>1){stack.pop();paint()}else close()}
function paint(){
 const [route,arg]=stack.at(-1).split(':'),n=Number(arg);
 $('back').hidden=stack.length===1;
 let [heading,html]=screens[route](arg,n);
 $('heading').textContent=heading;page.innerHTML=html;page.scrollTop=0;faces();
 if(route==='library'){$('filter').oninput=libraryResults;$('kind').onchange=libraryResults;libraryResults()}
 if($('plot'))plot();
 if(route==='audio')$('vol').oninput=e=>{if(!ctx)ctx=new AudioContext();ctx.resume();volume=Number(e.target.value)/100;$('loud').textContent=e.target.value+'%';sound('key')};
 $('close').focus({preventScroll:true})
}

function allocation(){
 const d=s.last;
 if(!d||d.available==null)return `<p class="info">Assurance has ${Sim.capacity(s)} slots today. Corrections take priority, then routine checks and booked studies. After a day, you can see where the time went here.</p>`;
 const groups=[['Corrections',d.redo,'#b34d34'],['Checks',d.checked,'#33638f'],['Studies',d.enquiries,'#197167'],['Unused',d.spare,'#a79579']];
 const blocks=groups.flatMap(([name,count,colour])=>Array.from({length:Math.min(8,count)},()=>`<span style="background:${colour}" title="${name}"></span>`)).join('');
 return `<section class="card"><div class="between"><strong>Where assurance time went</strong><span class="tag">Day ${s.day-1}</span></div>
 <div class="timeslots" aria-hidden="true">${blocks}</div>
 <div class="tools">${groups.map(([name,count,colour])=>`<span class="key"><i style="background:${colour}"></i>${name} <b>${count}</b></span>`).join('')}</div>
 <p>${d.opening} checks carried over + ${d.incoming} routine checks${d.extra?' + '+d.extra+' extra checks':''} − ${d.checked} completed = <b>${s.reviews} left</b>.</p>
 ${s.tasks.some(t=>t.wait?.startsWith('No assurance'))?`<div class="info">The study needs a free slot. You can reserve inquiry time, move staff to assurance or reduce extra panels. ${el('moves:Organise','Organise work','link')}</div>`:''}
 ${s.flags.pivot?`<p>${sc().effort} Yesterday the new process used <b>${d.outreach} service slots</b>.</p>`:''}</section>`
}

function tasks(){
 return s.tasks.length?s.tasks.map((t,i)=>`<div class="card"><div class="between"><strong>${actions[t.k][0]}</strong>${el('cancel:'+i,'Withdraw','link')}</div><p>${t.team.map(j=>staff[j][0]).join(' & ')} · ${t.left} workday${t.left===1?'':'s'} left</p>${t.wait?`<div class="warn">${t.wait}</div>`:''}${t.booked?`<small>Booked on day ${t.booked}</small>`:''}${i?el('first:'+i,'Move to front ↑','chip'):''}</div>`).join(''):'<p>No projects underway. Routine service and reviews continue.</p>'
}
const categories={'Explore':['listen','sample','meet','map','trial'],'Safeguard':['assess','guard','remove','audit','blanket','target'],'Organise':['rotate','focus','normal','lend','coach','pact'],'Direction':['forum','desk','reset','pivot','pilot','adopt','stop','reopen']};
function actionList(keys){
 return keys.filter(k=>Sim.visible(s,k)).map(k=>{
  const [name,room,days,desc]=actions[k],reason=Sim.reason(s,k),cost=Sim.cost(k);
  return `<button data-go="${k==='meet'?'meet':'do:'+k}" class="card action" ${reason?'disabled':''}><div class="between"><strong>${k==='pivot'?sc().pivot:name}</strong><span class="tag">${days}d · ${cost} funds</span></div><p>${desc}${k==='pivot'?' '+sc().effort+' Eight people return at launch.':''}</p>${reason?`<div class="warn">${reason}</div>`:`<small>${rooms[room]} →</small>`}</button>`
 }).join('')
}
function observation(i){
 let p=s.people[i],h=[];
 if(i===sc().lead)h.push(sc().clue);
 if(p.knows.includes('barrier'))h.push(sc().friction);
 if(p.knows.includes('trace')||p.knows.includes('defect'))h.push(sc().failure);
 if(i===0)h.push(`${s.reviews} checks outstanding. We can handle ${Sim.capacity(s)} a day before incident work.`);
 if(i===5&&s.flags.listen)h.push(sc().choice);
 if(i===4&&s.day%3===1)h.push('The whiteboard has been booked for a meeting about room bookings.');
 return h.map(t=>`<p>${t}</p>`).join('')
}
function chartStats(){
 const d=s.last;
 return `<div class="card"><div class="between"><strong>${s.queue+s.exceptions} ${sc().unit} waiting</strong><span>${s.done} handled</span></div>${s.lane==='fast'?`<p>Of those waiting, ${s.exceptions} are in the specialist queue.</p>`:s.lane==='forum'?'<p>Community delegates help with exceptions.</p>':''}${d?`<p>Yesterday ${d.arrivals} arrived and ${d.processed} were handled. Projects took ${d.burden} staff slots. Officers resolved ${d.redo} cases of harm.</p>`:''}
 <p>${s.reviews} checks waiting · capacity ${Sim.capacity(s)}/day${d?` · ${d.incoming} new routine checks and ${d.checked} completed yesterday`:''}.</p>
 <p>Community trust is ${s.trust>=65?'steady':s.trust>=45?'strained':'fragile'}. ${s.repair} cases still require correction.</p>
 <p>${modeNames[s.mode]} · ${s.cases} AI-assisted cases to date. ${s.pilot?s.pilot+' pilot days left. ':''}${s.depend} files to convert on exit.</p></div>`
}
function plot(){
 const canvas=$('plot'),c=canvas.getContext('2d'),data=s.history.slice(-40),max=Math.max(10,...data.flatMap(x=>[x.queue,x.reviews]));
 for(let [key,color] of [['queue','#146a66'],['reviews','#c15838']]){
  c.strokeStyle=color;c.lineWidth=3;c.beginPath();data.forEach((d,i)=>c.lineTo(12+548*i/Math.max(data.length-1,1),92-82*d[key]/max));c.stroke()
 }
}
function libraryResults(){
 let q=$('filter').value.toLowerCase(),kind=$('kind').value;
 let rows=sources.filter(a=>(!kind||kind===a[3])&&q.split(/\s+/).every(w=>a.slice(0,5).join(' ').toLowerCase().includes(w)));
 $('books').innerHTML=rows.map(([t,body,date,type,desc,room,url])=>`<article class="card"><span class="tag">${type}</span><h3>${t}</h3><small>${body} · ${date}</small><p>${desc}</p><a href="${url}" target="_blank" rel="noopener noreferrer">Original source ↗</a></article>`).join('')||'<p>No matching sources.</p>'
}


let parallel;
function comparison(){
 if(s.day<=1)return `<div class="info">After your first day, return here to see the same office without your projects. Routine service, oversight, informal meetings and complaints still continue there.</div>${el('moves','Choose a project')}`;
 if(s.day>2000)return '<p>This comparison covers the first 2,000 days. Your office can keep running.</p>';
 if(!parallel||parallel.seed!==s.seed||parallel.scenario!==s.scenario||parallel.day>s.day)parallel=Sim.make(s.scenario,s.seed);
 while(parallel.day<s.day)Sim.step(parallel);
 const b=parallel;
 const rows=[
 ['Files waiting',s.queue+s.exceptions,b.queue+b.exceptions],
 ['Reviews pending',s.reviews,b.reviews],
 ['Files handled',s.done,b.done],
 ...Sim.harms.map((label,i)=>[label,s.found[i],b.found[i]]),
 ['Corrections pending',s.repair,b.repair]
 ];
 const changes=s.log.filter(e=>e.kind==='Decision').slice(0,3);
 return `<h3>What if you had left the office alone?</h3>
 <p>Both offices started with the same people, queue and outside pressures. The second office handled routine work without any projects from you.</p>
 <table class="comparison"><caption>After ${s.day-1} working day${s.day===2?'':'s'}</caption>
 <thead><tr><th scope="col">Measure</th><th scope="col">Your office</th><th scope="col">No projects</th></tr></thead>
 <tbody>${rows.map(([label,a,b])=>`<tr><th scope="row">${label}</th>${[a,b].map((num,i)=>`<td><span>${num}</span><i style="width:${Math.round(100*num/Math.max(1,a,b))}%;background:${i?'#d9b073':'#8ecbc2'}"></i></td>`).join('')}</tr>`).join('')}</tbody></table>
 <div class="info">Only confirmed incidents appear here. Listening can bring previously missed harm to light. Each row has its own scale.</div>
 ${changes.length?`<h3>Your recent decisions</h3>${changes.map(e=>`<p>Day ${e.day} · ${e.title}</p>`).join('')}`:''}
 <p>Which differences might come from people changing how they work? This comparison describes two simulated histories. It cannot isolate a single decision or predict a real office.</p>${el('record:History','Trace the history')}`
}

const screens={
 moves(arg='Explore'){
  const list=Object.keys(categories);return ['Make a move',`<div class="between"><b>${s.attention} moves · ${s.funds} funds</b>${el('tasks',`${s.tasks.length} in progress`,'link')}</div>
 <p>Each project takes one move. Book up to two per day. Six funds arrive every Friday, up to 14.</p>
 ${s.attention?'':el('next','Advance to tomorrow →','primary')}
 <div class="tools">${list.map(k=>el('moves:'+k,k,'chip '+(k===arg?'active':''))).join('')}</div>${arg==='Direction'&&s.debate?`<div class="info">${sc().choice} Consider how to handle exceptions.</div>`:''}${actionList(categories[arg])}`]
 },
 tasks(){return ['Work in progress',tasks()+allocation()+`<div class="info">Projects compete for staff in the order shown. Reordering is free. Withdrawing a project leaves funds committed.</div><div class="tools">${el('moves:Organise','Organise work')}${el('next','Advance one day →')}</div>`]},
 room(a,i){
  const people=staff.map((_,j)=>j).filter(j=>s.people[j].room===i);
  const key=Object.keys(actions).filter(k=>actions[k][1]===i);
  const summary=[`${s.reviews} reviews in the tray. ${Sim.capacity(s)} slots a day before incident work.`,`${s.funds} funds available. Next committee hearing on day ${5*Math.ceil(s.day/5)}.`,`${modeNames[s.mode]}. ${s.flags.trial?'Shadow test complete.':'No current test on file.'}`,`${s.queue+s.exceptions} ${sc().unit} waiting. ${s.done} handled to date.`,s.flags.map?'The shared map is pinned above the kettle.':'The milk has a working group. The team still needs a common account of the process.',s.flags.listen?sc().choice:'Some people never call back. What would you hear if you went to them?'][i];
  return [rooms[i],`<p class="info">${summary}</p>${s.tasks.some(t=>t.room===i)?el('tasks',s.tasks.filter(t=>t.room===i).length+' projects in this room · Open work tray →','secondary'):''}${people.map(j=>face(j,s.people[j].busy)).join('')||'<p>The team is elsewhere today.</p>'}
  <div class="between"><strong>${s.attention} moves · ${s.funds} funds</strong>${el('library:'+i,'Related sources','link')}</div>${actionList(key)}`]
 },
 people(){return ['People',`<p>Visit a colleague to hear their account. Staff share what they know through meetings and informal contact.</p>${staff.map((p,i)=>face(i,p[1]+' · '+rooms[s.people[i].room])).join('')}${el('meet','Bring two people together →','primary')}`]},
 person(a,i){
  let p=s.people[i];return [staff[i][0],`${face(i)}<div class="info"><b>${rooms[p.room]}</b> · ${p.busy}</div><h3>“${staff[i][6]}”</h3>${observation(i)}
  <div class="label">Working relationships · contacts</div><div class="tools">${staff.map((x,j)=>Sim.bond(s,i,j)?el('person:'+j,x[0]+' · '+Sim.bond(s,i,j),'chip'):'').join('')||'No shared work yet'}</div>
  ${el('meet:'+i,'Invite to a meeting →','primary')}${el('room:'+p.room,'Visit '+rooms[p.room],'link')}`]
 },
 meet(a,i=3){
  if(!Number.isInteger(i))i=3;
  const options=n=>staff.map((p,j)=>`<option value="${j}" ${n===j?'selected':''}>${p[0]} · ${p[1]}</option>`).join('');
  return ['Compare notes',`<p>Each person brings their observations. Meeting takes both away from routine work for a day.</p>
 <select id="one" aria-label="First colleague">${options(i)}</select><br><select id="two" aria-label="Second colleague">${options(i===5?3:5)}</select><p class="warn" id="warning">${Sim.reason(s,'meet')}</p>${el('do:meet','Book meeting · 1 move →','primary')}`]
 },
 record(a='Today'){
  const tabs=['Today','Register','History','Artefacts','Compare'];let body='';
  if(a==='Compare')body=comparison();
  if(a==='Today')body=chartStats()+allocation()+`<div class="card"><b>Current arrangements</b><p>${[...Object.keys(s.flags).filter(k=>s.flags[k]).map(k=>actions[k][0]),...(s.loan?[s.loan+' days of extra assurance staff']:[])].join(' · ')||'Routine checks and manual decisions'}</p>${s.flags.pact?`<p>Local agreement ${s.day-(s.lastTalk||0)<=7?'active':'needs a new Lou + Bea meeting'}.</p>`:''}</div>`+tasks();
  if(a==='Register')body=`<p>Pressures are estimates from the last study or assessment. Incidents raise a minimum concern as they surface. A blank entry means no estimate yet.</p>
 ${Sim.harms.map((h,i)=>`<div class="card"><strong>${h}</strong><p>${s.record[i]===null?'Unassessed':(s.record[i]>=4?'High':s.record[i]>=2?'Moderate':'Low')+' pressure'} · ${s.found[i]} confirmed · ${s.near[i]} intercepted</p><small>${['Check original evidence.','Look for repeated attempts and people missing from the queue.','Check what travels with each referral.'][i]}</small></div>`).join('')}
 <p>${s.observation?'Last cross-check on day '+s.observation+'. ':''}The delegate stops AI use after any confirmed incident. Above eight pending reviews, new live use waits. Service delays trigger extra scrutiny above four days of typical arrivals.</p>${el('moves:Safeguard','Review safeguards')}`;
  if(a==='History')body=`${s.history.length>1?`<div class="card"><b style="color:#146a66">Waiting</b> · <b style="color:#ab452d">Reviews</b> · Days ${s.history.slice(-40)[0].day}–${s.day-1}<canvas width="580" height="102" class="plot" id="plot" role="img" aria-label="Queue and review trends"></canvas><small>Waiting ${s.history.slice(-40)[0].queue} → ${s.queue+s.exceptions} · Reviews ${s.history.slice(-40)[0].reviews} → ${s.reviews}</small></div>`:'<canvas hidden id="plot"></canvas>'}
 ${s.log.map(e=>`<article class="card"><div class="tiny">Day ${e.day} · ${e.kind} · ${rooms[e.room]}</div><h3>${e.title}</h3><p>${e.text}</p></article>`).join('')}`;
  if(a==='Artefacts')body=`<div class="card"><h3>Workflow map</h3>${s.flags.map?`<p>Intake → ${s.flags.pivot?sc().pivot:'check attachments'} → ${Sim.active(s)?'AI suggestion → ':''}human decision → correction</p><p>${sc().friction}</p><small>Shared by all nine staff · ${s.flags.coach?'Used in training':'Available for training'}</small>`:'<p>Hear from the community, trace ten cases and bring Lou and Bea together. Then draw the workflow.</p>'}</div>
 <div class="card"><h3>Shadow test · supplier revision ${s.update+1}</h3><p>${s.flags.trial?sc().failure:'No current test.'}</p></div>
 <div class="card"><h3>Use case register</h3><p>${s.flags.assess?'Owen owns the use case. Any confirmed incident stops assisted use. Review and correction stay with staff.':'Impact and ownership review outstanding.'}</p></div><div class="card"><h3>Community record</h3><p>${s.flags.listen?sc().choice:'No listening session yet.'}</p></div>`;
  return ['Office record',`<div class="tiny">Fictional records · Day ${s.day} · Seed ${s.seed}</div><div class="tools">${tabs.map(t=>el('record:'+t,t,'chip '+(t===a?'active':''))).join('')}</div>${body}`]
 },
 library(a,n){
  let contextual=Number.isInteger(n);
  return ['Reference library',`<p>20 public sources · Checked 1 January 2027. These are editorial summaries. Game rules and office records are fictional. Verify the current instrument before relying on it.</p>
  <div class="tools"><input id="filter" type="search" placeholder="Search topics or authors" aria-label="Search sources"><select id="kind" aria-label="Source type"><option value="">All types</option>${[...new Set(sources.map(x=>x[3]))].map(k=>`<option>${k}</option>`).join('')}</select></div>
  ${contextual?`<div class="info"><b>${rooms[n]} reading list</b><p>${sources.filter(x=>x[5]===n).map(x=>`<a target="_blank" rel="noopener noreferrer" href="${x[6]}">${x[0]} ↗</a>`).join('<br>')}</p></div>`:''}<div id="books" class="stack"></div>`]
 },
 help(){
  return ['Field guide',`<p>You coordinate change at a fictional Australian government office. You have two moves a day. Officers make the decisions and keep serving the public while you watch.</p>
 <div class="info"><strong>Try one afternoon</strong><p>Trace ten cases and hear from the community. Advance two days, check the work tray, then bring Lou and Bea together. What would you change first?</p></div>
 <p>Visit room signs, characters or People. Press Space to run or pause and N to advance one workday. Menus pause time. A running day lasts 30 seconds at 1×. A confirmed incident pauses play.</p>
 <p>Paper piles reflect real queues. Gold envelopes in a room’s tray are scheduled projects. A raised red envelope means work had to wait. Open the work tray to see why or change the order. Record shows findings, controls and capacity. Select Compare in Record to see how the same office would have fared without your projects. There is no winning score.</p>
 ${questions.map(([h,t])=>`<details class="card"><summary><b>${h}</b></summary><p>${t}</p></details>`).join('')}
 <p>Commonwealth risk policy uses a broad idea of risk encompassing uncertainty and opportunity. These distinctions help you choose a response. This simplified simulation cannot predict outcomes or establish compliance.</p>
 ${el('library','Explore real sources')}`]
 },
 menu(){return ['Game menu',`<p>Paper Trails · JSI</p><div class="stack">${[['new','Start another office'],['save','Save or share a snapshot'],['audio','Sound and motion'],['help','Field guide'],['library','Reference library']].map(([i,k])=>el(i,k+' →','card')).join('')}</div><small>All characters, cases and events are invented. No accounts or online services are required.</small>`]},
 new(){return ['Start another office',`<p>Choose a starting situation. This replaces the current local autosave. ${el('save','Keep a snapshot first','link')}</p>
 <div class="tools"><label>Seed <input type="number" min="1" max="99999999" id="seed" value="${s.seed}" style="width:115px"></label>${el('reroll','Shuffle')}<label class="row"><input id="challenge" type="checkbox"> Day 15 hearing</label></div>
 <p class="muted">Optional challenge · Prepare to explain who waited, which harms surfaced and what evidence you have. The office stays open after the hearing.</p>
 ${scenarios.map((sc,i)=>el('start:'+i,`<strong>${sc.title} →</strong><p>${sc.brief}</p>`,'card')).join('')}`]},
 audio(){return ['Sound and motion',`<p>Office sounds · <span id="loud">${Math.round(volume*100)}%</span></p><input id="vol" aria-label="Office volume" type="range" value="${volume*100}"><div class="tools">${el('mute',volume?'Mute':'Enable sound')}${el('motion',reduce?'Enable animation':'Reduce motion')}</div><p>Paper shuffles and key taps follow your work. These settings last for this session.</p>`]},
 save(){return ['Save and resume',`<p>Day ${s.day} · ${sc().title} · Seed ${s.seed}</p><p>Moving from the offline game? Import the JSON snapshot you exported there.</p><p>${unsaved?'Local storage may be unavailable. Export a snapshot to keep your office.':'This browser automatically saves decisions and days. Opening this file in the same location resumes the last office when storage is available.'}</p>
 <div class="tools">${el('saveNow','Save here')}${el('export','Export snapshot')}${el('import','Import snapshot')}</div>
 <p>Export creates a JSON file with all simulated state, including hidden outcomes. Import replaces your current office. No files are uploaded.</p>`]}
};
function go(id){
 const [cmd,a]=id.split(':'),n=Number(a);sound('key');
 switch(cmd){
 case 'do':{
  const team=a==='meet'?[+$('one').value,+$('two').value]:undefined;
  if(!Sim.order(s,a,team)){if($('warning'))$('warning').textContent=Sim.reason(s,a,team);return}
  save();close();toast(actions[a][0]+' · Booked');break}
 case 'first':Sim.prioritise(s,n);save();paint();break;
 case 'cancel':Sim.cancel(s,n);save();paint();break;
 case 'next':close();paused=true;tick();break;
 case 'start':s=Sim.make(n,Math.min(99999999,Math.max(1,Math.floor(+$('seed').value)||17)),$('challenge').checked);progress=0;paused=true;save();close();break;
 case 'reroll':$('seed').value=1+Math.floor(Math.random()*99999998);break;
 case 'saveNow':save();close();toast(unsaved?'Storage unavailable · Export instead':'Office saved locally');break;
 case 'export':{
  let u=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='paper-trails-'+s.seed+'-day-'+s.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);break}
 case 'import':$('upload').click();break;
 case 'mute':if(!ctx)ctx=new AudioContext();ctx.resume();volume=volume?0:.45;sound('paper');paint();break;
 case 'motion':reduce=!reduce;paint();break;
 default:open(id,stack.at(-1)?.split(':')[0]===cmd)
 }
}
$('upload').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 try{if(file.size>1000000)throw Error();let a=validate(await file.text());s=a;paused=true;progress=0;save();close();toast('Office restored')}
 catch{close();toast('Cannot open that snapshot. Office unchanged.')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&!b.disabled)go(b.dataset.go)});
$('back').onclick=back;$('close').onclick=close;panel.oncancel=e=>{e.preventDefault();close()};
panel.onclick=e=>{if(e.target===panel)close()};
$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:1;clock()};
$('pause').onclick=()=>{paused=!paused;clock()};
$('step').onclick=()=>{paused=true;tick()};
document.addEventListener('keydown',e=>{
 if(panel.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Space'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('pause').click()}
 if(e.key.toLowerCase()==='n')$('step').click()
});
function locationAt(e){
 const b=$('town').getBoundingClientRect(),x=(e.clientX-b.left)*480/b.width,y=(e.clientY-b.top)*310/b.height;
 const hit=hits.find(p=>Math.abs(p.x-x)<10&&y>=p.y-40&&y<=p.y+2);
 let room=rooms.findIndex((_,i)=>{let [u,v]=Art.origin(i);return x>=u&&x<u+136&&y>=v&&y<v+78});
 return {room,hit}
}
$('town').onpointermove=e=>{hover=locationAt(e).room;lastFrame=0};
$('town').onpointerleave=()=>{hover=-1;lastFrame=0};
$('town').onclick=e=>{const {room,hit}=locationAt(e);if(hit)open('person:'+hit.j);else if(room>=0)open('room:'+room)};
render();requestAnimationFrame(frame)
