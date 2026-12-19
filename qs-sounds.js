/* Quranic Science UI sounds: premium UI sounds made with ElevenLabs sound-effects (owner's subscription) replace the synthesised beeps.
   One small sprite file is fetched on the first tap/click; until it is ready (or if it fails) the old built-in sounds keep working. */
(function () {
  "use strict";
  var OFF = {"card": [0.05, 0.118], "cart": [0.288, 0.693], "chip": [1.101, 0.146], "close": [1.366, 0.483], "copy": [1.969, 0.198], "error": [2.287, 0.426], "grab": [2.833, 0.267], "hover": [3.221, 0.2], "lang": [3.541, 0.576], "link": [4.236, 0.153], "mode": [4.509, 0.278], "open": [4.907, 0.797], "pick": [5.825, 0.256], "qty": [6.2, 0.231], "slide": [6.551, 0.308], "soon": [6.979, 0.733], "success": [7.831, 0.731], "tab": [8.682, 0.511], "tap": [9.313, 0.156], "toggle": [9.589, 0.347], "unpick": [10.056, 0.141], "wa": [10.317, 0.595], "warn": [11.032, 0.256], "size": [6.2, 0.231]}, buf = null, started = false;
  var PEN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
  function load() {
    if (started) return; started = true;
    try {
      var ctx = ac();
      fetch("/sfx/ui2.mp3?v=1").then(function (r) { return r.arrayBuffer(); }).then(function (ab) {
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
