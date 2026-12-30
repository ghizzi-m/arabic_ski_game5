import * as THREE from 'three';
export function createSpray(){
 const N=600,a=new Float32Array(N*3),v=new Float32Array(N*3),g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const group=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.18}));group.frustumCulled=false;let n=0;
 const reset=()=>a.fill(-9999);reset();
 return{group,reset,prewarm(){},update(dt,S){
  const rate=S.air||S.mode!=='run'?0:(Math.abs(S.slip)*14+Math.abs(S.edge)*5)*Math.min(1,S.speed/30)|0;
  for(let k=0;k<rate;k++){n=(n+1)%N;const j=n*3;a[j]=S.pos.x;a[j+1]=S.pos.y+.05;a[j+2]=S.pos.z;for(let q=0;q<3;q++)v[j+q]=(Math.random()-.5)*4+(q===1?2.5:0)}
  for(let j=0;j<N*3;j++){if(j%3===1)v[j]-=9*dt;a[j]+=v[j]*dt}g.attributes.position.needsUpdate=true}}}
