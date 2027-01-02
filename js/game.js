import {createPhysics} from './physics.js';
import {line} from './terrain.js';
import {asks,JUMPS,GATE,HALF,STATIONS,trees,rocks,stars,flags} from './world.js';
export const DT=1/120;
export function createBus(){const m={};return{on:(e,f)=>(m[e]??=[]).push(f),emit:(e,d)=>m[e]?.forEach(f=>f(d))}}
export function createGame(terrain){
 const bus=createBus(),S={mode:'title',clock:0,pos:{x:0,y:0,z:0},vel:{x:0,y:0,z:0},dir:0,edge:0,slip:0,air:false,airT:0,spin:0,flip:0,grab:null,speed:0,alt:0,score:0,points:0,taken:new Set(),marks:Array(8).fill(0),pts:Array(8).fill(0),mark:0,mult:1,zone:'ridge',aval:null,whale:null,result:null};
 const phys=createPhysics(S,bus,terrain);let turned=0,last=0;
 bus.on('land',()=>{if(S.safe){const half=Math.floor((turned+.5)/Math.PI);if(half){S.points+=half*100;bus.emit('bonus',half*100)}turned=0}});let grabbed=false;
 bus.on('land',()=>{if(grabbed){grabbed=false;S.points+=50;bus.emit('bonus',50)}});bus.on('crash',()=>grabbed=false);
 return{S,bus,reset(){phys.reset();S.mode='run';S.clock=0;S.station=0;S.score=0;S.points=0;S.taken=new Set();S.safe=false;S.marks=Array(8).fill(0);S.pts=Array(8).fill(0);S.mark=0},unread(){if(S.mode!=='read')return;const to=Math.atan2(line(-S.pos.z+12)-S.pos.x,12);S.mode='run';S.dir=to;S.vel={x:Math.sin(to)*8,y:0,z:-Math.cos(to)*8}},answer(ok){if(ok){S.score++;S.marks[S.station]++}},resume(){S.station++;S.mode='run';S.vel={x:0,y:0,z:-9};S.dir=0},step(input){if(S.mode!=='run'&&S.mode!=='crash')return;S.clock+=DT;phys.step(DT,input);
  if(S.safe&&S.air)turned+=Math.abs(Math.atan2(Math.sin(S.dir-last),Math.cos(S.dir-last)));last=S.dir;
  JUMPS.forEach((d,i)=>{if(S.mode==='run'&&!S.taken.has('j'+i)&&Math.abs(-S.pos.z-d)<1.5&&S.pos.y-terrain.height(S.pos.x,S.pos.z)<1.5&&Math.abs(S.pos.x-line(d))<6.5){S.taken.add('j'+i);S.safe=true;turned=0;S.vel.y+=9;S.pos.y+=.1;if(!S.air){S.air=true;S.airT=0;bus.emit('takeoff')}}});if(S.air&&S.grab)grabbed=true;
  // side fences
  if(!terrain.open){const d=-S.pos.z,c=line(d),off=S.pos.x-c;if(Math.abs(off)>HALF){S.pos.x=c+Math.sign(off)*HALF;if(S.vel.x*off>0)S.vel.x*=.2;const to=Math.atan2(line(d+12)-S.pos.x,12);S.dir+=Math.atan2(Math.sin(to-S.dir),Math.cos(to-S.dir))*.1}
  if(S.station>=8&&d>GATE-60){const sp=Math.hypot(S.vel.x,S.vel.z),max=Math.max(4,(GATE-d)*.6);if(sp>max){S.vel.x*=max/sp;S.vel.z*=max/sp}if(d>=GATE){S.mode='finish';S.vel={x:0,y:0,z:0};S.speed=0;S.pts[7]+=S.points-S.mark;S.mark=S.points;bus.emit('finish')}}}
  asks.forEach((q,i)=>{if(S.mode==='run'&&S.pos.y-terrain.height(q.x,-q.d)<2.5&&!S.taken.has('q'+i)&&Math.abs(q.d+S.pos.z)<2.5&&Math.abs(q.x-S.pos.x)<2.6){S.taken.add('q'+i);S.mode='read';S.air=false;S.read=i;S.vel={x:0,y:0,z:0};S.speed=0;bus.emit('station')}})
  if(S.mode==='run'){const touch=(list,kind,r,fn)=>list.forEach((o,i)=>{const d=-S.pos.z;if(Math.abs(o.d-d)<3&&!S.taken.has(kind+i)&&Math.hypot(o.x-S.pos.x,o.d-d)<r*o.s&&S.pos.y-terrain.height(o.x,-o.d)<2.5){S.taken.add(kind+i);fn()}});
   const hit=()=>{S.points=Math.max(0,S.points-100);for(const k of "xyz")S.vel[k]*=.4;bus.emit('hit')};
   touch(trees,'t',1,hit);touch(rocks,'r',1.2,hit);
   touch(stars,'s',2,()=>{S.points+=50;bus.emit('bonus',50)});touch(flags,'f',2.2,()=>{S.points+=100;bus.emit('bonus',100)})}
  if(S.mode==='run'&&!S.air&&-S.pos.z>=STATIONS[S.station]){S.pts[S.station]=S.points-S.mark;S.mark=S.points;S.mode='quiz';bus.emit('station',S.station)}}};
}
