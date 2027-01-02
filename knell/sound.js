// Every sound is made here, nothing is loaded.
'use strict';
const SND=(()=>{let A,out,nb,dr,br,mute=0,hb=0;const on=()=>A&&!mute;
 const G=(v,p=0)=>{const g=A.createGain(),n=A.createStereoPanner();g.gain.value=v;n.pan.value=p;g.connect(n).connect(out);return g};
 const nz=(v,p,type,f,q,t,at=.004,f2)=>{const s=A.createBufferSource(),b=A.createBiquadFilter(),g=G(0,p),n=A.currentTime;s.buffer=nb;s.loop=true;b.type=type;b.frequency.setValueAtTime(f,n);if(f2)b.frequency.exponentialRampToValueAtTime(f2,n+t);b.Q.value=q;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0001,n+t);s.connect(b).connect(g);s.start(n,Math.random());s.stop(n+t+.05)};
 const tone=(v,p,f,f2,t,type='sine',at=.003)=>{const o=A.createOscillator(),g=G(0,p),n=A.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(f2,n+t);g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+at);g.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(g);o.start(n);o.stop(n+t+.05)};
 return{start(){if(A){if(A.state==='suspended')A.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();out=A.createGain();out.gain.value=mute?0:.8;const cp=A.createDynamicsCompressor();cp.threshold.value=-7;cp.knee.value=5;cp.ratio.value=10;cp.attack.value=.002;cp.release.value=.12;out.connect(cp).connect(A.destination);
   nb=A.createBuffer(1,A.sampleRate*3,A.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
   const r=A.createBufferSource(),f=A.createBiquadFilter(),h=A.createBiquadFilter();r.buffer=nb;r.loop=true;f.type='lowpass';f.frequency.value=1500;h.type='highpass';h.frequency.value=380;br=G(.03);r.connect(f).connect(h).connect(br);r.start();
   dr=G(.022);for(const[q,v]of[[49,1],[49.6,1],[73.6,.5],[98.3,.25]]){const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=q;g.gain.value=v;o.connect(g).connect(dr);o.start()}},
  mute(){mute=mute?0:1;if(out)out.gain.value=mute?0:.8;return mute},
  tick(){if(!on())return;const n=A.currentTime;dr.gain.setTargetAtTime(.018+.05*Q.al,n,.4);br.gain.setTargetAtTime(.014+.034*clamp(1-Math.abs(P.x-180)/330,0,1),n,.2);if(P.st==='still'&&P.t%(Math.abs(P.x-Q.x)<60?34:52)===6){tone(.5,0,68,42,.14);setTimeout(()=>on()&&tone(.34,0,60,38,.13),150)}},
  bell(v,p=0,d=1){if(!on())return;for(const[m,a,t]of[[1,1,1.9],[2.01,.55,1.3],[2.74,.5,.9],[3.76,.3,.6],[5.43,.22,.35],[.5,.25,2.2]])tone(v*a*.3,p,1320*m,1318*m,t*d)},
  step(v,p=0){if(!on())return;tone(v*.7,p,150+Math.random()*30,70,.08);nz(v*.75,p,'lowpass',900,1,.07);if(Math.random()<.14)this.creak(v*.25,p)},
  creak(v,p=0){if(!on())return;const n=A.currentTime,o=A.createOscillator(),b=A.createBiquadFilter(),g=G(0,p),t=.35+Math.random()*.3,f=75+Math.random()*50;o.type='sawtooth';o.frequency.setValueAtTime(f,n);for(let k=1;k<9;k++)o.frequency.linearRampToValueAtTime(f*(1+.5*Math.random()),n+t*k/9);b.type='bandpass';b.frequency.value=900+Math.random()*700;b.Q.value=5;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v*.8,n+t*.3);g.gain.linearRampToValueAtTime(0,n+t);o.connect(b).connect(g);o.start(n);o.stop(n+t+.05)},
  breath(v,p=0){if(!on())return;nz(v*.85,p,'bandpass',520,2.5,1.5,.7,980);setTimeout(()=>on()&&nz(v*1.0,p,'bandpass',900,2,1.9,.3,340),1300)},
  whip(){if(on())nz(.12,0,'bandpass',900,1.5,.16,.05,2600)},
  clank(){if(!on())return;nz(.5,.3,'bandpass',2400,3,.1);for(const f of[610,934,1480,2210])tone(.12,.3,f,f*.98,.35,'triangle');tone(.5,.3,120,60,.18);setTimeout(()=>on()&&this.creak(1.6,.3),260)},
  thunder(v){if(!on())return;setTimeout(()=>on()&&nz(v*.9,-.2,'lowpass',210,.6,3.6,.25,55),500+Math.random()*700)},
  grab(){if(!on())return;nz(.5,0,'bandpass',1400,.8,1.3,.02,160);for(const f of[116,123.5,174.6,185,233,247])tone(.075,0,f,f*.86,1.9,'sawtooth',.02);tone(.7,0,70,32,.8)}}})();
