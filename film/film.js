// the films: a button with a clear word on it; the wide one shows its last seconds without sound until somebody taps
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches,leger=navigator.connection&&navigator.connection.saveData;
document.querySelectorAll('.film').forEach(f=>{
 const v=f.querySelector('video'),vert=f.classList.contains('vert'),b=document.createElement('button');let a=null;v.controls=false;
 b.type='button';b.className='voir';b.innerHTML='<svg viewBox="0 0 18 20" aria-hidden="true"><path d="M1 1.7C1 .6 2.200 0 3.100.5l14 8.200c1 .6 1 2 0 2.600l-14 8.200C2.200 20 1 19.400 1 18.300z"/></svg>'+(vert?'':'Voir le film avec le son');
 if(vert)b.setAttribute('aria-label','Voir le film en vertical, avec le son');
 const masque=()=>{f.classList.remove('attend');a&&a.remove();a=null;b.remove();v.controls=true};
 b.onclick=()=>{masque();if(vert)f.parentNode.classList.add('joue');v.muted=false;const p=v.play();p&&p.catch(()=>{});v.focus({preventScroll:true});if(vert&&innerWidth<960)f.scrollIntoView({block:'center'})};
 v.addEventListener('play',()=>{masque();document.querySelectorAll('.film>video').forEach(o=>o!==v&&o.pause())});
 // the button hangs over the lower edge, so it stands beside the masked film, not inside it
 if(vert)f.append(b);else{const c=document.createElement('div');c.className='cadre';f.before(c);c.append(f,b);f.classList.add('attend')}
 if(f.dataset.apercu&&!calme&&!leger){a=document.createElement('video');a.className='apercu';a.muted=true;a.playsInline=true;a.setAttribute('muted','');a.setAttribute('playsinline','');a.setAttribute('aria-hidden','true');a.tabIndex=-1;a.src=f.dataset.apercu;a.addEventListener('playing',()=>a&&a.classList.add('la'),{once:true});a.addEventListener('ended',()=>a&&a.classList.remove('la'));f.append(a);const p=a.play();p&&p.catch(()=>{a&&a.remove();a=null})}
});
// the line between laser and night
document.querySelectorAll('.glisse').forEach(p=>{
 const r=p.querySelector('input'),g=p.querySelector('.g'),d=p.querySelector('.d');let tour=0,pris=0;
 const met=x=>{x=Math.max(0,Math.min(100,x));p.style.setProperty('--x',x+'%');r.value=x;g.style.opacity=x<26?0:1;d.style.opacity=x>74?0:1};
 const la=e=>{const q=p.getBoundingClientRect();met((e.clientX-q.left)/q.width*100)},prend=()=>{pris=1;cancelAnimationFrame(tour)};
 p.onpointerdown=e=>{if(e.button)return;prend();p.setPointerCapture(e.pointerId);la(e)};p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))la(e)};r.oninput=()=>{prend();met(+r.value)};
 if(calme||!('IntersectionObserver'in window))return;
 new IntersectionObserver((s,o)=>{if(!s[0].isIntersecting)return;o.disconnect();if(pris)return;
  Promise.all([...p.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))).then(()=>{const t0=performance.now(),K=[100,100,14,50],T=[0,600,2300,3200],pas=t=>{if(pris)return;t-=t0;const i=T.findIndex(q=>q>t);if(i<0)return met(50);if(i>0){const u=(t-T[i-1])/(T[i]-T[i-1]),e=u*u*(3-2*u);met(K[i-1]+(K[i]-K[i-1])*e)}tour=requestAnimationFrame(pas)};tour=requestAnimationFrame(pas)})},{threshold:.5}).observe(p)});
// the string of lights under the roof
const t=document.querySelector('.maison .toit');if(t){const g=document.createElement('div'),n=innerWidth<720?21:41;g.className='guirlande';g.setAttribute('aria-hidden','true');for(let i=0;i<=n;i++){const u=i/n,s=document.createElement('s');s.style.left=100*(.012+.976*u)+'%';s.style.top=100*(.31+.67*Math.abs(2*(.012+.976*u)-1))+'%';g.append(s)}t.after(g)}
