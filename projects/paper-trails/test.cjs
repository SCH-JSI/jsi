'use strict';
const assert=require('node:assert/strict');
const M=require('./model.js'),{actions}=require('./world.js');
const advance=(s,n)=>{for(let i=0;i<n;i++)M.step(s)};
const roundtrip=s=>JSON.parse(JSON.stringify(s));
const ready=M.make();
Object.assign(ready.flags,{listen:true,trial:true,assess:true,guard:true});
const retiring=roundtrip(ready);
assert(M.order(retiring,'stop'));assert(!M.order(retiring,'pilot'));
const starting=roundtrip(ready);
assert(M.order(starting,'pilot'));assert(!M.order(starting,'remove'));
const changing=roundtrip(ready);changing.day=22+changing.seed%5;
M.order(changing,'pilot');M.step(changing);
assert(!changing.flags.trial&&!changing.flags.assess&&!changing.tasks.some(t=>t.k==='pilot'));
const changingRoles=roundtrip(ready);changingRoles.flags.sample=true;
changingRoles.people[3].knows.push('trace');changingRoles.people[5].knows.push('barrier');
advance(changingRoles,90);assert(changingRoles.people[3].knows.includes('trace'));assert(changingRoles.people[5].knows.includes('barrier'));
const s=M.make(0,17,true);
assert(!M.order(s,'adopt'));
assert(!M.order(s,'pilot'));
assert(M.order(s,'sample'));assert(M.order(s,'listen'));
assert(!M.order(s,'guard'));assert(!M.order(s,'sample'));
advance(s,3);assert(s.flags.listen&&s.flags.sample);
M.order(s,'meet',[3,5]);M.step(s);
assert(M.order(s,'map'));advance(s,5);assert(s.flags.map);
assert(M.order(s,'pivot'));advance(s,7);assert(s.flags.pivot&&s.debate);
assert(s.log.some(d=>d.kind==='Reflection'));
assert(M.order(s,'desk'));advance(s,6);assert(s.exceptions>0);
assert(M.order(s,'reset'));M.step(s);assert.equal(s.exceptions,0);
const clone=roundtrip(s);advance(clone,120);advance(s,120);assert.deepEqual(s,clone);
// Two jobs require Lou. Priority decides which one gets the first staff slot.
const booked=M.make();booked.reviews=0;
M.order(booked,'sample');M.order(booked,'meet',[3,5]);
const meetingFirst=roundtrip(booked);
assert(M.prioritise(meetingFirst,1));M.step(meetingFirst);M.step(booked);
assert(M.bond(meetingFirst,3,5)>M.bond(booked,3,5));
assert.equal(meetingFirst.tasks.length,1);
assert(meetingFirst.log.some(e=>e.kind==='Finding'&&e.text.includes('challenge what we record')));
assert(!M.prioritise(meetingFirst,9));
for(let i=0;i<3;i++){
 const office=M.make(i,17);office.flags.pivot=true;
 M.step(office);assert.equal(office.last.outreach,[Math.ceil(office.last.arrivals/5),0,3][i]);
 M.step(office);if(i===1)assert.equal(office.last.outreach,5);
}
let halted=M.make();Object.assign(halted,{mode:'assisted',depend:4,missed:[1,0,0]});
M.order(halted,'audit');advance(halted,4);
assert(!M.active(halted));assert(halted.found[0]);assert(!M.order(halted,'pilot'));
let blocked=M.make();M.order(blocked,'blanket');M.step(blocked);M.order(blocked,'sample');advance(blocked,6);
assert(!blocked.flags.sample);assert(blocked.tasks[0].wait);M.order(blocked,'focus');advance(blocked,4);assert(blocked.flags.sample);
for(let i=0;i<30;i++){
 let a=M.make(i%3,i*571+2);
 for(let j=0;j<220;j++){
  const keys=Object.keys(actions),old=roundtrip(a);
  for(let z=0;z<4;z++)M.order(a,keys[(i*3+j*7+z*13)%keys.length]);
  M.step(a);
  assert(a.queue>=0&&a.reviews>=0&&a.funds>=0&&a.funds<=14&&a.repair>=0&&a.trust>=0&&a.trust<=100);
  const d=a.last;
  assert.equal(d.available,d.redo+d.checked+d.enquiries+d.spare);
  assert.equal(a.reviews,d.opening+d.incoming+d.extra-d.checked);
  assert(d.extra>=0&&d.spare>=0&&d.enquiries>=0);
  assert(a.done>=old.done);assert(a.history.length<=120&&a.log.length<=180);
  if(M.active(a))assert(a.flags.assess&&a.flags.trial&&(a.flags.guard||a.flags.pivot));
  assert(a.people.every(p=>p.room>=0&&p.room<6));
 }
}
console.log('Ordering, gates, lost capacity, contact, redesign, exceptions, remediation, replay and 6,600 mixed days passed.');
