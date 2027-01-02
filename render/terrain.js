import * as THREE from 'three';
import {line} from '../js/terrain.js';
export function createTerrainMesh({terrain,q}){
 const step=q==='low'?5:q==='ultra'?1.5:2.5,geo=new THREE.PlaneGeometry(280,3750,280/step|0,3750/step|0);
 geo.rotateX(-Math.PI/2);geo.translate(0,0,-1815);const p=geo.attributes.position,c=[];
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,terrain.height(x,z));
  const s=terrain.surface(x,z),off=Math.abs(x-line(-z)),n=Math.sin(x*.37+z*.11)*Math.sin(z*.23)*.03;
  let col=s==='ice'?[.45,.7,.85]:s==='rock'?[.25,.27,.32]:off<8?[.93,.95,1]:[.74,.82,.93];
  if(s==='snow'&&off<8&&Math.floor(-z/4)%2)col=[.86,.9,.98];
  c.push(col[0]+n,col[1]+n,col[2]+n)}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 return{group:new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true})),update(){},prewarm(){},reset(){}}}
