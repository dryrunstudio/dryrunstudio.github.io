// Which answer fits? The page and test.mjs both use exactly this. Order: can't read, care, people, grief, soft, joke, general.
import { CARE, PEOPLE, NOREAD, SOFT, ANSWERS, GENERAL } from './answers.js';

export const clean = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[\u2018\u2019`\u00b4]/g, "'").replace(/'s\b/g, '').replace(/'/g, '')
  .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const key = k => ({ exact: k[0] === '=', k: clean(k.replace('=', '')) });
const hit = (t, { exact, k }) => exact ? t.replace(/^(my|the|a|an) /, '') === k : (' ' + t + ' ').includes(' ' + k + ' ');
const any = (t, list) => list.some(k => hit(t, k));
const list = s => s.split(',').map(x => key(x.trim()));
const prep = G => G.map(([keys, lines]) => [keys.map(key), lines]);
const care = CARE.keys.map(key), people = PEOPLE.keys.map(key), soft = prep(SOFT), jokes = prep(ANSWERS);
// The longest keyword wins.
function best(t, G, skip = () => false) {
  let b = null;
  for (const [keys, lines] of G) for (const k of keys) if (!skip(k.k) && hit(t, k) && (!b || k.k.length > b.k.length)) b = { k: k.k, lines };
  return b;
}
const LOVED = list('mom, mum, mommy, mummy, mother, dad, daddy, father, parent, parents, brother, sister, son, daughter, child, children, kid, kids, baby, twin, wife, husband, partner, fiance, fiancee, girlfriend, boyfriend, friend, friends, grandma, grandpa, grandmother, grandfather, granny, grandad, granddad, nana, nan, nephew, niece, uncle, aunt, cousin, dog, cat, puppy, kitten, pet, horse, rabbit, hamster, madre, padre, mutter, vater');
const THINGS = list('laptop, phone, iphone, battery, batteries, car, plant, plants, cactus, tree, lawn, garden, flowers, houseplant, houseplants, wifi, internet, printer, computer, pc, console, tv, headphones, charger, bike, server, website, link, project, side project, startup, channel, diet, motivation, social life, love life, career, dreams, season, team, game, account, group chat, chat, meme, trend, sourdough, starter, end');
const LOST = /\b(lost|losing|lose|buried|burying|miss|missing|gone|passed|without)\b/;
const ME = /\b(i|im|id|me)\b.*\b(die|dead|dying)\b/;

export function pick(raw) {
  const letters = raw.match(/\p{L}/gu) || [], latin = raw.match(/\p{Script=Latin}/gu) || [];
  if (letters.length && latin.length * 2 < letters.length) return { kind: 'noread', lines: [NOREAD.other] };
  const t = clean(raw);
  if (!t) return { kind: 'noread', lines: [NOREAD.picture] };
  const loved = any(t, LOVED), thing = !loved && any(t, THINGS);
  if (any(t, care) || (ME.test(t) && !loved && !thing)) return { kind: 'care', lines: [CARE.text] };
  if (any(t, people)) return { kind: 'people', lines: [PEOPLE.text] };
  if (loved && LOST.test(t)) return { kind: 'soft', lines: SOFT[0][1] };
  const s = best(t, soft, k => thing && /^(dead|died|dying)$/.test(k));
  if (s) return { kind: 'soft', lines: s.lines, key: s.k };
  const j = best(t, jokes);
  return j ? { kind: 'no', lines: j.lines, key: j.k } : { kind: 'general', lines: GENERAL };
}
