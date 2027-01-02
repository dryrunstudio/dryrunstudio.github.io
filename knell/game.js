// Knell. One room, one rule: she can't see, she listens.
'use strict';
const cv=document.getElementById('game'),g2=cv.getContext('2d',{alpha:false});cv.width=W;cv.height=H;
const img=g2.createImageData(W,H),out=new Uint32Array(img.data.buffer),lw=new Float32Array(W*H),lc=new Float32Array(W*H),vg=new Float32Array(W*H);
for(let y=0;y<H;y++)for(let x=0;x<W;x++)vg[y*W+x]=Math.max(0,((x-160)/165)**2+((y-98)/112)**2-.42)*1.5;
paintRoom();
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---- light: every fixed lamp gets its map once, then only flickers
const LT=[];function lamp(x,y,z,r,g,w,hw=0){const x0=Math.max(0,x-r-hw),x1=Math.min(RW-1,x+r+hw),y0=Math.max(0,y-r),y1=Math.min(H-1,y+r),bw=x1-x0+1,a=new Float32Array(bw*(y1-y0+1));
 for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){const i=Y*RW+X,dx=clamp(X,x-hw,x+hw)-X,dy=y-Y,d=Math.hypot(dx,dy);if(d>=r)continue;const q=Math.hypot(d,z),f=1-d/r,n=BG.nx[i],m=BG.ny[i],k=(n*dx+m*dy+Math.sqrt(Math.max(0,1-n*n-m*m))*z)/q;a[(Y-y0)*bw+X-x0]=g*f*f*(.24+.9*clamp(k,0,1))}
 const L={x,y,z,r,g,w,x0,x1,y0,y1,bw,a,k:1,s:x*1.7};LT.push(L);return L}
const FL=[[14,82,1],[132,88,1],[263,107,.8],[453,78,.85]].map(([x,y,g])=>{const L=lamp(x,y,30,128,g*1.02,1);L.flame=1;return L});
const ember=lamp(476,146,26,92,.72,1),doorL=lamp(598,108,34,190,1.5,0),slit=lamp(598,150,11,44,.95,0,17);doorL.k=0;
const moon=new Float32Array(RW*H);for(let y=24;y<H;y++)for(let x=140;x<330;x++){const a=x-(y-62)*.72,i=y*RW+x;if(y<62?0:a>155&&a<205){const e=Math.min(1,Math.min(a-155,205-a)/6);if(BG.m[i]===M.floor&&y>149){const u=a-155,v=(y-150)/28;moon[i]=(Math.abs(u-25)<2||Math.abs(v-.4)<.06?.1:.62)*e}else moon[i]=.085*e}}
// ---- things that move
const key={l:0,r:0,run:0,jump:0,act:0,still:0},S3=new Spr(30,24,15,20);
for(let k=-10;k<=10;k++){for(let j=0;j<4;j++)S3.px(k,-15+j,M.plum,j===0?8:2-j*2,k/12,-.5+j*.3);S3.px(k,-11,M.wood,4,k/12)}for(const s of[-1,1])for(let j=0;j<11;j++){S3.px(s*(8+(j>>3)),-10+j,M.wood,4,s*.5);S3.px(s*(7+(j>>3)),-10+j,M.wood,-3)}for(let k=-7;k<8;k++)S3.px(k,-4,M.wood,0);
let P,Q,bellO,stool,door,rings,motes,T=0,cam=0,fade=1,fadeTo=0,msg='',flash=0,nextFlash=500,dim=1,over=0,hint={};
const motesN=34;
function reset(){P={x:66,y:GY,vx:0,vy:0,f:1,st:'idle',t:0,ph:0,on:1,has:1,cd:0,air:0};Q={x:412,st:'sit',r:0,f:-1,al:0,tx:0,t:0,look:0,rc:0,lo:0,mv:0,ln:0,rush:0};bellO={on:0,x:0,y:0,vx:0,vy:0,a:0,rest:0};stool={x:512,y:GY};door={o:0,open:0};rings=[];over=0;dim=1;fade=1;fadeTo=0;doorL.k=0;flash=0;
 motes=Array.from({length:motesN},(_,i)=>({x:hash(i,1)*RW,y:30+hash(i,2)*110,s:hash(i,3)*6}));say('Your own funeral. Get out before she hears you.',360)}
const el=document.getElementById('say');let sayT=0;function say(t,n=260){msg=t;sayT=n;el.textContent=t;el.classList.toggle('on',!!t)}
const once=(k,t,n)=>{if(!hint[k]){hint[k]=1;say(t,n)}};
// ---- noise: where, how far it carries
function noise(x,y,r,show=1){if(show)rings.push({x,y,r:4,max:r});const d=Math.abs(x-Q.x);if(Q.st==='grab'||over)return;if(d<r){if(Q.st==='sit'){Q.st='hear';Q.t=0;Q.tx=x;SND.creak(.5,pan(Q.x))}else if(Q.st!=='hear'||Q.t<40){Q.tx=x;if(Q.st==='feel'||Q.st==='back')Q.st='go'}}}
const pan=x=>clamp((x-cam-160)/190,-.9,.9);
const set=(s)=>{if(P.st!==s){P.st=s;P.t=0;P.ph=0}};
function step(){T++;const c=key,busy=P.st==='throw'||P.st==='land'||P.st==='caught';P.t++;if(P.cd)P.cd--;
 // the child
 if(!over){const mv=(c.r?1:0)-(c.l?1:0),near=Math.abs(P.x-stool.x)<20&&P.on&&P.y===GY&&stool.y===GY;
  if(P.st==='caught');else if(c.still&&P.on&&!busy){if(P.st!=='still'){set('still');P.br=0}P.vx=0;P.br++;if(P.br>430){noise(P.x,P.y-30,60);set('idle');c.still=0;say('You had to breathe.',160)}}
  else if(P.on&&c.act&&near&&!P.hold&&P.st!=='throw'&&(P.grip||c.actNew)){if(!P.grip){P.grip=stool.x-P.x;P.f=P.grip<0?-1:1;if(Math.abs(P.grip)<11)P.grip=13*P.f}set('pull');P.vx=mv*.46;P.ph+=Math.abs(P.vx)*.34;const nx=clamp(P.x+P.vx,20,600);if(mv){stool.x=clamp(nx+P.grip,30,612);if(P.t%26===1){noise(stool.x,GY,130);SND.creak(.35,pan(stool.x))}}}
  else{P.grip=0;if(P.st==='pull')set('idle');
   if(c.actNew&&P.has&&P.on&&!busy){set('throw');P.vx*=.3}
   if(P.st==='throw'){P.vx*=.8;if(P.t===15){P.has=0;Object.assign(bellO,{on:1,x:P.x+P.f*9,y:P.y-36,vx:P.f*2.5,vy:-2.7,a:0,rest:0});SND.whip()}if(P.t>29)set('idle')}
   else if(P.st==='land'){P.vx*=.7;if(P.t>9)set('idle')}
   else{const v=mv*(c.run?1.56:.6);P.vx+=(v-P.vx)*(P.on?.3:.08);if(mv)P.f=mv;if(Math.abs(P.vx)<.05)P.vx=0;
    if(P.on){if(c.jumpNew){P.vy=-4.3;P.on=0;set('jump');SND.step(.25,pan(P.x))}else if(Math.abs(P.vx)>1)set('run');else if(Math.abs(P.vx)>.12)set('walk');else set('idle')}}}
  // feet
  const old=P.ph;if(P.st==='walk')P.ph+=Math.abs(P.vx)/24*8;if(P.st==='run')P.ph+=Math.abs(P.vx)/48*8;if((P.st==='walk'||P.st==='run')&&Math.floor(old/4)!==Math.floor(P.ph/4)){const run=P.st==='run';noise(P.x,GY,run?132:25,run);SND.step(run?.55:.27,pan(P.x))}
  P.x=clamp(P.x+P.vx,18,door.o>.5?640:604);
  if(!P.on){P.vy+=.3;const y0=P.y;P.y+=P.vy;if(P.vy>.6&&P.st==='jump')set('fall');const top=Math.abs(P.x-stool.x)<14&&y0<=stool.y-15?stool.y-15:GY;if(P.vy>0&&P.y>=top){P.y=top;P.on=1;const hard=P.vy>3.4;P.vy=0;set('land');if(hard){noise(P.x,P.y,96)}SND.step(.4,pan(P.x))}
   if(!door.open&&P.y<GY-36&&Math.abs(P.x-590)<15){door.open=1;SND.clank();noise(590,80,620);Q.rush=1;say('Run.',140);flash=Math.max(flash,.35)}}
  else if(P.y<GY&&Math.abs(P.x-stool.x)>=14){P.on=0;P.vy=0;set('fall')}
  if(P.x>250&&P.has&&Q.st==='sit')once('a',"She can't see. She listens. Throw the bell away from you.",420);if(Q.st==='go'&&!over)once('b','Hold your breath when she comes close.',330);if(P.x>535&&!door.open)once('c','The bolt is too high. That footstool would do.',360);
  if(P.x>608&&door.o>.5){over=2;fadeTo=1;say('Out.',9999);SND.bell(.25,0,1.5);document.body.classList.add('done')}}
 // the bell
 if(bellO.on){const b=bellO;if(!b.rest){b.vy+=.19;b.x+=b.vx;b.y+=b.vy;b.a+=b.vx*.14;if(b.x<20||b.x>RW-22){b.vx*=-.6;b.x=clamp(b.x,20,RW-22)}if(b.y>GY-4){b.y=GY-4;const h=b.vy;b.vy*=-.46;b.vx*=.62;SND.bell(clamp(h/4,.15,.9),pan(b.x));noise(b.x,GY,clamp(h*130,90,430));if(h<.8){b.rest=1;b.a=1.35}P.cd=20}}
  else if(!over&&!P.cd&&P.on&&Math.abs(P.x-b.x)<9&&P.y===GY&&P.st!=='still'){b.on=0;P.has=1;SND.bell(.07,pan(b.x),.3);noise(P.x,GY,40,0)}}
 // the woman in black
 const q=Q,dP=Math.abs(P.x-q.x);q.t++;const to=(k,v,s)=>q[k]+=clamp(v-q[k],-s,s);q.mv*=.9;
 if(q.st==='sit'){to('r',0,.02);to('al',0,.01);to('look',0,.03);to('rc',0,.05);to('ln',0,.3)}
 if(q.st==='hear'){to('al',1,.05);to('look',(q.tx>q.x?-1:1)*1.2,.12);if(q.t>(q.rush?16:46)){q.st='rise';q.t=0;SND.creak(.8,pan(q.x))}}
 if(q.st==='rise'){to('r',1,q.rush?.03:.017);to('al',.75,.02);if(q.r>=1){q.st='go';q.t=0;SND.breath(.5,pan(q.x))}}
 if(q.st==='go'||q.st==='back'){const tx=q.st==='go'?q.tx:412,d=tx-q.x,sl=dP<30&&P.st==='still'?.46:1,v=clamp(d,-1,1)*(q.st==='go'?(q.rush?2:.78):.5)*sl;if(Math.abs(d)>1)q.f=Math.sign(d);q.x+=v;q.mv+=(Math.abs(v)*1.25-q.mv)*.2;to('rc',q.st==='go'?.85:.1,.02);to('lo',dP<30?.55:0,.02);to('ln',-7,.25);to('al',q.st==='go'?1:.3,.02);to('look',dP<34?1.3:0,.05);if(q.t%150===20)SND.breath(.55,pan(q.x));
  if(Math.abs(d)<=(q.st==='go'?16:1.5)){if(q.st==='go'){q.st='feel';q.t=0}else{q.x=412;q.f=-1;q.st='sit';q.t=0;SND.creak(.6,pan(q.x))}}}
 if(q.st==='feel'){to('ln',-12-4*Math.sin(q.t*.03),.3);to('rc',1,.03);to('lo',.5+.5*Math.sin(q.t*.045-1.5),.03);if(q.t===95){q.f*=-1;SND.breath(.6,pan(q.x))}if(q.t>200){q.st='back';q.t=0}}
 if(!over&&q.r>.9&&dP<21&&P.st!=='still'&&P.st!=='caught'){q.st='grab';q.t=0;q.f=P.x<q.x?-1:1;over=1;set('caught');P.f=P.x<q.x?1:-1;P.vx=0;P.y=GY;SND.grab()}
 if(q.st==='grab'){to('al',1,.2);to('rc',1,.1);to('lo',.75,.06);to('ln',-16,1);if(q.t>24)dim=Math.max(0,dim-.017);if(q.t===70)say('She tucks you back in.',150);if(q.t===165)fadeTo=1;if(q.t===215)reset()}
 // air, light, weather
 if(door.open&&door.o<1){door.o=Math.min(1,door.o+.0065);doorL.k=door.o}cam+=(clamp(P.x-160+P.f*26,0,RW-W)-cam)*.06;fade+=clamp(fadeTo-fade,-.03,.03);if(sayT&&--sayT===0)say('',0);
 if(--nextFlash<0){flash=calm?.25:.95;nextFlash=620+Math.random()*700;SND.thunder(.5+Math.random()*.5)}flash*=.925;
 for(const r of rings)r.r+=3.1;rings=rings.filter(r=>r.r<r.max);SND.tick();c.actNew=c.jumpNew=0}
// ---- picture
const px=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<W&&y<H)out[y*W+x]=c};
function draw(){const C=Math.round(cam),t=T/60;lw.fill(0);lc.fill(0);
 for(const L of LT){let k=L.k;if(L.flame)k*=.9+.07*Math.sin(t*9+L.s)+.06*Math.sin(t*23+L.s*3);if(L===ember)k*=.8+.16*Math.sin(t*3.1)+.06*Math.sin(t*11);if(L!==doorL&&L!==slit)k*=dim;L.now=k*L.g;if(k<=0)continue;const A=Math.max(L.x0,C),B=Math.min(L.x1,C+W-1),to=L.w?lw:lc;for(let y=L.y0;y<=L.y1;y++){let i=(y-L.y0)*L.bw+A-L.x0,o=y*W+A-C;for(let x=A;x<=B;x++)to[o++]+=L.a[i++]*k}}
 const mk=(1+flash*3.2)*dim,amb=.155*(.35+.65*dim)+flash*.34,hold=P.st==='still'?Math.min(1,P.t/50)*.9:0,sk=1+flash*3.6;
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const i=y*RW+x+C,m=BG.m[i],e=BG.e[i],D=B4[(y&3)*4+(x&3)];let s;
  if(e===1){const X=x+C,r=(y*1+T*3+hash(X>>1,7)*400|0)%(46+(X*13)%40);s=.9+(y-29)*.014+sk-1+(r<5?1.1:0)+D*.5;out[k]=COLD[m*6+clamp(Math.round(s),0,5)];continue}if(e===3){out[k]=COL[m*6+3+((x+y)&1)];continue}
  const w=lw[k],c=lc[k]+moon[i]*mk;if(e===2){s=(2.6+1.6*Math.sin(t*2.3+x*.7+y)+D)*dim;out[k]=COL[m*6+clamp(Math.round(s),0,5)];continue}
  s=(amb+w+c)*5.4+BG.b[i]*.1+D*.55-vg[k]*(1+hold);out[k]=(w>c*1.05+.03+D*.12?WARM:COLD)[m*6+clamp(Math.round(s),0,5)]}
 // door
 const oW=Math.round(42*sst(door.o));if(oW)for(let y=67;y<150;y++)for(let x=0;x<43;x++){const X=577+x-C;if(X<0||X>=W)continue;const D=B4[(y&3)*4+(X&3)];if(x<oW){const r=(y+T*2+hash(x,3)*300|0)%70<4;out[y*W+X]=COL[M.moon*6+clamp(Math.round(3.6+(y-67)/60+(r?1:0)+D*.8),0,5)]}else{const u=577+Math.floor((x-oW)/(43-oW)*42),i=y*RW+u;out[y*W+X]=COLD[BG.m[i]*6+clamp(Math.round(1.2+BG.b[i]*.1+D*.5),0,5)]}}
 if(door.o<.5)for(let k=0;k<11;k++)for(let j=0;j<3;j++)px(584+k-C+(door.open?5:0),79+j,WARM[M.brass*6+clamp(3-j+(k===2?1:0),0,5)]);
 const L2=LT.filter(L=>L.now>0&&L.x+L.r>C-20&&L.x-L.r<C+W+20).map(L=>({x:L.x-C,y:L.y,z:L.z+6,r:L.r*1.15,g:L.now*1.1,w:L.w}));const inM=clamp(1-Math.abs(P.x-232)/40,0,1);
 const put=(S,x,y,fl,am,rim)=>shadeSprite(S,out,W,Math.round(x)-C-(fl?S.w-1-S.ax:S.ax),Math.round(y)-S.ay,fl,L2,am,rim);
 for(const[x,y]of EYES){const X=x-C;px(X,y,COLD[M.skin*6+1]);px(X+Math.sign(Math.round((P.x-x)/40)),y,COL[M.ink*6])}
 const sh=(x,w)=>{for(let y=151;y<158;y++)for(let k=-w;k<=w;k++)if((k*k)/(w*w)+((y-154)**2)/10<1&&((x+k+y)&1)){const X=Math.round(x)+k-C;if(X>=0&&X<W)out[y*W+X]=COL[M.floor*6]}};
 sh(stool.x,12);put(S3,stool.x,stool.y,0,.2);
 if(bellO.on){S4.clear();bell(S4,0,0,bellO.a,.86);put(S4,bellO.x,bellO.y,0,.5)}
 sh(Q.x+(1-Q.r)*4,16);mourner({r:Q.r,t:t,look:Q.look,alert:Math.max(Q.al,flash>.3&&Q.st==='sit'?.85:0),lean:Q.ln,reach:Q.rc,low:Q.lo,mv:-Q.mv,bob:Q.r<.1?.6*Math.sin(t*1.3):0});put(S2,Q.x,GY,Q.f>0,.13+flash*.2+(1-dim)*.1,flash*2);
 const v=MOVES[P.st],i=P.st==='walk'||P.st==='run'||P.st==='pull'?Math.floor(P.ph)%v.n:P.st==='idle'||P.st==='still'||P.st==='fall'?Math.floor(P.t/60*v.fps)%v.n:Math.min(v.n-1,Math.floor(P.t/60*v.fps)),po={...v.f(i)};if(!P.has)po.bell=0;if(P.st==='throw'&&!P.has)po.bell=0;if(P.st==='run'&&P.has){po.bell=1;po.ba=.5}
 if(P.on)sh(P.x,7);knell(po);put(S1,P.x,P.y,P.f<0,.3+inM*.3+flash*.3,(inM>.3?1:0)+flash*1.5);
 // flames, dust, sound you can see
 for(const L of FL){const X=L.x-C,k=dim;if(k<.25)continue;const sw=Math.round(Math.sin(t*7+L.s)*.8);for(let j=0;j<6;j++){const w=[1,1.6,1.6,1,.6,.3][j];for(let a=-2;a<=2;a++)if(Math.abs(a-.5)<=w)px(X+a+(j>3?sw:0),L.y+1-j,COL[(j<1?M.moon:M.brass)*6+(j<1?2:j<4?5:4)])}px(X,L.y+2,COL[M.ink*6])}
 for(const d of motes){const x=(d.x+t*2.2+5*Math.sin(t*.4+d.s))%RW-C,y=d.y+4*Math.sin(t*.5+d.s*2);if(x<0||x>=W)continue;const k=(y|0)*W+(x|0);if(lw[k]>.3)out[k]=COL[M.brass*6+3];else if(lc[k]+moon[(y|0)*RW+(x|0)+C]>.08)out[k]=COL[M.moon*6+3]}
 for(const r of rings){const a=1-r.r/r.max,n=Math.round(r.r*5);for(let k=0;k<n;k++){if(hash(k,r.r|0)>a*.8)continue;const q=k/n*6.283,X=r.x-C+Math.cos(q)*r.r,Y=r.y-6+Math.sin(q)*r.r*.5;if(Y<178)px(X,Y,COL[M.moon*6+(a>.5?4:3)])}}
 // chair backs in front of us
 for(const x0 of[40,150,262,420,540,690,800]){const X=Math.round(x0-cam*1.38);if(X<-40||X>W+40)continue;for(let y=159;y<H;y++)for(let x=-13;x<=13;x++){const top=159+(x*x>>5),post=Math.abs(x)>10,rail=y<top+5||(y>top+9&&y<top+12);if(y>=top&&(post||rail||Math.abs(x)<2))px(X+x,y,COL[M.ink*6+(y===top?2:0)])}}
 if(fade>0)for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++)if(fade+B4[(y&3)*4+(x&3)]*.98>.5)out[k]=COL[M.ink*6];
 g2.putImageData(img,0,0)}
const S4=new Spr(18,18,9,9);
// ---- keys and fingers
const MAP={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'jump',KeyW:'jump',Space:'jump',ShiftLeft:'run',ShiftRight:'run',KeyX:'act',KeyE:'act',ArrowDown:'still',KeyS:'still'};
const press=(k,v)=>{if(v&&!key[k]){if(k==='act')key.actNew=1;if(k==='jump')key.jumpNew=1}key[k]=v;if(v){SND.start();if(over===2&&fade>.95){document.body.classList.remove('done');hint={};reset()}}};
addEventListener('keydown',e=>{const k=MAP[e.code];if(!k||!vis||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&a!==document.body&&a!==cv&&(e.code==='Space'))return;e.preventDefault();if(!e.repeat)press(k,1)});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)press(k,0)});addEventListener('blur',()=>{for(const k in key)key[k]=0});
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,up=e=>{e.preventDefault();press(k,0);b.classList.remove('on')};b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);if(k==='run'){press('run',key.run?0:1);b.classList.toggle('on',!!key.run);return}press(k,1);b.classList.add('on')});if(k!=='run')for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,up);b.addEventListener('contextmenu',e=>e.preventDefault())});
