/* Quranic Science · coupon code (19 Dec 2026).
   A "Have a coupon code?" button next to every Enroll button. The price after the coupon is decided by the server (worker /coupon/quote):
   the browser only shows it and opens Razorpay Checkout with the amount the server returned. The payment is accepted by the signed
   webhook only if it matches that server quote exactly. Needs a login and a verified WhatsApp number. */
(function () {
  var W = "https://quranic-science-automation.quranicscience01.workers.dev";
  var L = { "2VNS8ZX": ["all-in-one-creator-course", "INR"], "90s9UY3M": ["all-in-one-creator-course", "USD"], "5DylqOi": ["tajweed-arabic-combo", "INR"], "zxc9IPtU": ["tajweed-arabic-combo", "USD"],
    "0VZVIVW0": ["video-editing-course", "INR"], "SYpk5BE": ["video-editing-course", "USD"], "riuzsnEH": ["arabic-speaking-class", "INR"], "KcWrPBh": ["arabic-speaking-class", "USD"],
    "QeLOdNC": ["tajweed-class", "INR"], "aa85jnG5": ["tajweed-class", "USD"], "M80nvCr": ["content-creation-zero-to-pro", "INR"], "eBGJfM5N": ["content-creation-zero-to-pro", "USD"],
    "ot7MzUFM": ["ai-masterclass", "INR"], "AXOyIui": ["ai-masterclass", "USD"], "VJqLBHuT": ["aio-ai-film-combo", "INR"], "BEkkEyu": ["aio-ai-film-combo", "USD"] };
  var G = { "/go/afa-in.html": ["ai-film-ads-video-editing", "INR"], "/go/afa-intl.html": ["ai-film-ads-video-editing", "USD"] };
  var N = { "all-in-one-creator-course": "All-in-One Creator Course", "tajweed-arabic-combo": "Tajweed + Arabic Combo", "video-editing-course": "Video Editing Course", "arabic-speaking-class": "Arabic Speaking Class", "tajweed-class": "Tajweed Class", "content-creation-zero-to-pro": "Content Creation: Zero to Pro", "ai-masterclass": "AI Masterclass", "ai-film-ads-video-editing": "AI Film, Ads & Video Editing", "aio-ai-film-combo": "All-in-One + AI Film" };
  var QP = location.search.match(/[?&]coupon=([^&]+)/), QC = location.search.match(/[?&]code=([^&]+)/);
  var lang = (document.documentElement.lang || "en").slice(0, 2); try { if (typeof curLang === "function" && /^(ur|hi|ar)/.test(curLang())) lang = curLang().slice(0, 2); } catch (e) {}
  if (!/^(en|ur|hi|ar)$/.test(lang)) lang = "en";
  var T = {
    en: { btn: "🎟️ Have a coupon code?", sub: "Extra discount on the fee", h: "Coupon code", ph: "Type your code", apply: "Apply code", price: "Course fee", off: "Coupon", pay: "You pay", paybtn: "Pay securely", note: "One use per mobile number. The final price is fixed by our server.", login: "Please log in first (Google or email code) – we will bring you back here.", phone: "First verify your WhatsApp number. A window will open – then tap the coupon button again.", wait: "Confirming your payment…", ok: "Payment received ✓ Your classes are open. See My classes.", late: "Payment is received by the bank; it can take a minute to show. Check My classes.", err: "Something went wrong. Please try again.", close: "Close", need: "Please type a code.",
      r: { nocode: "This code is not valid.", expired: "This code has expired.", notyet: "This code is not active yet.", full: "This code has reached its limit.", course: "This code does not work for this course.", used: "This code was already used with your mobile number.", have: "You already have this course.", rate: "Too many tries. Please wait a while." } },
    ur: { btn: "🎟️ کوپن کوڈ ہے؟", sub: "فیس پر اضافی رعایت", h: "کوپن کوڈ", ph: "اپنا کوڈ لکھیں", apply: "کوڈ لگائیں", price: "کورس فیس", off: "کوپن", pay: "آپ ادا کریں گے", paybtn: "محفوظ طریقے سے ادا کریں", note: "ایک موبائل نمبر پر ایک بار۔ آخری قیمت ہمارا سرور طے کرتا ہے۔", login: "پہلے لاگ اِن کریں (گوگل یا ای میل کوڈ) – ہم آپ کو یہیں واپس لائیں گے۔", phone: "پہلے اپنا واٹس ایپ نمبر ویریفائی کریں۔ ایک ونڈو کھلے گی – پھر دوبارہ کوپن بٹن دبائیں۔", wait: "ادائیگی کی تصدیق ہو رہی ہے…", ok: "ادائیگی موصول ✓ آپ کی کلاسیں کھل گئیں۔ میری کلاسیں دیکھیں۔", late: "ادائیگی موصول ہو گئی ہے، دکھنے میں ایک منٹ لگ سکتا ہے۔ میری کلاسیں دیکھیں۔", err: "کچھ گڑبڑ ہو گئی۔ دوبارہ کوشش کریں۔", close: "بند کریں", need: "کوڈ لکھیں۔",
      r: { nocode: "یہ کوڈ درست نہیں۔", expired: "یہ کوڈ ختم ہو چکا ہے۔", notyet: "یہ کوڈ ابھی شروع نہیں ہوا۔", full: "اس کوڈ کی حد پوری ہو چکی ہے۔", course: "یہ کوڈ اس کورس پر نہیں چلتا۔", used: "یہ کوڈ آپ کے موبائل نمبر پر پہلے استعمال ہو چکا ہے۔", have: "یہ کورس آپ کے پاس پہلے سے ہے۔", rate: "بہت کوششیں ہو گئیں، کچھ دیر بعد کریں۔" } },
    hi: { btn: "🎟️ कूपन कोड है?", sub: "फीस पर एक्स्ट्रा छूट", h: "कूपन कोड", ph: "अपना कोड लिखें", apply: "कोड लगाएँ", price: "कोर्स फीस", off: "कूपन", pay: "आप देंगे", paybtn: "सुरक्षित तरीके से भरें", note: "एक मोबाइल नंबर पर एक बार। आख़िरी कीमत हमारा सर्वर तय करता है।", login: "पहले लॉग इन करें (Google या ईमेल कोड) – हम आपको यहीं वापस लाएँगे।", phone: "पहले अपना WhatsApp नंबर वेरिफ़ाई करें। एक विंडो खुलेगी – फिर कूपन बटन दोबारा दबाएँ।", wait: "पेमेंट की पुष्टि हो रही है…", ok: "पेमेंट मिल गया ✓ आपकी क्लासें खुल गईं। मेरी क्लासें देखें।", late: "पेमेंट मिल गया है, दिखने में एक मिनट लग सकता है। मेरी क्लासें देखें।", err: "कुछ गड़बड़ हो गई। दोबारा कोशिश करें।", close: "बंद करें", need: "कोड लिखें।",
      r: { nocode: "यह कोड सही नहीं है।", expired: "यह कोड ख़त्म हो चुका है।", notyet: "यह कोड अभी शुरू नहीं हुआ।", full: "इस कोड की सीमा पूरी हो चुकी है।", course: "यह कोड इस कोर्स पर नहीं चलता।", used: "यह कोड आपके मोबाइल नंबर पर पहले इस्तेमाल हो चुका है।", have: "यह कोर्स आपके पास पहले से है।", rate: "बहुत कोशिशें हो गईं, थोड़ी देर बाद करें।" } },
    ar: { btn: "🎟️ لديك كود خصم؟", sub: "خصم إضافي على الرسوم", h: "كود الخصم", ph: "اكتب الكود", apply: "تطبيق الكود", price: "رسوم الدورة", off: "الكوبون", pay: "المبلغ المطلوب", paybtn: "ادفع بأمان", note: "مرة واحدة لكل رقم جوال. السعر النهائي يحدده خادمنا.", login: "سجّل الدخول أولاً (جوجل أو رمز البريد) – سنعيدك إلى هنا.", phone: "تحقق أولاً من رقم واتساب. ستفتح نافذة – ثم اضغط زر الكوبون مرة أخرى.", wait: "جارٍ تأكيد الدفع…", ok: "تم استلام الدفع ✓ فُتحت حصصك. راجع حصصي.", late: "تم استلام الدفع وقد يستغرق ظهوره دقيقة. راجع حصصي.", err: "حدث خطأ. حاول مرة أخرى.", close: "إغلاق", need: "اكتب الكود.",
      r: { nocode: "هذا الكود غير صالح.", expired: "انتهت صلاحية هذا الكود.", notyet: "هذا الكود لم يبدأ بعد.", full: "بلغ هذا الكود حدّه.", course: "هذا الكود لا يعمل على هذه الدورة.", used: "استُخدم هذا الكود مسبقاً مع رقم جوالك.", have: "لديك هذه الدورة بالفعل.", rate: "محاولات كثيرة. انتظر قليلاً." } }
  }[lang];
  var sym = function (c) { return c === "USD" ? "$" : "₹"; }, fmt = function (c, n) { return sym(c) + Number(n).toLocaleString("en-IN"); };
  var inApp = function () { return typeof AUTH !== "undefined" && AUTH && typeof requireLogin === "function"; };
  var user = function () { try { return AUTH.fb && AUTH.fb.auth && AUTH.fb.auth.currentUser; } catch (e) { return null; } };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var api = async function (path, body) { var u = user(), t = u ? await u.getIdToken() : ""; var r = await fetch(W + path, { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify(body) }); return r.json().catch(function () { return {}; }); };
  var rzp = function () { return window.Razorpay ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "https://checkout.razorpay.com/v1/checkout.js"; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); };
  var css = document.createElement("style"); css.textContent = ".qsc-btn{display:flex;flex-direction:column;align-items:center;gap:2px;margin:8px 0 0;padding:10px 16px;border-radius:16px;border:1.5px dashed rgba(143,29,44,.65);background:rgba(143,29,44,.07);color:inherit;font:700 14px/1.25 system-ui,sans-serif;cursor:pointer;width:100%;box-sizing:border-box}.qsc-btn small{font-weight:500;opacity:.8;font-size:12px}.qsc-ov{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.66);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}.qsc-card{max-width:420px;width:100%;max-height:92vh;overflow:auto;background:#fff;color:#1b1b1b;border-radius:20px;padding:20px 18px;font:15px/1.5 system-ui,sans-serif;box-sizing:border-box}.qsc-card h3{margin:0 0 4px;font-size:21px}.qsc-in{width:100%;box-sizing:border-box;margin:10px 0 0;padding:13px 14px;border:1.5px solid #cfc6b4;border-radius:12px;font:700 18px/1.2 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;text-align:center}.qsc-go{display:block;width:100%;margin-top:12px;padding:14px;border:0;border-radius:14px;background:linear-gradient(135deg,#a01d34,#7a1424);color:#fff;font:700 16px system-ui,sans-serif;cursor:pointer}.qsc-go[disabled]{opacity:.6}.qsc-x{display:block;margin:10px auto 0;background:none;border:0;color:#555;cursor:pointer;font-size:14px}.qsc-msg{margin-top:10px;font-weight:600}.qsc-card table{width:100%;border-collapse:collapse;margin:12px 0 4px}.qsc-card td{padding:8px 4px;border-bottom:1px solid #e8e2d4}.qsc-card td:last-child{text-align:end;font-weight:700}.qsc-card small{color:#666}";
  document.head.appendChild(css);
  function overlay(html) { var o = document.createElement("div"); o.className = "qsc-ov"; o.dir = lang === "ur" || lang === "ar" ? "rtl" : "ltr"; o.innerHTML = '<div class="qsc-card">' + html + "</div>"; document.body.appendChild(o); o.addEventListener("click", function (e) { if (e.target === o) o.remove(); }); return o; }
  async function waitPaid(course, msg) {
    msg.textContent = T.wait;
    for (var i = 0; i < 12; i++) { await new Promise(function (r) { setTimeout(r, 2500); });
      try { var d = await AUTH.fb.db.collection("users").doc(user().uid).get(); if (d.exists && d.data().access && d.data().access[course] === true) { msg.textContent = T.ok; return true; } } catch (e) {} }
    msg.textContent = T.late; return false;
  }
  window.qsCoupon = async function (course, cur, code0) {
    if (!inApp()) { location.href = "/?coupon=" + encodeURIComponent(course + ":" + cur) + (code0 ? "&code=" + encodeURIComponent(code0) : ""); return; }
    var o = overlay("<h3>" + esc(T.h) + "</h3><div>" + esc(N[course] || course) + " · " + esc(cur) + '</div><input class="qsc-in" maxlength="24" autocomplete="off" autocapitalize="characters" placeholder="' + esc(T.ph) + '"><button class="qsc-go" type="button">' + esc(T.apply) + '</button><div class="qsc-msg"></div><div><small>' + esc(T.note) + '</small></div><button class="qsc-x" type="button">' + esc(T.close) + "</button>");
    var inp = o.querySelector(".qsc-in"), go = o.querySelector(".qsc-go"), msg = o.querySelector(".qsc-msg"), card = o.querySelector(".qsc-card"); o.querySelector(".qsc-x").onclick = function () { o.remove(); };
    if (code0) inp.value = String(code0).toUpperCase();
    var quote = async function () {
      var code = inp.value.trim().toUpperCase(); if (!code) { msg.textContent = T.need; return; }
      go.disabled = true; msg.textContent = "";
      try {
        var r = await api("/coupon/quote", { code: code, course: course, cur: cur });
        if (r.reason === "login") { msg.textContent = T.login; try { requireLogin(quote); } catch (e) {} go.disabled = false; return; }
        if (r.reason === "phone") { o.remove(); try { toast(T.phone); } catch (e) { alert(T.phone); } return; }
        if (!r.ok) { msg.textContent = T.r[r.reason] || r.error || T.err; go.disabled = false; return; }
        card.innerHTML = "<h3>🎟️ " + esc(r.code) + " · −" + r.percent + "%</h3><div>" + esc(N[course] || course) + "</div><table><tr><td>" + esc(T.price) + "</td><td>" + fmt(cur, r.base) + "</td></tr><tr><td>" + esc(T.off) + "</td><td>−" + fmt(cur, r.off) + "</td></tr><tr><td><b>" + esc(T.pay) + "</b></td><td>" + fmt(cur, r.price) + '</td></tr></table><button class="qsc-go" type="button">' + esc(T.paybtn) + " · " + fmt(cur, r.price) + '</button><div class="qsc-msg"></div><button class="qsc-x" type="button">' + esc(T.close) + "</button>";
        var pay = card.querySelector(".qsc-go"), m2 = card.querySelector(".qsc-msg"); card.querySelector(".qsc-x").onclick = function () { o.remove(); };
        pay.onclick = async function () {
          pay.disabled = true; m2.textContent = "";
          try { await rzp(); var co = r.checkout;
            var rz = new Razorpay({ key: co.key, amount: co.amount, currency: co.currency, name: co.name, description: co.description, notes: co.notes, prefill: co.prefill, theme: { color: "#a01d34" },
              handler: async function () { await waitPaid(course, m2); }, modal: { ondismiss: function () { pay.disabled = false; } } });
            rz.open();
          } catch (e) { m2.textContent = T.err; pay.disabled = false; }
        };
      } catch (e) { msg.textContent = T.err; go.disabled = false; }
    };
    go.onclick = quote; inp.addEventListener("keydown", function (e) { if (e.key === "Enter") quote(); });
    if (code0 && user()) quote(); else setTimeout(function () { try { inp.focus(); } catch (e) {} }, 100);
  };
  function hit(a) {
    var href = a.getAttribute("href") || "", id = (href.match(/rzp\.io\/rzp\/([A-Za-z0-9]+)/) || [])[1];
    if (id && L[id]) return L[id]; var p = href.replace(/[?#].*$/, ""); return G[p] || (G[p.replace(/^https?:\/\/(www\.)?quranicscience\.info/, "")]) || null;
  }
  function inject() {
    document.querySelectorAll("a[href]").forEach(function (a) {
      if (a.dataset.qsc || !(/(^|\s)(btn|enr2)(\s|$)/.test(a.className) || a.hasAttribute("data-enr"))) return; var m = hit(a); if (!m) return; a.dataset.qsc = "1";
      var b = document.createElement("button"); b.type = "button"; b.className = "qsc-btn"; b.dataset["for"] = a.getAttribute("data-enr") || ""; b.innerHTML = esc(T.btn) + "<small>" + esc(T.sub) + "</small>";
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); window.qsCoupon(m[0], m[1]); };
      var anchor = a.nextElementSibling && /qsk-btn/.test(a.nextElementSibling.className) ? a.nextElementSibling : a; anchor.insertAdjacentElement("afterend", b);
    });
  }
  var tm = 0; new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(inject, 400); }).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", function () { inject();
    var h = QP ? decodeURIComponent(QP[1]) : "", c = QC ? decodeURIComponent(QC[1]) : "";
    if (h && inApp()) { var t = 0, iv = setInterval(function () { t++; if ((typeof AUTH !== "undefined" && AUTH.ready) || t > 20) { clearInterval(iv); var p = h.split(":"); try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {} window.qsCoupon(p[0], p[1] || "INR", c); } }, 500); } });
})();
