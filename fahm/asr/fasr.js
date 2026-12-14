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

let asr = null, loading = null, W = null, wid = 0; const wq = {};
/* the model runs in a Web Worker (fworker.js); main-thread fallback if workers are unavailable */
function wcall(msg, tr) { return new Promise((res, rej) => { const id = ++wid; wq[id] = { res, rej }; msg.id = id; W.postMessage(msg, tr || []); }); }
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
  loading = (async () => {
    try {
      W = new Worker(new URL('./fworker.js', import.meta.url), { type: 'module' });
      W.onmessage = e => { const m = e.data, q = wq[m.id]; if (!q) return; delete wq[m.id]; if (m.err) q.rej(new Error(m.err)); else q.res(m); };
      await wcall({ t: 'load' });
      asr = async (y, o) => { const c = new Float32Array(y); const m = await wcall({ t: 'run', y: c, mx: o && o.max_new_tokens }, [c.buffer]); return { text: m.text }; };
    } catch (e) {
      console.warn('fasr worker', e); try { W && W.terminate(); } catch (x) { } W = null;
      const p = await pipeline('automatic-speech-recognition', 'wbase', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm' });
      asr = (y, o) => p(y, o);
    }
    return asr;
  })().catch(e => { loading = null; throw e; });
  return loading;
}

/* ---------- continuous listening (Build 39) ----------
   The recitation is cut into PHRASES of 3–7 s. A phrase ends at a real pause, or - for a fast Hafiz who hardly
   pauses - at the quietest moment between two words (never in the middle of a word). Each phrase is read once.
   If the phone falls behind, waiting phrases are joined and read together (one model pass for more audio), so a
   fast Hafiz is never left behind and nothing is lost. Interim (growing) reads only happen on a fast phone. */
let stream = null, ac = null, srcN = null, node = null, on = false, cb = null, lvl = null;
let U = null, uid = 0, busy = false, feed = null, lastVoice = 0, rtf = 0.6, readMs = 0, gen = 0, lock = Promise.resolve();
const finals = [];
async function start(onText, opt) {
  opt = opt || {}; cb = onText; lvl = opt.onLevel || null; on = true; uid = 0; U = null; finals.length = 0; gen++; busy = false;
  await load(); lastVoice = performance.now();   /* grace: the model just got ready, the Hafiz has not been heard yet */
  if (opt.sim) { ac = { sampleRate: opt.sim, state: 'running' }; }
  else if (!stream) stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } });
  if (!opt.sim && (!ac || ac.state === 'closed' || !ac.createMediaStreamSource)) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') await ac.resume();
  const sr = ac.sampleRate, pauseMs = opt.pause || 650, minS = opt.min || 3, maxS = opt.max || 7;
  let floor = .004, pre = [];
  feed = (c, now) => {
    if (!on) return;
    let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i];
    const rms = Math.sqrt(s / c.length); lvl && lvl(Math.min(1, rms * 12));
    if (!U) floor = floor * .97 + Math.min(rms, .05) * .03;
    const voiced = rms > Math.max(.01, floor * 2.6); if (voiced) lastVoice = now;
    if (!U) { pre.push([c, rms]); if (pre.length > 5) pre.shift(); if (voiced) { U = { i: uid++, buf: pre.map(x => x[0]), e: pre.map(x => x[1]), t0: now, last: now, sr, read: 0 }; pre = []; } return; }
    U.buf.push(c); U.e.push(rms); if (voiced) U.last = now;
    const dur = n => n * c.length / sr;
    if (now - U.last > pauseMs) { if (dur(U.buf.length) > .7) { U.paused = true; finals.push(U); } U = null; }
    else if (dur(U.buf.length) >= (rtf > .8 ? maxS + 5 : maxS)) {   /* slow phone: longer phrases = fewer model passes */
      /* cut at the quietest block between minS and the end (a gap between two words) */
      const a = Math.floor(minS * sr / c.length); let k = U.buf.length - 2, best = 1e9;
      for (let j = a; j < U.buf.length - 1; j++) { const v = (U.e[j - 1] + U.e[j] * 2 + U.e[j + 1]) / 4; if (v <= best) { best = v; k = j; } }
      const head = { i: U.i, buf: U.buf.slice(0, k + 1), sr };
      U = { i: uid++, buf: U.buf.slice(k + 1), e: U.e.slice(k + 1), t0: now, last: now, sr, read: 0 };
      finals.push(head);
    }
    pump();
  };
  if (opt.sim) return;
  srcN = ac.createMediaStreamSource(stream); node = ac.createScriptProcessor(2048, 1, 1);
  node.onaudioprocess = e => feed(new Float32Array(e.inputBuffer.getChannelData(0)), performance.now());
  srcN.connect(node); node.connect(ac.destination);
}
async function readU(u) {
  const y = await to16k(concat(u.buf), u.sr), sec = y.length / 16000;
  if (sec < .6) return '';
  u.y = y;   /* kept for the phoneme checker (FahmMU) */
  if (window.__fasrTap) window.__fasrTap(y);
  const t = performance.now();
  const job = lock.then(() => asr(y, { language: 'arabic', task: 'transcribe', max_new_tokens: Math.min(440, Math.round(sec * 22) + 12) })); lock = job.catch(() => { }); const r = await job;
  const ms = performance.now() - t; readMs = ms; rtf = rtf * .6 + (ms / 1000 / Math.max(1, sec)) * .4;
  return clean((r && r.text || '').trim());
}
/* whisper sometimes loops on a word ("... الله الله الله"): keep at most 2 repeats */
function clean(t) { const w = t.split(/\s+/), o = []; for (const x of w) { const n = o.length; if (n >= 2 && o[n - 1] === x && o[n - 2] === x) continue; o.push(x); } return o.join(' '); }
async function pump() {
  if (busy || !on) return; busy = true; const g = gen;
  try {
    while (on && g === gen) {
      if (finals.length) {
        /* behind? join the waiting phrases (up to ~24 s) into one read */
        let u = finals.shift(); const ids = [u.i];
        while (finals.length && (u.buf.length + finals[0].buf.length) * 2048 / u.sr <= 24) { const v = finals.shift(); u = { i: u.i, buf: u.buf.concat(v.buf), sr: u.sr, paused: v.paused }; ids.push(v.i); }
        const t = await readU(u); if (t && on && g === gen && cb) cb(u.i, t, true, u.y, !!u.paused); continue;
      }
      /* interim: only on a fast phone, when nothing waits, and the phrase grew by >=1.5 s */
      if (U && rtf < .45 && U.buf.length * 2048 / U.sr >= 2 && U.buf.length * 2048 / U.sr - U.read > 1.5) { const u = U; const n = u.buf.length; u.read = n * 2048 / u.sr; const t = await readU({ buf: u.buf.slice(0, n), sr: u.sr }); if (t && on && g === gen && cb && U === u) cb(u.i, t, false); continue; }
      break;
    }
  } catch (e) { console.warn('fasr', e); }
  if (g === gen) busy = false;
}
/* is the Hafiz reciting right now / is the model still working? (the app must never "help" while he recites) */
function activity() { return { voiceAgo: performance.now() - lastVoice, pending: finals.length + (busy ? 1 : 0) + (on && !asr ? 1 : 0), live: !!U, rtf, readMs }; }
function micStream() { return stream; }
function concat(l) { let n = 0; l.forEach(a => n += a.length); const o = new Float32Array(n); let k = 0; l.forEach(a => { o.set(a, k); k += a.length; }); return o; }
async function to16k(y, sr) {
  if (sr === 16000) return y; const n = Math.round(y.length * 16000 / sr), oc = new OfflineAudioContext(1, n, 16000);
  const b = oc.createBuffer(1, y.length, sr); b.copyToChannel(y, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start();
  return (await oc.startRendering()).getChannelData(0);
}
function stop() { on = false; finals.length = 0; U = null; gen++; busy = false; try { node && (node.onaudioprocess = null); node && node.disconnect(); srcN && srcN.disconnect(); } catch (e) { } node = srcN = null; }
function release() { stop(); try { stream && stream.getTracks().forEach(t => t.stop()); } catch (e) { } stream = null; }
/* one-shot: recognise a short recording (used by the self-test) */
async function once(y, sr) { await load(); const x = await to16k(y, sr || 16000); const job = lock.then(() => asr(x, { language: 'arabic', task: 'transcribe', max_new_tokens: Math.min(440, Math.round(x.length / 16000 * 22) + 12) })); lock = job.catch(() => { }); const r = await job; return clean((r && r.text || '').trim()); }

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
  await start(onText, Object.assign({}, opt || {}, { sim: sr })); const n = 2048, g = gen; let t = performance.now();
  for (let i = 0; i + n <= y.length && g === gen; i += n) { feed(y.slice(i, i + n), t); t += n / sr * 1000; await new Promise(r => setTimeout(r, n / sr * 1000)); }
}
window.FahmASR = { simulate, state, download, load, start, stop, release, once, harakatDiff, activity, micStream, size: TOTAL };
window.dispatchEvent(new Event('fahm-asr'));
