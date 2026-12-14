/* Fahmul Quraan - recitation verifier (phoneme level).
   Compares what the Muaalem phoneme model HEARD with the exact Hafs phonetic script (QPS) of the ayah.
   Pure functions, no DOM: used by the Hafiz-mode page and by the Node tests. */

const CORE = 'ءبتثجحخدذرزسشصضطظعغفقكلمنهوياۥۦ۾ںـٲ';
const MARKS = 'َُِڇؙ۪ۜ';
const RE = new RegExp('([' + CORE + '])\\1*([' + MARKS + '])?', 'gu');
const MADD = new Set(['ا', 'ۥ', 'ۦ', 'ٲ', 'ـ']);
/* letters that are easily swapped in recitation (same family) */
const FAMILY = ['سصث', 'تط', 'دض', 'ذظز', 'حه', 'كق', 'ءع', 'غخ', 'ثذ', 'صض'];

/* heard: string, ps: optional per-character confidence (same length as the string) */
export function chunk(s, ps) {
  const out = []; let m; RE.lastIndex = 0;
  while ((m = RE.exec(s))) {
    let conf = 1;
    if (ps) { let lo = 1; const k0 = m.index, k1 = m.index + m[0].length; for (let k = k0; k < k1; k++) if (ps[k] != null && ps[k] < lo) lo = ps[k]; conf = lo; }
    out.push({ c: m[1], n: m[0].replace(/[َُِڇؙ۪ۜ]/g, '').length, m: m[2] || '', raw: m[0], at: m.index, conf });
  }
  return out;
}

/* reference variant -> groups with word index (b = word start offsets), madd ranges and ayah-edge flags */
export function prepRef(v, base) {
  const g = chunk(v.t), b = v.b || [0];
  let wi = 0;
  g.forEach(x => { while (wi + 1 < b.length && b[wi + 1] <= x.at) wi++; x.w = wi + (base || 0); x.edge = (wi === 0 || wi === b.length - 1); });
  (v.r || []).forEach(([i, lo, hi]) => { if (g[i]) { g[i].lo = lo; g[i].hi = hi; } });
  return g;
}

function sameFam(a, b) { return FAMILY.some(f => f.includes(a) && f.includes(b)); }

const C_LEN = .55, C_MARK = .75, C_LET = 1, C_INS = 1, C_DEL = 1;
function subCost(d, r) {
  if (d.c === r.c) {
    const lenOk = d.n === r.n || (r.lo != null && d.n >= r.lo && d.n <= r.hi);
    if (d.m === r.m) return lenOk ? 0 : C_LEN;
    return C_MARK + (lenOk ? 0 : .2);
  }
  return sameFam(d.c, r.c) ? C_LET - .05 : C_LET;
}

/* semi-global alignment: the heard groups must all be placed, the reference may start/end anywhere */
export function align(D, R) {
  const m = D.length, n = R.length;
  const W = n + 1, dp = new Float32Array((m + 1) * W), bt = new Uint8Array((m + 1) * W);
  for (let j = 0; j <= n; j++) { dp[j] = 0; bt[j] = 3; }
  for (let i = 1; i <= m; i++) { dp[i * W] = i * C_INS; bt[i * W] = 1; }
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const s = dp[(i - 1) * W + j - 1] + subCost(D[i - 1], R[j - 1]);
    const ins = dp[(i - 1) * W + j] + C_INS;
    const del = dp[i * W + j - 1] + C_DEL;
    let b = 0, v = s; if (ins < v) { v = ins; b = 1; } if (del < v) { v = del; b = 2; }
    dp[i * W + j] = v; bt[i * W + j] = b;
  }
  let bj = 0, bv = 1e9; for (let j = 0; j <= n; j++) if (dp[m * W + j] < bv) { bv = dp[m * W + j]; bj = j; }
  const ops = []; let i = m, j = bj;
  while (i > 0) {
    const b = bt[i * W + j];
    if (b === 0) { ops.push({ k: 'm', d: D[i - 1], r: R[j - 1] }); i--; j--; }
    else if (b === 1) { ops.push({ k: 'i', d: D[i - 1], at: j }); i--; }
    else if (b === 2) { ops.push({ k: 'd', r: R[j - 1] }); j--; }
    else break;
  }
  ops.reverse();
  return { cost: bv, ops, end: bj, start: j };
}

export const CONF_MIN = 0.55;

/* alignment ops -> findings per word.
   hard = sure enough to tell the Hafiz; soft = quiet note (cut audio at the phrase edge, ayah first/last word, low confidence) */
export function findings(ops) {
  const out = [];
  const used = []; ops.forEach((o, k) => { if (o.k !== 'd') used.push(k); });
  const edgeIdx = new Set(); used.slice(0, 2).forEach(k => edgeIdx.add(k)); used.slice(-2).forEach(k => edgeIdx.add(k));
  let firstW = 1e9, lastW = -1; ops.forEach(o => { if (o.k === 'm') { firstW = Math.min(firstW, o.r.w); lastW = Math.max(lastW, o.r.w); } });
  const delByWord = {}, lenByWord = {};
  ops.forEach(o => { if (o.k === 'd') (delByWord[o.r.w] = delByWord[o.r.w] || []).push(o.r); if (o.k === 'm') lenByWord[o.r.w] = (lenByWord[o.r.w] || 0) + 1; });
  const skipped = new Set();
  for (const w in delByWord) { const W = +w, n = delByWord[w].length + (lenByWord[w] || 0); if (W > firstW && W < lastW && delByWord[w].length >= Math.max(2, Math.ceil(n * .8))) skipped.add(W); }
  const add = (k, w, type, exp, got, conf, edgeRef) => {
    const soft = edgeIdx.has(k) || (conf != null && conf < CONF_MIN) || (edgeRef && type !== 'letter' && type !== 'skip');
    out.push({ w, type, exp, got, conf, hard: !soft });
  };
  skipped.forEach(w => out.push({ w, type: 'skip', exp: '', got: '', conf: 1, hard: true }));
  for (let k = 0; k < ops.length; k++) {
    const o = ops[k];
    if (o.k === 'm') {
      const { d, r } = o;
      if (d.c === r.c && d.m === r.m && (d.n === r.n || (r.lo != null && d.n >= r.lo && d.n <= r.hi))) continue;
      if (d.c === r.c && d.m !== r.m) { add(k, r.w, 'harakat', r.m, d.m, d.conf, r.edge); continue; }
      if (d.c === r.c) { add(k, r.w, MADD.has(r.c) ? (d.n < r.n ? 'madd-short' : 'madd-long') : (d.n < r.n ? 'shadda-missing' : 'shadda-extra'), r.n, d.n, d.conf, r.edge); continue; }
      add(k, r.w, 'letter', r.c, d.c, d.conf, r.edge);
    } else if (o.k === 'd') {
      if (skipped.has(o.r.w) || o.r.w < firstW || o.r.w > lastW) continue;
      add(k, o.r.w, 'drop', o.r.raw, '', 1, o.r.edge);
    } else {
      const next = ops.slice(k + 1).find(x => x.k !== 'i'), prev = ops.slice(0, k).reverse().find(x => x.k !== 'i');
      const ref = next && next.r ? next.r : prev && prev.r ? prev.r : null;
      add(k, ref ? ref.w : 0, 'extra', '', o.d.raw, o.d.conf, ref && ref.edge);
    }
  }
  return out;
}

/* basmala: the Hafiz may open any sura with it */
const BASMALA = 'بِسمِللَااهِرَرَحمَاانِرَرَحِۦۦم';
export function stripBasmala(Dg) {
  const B = chunk(BASMALA);
  if (Dg.length < B.length - 2) return Dg;
  const head = Dg.slice(0, B.length + 2);
  let ok = 0; for (let i = 0; i < Math.min(B.length, head.length); i++) if (head[i].c === B[i].c) ok++;
  if (ok >= B.length * .8) { const res = align(head, B); const used = res.ops.filter(o => o.k !== 'd').length; return Dg.slice(used); }
  return Dg;
}

/* cands: [{parts:[{vars:[{t,b,r}], base}]}] - each candidate is one or more consecutive ayat (all their legal variants).
   returns the best match with its findings, or null */
export function verify(heard, cands, opt) {
  opt = opt || {};
  const text = typeof heard === 'string' ? heard : heard.text, ps = typeof heard === 'string' ? null : heard.ps;
  let Dg = chunk(text, ps);
  if (opt.basmala !== false) Dg = stripBasmala(Dg);
  if (Dg.length < 2) return null;
  let best = null;
  for (const c of cands) {
    let combos = [[]];
    for (const p of c.parts) { const nx = []; for (const pre of combos) for (const v of p.vars) nx.push(pre.concat([[v, p.base]])); combos = nx; }
    for (const combo of combos) {
      let R = []; combo.forEach(([v, base]) => { R = R.concat(prepRef(v, base)); });
      const a = align(Dg, R);
      if (!best || a.cost < best.cost) best = { cand: c, R, a, cost: a.cost };
    }
  }
  if (!best) return null;
  return { cand: best.cand, cost: best.cost, per: best.cost / Dg.length, nHeard: Dg.length, findings: findings(best.a.ops), ops: best.a.ops };
}

/* one finding per word (the most serious one) */
const SEV = { skip: 6, letter: 5, harakat: 4, 'madd-short': 3, 'madd-long': 3, 'shadda-missing': 3, 'shadda-extra': 3, drop: 2, extra: 1 };
export function perWord(fs) {
  const m = new Map();
  for (const f of fs) { const o = m.get(f.w); if (!o || (f.hard && !o.hard) || (f.hard === o.hard && SEV[f.type] > SEV[o.type])) m.set(f.w, f); }
  return [...m.values()].sort((a, b) => a.w - b.w);
}

export const TYPE_INFO = {
  'harakat': { ur: 'حرکت غلط', ro: 'Harkat ghalat', en: 'Wrong vowel (harakah)' },
  'letter': { ur: 'حرف / مخرج غلط', ro: 'Harf ya makhraj ghalat', en: 'Wrong letter / makhraj' },
  'madd-short': { ur: 'مد چھوٹا رہ گیا', ro: 'Madd chhota reh gaya', en: 'Madd too short' },
  'madd-long': { ur: 'مد ضرورت سے زیادہ', ro: 'Madd zyada kheencha', en: 'Madd too long' },
  'shadda-missing': { ur: 'شد / تشدید چھوٹ گئی', ro: 'Shadda chhoot gaya', en: 'Shadda missing' },
  'shadda-extra': { ur: 'شد زیادہ', ro: 'Shadda zyada', en: 'Extra shadda' },
  'skip': { ur: 'لفظ چھوٹ گیا', ro: 'Lafz chhoot gaya', en: 'Word skipped' },
  'drop': { ur: 'آواز / حرف چھوٹ گیا', ro: 'Harf ki awaaz chhoot gayi', en: 'Sound dropped' },
  'extra': { ur: 'اضافی آواز', ro: 'Zyada awaaz', en: 'Extra sound' }
};

const WEAK = ['ا','و','ي','ن','ں','ء','ه'];
export function isSure(f) {
  const t = f.type, c = f.conf == null ? 1 : f.conf, g = f.got || '', e = f.exp || '';
  if (t === 'skip') return c >= .9;
  if (t === 'letter') return c >= .9 && !['ن','ں','ء'].includes(e) && !['ء','ه','ں'].includes(g);
  if (t === 'drop') return typeof e === 'string' && /[\u0621-\u064A]/.test(e) && !WEAK.includes(e[0]);
  if (t === 'harakat') return !!g && g !== 'ڇ' && c >= .9;
  return false;
}
