'use strict';
// Paper Trails • hand-built 480 × 310 pixel theatre. Model coordinates are room indices.
const Art=(()=>{
let c,time=0;
const ink='#24223e',dark='#363350',wood='#b86642',edge='#854433',oak='#edac62',paper='#fff1cd',glass='#9fe2ea',teal='#307079';
function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function box(x,y,w,h,col,b=ink){r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,col)}
function line(x,y,X,Y,col,w=1){let n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,col)}
function oval(x,y,w,h,col){for(let i=-h;i<=h;i++){let dx=Math.round(w*Math.sqrt(1-i*i/h/h));r(x-dx,y+i,dx*2+1,1,col)}}
function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function cloud(x,y,n){
 for(const [dx,dy,w,h] of [[0,0,38,3],[-18,-4,12,4],[4,-5,16,7],[16,-4,12,4],[-4,-9,10,n]]){
  oval(x+dx,y+dy,w,h,'#ffe1ba');oval(x+dx-2,y+dy-2,w-2,h-1,'#fff4d7')
 }
 r(x-44,y+2,77,2,'#ffebc8');r(x+35,y-1,11,2,paper)
}
function landscape(t,s){
 const a=rng(724);
 for(let i=0;i<11;i++)r(0,i*9,480,9,['#559ed5','#5cabe0','#68b5e5','#76c2e9','#85cfeb','#9bddeb','#b0e5e7','#c7e4e3','#ffedce','#fce6c1','#fbd5aa'][i]);
 r(0,99,480,170,'#b5dbd6');
 oval(380,28,16,16,'#ffe4a1');oval(380,28,13,13,'#fff2bb');
 for(const [x,y,n] of [[50,28,7],[143,45,6],[313,21,5],[421,52,11],[238,7,3]])cloud((x+t*1.1+65)%610-65,y,n);
 for(let j=0;j<3;j++)for(let x=0;x<480;x+=2){
  let y=57+j*18+8*Math.sin(x/37+j)+6*Math.sin(x/17+j)+a()*3;
  r(x,y,2,124,['#88adc4','#6293ac','#497994'][j])
 }
 // The hill and flag mast
 r(192,46,88,9,'#f5e7c9');r(211,41,50,11,'#fff1d4');r(216,44,40,6,'#87aabc');
 for(let x=216;x<257;x+=5)r(x,43,2,7,paper);
 for(let j of [-1,1]){line(236,18,236+j*18,42,'#52708c');line(236,19,236+j*6,42,'#52708c')}
 r(236,6,1,18,ink);for(let x=1;x<13;x++)r(236+x,7+Math.sin(x/3-t*3),1,6,'#324675');r(239,9,2,2,paper);
 for(let i=0;i<68;i++){let x=a()*480,y=95+a()*76;r(x,y,16,100,'#698da1');r(x,y,13,100,'#9bb5b7');for(let j=0;j<4;j++)r(x+2,y+3+j*5,8,2,'#657a94')}
 for(let i=0;i<3;i++){let x=(78+i*13+t*5)%510-10,y=13+i%2*5+Math.sin(t*2+i)*2;for(let j of [-1,1])line(x,y,x+3*j,y+(Math.sin(t*4+i)>0?-2:1),dark)}
 r(0,243,480,34,'#79a64b');r(0,266,480,15,'#dfb493');r(0,267,480,2,'#f4d4a8');r(0,280,480,30,'#46465d');r(0,280,480,3,'#33344e');
 for(let i=0;i<480;i+=24){r(i,269,1,10,'#bd927e');r(i,296,13,2,'#d1bd9b')}
 for(let i=0;i<95;i++)r(a()*479,283+a()*26,3,1,'#51536b');
}
function tree(x,y,size,seed){
 const a=rng(seed);r(x-3,y-size,7,size,'#523d45');r(x-1,y-size,2,size,'#996147');
 for(let j of [-1,1])line(x,y-26,x+17*j,y-size+7,'#583f49',3)
 for(let i=0;i<54;i++){
  const X=x+(a()-.5)*46,Y=y-size-a()*38;
  oval(X,Y,9,7,'#27545a');oval(X-1,Y-3,9,7,'#357467');oval(X-3,Y-5,7,4,a()>.5?'#6da455':'#508c59');
  r(X-7,Y-7,5,2,'#9bbe59')
 }
}
function plant(x,y,h=12){
 r(x-7,y,15,2,'#0002');box(x-4,y-8,9,9,'#d77648');r(x-2,y-6,2,5,'#ffa75b');box(x-5,y-9,11,4,'#f19b57');
 r(x,y-h-7,1,h,teal);
 for(let i=0;i<6;i++){const Y=y-10-i*h/6,dx=(i%2?1:-1)*(4-i%3);line(x,Y+2,x+dx,Y-2,'#24624f',2);r(x+dx-2,Y-3,5,3,i%2?'#36935b':'#73ae46');r(x+dx-1,Y-4,4,1,'#a9cf61')}
}
function desk(x,y,w){
 r(x-2,y,w+4,2,'#0002');box(x+2,y-13,w-4,14,wood,edge);r(x+6,y-10,w-12,10,'#874c45');box(x,y-14,w,5,oak,edge);r(x+1,y-13,w-2,1,'#ffdc89');
 for(let X of [x+3,x+w-7])r(X,y-9,4,9,'#b16944')
}
function monitor(x,y,on=true){
 r(x-4,y-1,9,1,ink);r(x-1,y-4,3,4,dark);box(x-8,y-14,17,12,dark);r(x-6,y-12,13,8,on?'#316483':'#524c68');
 if(on){for(let j=0;j<3;j++)r(x-5,y-11+2*j,[8,5,9][j],1,j===1?'#fed87b':glass);r(x+5,y-4,1,1,'#a9e064')}
}
function pile(x,y,n){for(let i=0;i<Math.min(10,Math.ceil(n));i++){let X=x+i%3; r(X,y-2-i*2,10,2,i%3?paper:'#ffc25c');r(X+1,y-1-i*2,10,1,'#b4866a')}}
function mug(x,y){r(x,y-5,5,5,'#ffede1');box(x+4,y-4,3,3,wood,paper);r(x+1,y-5,3,1,edge);r(x+1+Math.sin(time*2),y-10,1,3,'#fff9')}
function shelf(x,y,w,h){
 box(x,y,w,h,edge);let a=rng(x+42);
 for(let j=0;j<h-11;j+=11){r(x+1,y+j+1,w-2,10,'#633e3c');for(let k=2;k<w-3;k+=3){let b=Math.floor(5+4*a());r(x+k,y+j+10-b,2,b,['#6db9ae','#cf6749','#e89a52','#e6d396','#606690'][Math.floor(a()*5)]);r(x+k,y+j+9-b,2,1,paper)}r(x+1,y+j+11,w-2,1,oak)}
}
function windowPane(x,y,w){
 box(x-1,y-1,w+2,32,'#587092');r(x+1,y+1,w-2,28,'#ace4ed');r(x+1,y+16,w-2,12,'#81b6c7');
 let a=rng(x+5);
 for(let i=1;i<w-6;i+=5){let h=5+Math.floor(a()*11);r(x+i,y+29-h,5,h,'#6198ac');r(x+i+1,y+31-h,2,2,'#d9e6cd')}
 for(let i=7;i<w-5;i+=17)line(x+i,y+3,x+i-5,y+11,'#d5f5eb',2);
 for(let i=0;i<w;i+=15)r(x+i,y,2,30,'#5e6481');
 r(x,y+10,w,2,'#647690');r(x-2,y+30,w+4,2,paper);r(x-2,y+32,w+4,1,'#0004');
 for(let i=0;i<3;i++)r(x,y+i*2,w,1,'#fff4ce')
}
function board(x,y,w,mapped){
 box(x,y,w,24,paper,'#744951');r(x+3,y+3,w-6,2,teal);
 for(let j=0;j<3;j++){r(x+4,y+8+j*4,w/2-j*2,1,'#9d8b82');r(x+w-11,y+8+j*4,6,3,['#dc7d61','#80ba95','#ecb949'][j])}
 if(mapped){line(x+3,y+18,x+w-3,y+7,'#c75642',2);r(x+4,y+16,5,5,'#45856a')}
}
function room(i,s){
 const wall=['#d4aa82','#9bc3ae','#8bbacd','#e6b57e','#efba82','#b3c993'][i];
 r(0,0,136,78,wall);r(0,0,136,7,'#0002');r(0,7,136,5,'#0001');r(0,44,136,13,'#0001');r(0,55,136,3,'#694d54');
 r(0,58,136,20,['#be7857','#a56954','#597c9a','#b87556','#cf895a','#a67957'][i]);for(let y=59;y<78;y+=5){r(0,y,136,1,'#321d3b22');for(let x=y%3*8;x<136;x+=27)r(x,y,1,5,'#35244b22')}
 r(0,0,3,78,'#0002');r(133,0,3,78,'#0002');
 for(let x of [13,102]){r(x+8,0,1,7,dark);r(x,6,18,3,dark);r(x+1,8,16,2,'#fff8b8');r(x+3,10,12,1,'#fff6bf')}
 if(i===0){shelf(5,17,27,40);windowPane(39,17,42);board(95,20,31,s.flags.map);desk(14,64,48);monitor(34,50);pile(47,50,1+s.reviews/2);desk(85,63,40);pile(88,49,s.reviews);monitor(111,49)}
 if(i===1){windowPane(8,16,32);windowPane(96,16,32);board(48,18,40,s.flags.map);plant(12,63,21);plant(123,63,20);for(let x of [40,64,88])box(x,45,12,12,'#546879');desk(29,65,79);r(30,47,77,6,oak);pile(43,51,s.tasks.length+1);mug(88,50);r(63,48,12,4,paper)}
 if(i===2){windowPane(28,17,51);box(88,16,39,23,dark);for(let j=0;j<10;j++){let h=(j*7+Math.floor(time))%13;r(92+j*3,36-h,2,h,j<7?glass:'#ffbe73')}
 box(5,23,17,36,ink);for(let j=0;j<6;j++){r(7,25+j*5,13,4,'#525673');r(9,26+j*5,2,1,(j+Math.floor(time*3))%3?'#89e6b3':'#f69657')}
 desk(26,63,86);monitor(40,49);monitor(58,49,s.mode!=='retired');monitor(94,49,s.mode!=='retired');if(Sim.active(s)){r(6,24,15,2,'#aff963');r(94,39,26,2,'#aff963')};mug(75,49);plant(124,63,12)}
 if(i===3){windowPane(6,16,49);windowPane(76,16,50);desk(10,65,50);desk(73,65,52);monitor(23,51);monitor(91,51);pile(43,51,s.queue/6);pile(107,51,s.queue/9);if(s.exceptions)pile(30,51,s.exceptions);if(s.flags.pivot){box(53,32,20,10,teal);r(57,36,11,2,paper);r(66,34,2,6,paper)};mug(75,51);plant(65,61,11)}
 if(i===4){r(38,31,93,24,'#fbe4b2');for(let j=0;j<16;j++)r(39+6*j,31,1,24,'#c8a786');for(let j=0;j<4;j++)r(38,31+j*6,93,1,'#c8a786');
 box(7,20,23,40,'#d1e5dc');r(8,35,21,1,dark);r(24,38,2,8,teal);r(12,24,7,6,'#f79569');
 for(let j=0;j<3;j++){box(37+j*19,15,19,14,oak,edge);r(51+j*19,23,2,2,edge)}
 windowPane(99,14,27);desk(36,60,95);box(45,30,17,16,dark);r(47,32,12,4,'#8eb5b9');mug(51,46);mug(71,46);plant(113,46,7);desk(16,73,37);mug(24,59)}
 if(i===5){windowPane(7,16,46);board(60,20,26,true);shelf(100,18,28,38);box(9,46,45,19,'#408681');box(13,49,18,10,'#76b7a0');box(32,49,18,10,'#76b7a0');r(10,59,43,4,'#346573');desk(65,66,45);pile(76,52,2);mug(98,52);plant(121,68,19)}
}
function person(i,x,y,walk=false){
 const [, , ,coat,hair,face]=staff[i];let q=walk?Math.round(Math.sin(time*11)):0;
 c.save();c.translate(Math.round(x),Math.round(y));oval(0,0,8,1,'#20193355');
 r(-5,-7,4,7+q,ink);r(1,-7,4,7-q,ink);r(-6,-2+q,5,2,dark);r(1,-2-q,5,2,dark);
 c.translate(0,-Math.abs(q));box(-6,-14,12,10,coat);r(-2,-13,4,3,paper);r(-1,-11,2,5,'#253354');r(2,-9,2,3,paper);
 for(let j of [-1,1]){r(j*6-1,-12+q*j,3,6,ink);r(j*6,-12+q*j,1,4,coat);r(j*6-1,-8+q*j,3,3,face)}
 if([0,2,5,7].includes(i))box(-8,-22,16,11,hair);
 box(-7,-24,14,11,hair);r(-5,-21,10,8,face);r(-4,-13,8,1,face);r(-6,-22,12,3,hair);r(-7,-24,13,3,hair);r(-5,-26,9,3,hair);r(-4,-25,6,1,'#ffffff44');
 if(i%2)r(-5,-20,4,2,hair);else r(2,-20,4,2,hair);
 if([0,5,8].includes(i))r(-8,-27,6,6,hair);if(i===5){r(1,-27,6,4,hair);r(-6,-23,12,1,'#ffc169')}
 if([0,4,6].includes(i)){r(-5,-18,10,2,ink);r(-4,-17,3,1,glass);r(1,-17,3,1,glass)}
 for(let j of [-3,2])r(j,-18,1,(time+i)%4<.13?1:2,ink);r(-1,-14,2,1,'#a45544');
 if([1,6].includes(i))r(-4,-14,8,2,hair);
 c.restore()
}
const origin=i=>[32+i%3*140,81+Math.floor(i/3)*86];
function bird(x,y){r(x-4,y-5,8,5,ink);r(x+1,y-8,4,5,ink);r(x+5,y-6,3,1,oak);r(x-6,y-6,6,3,paper);r(x+3,y-7,1,1,'white');r(x-2,y,1,2,ink);r(x+2,y,1,2,ink)}
function roof(){
 r(26,71,428,184,ink);r(27,73,426,180,'#874846');r(30,78,420,174,'#d28352');
 for(let y of [76,162,248]){r(25,y-3,430,9,ink);r(25,y-2,430,4,'#aa5950');r(25,y-2,430,2,'#f5b77b');r(28,y+2,424,2,'#663244')}
 for(let x of [28,168,308,448]){r(x,81,4,164,'#623947');r(x+1,81,2,164,'#b56548')}
 for(let x of [60,81,364]){box(x,57,20,15,'#a3afac');for(let j=0;j<4;j++)r(x+3,60+j*2,14,1,'#515367');r(x-1,56,22,2,'#eee0ba')}
 for(let x of [135,162,314]){r(x+8,65,3,9,ink);box(x,61,25,9,'#395984');r(x+1,64,23,1,'#81afc8');for(let j=0;j<4;j++)r(x+3+j*6,62,1,7,'#72abc9')}
 r(410,33,2,40,dark);for(let i=0;i<3;i++)r(400+i*3,39+i*6,22-i*6,1,ink);
 r(410,32,2,2,Math.floor(time*2)%2?paper:'#e34e50');bird(115,70);bird(393,70)
}
function car(x,y,col){r(x-1,y,38,2,'#25263d');box(x,y-10,37,10,col);box(x+6,y-16,22,9,col);r(x+9,y-14,7,5,glass);r(x+18,y-14,8,5,glass);r(x+4,y-8,30,2,col);for(let b of [7,29]){oval(x+b,y,4,4,ink);r(x+b-1,y-1,3,3,'#adbec0')}r(x+33,y-8,3,3,paper)}

// Animate the last two room assignments without consuming any model randomness.
// The cutaway uses a front walkway on each storey and the right service core.
const places=new Map();
let priorDay=0,priorWorld;
function travel(s,j,room,x,y,t,still){
 const old=places.get(j),snap=still||!old||old.day+1<s.day;
 if(snap||old.room!==room){
  const from=snap?[x,y]:[old.x,old.y],path=[from];
  if(!snap){
   if((from[1]<160)!==(y<160))path.push([441,from[1]],[441,y]);
   path.push([x,y]);
  }
  places.set(j,{day:s.day,room,x,y,path,start:t});
 }
 const route=places.get(j);route.day=s.day;
 let distance=(t-route.start)*190;
 for(let k=1;k<route.path.length;k++){
  const [ax,ay]=route.path[k-1],[bx,by]=route.path[k],len=Math.hypot(bx-ax,by-ay);
  if(distance<len){
   const f=distance/len;
   return {j,x:ax+f*(bx-ax),y:ay+f*(by-ay)}
  }
  distance-=len
 }
 route.x=x;route.y=y;route.path=[[x,y]];return null
}
function letter(x,y,colour){
 box(x,y,10,7,colour);line(x,y,x+4,y+3,wood);line(x+9,y,x+4,y+3,wood)
}

function draw(canvas,s,t,hover,still=false){
 if(priorWorld!==s||priorDay>s.day||still)places.clear();
 priorDay=s.day;priorWorld=s;
 c=canvas.getContext('2d');time=t;c.imageSmoothingEnabled=false;landscape(t,s);roof();
 const hits=[],moving=[];
 for(let i=0;i<6;i++){
  let [x,y]=origin(i);c.save();c.translate(x,y);c.beginPath();c.rect(0,0,136,78);c.clip();room(i,s);
  let group=s.people.map((p,j)=>p.room===i?j:-1).filter(j=>j>=0);
  if(i===5){person(7,24,70);if(s.flags.listen)person(4,44,72)}
  group.forEach((j,n)=>{
   const roaming=((t+j*4)%17),walking=roaming<4&&group.length<=2;
   let X=group.length===1?[74,63,79,46,84,85][i]:(i===5?60:18)+((i===5?58:100)/(group.length-1))*n;
   if(walking)X+=Math.sin(roaming*Math.PI/4)*(X>68?-18:18);
   const Y=70+3*(n%2);
   const path=travel(s,j,i,x+X,y+Y,t,still);
   if(path){moving.push(path);return}
   person(j,X,Y,walking);hits.push({x:x+X,y:y+Y,j});
   if(s.people[j].busy!=='At work'&&s.people[j].busy!=='Comparing notes'){
    const height=Y-10+Math.round(Math.sin(t*4+j));
    box(X+1,height,8,7,paper);r(X+3,height+2,4,1,teal);r(X+3,height+4,3,1,teal)
   }
   if(s.people[j].busy!=='At work'||(j===scenarios[s.scenario].lead&&s.day<3)||((Math.floor(t/5)+1)%9===j)){
    let Yb=Y-41+Math.round(Math.sin(t*3));box(X-8,Yb,17,11,j===scenarios[s.scenario].lead?'#ffd45a':paper);r(X-2,Yb+10,4,2,paper);r(X-2,Yb+12,2,1,paper);
    for(let k=-4;k<=4;k+=4)r(X+k-1,Yb+5-(Math.floor(t*4+j)%3===k/4+1?1:0),2,2,ink)
   }
  });
  if(hover===i){r(0,0,136,78,'#ffef8622');for(let x of [0,134])r(x,0,2,78,'#ffe279');r(0,76,136,2,'#ffe279')}
  c.restore()
 }
 for(let i=0;i<Math.min(6,s.tasks.length+s.reviews/4);i++){
  const p=(t*.13+i*.29)%1,dest=(s.tasks[i]?.room??0)%3;
  const x=100+(dest||-1)*140*(dest?p:1-p),y=162+Math.sin(p*6.28)*2;
  letter(x+(!dest?140:0),y-3,s.tasks[i]?.wait?'#ff9767':paper)
 }
 for(const traveller of moving){
  person(traveller.j,traveller.x,traveller.y,true);
  letter(traveller.x+1,traveller.y-11,'#ffdb85');
  hits.unshift(traveller)
 }
 for(let x of [0,480])tree(x,264,67,x+5);
 for(let i=0;i<14;i++){let x=i<7?i*11:480-(i-7)*11;oval(x,259,11,6,'#336551');oval(x,256,10,5,'#61a550');r(x-4,254,4,2,'#b6d65b');r(x,257,2,2,'#ffd96a')}
 for(let x of [91,371]){r(x,251,3,14,dark);r(x+21,251,3,14,dark);for(let j=0;j<3;j++)r(x-3,250+j*4,30,3,wood)}
 for(let i=0;i<6;i++){
  const tasks=s.tasks.filter(t=>t.room===i);
  if(!tasks.length)continue;
  const [x,y]=origin(i);
  // Each room's tray shows pending work even when its owner is elsewhere.
  box(x+106,y+67,27,10,dark);
  tasks.slice(0,3).forEach((task,k)=>letter(x+108+k*7,y+67-(task.wait?3:0),task.wait?'#ff8465':'#ffdb85'));
 }
 if(s.flags.blanket)for(let i=0;i<3;i++)pile(299+i*5,141,2+i*2);bird(316+Math.floor(Math.sin(t*.6)*6),272);car((t*23+87)%560-42,291,'#c95548');car((t*31+435)%560-42,304,'#3f93a2');
 return hits
}
function portrait(canvas,j){c=canvas.getContext('2d');c.clearRect(0,0,32,32);c.save();c.translate(16,41);c.scale(1.4,1.4);person(j,0,0);c.restore()}
return {draw,portrait,origin}
})();
