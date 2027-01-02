import {Q} from '../js/questions.js';
const total=Q.reduce((a,q)=>a+q[1].length,0);
import {signs,HUES,STATIONS,JUMPS} from '../js/world.js';
export function createHud({game}){const e=document.getElementById('hud'),note=document.getElementById('note');let t=0;const read=document.getElementById('read');document.getElementById('cont').onclick=e=>{e.currentTarget.blur();game.unread()};const tip=document.getElementById('tip');
 const say=m=>{note.textContent=m;t=1.4};
 game.bus.on('bonus',n=>say(`⭐ +${n} نقطة`));game.bus.on('hit',()=>say('💥 اصطدام! −100 نقطة'));
 return{prewarm(){},reset(){say('')},update(dt,S){if((t-=dt)<=0)note.textContent={KeyJ:'✋ مسكة المقدمة',KeyK:'✋ مسكة الوسط',KeyL:'✋ مسكة الذيل'}[S.grab]||'';document.body.dataset.mode=S.mode;e.dir='rtl';read.hidden=S.mode!=='read';if(!read.hidden)read.firstElementChild.textContent=signs[S.read].text,read.style.borderColor=HUES[STATIONS.filter(t=>t<signs[S.read].d).length];const d=-S.pos.z,ramp=S.mode==='run'&&JUMPS.some(j=>j-d<45&&d-j<25),near=!ramp&&S.mode==='run'&&signs.find(s=>s.d-d<55&&d-s.d<35);tip.hidden=!near&&!ramp;if(ramp){tip.textContent='🚀 قفزة! للدوران: ◀ ▶ أو A D · للمسكات: J K L';tip.style.borderColor=HUES[STATIONS.filter(t=>t<d).length]}if(near){tip.textContent='💡 '+near.text;tip.style.borderColor=HUES[STATIONS.filter(t=>t<near.d).length]}
  const who=game.player?`👤 ${game.player} · `:'';const sum=`${who}درجات اللغة ${S.score}/${total} · نقاط اللعبة ${S.points}`;
  const small=matchMedia('(max-width:700px),(max-height:500px)').matches;
  e.textContent=small&&S.mode==='run'?`📍${Math.min(8,S.station+1)}/8 · 📝${S.score}/${total} · ⭐${S.points} · ${S.speed|0} كم/س`:S.mode==='finish'?`🏆 النهاية! ${sum} — R للإعادة`:S.mode==='pause'?'متوقفة (Esc)':`المحطة ${Math.min(8,S.station+1)}/8 · ${sum} · ${S.speed|0} كم/س`}}}
