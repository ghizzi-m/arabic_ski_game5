export function createAudio({game}){
 let ac,out,slide,filter,muted=false;const btn=document.getElementById('mute');
 function init(){if(ac){ac.resume();return}ac=new AudioContext();out=ac.createGain();out.gain.value=muted?0:.5;out.connect(ac.destination);
  const buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ac.createBufferSource();src.buffer=buf;src.loop=true;filter=ac.createBiquadFilter();filter.type='lowpass';slide=ac.createGain();slide.gain.value=0;src.connect(filter).connect(slide).connect(out);src.start()}
 addEventListener('pointerdown',init);addEventListener('keydown',init);
 btn.onclick=()=>{muted=!muted;btn.textContent=muted?'🔇':'🔊';if(out)out.gain.value=muted?0:.5;btn.blur()};
 function tone(f,when=0,len=.18,type='sine',end=f){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+when;o.type=type;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
 const on=(e,f)=>game.bus.on(e,f);
 on('bonus',n=>{tone(880);tone(n>50?1760:1320,.08)});
 on('hit',()=>tone(180,0,.5,'sawtooth',40));on('takeoff',()=>tone(300,0,.15,'triangle',600));on('land',()=>tone(110,0,.15,'sine',50));
 on('station',()=>[523,659,784].forEach((f,i)=>tone(f,i*.12,.3,'triangle')));
 on('answer',ok=>ok?[660,880,1175].forEach((f,i)=>tone(f,i*.09)):[300,220].forEach((f,i)=>tone(f,i*.2,.3,'square')));
 // celebration: applause and fireworks, no melody
 function burst(when,len,freq,vol){if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*len|0,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**3;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(out);s.start(ac.currentTime+when)}
 on('finish',()=>{for(let i=0;i<300;i++)burst(Math.random()*4,.05,900+Math.random()*1500,.6);for(let i=0;i<7;i++){const t=i*.55;tone(500,t,.45,'sine',1600);burst(t+.45,.8,400+Math.random()*600,1.6)}});
 return{prewarm(){},reset(){},update(dt,S){if(!ac)return;const v=S.mode==='run'&&!S.air?Math.min(1,S.speed/120):0;
  slide.gain.setTargetAtTime(v*.35,ac.currentTime,.1);filter.frequency.value=400+v*2500+Math.abs(S.edge)*1500}}}
