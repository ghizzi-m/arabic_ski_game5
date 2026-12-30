import {Q} from '../js/questions.js';
export const praise=r=>r>=.9?['ممتاز! أنت نجم اللغة العربية','أبدعتَ وتألقت، استمر على هذا التميز.']:r>=.75?['رائع جدًا!','أداء متميز، وخطوة صغيرة تفصلك عن القمة.']:r>=.5?['أحسنت!','جهد طيب، وبالمراجعة ستصل إلى التميز.']:['شكرًا لمشاركتك!','كل محاولة تعلّمك جديدًا، حاول مرة أخرى فأنت قادر.'];
export function drawCert(game){
 const S=game.S,c=document.createElement('canvas');c.width=1600;c.height=1220;const g=c.getContext('2d');g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
 const text=(t,x,y,size,color='#14345c',font='Amiri')=>{g.fillStyle=color;let f=size;do g.font=`${700} ${f}px "${font}",Tahoma`;while(g.measureText(t).width>(x===800?1400:500)&&(f-=2));g.fillText(t,x,y)};
 g.fillStyle='#fffdf6';g.fillRect(0,0,1600,1220);for(const[m,w,col]of[[20,18,'#14345c'],[46,5,'#c99a2e']]){g.strokeStyle=col;g.lineWidth=w;g.strokeRect(m,m,1600-2*m,1220-2*m)}
 const logo=game.logo;if(logo?.width){const k=Math.min(420/logo.width,240/logo.height);g.drawImage(logo,800-logo.width*k/2,62,logo.width*k,logo.height*k)}
 text('شهادة شكر وتقدير',800,345,74,'#8a1c5a','Mirza');
 text(`تُمنح للطالب/ة: ${game.player||'................'}`,800,432,50);
 const total=Q.reduce((a,q)=>a+q[1].length,0),[head,line]=praise(S.score/total);text(`${head} ${line}`,800,500,50,'#7a5a10','Mirza');
 const rows=[['المرحلة','الدرجة','نقاط اللعبة'],...Q.map((q,i)=>[`${i+1}. ${q[0]}`,`${S.marks[i]} من ${q[1].length}`,String(S.pts[i])]),['المجموع',`${S.score} من ${total}`,String(S.points)]];
 rows.forEach((r,i)=>{const y=540+i*52,edge=i===0;g.fillStyle=edge?'#14345c':i===9?'#f6e3ae':i%2?'#eef4fb':'#fff';g.fillRect(200,y,1200,52);
  g.strokeStyle='#c99a2e';g.lineWidth=2;for(const[x,w]of[[800,600],[500,300],[200,300]]){g.strokeRect(x,y,w,52)}
  [1100,650,350].forEach((x,k)=>{g.fillStyle=edge?'#fff':'#14345c';g.font='700 28px "Amiri",Tahoma';g.fillText(r[k],x,y+27)})});
 text(`معلم المادة: ${game.teacher||'غزي بن مساعد الغزي'}`,1200,1085,38);
 text(`التاريخ: ${new Date().toLocaleDateString('ar-EG')}`,400,1110,32);
 return c}
