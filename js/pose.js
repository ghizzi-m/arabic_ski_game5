// head tracking by template matching + raised hands by change in the top corners. No model, nothing leaves the device.
export function createPose(video,view,status){
 const W=64,H=48,TW=16,TH=18,X0=24,Y0=10,g=view.getContext('2d',{willReadFrequently:true});
 let ref=null,tpl=null,timer,stream,x=X0,y=Y0;const input={on:false,steer:0,tuck:false,jump:false,brake:false};
 const grey=()=>{g.save();g.scale(-1,1);g.drawImage(video,-W,0,W,H);g.restore();const d=g.getImageData(0,0,W,H).data,a=new Float32Array(W*H);for(let i=0;i<a.length;i++)a[i]=(d[i*4]+d[i*4+1]*2+d[i*4+2])/4;return a};
 const change=(a,x0)=>{let s=0;for(let j=0;j<14;j++)for(let i=x0;i<x0+14;i++)s+=Math.abs(a[j*W+i]-ref[j*W+i]);return s/196};
 function tick(){const a=grey();if(tpl){let best=1e12,bx=x,by=y;
   for(let v=0;v<=H-TH;v+=1)for(let u=0;u<=W-TW;u+=1){let s=0;for(let j=0;j<TH&&s<best;j+=2)for(let i=0;i<TW;i+=2)s+=Math.abs(a[(v+j)*W+u+i]-tpl[j*TW+i]);s+=(Math.abs(u-x)+Math.abs(v-y))*12;if(s<best){best=s;bx=u;by=v}}
   x=bx;y=by;const dx=x-X0,dy=y-Y0;input.steer=Math.abs(dx)<3?0:Math.max(-1,Math.min(1,dx/12));input.tuck=dy>5;input.jump=dy<-4;input.brake=change(a,0)>30&&change(a,W-14)>30;
   status.textContent=input.brake?'✋ فرملة':input.jump?'⬆ قفز':input.tuck?'⬇ سرعة':input.steer>0?'➡ يمين':input.steer<0?'⬅ يسار':'● ثابت'}
  g.strokeStyle='#ffc43d';g.strokeRect(tpl?x:X0,tpl?y:Y0,TW,TH)}
 function calibrate(){tpl=null;input.steer=0;input.tuck=input.jump=input.brake=false;let n=5;const count=()=>{if(!stream)return;if(n){status.textContent=`ضع وجهك في المربع وأنزل يديك… ${n--}`;setTimeout(count,1000);return}
   ref=grey();tpl=new Float32Array(TW*TH);for(let j=0;j<TH;j++)for(let i=0;i<TW;i++)tpl[j*TW+i]=ref[(Y0+j)*W+X0+i];x=X0;y=Y0};count()}
 function stop(){clearInterval(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;input.on=false}
 async function start(){stream=await navigator.mediaDevices.getUserMedia({video:{width:320,height:240}});video.srcObject=stream;await video.play();input.on=true;timer=setInterval(tick,66);calibrate()}
 return{input,start,stop,calibrate}}
