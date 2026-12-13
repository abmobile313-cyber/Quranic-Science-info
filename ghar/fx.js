/* Ghar Saathi: sound + motion helpers.
   Sounds are synthesized with WebAudio (no files, free, no copyright). Mute is remembered. */
const SKEY = "gs_snd";
let ctx = null, master = null, on = true;
try { on = localStorage.getItem(SKEY) !== "0"; } catch { }

export const sound = {
  get on() { return on; },
  set(v) { on = !!v; try { localStorage.setItem(SKEY, on ? "1" : "0"); } catch { } if (on) sfx.pop(); }
};

function ac() {
  if (!on) return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = .55;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
    } catch { return null; }
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(f, d = .08, o = {}) {
  const c = ac(); if (!c) return;
  const { type = "sine", v = .05, to = null, at = 0, a = .004 } = o, t = c.currentTime + at;
  const os = c.createOscillator(), g = c.createGain();
  os.type = type; os.frequency.setValueAtTime(f, t);
  if (to) os.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  os.connect(g); g.connect(master); os.start(t); os.stop(t + d + .03);
}
function noise(d = .2, o = {}) {
  const c = ac(); if (!c) return;
  const { f0 = 300, f1 = 2200, v = .04, at = 0, q = 1.1 } = o, t = c.currentTime + at;
  const n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(); s.buffer = buf;
  const bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = q; bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + d);
  const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(bp); bp.connect(g); g.connect(master); s.start(t);
}
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch { } };

export const sfx = {
  tap() { tone(1500, .035, { v: .022, type: "triangle" }); },
  pop() { tone(520, .09, { to: 900, v: .05 }); vib(8); },
  ok() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .32, { at: i * .075, v: .042 })); vib([12, 40, 18]); },
  err() { tone(250, .2, { to: 165, v: .06 }); vib(30); },
  whoosh() { noise(.24, { f0: 260, f1: 2600, v: .03 }); },
  unlock() { tone(392, .12, { v: .05, type: "triangle" }); tone(587, .14, { at: .09, v: .05, type: "triangle" }); tone(988, .34, { at: .2, v: .045 }); noise(.2, { at: .2, f0: 3200, f1: 7800, v: .014 }); vib([10, 30, 10, 30, 24]); },
  coin() { tone(1318, .1, { v: .038, type: "triangle" }); tone(1976, .28, { at: .07, v: .038, type: "triangle" }); },
  tick() { tone(820 + Math.random() * 380, .022, { v: .016, type: "square" }); },
  stamp() { tone(110, .16, { to: 55, v: .09 }); noise(.1, { f0: 800, f1: 300, v: .03 }); vib(25); }
};

/* tap sound on any pressable thing (also unlocks audio on first touch) */
export function wireSounds() {
  document.addEventListener("pointerdown", e => {
    const t = e.target.closest("button,.btn,.door,.pcard,.dock a,.chip,.tabs button,.seg button,.catpick button,.pack,.sw,[data-sfx]");
    if (!t || t.disabled) return;
    if (t.classList.contains("pri")) sfx.pop(); else sfx.tap();
  }, { passive: true });
}

/* numbers that roll up to their value */
export function countUp(el, to, o = {}) {
  if (!el) return;
  const { ms = 900, prefix = "₹", suffix = "" } = o, from = 0;
  const fmt = v => prefix + Math.round(v).toLocaleString("en-IN") + suffix;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !(to > 0)) { el.textContent = fmt(to || 0); return; }
  const t0 = performance.now();
  const step = t => { const p = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(from + (to - from) * e); if (p < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
export function rollAll(root) { root.querySelectorAll("[data-roll]").forEach(el => countUp(el, +el.dataset.roll, { prefix: el.dataset.pre ?? "₹", suffix: el.dataset.suf || "" })); }

/* glass bubbles that burst from a point (success moments) */
export function burst(x, y, n = 22) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div"); box.className = "burst"; document.body.appendChild(box);
  const cols = ["#7d9cff", "#5fd4b8", "#ffb8a0", "#b9a9ff", "#ffd27a"];
  for (let i = 0; i < n; i++) {
    const b = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140, s = 7 + Math.random() * 15, c = cols[i % cols.length];
    b.style.cssText = `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:radial-gradient(circle at 30% 28%,#fff,${c}88 55%,${c}22);border:1px solid #ffffffaa`;
    box.appendChild(b);
    b.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d - 30}px)) scale(1)`, opacity: .95, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.1}px),calc(-50% + ${Math.sin(a) * d + 40}px)) scale(.6)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
  }
  setTimeout(() => box.remove(), 1800);
}

/* full-screen "done" moment: glass ring, drawn tick, bubbles, chime */
export function celebrate(title, sub, kind = "ok") {
  const w = document.createElement("div"); w.className = "cele";
  w.innerHTML = `<div class="cbox"><svg class="ring" viewBox="0 0 120 120"><circle class="r1" cx="60" cy="60" r="50"/><path class="tk" d="M38 62l16 16 30-34"/></svg><h2>${title}</h2><p>${sub || ""}</p></div>`;
  document.body.appendChild(w);
  sfx[kind] ? sfx[kind]() : sfx.ok();
  burst(innerWidth / 2, innerHeight / 2 - 40);
  const close = () => { w.classList.add("out"); setTimeout(() => w.remove(), 350); };
  w.onclick = close; setTimeout(close, 2300);
}

/* soft 3D tilt on hover devices */
export function wireTilt() {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  document.addEventListener("pointermove", e => {
    const el = e.target.closest && e.target.closest(".pcard,.door");
    document.querySelectorAll(".tilt-on").forEach(x => { if (x !== el) { x.classList.remove("tilt-on"); x.style.removeProperty("--rx"); x.style.removeProperty("--ry"); } });
    if (!el) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
    el.classList.add("tilt-on"); el.style.setProperty("--ry", (px * 7).toFixed(2) + "deg"); el.style.setProperty("--rx", (-py * 7).toFixed(2) + "deg");
  }, { passive: true });
}
