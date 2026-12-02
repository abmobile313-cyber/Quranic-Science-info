/* Fahm — Hafiz matching engine (pure logic, no DOM).
   Compares what the speech recogniser "heard" with the expected Quran words and reports progress / mistakes.
   Honest limits: word level only (not harakat / tajweed); quality depends on the recogniser. */
(function (root) {
  'use strict';
  const STRIP = /[ؐ-ًؚ-ٰٟۖ-ۭ࢘-࢟࣊-ࣿـ​-‏‪-‮⁦-⁩-︀-️]/g;
  const MAP = { 'ٱ': 'ا', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ې': 'ي', 'ے': 'ي', 'ئ': 'ي', 'ؤ': 'و', 'ة': 'ه', 'ۃ': 'ه', 'ہ': 'ه', 'ھ': 'ه', 'ک': 'ك', 'ڪ': 'ك', 'گ': 'ك', 'ء': '' };
  const LET = /[ء-يٮ-ۓٱ]/;
  function norm(s) {
    s = String(s || '').replace(STRIP, ''); let o = '';
    for (const ch of s) { const m = MAP[ch]; if (m !== undefined) { o += m; continue; } if (LET.test(ch)) o += ch; }
    return o;
  }
  /* letters that recognisers often confuse; folded together only in normal / relaxed */
  const C1 = { 'ث': 'س', 'ص': 'س', 'ذ': 'ز', 'ظ': 'ز', 'ض': 'د', 'ط': 'ت' };
  const C2 = Object.assign({ 'ق': 'ك', 'ح': 'ه', 'ع': 'ا', 'غ': 'خ' }, C1);
  function fold(s, sens) { const m = sens === 'r' ? C2 : sens === 's' ? null : C1; if (!m) return s; let o = ''; for (const ch of s) o += m[ch] || ch; return o; }
  function skel(s) { const k = s.replace(/ا/g, ''); return k || s; }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i]; let min = i;
      for (let j = 1; j <= b.length; j++) { const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); cur[j] = v; if (v < min) min = v; }
      if (min > max) return max + 1; prev = cur;
    }
    return prev[b.length];
  }
  function tol(L, sens) {
    if (sens === 's') return L >= 5 ? 1 : 0;
    if (sens === 'r') return L >= 6 ? 2 : (L >= 3 ? 1 : 0);
    return L >= 7 ? 2 : (L >= 4 ? 1 : 0);
  }
  function eq(a, b, sens) {
    if (a === b) return true; if (!a || !b) return false;
    a = fold(a, sens); b = fold(b, sens); if (a === b) return true;
    const A = skel(a), B = skel(b); if (A === B) return true;
    const t = tol(Math.max(A.length, B.length), sens); return t > 0 && lev(A, B, t) <= t;
  }
  /* tajweed (makhraj) slip: the heard word differs from the expected one ONLY by letters a reciter can confuse (ث/س, ص/س, ذ/ز, ظ/ز, ض/د, ط/ت, ق/ك, ح/ه, ع/ا, غ/خ). Only a doubt to verify - recognisers confuse them too. */
  function mkSlip(h, e) {
    if (h === e) return null; const a = skel(h), b = skel(e); if (a === b || a.length !== b.length) return null;
    if (fold(a, 'r') !== fold(b, 'r')) return null; const o = []; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) o.push(b[i] + '→' + a[i]); return o.length ? o : null;
  }
  const NEED = { s: 1, n: 2, r: 3, h: 3 };
  const BISM = ['بسم', 'الله', 'الرحمن', 'الرحيم'];

  /* words: [{n:'normalised'}], starts: indices where a surah begins and Bismillah may be recited first */
  function Tracker(words, sens, starts) {
    this.w = words; this.p = 0; this.sens = sens || 'h'; this.bad = []; this.bm = 0; this.lim = words.length;
    this.starts = starts || {}; this.bmDone = {};
  }
  Tracker.prototype.setPos = function (p) { this.p = Math.max(0, Math.min(this.w.length, p)); this.bad = []; this.bm = 0; };
  Tracker.prototype.done = function () { return this.p >= this.lim; };
Tracker.prototype.jumpTo = function (b) {
  const w = this.w; if (b.length < 2 || b[0].length + b[1].length < 7) return -1;
  const l0 = b[0].length; for (let j = 0; j < w.length - 1; j++) { if (j >= this.p - 2 && j <= this.p + 7) continue; const n0 = w[j].n; if (n0.length - l0 > 4 || l0 - n0.length > 4) continue; if (eq(b[0], n0, this.sens) && eq(b[1], w[j + 1].n, this.sens)) return j; }
  return -1;
};
  /* tokens: normalised heard words (non-empty). fin: false when the last token may still change.
     returns {ev:[…], used:n}. Events: {t:'ok',from,to} {t:'mistake',idx,kind,heard} {t:'end'} */
  Tracker.prototype.feed = function (tok, fin) {
    const ev = [], w = this.w, sens = this.sens, need = NEED[sens] || 2; let i = 0;
    const adv = (n) => { const from = this.p; if (this.bad.length) ev.push({ t: 'soft', idx: from, kind: 'wrong', heard: this.bad.slice() }); this.p += n; this.bad = []; ev.push({ t: 'ok', from, to: this.p }); };
    while (i < tok.length && this.p < this.lim) {
      const h = tok[i], last = i === tok.length - 1, can = fin || !last;
      /* optional Bismillah at the start of a surah */
      if (this.starts[this.p] && !this.bmDone[this.p] && this.bm === 0 && eq(h, BISM[0], sens) && !eq(h, w[this.p].n, sens)) { this.bm = 1; i++; continue; }
      if (this.bm > 0) { this.bm++; if (this.bm >= 4) { this.bm = 0; this.bmDone[this.p] = 1; } i++; continue; }
      const e = w[this.p].n;
      if (eq(h, e, sens)) { if (sens !== 's') { const ms = mkSlip(h, e); if (ms) ev.push({ t: 'soft', idx: this.p, kind: 'makhraj', heard: [h], letters: ms }); } adv(1); i++; continue; }
      if (i + 1 < tok.length && eq(h + tok[i + 1], e, sens)) { adv(1); i += 2; continue; }
      if (this.p + 1 < w.length && h.length >= 3 && eq(h, e + w[this.p + 1].n, sens)) { adv(2); i++; continue; }
      if (!can) break;                                     /* wait: the last interim word may still change */
      /* self-correction: the Hafiz goes back a few words and re-reads them -> follow him back, no mistake */
      if (i + 1 < tok.length && this.p > 1) {
        let bj = -1; for (let d = 1; d <= 16 && this.p - d >= 0; d++) { const j = this.p - d; if (j + 1 >= this.p) continue; if (eq(h, w[j].n, sens) && eq(tok[i + 1], w[j + 1].n, sens)) { bj = j; break; } }
        if (bj >= 0) { const from = this.p; if (this.bad.length) ev.push({ t: 'soft', idx: from, kind: 'wrong', heard: this.bad.slice() }); this.bad = []; this.p = bj + 2; ev.push({ t: 'back', from, to: bj }); ev.push({ t: 'ok', from: bj, to: bj + 2 }); i += 2; continue; }
      }
      let k = 0; const win = sens === 'h' ? 9 : 3;
      if (h.length >= 3) for (let j = 1; j <= win && this.p + j < this.lim; j++) if (eq(h, w[this.p + j].n, sens)) { k = j; break; }
      if (k) {
        if (sens === 'h' ? k >= 6 : sens === 'r' ? k >= 3 : sens === 'n' ? k >= 2 : true) { const idx = this.p; this.bad = []; ev.push({ t: 'mistake', idx, kind: 'skip', n: k, heard: [h] }); i++; return { ev, used: i }; }
        ev.push({ t: 'soft', idx: this.p, kind: 'skip', n: k, heard: [h], sub: this.bad.slice() }); this.bad = []; this.p += k; adv(1); i++; continue;   /* 1–2 skipped words: logged, flow not broken */
      }
      /* mic noise / stray syllable: the very next heard word is the expected one -> the odd word was an extra, not a mistake */
      if (i + 1 < tok.length && !this.bad.length && tok[i + 1] !== h && eq(tok[i + 1], e, sens)) { ev.push({ t: 'soft', idx: this.p, kind: 'extra', heard: [h] }); i++; continue; }
      this.bad.push(h); i++;
      if (this.bad.length >= 2 && sens !== 's') { const j = this.jumpTo(this.bad); if (j >= 0 && j < this.p && j >= (this.fi || 0)) { const from = this.p; this.bad = []; this.p = j + 2; ev.push({ t: 'back', from, to: j }); ev.push({ t: 'ok', from: j, to: j + 2 }); continue; } if (j >= 0) { const idx = this.p, hd = this.bad.slice(); this.bad = []; ev.push({ t: 'mistake', idx, kind: 'jump', to: j, heard: hd }); return { ev, used: i }; } }
      if (this.bad.length >= need) { const idx = this.p, hd = this.bad.slice(); this.bad = []; ev.push({ t: 'mistake', idx, kind: 'wrong', heard: hd }); return { ev, used: i }; }
    }
    if (this.p >= this.lim) ev.push({ t: 'end' });
    return { ev, used: i };
  };
  /* ---------- AI Ustad (Build 39): chunk alignment ----------
     The on-phone model hears a whole phrase (3–8 s) at once. Instead of matching word by word (where ONE garbled
     or dropped word can derail everything), the phrase is aligned against the expected text like a teacher reading
     along: matched words go green, a dropped word is "missed", a different word is "sub", noise is "extra".
     A fast Hafiz whose words are partly swallowed by the recogniser is followed, never stopped. */
  const AUZ = ['اعوذ', 'بالله', 'من', 'الشيطان', 'الرجيم'];
  function sim(a, b, sens) {
    if (eq(a, b, sens)) return 3;
    const A = skel(fold(a, 'r')), B = skel(fold(b, 'r')), L = Math.max(A.length, B.length);
    if (L >= 3 && lev(A, B, Math.ceil(L * .45)) <= Math.ceil(L * .45)) return 0.5;   /* garbled but close: recogniser noise */
    return -2;
  }
  function stripLead(tok, seq, sens) { let k = 0; while (k < tok.length && k < seq.length && (eq(tok[k], seq[k], sens) || (k > 0 && sim(tok[k], seq[k], 'r') > 0))) k++; return k >= 2 ? k : 0; }
  function dpAlign(H, E, sens, freeLead) {
    const n = H.length, m = E.length, NEG = -1e9, GX = -1.5, GD = -1.1;
    const D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1).fill(NEG)), B = Array.from({ length: n + 1 }, () => new Int8Array(m + 1));
    const S = Array.from({ length: n }, (_, i) => E.map(e => sim(H[i], e, sens)));
    D[0][0] = 0; for (let j = 1; j <= m; j++) { D[0][j] = freeLead ? 0 : D[0][j - 1] + GD; B[0][j] = 5; }
    for (let i = 1; i <= n; i++) {
      D[i][0] = D[i - 1][0] + GX; B[i][0] = 4;
      for (let j = 1; j <= m; j++) {
        let v = D[i - 1][j - 1] + S[i - 1][j - 1], b = 1;
        if (D[i - 1][j] + GX > v) { v = D[i - 1][j] + GX; b = 4; }
        if (D[i][j - 1] + GD > v) { v = D[i][j - 1] + GD; b = 5; }
        if (i >= 2 && eq(H[i - 2] + H[i - 1], E[j - 1], sens) && D[i - 2][j - 1] + 3.2 > v) { v = D[i - 2][j - 1] + 3.2; b = 2; }
        if (j >= 2 && H[i - 1].length >= 3 && eq(H[i - 1], E[j - 2] + E[j - 1], sens) && D[i - 1][j - 2] + 4.5 > v) { v = D[i - 1][j - 2] + 4.5; b = 3; }
        D[i][j] = v; B[i][j] = b;
      }
    }
    let bj = 0, bv = D[n][0]; for (let j = 1; j <= m; j++) if (D[n][j] > bv + 1e-9) { bv = D[n][j]; bj = j; }
    const ops = []; let i = n, j = bj;
    while (i > 0 || j > 0) {
      const b = B[i][j];
      if (b === 1) { ops.push({ o: S[i - 1][j - 1] >= 3 ? 'm' : 's', h: H[i - 1], e: j - 1, c: S[i - 1][j - 1] > 0 }); i--; j--; }
      else if (b === 2) { ops.push({ o: 'm', h: H[i - 2] + H[i - 1], e: j - 1 }); i -= 2; j--; }
      else if (b === 3) { ops.push({ o: 'm2', h: H[i - 1], e: j - 2 }); i--; j -= 2; }
      else if (b === 4) { ops.push({ o: 'x', h: H[i - 1] }); i--; }
      else { ops.push({ o: 'd', e: j - 1 }); j--; }
    }
    ops.reverse();
    if (freeLead) { while (ops.length && ops[0].o === 'd') ops.shift(); }
    const hits = ops.filter(o => o.o === 'm' || o.o === 'm2').length;
    return { ops, score: bv, end: bj, hits };
  }
  /* tok: normalised heard words of ONE finished phrase. Returns {ev:[…]} with events:
     ok{from,to} miss{idx,n} sub{idx,heard,close} extra{heard} soft(makhraj) back{from,to} jump{idx,to,heard} lost{heard} end */
  Tracker.prototype.align = function (tok) {
    const ev = [], w = this.w, sens = this.sens === 's' ? 's' : (this.sens === 'r' ? 'r' : 'n');
    tok = tok.slice();
    if (this.p === (this.fi || 0) || this.starts[this.p]) { const a = stripLead(tok, AUZ, sens); if (a) tok = tok.slice(a); }
    if (this.starts[this.p] && !this.bmDone[this.p] && tok.length && !eq(tok[0], w[this.p].n, sens)) { const b = stripLead(tok, BISM, sens); if (b) { tok = tok.slice(b); this.bmDone[this.p] = 1; } }
    if (!tok.length) return { ev };
    if (this.p >= this.lim) { ev.push({ t: 'end' }); return { ev }; }
    const p0 = this.p, M = Math.min(this.lim - p0, tok.length * 2 + 8), E = []; for (let k = 0; k < M; k++) E.push(w[p0 + k].n);
    let r = dpAlign(tok, E, sens, false), base = p0;
    const good = x => x.hits >= Math.max(1, Math.ceil(tok.length * .3));
    /* re-reading a little behind (self-correction) */
    if (!good(r) && tok.length >= 2) {
      const b0 = Math.max(this.fi || 0, p0 - 24), E2 = []; for (let k = b0; k < Math.min(this.lim, p0 + tok.length + 4); k++) E2.push(w[k].n);
      const r2 = dpAlign(tok, E2, sens, true);
      if (r2.hits >= 2 && good(r2)) {
        const first = r2.ops.find(o => o.o === 'm' || o.o === 'm2'), at = b0 + first.e;
        if (at < p0) { ev.push({ t: 'back', from: p0, to: at }); r = r2; base = b0; }
      }
    }
    if (!good(r)) {
      /* the Hafiz may have jumped to a different place (mutashabihat): look for 3 heard words in a row elsewhere */
      if (tok.length >= 3) { for (let s = 0; s + 2 < tok.length; s++) { const j = this.jumpTo(tok.slice(s, s + 2)); if (j >= 0 && j + 2 < w.length && sim(tok[s + 2], w[j + 2].n, sens) >= 3) { ev.push({ t: 'jump', idx: p0, to: j, heard: tok.slice(s, s + 3) }); return { ev }; } } }
      ev.push({ t: 'lost', heard: tok }); return { ev };
    }
    let okFrom = -1, okTo = -1, miss = -1, mn = 0, last = -1;
    const flushOk = () => { if (okFrom >= 0) { ev.push({ t: 'ok', from: okFrom, to: okTo }); okFrom = -1; } };
    const flushMiss = () => { if (mn) { ev.push({ t: 'miss', idx: miss, n: mn }); mn = 0; } };
    const okAdd = (a, b) => { flushMiss(); if (okFrom >= 0 && okTo === a) okTo = b; else { flushOk(); okFrom = a; okTo = b; } };
    for (const o of r.ops) {
      if (o.o === 'm' || o.o === 'm2') {
        const k = base + o.e, n = o.o === 'm2' ? 2 : 1; okAdd(k, k + n); last = k + n - 1;
        if (o.o === 'm' && sens !== 's') { const ms = mkSlip(o.h, w[k].n); if (ms) { flushOk(); ev.push({ t: 'soft', idx: k, kind: 'makhraj', heard: [o.h], letters: ms }); } }
      } else if (o.o === 's') { flushOk(); flushMiss(); const k = base + o.e; ev.push({ t: 'sub', idx: k, heard: [o.h], close: o.c }); last = k; }
      else if (o.o === 'd') { flushOk(); const k = base + o.e; if (!mn) miss = k; mn++; last = k; }
      else if (o.o === 'x') { if (last >= 0) { flushOk(); flushMiss(); ev.push({ t: 'extra', heard: [o.h] }); } }
    }
    flushOk(); flushMiss();
    /* trailing words that were only "missed"/"sub" at the very end of the phrase are not counted yet: the next phrase decides */
    while (ev.length && (ev[ev.length - 1].t === 'miss' || ev[ev.length - 1].t === 'extra')) ev.pop();
    let np = this.p; for (const e of ev) { if (e.t === 'ok') np = Math.max(np, e.to); else if (e.t === 'sub') np = Math.max(np, e.idx + 1); else if (e.t === 'miss') np = Math.max(np, e.idx + e.n); else if (e.t === 'back') np = e.to; }
    this.p = Math.min(this.lim, np); this.bad = [];
    if (this.p >= this.lim) ev.push({ t: 'end' });
    return { ev };
  };
  /* interim (phrase still growing): commit only the words that match in order from the current position */
  Tracker.prototype.prefix = function (tok) {
    const w = this.w, sens = this.sens === 's' ? 's' : 'n'; let i = 0, p = this.p;
    while (i < tok.length - 1 && p < this.lim) {
      if (eq(tok[i], w[p].n, sens)) { i++; p++; continue; }
      if (i + 1 < tok.length - 1 && eq(tok[i] + tok[i + 1], w[p].n, sens)) { i += 2; p++; continue; }
      break;
    }
    const from = this.p; this.p = p; return { used: i, from, to: p };
  };
  root.FahmHafiz = { norm, eq, Tracker, BISM, mkSlip, dpAlign };
  if (typeof module !== 'undefined') module.exports = root.FahmHafiz;
})(typeof window !== 'undefined' ? window : globalThis);
