/* On-phone Quran sound checker for the Qaida.
   A Quran-trained speech model (wav2vec2, phonetic, Apache-2.0) runs inside the app with onnxruntime-web.
   The child's voice never leaves the phone. The model file is downloaded once and kept by the app. */
import * as ort from './ort.wasm.min.mjs';

const BASE = new URL('./', import.meta.url).href;
ort.env.wasm.wasmPaths = BASE;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
const MODEL = { name: 'w2v-quran-phon-q8.onnx', size: 95309080,
  url: 'https://github.com/abmobile313-cyber/Quranic-Science-info/releases/download/models-1/w2v-quran-phon-q8.onnx' };

let VOC = null, sess = null, loading = null;
const nat = () => window.QaidaModel && typeof QaidaModel.modelState === 'function';

/* ---------------- model file ---------------- */
function state() {
  if (sess) return 'ready';
  if (nat()) { try { return QaidaModel.modelState(MODEL.name, MODEL.size) || 'none'; } catch (e) { return 'none'; } }
  return 'none';
}
let progCb = null;
window.__qaidaModel = (name, pct, st) => { if (progCb) progCb(pct, st); };
function download(onp) {
  return new Promise((res, rej) => {
    if (!nat()) return rej(new Error('web'));
    progCb = (p, st) => { onp && onp(p, st); if (st === 'done') { progCb = null; res(); } else if (st === 'error') { progCb = null; rej(new Error('net')); } };
    try { QaidaModel.downloadModel(MODEL.url, MODEL.name, MODEL.size); } catch (e) { progCb = null; rej(e); }
  });
}
let W = null, wid = 0; const wq = {};
function wcall(msg, tr) { return new Promise((res, rej) => { const id = ++wid; wq[id] = { res, rej }; msg.id = id; W.postMessage(msg, tr || []); }); }
async function load() {
  if (sess) return sess;
  if (loading) return loading;
  loading = (async () => {
    /* preferred: the model runs in a worker (qworker.js), so listening and the screen never pause */
    try {
      W = new Worker(new URL('./qworker.js', import.meta.url), { type: 'module' });
      W.onmessage = e => { const m = e.data, q = wq[m.id]; if (!q) return; delete wq[m.id]; m.err ? q.rej(new Error(m.err)) : q.res(m); };
      await wcall({ t: 'load', name: MODEL.name }); sess = 'worker'; return sess;
    } catch (e) { console.warn('qrec worker', e); try { W && W.terminate(); } catch (x) { } W = null; }
    VOC = VOC || Object.fromEntries(Object.entries(await (await fetch(BASE + 'vocab.json')).json()).map(([k, v]) => [v, k]));
    const buf = await (await fetch('/models/' + MODEL.name)).arrayBuffer();
    sess = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return sess;
  })();
  try { return await loading; } catch (e) { loading = null; throw e; }
}

/* ---------------- microphone with a simple voice detector ---------------- */
let stream = null, ac = null, src = null, node = null, stopFlag = false, cap = null;
/* the microphone stays open for the whole lesson (no start-up gap between words, so the first sound of a word is
   never cut off); it is released when the lesson stops */
async function ensureCap() {
  if (!stream) stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  if (!ac || ac.state === 'closed') { ac = new (window.AudioContext || window.webkitAudioContext)(); cap = null; }
  if (ac.state === 'suspended') await ac.resume();
  if (cap) return cap;
  src = ac.createMediaStreamSource(stream); node = ac.createScriptProcessor(2048, 1, 1);
  cap = { ring: [], sr: ac.sampleRate, fn: null };
  node.onaudioprocess = e => { const c = new Float32Array(e.inputBuffer.getChannelData(0)), now = performance.now(); cap.ring.push([c, now]); if (cap.ring.length > 24) cap.ring.shift(); if (cap.fn) cap.fn(c, now); };
  src.connect(node); node.connect(ac.destination);
  return cap;
}
async function record(opt) {
  opt = opt || {};
  const maxMs = opt.max || 5000, waitMs = opt.wait || 4500, tailMs = opt.tail || 650;
  const K = await ensureCap(), sr = K.sr, chunks = [];
  let floor = 0.004, speaking = false, started = 0, lastVoice = 0, t0 = performance.now(), pre = [];
  stopFlag = false;
  const lvOf = c => { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i]; return Math.sqrt(s / c.length); };
  return await new Promise(resolve => {
    const end = (empty) => { K.fn = null; resolve(empty ? null : { data: concat(chunks), sr }); };
    const step = (c, now) => {
      const rms = lvOf(c);
      if (!speaking) floor = floor * .95 + Math.min(rms, .05) * .05;
      const voiced = rms > Math.max(.012, floor * 3);
      if (opt.onLevel) opt.onLevel(Math.min(1, rms * 12));
      if (!speaking) {
        pre.push(c); if (pre.length > 6) pre.shift();
        if (voiced) { speaking = true; started = now; lastVoice = now; chunks.push(...pre); pre = []; opt.onBegin && opt.onBegin(); }
        else if (now - t0 > waitMs || stopFlag) return end(true);
      } else {
        chunks.push(c);
        if (voiced) lastVoice = now;
        if (now - lastVoice > tailMs || now - started > maxMs || stopFlag) return end(false);
      }
    };
    K.fn = step;
  });
}
function concat(l) { let n = 0; l.forEach(a => n += a.length); const o = new Float32Array(n); let k = 0; l.forEach(a => { o.set(a, k); k += a.length; }); return o; }
async function to16k(rec) {
  if (rec.sr === 16000) return rec.data;
  const n = Math.round(rec.data.length * 16000 / rec.sr), oc = new OfflineAudioContext(1, n, 16000);
  const b = oc.createBuffer(1, rec.data.length, rec.sr); b.copyToChannel(rec.data, 0);
  const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
  return (await oc.startRendering()).getChannelData(0);
}

/* ---------------- model run: audio -> phonetic text ---------------- */
async function hear(y) {
  await load();
  if (sess === 'worker') { const c = new Float32Array(y); const m = await wcall({ t: 'run', y: c, name: MODEL.name }, [c.buffer]); return m.text || ''; }
  let m = 0; for (let i = 0; i < y.length; i++) m += y[i]; m /= y.length;
  let v = 0; for (let i = 0; i < y.length; i++) v += (y[i] - m) ** 2; const sd = Math.sqrt(v / y.length) + 1e-7;
  const x = new Float32Array(y.length); for (let i = 0; i < y.length; i++) x[i] = (y[i] - m) / sd;
  const out = await sess.run({ input_values: new ort.Tensor('float32', x, [1, x.length]) });
  const lg = out.logits, [, T, K] = lg.dims, d = lg.data;
  let s = '', prev = -1;
  for (let t = 0; t < T; t++) {
    let bi = 0, bv = -1e9; for (let k = 0; k < K; k++) { const z = d[t * K + k]; if (z > bv) { bv = z; bi = k; } }
    if (bi !== prev) { const ch = VOC[bi]; if (ch && ch !== '[PAD]' && ch !== '[UNK]') s += ch; }
    prev = bi;
  }
  return s.replace(/\|/g, ' ').trim();
}

/* ---------------- Arabic text -> the model's sound letters ---------------- */
const C = { 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'ḥ', 'خ': 'kh', 'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 'ṣ', 'ض': 'ḍ', 'ط': 'ṭ', 'ظ': 'ẓ', 'ع': 'ʿ', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ک': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ہ': 'h', 'ھ': 'h', 'ة': 'h', 'ۃ': 't', 'و': 'w', 'ي': 'y', 'ی': 'y', 'ى': 'y', 'ے': 'y', 'ء': "'", 'أ': "'", 'إ': "'", 'ؤ': "'", 'ئ': "'" };
const NAMES = { 'ا': 'alif', 'ب': 'bā', 'ت': 'tā', 'ث': 'thā', 'ج': 'jīm', 'ح': 'ḥā', 'خ': 'khā', 'د': 'dāl', 'ذ': 'dhāl', 'ر': 'rā', 'ز': 'zāy', 'س': 'sīn', 'ش': 'shīn', 'ص': 'ṣād', 'ض': 'ḍād', 'ط': 'ṭā', 'ظ': 'ẓā', 'ع': 'ʿayn', 'غ': 'ghayn', 'ف': 'fā', 'ق': 'qāf', 'ك': 'kāf', 'ک': 'kāf', 'ل': 'lām', 'م': 'mīm', 'ن': 'nūn', 'و': 'wāw', 'ه': 'hā', 'ہ': 'hā', 'ھ': 'hā', 'ء': 'hamza', 'ي': 'yā', 'ی': 'yā', 'ے': 'yā' };
const F = 'َ', K = 'ِ', D = 'ُ', SH = 'ّ', SK = 'ْ';
const isMark = ch => (ch >= 'ً' && ch <= 'ٟ') || 'ٰۭۡۢ'.includes(ch);
function tl(s) {
  s = s.replace(/[ٰ]/g, F + 'ا').replace(/آ/g, "'ā").replace(/ٗ/g, D + 'و').replace(/ٖ/g, K + 'ي');
  const ch = [...s], n = ch.length, out = []; let i = 0;
  while (i < n) {
    const c = ch[i];
    if (c === ' ') { out.push(' '); i++; continue; }
    if (C[c] !== undefined || c === 'ا' || c === 'ٱ') {
      let j = i + 1, marks = '';
      while (j < n && isMark(ch[j])) marks += ch[j++];
      const last = out[out.length - 1];
      if (c === 'ا' || c === 'ٱ') {
        if (!marks) { if (last === 'a') out[out.length - 1] = 'ā'; i = j; continue; }
      } else if ('ويیى'.includes(c) && (marks === '' || marks === SK) && ((c === 'و' && last === 'u') || ('يیى'.includes(c) && last === 'i'))) {
        out[out.length - 1] = c === 'و' ? 'ū' : 'ī'; i = j; continue;
      } else if ('ىی'.includes(c) && !marks && last === 'ā') { i = j; continue; }
      else if ('ىی'.includes(c) && !marks && last === 'a') { out[out.length - 1] = 'ā'; i = j; continue; }
      const cons = (c === 'ا' || c === 'ٱ') ? "'" : C[c];
      if (marks.includes(SH)) out.push(cons);
      out.push(cons);
      if (marks.includes(F)) out.push('a'); else if (marks.includes(K)) out.push('i'); else if (marks.includes(D)) out.push('u');
      else if (marks.includes('ً')) out.push('an'); else if (marks.includes('ٍ')) out.push('in'); else if (marks.includes('ٌ')) out.push('un');
      i = j; continue;
    }
    i++;
  }
  return out.join('');
}
/* a lone letter, or the opening letters of a surah (الٓمّٓ), is read by its name */
function expected(ar) {
  const bare = ar.replace(/[ً-ٰٟۭٓۡۢ\s]/g, '');
  const hasVowel = /[ً-ِْ]/.test(ar);
  /* letters without harakat (takhti 1-2, opening letters of surahs) are read by their names: "laam alif", "alif laam meem" */
  if (/ٓ/.test(ar) || (!hasVowel && bare.length <= 8)) return [...bare].map(c => NAMES[c] || '').join('');
  return tl(ar);
}
const U = ['th', 'kh', 'sh', 'dh', 'gh'];
function units(p) { p = p.replace(/[-'|\s]/g, ''); const o = []; for (let i = 0; i < p.length;) { const two = p.slice(i, i + 2); if (U.includes(two)) { o.push(two); i += 2; } else o.push(p[i++]); } return o; }
const VW = new Set('aiuāīū'), LONG = { 'ā': 'a', 'ī': 'i', 'ū': 'u' };
/* sounds a child (or the model) easily mixes up count as small slips, not mistakes */
const GRP = [['s', 'ṣ', 'th'], ['z', 'dh', 'ẓ', 'ḍ', 'd'], ['t', 'ṭ'], ['k', 'q'], ['h', 'ḥ', 'kh', 'f', 'ʿ', 'gh'], ['j', 'd', 'z']].map(g => new Set(g));
function sub(a, b) {
  if (a === b) return 0;
  if (VW.has(a) && VW.has(b)) return (LONG[a] || a) === (LONG[b] || b) ? .25 : .5;
  if (VW.has(a) || VW.has(b)) return 1;
  for (const g of GRP) if (g.has(a) && g.has(b)) return .45;
  return 1;
}
const ins = a => VW.has(a) || a === 'ʿ' || a === 'h' ? .4 : .8;
function dist(x, y) {
  const n = x.length, m = y.length; let p = new Array(m + 1); p[0] = 0;
  for (let j = 1; j <= m; j++) p[j] = p[j - 1] + ins(y[j - 1]);
  for (let i = 1; i <= n; i++) { const c = [p[0] + ins(x[i - 1])]; for (let j = 1; j <= m; j++) c[j] = Math.min(p[j] + ins(x[i - 1]), c[j - 1] + ins(y[j - 1]), p[j - 1] + sub(x[i - 1], y[j - 1])); p = c; }
  return p[m];
}
function score(ar, heard) {
  const e = units(expected(ar)), h = units(heard || '');
  if (!e.length) return h.length ? 1 : 0;
  if (!h.length) return 0;
  return Math.max(0, 1 - dist(e, h) / e.length);
}

/* a quick child may read two or three boxes in one breath: score the best-matching START of what was heard and return the rest */
function head(ar, heard) {
  const e = units(expected(ar)), h = units(heard || ''); if (!e.length || !h.length) return { s: 0, rest: '' };
  let best = 1e9, bl = 0; for (let L = 1; L <= Math.min(h.length, e.length + 3); L++) { const d = dist(e, h.slice(0, L)); if (d < best - 1e-9) { best = d; bl = L; } }
  return { s: Math.max(0, 1 - best / e.length), rest: h.slice(bl).join('') };
}
/* ---------------- what the app calls ---------------- */
async function listen(ar, opt) {
  opt = opt || {};
  const rec = await record({ max: opt.max || (ar.length > 14 ? 9000 : 5000), onBegin: opt.onBegin, onLevel: opt.onLevel });
  if (!rec) return { ok: false, score: 0, heard: '', empty: true, list: [] };
  const y = await to16k(rec);
  if (y.length < 16000 * .18) return { ok: false, score: 0, heard: '', empty: true, list: [] };
  const heard = await hear(y);
  if (!heard) return { ok: false, score: 0, heard: '', empty: true, list: [] };
  const s = Math.max(score(ar, heard), head(ar, heard).s), need = opt.need || .5;
  return { ok: s >= need, score: s, heard, empty: false, list: [heard], engine: 'qari-ai' };
}
function stop() { stopFlag = true; }
function release() { try { node && (node.onaudioprocess = null); node && node.disconnect(); src && src.disconnect(); } catch (e) { } node = src = null; cap = null; try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; }
window.QaidaASR = { state, download, load, listen, stop, release, score, head, expected, tl, hear, size: MODEL.size };
window.dispatchEvent(new Event('qaida-asr'));
