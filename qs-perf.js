/* Quranic Science – smooth-motion helper.
   1) the endless decorative animations run on the GPU (transform / opacity / filter only)
   2) any endless animation is paused while it is off-screen and resumes when it comes back
   Nothing here changes content or behaviour; it only saves the phone's CPU/battery. */
(function () {
  "use strict";
  try {
    var css =
      /* the two dotted rings: rotate the whole <svg> (GPU) instead of the <g> inside it (CPU repaint every frame) */
      ".dotring{animation:spin 22s linear infinite;will-change:transform}" +
      ".dotring.dr2{animation-duration:14s;animation-direction:reverse}" +
      ".dotring g,.dotring.dr2 g{animation:none!important}" +
      ".orbit,.disc,.bottle,.br-ring,.dotring{will-change:transform}" +
      /* glass shine on the round logo: slide a band with transform instead of animating background-position */
      ".disc:after{background:radial-gradient(circle at 30% 20%,rgba(255,255,255,.38),transparent 36%)!important;animation:none!important}" +
      ".disc:before{content:'';position:absolute;top:0;bottom:0;left:0;width:55%;z-index:1;pointer-events:none;" +
      "background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.26) 50%,transparent 70%);" +
      "transform:translateX(-170%);animation:qsGlint 6s ease-in-out infinite;will-change:transform}" +
      "@keyframes qsGlint{0%{transform:translateX(-170%)}55%,100%{transform:translateX(320%)}}" +
      /* glow pulses: brightness (GPU) instead of box-shadow / background-position (CPU repaint) */
      "@keyframes aiorb{50%{transform:scale(1.08);filter:brightness(1.3)}}" +
      "@keyframes qsAppGlow{50%{filter:brightness(1.22) saturate(1.2)}}" +
      "@keyframes pulseDot{50%{opacity:.45}}" +
      "@media (prefers-reduced-motion:reduce){.dotring,.disc:before{animation:none!important}}";
    var st = document.createElement("style");
    st.id = "qs-perf-css";
    st.textContent = css;
    document.head.appendChild(st);
  } catch (e) {}

  if (!window.IntersectionObserver || !document.getAnimations) return;
  var seen = new WeakSet();
  var vis = new WeakMap();

  function endless(a) {
    try {
      var t = a.effect && a.effect.getComputedTiming && a.effect.getComputedTiming();
      return !!t && t.iterations === Infinity;
    } catch (e) { return false; }
  }
  function apply(el) {
    var on = vis.get(el) !== false;
    try {
      el.getAnimations({ subtree: true }).forEach(function (a) {
        if (!endless(a)) return;
        if (on) { if (a.__qsp) { a.__qsp = 0; a.play(); } }
        else if (a.playState === "running") { a.__qsp = 1; a.pause(); }
      });
    } catch (e) {}
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { vis.set(e.target, e.isIntersecting); apply(e.target); });
  }, { rootMargin: "160px" });

  function scan() {
    try {
      document.getAnimations().forEach(function (a) {
        if (!endless(a)) return;
        var el = a.effect.target;
        if (!el || seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    } catch (e) {}
  }
  var timer = 0;
  function later() {
    if (timer) return;
    timer = setTimeout(function () {
      timer = 0;
      (window.requestIdleCallback || function (f) { return setTimeout(f, 1); })(scan);
    }, 700);
  }
  [600, 2500, 6000].forEach(function (ms) { setTimeout(scan, ms); });
  addEventListener("hashchange", later);
  addEventListener("popstate", later);
  document.addEventListener("click", later, true);
  try {
    new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { later(); return; }
    }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
})();
