/* Fahmul Quraan — on-phone Quran listener ("AI Ustad").
   Tarteel AI's open Quran model (whisper-base-ar-quran, Apache-2.0) runs inside the app with transformers.js.
   No internet while reciting, the voice never leaves the phone. The model (~107 MB) is downloaded once. */
import { pipeline, env } from './transformers.min.js';

const BASE = new URL('./', import.meta.url).href;
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = '/models/';
env.backends.onnx.wasm.wasmPaths = BASE;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;

const REL = 'https://github.com/abmobile313-cyber/Quranic-Science-info/releases/download/models-1/';
const FILES = [
  ['wbase/config.json', 'wb-config.json'], ['wbase/generation_config.json', 'wb-generation_config.json'],
  ['wbase/preprocessor_config.json', 'wb-preprocessor_config.json'], ['wbase/tokenizer.json', 'wb-tokenizer.json'],
  ['wbase/tokenizer_config.json', 'wb-tokenizer_config.json'], ['wbase/added_tokens.json', 'wb-added_tokens.json'],
  ['wbase/special_tokens_map.json', 'wb-special_tokens_map.json'], ['wbase/normalizer.json', 'wb-normalizer.json'],
  ['wbase/vocab.json', 'wb-vocab.json'], ['wbase/merges.txt', 'wb-merges.txt'],
  ['wbase/onnx/encoder_model_quantized.onnx', 'wb-encoder_model_quantized.onnx', 23203859],
  ['wbase/onnx/decoder_model_merged_quantized.onnx', 'wb-decoder_model_merged_quantized.onnx', 80248990]
];
const TOTAL = 107500000;
const nat = () => window.FahmModel && typeof FahmModel.modelState === 'function';

let asr = null, loading = null;
function state() {
  if (asr) return 'ready';
  if (!nat()) return 'none';
  try { return FILES.every(f => FahmModel.modelState(f[0], f[2] || 0) === 'ready') ? 'ready' : (FahmModel.modelState(FILES[11][0], 0) === 'downloading' ? 'downloading' : 'none'); } catch (e) { return 'none'; }
}
let pcb = null;
window.__fahmModel = (name, pct, st) => { pcb && pcb(name, pct, st); };
function one(f) {
  return new Promise((res, rej) => {
    if (FahmModel.modelState(f[0], f[2] || 0) === 'ready') return res();
    pcb = (name, pct, st) => { if (name !== f[0]) return; if (st === 'done') { pcb = null; res(); } else if (st === 'error') { pcb = null; rej(new Error('net')); } else f.onp && f.onp(pct); };
    FahmModel.downloadModel(REL + f[1], f[0], f[2] || 0);
  });
}
async function download(onp) {
  if (!nat()) throw new Error('web');
  let base = 0;
  for (const f of FILES) {
    const sz = f[2] || 300000;
    f.onp = p => onp && onp(Math.min(99, (base + sz * p / 100) * 100 / TOTAL));
    await one(f); base += sz; onp && onp(Math.min(99, base * 100 / TOTAL));
  }
  onp && onp(100);
}
async function load() {
  if (asr) return asr; if (loading) return loading;
  loading = pipeline('automatic-speech-recognition', 'wbase', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm' })
    .then(p => (asr = p)).catch(e => { loading = null; throw e; });
  return loading;
}

/* ---------- continuous listening ----------
   The recitation is collected into "utterances" (until a real pause of ~0.9 s or 12 s of audio).
   While an utterance grows it is re-read whenever the model is free (interim text, can still change);
   at the pause it is read one last time (final text). */
let stream = null, ac = null, srcN = null, node = null, on = false, cb = null, lvl = null;
let U = null, uid = 0, busy = false, feed = null;
async function start(onText, opt) {
  opt = opt || {}; cb = onText; lvl = opt.onLevel || null; on = true; uid = 0; U = null;
  await load();
  if (opt.sim) { ac = { sampleRate: opt.sim, state: 'running' }; }
  else if (!stream) stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
  if (!opt.sim && (!ac || ac.state === 'closed' || !ac.createMediaStreamSource)) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') await ac.resume();
  const sr = ac.sampleRate, pauseMs = opt.pause || 900, maxMs = opt.max || 12000;
  let floor = .004, pre = [];
  feed = (c, now) => {
    if (!on) return;
    let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i];
    const rms = Math.sqrt(s / c.length); lvl && lvl(Math.min(1, rms * 12));
    if (!U) floor = floor * .97 + Math.min(rms, .05) * .03;
    const voiced = rms > Math.max(.01, floor * 2.6);
    if (!U) { pre.push(c); if (pre.length > 5) pre.shift(); if (voiced) { U = { i: uid++, buf: pre.slice(), t0: now, last: now, sr, read: 0, fin: false }; pre = []; } return; }
    U.buf.push(c); if (voiced) U.last = now;
    if (now - U.last > pauseMs || now - U.t0 > maxMs) { const u = U; U = null; u.fin = true; finals.push(u); }
    pump();
  };
  if (opt.sim) return;
  srcN = ac.createMediaStreamSource(stream); node = ac.createScriptProcessor(2048, 1, 1);
  node.onaudioprocess = e => feed(new Float32Array(e.inputBuffer.getChannelData(0)), performance.now());
  srcN.connect(node); node.connect(ac.destination);
}
const finals = [];
async function readU(u) {
  const y = await to16k(concat(u.buf), u.sr);
  if (y.length < 16000 * .7) return '';
  if (window.__fasrTap) window.__fasrTap(y);
  const r = await asr(y, { language: 'arabic', task: 'transcribe' });
  return (r && r.text || '').trim();
}
async function pump() {
  if (busy || !on) return; busy = true;
  try {
    while (on) {
      if (finals.length) { const u = finals.shift(); const t = await readU(u); if (t && on && cb) cb(u.i, t, true); continue; }
      /* interim: only when at least ~1.2 s of new audio arrived since the last read */
      if (U && U.buf.length * 2048 / U.sr - U.read > 1.2) { const u = U; const n = u.buf.length; u.read = n * 2048 / u.sr; const t = await readU({ buf: u.buf.slice(0, n), sr: u.sr }); if (t && on && cb && !u.fin) cb(u.i, t, false); continue; }
      break;
    }
  } catch (e) { console.warn('fasr', e); }
  busy = false;
}
function concat(l) { let n = 0; l.forEach(a => n += a.length); const o = new Float32Array(n); let k = 0; l.forEach(a => { o.set(a, k); k += a.length; }); return o; }
async function to16k(y, sr) {
  if (sr === 16000) return y; const n = Math.round(y.length * 16000 / sr), oc = new OfflineAudioContext(1, n, 16000);
  const b = oc.createBuffer(1, y.length, sr); b.copyToChannel(y, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
  return (await oc.startRendering()).getChannelData(0);
}
function stop() { on = false; finals.length = 0; U = null; try { node && (node.onaudioprocess = null); node && node.disconnect(); srcN && srcN.disconnect(); } catch (e) { } node = srcN = null; }
function release() { stop(); try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; }
/* one-shot: recognise a short recording (used by the self-test) */
async function once(y, sr) { await load(); const r = await asr(await to16k(y, sr || 16000), { language: 'arabic', task: 'transcribe' }); return (r && r.text || '').trim(); }

/* harakat check: same letters, different vowel marks -> a gentle note (never an alarm; the model can mishear vowels too) */
const HAR = /[ً-ْ]/;
function vowels(w) {
  const o = []; let base = '';
  for (const ch of String(w).replace(/[ٰـۡ۟-ۭ]/g, '')) {
    if (/[ء-ي]/.test(ch)) { if (base) o.push(base); base = ch; } else if (HAR.test(ch) && base) base += ch;
  }
  if (base) o.push(base);
  return o.map(g => g[0] + [...g.slice(1)].filter(c => 'ًٌٍَُِْ'.includes(c)).sort().join(''));
}
function harakatDiff(heard, expected) {
  const a = vowels(heard), b = vowels(expected); if (!a.length || a.length !== b.length) return null;
  const d = []; for (let i = 0; i < a.length; i++) { if (a[i][0] !== b[i][0]) return null; const va = a[i].slice(1), vb = b[i].slice(1); if (va && vb && va !== vb && !vb.includes('ْ')) d.push(i); }
  return d.length ? d : null;
}

async function simulate(y, sr, onText, opt) {
  await start(onText, Object.assign({}, opt || {}, { sim: sr })); const n = 2048; let t = performance.now();
  for (let i = 0; i + n <= y.length; i += n) { feed(y.slice(i, i + n), t); t += n / sr * 1000; await new Promise(r => setTimeout(r, n / sr * 1000)); }
}
window.FahmASR = { simulate, state, download, load, start, stop, release, once, harakatDiff, size: TOTAL };
window.dispatchEvent(new Event('fahm-asr'));
