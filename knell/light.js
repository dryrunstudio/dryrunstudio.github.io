// Two palettes (candle, night) and the function that turns a sprite into lit pixels.
'use strict';
const WARM=new Uint32Array(COL.length),COLD=new Uint32Array(COL.length);
COL.forEach((c,i)=>{const s=i%6,r=c&255,g=c>>8&255,b=c>>16&255,k=(r,g,b)=>((255<<24)|(clamp(b,0,255)<<16)|(clamp(g,0,255)<<8)|clamp(r,0,255))>>>0;WARM[i]=k(r*1.1+s*3,g*.97+s*1.2,b*.79);COLD[i]=k(r*.84,g*.97+s,b*1.1+s*3)});
// lights: {x,y,z,r,g,w} in the space of `out`; w=1 candle, 0 night
function shadeSprite(S,out,ow,ox,oy,flip,lights,amb=.16,rim=0){const{w,h,m,b,nx,ny,e}=S,oh=out.length/ow;
 for(let y=0;y<h;y++){const Y=oy+y;if(Y<0||Y>=oh)continue;for(let x=0;x<w;x++){const i=y*w+x,mm=m[i];if(!mm)continue;const X=flip?ox+w-1-x:ox+x;if(X<0||X>=ow)continue;
  if(e[i]){out[Y*ow+X]=COL[mm*6+Math.min(5,e[i]-1)];continue}
  const N=flip?-nx[i]:nx[i],M2=ny[i],nz=Math.sqrt(Math.max(0,1-N*N-M2*M2));let vw=0,vc=amb*(.7-.3*M2);
  for(const L of lights){const dx=L.x-X,dy=L.y-Y,dz=L.z||26,d=Math.hypot(dx,dy);if(d>=L.r)continue;const q=Math.hypot(d,dz),f=1-d/L.r,v=L.g*f*f*clamp((N*dx+M2*dy+nz*dz)/q*1.08+.12,0,1.3);if(L.w)vw+=v;else vc+=v}
  const D=B4[(Y&3)*4+(X&3)];let s=(vw+vc)*5.4+b[i]/10+D*.55;if(rim&&(!m[i-1]||!m[i+1]||!m[i-w]))s+=rim;
  out[Y*ow+X]=(vw>vc*1.05+D*.2?WARM:COLD)[mm*6+clamp(Math.round(s),0,5)]}}}
