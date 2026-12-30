import * as THREE from 'three';
export function createRider(){
 const group=new THREE.Group(),body=new THREE.Group(),man=new THREE.Group(),deck=new THREE.Group();group.add(body);body.add(man,deck);
 const ramp=new THREE.DataTexture(new Uint8Array([120,120,120,255,200,200,200,255,255,255,255,255]),3,1);ramp.needsUpdate=true;
 const T=c=>new THREE.MeshToonMaterial({color:c,gradientMap:ramp}),B=c=>new THREE.MeshBasicMaterial({color:c}),line=new THREE.MeshBasicMaterial({color:0x14161c,side:THREE.BackSide});
 const mat={jacket:T(0xb08d1f),pants:T(0x33363c),helmet:T(0x17181b),board:T(0xd93a52),skin:T(0xf1bd93),dark:T(0x2b2f38),boot:T(0x6b4a30),hair:T(0x3a2314),white:T(0xf6f8fa),metal:T(0xb8c4d4),gold:T(0xffb020),eye:B(0x1b1d24),shine:B(0xffffff),mouth:B(0x8c2f2f),cheek:B(0xf08a7e),lens:B(0xff9d1e),glow:B(0x3bf0ff)};
 const ball=(r,...a)=>new THREE.SphereGeometry(r,28,20,...a),cap=(r,h)=>new THREE.CapsuleGeometry(r,h,8,18),up=new THREE.Vector3(0,1,0);
 function add(geo,m,x,y,z,par=man,edge=true){const o=new THREE.Mesh(geo,mat[m]);o.position.set(x,y,z);par.add(o);
  if(edge){geo.computeBoundingSphere();const e=new THREE.Mesh(geo,line);e.scale.setScalar(1+.018/geo.boundingSphere.radius);o.add(e)}return o}
 const limb=(a,b,r,m)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),o=add(cap(r,d.length()),m,0,0,0);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(up,d.normalize())};
 // board with rounded, lifted tips
 {const s=new THREE.Shape();s.moveTo(-.2,-.7);s.absarc(0,-.7,.2,Math.PI,2*Math.PI);s.lineTo(.2,.7);s.absarc(0,.7,.2,0,Math.PI);s.closePath();
  const geo=new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:20});geo.rotateX(Math.PI/2);const p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const k=Math.max(0,Math.abs(p.getZ(i))-.6);p.setY(i,p.getY(i)+k*k*1.6)}geo.computeVertexNormals();add(geo,'board',0,.08,0,deck,false);
  for(const z of[-.3,.3])add(new THREE.BoxGeometry(.34,.05,.2),'dark',0,.11,z,deck,false)}
 let type,size=1;
 function face(h,r){for(const s of[-1,1]){add(ball(.055),'shine',s*.1,.02,-r+.03,h,false);add(ball(.036),'eye',s*.1,.015,-r-.012,h,false);add(ball(.011),'shine',s*.1+.012,.03,-r-.047,h,false);add(ball(.04),'cheek',s*.17,-.08,-r+.055,h,false)}
  const m=add(new THREE.TorusGeometry(.065,.014,8,16,Math.PI),'mouth',0,-.09,-r-.005,h,false);m.rotation.z=Math.PI;add(ball(.033),'skin',0,-.045,-r-.01,h,false)}
 function build(t){type=t;man.clear();const bot=t==='robot',astro=t==='astro',kid=t==='boy'||t==='girl';size=kid?.86:1;
  const glove=bot?'metal':astro?'white':'dark';
  for(const s of[-1,1]){limb([s*.3,.2,.05],[s*.3,.23,-.08],.11,bot?'metal':astro?'white':'boot');
   limb([s*.3,.32,0],[s*.29,.55,-.13],.115,'pants');limb([s*.29,.55,-.13],[s*.13,.82,0],.135,'pants');
   limb([s*.22,1.18,0],[s*.45,1.02,-.04],.105,'jacket');limb([s*.45,1.02,-.04],[s*.63,.99,-.16],.09,'jacket');
   add(ball(.105),glove,s*.7,.98,-.2)}
  // puffy torso
  const torso=add(new THREE.LatheGeometry([[0,-.3],[.22,-.28],[.27,-.14],[.24,-.02],[.29,.12],[.26,.27],[.15,.34],[0,.35]].map(([x,y])=>new THREE.Vector2(x,y)),28),'jacket',0,1.06,0);torso.scale.z=.82;
  add(new THREE.TorusGeometry(.215,.04,10,28),'dark',0,.85,0,man,false).rotation.x=Math.PI/2;
  add(new THREE.BoxGeometry(.025,.42,.02),'white',0,1.1,-.235,man,false);
  add(new THREE.TorusGeometry(.14,.065,10,24),bot?'metal':'white',0,1.4,0).rotation.x=Math.PI/2;
  const h=new THREE.Group();h.position.y=1.7;man.add(h);
  if(bot){const head=add(cap(.24,.1),'helmet',0,0,0,h);head.rotation.z=Math.PI/2;add(new THREE.BoxGeometry(.4,.2,.04),'eye',0,0,-.235,h,false);
   for(const s of[-1,1])add(ball(.05),'glow',s*.1,.02,-.255,h,false);add(new THREE.BoxGeometry(.14,.025,.02),'glow',0,-.06,-.26,h,false);
   for(const s of[-1,1])add(ball(.08),'metal',s*.31,0,0,h);add(new THREE.CylinderGeometry(.018,.018,.2),'metal',0,.32,0,h,false);add(ball(.065),'gold',0,.45,0,h);add(ball(.07),'glow',0,1.14,-.23,man,false);return}
  add(ball(.27),'skin',0,0,0,h);face(h,.265);
  if(astro){add(ball(.37,Math.PI*1.5+1,Math.PI*2-2),'white',0,0,0,h);add(ball(.37,0,Math.PI*2,0,.95),'white',0,0,0,h);add(new THREE.TorusGeometry(.3,.035,10,28),'helmet',0,-.02,-.215,h,false);add(cap(.14,.22),'helmet',0,1.12,.3);return}
  // beanie with pom-pom and goggles
  const hat=add(ball(.29,0,Math.PI*2,0,1.25),'helmet',0,.03,.015,h);hat.rotation.x=.25;add(ball(.085),'white',0,.34,.07,h);
  add(new THREE.TorusGeometry(.255,.028,8,32),'dark',0,.15,.01,h,false).rotation.x=Math.PI/2+.25;
  for(const s of[-1,1]){const l=add(ball(.075),'lens',s*.085,.19,-.23,h);l.scale.set(1.1,.75,.5)}
  if(t==='man'){const b=add(ball(.2,0,Math.PI*2,2,1.15),'hair',0,-.035,-.085,h,false);b.scale.set(1.12,1,1.02);for(const s of[-1,1])add(cap(.022,.07),'hair',s*.045,-.065,-.285,h,false).rotation.z=Math.PI/2+s*.25}
  if(t==='boy'){for(const[x,a]of[[-.09,.5],[0,0],[.09,-.5]])add(cap(.035,.07),'hair',x,.09,-.245,h,false).rotation.z=a+1.2}
  if(t==='girl'){add(ball(.29,Math.PI*1.5+1.05,Math.PI*2-2.1),'hair',0,-.02,.02,h,false);
   for(const s of[-1,1]){add(cap(.075,.2),'hair',s*.29,-.17,.05,h).rotation.z=s*.3;add(ball(.055),'jacket',s*.27,-.03,.02,h)}}}
 build('man');
 const shadow=new THREE.Mesh(new THREE.CircleGeometry(.75,28),new THREE.MeshBasicMaterial({color:0x1b3a66,transparent:true,opacity:.28,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.08;group.add(shadow);
 return{group,prewarm(){},reset(){},colors(c){for(const k of['jacket','pants','helmet','board'])if(c[k])mat[k].color.set(c[k]);const t=c.type==='hijab'?'girl':c.type;if(t&&t!==type)build(t)},
  update(dt,S){group.rotation.y=-(S.dir+S.slip);shadow.visible=!S.air;body.rotation.set(-S.flip,0,-S.edge*.55,'YXZ');
  const p={KeyJ:[.72,.6,0],KeyK:[.6,0,.45],KeyL:[.72,-.6,0]}[S.grab]||[S.tuck?.78:1,S.tuck?.3:0,0];
  man.scale.set(size,size*p[0],size);man.rotation.set(p[1],1.1,p[2],'YXZ');if(S.mode==='crash')body.rotation.set(0,0,1.4)}}}
