/* Noorani Qaida — AI Ustad worker: the Quran sound model runs here, off the main thread,
   so the microphone keeps listening and the page never freezes while a word is being checked. */
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.wasmPaths = new URL('./', import.meta.url).href;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
let sess = null, VOC = null, loading = null;
function load(name) {
  if (sess) return Promise.resolve(sess); if (loading) return loading;
  loading = (async () => {
    VOC = Object.fromEntries(Object.entries(await (await fetch(new URL('./vocab.json', import.meta.url))).json()).map(([k, v]) => [v, k]));
    const buf = await (await fetch('/models/' + name)).arrayBuffer();
    sess = await ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    return sess;
  })().catch(e => { loading = null; throw e; });
  return loading;
}
async function hear(y) {
  let m = 0; for (let i = 0; i < y.length; i++) m += y[i]; m /= y.length;
  let v = 0; for (let i = 0; i < y.length; i++) v += (y[i] - m) ** 2; const sd = Math.sqrt(v / y.length) + 1e-7;
  const x = new Float32Array(y.length); for (let i = 0; i < y.length; i++) x[i] = (y[i] - m) / sd;
  const out = await sess.run({ input_values: new ort.Tensor('float32', x, [1, x.length]) });
  const lg = out.logits, [, T, K] = lg.dims, d = lg.data; let s = '', prev = -1;
  for (let t = 0; t < T; t++) { let bi = 0, bv = -1e9; for (let k = 0; k < K; k++) { const z = d[t * K + k]; if (z > bv) { bv = z; bi = k; } } if (bi !== prev) { const ch = VOC[bi]; if (ch && ch !== '[PAD]' && ch !== '[UNK]') s += ch; } prev = bi; }
  return s.replace(/\|/g, ' ').trim();
}
self.onmessage = async e => {
  const q = e.data;
  try { await load(q.name); if (q.t === 'load') return self.postMessage({ id: q.id, ok: 1 }); self.postMessage({ id: q.id, text: await hear(q.y) }); }
  catch (err) { self.postMessage({ id: q.id, err: String((err && err.message) || err) }); }
};
