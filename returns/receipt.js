// The till's printer. Everything is printed as single dots, 576 across, like a real thermal head, with its small faults.
import { RECEIPT } from './answers.js';
export const W = 576, M = 26, INK = [38, 36, 46];
const FONT = 'Till', SAFE = `${FONT}, ui-monospace, Consolas, monospace`;
// Code 39. Yes, you can scan it.
const C39 = { '*': 'nwnnwnwnn', N: 'nnnnwnnww', O: 'wnnnwnnwn', ' ': 'nwwnnnwnn', D: 'nnnnwwnnw', R: 'wnnnnnwwn', I: 'nnwnnwwnn', S: 'nnwnnnwwn' };
const rnd = a => a[Math.floor(Math.random() * a.length)];

// How many of it? "14 meetings" is 14 x meetings, "one sock" is 1 x sock, "2026" alone or in front of something stays a year.
const NUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
export function counted(item) {
  const m = /^(\d{1,3}(?:,\d{3})+|\d{1,6}|an?|one|two|three|four|five|six|seven|eight|nine|ten)(?:\s*x)?\s+(\p{L}.*)$/iu.exec(item);
  if (!m || /^(19|20)\d\d$/.test(m[1]) || /^(of|to|in|on|and|or|by|for|am|pm|years?|lot|few|bit|couple|night)\b/i.test(m[2])) return '1 x ' + item;
  return (NUM[m[1].toLowerCase()] ?? m[1].replace(/^0+(?=\d)/, '')) + ' x ' + m[2];
}

function wrap(c, text, width) {
  const out = []; let line = '';
  for (let word of text.split(/\s+/)) {
    while (c.measureText(word).width > width) {            // one endless word
      let n = word.length; while (n > 1 && c.measureText(word.slice(0, n)).width > width) n--;
      if (line) { out.push(line); line = ''; }
      out.push(word.slice(0, n)); word = word.slice(n);
    }
    const next = line ? line + ' ' + word : word;
    if (c.measureText(next).width > width) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  // no single short word alone on the last line
  if (out.length > 1 && out.at(-1).length < 5 && !out.at(-1).includes(' ')) {
    const prev = out.at(-2).split(' ');
    if (prev.length > 2) { out[out.length - 1] = prev.pop() + ' ' + out.at(-1); out[out.length - 2] = prev.join(' '); }
  }
  return out;
}

// What stands on the paper. {item, reason, kind}; returns the dots and where every line ends.
export function printReceipt({ item, reason, kind, now = new Date(), condition = rnd(RECEIPT.condition), small = rnd(RECEIPT.small) }) {
  const late = now >= new Date(2027, 0, 1);   // after New Year the opening hours and one small line change
  const soft = kind === 'soft', cv = document.createElement('canvas'); cv.width = W; cv.height = 2200;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, 2200); c.fillStyle = '#000'; c.textBaseline = 'alphabetic';
  let y = 30; const cuts = [];
  const set = (px, w = 400) => { c.font = `${w} ${px}px ${SAFE}`; };
  const done = h => { y += h; cuts.push(y); };
  const center = (t, px, w, lh = 1.28) => { set(px, w); for (const l of wrap(c, t, W - 2 * M)) { c.textAlign = 'center'; c.fillText(l, W / 2, y + px * .86); done(Math.round(px * lh)); } c.textAlign = 'left'; };
  const left = (t, px, w, lh = 1.28, x = M, width = W - M - x) => { set(px, w); for (const l of wrap(c, t, width)) { c.fillText(l, x, y + px * .86); done(Math.round(px * lh)); } };
  const pair = (a, b, px, w) => { set(px, w); c.fillText(a, M, y + px * .86); c.textAlign = 'right'; c.fillText(b, W - M, y + px * .86); c.textAlign = 'left'; done(Math.round(px * 1.35)); };
  const rule = (gap = 14) => { y += gap; for (let x = M; x < W - M; x += 14) c.fillRect(x, y, 8, 3); y += 3 + gap; cuts.push(y); };

  center(RECEIPT.shop, 47, 700, 1.24);
  if (!soft) center(RECEIPT.under, 25, 400), center(late ? 'Open again. Same answers.' : RECEIPT.hours, 25, 400);
  y += 6;
  const d = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), t = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  rule(12); pair(d, t, 25, 400); left(RECEIPT.served, 25, 400); rule(12);
  left(soft ? item : counted(item), 33, 700, 1.25);
  if (!soft) left('Condition: ' + condition, 25, 400);
  rule(12); y += 6;
  left(reason, 43, 700, 1.2);
  y += 10;
  if (soft) {
    rule(10); chair(c, W / 2, y + 6); done(150);
  } else {
    const h = 74; y += 4; c.fillRect(M, y, W - 2 * M, h); c.fillStyle = '#fff'; set(56, 800); c.textAlign = 'center';
    if ('letterSpacing' in c) c.letterSpacing = '6px';
    c.fillText('REJECTED', W / 2 + 3, y + 57); if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.fillStyle = '#000'; c.textAlign = 'left'; done(h + 16);
    pair(...RECEIPT.refund.split(/\s{2,}/), 29, 700); left(RECEIPT.credit.replace(/\s{2,}/, ': '), 25, 400); rule(12);
    center(late ? small.replace('This year', 'Last year') : small, 25, 400); y += 10; bars(c, '*NO*', y, 58); done(58);
  }
  y += 34; cuts.push(y);
  return { canvas: burn(cv, y), cuts, height: y };
}

function bars(c, text, y, h) {
  const n = 4, w = 10, total = [...text].length * (6 * n + 3 * w + n) - n; let x = Math.round((W - total) / 2);
  for (const ch of text) { [...C39[ch]].forEach((s, i) => { const k = s === 'w' ? w : n; if (i % 2 === 0) c.fillRect(x, y, k, h); x += k; }); x += n; }
}
// SOFT gets a chair, not a stamp.
function chair(c, x, y) {
  c.save(); c.translate(x, y); c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  c.moveTo(-38, 0); c.lineTo(-30, 74); c.lineTo(-36, 132); c.moveTo(-30, 74); c.lineTo(34, 74); c.lineTo(42, 132); c.moveTo(-14, 80); c.lineTo(-18, 118); c.moveTo(20, 80); c.lineTo(25, 118);
  c.moveTo(-38, 0); c.lineTo(10, -4); c.lineTo(17, 70); c.moveTo(-36, 18); c.lineTo(12, 15); c.moveTo(-34, 36); c.lineTo(14, 33); c.moveTo(-33, 104); c.lineTo(38, 104); c.stroke(); c.restore();
}

// 1 bit per dot, then what an old print head does to it: a dead dot, a tired side, weak rows.
function burn(src, h) {
  const im = src.getContext('2d').getImageData(0, 0, W, h), p = im.data;
  const dead = 60 + Math.floor(Math.random() * 440), weak = 120 + Math.floor(Math.random() * 330), tired = Math.random() < .5 ? 0 : 1;
  let row = 1, slow = 0; const seed = Math.random() * 99;
  for (let y = 0; y < h; y++) {
    slow += (Math.random() - .5) * .05; slow *= .985; row = 1 + slow - (Math.random() < .035 ? .22 : 0) + .05 * Math.sin(y / 61 + seed);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4, black = p[i] < 118; let a = 0;
      if (black) {
        const side = tired ? x / W : 1 - x / W;
        a = .93 * row - .3 * side ** 5 - Math.random() * .13;
        if (x === dead) a *= .12; else if (x > weak && x < weak + 9) a *= .84;
        if (Math.random() < .012 + .05 * side ** 6) a *= .35;
      } else if (Math.random() < .0006) a = .25;
      p[i] = INK[0]; p[i + 1] = INK[1]; p[i + 2] = INK[2]; p[i + 3] = Math.max(0, Math.min(1, a)) * 255;
    }
  }
  const out = document.createElement('canvas'); out.width = W; out.height = h; out.getContext('2d').putImageData(im, 0, 0); return out;
}
