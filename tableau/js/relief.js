/* The relief: every point of every face takes the colour on the line from the ideal eye. */
(function(){
"use strict";
var T=window.THREE,G=window.RELIEF,box=document.getElementById("scene"),cv=document.getElementById("c"),bCote=document.getElementById("cote"),bTilt=document.getElementById("tilt");
var r;
try{r=new T.WebGLRenderer({canvas:cv,antialias:true})}catch(e){document.querySelector(".secours").style.display="block";cv.style.display="none";document.querySelector(".commandes").style.display="none";return}
r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
var sc=new T.Scene();sc.background=new T.Color(0x13161b);
var cam=new T.PerspectiveCamera(30,1,.05,30);
var V=[],N=[],i;
G.faces.forEach(function(f){var q=f.p,n=f.n;[0,1,2,0,2,3].forEach(function(k){V.push(q[k][0],q[k][1],q[k][2]);N.push(n[0],n[1],n[2])})});
var g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(V,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));
var m=new T.ShaderMaterial({uniforms:{t:{value:null},eye:{value:new T.Vector3(G.eye[0],G.eye[1],G.eye[2])}},
 vertexShader:"varying vec3 p;varying vec3 n;void main(){p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"uniform sampler2D t;uniform vec3 eye;varying vec3 p;varying vec3 n;void main(){vec2 q=eye.xy+(p.xy-eye.xy)*eye.z/(eye.z-p.z);vec3 c=texture2D(t,q/vec2("+G.w.toFixed(1)+","+G.h.toFixed(1)+")+.5).rgb;float l=dot(normalize(n),normalize(vec3(0.,.32,1.)));gl_FragColor=vec4(c*(.62+.40*l),1.);}"});
var S=.001,grp=new T.Group();grp.scale.set(S,S,S);var rel=new T.Mesh(g,m);grp.add(rel);
var base=new T.Mesh(new T.BoxGeometry(G.w,G.h,G.base),new T.MeshBasicMaterial({color:0x15171b}));base.position.z=-G.base/2-.4;grp.add(base);sc.add(grp);
/* wall with the soft shadow and the pool of light of one lamp */
var wg=new T.BufferGeometry();wg.setAttribute("position",new T.Float32BufferAttribute([-40,-9,0,40,-9,0,40,9,0,-40,-9,0,40,9,0,-40,9,0],3));
var wall=new T.Mesh(wg,new T.ShaderMaterial({vertexShader:"varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:"varying vec2 p;float b(vec2 q,vec2 s,float k){vec2 d=abs(q)-s;return 1.-smoothstep(-k,k,length(max(d,0.))+min(max(d.x,d.y),0.));}void main(){float l=exp(-dot(p*vec2(.62,.8),p*vec2(.62,.8))*.9);vec3 c=mix(vec3(.075,.085,.105),vec3(.225,.25,.29),l);c*=1.-.55*b(p+vec2(0.,.055),vec2(.47,.235),.075);gl_FragColor=vec4(c,1.);}"}));
wall.position.z=-(G.base+.6)*S;sc.add(wall);
var th=0,ph=0,tth=0,tph=0,side=false,touched=false,tiltOn=false,visible=true,dirty=true,t0=performance.now(),last=t0;
var calm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var img=new Image();img.onload=function(){var c=document.createElement("canvas");c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0);var x=new T.CanvasTexture(c);x.minFilter=T.LinearMipmapLinearFilter;x.magFilter=T.LinearFilter;x.anisotropy=r.capabilities.getMaxAnisotropy();m.uniforms.t.value=x;dirty=true;box.dataset.pret="1"};img.src=window.RELIEF_IMAGE;
function size(){var w=box.clientWidth,h=box.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;
 var need=w<700?1.13:1.62;/* metres of wall across at 2 m */var hf=2*Math.atan(need/4),vf=2*Math.atan(Math.tan(hf/2)/cam.aspect),vmin=2*Math.atan(.9/4);if(vf<vmin)vf=vmin;cam.fov=vf*57.29578;cam.updateProjectionMatrix();dirty=true}
function draw(){var a=th*.0174533,b=ph*.0174533,k=Math.max(0,(Math.abs(th)-40)/40),d=2+.12*k;
 cam.position.set(d*Math.sin(a)*Math.cos(b),-.01+d*Math.sin(b)+.95*k*k,.03+d*Math.cos(a)*Math.cos(b));cam.lookAt(.12*k*(th>0?1:-1),-.01-.06*k,.05);r.render(sc,cam)}
function clamp(x,a){return Math.max(-a,Math.min(a,x))}
function loop(now){requestAnimationFrame(loop);var dt=Math.min(.05,(now-last)/1000);last=now;if(!visible)return;
 if(!touched&&!side&&!calm){tth=34*Math.sin((now-t0)/1000*.62)}
 var e=1-Math.exp(-dt*(side?3.2:5)),x=(tth-th)*e,y=(tph-ph)*e;if(Math.abs(x)+Math.abs(y)>.002||dirty){th+=x;ph+=y;dirty=false;draw()}}
function setSide(on){side=on;bCote.setAttribute("aria-pressed",on);bCote.textContent=on?"Revenir de face":"Voir de côté";tth=on?(th<0?-79:79):0;tph=0;touched=true}
bCote.onclick=function(){setSide(!side)};
var drag=null;
cv.addEventListener("pointermove",function(e){if(e.pointerType==="mouse"){if(side)return;touched=true;var b=cv.getBoundingClientRect();tth=clamp(((e.clientX-b.left)/b.width-.5)*2,1)*58;tph=clamp(((e.clientY-b.top)/b.height-.5)*2,1)*-9}
 else if(drag){if(side)setSide(false);touched=true;tth=clamp(drag.t-(e.clientX-drag.x)*.32,80)}});
cv.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")drag={x:e.clientX,t:tth}});
["pointerup","pointercancel"].forEach(function(n){cv.addEventListener(n,function(){drag=null})});
cv.addEventListener("keydown",function(e){var d=e.key==="ArrowRight"?8:e.key==="ArrowLeft"?-8:0;if(d){e.preventDefault();if(side)setSide(false);touched=true;tth=clamp(tth+d,80)}});
/* the motion sensor: only after a tap on the button */
var DO=window.DeviceOrientationEvent,g0=null;
if(DO&&window.matchMedia&&matchMedia("(pointer: coarse)").matches){bTilt.hidden=false;bTilt.onclick=function(){
 function go(){tiltOn=true;g0=null;if(side)setSide(false);touched=true;bTilt.textContent="Inclinez à gauche, à droite";var ok=false;window.addEventListener("deviceorientation",function(e){var land=window.innerWidth>window.innerHeight,v=land?e.beta:e.gamma;if(v===null)return;ok=true;if(g0===null)g0=v;if(side||drag)return;tth=clamp((v-g0)*1.9,62)});setTimeout(function(){if(!ok){bTilt.textContent="Capteur indisponible, glissez le doigt"}},1500)}
 if(typeof DO.requestPermission==="function")DO.requestPermission().then(function(s){if(s==="granted")go();else bTilt.textContent="Capteur refusé, glissez le doigt"}).catch(function(){bTilt.textContent="Capteur refusé, glissez le doigt"});else go()}}
if(window.IntersectionObserver)new IntersectionObserver(function(x){visible=x[0].isIntersecting}).observe(box);
window.addEventListener("resize",size);size();requestAnimationFrame(loop);
window.__relief={set:function(a){touched=true;tth=th=a;dirty=true},get:function(){return th}};
})();
