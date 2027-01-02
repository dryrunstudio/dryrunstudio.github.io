// The parlour: 640x180, painted once into material / shade / direction. Light comes later, in game.js.
'use strict';
const BG={m:new Uint8Array(RW*H),b:new Int8Array(RW*H),nx:new Float32Array(RW*H),ny:new Float32Array(RW*H),e:new Uint8Array(RW*H)};
const bp=(x,y,m,b=0,nx=0,ny=0,e=0)=>{x|=0;y|=0;if(x<0||y<0||x>=RW||y>=H)return;const i=y*RW+x;BG.m[i]=m;BG.b[i]=b;BG.nx[i]=nx;BG.ny[i]=ny;BG.e[i]=e};
const bR=(x0,y0,x1,y1,m,b=0,f)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)bp(x,y,m,b+(f?f(x,y):0))};
const bV=(x0,y0,x1,y1,m,hi=5,lo=-7)=>{for(let x=x0;x<=x1;x++){bp(x,y0,m,hi,0,-.7);bp(x,y1,m,lo,0,.7)}for(let y=y0+1;y<y1;y++){bp(x0,y,m,hi-1,-.7);bp(x1,y,m,lo,.7)}};
const bBox=(x0,y0,x1,y1,m,b=0,f)=>{bR(x0,y0,x1,y1,m,b,f);bV(x0,y0,x1,y1,m,b+4,b-7)};
const shade=(x0,y0,x1,y1,d)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(x<0||y<0||x>=RW||y>=H)continue;const i=y*RW+x,t=d(x,y);BG.b[i]=clamp(BG.b[i]+t,-60,60)}};
const grain=(m,sx,sy)=>(x,y)=>{const v=hash(Math.floor(x/sx)+m*31,Math.floor(y/sy)+m*7);return v<.16?-5:v>.9?4:0};
const oval=(cx,cy,rx,ry,f)=>{for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++){const d=(x*x)/(rx*rx+.3)+(y*y)/(ry*ry+.3);if(d<=1)f(cx+x,cy+y,d,x/rx,y/ry)}};
const DAM=['.....#.....','....###....','...##.##...','..#..#..#..','.##.###.##.','#..##.##..#','#.##.#.##.#','.#...#...#.','..##.#.##..','....###....','.....#.....','..#..#..#..','...#.#.#...','....###....','.....#.....'];
const EYES=[],FIRE=[];
function paintRoom(){
 // wall: paper above, panelling below
 for(let y=0;y<148;y++)for(let x=0;x<RW;x++){const u=(x+(Math.floor(y/20)&1)*9)%18,v=y%20,d=v<15&&u<11&&DAM[v][u]==='#';const st=Math.sin(x*.021+y*.05)+Math.sin(x*.053-y*.031);bp(x,y,M.pap,(d?4:-2)+-Math.round(clamp((st-.75+.5*hash(x>>3,y>>2)-.25+.3*Math.sin(x*.19)*Math.sin(y*.23))*9,0,5))+(hash(x>>1,y>>1)<.03?-5:0))}
 // the child's own coat, still on its hook
 {const X=541,Y=76;bR(X-13,Y-6,X+13,Y-3,M.wood,4);bR(X-13,Y-2,X+13,Y-2,M.wood,-6);for(const q of[-9,0,9]){bp(X+q,Y-1,M.brass,3);bp(X+q,Y,M.brass,3);bp(X+q+1,Y+1,M.brass,-2)}
  for(let y=0;y<35;y++){const w=y<3?3+y:y<22?6+Math.round(y*.06):7+Math.round((y-22)*.16);for(let x=-w;x<=w;x++){if(y===34&&((x*7+9)%5===0))continue;const f=Math.sin(x*1.1+y*.05);bp(X+x,Y+1+y,M.rust,(f>.75?1:f<-.6?-4:-1)+(x===0?-10:Math.abs(x)===w?-7:0)+(y<3?4:0)+(y>30?-3:0),x/w*.8,y<3?-.6:0)}}
  for(const g of[-1,1])for(let y=3;y<23;y++)for(let x=0;x<4;x++)bp(X+g*(7+x+(y>>3)),Y+1+y,M.rust,(x===0?-13:x===3?-3:3)+(y>20?-5:0),g*(x/4),0);
  for(const y of[8,14,20]){bp(X+2,Y+y,M.brass,4);bp(X+2,Y+y+1,M.brass,-4)}bR(X-4,Y+1,X+4,Y+3,M.plum,2)}
 bR(0,0,RW-1,9,M.ink,-4);bBox(0,10,RW-1,13,M.wall,0);bR(0,14,RW-1,14,M.ink,-4);shade(0,15,RW-1,40,(x,y)=>-Math.round((40-y)*.35));
 // black cloth hung along the picture rail
 for(let k=0;k<11;k++){const a=k*62-20,b=a+62;for(let x=a;x<b;x++){const t=(x-a)/62,s=Math.sin(t*Math.PI),y0=16+Math.round(s*6),y1=17+Math.round(s*17);for(let y=y0;y<=y1;y++)bp(x,y,M.black,Math.sin((y-y0)*1.15-t*2)>.3?5:-3,0,-.3)}for(let y=15;y<40;y++)for(let x=-2;x<=2;x++)if(y<36+x%3)bp(a+x,y,M.black,x===-1?6:x===2?-5:0,x/3)}
 bBox(0,104,RW-1,107,M.wall,3);bR(0,108,RW-1,147,M.wall,-1,grain(M.wall,9,1));shade(0,108,RW-1,109,()=>-6);
 for(let x=6;x<RW;x+=34){bV(x,112,x+27,139,M.wall,-7,5);bV(x+3,115,x+24,136,M.wall,6,-7)}bBox(0,142,RW-1,147,M.wall,2);
 // floor boards
 const rows=[148,151,155,160,166,173,180];for(let r=0;r<6;r++)for(let y=rows[r];y<rows[r+1];y++)for(let x=0;x<RW;x++){const o=hash(r,3)*90,pl=Math.floor((x+o)/(58+r*9)),j=Math.floor((x+o)%(58+r*9))===0;let b=Math.round(hash(pl,r+40)*6-3);if(y===rows[r])b+=3;if(y===rows[r+1]-1)b-=9;if(j)b-=9;if(hash((x+pl*7)>>3,y)<.14)b-=3;bp(x,y,M.floor,b,0,-.55)}
 shade(0,148,RW-1,150,(x,y)=>(y-151)*3);
 // window, rain outside, curtains
 bBox(150,24,210,103,M.wood,2);for(let y=29;y<=98;y++)for(let x=155;x<=205;x++){const bar=Math.abs(x-180)<2||Math.abs(y-52)<2||y===75;if(bar)bp(x,y,M.wood,x===179||y===51?6:-4,0,-.2);else bp(x,y,M.moon,0,0,0,1)}
 bBox(146,100,214,104,M.wood,5);for(const s of[0,1])for(let y=20;y<147;y++)for(let i=0;i<17;i++){const w=y<78?17-Math.max(0,y-40)*.22:8.6+Math.max(0,y-82)*.1;if(i>w)continue;const x=s?219-i:141+i;bp(x,y,M.plum,Math.round(6*Math.sin(i*1.25+y*.02))-1-(i>w-1.2?5:0),Math.sin(i*1.25)*.5*(s?-1:1))}
 bR(134,18,226,20,M.brass,-4);for(const x of[149,211])for(let k=-5;k<=5;k++)bp(x+k,79+(Math.abs(k)>3?-1:0),M.brass,k<0?3:-3);
 // mirror, covered as you do when somebody has died
 oval(252,66,19,27,(x,y,d)=>{if(d>.8)bp(x,y,M.brass,x<252?2:-6,(x-252)/19,(y-66)/27)});for(let y=42;y<104;y++){const w=17+Math.max(0,y-72)*.16+Math.sin(y*.3)*.8;for(let x=-Math.round(w);x<=w;x++){if(y<50&&Math.hypot(x/17,(y-52)/10)>1)continue;if(y>97+3*Math.sin(x*.9))continue;const f=Math.sin(x*.62+Math.sin(y*.05)*1.4);bp(252+x,y,M.black,f>.55?7:f<-.6?-5:1,x/w*.8,y<50?-.5:0)}}
 // small table with a candle stump
 bBox(230,118,274,121,M.wood,5);bR(233,122,271,126,M.wood,-3);for(const x of[234,269]){bR(x,127,x+2,150,M.wood,-1);bp(x,138,M.wood,7);bp(x+1,138,M.wood,7)}
 // portraits. Their pupils follow the child.
 for(const[x,y,w,h,k]of[[284,38,26,33,0],[316,32,20,26,1],[314,66,24,20,2]]){bBox(x,y,x+w,y+h,k===1?M.brass:M.wood,k===1?-2:4);bV(x+2,y+2,x+w-2,y+h-2,k===1?M.brass:M.wood,-7,4);bR(x+3,y+3,x+w-3,y+h-3,M.plum,-4,grain(M.plum,3,2));const cx=x+(w>>1),cy=y+(h>>1)-1,r=k===2?4:5;
  if(k===2){for(const q of[-5,5]){oval(cx+q,cy+1,3,4,(a,b,d)=>bp(a,b,M.skin,d>.7?-12:-5));oval(cx+q,y+h-4,4,2,(a,b)=>bp(a,b,M.black,2));EYES.push([cx+q-1,cy],[cx+q+1,cy])}}
  else{for(let j=0;j<h-7-(h>>1);j++)for(let i=-3-j;i<=3+j;i++)if(Math.abs(i)<=(w>>1)-4)bp(cx+i,cy+r+1+j,M.black,i<0?4:-2);oval(cx,cy-1,r+1,r+2,(a,b)=>bp(a,b,M.hair,-2));oval(cx,cy,r-1,r+1,(a,b,d)=>bp(a,b,M.skin,d>.75?-12:-4));bp(cx,cy+3,M.ink,2);bp(cx-1,cy+3,M.ink,2);EYES.push([cx-2,cy-1],[cx+2,cy-1])}}
 // the clock, stopped
 bBox(344,54,372,147,M.wood,0,grain(M.wood,1,5));bBox(341,44,375,53,M.wood,5);for(let k=0;k<9;k++)bR(349+k,43-k,367-k,43-k,M.wood,k===8?8:3);bBox(342,140,374,149,M.wood,3);oval(358,68,10,10,(x,y,d)=>bp(x,y,d>.8?M.brass:M.linen,d>.8?2:-8));for(let k=0;k<12;k++)bp(Math.round(358+7.4*Math.sin(k*Math.PI/6)),Math.round(68-7.4*Math.cos(k*Math.PI/6)),M.ink,0);for(let k=0;k<7;k++)bp(358,68-k,M.ink,0);for(let k=0;k<5;k++)bp(358+Math.round(k*.9),68+Math.round(k*.5),M.ink,0);
 bR(350,84,366,132,M.ink,-3);bV(349,83,367,133,M.wood,-6,5);for(let y=86;y<118;y++)bp(358,y,M.brass,-6);oval(358,121,4,4,(x,y,d,u)=>bp(x,y,M.brass,u<0?3:-5,u));
 // fireplace
 bBox(440,90,512,95,M.wood,7);bBox(446,96,506,149,M.wood,1,grain(M.wood,2,7));bV(450,100,502,149,M.wood,-6,4);bR(458,108,494,149,M.ink,-5);for(let x=458;x<=494;x++){const t=(x-476)/18,y=108+Math.round(7*t*t*t*t);for(let q=104;q<y;q++)bp(x,q,M.wood,-2)}
 for(let x=461;x<=491;x++){const h=3+Math.round(3*Math.sin((x-461)/30*Math.PI)+2*hash(x,9));for(let y=149-h;y<=149;y++){bp(x,y,M.rust,0,0,0,2);FIRE.push(y*RW+x)}}for(let x=459;x<494;x+=5)for(let y=140;y<150;y++)bp(x,y,M.ink,1);bR(458,140,494,140,M.ink,2);bR(452,150,500,152,M.ink,3);
 // on the mantel: a frame turned to the wall, a wreath
 bBox(484,77,498,89,M.wood,-2);bp(491,80,M.brass,2);for(let a=0;a<40;a++){const q=a/40*6.283,x=476+8.5*Math.cos(q),y=62+8.5*Math.sin(q);for(let k=0;k<4;k++)bp(x+hash(a,k)*4-2,y+hash(k,a)*4-2,k<3?M.wall:M.rust,k<3?4-k*4:2)}for(let y=70;y<84;y++){bp(474+((y>>2)&1),y,M.black,4);bp(478-((y>>2)&1),y,M.black,-1)}
 // the door with its bolt too high
 bBox(572,62,624,149,M.wood,3);bR(577,67,619,149,M.wood,0,grain(M.wood,1,9));bV(577,67,619,150,M.wood,-7,2);for(const[y0,y1]of[[72,96],[102,122],[128,145]])for(const x of[581,600]){bV(x,y0,x+15,y1,M.wood,-7,6);bV(x+2,y0+2,x+13,y1-2,M.wood,6,-6)}for(let x=579;x<=617;x++){bp(x,148,M.moon,0,0,0,3);bp(x,149,M.moon,0,0,0,3)}bR(609,112,612,120,M.brass,-4);bp(610,114,M.brass,6);bp(610,117,M.ink,0);
 // coffin on two trestles, lid against the wall
 for(let y=92;y<149;y++){const t=(y-92)/57,x0=Math.round(108+6*t),w=t<.3?10+Math.round(t*16):15-Math.round((t-.3)*6);for(let x=0;x<=w;x++)bp(x0+x,y,M.linen,-14+(x===0?6:x>w-2?-8:0)+(hash(x,y>>3)<.15?-4:0),x/w-.5)}for(let y=108;y<128;y++)bp(119+((y-92)>>4),y,M.brass,-3);for(let x=115;x<125;x++)bp(x,114,M.brass,-3);
 for(const x of[36,84]){for(let k=0;k<20;k++){bR(x-3-(k>>2),131+k,x-1-(k>>2),131+k,M.wood,1);bR(x+3+(k>>2),131+k,x+5+(k>>2),131+k,M.wood,-3)}bR(x-9,143,x+10,144,M.wood,2)}
 for(let y=112;y<=131;y++){const t=(y-112)/19,a=Math.round(25+3*t),b=Math.round(98-5*t);for(let x=a;x<=b;x++)bp(x,y,M.linen,-10+(y===112?9:y>129?-8:0)+(hash(x>>3,y)<.12?-4:0),(x<a+3?-.7:x>b-3?.7:0),0)}for(let x=24;x<=99;x++){const f=Math.round(1.5*Math.sin(x*.9));for(let y=108;y<=113+f;y++)bp(x,y,M.linen,x%7<2?-7:3,Math.sin(x*.9)*.6,-.4)}for(const x of[42,62,82]){bR(x-3,120,x+3,120,M.brass,1);bp(x-3,121,M.brass,-3);bp(x+3,121,M.brass,-3)}
 for(const x of[30,36])for(let y=84;y<109;y++)bp(x,y,M.brass,x===30?-2:-6);bR(28,83,38,84,M.brass,1);for(let y=85;y<89;y++)bp(33,y,M.linen,-6);
 // candle stands
 for(const[x,y]of[[14,82],[132,88]]){bR(x,y+10,x+1,149,M.brass,-3);bR(x-4,y+9,x+5,y+10,M.brass,2);bR(x-5,149,x+6,150,M.brass,-2);bR(x-3,147,x+4,148,M.brass,1);for(const q of[y+22,y+40]){bR(x-1,q,x+2,q+2,M.brass,3)}bR(x-1,y+2,x+2,y+8,M.linen,1);bp(x-1,y+8,M.linen,4);bp(x+2,y+5,M.linen,-5)}
 bR(262,111,265,117,M.linen,1);bR(259,117,268,117,M.brass,2);bR(452,82,455,89,M.linen,1);bR(450,89,457,89,M.brass,1);bR(593,0,593,0,M.ink,0);
 // the chair she sits on, and one that stays empty
 const chair=(x,f)=>{for(let y=GY-58;y<GY;y++){bp(x+f*9,y,M.wood,4);bp(x+f*10,y,M.wood,-3)}for(const y of[GY-57,GY-52,GY-44,GY-36])for(let k=0;k<4;k++)bp(x+f*(10+(k>>1)),y+k,M.wood,2);bR(Math.min(x-f*11,x+f*11),GY-27,Math.max(x-f*11,x+f*11),GY-25,M.plum,4);bR(Math.min(x-f*11,x+f*11),GY-24,Math.max(x-f*11,x+f*11),GY-23,M.wood,2);for(let y=GY-22;y<GY;y++){bp(x-f*10,y,M.wood,3);bp(x-f*9,y,M.wood,-4);bp(x-f*6,y-3,M.wood,-8);bp(x+f*6,y-3,M.wood,-8)}};
 chair(412,1);
 // soft dark under everything that stands on the floor
 for(const[x,w]of[[62,46],[14,9],[132,9],[252,26],[358,20],[412,15],[476,38],[118,12]])for(let y=147;y<154;y++)for(let k=-w;k<=w;k++){const d=(k*k)/(w*w)+((y-149)*(y-149))/22;if(d<1){const i=y*RW+x+k;if(x+k>=0&&BG.m[i]===M.floor)BG.b[i]-=Math.round(9*(1-d))}}
}
