import * as THREE from 'three';
import {line} from '../js/terrain.js';import {HUES,asks,JUMPS,STATIONS,GATE,signs,trees,rocks,stars,flags} from '../js/world.js';
export function createScenery({terrain}){
 const group=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}),B=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}),o=new THREE.Object3D();
 const H=(x,d)=>terrain.height(x,-d);
 const mesh=(geo,mat,x,y,d)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,-d);group.add(m);return m};
 function many(geo,color,list,dy){const im=new THREE.InstancedMesh(geo,M(color),list.length);list.forEach(({x,d,s},i)=>{o.position.set(x,H(x,d)+dy*s,-d);o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix)});group.add(im)}
 function board(text,w,h,color,head){const W=2048,Hh=Math.round(W*h/w),c=document.createElement('canvas');c.width=W/2;c.height=Math.round(Hh/2);const g=c.getContext('2d');g.scale(.5,.5);
  const grad=(x0,y0,x1,y1,stops)=>{const q=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((v,i)=>q.addColorStop(i/(stops.length-1),v));return q};
  const deep='#'+new THREE.Color(color).multiplyScalar(.35).getHexString(),gold=grad(0,0,W,Hh,['#8a6417','#ffe9a3','#c99a2e','#fff3c4','#8a6417']);
  g.fillStyle=grad(0,0,0,Hh,[color,deep]);g.fillRect(0,0,W,Hh);
  g.globalAlpha=.07;g.strokeStyle='#fff';g.lineWidth=3;for(let x=0;x<W;x+=130)for(let y=0;y<Hh;y+=130){g.strokeRect(x+35,y+35,60,60);g.save();g.translate(x+65,y+65);g.rotate(Math.PI/4);g.strokeRect(-30,-30,60,60);g.restore()}g.globalAlpha=1;
  g.strokeStyle=gold;for(const[m,lw]of[[22,34],[68,8]]){g.lineWidth=lw;g.strokeRect(m,m,W-2*m,Hh-2*m)}
  const star=(x,y,r)=>{g.fillStyle=gold;for(const a of[0,Math.PI/4]){g.save();g.translate(x,y);g.rotate(a);g.fillRect(-r,-r,2*r,2*r);g.restore()}g.fillStyle=deep;g.beginPath();g.arc(x,y,r*.5,0,7);g.fill()};
  for(const x of[68,W-68])for(const y of[68,Hh-68])star(x,y,34);
  g.direction='rtl';g.textAlign='center';g.textBaseline='middle';let top=90;
  if(head){g.fillStyle='#ffe9a3';g.font='700 100px "Aref Ruqaa",serif';g.fillText(head,W/2,185);g.fillStyle=gold;g.fillRect(W*.2,285,W*.6,7);star(W/2,289,22);top=320}
  const words=text.split(' '),area=Hh-top-100;let size=head?190:Hh*.5,lines;
  for(;;size-=6){g.font=`700 ${size}px "Amiri",Tahoma`;lines=[''];for(const word of words){const t=(lines.at(-1)+' '+word).trim();if(g.measureText(t).width>W-300&&lines.at(-1))lines.push(word);else lines[lines.length-1]=t}
   if(lines.length*size*1.35<=area||size<60)break}
  g.shadowColor='#0009';g.shadowBlur=14;g.shadowOffsetY=7;g.fillStyle=head?'#fff':'#fff3c4';lines.forEach((l,i)=>g.fillText(l,W/2,top+area/2+(i-(lines.length-1)/2)*size*1.35));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshBasicMaterial({map:t})}
 // golden case behind a board
 const frame=(m,w,h)=>{const f=new THREE.Mesh(new THREE.BoxGeometry(w+.35,h+.35,.22),B(0xa87c22));f.position.z=-.13;m.add(f);const k=new THREE.Mesh(new THREE.OctahedronGeometry(.45),B(0xffd04a));k.position.y=h/2+.6;m.add(k)};
 // four kinds of tree: cedar, pine, blue spruce, snowy birch
 const kind=k=>trees.filter((_,i)=>i%4===k),part=(k,geo,color,y)=>many(geo.translate(0,y,0),color,kind(k),0),cone=(r,h)=>new THREE.ConeGeometry(r,h,10);
 part(0,new THREE.CylinderGeometry(.3,.5,3,7),0x6b4226,1.5);[[3,2.4],[2.4,3.4],[1.8,4.3],[1.1,5.1]].forEach(([r,y])=>{part(0,cone(r,1.1),0x2f5d46,y);part(0,cone(r*.55,.45),0xeef5fb,y+.4)});
 part(1,new THREE.CylinderGeometry(.25,.35,1.6,6),0x5a3b26,.8);part(1,cone(2,3.4),0x1f5540,3);part(1,cone(1.5,2.8),0x2a6b4f,4.6);part(1,cone(.8,1.4),0xf4f9ff,6);
 part(2,cone(1.5,5.5),0x3f7482,3.4);part(2,cone(1,3.2),0x5a92a0,5.4);part(2,cone(.35,.9),0xf4f9ff,7);
 part(3,new THREE.CylinderGeometry(.18,.28,4,7),0xe9e4da,2);part(3,new THREE.IcosahedronGeometry(1.5,1),0xbfd8e2,4.6);part(3,new THREE.IcosahedronGeometry(.9,1),0xe8f3f8,5.8);
 many(new THREE.DodecahedronGeometry(1),0x5d6470,rocks,.3);
 // side fences: posts with a rope on both edges
 const edges=[0,...STATIONS,3430];
 for(let k=0;k<edges.length-1;k++){const color=k<8?HUES[k]:'#c99a2e',posts=[];
  for(const off of[-10.3,10.3]){const rope=[];for(let d=edges[k];d<edges[k+1]+1;d+=6){const q=Math.min(d,edges[k+1]),x=line(q)+off;posts.push({x,d:q,s:1});rope.push(new THREE.Vector3(x,H(x,q)+1.2,-q))}
   group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rope),new THREE.LineBasicMaterial({color})))}
  many(new THREE.CylinderGeometry(.14,.14,1.4,6),color,posts,.65)}
 const pole=M(0x5a3b26),colors=['#0b4f6c','#7b2d5b','#1d6b45','#8a4b12'];
 signs.forEach(s=>{const x=line(s.d)+s.side*14.5,y=H(x,s.d),k=STATIONS.filter(t=>t<s.d).length;const b=mesh(new THREE.PlaneGeometry(10,5.4),board(s.text,10,5.4,HUES[k],`معلومة لغوية · المحطة ${k+1}`),x,y+4.8,s.d);b.rotation.y=-s.side*.45;frame(b,10,5.4);
  for(const e of[-4,4])mesh(new THREE.CylinderGeometry(.2,.28,5),pole,x+e*Math.cos(b.rotation.y),y+1,s.d+e*Math.sin(b.rotation.y)+.4)});
 // jump ramps: striped kicker that follows the slope
 JUMPS.forEach((j,k)=>{const pos=[],col=[],a=new THREE.Color(HUES[k]),white=new THREE.Color('#fff');
  for(let i=0;i<8;i++){const v=[i,i+1].map(n=>{const d=j-10+n*1.25,y=H(line(j),d)+.15+2.2*(n/8)**2;return[[line(d)-5,y,-d],[line(d)+5,y,-d]]});
   for(const p of[v[0][0],v[0][1],v[1][1],v[0][0],v[1][1],v[1][0]]){pos.push(...p);col.push(...(i%2?a:white).toArray())}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  group.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  for(const e of[-5.5,5.5]){const x=line(j)+e;mesh(new THREE.CylinderGeometry(.14,.14,4),M(HUES[k]),x,H(x,j)+2,j);mesh(new THREE.ConeGeometry(.6,1.1,4),B(0xffc43d),x,H(x,j)+4.5,j)}});
 function arch(text,d,w,h,color){const x=line(d),y=H(x,d),lift=h>4?8:5.5;mesh(new THREE.PlaneGeometry(w,h),board(text,w,h,color),x,y+lift,d+1);
  for(const s of[-1,1]){mesh(new THREE.CylinderGeometry(.35,.35,lift+4),M(0xd93a52),x+s*(w/2+.3),y+lift/2-1,d+1);mesh(new THREE.SphereGeometry(.7),B(0xffc43d),x+s*(w/2+.3),y+lift+2.6,d+1)}}
 STATIONS.forEach((d,i)=>arch(`المحطة ${i+1}`,d,13,2.6,HUES[i]));arch('نجم اللغة العربية',GATE+20,18,4.6,'#8a1c5a');
 const shape=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?.3:.7;shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 const sg=new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),gold=B(0xffc400),green=B(0x14c96b),items=[];
 stars.forEach((s,i)=>items.push([mesh(sg,gold,s.x,H(s.x,s.d)+1.1,s.d),'s'+i]));
 flags.forEach((s,i)=>{const p=mesh(new THREE.CylinderGeometry(.07,.07,2.6),gold,s.x,H(s.x,s.d)+1.3,s.d),c=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9),green);c.position.set(.7,.8,0);p.add(c);items.push([p,'f'+i])});
 const mc=document.createElement('canvas');mc.width=mc.height=128;{const g=mc.getContext('2d');g.fillStyle='#e03131';g.beginPath();g.arc(64,64,58,0,7);g.fill();g.lineWidth=8;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font='700 90px Tahoma';g.textAlign='center';g.textBaseline='middle';g.fillText('؟',64,70)}
 const mt=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(mc)});
 asks.forEach((a,i)=>{const m=new THREE.Sprite(mt);m.scale.set(1.8,1.8,1);m.position.set(a.x,H(a.x,a.d)+1.7,-a.d);group.add(m);items.push([m,'q'+i])});
 return{group,prewarm(){},reset(){},update(dt,S){for(const[m,id]of items){m.visible=!S.taken.has(id);if(id[0]==='s')m.rotation.y+=2*dt}}}}
