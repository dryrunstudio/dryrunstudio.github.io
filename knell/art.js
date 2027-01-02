// Knell: palette, light, and the three figures (child, mourner, bell). Everything is drawn pixel by pixel at 320x180.
'use strict';
const W=320,H=180,RW=640,GY=154;
const hex=h=>{const n=parseInt(h.slice(1),16);return ((255<<24)|((n&255)<<16)|((n>>8&255)<<8)|(n>>16))>>>0};
const M={none:0},PAL=[0,0,0,0,0,0];
const ramp=(k,s)=>{M[k]=PAL.length/6;s.split(' ').forEach(c=>PAL.push(hex('#'+c)))};
ramp('ink','050509 07070c 0a0a11 0e0f18 141722 1b202d');
ramp('wall','091113 0d1b1d 132828 1b3936 29504a 426f61');
ramp('pap','0a1416 102223 173131 234641 376257 588673');
ramp('wood','0b090d 160f14 251619 3a2220 563628 7c563a');
ramp('floor','0a090e 14111a 211923 33262c 4c3a38 73594c');
ramp('black','06060b 0a0b13 11131e 1a1f2d 293443 42566a');
ramp('linen','1b1c2a 33364a 5b5e70 908f8f c6bfa8 f2e9cc');
ramp('skin','1a2130 334251 5c747a 8fa79e c3d1b9 eef2d8');
ramp('hair','08060b 0e0a14 1a1122 2c1d37 47304f 684c6e');
ramp('rust','1c0d14 3a171b 672a24 9a452d cb743e f0ae60');
ramp('brass','20130f 44260f 7c4b17 b87f27 e9b947 fff3b0');
ramp('moon','0c1620 173040 2f5661 588b8d 98c5b6 e6f6dc');
ramp('plum','0c070e 180c18 281225 3e1c35 5a2b48 7d4362');
const COL=new Uint32Array(PAL);
const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5);
const hash=(a,b=0)=>{let n=(a*374761393+b*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sst=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};

// ---- a small canvas that keeps material, shade, surface direction and glow for each pixel
class Spr{constructor(w,h,ax,ay){Object.assign(this,{w,h,ax,ay});this.m=new Uint8Array(w*h);this.b=new Int8Array(w*h);this.nx=new Float32Array(w*h);this.ny=new Float32Array(w*h);this.e=new Uint8Array(w*h)}
 clear(){this.m.fill(0);this.e.fill(0);return this}
 px(x,y,m,b=0,nx=0,ny=0,e=0){x=Math.round(x)+this.ax;y=Math.round(y)+this.ay;if(x<0||y<0||x>=this.w||y>=this.h)return;const i=y*this.w+x;this.m[i]=m;this.b[i]=b;this.nx[i]=nx;this.ny[i]=ny;this.e[i]=e}
 limb(x0,y0,x1,y1,r,m,b=0){const dx=x1-x0,dy=y1-y0,l2=dx*dx+dy*dy||1e-6,l=Math.sqrt(l2);for(let y=Math.floor(Math.min(y0,y1)-r);y<=Math.ceil(Math.max(y0,y1)+r);y++)for(let x=Math.floor(Math.min(x0,x1)-r);x<=Math.ceil(Math.max(x0,x1)+r);x++){const t=clamp(((x-x0)*dx+(y-y0)*dy)/l2,0,1),ex=x-x0-dx*t,ey=y-y0-dy*t;if(ex*ex+ey*ey<=r*r)this.px(x,y,m,b,clamp(ex/r,-1,1)*.9,clamp(ey/r,-1,1)*.9)}}
 map(x0,y0,rows,leg,cx,cy,rx,ry){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const q=leg[r[i]];if(q)this.px(x0+i,y0+j,q[0],q[1],clamp((i-cx)/rx,-1,1)*.85,clamp((j-cy)/ry,-1,1)*.8,q[2]||0)}})}
}
const ik=(ax,ay,tx,ty,a,b,s)=>{let d=Math.hypot(tx-ax,ty-ay);d=clamp(d,Math.abs(a-b)+.05,a+b-.05);const g=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1)),q=Math.atan2(ty-ay,tx-ax);return[ax+Math.cos(q+s*g)*a,ay+Math.sin(q+s*g)*a]};

// ---- the child
const HEAD=[
'......hhHHHhh.....',
'....hhHHHhHHHhh...',
'...hhHhhHHhhHHhh..',
'..hfFghHhfFghhhgh.',
'.hhffgFfggffFgfFh.',
'.hHggffhgFfgghffgh',
'.hHhdsshsshsshsSh.',
'hhHhdsSSSSSSSSSSs.',
'hHhdsSccCSSSSkkSs.',
'hHhdscCCCcSSSkkkS.',
'hHhdscCCCcSSSkekS.',
'hhHdscCCcbSSSkkkS.',
'hhHhdsbcbsSSSSkSs.',
'.hHhdssSSSSSSSSSs.',
'.hHhhdsSSSSkkSSs..',
'.hhHhhddsssssSd...',
'..hHhh..dddddd....',
'..hhh....dd.......'];
const LEG={h:[M.hair,-1],H:[M.hair,6],s:[M.skin,0],S:[M.skin,3],d:[M.skin,-5],k:[M.ink,-4],e:[M.moon,0,6],c:[M.brass,0],C:[M.brass,5],b:[M.brass,-5],f:[M.rust,0],F:[M.rust,5],g:[M.rust,-7]};
const put=(r,x,t)=>r.slice(0,x)+t+r.slice(x+t.length);
const faces={open:HEAD};
faces.shut=HEAD.map((r,j)=>j>7&&j<13?put(r,13,j===11?'kkk':'SSS'):r);
faces.wide=HEAD.map((r,j)=>j===7?put(r,13,'kk'):j===8?put(r,12,'kkkk'):j===9?put(r,12,'kkek'):j===10?put(r,12,'kkek'):j===11?put(r,12,'kkkk'):j===12?put(r,13,'kkS'):j===13||j===14?put(r,10,'kkk'):r);
faces.look=HEAD.map((r,j)=>j===10?put(r,13,'ekk'):r);
const S1=new Spr(72,64,34,58);
function knell(P,S=S1){ S.clear(); const x=P.x||0,y=P.y||0,up=P.up||0,ln=P.lean||0,hip=[x,-10+y],sh=[Math.round(x+ln*.7),-24+y+up+(P.cr||0)];
 const nS=[sh[0]-1,sh[1]+1],fS=[sh[0]+3,sh[1]+1],nh=[nS[0]+P.nh[0],nS[1]+P.nh[1]],fh=[fS[0]+P.fh[0],fS[1]+P.fh[1]];
 // far arm and far leg, a shade darker
 let e=ik(...fS,...fh,5.2,5.2,P.fe||-1); S.limb(...fS,...e.map(Math.round),1.1,M.linen,-6);S.limb(...e.map(Math.round),...fh,1.1,M.linen,-5);S.limb(fh[0],fh[1],fh[0]+.5,fh[1]+.5,.9,M.skin,-3);
 const leg=(hx,f,b,shoe)=>{const a=[hip[0]+hx,hip[1]],k=ik(...a,f[0],f[1]-1.5,4.8,4.8,-1);S.limb(a[0],a[1],Math.round(k[0])+.5,Math.round(k[1]),.85,M.skin,b);S.limb(Math.round(k[0])+.5,Math.round(k[1]),f[0]+.5,f[1]-1,.85,M.skin,b);
  const m=shoe?M.plum:M.skin,c=shoe?2:b,t=f[2]||0;for(let i=-1;i<4;i++)S.px(f[0]+i,f[1]-(t>0&&i>0?Math.round(t*i*.5):0)+(t<0&&i<1?Math.round(t*1.4):0),m,c-2,i/4,.5);for(let i=-1;i<2;i++)S.px(f[0]+i,f[1]-1+(t<0&&i<1?Math.round(t*1.4):0),m,c+2,i/3,-.3)};
 leg(1.5,P.ff,-6,0);
 // loose hair behind the head
 const hd=[sh[0]+(P.hx||0)+Math.round(ln*.25),sh[1]+(P.hy||0)],lg=P.hair||[0,9];
 for(let i=0;i<5;i++){const a=[hd[0]-8+i*1.3,hd[1]-5-i*.4],w=.75+i*.12,b=[a[0]+lg[0]*w-1+i*.5,a[1]+lg[1]*w+(i%2)];S.limb(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2+(lg[1]>0?.8:0),1,M.hair,i%2?1:-1);S.limb((a[0]+b[0])/2,(a[1]+b[1])/2+(lg[1]>0?.8:0),b[0],b[1],.6,M.hair,i%2?5:0)}
 leg(-1.5,P.nf,0,1);
 // burial shirt, row by row, torn hem
 const K=Math.max(15+(P.len||0),hip[1]-sh[1]),sw=P.sway||0,pf=P.puff||0;
 for(let k=0;k<=K;k++){const t=k/15,c=lerp(sh[0]+1,x+sw,Math.pow(t,1.15)),hw=3.4+2.9*t+pf*t*t,yy=sh[1]+k-(up&&k>9?Math.round(up*(k-9)/6):0),dy=Math.round(lerp(0,P.hipd||0,t));
  for(let q=Math.ceil(c-hw);q<=Math.floor(c+hw);q++){const u=(q-c)/hw;if(k===K&&hash(Math.round(u*5)+7,3)<.5)continue;if(k===K-1&&hash(Math.round(u*4)+2,9)<.18)continue;
   let b=1;const f=Math.sin(u*4.4+t*1.6+sw*.25);if(f>.72)b-=5;if(f<-.86)b+=3;if(t>.62&&hash(Math.round(u*6)+20,k)<(t-.55)*.9)b-=7;S.px(q,yy+dy,M.linen,b,u*.95,-.25+.3*t)}}
 S.px(sh[0]+3,sh[1]+4,M.plum,2,.4);S.px(sh[0]+3,sh[1]+8,M.plum,2,.4);
 // near arm
 e=ik(...nS,...nh,5.4,5.4,P.ne||1); S.limb(...nS,...e.map(Math.round),1.25,M.linen,2);S.limb(...e.map(Math.round),...nh,1.1,M.linen,3);S.px(Math.round(nh[0])-1,Math.round(nh[1])+1,M.linen,-4);
 // head, then the bow under the chin
 S.map(hd[0]-9,hd[1]-17,faces[P.face||'open'],LEG,8,9,9,9);
 for(const[i,j,b]of[[0,1,3],[1,1,5],[2,1,-2],[3,1,4],[4,1,2],[0,2,0],[4,2,-2],[1,3,-3]])S.px(hd[0]+i-1,hd[1]+j-1,M.plum,b,i/4-.5,0);
 if(P.glint)for(const[i,j]of[[-3,-7],[-4,-7],[-2,-7],[-3,-8],[-3,-6]])S.px(hd[0]+i-1,hd[1]+j,M.brass,0,0,0,6);
 if(P.bell)bell(S,nh[0]+1.5,nh[1]+2.5,P.ba||0,.86);
 S.limb(nh[0],nh[1],nh[0]+.6,nh[1]+.4,1,M.skin,2);
 S.hand=[nh[0],nh[1]]; return S}
// the bell: a = angle
function bell(S,cx,cy,a,s=1){const c=Math.cos(a),n=Math.sin(a);for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){const X=Math.round(cx)+i,Y=Math.round(cy)+j,u=((X-cx)*c+(Y-cy)*n)/s,v=(-(X-cx)*n+(Y-cy)*c)/s;const hw=v<-4.6||v>3.4?-1:v<-3.4?1:v<-2?2.1:v<1?2.9:v<2.4?3.5:4.5;if(Math.abs(u)<=hw)S.px(X,Y,M.brass,v>2.4?-3:u<-.8&&u>-2.2?5:0,u/4.5,v/6);else if(v>3.4&&v<5&&Math.abs(u)<1)S.px(X,Y,M.brass,-4)}}

// ---- every move of the child: name, frames per second, poses
const wave=(i,n)=>Math.sin(i/n*Math.PI*2);
function gait(i,n,sx,lift,duty,flat){const f=q=>{q=((q%1)+1)%1;if(q<duty)return[Math.round(lerp(sx,-sx,q/duty)),0,0];const s=(q-duty)/(1-duty);return[Math.round(lerp(-sx,sx,sst(s))),-Math.round(lift*Math.sin(Math.PI*Math.min(1,s*1.08))),s<.45?-1.2:s>.75?flat:0]};return[f(i/n),f(i/n+.5)]}
const MOVES={
 idle:{fps:5,n:8,f:i=>({up:i>1&&i<6?-1:0,nh:[4,5],fh:[0,10],nf:[-2,0],ff:[3,0],sway:.4*wave(i,8),face:i===6?'shut':i===3?'look':'open',bell:1,hair:[i>3?0:-.6,9],glint:i===1})},
 walk:{fps:11,n:8,f:i=>{const[a,b]=gait(i,8,6,4,.5,1);return{lean:1.5,up:i%4===1||i%4===2?-1:0,nf:a,ff:b,nh:[4,4],fh:[3+Math.round(2*wave(i,8)),8],sway:-1-.8*wave(i*2,8),hair:[-2-.8*wave(i*2+1,8),8],bell:1,hx:1}}},
 run:{fps:15,n:8,f:i=>{const[a,b]=gait(i,8,9,7,.38,1.5),air=i%4===3?-2:i%4===0?-1:0;a[1]+=a[1]<0?air:0;b[1]+=b[1]<0?air:0;return{lean:6,y:air,hx:1,nf:a,ff:b,nh:[-7+Math.round(1.6*wave(i,8)),4-Math.round(1.5*wave(i,8))],ne:1,fh:[5+Math.round(2*wave(i+4,8)),2],fe:1,sway:-4.5-1.2*wave(i*2,8),puff:.6,hair:[-8.5,2.4+1.4*wave(i*2,8)],face:'open'}}},
 jump:{fps:10,n:3,f:i=>({lean:2,nf:[[-3,0,-1.2],[1,-5],[3,-6]][i],ff:[[4,-3],[-4,-2,-1],[-3,-4,-1]][i],nh:[[5,4],[5,3],[5,2]][i],fh:[[3,6],[8,3],[9,1]][i],sway:-1,len:1,hair:[-3,9],bell:1})},
 fall:{fps:9,n:2,f:i=>({lean:0,nf:[3,-3+i,0],ff:[-3,-1,-.8],nh:[4,3],fh:[9,-3-i*2],fe:1,sway:.6,puff:3.4,len:-3,up:-1,hair:[-4+i*2,-7-i],face:'wide',bell:1})},
 land:{fps:12,n:3,f:i=>({y:[3,5,2][i],lean:2,nf:[-5,0],ff:[5,0],nh:[4,5],fh:[6,6],sway:-.5,puff:[2,2.4,1][i],len:[-2,-4,-1][i],hair:[-1,[6,10,9][i]],face:i<2?'shut':'open',bell:1})},
 throw:{fps:12,n:6,f:i=>({lean:[-2,-4,2,6,5,2][i],nf:[-4,0],ff:[[3,0],[4,-1,1],[6,0],[6,0],[6,0],[4,0]][i],nh:[[-4,1],[-7,-6],[1,-10],[9,-5],[9,2],[5,6]][i],ne:i<3?-1:1,fh:[[5,4],[7,1],[3,6],[-3,7],[-4,7],[-1,9]][i],sway:[1,2,0,-3,-3,-1][i],hair:[[0,9],[3,8],[1,8],[-4,7],[-5,7],[-2,9]][i],bell:i<3,ba:-.8,face:'open'})},
 pull:{fps:10,n:4,f:i=>({lean:[5,1,-4,-2][i],nf:[-5,0],ff:[5,0],nh:[[9,2],[6,3],[2,3],[5,3]][i],fh:[[6,3],[2,4],[-2,4],[1,4]][i],fe:1,sway:[-2,0,2,1][i],hair:[[-4,8],[-1,9],[3,8],[1,9]][i],face:i===2?'shut':'open'})},
 still:{fps:7,n:4,f:i=>({x:i===1?1:0,up:1,nh:[6,-3],ne:1,fh:[5,-4],fe:1,nf:[-2,0],ff:[2,0],sway:0,hair:[i===1?-.8:0,8],face:'wide',hy:1,hx:0})},
 caught:{fps:8,n:5,f:i=>({y:[0,2,5,6,6][i],lean:[-5,-6,-2,3,5][i],nf:[[-2,0],[-4,0],[-5,0],[-6,0],[-6,0]][i],ff:[[5,-2,1],[5,0],[4,0],[3,0],[3,0]][i],nh:[[-7,-5],[-4,-7],[3,-6],[5,-7],[4,-8]][i],ne:-1,fh:[[7,-5],[5,-7],[3,-7],[1,-8],[0,-9]][i],fe:1,sway:[2,2,0,-1,-1][i],puff:[0,1,2,3,3][i],len:[0,-2,-5,-6,-6][i],hair:[[4,6],[5,4],[-1,9],[-3,8],[-3,8]][i],face:i<2?'wide':'shut',cr:[0,0,1,3,3][i]})}};

// ---- the mourner. r: 0 sits, 1 stands. look: where the head points. reach: hands out. Faces left.
const S2=new Spr(112,100,60,92);
function mourner(q,S=S2){S.clear();const r=sst(q.r),T=q.t||0,top=lerp(-61,-79,r)+(q.bob||0),back=lerp(7,0,r),ln=(q.lean||0),yh=top+13,lap=lerp(-27,-36,r);
 const prof=y=>{ // left and right edge of the dress at height y
  const t=clamp((y-top)/(0-top),0,1);let l,g;
  if(y<yh){const k=(y-top)/13,w=6.4*Math.sqrt(clamp(1-Math.pow(1-k*1.25,2),0,1)*.96+.04);l=-w;g=w}
  else if(y<yh+5){const k=(y-yh)/5;l=lerp(-5.6,-7.5,k);g=lerp(5.8,8.5,k)}
  else{const k=clamp((y-yh-5)/(-yh-5),0,1);const sl=-7.5-6.5*Math.pow(k,1.5),sg=8.5+10*Math.pow(k,1.7);const y2=clamp((y-lap)/6,0,1),zl=-7.5-12*sst(y2)*(y>lap-2?1:0),zg=8.5;l=lerp(zl,sl,r);g=lerp(zg,sg,r)}
  const lag=Math.pow(t,1.6),m=(q.mv||0);return[l+back+ln*(1-t)-m*3*lag+.9*Math.sin(T*3+y*.13)*lag*Math.abs(m||.3),g+back+ln*(1-t)*.9+Math.abs(m)*3*lag-m*3*lag+1.2*Math.sin(T*2.6+y*.11+1)*lag*Math.abs(m||.3)]};
 for(let y=Math.ceil(top);y<=0;y++){const[l,g]=prof(y),c=(l+g)/2,hw=(g-l)/2;for(let x=Math.ceil(l);x<=Math.floor(g);x++){const u=(x-c)/hw,f=Math.sin(u*6.2+y*.045+(y>lap?u*2:0))+.35*Math.sin(u*15);let b=f>.8?5:f<-.75?-4:0;if(y===0&&hash(x,5)<.4)continue;S.px(x,y,M.black,b,u*.97,y<yh?-.5:-.1)}}
 const hx=back+ln+(q.look||0)*-1.6,hy=top+7;
 // the face, only half there behind the veil
 const al=q.alert||0;for(let j=-5;j<=6;j++)for(let i=-4;i<=3;i++){if((i*i)/14+(j*j)/34>1)continue;const X=Math.round(hx-1.6+i),Y=Math.round(hy+j);if((X+Y)&1&&al<.6)continue;let m=M.skin,b=-9+al*7;if(j>=-2&&j<=0&&(i===-2||i===-3||i===1||i===0)){m=M.ink;b=-4}if(al>.3&&j>=3&&j<=3+Math.round(al*3)&&i>-3&&i<1){m=M.ink;b=-6}S.px(X,Y,m,b,i/4,j/6)}
 // arms and long hands
 const rc=q.reach||0,low=q.low||0,sx=-5+back+ln,sy=yh+8;for(const k of[1,0]){const hxy=[lerp(-7+back*.2+k*3,-19-k*4,rc),lerp(lerp(lap-3,-40,r)+k*2,lerp(sy+5+k*4,-9-k*3,low),rc)],e=ik(sx+k*3,sy,...hxy,11,11,rc>.3?1:-1);S.limb(sx+k*3,sy,e[0],e[1],2.1,M.black,k?-3:2);S.limb(e[0],e[1],hxy[0],hxy[1],1.5,M.black,k?-2:3);
  for(let f=0;f<4;f++){const a=(rc>.3?Math.PI-.5+f*.34+low*-.9:2.2+f*.3),L=rc>.3?5.5-Math.abs(f-1.4):2.6;S.limb(hxy[0],hxy[1],hxy[0]+Math.cos(a)*L,hxy[1]+Math.sin(a)*L,.55,M.skin,k?-4:1)}}
 // the veil: every second pixel, so the room shows through
 const vl=yh+lerp(22,26,r);for(let y=Math.ceil(top)-1;y<=vl+3;y++){const[l,g]=prof(clamp(y,Math.ceil(top),0)),t=clamp((y-top)/(vl-top),0,1),o=1.5+3.6*t+.8*Math.sin(T*2+y*.2),bL=l-o*(y<yh?.7:1),bR=g+o;for(let x=Math.round(bL);x<=Math.round(bR);x++){const sc=vl+2*Math.sin(x*1.25);if(y>sc)continue;const edge=y>sc-1.4||x===Math.round(bL)||x===Math.round(bR);if(edge){if((x+y)&1||y>sc-1.4)S.px(x,y,M.black,y>sc-1.4?((x&1)?7:1):3,x<0?-.9:.9,0)}else if(((x+y)&1)===0&&(x<l||x>g))S.px(x,y,M.black,-1,x<0?-.8:.8,0)}}
 return S}
if(typeof window!=='undefined')window.ART={knell,mourner,bell,MOVES,Spr,S1,S2};
