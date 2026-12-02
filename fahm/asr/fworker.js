/* Fahmul Quraan — AI Ustad worker: the Quran model runs here, off the main thread,
   so the microphone never drops audio and the page never freezes while a phrase is being read. */
import { pipeline, env } from './transformers.min.js';
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = '/models/';
env.backends.onnx.wasm.wasmPaths = new URL('./', import.meta.url).href;
env.backends.onnx.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;
let asr = null, loading = null;
function load() {
  if (asr) return Promise.resolve(asr); if (loading) return loading;
  loading = pipeline('automatic-speech-recognition', 'wbase', { dtype: { encoder_model: 'q8', decoder_model_merged: 'q8' }, device: 'wasm' })
    .then(p => (asr = p)).catch(e => { loading = null; throw e; });
  return loading;
}
self.onmessage = async e => {
  const m = e.data;
  try {
    await load();
    if (m.t === 'load') { self.postMessage({ id: m.id, ok: 1 }); return; }
    const r = await asr(m.y, { language: 'arabic', task: 'transcribe', max_new_tokens: m.mx || 224 });
    self.postMessage({ id: m.id, text: (r && r.text) || '' });
  } catch (err) { self.postMessage({ id: m.id, err: String((err && err.message) || err) }); }
};
