import {LOGO} from './js/logo.js';
import * as THREE from 'three';
import {createGame,DT} from './js/game.js';import {createTerrain} from './js/terrain.js';import {createPose} from './js/pose.js';
import {bot} from './js/bot.js';
const flags=new URLSearchParams(location.search),q=flags.get('q')||'high',$=id=>document.getElementById(id);
const terrain=createTerrain(),game=createGame(terrain),S=game.S;
const gl=new THREE.WebGLRenderer({antialias:q!=='low'});gl.setPixelRatio(q==='low'?1:Math.min(devicePixelRatio,q==='ultra'?2:1.5));document.body.prepend(gl.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xbcdcf5);scene.fog=new THREE.Fog(0xbcdcf5,120,700);
const cam=new THREE.PerspectiveCamera(70,1,.1,2000),sun=new THREE.DirectionalLight(0xffe2bd,2);sun.position.set(-1,.5,.4);
scene.add(sun,new THREE.HemisphereLight(0xdcecff,0x9aa4bb,2.1));
const size=()=>{gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?86:70;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
await Promise.race([Promise.all(['Mirza','Amiri','Aref Ruqaa'].map(f=>document.fonts.load(`${700} 60px "${f}"`,'العلم'))),new Promise(r=>setTimeout(r,2500))]);
const sky=document.createElement('canvas');sky.width=4;sky.height=256;{const c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,256);[[0,'#2f6fc4'],[.35,'#8fc3f0'],[.5,'#ffd9b0'],[1,'#cfe4f7']].forEach(s=>g.addColorStop(...s));c.fillStyle=g;c.fillRect(0,0,4,256)}
scene.background=new THREE.CanvasTexture(sky);scene.background.colorSpace=THREE.SRGBColorSpace;scene.fog.color.set(0xd9dcec);
const VIEWS=['خلفية','قريبة','عين المتزلج','علوية','جانبية','أمامية'];let view=0;const nextView=()=>{view=(view+1)%VIEWS.length;$('cam').textContent='🎥 '+VIEWS[view]};$('cam').onclick=e=>{nextView();e.currentTarget.blur()};
const mods={};for(const[k,path,fn]of[['terrain','./render/terrain.js','createTerrainMesh'],['rider','./render/rider.js','createRider'],['spray','./js/fx/spray.js','createSpray'],['scenery','./render/scenery.js','createScenery'],['ambient','./js/fx/ambient.js','createAmbient'],['audio','./js/audio.js','createAudio'],['hud','./hud/hud.js','createHud'],['quiz','./hud/quiz.js','createQuiz']]){
 try{const m=(await import(path))[fn]({terrain,q,game});m.prewarm();m.cam=cam;if(m.group)scene.add(m.group);mods[k]=m}catch(e){console.warn('module failed',k,e)}}
const keys={},touch={};
const ARROW={KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyW:'ArrowUp',KeyS:'ArrowDown'};
const input=()=>{if(flags.has('bot'))return bot(S);const k=c=>keys[c]||touch[c]||keys[ARROW[c]];
 const c=pose.input,keyed=!!k('KeyD')-!!k('KeyA');let lean=0;
 if(c.on){const help=bot(S).steer;lean=c.steer&&(Math.abs(S.dir)<.8||c.steer*S.dir<0)?c.steer*.6:help}
 return{steer:keyed||lean,tuck:!!k('KeyW')||c.tuck,flip:!!k('KeyW')-!!k('KeyS'),brake:!!k('KeyS')||c.brake,jump:!!k('Space')||c.jump,grab:['KeyJ','KeyK','KeyL'].find(k)}};
let prev={...S.pos},acc=0,last=performance.now();const look=new THREE.Vector3();let yaw=0;
function start(){game.reset();prev={...S.pos};yaw=0;Object.values(mods).forEach(m=>m.reset());cam.position.set(0,S.pos.y+3,7);$('menu').hidden=true;document.body.classList.remove('menu')}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true;if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();if(S.mode==='read'&&!e.repeat&&/^(Arrow|Key[WASD]$|Space)/.test(e.code))game.unread();if(e.code==='KeyC')nextView();if(e.code==='KeyR'||e.code==='Enter'&&S.mode!=='run')start();
 if(e.code==='Escape'&&(S.mode==='run'||S.mode==='pause'))S.mode=S.mode==='run'?'pause':'run'});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
for(const b of document.querySelectorAll('[data-k]')){b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch[b.dataset.k]=true;game.unread()};b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>touch[b.dataset.k]=false}
game.logo=new Image();game.logo.src=LOGO;
addEventListener('exitgame',()=>{game.reset();S.mode='title';prev={...S.pos};Object.values(mods).forEach(m=>m.reset());$('menu').hidden=false;document.body.classList.add('menu')});
let sure=0;$('exit').onclick=e=>{const b=e.currentTarget;b.blur();if(sure){clearTimeout(sure);sure=0;b.textContent='🚪 خروج';dispatchEvent(new Event('exitgame'))}else{b.textContent='تأكيد الخروج؟';sure=setTimeout(()=>{sure=0;b.textContent='🚪 خروج'},3000)}};
// player name, colours and camera
let saved={};try{saved=JSON.parse(localStorage.getItem('rider2'))||{}}catch{}
if(saved.type==='hijab')saved.type='girl';
const fields=[...document.querySelectorAll('#menu [data-look]')];
const apply=()=>{for(const f of fields)saved[f.id]=f.value;game.player=saved.name.trim();game.teacher=saved.teacher.trim();mods.rider?.colors(saved);try{localStorage.setItem('rider2',JSON.stringify(saved))}catch{}draw(0,1)};
for(const f of fields){if(saved[f.id]!==undefined)f.value=saved[f.id];f.oninput=apply}
for(const[id,label]of[['man','👨 رجل'],['boy','👦 ولد'],['girl','👧 بنت'],['robot','🤖 آلي'],['astro','🧑‍🚀 رائد فضاء']]){const b=document.createElement('button');b.textContent=label;b.className=$('type').value===id?'on':'';
 b.onclick=()=>{$('type').value=id;for(const o of $('types').children)o.className=o===b?'on':'';apply()};$('types').append(b)}
// each clothing item: a checkbox, and under it a sliding colour bar
const STOPS=['#ffffff','#e03131','#f76707','#fcc419','#40c057','#15aabf','#1c7ed6','#7048e8','#d6336c','#8d5524','#17181b'];
const hex=v=>{const t=v/1000*(STOPS.length-1),i=Math.min(STOPS.length-2,t|0);return'#'+new THREE.Color(STOPS[i]).lerpColors(new THREE.Color(STOPS[i]),new THREE.Color(STOPS[i+1]),t-i).getHexString()};
for(const row of document.querySelectorAll('.pick')){const f=row.querySelector('[data-look]'),on=row.querySelector('[type=checkbox]'),bar=row.querySelector('[type=range]'),dot=row.querySelector('i'),base=f.defaultValue;
 bar.style.background=`linear-gradient(to right,${STOPS})`;
 const show=()=>{bar.hidden=!on.checked;dot.style.background=f.value;bar.style.setProperty('--c',f.value)};
 on.checked=f.value!==base;if(saved[f.id+'At']!==undefined)bar.value=saved[f.id+'At'];
 on.onchange=()=>{f.value=on.checked?hex(+bar.value):base;show();apply()};
 bar.oninput=()=>{f.value=hex(+bar.value);saved[f.id+'At']=bar.value;show();apply()};show()}
const pose=createPose($('video'),$('view'),$('status'));
let unlocked=false;
const useCamera=async()=>{try{if(pose.input.on){pose.stop();$('camera').hidden=true}else{$('camera').hidden=false;await pose.start()}}catch(e){pose.stop();$('camera').hidden=true;$('usecam').textContent='الكاميرا غير متاحة هنا'}};
$('usecam').onclick=()=>{if(unlocked)useCamera();else{$('lock').hidden=false;$('pass').focus()}};
// only a salted PBKDF2 hash of the camera password is stored
const SALT=new Uint8Array([139,131,148,139,15,52,228,95,241,175,149,136,188,166,85,1]),HASH='9f5c593c14f72b4d1f226d49d21774e190c2a186ed1ea357858ffc8eb5ae7d21';
const digest=async t=>{const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(t),'PBKDF2',false,['deriveBits']);
 return[...new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:SALT,iterations:310000},key,256))].map(b=>b.toString(16).padStart(2,'0')).join('')};
const unlock=async()=>{const typed=$('pass').value;$('pass').value='';
 if(await digest(typed)===HASH){unlocked=true;$('lock').hidden=true;$('err').textContent='';$('usecam').textContent='📷 العب بحركة جسمك';useCamera()}else $('err').textContent='الرقم السري غير صحيح'};
$('unlock').onclick=unlock;$('pass').onkeydown=e=>{if(e.key==='Enter')unlock()};
$('again').onclick=()=>pose.calibrate();
$('go').onclick=e=>{e.currentTarget.blur();start()};
let readAt=0;const tick=()=>{if(S.mode!=='read')readAt=0;else{readAt+=DT;const c=pose.input;if(flags.has('bot')||c.on&&readAt>4&&(c.steer||c.tuck||c.jump))game.unread()}prev={...S.pos};game.step(input())};
function draw(dt,a){const p=S.pos,x=prev.x+(p.x-prev.x)*a,y=prev.y+(p.y-prev.y)*a,z=prev.z+(p.z-prev.z)*a;
 mods.rider?.group.position.set(x,y+.1,z);for(const[k,m]of Object.entries(mods))try{m.update(dt,S)}catch(e){console.warn(k,e);delete mods[k]}
 const sp=Math.hypot(S.vel.x,S.vel.z);if(sp>2){const d=Math.atan2(S.vel.x,-S.vel.z)-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,4*dt)}
 const fx=Math.sin(yaw),fz=-Math.cos(yaw),
 [back,h,side,ahead,ly]=[[5+sp*.09,2.4,0,8,.8],[3.2,1.6,0,6,.9],[-.3,1.75,0,12,1],[9,17,0,9,0],[0,2.2,9,1,.8],[-6,1.8,1.5,-2,1]][view];
 const cx=x-fx*back-fz*side,cz=z-fz*back+fx*side,lx=x+fx*ahead,lz=z+fz*ahead;
 if(mods.rider)mods.rider.group.visible=view!==2;
 cam.position.set(cx,Math.max(y+h,terrain.height(cx,cz)+1),cz);look.set(lx,Math.min(y+ly,terrain.height(lx,lz)+1.2),lz);cam.lookAt(look);if(!$('menu').hidden&&mods.rider){const tall=cam.aspect<1,dist=tall?6.5:4.6,shift=tall?0:Math.min(1.7,cam.aspect*1.05);
  mods.rider.group.visible=true;mods.rider.group.rotation.y=-1.1+Math.sin(performance.now()/1400)*.5;cam.position.set(x-shift,y+1.7,z-dist);look.set(x-shift,y+(tall?-1.1:.95),z);cam.lookAt(look)}
 gl.render(scene,cam)}
function frame(t){const dt=Math.max(0,Math.min(.1,(t-last)/1000));last=t;if(S.mode!=='pause'){acc+=dt;while(acc>=DT){tick();acc-=DT}}
 draw(dt,acc/DT);if(flags.has('dev'))$('dev').textContent=(performance.now()-t).toFixed(1)+' ms';requestAnimationFrame(frame)}
apply();
if(flags.has('play')||flags.has('bot'))start();
if(flags.has('hand'))window.step=(n=1)=>{for(let i=0;i<n;i++)tick();draw(n*DT,1)};else requestAnimationFrame(frame);
