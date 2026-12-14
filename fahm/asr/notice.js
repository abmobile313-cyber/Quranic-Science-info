/* AI advisory notice required by the Quran Muaalem License 1.0 (section 2.1) for the letter-by-letter recitation checker.
   Shown before first use, and always reachable (Settings, Hafiz settings). Arabic is always shown; the app language next to it;
   every official translation is listed under "all languages". The Arabic text controls. */
(function () {
  const AR = 'هذا المعلّم القرآني نموذج ذكاء اصطناعي قد يخطئ؛ فهو للإعانة فقط ولا يُعتمد عليه، وليس بديلاً عن معلّمٍ مُتقِنٍ مُجاز؛ لأنّ القرآن لا يُؤخذ إلا بالمشافهة.';
  const EN = 'This Quranic Teacher is an artificial-intelligence model that may make mistakes. It is intended for assistance only and must not be relied upon. It is not a replacement for a proficient, authorized teacher, because the Quran is only received through oral transmission (mushafahah).';
  const UR = 'یہ قرآنی معلّم ایک مصنوعی ذہانت (AI) کا ماڈل ہے جو غلطیاں کر سکتا ہے۔ یہ صرف مدد کے لیے ہے اور اس پر بھروسا نہیں کیا جانا چاہیے۔ یہ کسی ماہر اور مجاز معلّم کا متبادل نہیں ہے، کیونکہ قرآن صرف مشافہہ (زبانی روایت) سے حاصل کیا جاتا ہے۔';
  const KEY = 'fahm.qmlOk1';
  const ui = () => { try { return JSON.parse(localStorage.getItem('fahm.v1') || '{}').ui || 'ur'; } catch (e) { return 'ur'; } };
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let all = null;
  function css() {
    if (document.getElementById('aino-css')) return; const s = document.createElement('style'); s.id = 'aino-css';
    s.textContent = '#aino{position:fixed;inset:0;z-index:2147483000;background:rgba(10,4,7,.88);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;font-family:system-ui,sans-serif}' +
      '#aino .ai-c{max-width:520px;width:100%;max-height:92vh;display:flex;flex-direction:column;background:#1c0b12;color:#f3e6d3;border:1px solid #b8892f;border-radius:18px;padding:16px 16px 14px;box-shadow:0 12px 50px #000}#aino .ai-b{overflow:auto;flex:1 1 auto;min-height:0;padding-right:2px}' +
      '#aino h3{margin:0 0 10px;font-size:18px;color:#e2b64d}#aino p{margin:8px 0;font-size:15px;line-height:1.6}' +
      '#aino .ar{font-family:"Amiri","Noto Naskh Arabic",serif;font-size:19px;line-height:1.9;direction:rtl;text-align:right;color:#fff}' +
      '#aino .ur{direction:rtl;text-align:right;font-size:16px;line-height:1.9}' +
      '#aino details{margin-top:8px;font-size:14px}#aino summary{cursor:pointer;color:#e2b64d;padding:6px 0}#aino details p{font-size:14px;line-height:1.55;opacity:.92}' +
      '#aino .cr{font-size:12.5px;opacity:.75;line-height:1.5;margin-top:10px}#aino .cr a{color:#e2b64d}' +
      '#aino button.ok{display:block;width:100%;margin-top:10px;flex:0 0 auto;padding:13px;border:0;border-radius:12px;background:#b8892f;color:#1c0b12;font-size:17px;font-weight:700}';
    document.head.appendChild(s);
  }
  async function loadAll() {
    if (all) return all;
    try { const r = await fetch('asr/qml/notice.json'); all = await r.json(); } catch (e) { all = [['English', EN], ['العربية', AR], ['اردو', UR]]; }
    return all;
  }
  async function show(cb) {
    css(); const u = ui(); const old = document.getElementById('aino'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'aino';
    const title = u === 'en' ? 'Notice about the AI recitation teacher' : u === 'ur' ? 'اے آئی استاد کے بارے میں اہم اطلاع' : 'AI Ustad ke baare mein zaroori ittela';
    const btn = u === 'en' ? 'I understand' : u === 'ur' ? 'میں سمجھ گیا' : 'Main samajh gaya';
    const local = u === 'en' ? `<p>${esc(EN)}</p>` : u === 'ur' ? `<p class="ur">${esc(UR)}</p>` : `<p class="ur">${esc(UR)}</p><p>${esc(EN)}</p>`;
    d.innerHTML = `<div class="ai-c" role="dialog" aria-modal="true"><h3>🎓 ${esc(title)}</h3><div class="ai-b"><p class="ar">${esc(AR)}</p>${local}<details><summary>🌐 All languages · تمام زبانیں</summary><div id="aino-all">…</div></details>` +
      `<div class="cr">Letter-by-letter checking uses the open model “Quran Muaalem” (obadx), under the Quran Muaalem License 1.0 — <a href="asr/qml/LICENSE.txt" target="_blank" rel="noopener">License</a> · <a href="asr/qml/NOTICE.txt" target="_blank" rel="noopener">NOTICE</a>. ` +
      `In case of any discrepancy, the Arabic text controls. · ملاحظة: في حال وجود أي اختلاف، يُعتمد النص العربي.</div></div><button class="ok" id="aino-ok">${esc(btn)}</button></div>`;
    document.body.appendChild(d);
    d.querySelector('#aino-ok').onclick = () => { try { localStorage.setItem(KEY, '1'); } catch (e) { } d.remove(); cb && cb(); };
    d.querySelector('details').addEventListener('toggle', async e => {
      if (!e.target.open) return; const a = await loadAll(); const box = d.querySelector('#aino-all');
      box.innerHTML = a.map(([n, t]) => `<p><b>${esc(n)}</b><br><span ${/[؀-ۿ]/.test(t) ? 'dir="rtl" style="display:block;text-align:right"' : ''}>${esc(t)}</span></p>`).join('');
    });
  }
  window.FahmNotice = { show, need: () => !seen(), AR, EN, UR };
  /* before first use: shown once at the first start after this update (then always reachable from Settings and the Hafiz settings) */
  window.addEventListener('load', () => { setTimeout(() => { if (!seen() && !document.getElementById('aino')) show(); }, 2200); });
})();
