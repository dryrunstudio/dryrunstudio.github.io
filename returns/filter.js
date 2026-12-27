// Words we don't print. Only fingerprints are kept here, not the words.
const W = new Set('109fb9c 10awyy6 118vq9m 11n0wv 11tepfd 1201tmz 12egin6 12m9lgo 12vk8zm 138qka2 13gizyt 13p4ya0 13pi4hj 13upgwu 13zuz03 1487e1e 148cx0a 14kk9i0 14lwufa 14nyas7 157a04j 1585skr 15a685g 15bzx4r 15g0ba0 15r1iee 15rutgy 165c525 166opep 16dp0iz 16lhai5 16v41m7 171qlms 17e7y85 17gvvzt 17iujen 189yq2x 18fec4b 18nntlj 19nawvz 19pzv90 19xiw6m 1as4ij2 1b14lok 1b1sh06 1b6m1ml 1bh3bpl 1bkg11g 1bpilc0 1bqkpdm 1busrns 1c5hrco 1c6kc4f 1c93kib 1chf1lp 1co1ttg 1cqh440 1dzk5t7 1e2n33a 1e3rnl5 1e43r53 1eanhpv 1ehg3le 1ehjsf5 1evqev4 1ewivt0 1ewvz6s 1f176m2 1f9soer 1fgagr2 1fin10g 1fmoujf 1fz47ck 1g01ogr 1gkme4u 1gt91y4 1gvop1w 1h1e3u 1hgbzq7 1hhqtlt 1hvryre 1i5y86n 1im06ve 1j9n951 1jg6r3w 1k1m8gw 1k71e5s 1ke3loo 1l1wms3 1l6hvqr 1l8dk49 1ldhb6q 1lzukjs 1m54gz6 1m8319w 1me4q9h 1mr81pn 1nhhror 1ni1zg0 1nnfjmv 1o6i8f1 1obii7a 1odc26f 1oxs8az 1p765au 1pfuitw 1pgek5c 1pjugv8 1pu0uz3 1q9m2ig 1rcjj3e 1rl06ao 1sb5d92 1sciox0 1shywlt 1suiw1v 1tc2fum 1tc61p6 1te8zs0 1u57xf7 1uh6nlk 1ux0ona 1v6nnqf 1vjmmsl 1vpvdh8 1vqfq9l 1vw427s 1w027ih 1w8msin 1wkyat4 1wzxqqc 1x1od6v 1x7bk79 1xhhj8p 1xkytiu 1xowpl0 1y13mf 1yl48gs 1yo18w6 1yvtjak 1yxmnbq 1z0itgd 36c5yd 373yhn 3eq3cx 3gq19b 3gsrg 3ig14u 3iin5v 3irm2i 3niyed 3pi6ln 3wgn0v 417xy0 4khhc3 4lmwt1 4wy3k4 599mv8 5olhot 5opcz9 5w5tn 6f0x2h 6sedud 72ihoa 7gcl0b 7rlh28 7y6cso 858ygt 8htwus 9bgc48 9f4ypg 9gtmae 9p0q23 aijfvl au02f1 b2fxxj bez170 bfhdc5 bg4hdq brvg42 bz594f c1iil c3hhno cplvux cy83bm cyps25 dcyzfg dupqkd ehtxb0 euexf9 fdmgdl fvkjr g76m74 gvxuw gxdb10 hkpypa hlxnd5 hqz6yg i4fqn9 i8ezxc i9qw4u it8sn1 jchu3f jnguu2 jt5634 k6hc74 kdilbe kpny6f l3pn2n l4tfco lclpko lu2r7m m73er0 mpi1yb mya3dc nlp27y o4tlmo oepjn7 oro3tj osmus7 ovau8z pd4ge9 pfvxxt pwgqhp q2527x q4td5h q6b2kp qjbq2f qs0vyl qzodhj r3679g r7m0eg rdlnps regsck rmfany rqkcrg sibsjn sk8f4k sngnef subqs9 tnuys6 tuexvi u2sf5c u3pnty u62c5p uhrna4 unlhp1 uu0co v28i1j v91tcz vqg7u1 vto6wo vx4h46 w0wvmg w3weij wh6vjr whd9mi wmeq5m wpco9c x1wv5w xh17hp xmxg6d xr9fqn yj2h9p z4w92l zd4qug zlvu2r zm8b07 zm8s1j zwa0ju zwotmv'.split(' '));
const A = new Set('16dp0iz 1c6kc4f 1gdcvut 1k1m8gw 1me4q9h 1pjugv8 1suiw1v 1y13mf 3wgn0v 9f4ypg aijfvl bynnyu dupqkd ehtxb0 fvkjr huscy0 nlp27y o4tlmo r7m0eg u3pnty'.split(' ')), L = [4,5,6,7,8,9,10];
const P = new Set('1457mrp 17278yc 194xxoo 1akmx4a 1fkzbe4 1ftnv3j 1iu1nzv 1kac6xi 1lwa10j 1mqwmcz 1rwlba 1udt7bh 4kq086 5emnta 5r5vwv f5xzp4'.split(' '));
const h = s => { let x = 0x811c9dc5; for (const c of 'desk4' + s) { x ^= c.charCodeAt(0); x = Math.imul(x, 0x01000193) >>> 0; } return x.toString(36); };
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '*': 'u', '\u20ac': 'e' };
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const words = s => s.replace(/['\u2018\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
export function rude(raw) {
  const a = plain(raw), sets = [words(a), words(a.replace(/[013457@$!*\u20ac]/g, c => LEET[c]))];
  for (const w of sets) {
    const spaced = w.join(' ').match(/\b(?:[a-z0-9] ){2,}[a-z0-9]\b/g) || [], all = [...w, ...spaced.map(s => s.replace(/ /g, ''))];
    for (const t0 of all) for (const t of new Set([t0, t0.replace(/(.)\1{2,}/g, '$1$1'), t0.replace(/(.)\1{2,}/g, '$1'), t0.replace(/s$/, '')])) {
      if (W.has(h(t))) return true;
      for (const n of L) for (let i = 0; i + n <= t.length; i++) if (A.has(h(t.slice(i, i + n)))) return true;
    }
    for (let i = 0; i < w.length - 1; i++) if (P.has(h(w[i] + ' ' + w[i + 1])) || (w[i + 2] && P.has(h(w.slice(i, i + 3).join(' '))))) return true;
  }
  return false;
}
