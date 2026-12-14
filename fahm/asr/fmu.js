/* Fahmul Quraan - recitation phoneme checker (Quran Muaalem FastConformer, QML-1.0, obadx).
   Hears every letter, vowel (harakah), madd length and shadda of a phrase. The model (~120 MB) is bundled in the app,
   runs in a Web Worker, fully offline. It may make mistakes - it never replaces a teacher (notice shown in the app). */
import { verify, perWord, TYPE_INFO, isSure } from './fverify.js';

let W = null, wid = 0, loading = null, ok = false, fail = null; const wq = {};
function wcall(msg, tr) { return new Promise((res, rej) => { const id = ++wid; wq[id] = { res, rej }; msg.id = id; W.postMessage(msg, tr || []); }); }
function load() {
  if (ok) return Promise.resolve(true); if (loading) return loading;
  loading = (async () => {
    W = new Worker(new URL('./mu/litert/fmw.js', import.meta.url));
    W.onmessage = e => { const m = e.data, q = wq[m.id]; if (!q) return; delete wq[m.id]; if (m.err) q.rej(new Error(m.err)); else q.res(m); };
    W.onerror = e => { fail = String(e.message || e); };
    await wcall({ t: 'load' }); ok = true; return true;
  })().catch(e => { loading = null; fail = String(e && e.message || e); try { W && W.terminate(); } catch (x) { } W = null; throw e; });
  return loading;
}
let lock = Promise.resolve(), queued = 0, msAvg = 0, secAvg = 1;
/* y: Float32Array 16 kHz mono. Returns {text, ps} (phoneme string + per-letter confidence) */
function run(y) {
  queued++;
  const job = lock.then(async () => {
    await load(); const c = new Float32Array(y);
    const r = await wcall({ t: 'run', y: c.buffer }, [c.buffer]);
    msAvg = msAvg * .6 + r.ms * .4; secAvg = secAvg * .6 + Math.max(.5, r.sec || y.length / 16000) * .4;
    return { text: r.text, ps: r.ps, ms: r.ms };
  });
  lock = job.catch(() => { }); return job.finally(() => { queued--; });
}
/* reference data: phonetic script of every ayah in every legal stop/continue form */
const PH = {};
function sura(s) { return PH[s] || (PH[s] = fetch('q/ph/' + String(s).padStart(3, '0') + '.json').then(r => { if (!r.ok) throw new Error('ph ' + s); return r.json(); }).catch(e => { delete PH[s]; return null; })); }
async function cand(s, a, base) { const d = await sura(s); const e = d && d[a]; return e && e.v && e.v.length ? { s, a, vars: e.v, base } : null; }
window.FahmMU = { load, run, sura, cand, verify, perWord, TYPE_INFO, isSure, ready: () => ok, failed: () => fail, backlog: () => queued, rtf: () => msAvg / 1000 / Math.max(.5, secAvg) };
window.dispatchEvent(new Event('fahm-mu'));
