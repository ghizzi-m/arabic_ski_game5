import {HUES} from '../js/world.js';
import {drawCert,praise} from './cert.js';
import {Q} from '../js/questions.js';
export function createQuiz({game}){
 let timer;const box=document.getElementById('quiz'),S=game.S;
 const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;box.append(e);return e};
 function ask(st,n){const[q,a,b,c,why]=Q[st][1][n].split('|');box.hidden=false;box.textContent='';
  box.style.setProperty('--c',HUES[st]);el('h2',`المحطة ${st+1}: ${Q[st][0]}`);el('div',`السؤال ${n+1} من ${Q[st][1].length}`,'n');el('p',q,'q');
  const opts=[a,b,c].sort(()=>Math.random()-.5).map(t=>el('button',t,'opt'));
  opts.forEach(o=>o.onclick=()=>{const ok=o.textContent===a;game.answer(ok);
   opts.forEach(x=>{x.disabled=true;if(x.textContent===a){x.classList.add('ok');x.textContent+=' ✓'}});
   if(!ok){o.classList.add('no');o.textContent+=' ✗'}
   el('p',(ok?'أحسنت! ':'تذكّر: ')+why);game.bus.emit('answer',ok);
   timer=setTimeout(()=>{if(n<Q[st][1].length-1)ask(st,n+1);else{box.hidden=true;game.resume()}},ok?1600:3200)})}
 game.bus.on('station',st=>{if(st!==undefined)ask(st,0)});
 async function print(){const c=drawCert(game);const dl=await window.claude?.use?.('downloads');
  if(dl){try{await dl.save({filename:'certificate.png',data:await new Promise(r=>c.toBlob(r))})}catch{}}else{show(c);await $img.decode();window.print()}}
 let $img;function show(c){$img?.remove();$img=el('img','','cert');$img.id='certimg';$img.alt='الشهادة';$img.src=c.toDataURL();box.classList.add('wide')}
 game.bus.on('finish',()=>{timer=setTimeout(()=>{box.hidden=false;box.textContent='';box.style.setProperty('--c','#b7791f');
  const total=Q.reduce((a,q)=>a+q[1].length,0),[head,line]=praise(S.score/total);el('h2','🌟 نجم اللغة العربية 🌟');
  el('p',`${head}${game.player?' يا '+game.player:''}`,'q');el('p',line);el('p',`درجتك ${S.score} من ${total} · نقاطك ${S.points}`);el('p','شكرًا لك على حرصك على لغتنا العربية 💚');
  const row=el('div','','btns'),btn=(t,f)=>{const x=el('button',t,'opt');x.onclick=f;row.append(x)};
  btn('📜 معاينة الشهادة',()=>show(drawCert(game)));btn('🖨️ طباعة الشهادة',print);
  btn('🔄 العب من جديد',()=>dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'})));btn('🚪 خروج',()=>dispatchEvent(new Event('exitgame')))},3800)});
 return{prewarm(){},reset(){clearTimeout(timer);box.classList.remove('wide');box.hidden=true},update(){}}}
