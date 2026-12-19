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
      /* Learn page quick-pick buttons: the light sweep moves with transform (GPU) instead of background-position (CPU) */
      ".qcx-g button{background-image:linear-gradient(160deg,rgba(201,154,69,.24),rgba(122,20,36,.16))!important;background-size:100% 100%!important;position:relative;overflow:hidden}" +
      ".qcx-g button:nth-child(n){animation:qcxIn .5s cubic-bezier(.2,.9,.3,1.2) both!important}" +
      ".qcx-g button:after{content:'';position:absolute;top:0;bottom:0;left:0;width:45%;pointer-events:none;background:linear-gradient(110deg,transparent,rgba(255,255,255,.4),transparent);" +
      "transform:translateX(-130%);animation:qcxSweep 6s 1s infinite;will-change:transform}" +
      ".qcx-g button:nth-child(3n+2):after{animation-delay:2.4s}.qcx-g button:nth-child(3n):after{animation-delay:3.6s}.qcx-g button:nth-child(n+5):after{display:none}" +
      "@keyframes qcxSweep{0%,70%{transform:translateX(-130%)}100%{transform:translateX(330%)}}" +
      ".qcx-in{animation:none!important;box-shadow:0 0 0 3px rgba(201,154,69,.2)}" +
      "@media (prefers-reduced-motion:reduce){.dotring,.disc:before,.qcx-g button:after{animation:none!important}}";
    var st = document.createElement("style");
    st.id = "qs-perf-css";
    st.textContent = css;
    document.head.appendChild(st);
  } catch (e) {}

  /* footer column titles are h4 under an h2: announce them as level 3 so the outline has no jump */
  function fixFoot() {
    try { document.querySelectorAll("footer h4").forEach(function (h) { h.setAttribute("role", "heading"); h.setAttribute("aria-level", "3"); }); } catch (e) {}
  }
  fixFoot(); setTimeout(fixFoot, 800); setTimeout(fixFoot, 3000); setTimeout(fixFoot, 7000);

  /* pictures that are already on the first screen must never wait for lazy-loading */
  try {
    var vh = innerHeight * 1.25;
    document.querySelectorAll('img[loading="lazy"]').forEach(function (im) {
      var r = im.getBoundingClientRect();
      if (r.width > 0 && r.top < vh && r.bottom > -40) { im.loading = "eager"; im.fetchPriority = "high"; }
    });
  } catch (e) {}

  /* the video-reference slider holds ~28 tall cards (half of the page's DOM). Only the cards near the screen are
     rendered; the others are skipped by the browser. The row height is measured first, so nothing ever jumps. */
  try {
    var cvCss = document.createElement("style");
    cvCss.textContent =
      "#refT .card{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}" +
      "#refT.cv .card{content-visibility:auto;contain-intrinsic-size:auto 340px auto var(--cvh,1100px)}";
    document.head.appendChild(cvCss);
    var cvT = 0, cvW = 0;
    var cvSet = function () {
      var t = document.getElementById("refT");
      if (!t) return;
      var cards = t.querySelectorAll(".card");
      if (cards.length < 6) return;
      if (t.classList.contains("cv") && cvW === innerWidth) return;
      cvW = innerWidth;
      t.classList.remove("cv");
      var h = 0;
      for (var i = 0; i < cards.length; i++) h = Math.max(h, cards[i].offsetHeight);
      if (h > 300) { t.style.setProperty("--cvh", h + "px"); t.classList.add("cv"); }
    };
    var cvLater = function () { clearTimeout(cvT); cvT = setTimeout(cvSet, 400); };
    [900, 2500, 6000].forEach(function (ms) { setTimeout(cvSet, ms); });
    addEventListener("resize", cvLater);
    addEventListener("orientationchange", cvLater);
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
