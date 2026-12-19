/* Quranic Science UI sounds: real recorded sounds (Kenney "Interface Sounds", CC0 public domain) replace the synthesised beeps.
   One small sprite file is fetched on the first tap/click; until it is ready (or if it fails) the old built-in sounds keep working. */
(function () {
  "use strict";
  var OFF = {"hover": [0.05, 0.055], "tap": [0.205, 0.062], "tab": [0.368, 0.35], "open": [0.818, 0.5], "close": [1.418, 0.4], "cart": [1.918, 0.562], "success": [2.579, 0.501], "wa": [3.18, 0.385], "error": [3.664, 0.518], "mode": [4.283, 0.4], "pick": [4.783, 0.062], "unpick": [4.945, 0.091], "size": [5.136, 0.023], "toggle": [5.26, 0.141], "copy": [5.5, 0.4], "link": [6.0, 0.115], "card": [6.215, 0.112], "chip": [6.427, 0.019], "grab": [6.546, 0.202], "lang": [6.847, 0.324], "qty": [7.271, 0.045], "slide": [7.416, 0.4], "warn": [7.916, 0.165], "soon": [8.181, 0.338]}, buf = null, started = false;
  var PEN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  function load() {
    if (started) return; started = true;
    try {
      var ctx = ac();
      fetch("/sfx/ui.mp3?v=1").then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
        return new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); });
      }).then(function (all) {
        var b = {}, sr = all.sampleRate;
        Object.keys(OFF).forEach(function (k) {
          var s = Math.floor(OFF[k][0] * sr), n = Math.max(1, Math.floor(OFF[k][1] * sr)), c = ctx.createBuffer(1, n, sr);
          c.getChannelData(0).set(all.getChannelData(0).subarray(s, s + n)); b[k] = c;
        });
        buf = b;
      }).catch(function () { started = false; });
    } catch (e) { started = false; }
  }
  function sample(name, rate, vol) {
    return function (t) {
      var c = SND.ctx; if (!buf || !buf[name] || !c) return false;
      var s = c.createBufferSource(), g = c.createGain(); s.buffer = buf[name]; s.playbackRate.value = rate; g.gain.value = vol;
      s.connect(g); g.connect(SND.m); s.start(t); return true;
    };
  }
  var MAP = {
    hover: ["hover", 1, .6], tap: ["tap", 1, 1], tab: ["tab", 1, 1], open: ["open", 1, 1], close: ["close", 1, 1], cart: ["cart", 1, 1],
    success: ["success", 1, 1], save: ["success", 1, 1], buy: ["success", 1, 1], wa: ["wa", 1, 1], error: ["error", 1, 1], mode: ["mode", 1, 1],
    unpick: ["unpick", 1, 1], size: ["size", 1, 1], toggle: ["toggle", 1, 1], copy: ["copy", 1, 1], link: ["link", 1, 1], card: ["card", 1, 1],
    chip: ["chip", 1, 1], grab: ["grab", 1, 1], lang: ["lang", 1, 1], slide: ["slide", 1, 1], warn: ["warn", 1, 1], soon: ["soon", 1, 1]
  };
  function wrap() {
    if (typeof SOUNDS === "undefined" || SOUNDS.__real) return;
    SOUNDS.__real = 1;
    Object.keys(MAP).forEach(function (k) {
      var old = SOUNDS[k], m = MAP[k], f = sample(m[0], m[1], m[2]);
      SOUNDS[k] = function (t, a) { if (!f(t)) { if (old) old(t, a); } };
    });
    var oldPick = SOUNDS.pick;
    SOUNDS.pick = function (t, a) { var i = (a | 0) % 12; if (!sample("pick", Math.pow(2, (PEN[i] - 12) / 12), 1)(t) && oldPick) oldPick(t, a); };
    var oldQty = SOUNDS.qty;
    SOUNDS.qty = function (t, a) { if (!sample("qty", a ? 1.25 : 1, 1)(t) && oldQty) oldQty(t, a); };
  }
  wrap();
  window.QSS = { ready: function () { return !!buf; } };
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { addEventListener(ev, load, { once: true, passive: true, capture: true }); });
})();
