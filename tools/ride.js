import {createGame,DT} from '../js/game.js';import {createTerrain} from '../js/terrain.js';import {bot} from '../js/bot.js';
const g=createGame(createTerrain()),S=g.S;g.reset();let top=0,air=0,nan=0,cr=0,t=0;g.bus.on('crash',()=>{cr++;console.log('crash at d',(-S.pos.z)|0)});g.bus.on('land',e=>{air=Math.max(air,e.airT);if(e.airT>1)console.log('big landing: air',e.airT.toFixed(2),'impact',e.hit.toFixed(1))});
while(S.mode!=='finish'&&t<300){if(S.mode==='quiz')g.resume();if(S.mode==='read')g.unread();g.step(bot(S));if(S.mode==='quiz')g.resume();t+=DT;top=Math.max(top,S.speed);if(![S.pos.x,S.pos.y,S.pos.z,S.speed].every(Number.isFinite))nan++}
console.log({time:t.toFixed(1),finished:S.mode==='finish',dist:(-S.pos.z)|0,top:top|0,air:air.toFixed(2),crashes:cr,nan});
for(const v of[5,15,30]){const f=createGame({height:()=>0,surface:()=>'snow',open:true,end:1e9});f.reset();const s=f.S;let a,n=0,sum=0;
 for(let i=0;i<240;i++){const k=v/Math.hypot(s.vel.x,s.vel.z);s.vel.x*=k;s.vel.z*=k;a=s.dir;f.step({steer:1});if(i>150){sum+=Math.abs(Math.atan2(Math.sin(s.dir-a),Math.cos(s.dir-a)))/DT;n++}}
 console.log(v,'m/s radius',(v/(sum/n)).toFixed(1))}
