const DAD={coat:'#3f5f7a',trim:'#2f4a60',hair:'s',hc:'#8a8590',skin:'#b9825c',leg:'#222a40'},SIS={coat:'#2b978f',trim:'#23817b',hair:'bun',hc:'#2a1a18',skin:'#c98a62',leg:'#3a2440'};
const rect=(c,x,y,w,h,f,d=10,e)=>cut(c,()=>c.rect(x,y,w,h),f,d,e);
function room(c,wall,stripe,floor){c.fillStyle=wall;c.fillRect(-500,-500,2100,3000);c.fillStyle=stripe;for(let i=-5;i<20;i++)c.fillRect(i*96,-500,40,1920);rect(c,-500,1400,2100,1100,floor,16);rect(c,-500,1385,2100,30,'#f7e6c8',5);c.strokeStyle='rgba(20,8,10,.35)';c.lineWidth=4;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-500,1470+i*90);c.lineTo(1600,1470+i*90);c.stroke()}}
function clock(c,x,y,r,a){cut(c,()=>c.arc(x,y,r+18,0,TAU),'#8a5a38',16);cut(c,()=>c.arc(x,y,r,0,TAU),'#fbf0d9',5);for(let i=0;i<12;i++)dot(c,x+cos(i*PI/6)*r*.82,y+sin(i*PI/6)*r*.82,5,'#1b1633');c.strokeStyle='#1b1633';c.lineCap='round';[[a,.72,8],[a/12-1,.48,12]].forEach(([q,l,w])=>{c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(q-PI/2)*r*l,y+sin(q-PI/2)*r*l);c.stroke()});dot(c,x,y,10,'#c8402f')}
const nameTag=(c,x,y)=>{rect(c,x-62,y,124,48,'#fbf0d9',6);c.strokeStyle='#4a2230';c.lineWidth=4;c.beginPath();c.moveTo(x-46,y+30);for(let i=0;i<=8;i++)c.quadraticCurveTo(x-46+i*11+5,y+(i%2?36:10),x-46+i*11+10,y+28);c.stroke()};
function hook(c,x,y,coat,sway=0){rect(c,x-90,y-14,180,28,'#6b4334',8);dot(c,x,y+4,13,'#ffd070');nameTag(c,x,y-78);if(coat)at(c,x,y+10,sway,1,1,()=>{cut(c,P(c,[[-22,0],[22,0],[66,60],[100,330],[-96,330],[-64,60]]),'#f2b92c',14);cut(c,P(c,[[-8,20],[8,20],[14,330],[-4,330]]),'#cf9418',2,0);cut(c,P(c,[[-64,60],[-108,250],[-78,262],[-40,90]]),'#e0a824',6);cut(c,P(c,[[64,60],[112,250],[82,262],[40,90]]),'#e0a824',6)})}
function stairs(c){const p=[[700,1400]];for(let i=0;i<8;i++){p.push([700+i*62,1400-(i+1)*72]);p.push([700+(i+1)*62,1400-(i+1)*72])}p.push([1300,824],[1300,1400]);cut(c,P(c,p),'#8a5a38',20);for(let i=0;i<8;i++){rect(c,696+i*62,1400-(i+1)*72,74,16,'#c99a6b',5);rect(c,724+i*62,1400-(i+1)*72-190,12,190,'#4a2b1e',5)}c.strokeStyle='#4a2b1e';c.lineWidth=22;c.beginPath();c.moveTo(690,1140);c.lineTo(1210,540);c.stroke()}
function photo(c,x,y,her,z=1){at(c,x,y,(rnd(x)-.5)*.06,z,z,()=>{rect(c,-92,-112,184,224,'#c99a4a',12);rect(c,-74,-94,148,188,'#dfc9a0',3,0);c.save();c.beginPath();c.rect(-74,-94,148,188);c.clip();[[ -42,MOM],[0,DAD],[44,SIS]].forEach(([q,p],i)=>person(c,q,120+(i==1?-14:4),{...p,sit:1,z:.45}));c.globalAlpha=her;person(c,6,170,{...HER,z:.45,sit:1});c.restore()})}
function hall(c,s,o={}){room(c,'#6f3340','#7d3c49','#4b1f28');stairs(c);clock(c,190,720,110,o.ca??s.st*.4);photo(c,420,760,1,.8);photo(c,640,690,1,.7);if(o.hook!==false)hook(c,o.hx??470,1000,o.coat,sin(s.st*1.3)*.015)}
function chair(c,x,y,z=1){at(c,x,y,0,z,z,()=>{rect(c,-72,-250,18,250,'#8a5a38',7);rect(c,54,-250,18,250,'#8a5a38',7);rect(c,-72,-250,144,34,'#a06c44',7);rect(c,-72,-180,144,22,'#a06c44',5);rect(c,-84,-80,168,30,'#a06c44',9)})}
const FAM=[[170,MOM],[405,DAD],[640,SIS]];
// turn: 0 backs, 1 faces (blank)
function kitchen(c,s,o={}){room(c,'#35505c','#3e5d69','#22343d');rect(c,130,540,230,300,'#f7e6c8',14);rect(c,150,560,190,260,'#161c44',3,0);dot(c,295,630,30,'#ffe3a0');clock(c,790,660,92,o.ca??0);
 cut(c,()=>c.arc(515,480,66,PI,TAU),'#ffd070',22);rect(c,508,-300,14,720,'#1b2c34',4);c.save();const g=c.createRadialGradient(515,520,20,515,900,700);g.addColorStop(0,'rgba(255,208,112,.34)');g.addColorStop(1,'rgba(255,208,112,0)');c.fillStyle=g;c.fillRect(-300,200,1700,1500);c.restore();
 const t=o.turn||0,face=t>.5,sq=max(.08,abs(cos(t*PI)));FAM.forEach(([x,p],i)=>{if(!face)0;at(c,x,1390,0,sq,1,()=>person(c,0,0,{...p,sit:1,z:1.05,back:!face,blank:face,tilt:face?sin(s.st*.7+i*2)*.06:0}));if(!face)chair(c,x,1390)});chair(c,900,1390);
 if(face){rect(c,30,1240,800,54,'#fbf0d9',18);cut(c,P(c,[[50,1290],[810,1290],[840,1520],[20,1520]]),'#efdcb8',12)}}
const G=[];const shots=[];const VO=[];const S=(d,f,vo=[],gl=[])=>{const a=shots.reduce((q,s)=>q+s.d,0);shots.push({a,d,f});vo.forEach(v=>VO.push([v[0],a+v[1]]));gl.forEach(g=>G.push([a+g[0],g[1],g[2]]))};
const cam=(c,z,x,y)=>{c.translate(W/2,H/2);c.scale(z,z);c.translate(-x,-y)};
const run=(c,s,x,o={})=>person(c,x,o.y??GY+40,{...HER,walk:1,ph:s.u*18,rot:.1,z:1.1,...o});
// 1 hiding
S(4.6,(c,s,u)=>{const v=min(s.u,3);s.scroll=v*420-60*v*v;cam(c,1.08+u*.015,540,1010);land(c,s);door(c,700+(1260-540)-s.scroll,s,{});run(c,s,330,{walk:s.u<3,face:s.u>1.2&&s.u<2.2?-1:1,wide:1,rot:s.u<3?.1:0});fore(c,s)},[['a1',1.6]],[[0,.25,.5]]);
// 2 opens, steps in
S(5.6,(c,s,u)=>{const k=seg(u,3,5.4);cam(c,mix(1.2,3.1,k),mix(560,700,k),mix(1040,1100,k));land(c,s);const o=seg(s.u,.6,1.5);const L=layer('hl',DW*3,DH*3),i=L.getContext('2d');i.setTransform(1,0,0,1,0,0);i.scale(.83,.83);i.translate(0,100);hall(i,s,{});const e=seg(s.u,3,4.4);door(c,700,s,{open:o,scr:o?L:null,in:e>.05?c=>person(c,mix(-130,0,e),0,{...HER,walk:e<1,ph:s.u*11,z:mix(1,.7,e)}):null});if(e<=.05)person(c,mix(400,500,seg(s.u,0,.6)),GY+34,{...HER,z:1,arm:-1.4*seg(s.u,.2,.6),wide:s.u>1.5});fore(c,s)},[['a2',.6]],[[5.3,.3,.7]]);
// 3 the hall
S(6.6,(c,s,u)=>{const x=u<2?190:u<3.6?800:470,y=u<2?760:u<3.6?1000:980;cam(c,(u<2?1.9:u<3.6?1.35:1.9)+(u%2)*.03,x,y);hall(c,s,{});person(c,u<3.6?350:300,1450,{...HER,z:1.2,wide:u>4})},[['a3',.5]],[[2,.15,.35],[3.6,.15,.35]]);
// 4 the argument
S(5,(c,s,u)=>{cam(c,1.05+u*.03,540,1050);room(c,'#c9874f','#d5945a','#7a4a2c');clock(c,540,700,90,s.st*.2);const g=s.u>2.9;person(c,g?mix(330,-250,seg(s.u,2.9,4.4)):330,1450,{...HER,z:1.45,face:g?-1:1,walk:g,ph:s.u*12,sad:1,arm:g?undefined:-1.6+sin(s.st*4)*.5});person(c,770,1450,{...SIS,z:1.45,face:-1,sad:1,arm:s.u<2.9?-1.6+sin(s.st*4+3)*.5:.05,shut:s.u>3.6})},[['b1',.5]],[[0,.2,.4],[4.4,.2,.6]]);
// 5 tomorrow
S(5.2,(c,s,u)=>{cam(c,1+u*.025,540,960);room(c,'#2f3566','#373e73','#1d2147');const n=floor(max(0,s.u-.6)*4);rect(c,250,600,580,720,'#fbf0d9',26);rect(c,250,600,580,150,'#c8402f',6);[330,750].forEach(x=>rect(c,x-12,560,24,100,'#c99a4a',7));c.fillStyle='#1b1633';c.font='330px Lilita';c.textAlign='center';c.textBaseline='middle';c.fillText(String(1+n%31),540,1040);c.font='70px Lilita';c.fillStyle='#fbf0d9';c.fillText('TOMORROW',540,680);for(let i=0;i<min(9,n);i++){const q=max(0,s.u-.6-i*.25);at(c,540+(rnd(i)-.5)*900*q,1050+q*q*420,(rnd(i+5)-.5)*3*q,.55,.55,()=>rect(c,-200,-200,400,400,'#efdcb8',20))}},[['b2',.6]],[[0,.2,.3]]);
// 6 hello
S(7.6,(c,s,u)=>{cam(c,1.25+seg(u,4.5,7.4)*.5,mix(540,800,seg(u,4.5,7.4)),1050);hall(c,s,{hx:330});rect(c,720,760,250,640,'#f7e6c8',16);rect(c,742,782,206,618,'#1a1320',3,0);const o=seg(s.u,4.6,5.6);c.save();c.beginPath();c.rect(742,782,206,618);c.clip();c.globalAlpha=o;c.fillStyle='#ffd070';c.fillRect(742,782,206,618);c.globalAlpha=1;c.restore();person(c,mix(420,610,seg(s.u,5.4,7.4)),1450,{...HER,z:1.2,walk:s.u>5.4&&s.u<7.4,ph:s.u*9,wide:s.u>4.4,face:1,arm:s.u<1.6?-1.9:undefined})},[['c1',.5],['c2',2],['c3',5.6]],[[5.5,.3,.6]]);
// 7 four chairs
S(8.2,(c,s,u)=>{const x=u<3?540:u<4.1?170:u<5.2?405:u<6.3?640:540;cam(c,u<3?1.0+u*.03:u<6.3?2.1:1.1,x,u<3?1010:u<6.3?1190:1060);kitchen(c,s,{turn:0})},[['d1',.5]],[[0,.3,.9],[3,.12,.3],[4.1,.12,.3],[5.2,.12,.3]]);
// 8 you're late
S(3.2,(c,s,u)=>{cam(c,1.15+u*.06,540,1080);kitchen(c,s,{turn:0});person(c,930,1560,{...HER,z:1.5,wide:1,face:-1,rot:.01})},[['d2',.9]],[[.9,.35,.7]]);
// 9 clock backward
S(4.2,(c,s,u)=>{cam(c,3+u*.25,790,660);kitchen(c,s,{ca:-s.u*s.u*2.2})},[['d3',.5]],[[3.9,.3,.6]]);
// 10 photographs
S(5.4,(c,s,u)=>{cam(c,1+u*.035,540,1000);room(c,'#6f3340','#7d3c49','#4b1f28');const f=k=>1-seg(s.u,1.6+k*.5,3.4+k*.5);photo(c,330,780,f(0),2);photo(c,770,1000,f(1),1.7);photo(c,360,1300,f(2),1.55)},[['d4',.6]],[[4.6,.3,.7]]);
// 11 please turn around
S(4.4,(c,s,u)=>{cam(c,1.05+u*.07,500,1100);kitchen(c,s,{turn:0});person(c,880,1570,{...HER,z:1.5,sad:1,face:-1,arm:-1.2,tilt:.08})},[['e1',.6]]);
// 12 turning
S(4.4,(c,s,u)=>{cam(c,1.2+u*.03,405,1140);kitchen(c,s,{turn:.5*seg(u,.5,2.4)+.5*seg(u,3,3.15)})},[['e2',.4]],[[3.0,.5,1.15]]);
// 13 no faces
S(5.2,(c,s,u)=>{const x=u<1.6?170:u<3?640:405;cam(c,u<3?2.6+u*.1:mix(2.2,4.2,seg(u,3,5.2)),x,u<3?1060:1070);kitchen(c,s,{turn:1})},[['e3',.5]],[[1.6,.2,.6],[3,.2,.6]]);
// 14 cannot remember
S(5.2,(c,s,u)=>{cam(c,1.05+u*.04,540,1000);c.fillStyle='#1a1630';c.fillRect(-300,-300,1700,2600);[[300,720,MOM],[780,900,DAD],[360,1270,SIS]].forEach(([x,y,p],i)=>{const k=seg(s.u,.5+i*.9,1.6+i*.9);at(c,x,y+sin(s.st+i*2)*12,(i-1)*.08,1,1,()=>{rect(c,-150,-170,300,340,'#fbf0d9',20);c.save();c.beginPath();c.rect(-130,-150,260,300);c.clip();c.fillStyle='#8a86a8';c.fillRect(-130,-150,260,300);person(c,-5,560,{...p,sit:1,z:1.75,blank:k>.5});c.restore()})})},[['f1',.6]],[[1,.2,.5],[1.9,.2,.5],[2.8,.2,.5]]);
// 15 run for the door
S(5.8,(c,s,u)=>{cam(c,1.15+seg(u,2.4,5)*.6,mix(560,480,seg(u,2.4,5)),1060);hall(c,s,{ca:-s.st*3});const x=mix(1150,690,seg(s.u,0,2.2));run(c,s,x,{y:1460,walk:s.u<2.2,face:-1,wide:1,z:1.3,rot:s.u<2.2?-.1:0})},[['f2',.5]],[[0,.3,.7],[2.4,.3,.8]]);
// 16 her coat
S(5.4,(c,s,u)=>{cam(c,u<1.2?1.5:2+seg(u,3.2,5.4)*.5,470,u<1.2?1060:1130);hall(c,s,{coat:u>=1.2,ca:-s.st*3});const k=seg(s.u,3.2,4.6);if(u>=3.2){person(c,720,1470,{...HER,coat:'#b9b4c4',trim:'#99949f',hc:'#8f8a98',leg:'#77727f',skin:'#f7f1e4',z:1.35,face:-1,blank:k>.6,wide:1})}else person(c,720,1470,{...HER,z:1.35,face:-1,wide:1})},[['f3',1.3]],[[1.2,.35,1],[4.4,.4,.8]]);
// 17 the real house: phone
S(7.4,(c,s,u)=>{cam(c,1.1+u*.025,540,1060);room(c,'#c9a35f','#d4b06c','#6b4a30');rect(c,120,560,250,330,'#f7e6c8',14);rect(c,142,582,206,286,'#2a3670',3,0);rect(c,190,1140,300,40,'#8a5a38',12);[210,450].forEach(x=>rect(c,x,1180,22,230,'#6b4334',7));
 const up=s.u>3.6,j=!up&&s.u%1.3<.8?sin(u*75)*.07:0;rect(c,260,1090,170,52,'#c8402f',10);at(c,up?mix(345,690,seg(s.u,3.6,4.3)):345,up?mix(1068,985,seg(s.u,3.6,4.3)):1068,up?-1.1*seg(s.u,3.6,4.3):j,1,1,()=>{rect(c,-105,-20,210,40,'#e2502c',10);[-85,85].forEach(x=>cut(c,()=>c.arc(x,8,36,0,TAU),'#e2502c',8))});
 person(c,mix(1150,720,seg(s.u,1.2,3.4)),1450,{...SIS,z:1.45,face:-1,walk:s.u>1.2&&s.u<3.4,ph:s.u*10,arm:up?-2.2:undefined})},[['g1',.7]],[[0,.2,.4]]);
// 18 static and one word
S(8.6,(c,s,u)=>{cam(c,2+seg(u,4,8.4)*1.2,720,1000);room(c,'#c9a35f','#d4b06c','#6b4a30');person(c,720,1450,{...SIS,z:1.45,face:-1,wide:s.u>5.6,sad:1,arm:-2.2});at(c,690,985,-1.1,1,1,()=>{rect(c,-105,-20,210,40,'#e2502c',10);[-85,85].forEach(x=>cut(c,()=>c.arc(x,8,36,0,TAU),'#e2502c',8))});
 c.strokeStyle='#8ff0d8';c.lineWidth=6;c.beginPath();const amp=10+(s.u>5.9&&s.u<7?70:14*seg(s.u,.5,1));for(let x=430;x<=1010;x+=9)c.lineTo(x,830+(rnd(x+floor(u*24))-.5)*amp*2);c.stroke()},[['g2',.5],['sorry',6.1]],[[.5,.3,.6],[6,.6,.9]]);
// 19 the empty hall
S(8.4,(c,s,u)=>{cam(c,1.7-seg(u,0,5)*.65,540,mix(1150,1040,seg(u,0,5)));hall(c,s,{coat:1,hook:true,ca:-s.st*.2});at(c,640,1440,-.35,1.5,1.5,()=>{cut(c,()=>{c.moveTo(-150,0);c.quadraticCurveTo(-110,-130,30,-138);c.quadraticCurveTo(170,-130,210,0);for(let i=0;i<4;i++)c.quadraticCurveTo(165-i*90,-30,120-i*90,0);c.closePath()},'#c8402f',14);rect(c,26,0,8,110,'#5a3523',4)});
 if(s.u>5.6)door(c,880,s,{z:.95,open:.25*seg(s.u,6.4,7.4),teal:1})},[],[[5.6,.4,1],[7.6,.4,.9]]);
const CAP={a1:['She only wanted|somewhere to hide.'],a2:['So she opened|the red door...','...and stepped into|her own front hall.'],a3:['The same clock.|The same stairs.','The same coat hook,|with her name on it.'],b1:['She had not been home|in six years.','Not since|the argument.'],b2:['She always meant|to say sorry.','She always said...|tomorrow.'],c1:['“Hello?”'],c2:['And from the kitchen,|her sister answered.'],c3:['“In here.”'],d1:['There were four chairs|at the table.','Her mother.|Her father.','Her sister.|All facing the wall.'],d2:['“You’re late.”'],d3:['She looked at the clock.|It was running backward.'],d4:['She looked at|the photographs.','In every one,|she was fading.'],e1:['“Turn around. Please.','I came to say sorry.”'],e2:['And slowly,|all of them turned.'],e3:['They had no faces.','Only paper,|smooth and white.'],f1:['She had been gone|so long...','...that she could not|remember them.'],f2:['She ran for the door.','But there was only a hook,|with her name on it.'],f3:['And her coat was|already hanging there.'],g1:['Far away, in the real house,|a phone began to ring.','Her sister|picked it up.'],g2:['There was no voice.|Only static...','...and one word,|that sounded like sorry.'],sorry:['“...sorry.”']};
