/* Quranic Science · one consistent icon set. Replaces system emoji (which look different on every phone)
   with the same line-icons everywhere. Text nodes only; inputs, scripts and unknown emoji are left alone. */
(function () {
  "use strict";
  var P = {
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    school: '<path d="M3 21V9l9-6 9 6v12"/><path d="M9 21v-6h6v6M12 9v2"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    cap: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 14h.01M15 14h.01M2 14h2M20 14h2"/>',
    video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3-2-5-3-7-1 2-2 2.5-3 2.5C13 7 12 4 10 2c0 4-5 6-5 12 0 4.2 3 8 7 8z"/>',
    mosque: '<path d="M4 21V12h16v9M2 21h20"/><path d="M7 12a5 5 0 0 1 10 0M12 4v3M10 21v-4a2 2 0 0 1 4 0v4"/>',
    spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
    checkc: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    film: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 16h4M17 8h4M17 16h4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M10 17h4"/>',
    heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    volume: '<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',
    mega: '<path d="M3 11v3l12 5V6zM15 9a4 4 0 0 1 0 6M6 14l1 6h3l-1-5"/>',
    headset: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    signal: '<path d="M4 20v-4M9 20v-8M14 20V8M19 20V4"/>',
    book: '<path d="M2 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16a2 2 0 0 0-2-2H2zM22 5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v16a2 2 0 0 1 2-2h8z"/>',
    brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3M3 13h18"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    library: '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16 6l4-1 2 15-4 1z"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    ticket: '<path d="M3 9a2 2 0 0 0 0 6v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a2 2 0 0 0 0-6V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1z"/><path d="M13 5v2M13 11v2M13 17v2"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z"/><path d="M16 14h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
    play: '<path d="m7 4 13 8-13 8z"/>',
    gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8S10 3 8 4s0 4 4 4zm0 0s2-5 4-4 0 4-4 4z"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
    rocket: '<path d="M5 15c-1 1-2 4-2 6 2 0 5-1 6-2M14 4c3-2 7-1 7-1s1 4-1 7l-8 8-5-5zM15 9h.01"/>',
    shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'
  };
  var M = {
    "👨": "user", "👩": "user", "🧑": "user", "👤": "user", "👨‍🏫": "user", "👩‍🏫": "user", "🧕": "user", "🏫": "school", "🏠": "school",
    "📲": "phone", "📱": "phone", "🔒": "lock", "🔐": "lock", "🎓": "cap", "⭐": "star", "🌟": "spark", "✨": "spark", "🎉": "spark", "👏": "spark",
    "🤖": "bot", "🎥": "video", "📹": "video", "📝": "note", "💬": "chat", "🗣": "chat", "🔥": "flame", "🕌": "mosque", "✅": "checkc", "✔": "checkc",
    "⚠": "alert", "🎬": "film", "🌐": "globe", "🧾": "receipt", "🔔": "bell", "💪": "trophy", "🏆": "trophy", "🤲": "heart", "❤": "heart", "💚": "heart",
    "🌙": "moon", "☀": "sun", "🔊": "volume", "🎵": "volume", "👀": "eye", "✏": "pencil", "📣": "mega", "📢": "mega", "🎧": "headset", "📶": "signal",
    "📖": "book", "📕": "book", "💼": "brief", "🧭": "compass", "📚": "library", "📆": "cal", "📅": "cal", "🗓": "cal", "🎟": "ticket", "💰": "wallet", "💳": "wallet",
    "❓": "help", "▶": "play", "🎁": "gift", "💡": "bulb", "🎤": "mic", "🎯": "target", "⏰": "clock", "⏳": "clock", "🕐": "clock", "📧": "mail", "✉": "mail",
    "📍": "pin", "📋": "note", "🪜": "signal", "🎙": "mic", "🎛": "signal", "🖥": "globe", "💻": "globe", "🔗": "link", "🚀": "rocket", "🛡": "shield"
  };
  var RE = /\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*/gu, FAST = /\p{Extended_Pictographic}/u;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SELECT|TITLE|NOSCRIPT|SVG|CODE|PRE)$/;
  function inject() {
    if (document.getElementById("qsIconSprite")) return;
    var d = document.createElement("div"); d.id = "qsIconSprite"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    var h = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>';
    for (var k in P) h += '<symbol id="qi-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + P[k] + "</symbol>";
    d.innerHTML = h + "</defs></svg>"; document.body.appendChild(d);
    var st = document.createElement("style");
    st.textContent = ".qsi{width:1.15em;height:1.15em;vertical-align:-.2em;display:inline-block;flex:none;margin-inline-end:.3em;pointer-events:none}.qsi:last-child{margin-inline-end:0}";
    document.head.appendChild(st);
  }
  function key(s) { var c = s.replace(/\uFE0F/g, ""); return M[c] || M[Array.from(c)[0]] || ""; }
  function fix(n) {
    if (n.nodeType === 3) {
      var p = n.parentNode; if (!p || SKIP.test(p.nodeName) || (p.isContentEditable)) return;
      var t = n.nodeValue; if (!FAST.test(t)) return;
      RE.lastIndex = 0; var out = null, last = 0, m;
      while ((m = RE.exec(t))) {
        var nx = t.charAt(m.index + m[0].length); if (nx === "\uFE0E") continue;
        var id = key(m[0]); if (!id) continue;
        out = out || document.createDocumentFragment();
        if (m.index > last) out.appendChild(document.createTextNode(t.slice(last, m.index)));
        var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("class", "qsi"); s.setAttribute("aria-hidden", "true");
        var u = document.createElementNS("http://www.w3.org/2000/svg", "use"); u.setAttribute("href", "#qi-" + id); s.appendChild(u); out.appendChild(s);
        last = m.index + m[0].length;
        if (t.charAt(last) === " ") last++;
      }
      if (!out) return;
      if (last < t.length) out.appendChild(document.createTextNode(t.slice(last)));
      p.replaceChild(out, n);
    } else if (n.nodeType === 1 && !SKIP.test(n.nodeName)) {
      var w = document.createTreeWalker(n, 4, null), a = [], x; while ((x = w.nextNode())) { if (FAST.test(x.nodeValue)) a.push(x); }
      a.forEach(fix);
    }
  }
  var q = [], tm = 0;
  function run() { tm = 0; var l = q; q = []; l.forEach(function (n) { if (n.isConnected) fix(n); }); }
  function start() {
    inject(); fix(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.id === "qsIconSprite")) q.push(n); }); if (m.type === "characterData") q.push(m.target); });
      if (!tm) tm = setTimeout(run, 60);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
