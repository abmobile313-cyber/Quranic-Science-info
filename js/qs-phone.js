/* ===== Verified WhatsApp number gate (19 Dec 2026). Nobody can use the site after login until the number is confirmed:
   the person types the number, taps one button, and sends "VERIFY CODE" from THAT number to our WhatsApp bot (free, no SMS/OTP fee).
   The server checks that the sender number equals the typed number, then marks the account phoneVerified. ===== */
(() => {
"use strict";
const W = "https://quranic-science-automation.quranicscience01.workers.dev";
const digits = v => String(v || "").replace(/\D/g, "");
const okNum = v => { const d = digits(v); return d.length >= 10 && d.length <= 15; };
const l10 = v => digits(v).slice(-10);
const fmt = v => { let d = String(v || "").replace(/[^\d+]/g, ""); if (!d.startsWith("+")) { d = d.replace(/^0+/, ""); if (d.length === 10) d = "91" + d; d = "+" + d; } return d; };
const verified = u => !!(u && u.phoneVerified === true && u.pvNum && okNum(u.phone) && u.pvNum === l10(u.phone));
const tok = async () => { try { return await AUTH.fb.auth.currentUser.getIdToken(); } catch (e) { return ""; } };
const api = async (path, body) => { const t = await tok(); const r = await fetch(W + path, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined }); let j = {}; try { j = await r.json(); } catch (e) {} return { s: r.status, j }; };
let open = false, poll = 0, uidNow = "";
function stop() { if (poll) { clearInterval(poll); poll = 0; } }
function close() { stop(); const v = document.getElementById("qpVeil"); if (v) v.remove(); open = false; if (!document.getElementById("sheet")) document.body.style.overflow = ""; }
function done(u, name, num) {
  close(); try { Object.assign(AUTH.user, { name: name || AUTH.user.name, phone: num, phoneVerified: true, pvNum: l10(num) }); } catch (e) {}
  try { play("success"); } catch (x) {} toast("JazakAllah! Your number is verified.");
  try { if (typeof renderAcct === "function") renderAcct(); } catch (x) {}
  const f = AUTH.pending; AUTH.pending = null;
  try { if (typeof profileOk === "function" && !profileOk(AUTH.user)) { openProfileGate(f); return; } } catch (x) {}
  if (f) { try { f(); } catch (x) {} }
}
function shell(inner) { const b = document.getElementById("qpBody"); if (b) b.innerHTML = inner; }
function stepForm(u, pre) {
  shell(`<form id="qpF" style="display:grid;gap:12px">
      <label class="lb">Full name<input class="inp" id="qpN" autocomplete="name" required value="${esc((pre && pre.n) || u.name || "")}"></label>
      <label class="lb">WhatsApp number with country code<input class="inp" id="qpP" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+91 98765 43210" value="${esc((pre && pre.p) || u.phone || "")}"></label>
      <p class="hint" style="margin:0">Type the number correctly. In the next step you send one message from this same number, and only then your account opens.</p>
      <p lang="ur" dir="rtl" class="hint" style="margin:0">اپنا واٹس ایپ نمبر بالکل صحیح لکھیں۔ اگلے مرحلے میں اسی نمبر سے ایک پیغام بھیجنا ہے، تب اکاؤنٹ کھلے گا۔</p>
      <p class="hint" id="qpE" style="margin:0;color:#b3261e;font-weight:600" hidden></p>
      <button class="btn pri" type="submit" id="qpGo"><span class="bl"></span><span>Verify on WhatsApp</span></button>
      <button class="btn" type="button" id="qpOut">Log out</button></form>`);
  const err = t => { const e = document.getElementById("qpE"); if (e) { e.textContent = t; e.hidden = !t; } };
  document.getElementById("qpOut").onclick = async () => { close(); try { await logout(); } catch (e) {} };
  document.getElementById("qpF").onsubmit = async ev => {
    ev.preventDefault(); const n = document.getElementById("qpN").value.trim(), p = document.getElementById("qpP").value, go = document.getElementById("qpGo");
    if (n.length < 2) { try { play("error"); } catch (x) {} err("Please write your full name."); return; }
    if (!okNum(p)) { try { play("error"); } catch (x) {} err("Please write a valid WhatsApp number, e.g. +91 98765 43210"); return; }
    const num = fmt(p); go.disabled = true; err("");
    let r; try { r = await api("/auth/phone/start", { phone: num }); } catch (x) { r = { s: 0, j: {} }; }
    go.disabled = false;
    if (r.j && r.j.already) { try { await saveProfile({ name: n }); } catch (x) {} return done(u, n, num); }
    if (!r.j || !r.j.code) { try { play("error"); } catch (x) {} err((r.j && r.j.error) || "Could not start. Please check your internet and try again."); return; }
    stepWait(u, n, num, r.j);
  };
}
function stepWait(u, n, num, j) {
  const shown = String(num).replace(/^\+(\d{2})(\d+)$/, "+$1 $2");
  shell(`<div style="display:grid;gap:12px;text-align:center">
      <p style="margin:0">Send this message from <b dir="ltr">${esc(shown)}</b> on WhatsApp:</p>
      <div dir="ltr" style="font:700 30px/1.2 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.14em;padding:14px;border:2px dashed currentColor;border-radius:14px;user-select:all">VERIFY ${esc(j.code)}</div>
      <a class="btn pri" id="qpWa" href="${esc(j.link)}" target="_blank" rel="noopener"><span class="bl"></span><span>Open WhatsApp and send</span></a>
      <p class="hint" style="margin:0">Message not opening? Send <b dir="ltr">VERIFY ${esc(j.code)}</b> to <b dir="ltr">${esc(j.bot || "+91 78228 31751")}</b> yourself. Do not change the text. The code works for 20 minutes.</p>
      <p lang="ur" dir="rtl" class="hint" style="margin:0">اوپر والا بٹن دبائیں، واٹس ایپ میں پیغام جوں کا توں بھیج دیں۔ بھیجتے ہی یہ صفحہ خود آگے بڑھ جائے گا۔</p>
      <p class="hint" id="qpS" style="margin:0">Waiting for your message…</p>
      <button class="btn" type="button" id="qpBk">Change number</button></div>`);
  document.getElementById("qpBk").onclick = () => { stop(); stepForm(u, { n, p: num }); };
  const until = Date.now() + (j.ttl || 1200) * 1000; stop();
  const check = async () => {
    if (!document.getElementById("qpVeil")) return stop();
    if (Date.now() > until) { stop(); const s = document.getElementById("qpS"); if (s) s.textContent = "This code expired. Tap Change number and start again."; return; }
    let r; try { r = await api("/auth/phone/status"); } catch (x) { return; }
    if (r.j && r.j.verified && r.j.num === l10(num)) { stop(); try { await saveProfile({ name: n }); } catch (x) {} done(u, n, num); }
  };
  poll = setInterval(check, 3000); document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
}
function ask(u) {
  open = true; uidNow = u.uid;
  document.body.insertAdjacentHTML("beforeend", `<div class="qr-veil" id="qpVeil" style="position:fixed;inset:0;z-index:97;display:grid;place-items:center;padding:16px;background:rgba(10,8,6,.62);backdrop-filter:blur(6px);overflow:auto"><div class="sheet glass narrow" role="dialog" aria-modal="true" style="width:min(520px,100%)">
    <div class="shd"><div><span class="chip"><span class="dot"></span>Confirm your number</span><h2>Verify your WhatsApp number</h2><p>Your class links, fee receipt, reminders and certificate come on this number. We never share it.</p></div></div>
    <div id="qpBody"></div></div></div>`);
  document.body.style.overflow = "hidden"; stepForm(u);
}
setInterval(() => {
  const u = typeof AUTH !== "undefined" && AUTH.user;
  if (open && (!u || u.uid !== uidNow)) { close(); }
  if (!u || !u.uid || open || AUTH.mode !== "firebase") return;
  try { if (isOwner()) return; } catch (e) {}
  if (verified(u)) return;
  if (document.getElementById("top2v") || document.getElementById("qrVeil") || document.getElementById("sheet")) return;
  ask(u);
}, 2500);
})();
