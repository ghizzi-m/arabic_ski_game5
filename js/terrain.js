const C=2,X0=-150,D0=-60,NX=151,ND=1931,sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
function raw(x,d){const s=Math.min(d,3540);
 let h=2200-s*830/1500-40*sm(900,910,d)-30*sm(905,1040,d);
 h+=(2.2*Math.sin(d/23)*Math.cos(x/31)+1.2*Math.sin((d+x)/13))*(1-sm(3380,3480,d));
 h-=7*Math.exp(-(((x-18*Math.sin(d/90))/13)**2))*sm(450,520,d)*(1-sm(700,780,d));
 const off=Math.abs(x-line(d));h-=2.5*Math.exp(-((off/15)**2))*(1-sm(3340,3440,d));
 h+=Math.min(18,Math.max(0,off-13)*.8)*sm(640,710,d)*(1-sm(840,890,d));
 return h+Math.max(0,Math.abs(x)-60)**2*.02*(1-sm(3490,3540,d))}
export const line=d=>(22*Math.sin(d/110)+10*Math.sin(d/47))*sm(20,120,d)*(1-sm(3370,3460,d));
export function createTerrain(){
 const a=new Float32Array(NX*ND);
 for(let j=0;j<ND;j++)for(let i=0;i<NX;i++){let s=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++)s+=raw(X0+(i+p)*C,D0+(j+q)*C)*(2-Math.abs(p))*(2-Math.abs(q));a[j*NX+i]=s/16}
 const B=t=>[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6];
 const height=(x,z)=>{const u=Math.min(NX-3.001,Math.max(1,(x-X0)/C)),v=Math.min(ND-3.001,Math.max(1,(-z-D0)/C)),i=u|0,j=v|0,bu=B(u-i),bv=B(v-j);let h=0;
  for(let q=0;q<4;q++)for(let p=0;p<4;p++)h+=a[(j+q-1)*NX+i+p-1]*bu[p]*bv[q];return h};
 return{height,surface:(x,z)=>-z>3440?'ice':(-z>880&&-z<900&&Math.abs(x-25)<10)?'rock':'snow',end:3650}
}
