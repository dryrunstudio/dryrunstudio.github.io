import { CARE, PEOPLE, SOFT, DORIS, NOREAD, GENERAL } from './answers.js';
import { pick } from './pick.js';
import { rude } from './filter.js';
import { printReceipt, counted, W } from './receipt.js';
import { ink, marker, picture } from './picture.js';

const $ = id => document.getElementById(id), body = document.body, el = Object.fromEntries(['scene', 'doris', 'sign', 'counter', 'belt', 'laser', 'eye', 'say', 'slot', 'paper', 'dots', 'chair', 'form', 'tag', 'thing', 'go', 'parcel', 'written', 'ink', 'stamper', 'after', 'save', 'share', 'again', 'speaker', 'care', 'caretext', 'careback', 'live', 'roll', 'keep', 'kept', 'keepback'].map(i => [i, $(i)]));
const calm = matchMedia('(prefers-reduced-motion: reduce)'), EXAMPLES = ['gym card, used once', 'one sock', 'my sourdough starter', '14 meetings', 'the group chat', 'my haircut', 'a treadmill, mostly for shirts', 'everything'];
let hurry = 1, visit = 0, result = null, blob = null, lastLine = '', timers = 0;
const seen = new Map(), rnd = a => a[Math.floor(Math.random() * a.length)];
const wait = ms => new Promise(ok => { const t0 = performance.now(); (function f() { performance.now() - t0 >= ms / hurry ? ok() : setTimeout(f, Math.min(30, ms)); })(); });
const u = () => el.counter.offsetHeight / 424;

// ------------------------------------------------------------ sound: nothing is loaded before somebody taps the speaker
let ac = null, on = false, clips = {};
el.speaker.onclick = async () => {
  on = !on; el.speaker.setAttribute('aria-pressed', on);
  if (on && !ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    await Promise.all(['belt', 'stamp', 'tear', 'hm'].map(async n => { try { clips[n] = await ac.decodeAudioData(await (await fetch(`sound/${n}.mp3`)).arrayBuffer()); } catch { /* the shop works without it */ } }));
  }
  if (on) { ac.resume(); play('hm', .8); }
};
const play = (n, v = 1) => { if (!on || !clips[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = clips[n]; g.gain.value = v; s.connect(g).connect(ac.destination); s.start(); };
const beep = (f = 1870, d = .11, v = .07) => { if (!on) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .012); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .03); };
// one line of print: the little motor, and paper over the teeth
let hiss = null;
const zip = (d, v = 1) => {
  if (!on) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.value = 415 + Math.random() * 26; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1 * v, t + .006); g.gain.setValueAtTime(.1 * v, t + d); g.gain.linearRampToValueAtTime(0, t + d + .015); o.connect(f).connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .04);
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const p = hiss.getChannelData(0); for (let i = 0; i < p.length; i++) p[i] = Math.random() * 2 - 1; }
  const n = ac.createBufferSource(), h = ac.createBiquadFilter(), q = ac.createGain(); n.buffer = hiss; h.type = 'highpass'; h.frequency.value = 3600; q.gain.setValueAtTime(.05 * v, t); q.gain.exponentialRampToValueAtTime(.0008, t + d + .05); n.connect(h).connect(q).connect(ac.destination); n.start(t, Math.random() * .2, d + .06);
};

// ------------------------------------------------------------ small things
const mood = m => { el.doris.dataset.mood = m; el.doris.setAttribute('aria-label', 'Doris, the cashier at till 4, ' + { idle: 'leaning on the counter', look: 'looking at it', no: 'saying no', kind: 'listening' }[m]); };
const say = (t, bump = true) => {
  const w = t.split(' '), long = i => Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length) - (/[.?!]$/.test(w[i - 1]) ? 4 : 0); let at = 0; if (t.length > 22) for (let i = 1; i < w.length; i++) if (!at || long(i) < long(at)) at = i;      // two even lines, so the slip fits its words
  el.say.replaceChildren(...(at ? [w.slice(0, at), w.slice(at)] : t ? [w] : []).flatMap((l, i) => { const s = document.createElement('span'); s.textContent = l.join(' '); return i ? [' ', s] : [s]; }));
  el.say.classList.toggle('long', t.length > 34); if (bump && t) { talk(t); if (!calm.matches) el.say.animate([{ scale: .82 }, { scale: 1.05, offset: .6 }, { scale: 1 }], { duration: 190 }); } };
// Her lips: two mouths, as uneven as talking is.
let lips = 0;
function talk(t) {
  const me = ++lips, end = performance.now() + Math.min(1500, 160 + t.length * 48) / hurry; el.doris.classList.remove('talk'); if (calm.matches) return;
  (function f() { if (me !== lips) return; const more = performance.now() < end; el.doris.classList.toggle('talk', more && !el.doris.classList.contains('talk')); if (more) setTimeout(f, 70 + Math.random() * 75); })();
}
const nod = () => { if (!calm.matches) el.doris.animate([{ transform: 'none' }, { transform: 'scale(1.012,.985)' }, { transform: 'none' }], { duration: 240, easing: 'ease-in-out' }); };
const move = (e, k, o) => { const a = e.animate(k, { fill: 'forwards', easing: 'linear', ...o, duration: calm.matches ? 1 : o.duration / hurry }); return a.finished.catch(() => {}); };
const reset = e => e.getAnimations().forEach(a => a.cancel());
const shake = (px, ms) => { if (calm.matches) return; const f = []; for (let i = 0; i <= 10; i++) { const k = (1 - i / 10) ** 1.6 * px * u(); f.push({ translate: `${(i % 2 ? 1 : -1) * k * .55}px ${i ? (i % 2 ? -1 : 1) * k : k}px` }); } f.push({ translate: '0 0' }); el.scene.animate(f, { duration: ms }); };
// The belt has four pictures, each a quarter of a rib further along.
let phase = 0;
const run = (from, to, ms) => {
  if (calm.matches) return; const dir = Math.sign(to - from), t0 = performance.now(), far = Math.abs(to - from) / 12.1 * 4, ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2; let done = 0; ms /= hurry;
  el.belt.style.visibility = 'visible';
  (function f() { const t = Math.min(1, (performance.now() - t0) / ms); if (ease(t) * far > done) { done++; phase = (phase + dir + 4) % 4; el.belt.style.backgroundPositionY = phase * 100 / 3 + '%'; } if (t < 1) requestAnimationFrame(f); })();
};

// A line this visitor hasn't had yet; never the last one again.
function line(p) {
  const fresh = l => l !== lastLine; let pool = p.lines.filter(l => fresh(l) && !seen.get(l));
  if (!pool.length) pool = p.lines.filter(fresh);
  if (!pool.length && p.kind === 'no') pool = GENERAL.filter(l => fresh(l) && !seen.get(l)), pool = pool.length ? pool : GENERAL.filter(fresh);
  if (!pool.length && p.kind === 'soft') pool = SOFT[0][1].filter(fresh);
  const l = rnd(pool.length ? pool : p.lines); seen.set(l, 1); return lastLine = l;
}
// Hurt by somebody: always the quiet answer, whatever else was typed.
const HURT = /\b(molest\w*|incest|groomed|grooming|pa?edo\w*|trafficked)\b/i;
function answer(raw) {
  let p = pick(raw); if (p.kind === 'care') return p;
  if (HURT.test(raw)) p = pick('abuse');
  if (rude(raw)) return p.kind === 'soft' ? { ...p, item: '1 thing' } : { kind: 'rude', lines: [DORIS.typing.find(l => l.startsWith('Spell'))] };
  return p;
}

// ------------------------------------------------------------ the counter
el.form.onsubmit = e => {
  e.preventDefault(); if (body.dataset.state !== 'idle') return;
  const raw = el.thing.value.replace(/\s+/g, ' ').trim().slice(0, 40), p = answer(raw);
  if (!raw) { say(DORIS.hello.find(l => l.startsWith('Put'))); tell(el.say.textContent); nod(); if (!calm.matches) el.tag.animate([{ rotate: '0deg' }, { rotate: '-2deg' }, { rotate: '2deg' }, { rotate: '0deg' }], { duration: 240 }); el.thing.focus(); return; }
  if (p.kind === 'care') return care();
  serve(raw, p);
};
const tell = t => { el.live.textContent = ''; setTimeout(() => el.live.textContent = t, 60); };

function care() {
  const [a, b] = CARE.text.split('findahelpline.com'), link = document.createElement('a'); link.href = 'https://findahelpline.com'; link.rel = 'noreferrer'; link.textContent = 'findahelpline.com';
  el.caretext.replaceChildren(a, link, b ?? ''); el.thing.value = ''; body.dataset.state = 'care'; $('shop').inert = true; $('shop').hidden = true; el.care.hidden = false; el.care.focus();
}
el.careback.onclick = () => { el.care.hidden = true; $('shop').inert = false; $('shop').hidden = false; home(''); };

async function serve(raw, p) {
  const k = u(), soft = p.kind === 'soft', receipt = soft || p.kind === 'no' || p.kind === 'general', item = p.item ? 'something heavy' : raw, text = line(p);
  hurry = 1; body.dataset.state = 'run'; el.thing.blur(); say(''); el.after.hidden = true; blob = null;
  // onto the belt
  const pc = document.createElement('canvas').getContext('2d'), w = el.tag.offsetWidth, h = el.tag.offsetHeight, m = marker(pc, raw, w * .72, h * .66, 52 * k, 15 * k);
  el.written.textContent = m.lines.join('\n'); el.written.style.cssText = `font-size:${m.size}px;white-space:pre`; el.parcel.hidden = false; el.ink.style.opacity = 0; el.parcel.classList.remove('up'); reset(el.parcel); el.slot.style.setProperty('--top', '200vh');
  const at = (x, s, r) => `translate(${x * k}px,${(66 - 163) * k - h / 2}px) scale(${s},${s * .88}) rotate(${r}deg)`;
  play('belt', .7);
  await move(el.parcel, [{ transform: 'none', easing: 'cubic-bezier(.3,0,.3,1)' }, { transform: at(-150, .66, -5), offset: .8, easing: 'ease-in' }, { transform: at(-150, .6, -2) }], { duration: 430 });
  run(0, 142, 900); await move(el.parcel, [{ transform: at(-150, .6, -2) }, { transform: at(-8, .6, -1) }], { duration: 900, easing: 'cubic-bezier(.3,0,.25,1)' });
  if (soft) { mood('kind'); say(rnd(DORIS.soft)); await wait(700); return quiet(item, p, text); }
  // the scanner. The camera comes closer in two steps, so on a tall phone the shop isn't mostly boards.
  const tall = $('shop').offsetWidth < $('shop').offsetHeight, cam = (y, z) => calm.matches ? 'none' : `translateY(${(tall ? y : y * .4) * k}px) scale(${tall ? z : 1 + (z - 1) * .75})`, near = cam(48, 1.2), close = cam(52, 1.45);
  el.scene.style.transformOrigin = `50% calc(100% - ${358 * k}px)`; move(el.scene, [{ transform: 'none' }, { transform: near }], { duration: 700, easing: 'ease-in-out' });
  beep(); if (!calm.matches) for (const e of [el.laser, el.eye]) e.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: 0 }], { duration: 620 / hurry });
  mood('look'); await wait(260); say(rnd(DORIS.scan)); play('hm', .9); nod(); await wait(950);
  if (!receipt) {                                            // people, other alphabets, drawings, rude words: only her line
    beep(240, .22, .09); mood('no'); say(text); tell(text); await wait(1500);
    say(text, false); move(el.scene, [{ transform: near }, { transform: 'none' }], { duration: 700, easing: 'ease-in-out' }); run(142, 0, 700); await move(el.parcel, [{ transform: at(-8, .6, -1) }, { transform: at(-150, .6, -2), offset: .65 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
    mood('idle'); body.dataset.state = 'idle'; el.parcel.hidden = true; el.thing.focus({ preventScroll: true }); el.thing.select(); return;
  }
  // the stamp: the camera goes to the label, the words move up and leave the lower half for the rubber
  const m2 = marker(pc, raw, w * .69, h * .265, 37 * k, 13 * k), R = (x, y, s, r) => `translate(${(17 + x) * k}px,${(y - 6) * k}px) scale(${s}) rotate(${r}deg)`;
  ink(el.ink); el.stamper.style.visibility = 'visible'; say('');
  el.written.textContent = m2.lines.join('\n'); el.written.style.fontSize = m2.size + 'px'; el.parcel.classList.add('up');
  if (!calm.matches) el.written.animate([{ transform: `translateY(${h * .22}px) scale(${m.lines.length === m2.lines.length ? m.size / m2.size : 1})` }, { transform: 'none' }], { duration: 240 / hurry, easing: 'ease-in-out' });
  move(el.scene, [{ transform: near }, { transform: close }], { duration: 300, easing: 'ease-in-out' });
  await move(el.stamper, [{ transform: R(60, -420, 1.1, 12), opacity: 1, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: R(6, -118, .92, 6), opacity: 1, offset: .64, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: R(0, 0, .62, -4), opacity: 1 }], { duration: 640 });
  el.ink.style.opacity = 1; play('stamp'); navigator.vibrate?.(35); mood('no'); shake(13, 380); say(rnd(DORIS.no)); if (!calm.matches) el.sign.animate([0, -7, 6, -4.5, 3.2, -2, 1, 0].map(r => ({ rotate: r + 'deg', easing: 'ease-in-out' })), { duration: 1900 });
  await wait(200); await move(el.stamper, [{ transform: R(0, 0, .62, -4), opacity: 1 }, { transform: R(26, -120, .82, 7), opacity: 1, offset: .6 }, { transform: R(60, -300, 1, 12), opacity: 0 }], { duration: 330, easing: 'ease-in' }); el.stamper.style.visibility = 'hidden';
  await wait(640); await move(el.scene, [{ transform: close }, { transform: near }], { duration: 300, easing: 'ease-in-out' });      // time to read it
  await print(item, p, text, 1, near);
}

async function quiet(item, p, text) {
  const k = u(); say(''); el.chair.style.visibility = 'visible';
  await move(el.chair, [{ transform: `translateX(${330 * k}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2,.7,.3,1)' }); await wait(700); await print(item, p, text, .45);
}

async function print(item, p, text, loud, near) {
  const k = u(), r = printReceipt({ item, reason: text, kind: p.kind }); el.dots.width = W; el.dots.height = r.height; el.dots.getContext('2d').drawImage(r.canvas, 0, 0);
  const stamp = p.kind === 'soft' ? null : el.ink; result = { dots: r.canvas, item, stamp, text, kind: p.kind };
  const made = picture(result).catch(() => null);
  const slotY = el.counter.offsetTop + 130 * k, pw = 244 * k, full = pw * r.height / W, H = r.height, lim = 190 * k;      // lim: below her mouth the paper starts to curl up
  el.slot.classList.remove('free'); el.paper.style.visibility = 'visible'; reset(el.paper);
  const show = d => `translateY(${(1 - d / H) * full}px)`;
  const curl = d => { const over = d / H * full - lim, q = Math.min(15, 6 + over / k * .06) * k; el.slot.style.setProperty('--top', over > 0 ? lim + q + 'px' : '200vh'); el.roll.style.cssText = over > 0 ? `visibility:visible;height:${2 * q}px;bottom:${lim - q}px` : ''; };
  if (!calm.matches) { let was = 0; for (const c of r.cuts) { const d = Math.max(34, Math.min(120, (c - was) * 1.5)) / hurry; zip(d / 1000, loud); curl(c); await el.paper.animate([{ transform: show(was) }, { transform: show(c) }], { duration: d, fill: 'forwards' }).finished; was = c; await wait(p.kind === 'soft' ? 58 : 26); } await wait(140); }
  // torn off and put down in front of you
  let can = false; try { can = !!navigator.canShare?.({ files: [new File(['x'], 'returns-desk.png', { type: 'image/png' })] }); } catch { /* then there is only the picture to save */ }
  el.share.hidden = !can; el.after.classList.toggle('one', !can); el.save.className = 'key ' + (can ? 'cream' : 'yellow'); el.save.textContent = 'Save picture'; el.share.disabled = true;
  play('tear', loud); el.slot.classList.add('free'); el.roll.style.cssText = ''; body.dataset.state = 'done'; el.parcel.hidden = true; el.after.hidden = false; if (p.kind === 'soft') move(el.chair, [{ opacity: 1 }, { opacity: 0 }], { duration: 240 });
  if (near) move(el.scene, [{ transform: near }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
  const vw = $('shop').offsetWidth, vh = $('shop').offsetHeight, wide = vw / vh >= 1.3, low = vh - 36 * k - el.after.offsetHeight - 20 * k;
  let room, cx, bottom; if (wide) { room = vh - 60 * k; bottom = vh - 34 * k; cx = 0; } else { room = Math.min(low - Math.max(100 * k, vh - (p.kind === 'soft' ? 584 : 616) * k), 620 * k); bottom = low; cx = vw / 2 + 2; }
  const s = Math.min(room / full, wide ? 1.6 : 1.45, (wide ? vw / 2 - 206 * k : vw - 26 * k) / pw), y = bottom - slotY;
  if (wide) cx = vw / 2 + 192 * k + pw * s / 2;
  if (!calm.matches && full > lim) el.paper.animate([{ clipPath: `inset(${(1 - lim / full) * 100}% 0 0 0)` }, { clipPath: 'inset(0 0 0 0)' }], { duration: 260 / hurry, easing: 'ease-out' });
  if (p.kind === 'soft') say(''); else {                      // her last word: on a phone it lies on the receipt for a moment
    say(rnd(DORIS.bye)); const n = ++visit, mine = f => () => { if (n === visit && body.dataset.state === 'done') f(); };
    if (!wide) { el.say.classList.add('over'); el.say.style.bottom = vh - (bottom - full * s) - el.say.offsetHeight * .8 + 'px'; setTimeout(mine(() => { if (calm.matches) el.say.textContent = ''; else el.say.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); }), 1900); }
    setTimeout(mine(() => mood('idle')), 1900);
  }
  tell((p.kind === 'soft' ? '' : 'Rejected. ') + text);
  await move(el.paper, [{ transform: show(H) }, { transform: `translate(${(cx - vw / 2) * .5}px,${y * .55}px) scale(${(s + 1) / 2}) rotate(-2.6deg)`, offset: .5 }, { transform: `translate(${cx - vw / 2}px,${y}px) scale(${s}) rotate(-1deg)` }], { duration: 420, easing: 'ease-out' });
  el.paper.setAttribute('role', 'img'); el.paper.setAttribute('aria-label', `Receipt from the Returns Desk. ${p.kind === 'soft' ? item : counted(item)}. ${text}${p.kind === 'soft' ? '' : ' Rejected. Refund 0.00. Store credit: 1 new year, unopened.'}`);
  el.save.disabled = true; blob = await made; el.save.disabled = !blob;
  const f = blob && new File([blob], 'returns-desk.png', { type: 'image/png' }); el.share.disabled = !blob;
  el.share.onclick = () => navigator.share({ files: [f], text: 'https://dryrunstudio.github.io/returns/' }).catch(() => {});
  body.dataset.ready = '1'; (can ? el.share : el.save).focus({ preventScroll: true });
}
// A finger gets the picture itself, to hold and keep: that works in the browsers inside other apps too, where downloads don't. A mouse gets the file.
el.save.onclick = async e => {
  if (!blob) return;
  if (e.pointerType === 'touch' || matchMedia('(pointer:coarse)').matches) {
    el.kept.src = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(blob); });
    el.keep.hidden = false; $('shop').inert = true; el.keepback.focus({ preventScroll: true }); return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'returns-desk.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
  el.save.textContent = 'Saved'; tell('Saved'); clearTimeout(savedT); savedT = setTimeout(() => el.save.textContent = 'Save picture', 2000);
};
let savedT = 0;
el.keepback.onclick = () => { el.keep.hidden = true; el.kept.removeAttribute('src'); $('shop').inert = false; el.save.focus({ preventScroll: true }); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !el.keep.hidden) el.keepback.click(); });
el.again.onclick = async () => {
  const k = u(); visit++; el.after.hidden = true; el.paper.removeAttribute('role'); delete body.dataset.ready;
  if (!calm.matches) { play('tear', .35); const t = getComputedStyle(el.paper).transform; await el.paper.animate([{ transform: t }, { transform: `translate(${-420 * k}px,${260 * k}px) rotate(-24deg) ${t}` }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished; }
  home(rnd(DORIS.hello));
};
function home(t) {
  for (const e of [el.paper, el.parcel, el.chair, el.stamper, el.scene, el.say]) reset(e);
  el.slot.classList.remove('free'); el.paper.style.visibility = el.chair.style.visibility = el.stamper.style.visibility = 'hidden'; el.parcel.hidden = true; el.after.hidden = true; el.say.classList.remove('over'); el.say.style.bottom = ''; el.parcel.classList.remove('up');
  el.belt.style.visibility = 'hidden'; mood('idle'); say(t); el.thing.value = ''; body.dataset.state = 'idle'; el.thing.focus({ preventScroll: true });
}

// ------------------------------------------------------------ waiting for a customer
$('shop').addEventListener('pointerdown', e => { if (body.dataset.state === 'run' && !e.target.closest('button')) hurry = 5; });   // in a hurry? tap
let typed = 0; el.thing.oninput = () => { clearTimeout(timers); if (++typed % 14 === 9) say(rnd(DORIS.typing.filter(l => !l.startsWith('Spell')))); };
let ex = 0; setInterval(() => { if (body.dataset.state !== 'idle' || el.thing.value || document.hidden) return; el.tag.classList.add('swap'); setTimeout(() => { el.thing.placeholder = EXAMPLES[++ex % EXAMPLES.length]; el.tag.classList.remove('swap'); }, 520); }, 4200);
if (!calm.matches) setInterval(() => { if (document.hidden || el.doris.dataset.mood !== 'idle') return; el.doris.classList.add('blink'); setTimeout(() => el.doris.classList.remove('blink'), 130); if (body.dataset.state === 'idle' && Math.random() < .4) setTimeout(nod, 400); }, 3400);
say(DORIS.hello[0], false);
document.fonts.load('400 30px Marker'); document.fonts.load('700 30px Till'); document.fonts.load('400 30px Till');
