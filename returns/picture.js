// The red stamp, and the picture people take home (1080 x 1920).
import { W } from './receipt.js';
export const ADDRESS = 'dryrunstudio.github.io/returns';
// the outline of the cardboard inside label.webp
const LABEL = [ [.146, .125], [.97, .125], [.97, .875], [.146, .875], [.092, .73], [.092, .27]];
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Rubber and too little ink: never the same twice.
export function ink(cv = document.createElement('canvas')) {
  const w = cv.width = 900, h = cv.height = 270, c = cv.getContext('2d', { willReadFrequently: true });
  c.clearRect(0, 0, w, h); c.fillStyle = c.strokeStyle = '#c81f1a'; c.lineJoin = 'round';
  c.lineWidth = 15; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 34); c.stroke(); c.lineWidth = 5; c.beginPath(); c.roundRect(34, 34, w - 68, h - 68, 20); c.stroke();
  c.font = '900 168px Shop, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText('REJECTED').width, k = Math.min(1, (w - 110) / m); c.save(); c.translate(w / 2, 194); c.scale(k, 1); c.fillText('REJECTED', 0, 0); c.restore();
  // blotches: smooth noise from a few random grids
  const grid = n => { const g = Array.from({ length: (n + 2) * (n + 2) }, Math.random); return (x, y) => { x *= n; y *= n; const i = x | 0, j = y | 0, s = t => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), q = (u, v) => g[(j + v) * (n + 2) + i + u]; return (q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b; }; };
  const n1 = grid(5), n2 = grid(23), n3 = grid(90), side = Math.random() < .5, im = c.getImageData(0, 0, w, h), p = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4; if (!p[i + 3]) continue; const u = x / w, v = y / w, lean = side ? u : 1 - u;
    const d = n1(u, v) * .55 + n2(u, v) * .3 + n3(u, v) * .35 - .2 * lean ** 3; p[i + 3] *= Math.max(0, Math.min(1, (d - .2) * 5.5)) * (.85 + .2 * n2(v, u));
  }
  c.putImageData(im, 0, 0); return cv;
}

// Marker letters on a label: as big as fits in at most two lines.
export function marker(c, text, w, h, max, min = 12) {
  for (let s = max; ; s -= 2) {
    c.font = `400 ${s}px Marker, cursive`; const out = [''];
    for (let word of text.split(/\s+/)) {
      while (c.measureText(word).width > w && s <= min + 1) { let n = word.length; while (c.measureText(word.slice(0, n)).width > w) n--; out.push(word.slice(0, n)); word = word.slice(n); }
      const t = out.at(-1) ? out.at(-1) + ' ' + word : word; if (c.measureText(t).width <= w || !out.at(-1)) out[out.length - 1] = t; else out.push(word);
    }
    const lines = out.filter(Boolean); if (s <= min || (lines.length * s * .98 <= h && lines.every(l => c.measureText(l).width <= w))) {
      if (lines.length === 2) {                              // two lines: as even as they get, no lonely last word
        const q = lines.join(' ').split(' '), long = i => Math.max(c.measureText(q.slice(0, i).join(' ')).width, c.measureText(q.slice(i).join(' ')).width);
        let at = 0; for (let i = 1; i < q.length; i++) if (long(i) <= w && (!at || long(i) < long(at))) at = i; if (at) return { size: s, lines: [q.slice(0, at).join(' '), q.slice(at).join(' ')] };
      }
      return { size: s, lines };
    }
  }
}

// Two places. "front": Doris leans over the counter, the label and the receipt are taped to its boards. "quiet": only wood, tea and a tissue.
const PLACE = {
  front: { src: 'img/front.jpg', tag: [532, 652, 850, .026], top: 772, end: 1806, k: 1.24, x: 534, turn: -.014 },
  quiet: { src: 'img/quiet.jpg', tag: [536, 236, 820, .028], top: 368, end: 1420, k: 1.36, x: 532, turn: -.016 },
};
// a torn bit of tape
function tape(c, x, y, w, h, turn, fill) {
  c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); const n = 6; for (let i = 0; i <= n; i++) c.lineTo(-w / 2 + (i % 2 ? 5 : 0) + Math.random() * 3, -h / 2 + h * i / n); for (let i = n; i >= 0; i--) c.lineTo(w / 2 - (i % 2 ? 5 : 0) - Math.random() * 3, -h / 2 + h * i / n); c.closePath();
  c.shadowColor = 'rgba(10,20,18,.4)'; c.shadowBlur = 5; c.shadowOffsetY = 3; c.fillStyle = fill; c.fill(); c.restore();
}
export async function picture({ dots, item, stamp }) {
  const P = PLACE[stamp ? 'front' : 'quiet'], [desk, tag] = await Promise.all([load(P.src), load('img/label.webp')]);
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920; const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  c.drawImage(desk, 0, 0, 1080, 1920);
  // the label they brought it on
  const [lx, ly, tw, turn] = P.tag, th = tw * 440 / 1140; c.save(); c.translate(lx, ly); c.rotate(turn);
  c.save(); c.shadowColor = 'rgba(8,24,22,.6)'; c.shadowBlur = 16; c.shadowOffsetX = 7; c.shadowOffsetY = 10; c.drawImage(tag, -tw / 2, -th / 2, tw, th); c.restore();
  const m = marker(c, item, tw * .74, th * (stamp ? .262 : .62), stamp ? 84 : 92, 34); c.fillStyle = '#1f1a3d'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; m.lines.forEach((l, i) => c.fillText(l, tw * .055, th * (stamp ? -.2 : .0) + (i - (m.lines.length - 1) / 2) * m.size * .98 + m.size * .3));
  if (stamp) { c.save(); c.beginPath(); LABEL.forEach(([x, y]) => c.lineTo((x - .5) * tw, (y - .5) * th)); c.closePath(); c.clip(); c.globalCompositeOperation = 'multiply'; c.translate(tw * .07, th * .15); c.rotate(-.05); c.drawImage(stamp, -tw * .3, -tw * .09, tw * .6, tw * .18); c.restore(); }
  c.restore();
  // paper
  const room = P.end - P.top, k = Math.min(P.k, room / dots.height), w = W * k, h = dots.height * k, y = P.top;
  const sheet = document.createElement('canvas'); sheet.width = Math.ceil(w); sheet.height = Math.ceil(h); const s = sheet.getContext('2d');
  s.beginPath(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h - 13); const n = Math.round(w / 24); for (let i = n; i > 0; i--) { s.lineTo((i - .5) * w / n, h); s.lineTo((i - 1) * w / n, h - 13); } s.closePath(); s.clip();
  s.fillStyle = '#f7f5ef'; s.fillRect(0, 0, w, h);
  let g = s.createLinearGradient(0, 0, w, 0); [ [0, .2], [.09, 0], [.9, 0], [1, .15]].forEach(([a, b]) => g.addColorStop(a, `rgba(84,68,52,${b})`)); s.fillStyle = g; s.fillRect(0, 0, w, h);
  for (const f of [.31, .67]) { g = s.createLinearGradient(0, h * f - 60, 0, h * f + 60); [ [0, 0], [.49, .055], [.5, 0], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(60,48,40,${b})`)); s.fillStyle = g; s.fillRect(0, h * f - 60, w, 120); }
  const big = document.createElement('canvas'); big.width = W * 3; big.height = dots.height * 3; const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(dots, 0, 0, big.width, big.height);
  s.imageSmoothingQuality = 'high'; s.drawImage(big, 0, 0, w, h);
  c.save(); c.translate(P.x, y + h / 2); c.rotate(P.turn); c.save(); c.shadowColor = 'rgba(8,24,22,.55)'; c.shadowBlur = 30; c.shadowOffsetX = 12; c.shadowOffsetY = 18; c.drawImage(sheet, -w / 2, -h / 2); c.restore(); c.shadowColor = 'rgba(8,24,22,.5)'; c.shadowBlur = 4; c.shadowOffsetY = 2; c.drawImage(sheet, -w / 2, -h / 2); c.restore();
  if (stamp) { tape(c, P.x - w / 2 + 6, y + 26, 132, 44, -.72, 'rgba(226,205,150,.8)'); tape(c, P.x + w / 2 - 4, y + 16, 126, 44, .66, 'rgba(226,205,150,.8)'); }
  // our address, on a strip of masking tape
  tape(c, 540, 1868, 752, 74, -.006, '#ead9ac'); c.save(); c.translate(540, 1871); c.rotate(-.006); c.font = '800 45px Shop, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#2b2130'; c.fillText(ADDRESS, 0, 0); c.restore();
  return new Promise(ok => cv.toBlob(ok, 'image/png'));
}
