/* Recitation phoneme checker worker (Muaalem FastConformer, QML-1.0) - classic worker: the LiteRT WASM glue needs importScripts().
   Runs off the main thread so the screen never freezes. */
let M = null, ready = false;
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.t === 'load') {
      if (!M) M = await import('../mu-core.js');
      if (!ready) { await M.initModel(() => { }, () => { }); ready = true; }
      self.postMessage({ id: m.id, ok: 1 });
    } else if (m.t === 'run') {
      const t0 = Date.now();
      const r = await M.transcribeFile(new Float32Array(m.y), () => { });
      const d = r.dec || { text: r.phonemesText, ps: null };
      self.postMessage({ id: m.id, text: d.text, ps: d.ps, ms: Date.now() - t0, sec: r.seconds });
    }
  } catch (err) {
    self.postMessage({ id: m.id, err: String(err && err.message || err) });
  }
};
