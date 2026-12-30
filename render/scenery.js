import * as THREE from 'three';
import {line} from '../js/terrain.js';import {HUES,asks,STATIONS,GATE,signs,trees,rocks,stars,flags} from '../js/world.js';
export function createScenery({terrain}){
 const group=new THREE.Group(),M=c=>new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}),B=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}),o=new THREE.Object3D();
 const H=(x,d)=>terrain.height(x,-d);
 const mesh=(geo,mat,x,y,d)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,-d);group.add(m);return m};
 function many(geo,color,list,dy){const im=new THREE.InstancedMesh(geo,M(color),list.length);list.forEach(({x,d,s},i)=>{o.position.set(x,H(x,d)+dy*s,-d);o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix)});group.add(im)}
 function board(text,w,h,bg,fg,font='Mirza'){const c=document.createElement('canvas');c.width=1024;c.height=1024*h/w|0;const g=c.getContext('2d');
  g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle='#ffc43d';g.lineWidth=20;g.strokeRect(18,18,c.width-36,c.height-36);
  g.fillStyle=fg;g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
  const rows=text.length>24?2:1,words=text.split(' ');let lines=[text];
  if(rows===2){let k=1;while(k<words.length-1&&words.slice(0,k).join(' ').length<text.length/2)k++;lines=[words.slice(0,k).join(' '),words.slice(k).join(' ')]}
  let f=c.height*(rows===2?.3:.45);do g.font=`${700} ${f}px "${font}",Tahoma`;while(lines.some(l=>g.measureText(l).width>940)&&(f-=4));
  lines.forEach((l,i)=>g.fillText(l,512,c.height*(rows===2?.32+i*.38:.5)));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshBasicMaterial({map:t})}
 // four kinds of tree: cedar, pine, blue spruce, snowy birch
 const kind=k=>trees.filter((_,i)=>i%4===k),part=(k,geo,color,y)=>many(geo.translate(0,y,0),color,kind(k),0),cone=(r,h)=>new THREE.ConeGeometry(r,h,10);
 part(0,new THREE.CylinderGeometry(.3,.5,3,7),0x6b4226,1.5);[[3,2.4],[2.4,3.4],[1.8,4.3],[1.1,5.1]].forEach(([r,y])=>{part(0,cone(r,1.1),0x2f5d46,y);part(0,cone(r*.55,.45),0xeef5fb,y+.4)});
 part(1,new THREE.CylinderGeometry(.25,.35,1.6,6),0x5a3b26,.8);part(1,cone(2,3.4),0x1f5540,3);part(1,cone(1.5,2.8),0x2a6b4f,4.6);part(1,cone(.8,1.4),0xf4f9ff,6);
 part(2,cone(1.5,5.5),0x3f7482,3.4);part(2,cone(1,3.2),0x5a92a0,5.4);part(2,cone(.35,.9),0xf4f9ff,7);
 part(3,new THREE.CylinderGeometry(.18,.28,4,7),0xe9e4da,2);part(3,new THREE.IcosahedronGeometry(1.5,1),0xbfd8e2,4.6);part(3,new THREE.IcosahedronGeometry(.9,1),0xe8f3f8,5.8);
 many(new THREE.DodecahedronGeometry(1),0x5d6470,rocks,.3);
 // side fences: posts with a rope on both edges
 const edges=[0,...STATIONS,2390];
 for(let k=0;k<edges.length-1;k++){const color=k<8?HUES[k]:'#c99a2e',posts=[];
  for(const off of[-10.3,10.3]){const rope=[];for(let d=edges[k];d<edges[k+1]+1;d+=6){const q=Math.min(d,edges[k+1]),x=line(q)+off;posts.push({x,d:q,s:1});rope.push(new THREE.Vector3(x,H(x,q)+1.2,-q))}
   group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rope),new THREE.LineBasicMaterial({color})))}
  many(new THREE.CylinderGeometry(.14,.14,1.4,6),color,posts,.65)}
 const pole=M(0x5a3b26),colors=['#0b4f6c','#7b2d5b','#1d6b45','#8a4b12'];
 signs.forEach((s,i)=>{const x=line(s.d)+s.side*14.5,y=H(x,s.d);const b=mesh(new THREE.PlaneGeometry(9,4),board(s.text,9,4,HUES[STATIONS.filter(t=>t<s.d).length],'#fff','Mirza'),x,y+4,s.d);b.rotation.y=-s.side*.45;
  for(const k of[-3.4,3.4])mesh(new THREE.CylinderGeometry(.15,.15,4),pole,x+k*Math.cos(b.rotation.y),y+1.2,s.d+k*Math.sin(b.rotation.y))});
 function arch(text,d,w,h,color){const x=line(d),y=H(x,d),lift=h>4?8:5.5;mesh(new THREE.PlaneGeometry(w,h),board(text,w,h,color,'#fff'),x,y+lift,d+1);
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
