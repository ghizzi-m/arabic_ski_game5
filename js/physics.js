export const TUNE={g:9.81,freq:18,damp:.9,carve0:1.1,carve1:1.75,v0:9,v1:27,hold:.5,bite:.1,rMin:5.2,yawMax:2.6,
 mu:.05,drag:.0044,tuck:.68,brake:11,boost:4.5,boostMax:39,load:.45,pop0:2.3,pop1:5.2,coyote:.14,buffer:.14,spin:7.4,flip:6,
 assist:2.5,badYaw:.7,badFlip:.8,badHit:20,slide:8,crash:3.5,push:2.5};
const T=TUNE,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=(a,m=2*Math.PI)=>a-m*Math.round(a/m);
export function createPhysics(S,bus,ter){
 let edgeV,held,load,coy,buf,space,timer,armed;
 function reset(){edgeV=held=load=coy=buf=timer=0;space=false;const h=ter.height(0,0);
  Object.assign(S,{pos:{x:0,y:h,z:0},vel:{x:0,y:0,z:-6},dir:0,edge:0,slip:0,air:false,airT:0,spin:0,flip:0,grab:null,speed:0,alt:h})}
 const normal=(x,z)=>{const e=.5,a=(ter.height(x+e,z)-ter.height(x-e,z))/(2*e),b=(ter.height(x,z+e)-ter.height(x,z-e))/(2*e),l=Math.hypot(a,1,b);return{x:-a/l,y:1/l,z:-b/l}};
 function crash(){S.mode='crash';timer=T.crash;S.air=false;S.flip=S.spin=0;load=0;bus.emit('crash')}
 function step(dt,i){
  S.grab=S.mode==='run'?i.grab||null:null;S.tuck=!!i.tuck&&!i.brake;
  const p=S.pos,v=S.vel,surf=ter.surface(p.x,p.z),released=space&&!i.jump;
  buf=released?T.buffer:Math.max(0,buf-dt);
  if(i.jump&&!S.air)load=Math.min(T.load,load+dt);space=!!i.jump;
  let n=normal(p.x,p.z);
  if(S.mode==='crash'){timer-=dt;S.air=false;const s=Math.hypot(v.x,v.z),k=s?Math.max(0,s-T.slide*dt)/s:0;v.x*=k;v.z*=k;p.x+=v.x*dt;p.z+=v.z*dt;p.y=ter.height(p.x,p.z);v.y=0;
   if(timer<=0){S.mode='run';bus.emit('up')}}
  else{
   const sp=Math.hypot(v.x,v.y,v.z),steer=i.steer||0;
   if(!S.air){armed=!i.flip;
    coy=T.coyote;
    const w=T.freq/(1+sp/80);edgeV+=(w*w*(steer-S.edge)-2*T.damp*w*edgeV)*dt;S.edge+=edgeV*dt;
    held=Math.abs(S.edge)>.5?held+dt:0;
    const grip=surf==='ice'?.35:1;
    const acc=T.g*(T.carve0*Math.min(1,sp/6)+T.carve1*cl((sp-T.v0)/(T.v1-T.v0),0,1))*(held>T.hold?1+T.bite:1)*grip;
    let yaw=S.edge*Math.min(acc/Math.max(sp,1),Math.max(sp,2)/T.rMin,T.yawMax);
    if(surf==='rock')yaw+=Math.sin(S.clock*31)*.8;
    S.dir=wrap(S.dir+yaw*dt);
    const gn=-T.g*n.y;v.x+=-gn*n.x*dt;v.y+=(-T.g-gn*n.y)*dt;v.z+=-gn*n.z*dt;
    let f={x:Math.sin(S.dir),y:0,z:-Math.cos(S.dir)};f.y=-(n.x*f.x+n.z*f.z)/n.y;const l=Math.hypot(f.x,f.y,f.z);f.x/=l;f.y/=l;f.z/=l;
    const r={x:f.y*n.z-f.z*n.y,y:f.z*n.x-f.x*n.z,z:f.x*n.y-f.y*n.x};
    const side=v.x*r.x+v.y*r.y+v.z*r.z,g=(i.brake?6:acc+8*grip)*dt,cut=cl(side,-g,g),along=v.x*f.x+v.y*f.y+v.z*f.z;
    // carving turns sideways speed into forward speed; braking throws it away
    const keep=i.brake?0:(Math.sqrt(Math.max(0,along*along+side*side-(side-cut)**2))-Math.abs(along))*Math.sign(along||1);
    for(const k of'xyz')v[k]+=-r[k]*cut+f[k]*keep;
    S.slip+=((i.brake?1.1*(S.edge<0?-1:1):0)-S.slip)*Math.min(1,10*dt);
    const s=Math.hypot(v.x,v.y,v.z);
    if(s){const dec=((surf==='ice'?.02:T.mu)*T.g*n.y+T.drag*s*s*(i.tuck?T.tuck:1)+(i.brake?T.brake:0))*dt,k=Math.max(0,s-dec)/s;v.x*=k;v.y*=k;v.z*=k}
    if(i.tuck&&!i.brake&&s<T.boostMax){v.x+=f.x*T.boost*dt;v.y+=f.y*T.boost*dt;v.z+=f.z*T.boost*dt}
    if(s<4&&n.y>.97&&!i.brake){v.x+=f.x*T.push*dt;v.z+=f.z*T.push*dt}
   }else{
    coy=Math.max(0,coy-dt);S.airT+=dt;if(!i.flip)armed=true;const k=1-T.drag*sp*(i.tuck?T.tuck:1)*dt;v.x*=k;v.y=v.y*k-T.g*dt;v.z*=k;
    let spin=steer*T.spin,flip=(armed&&S.airT>.45?i.flip||0:0)*T.flip;
    if(p.y-ter.height(p.x,p.z)<T.assist&&v.y<0){
     if(!steer)spin=cl(-wrap(S.dir-Math.atan2(v.x,-v.z),Math.PI)*8,-4,4);
     if(!armed||!i.flip)flip=cl(-wrap(S.flip)*6,-3,3)}
    S.spin+=(spin-S.spin)*Math.min(1,10*dt);S.dir=wrap(S.dir+S.spin*dt);S.flip+=flip*dt;
   }
   // jump
   if((released&&coy>0)||(buf>0&&!S.air)){const pop=T.pop0+(T.pop1-T.pop0)*load/T.load;v.x+=n.x*pop;v.y+=n.y*pop;v.z+=n.z*pop;load=buf=coy=0;if(!S.air){S.air=true;S.airT=0;bus.emit('takeoff')}}
   const x=p.x+v.x*dt,z=p.z+v.z*dt,h=ter.height(x,z),y=p.y+v.y*dt;
   n=normal(x,z);p.x=x;p.z=z;
   if(!S.air){if(h<y-T.g*dt*dt-.001){S.air=true;S.airT=0;p.y=y;bus.emit('takeoff')}else{p.y=h;v.y=-(n.x*v.x+n.z*v.z)/n.y}}
   else if(y<=h){p.y=h;const hit=-(v.x*n.x+v.y*n.y+v.z*n.z);
    if(hit>0){v.x+=n.x*hit;v.y+=n.y*hit;v.z+=n.z*hit}
    const off=Math.abs(wrap(S.dir-Math.atan2(v.x,-v.z),Math.PI)),tumble=!S.safe&&S.airT>.15&&(off>T.badYaw||Math.abs(wrap(S.flip))>T.badFlip||hit>T.badHit);
    if(S.safe){S.dir=Math.atan2(v.x,-v.z);S.flip=0}S.air=false;bus.emit('land',{airT:S.airT,hit});S.airT=S.spin=S.flip=0;S.safe=false;if(tumble)crash()}
   else p.y=y;
  }
  S.speed=Math.hypot(v.x,v.y,v.z)*3.6;S.alt=p.y;
  if(-p.z>ter.end){S.mode='finish';bus.emit('finish')}
 }
 reset();return{step,reset,crash}
}
