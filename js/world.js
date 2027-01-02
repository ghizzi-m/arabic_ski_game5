import {line} from './terrain.js';
export const HUES=['#c2255c','#7048e8','#1971c2','#0c8599','#2b8a3e','#e8590c','#a61e4d','#5f3dc4'];
export const STATIONS=[380,800,1220,1640,2060,2480,2900,3320],GATE=3412,HALF=9.5;
const INFO=[['علامة رفع المفرد وجمع المؤنث السالم وجمع التكسير: الضمة', 'علامة رفع المثنى: الألف، وجمع المذكر السالم والأسماء الخمسة: الواو'], ['الجملة الاسمية تبدأ باسم', 'الجملة الفعلية تبدأ بفعل'], ['الفاعل اسم مرفوع يدل على من قام بالفعل', 'الفاعل المثنى يُرفع بالألف، وجمع المذكر السالم بالواو'], ['المبتدأ والخبر مرفوعان', 'خبر المثنى يُرفع بالألف: الطالبان مجتهدان'], ['الأفعال الخمسة: يفعلان، تفعلان، يفعلون، تفعلون، تفعلين', 'الأفعال الخمسة تُرفع بثبوت النون'], ['أقوى الحركات: الكسرة ثم الضمة ثم الفتحة ثم السكون', 'الفتحة تناسبها الألف: سَأَلَ، رَأْس'], ['الضمة تناسبها الواو: مُؤْمِن، سُؤَال', 'اليوم العالمي للغة العربية: 18 ديسمبر'], ['«لا» الناهية تطلب ترك الفعل، والأمر يطلب القيام به', 'اسم التفضيل على وزن «أفعل»: أكبر، أصغر']];
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,sign=()=>rnd()<.5?-1:1;
const at=(d,off,s)=>({x:line(d)+off,d,s});
// a kicker before every station
export const JUMPS=STATIONS.map(d=>d-110);
const clear=d=>JUMPS.every(j=>d<j-15||d>j+75)&&!asks.some(a=>Math.abs(a.d-d)<12)&&STATIONS.every(t=>Math.abs(d-t)>35)&&Math.abs(d-930)>70&&d<3360;
// each fact stands on the stretch before the station that asks about it
export const signs=INFO.flatMap((pair,i)=>pair.map((text,k)=>({text,side:(i+k)%2?1:-1,d:(i?STATIONS[i-1]:0)+100+k*130})));
// stop-and-read marks just before each information board
export const asks=signs.map(s=>({x:line(s.d-14)+s.side*6,d:s.d-14}));
export const trees=[],rocks=[],stars=[],flags=[];
for(let i=0;i<780;i++){const d=rnd()*3540,off=sign()*(14+rnd()*48);if(!signs.some(s=>Math.abs(s.d-d)<28&&s.side*off>0&&Math.abs(off)<26))trees.push(at(d,off,.8+rnd()*.8))}
for(let i=0;i<170;i++)rocks.push(at(rnd()*3400,sign()*(24+rnd()*20),.5+rnd()*1.8));
for(let d=100,i=0;d<3360;d+=80,i++)if(clear(d))(i%2?trees:rocks).push(at(d,sign()*(3+rnd()*3),i%2?.8:.9));
for(let d=60;d<3360;d+=28)if(clear(d))stars.push(at(d,Math.sin(d/40)*4,1));
for(let d=130,i=0;d<3360;d+=105,i++)if(clear(d))flags.push(at(d,(i%2?1:-1)*5,1));
