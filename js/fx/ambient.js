import * as THREE from 'three';
export function createAmbient(){
 const group=new THREE.Group();
 const dot=document.createElement('canvas');dot.width=dot.height=32;{const x=dot.getContext('2d');x.fillStyle='#fff';x.arc(16,16,15,0,7);x.fill()}const round=new THREE.CanvasTexture(dot);
 const points=(n,size,opts)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3));const p=new THREE.Points(g,new THREE.PointsMaterial({size,map:round,alphaTest:.1,vertexColors:true,transparent:true,...opts}));p.frustumCulled=false;group.add(p);return g.attributes};
 const snow=points(900,.12,{opacity:.85}),conf=points(1200,.35,{}),trail=points(900,.2,{opacity:.55,color:0x6f95c8,depthWrite:false});
 const s=snow.position.array;for(let i=0;i<s.length;i++)s[i]=Math.random()*40-20;
 const c=conf.position.array,v=new Float32Array(c.length),tint=new THREE.Color();let n=0,party=false;
 for(let i=0;i<1200;i++){tint.setHSL(Math.random(),.9,.55).toArray(conf.color.array,i*3)}
 function reset(){c.fill(-9999);trail.position.array.fill(-9999);party=false;conf.position.needsUpdate=trail.position.needsUpdate=true}reset();
 return{group,prewarm(){},reset,update(dt,S){const p=S.pos;
  for(let i=0;i<900;i++){const j=i*3;s[j+1]-=dt*(1+i%3*.5);s[j]+=Math.sin(s[j+1]+i)*dt*.4;if(s[j+1]<-4)s[j+1]+=20;while(s[j+2]>20)s[j+2]-=40;while(s[j+2]<-20)s[j+2]+=40}
  group.children[0].position.set(p.x,p.y,p.z);snow.position.needsUpdate=true;
  if(S.mode==='run'&&!S.air&&S.speed>5){const t=trail.position.array;for(const side of[-.16,.16]){n=(n+1)%900;t.set([p.x+side*Math.cos(S.dir),p.y+.06,p.z+side*Math.sin(S.dir)],n*3)}trail.position.needsUpdate=true}
  if(S.mode==='finish'){if(!party){party=true;for(let i=0;i<1200;i++){const j=i*3,a=Math.random()*6.28,r=Math.random()*7;c.set([p.x+(i%5-2)*4,p.y+6+(i%3)*2,p.z-10],j);v.set([Math.cos(a)*r,Math.sin(a)*r+4,Math.random()*6-3],j)}}
   for(let j=0;j<c.length;j+=3){v[j+1]-=5*dt;v[j]*=.99;for(let k=0;k<3;k++)c[j+k]+=v[j+k]*dt;if(c[j+1]<p.y){c[j+1]=p.y+12;v[j+1]=0}}conf.position.needsUpdate=true}}}}
