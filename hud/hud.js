import {Q} from '../js/questions.js';
const total=Q.reduce((a,q)=>a+q[1].length,0);
import {signs,HUES,STATIONS} from '../js/world.js';
export function createHud({game}){const e=document.getElementById('hud'),note=document.getElementById('note');let t=0;const read=document.getElementById('read');document.getElementById('cont').onclick=e=>{e.currentTarget.blur();game.unread()};const tip=document.getElementById('tip');
 const say=m=>{note.textContent=m;t=1.4};
 game.bus.on('bonus',n=>say(`⭐ +${n} نقطة`));game.bus.on('hit',()=>say('💥 اصطدام! −100 نقطة'));
 return{prewarm(){},reset(){say('')},update(dt,S){if((t-=dt)<=0)note.textContent={KeyJ:'✋ مسكة المقدمة',KeyK:'✋ مسكة الوسط',KeyL:'✋ مسكة الذيل'}[S.grab]||'';e.dir='rtl';read.hidden=S.mode!=='read';if(!read.hidden)read.firstElementChild.textContent=signs[S.read].text,read.style.borderColor=HUES[STATIONS.filter(t=>t<signs[S.read].d).length];const d=-S.pos.z,near=S.mode==='run'&&signs.find(s=>s.d-d<55&&d-s.d<35);tip.hidden=!near;if(near){tip.textContent='💡 '+near.text;tip.style.borderColor=HUES[STATIONS.filter(t=>t<near.d).length]}
  const who=game.player?`👤 ${game.player} · `:'';const sum=`${who}درجات اللغة ${S.score}/${total} · نقاط اللعبة ${S.points}`;
  e.textContent=S.mode==='finish'?`🏆 النهاية! ${sum} — R للإعادة`:S.mode==='pause'?'متوقفة (Esc)':`المحطة ${Math.min(8,S.station+1)}/8 · ${sum} · ${S.speed|0} كم/س`}}}
