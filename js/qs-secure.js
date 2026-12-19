(function () {
  /* Secure viewer: class recordings and reference PDFs open inside the website / app (no Drive download button),
     with the student's name moving on the screen. PDF reading is free; a PDF download costs a small fee (Razorpay). */
  var DRV = function (u) { return (/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(u || "") || [])[1]; };
  var YT = function (u) { return (/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/.exec(u || "") || [])[1]; };
  var H = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var wmT = 0;
  function sec(on) { try { if (window.QSNative && QSNative.secure) QSNative.secure(!!on); } catch (e) {} }
  function close() { var v = document.getElementById("qsSec"); if (v) v.remove(); sec(false); clearInterval(wmT); document.documentElement.classList.remove("qs-sec-open"); }
  function frameFor(u) { var d = DRV(u), y = YT(u); return d ? "https://drive.google.com/file/d/" + d + "/preview" : y ? "https://www.youtube-nocookie.com/embed/" + y + "?rel=0&modestbranding=1&playsinline=1" : ""; }
  function me() { try { return AUTH.user || {}; } catch (e) { return {}; } }
  window.qsSecureOpen = function (u, title, opt) {
    opt = opt || {}; var src = frameFor(u);
    if (!src) { window.open(u, "_blank", "noopener"); return; }
    close();
    var us = me(), wm = H((us.name || "Quranic Science") + " · " + (us.code || us.email || "quranicscience.info"));
    var v = document.createElement("div"); v.id = "qsSec";
    v.innerHTML = '<div class="qs-sec-box"><div class="qs-sec-top"><b>' + H(title || "") + '</b><span class="qs-sec-acts">' +
      (opt.pdf ? '<button class="qs-sec-dl" id="qsSecDl">⤓ Download PDF</button>' : "") +
      '<button class="qs-sec-ib" id="qsSecFs" aria-label="Full screen">⛶</button><button class="qs-sec-ib qs-sec-x" aria-label="Close">✕</button></span></div>' +
      '<div class="qs-sec-frame' + (opt.pdf ? " pdf" : "") + '"><iframe src="' + src + '" allow="autoplay" referrerpolicy="no-referrer" title="' + H(title || "") + '"></iframe>' +
      '<div class="qs-sec-blk tr"></div>' + (opt.pdf ? "" : '<div class="qs-sec-blk br"></div>') + '<div class="qs-sec-wm">' + wm + '</div></div>' +
      '<p class="qs-sec-note">🔒 ' + (opt.pdf ? "Reading here is free." : "For your study only.") + " Your name is on the screen – please don't record or share.</p></div>";
    document.body.appendChild(v); document.documentElement.classList.add("qs-sec-open"); sec(true);
    v.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    v.querySelector(".qs-sec-x").onclick = close;
    v.addEventListener("click", function (e) { if (e.target === v) close(); });
    v.querySelector("#qsSecFs").onclick = function () { var f = v.querySelector(".qs-sec-frame"); try { if (document.fullscreenElement) document.exitFullscreen(); else f.requestFullscreen(); } catch (e) {} };
    var w = v.querySelector(".qs-sec-wm"), mv = function () { w.style.left = (4 + Math.random() * 50) + "%"; w.style.top = (8 + Math.random() * 74) + "%"; };
    mv(); wmT = setInterval(mv, 5000);
    if (opt.pdf) v.querySelector("#qsSecDl").onclick = function () { window.qsPdfDownload(u, title); };
  };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  var PRICE = 50;
  async function userDoc() { try { return (await AUTH.fb.db.collection("users").doc(AUTH.user.uid).get()).data() || {}; } catch (e) { return {}; } }
  function credits(d) { return Object.keys(d.paid || {}).filter(function (k) { return /^refpdf_/.test(k); }).length - Object.keys(d.pdfDl || {}).length; }
  function fileOut(u) { var d = DRV(u), x = d ? "https://drive.google.com/uc?export=download&id=" + d : u; try { if (window.QSNative && QSNative.openExternal) { QSNative.openExternal(x); return; } } catch (e) {} window.open(x, "_blank", "noopener"); }
  window.qsPdfDownload = async function (u, title) {
    var id = DRV(u) || String(u).slice(-60);
    if (!me().uid) { try { requireLogin(function () { window.qsPdfDownload(u, title); }); } catch (e) {} return; }
    var own = false; try { own = isOwner(); } catch (e) {}
    var d = await userDoc();
    if (own || (d.pdfDl || {})[id]) { fileOut(u); return; }
    if (credits(d) > 0) { try { await AUTH.fb.db.collection("users").doc(AUTH.user.uid).set({ pdfDl: { [id]: Date.now() } }, { merge: true }); } catch (e) {} try { toast("Download started"); } catch (e) {} fileOut(u); return; }
    var G = (DATA.general || {}), intl = false; try { intl = !!CUR.intl; } catch (e) {}
    var price = "₹" + PRICE; try { if (intl) price = money2(PRICE); } catch (e) {}
    var link = intl ? (G.pdfPayLinkIntl || "https://rzp.io/rzp/jwEUYxpz") : (G.pdfPayLink || "https://rzp.io/rzp/RxrcTfu");
    close();
    openTop('<div class="shd"><div><span class="chip"><span class="dot"></span>Reference PDF</span><h2>Keep this PDF with you 🤍</h2><p>Every reference PDF is hours of research – each verse, tafsir note and scientific source checked one by one. Reading it here stays free for everyone.</p></div>' + xTop + '</div>' +
      '<div class="qs-pdf-msg"><p class="qs-pdf-t">' + H(title || "") + '</p><p>Your small gift of <b>' + H(price) + '</b> keeps this knowledge free to read for every student, and helps us make the next video. Think of it as your share in spreading <b>ilm</b>.</p><p class="qs-pdf-ur" dir="rtl" lang="ur">آپ کا یہ چھوٹا سا تعاون اس علم کو ہر طالب علم تک مفت پہنچانے اور اگلی ویڈیو بنانے میں مدد کرتا ہے۔ جزاک اللہ خیراً 🤲</p></div>' +
      (link ? '<div class="ctas"><a class="btn pri" href="' + H(link) + '" target="_blank" rel="noopener"><span class="bl"></span><span>Pay ' + H(price) + ' (Razorpay)</span></a><button class="btn" type="button" id="qpChk"><span>I have paid – download</span></button></div><p class="hint">Pay with the same mobile number or email as your account. The download opens by itself after payment.</p>'
        : '<p class="hint">PDF download opens very soon. You can read it here for free.</p>'));
    var c = document.getElementById("qpChk");
    if (c) c.onclick = async function () {
      c.disabled = true; try { toast("Checking your payment…"); } catch (e) {}
      for (var t = 0; t < 6; t++) { var d2 = await userDoc(); if (credits(d2) > 0) { try { closeTop(); } catch (e) {} return window.qsPdfDownload(u, title); } await new Promise(function (r) { setTimeout(r, 4000); }); }
      c.disabled = false; try { toast("Payment not received yet. Please wait a minute and tap again."); } catch (e) {}
    };
  };

  /* reference PDF links open in the secure reader (login first) instead of Google Drive */
  window.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="drive.google.com"]'); if (!a) return;
    var href = a.getAttribute("href") || "", pdfs = [];
    try { pdfs = (JSON.stringify(DATA).match(/"pdfLink":"([^"]+)"/g) || []).map(function (x) { return x.slice(11, -1); }); } catch (er) {}
    if (pdfs.indexOf(href) < 0 && !/pdf/i.test(a.textContent || "")) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var card = a.closest("article"), title = card ? ((card.querySelector("h3,h4") || {}).textContent || "") : "";
    var open = function () { window.qsSecureOpen(href, title || "Reference PDF", { pdf: true }); };
    if (!me().uid) { try { requireLogin(open); } catch (er) { open(); } } else open();
  }, true);

  /* remember which course the student is paying for (some courses have the same price, so the payment alone cannot tell) */
  window.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-enr]"); if (!b || !me().uid) return;
    try { var c = (DATA.learn.courses || []).find(function (x) { return x.name === b.dataset.cname; }); if (!c) return;
      AUTH.fb.db.collection("users").doc(AUTH.user.uid).set({ lastEnroll: { course: ckey(c), ts: Date.now(), intl: b.dataset.enr === "intl" } }, { merge: true }).catch(function () {}); } catch (er) {}
  }, true);

  /* course prices stay locked until the visitor logs in */
  window.addEventListener("click", function (e) {
    if (me().uid) return; var p = e.target.closest && e.target.closest(".cprice"); if (!p) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { requireLogin(function () { try { refreshPrices(); } catch (er) {} }); } catch (er) {}
  }, true);
})();
