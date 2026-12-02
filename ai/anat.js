/* Makharij Anatomy: the real specimen photo with a labelled point on every structure of the mouth, nose and throat,
   chapter pills that zoom in, a tap-card (qari term, role, the letters made there) and a tissue-map slider.
   The idea (points, chapters, inspector card, tissue slider) follows the open-source "anatomy" skill by Nyxera0x (MIT licence).
   Sits on top of the 3D head (MLab3): all letter / word / harakat movement stays exactly the same. */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", BASE = ((document.currentScript && document.currentScript.src) || "").replace(/anat\.js.*$/, "");
  const tx = (o, L) => (o && (o[L] || o.en)) || "";
  const ZL = { jawf: "ا و ي", h1: "ء ه", h2: "ع ح", h3: "غ خ", l1: "ق", l2: "ك", l3: "ج ش ي", l4: "ض", l5: "ل ن ر", l6: "ط د ت", l7: "ص س ز", l8: "ظ ذ ث", s1: "ف", s2: "ب م و", kh: "غُنّة" };
  /* chapters (zoom targets) */
  const GR = {
    lips: { c: "#ff9f5a", ic: "👄", n: { en: "Lips", ur: "ہونٹ", hi: "होंठ" }, f: [650, 292], z: 2.3 },
    teeth: { c: "#fff0b8", ic: "🦷", n: { en: "Teeth & jaw", ur: "دانت اور جبڑا", hi: "दाँत और जबड़ा" }, f: [575, 340], z: 1.8 },
    tongue: { c: "#ff6f8e", ic: "👅", n: { en: "Tongue", ur: "زبان", hi: "ज़बान" }, f: [400, 330], z: 1.7 },
    palate: { c: "#b894ff", ic: "⬆️", n: { en: "Palate", ur: "تالو", hi: "तालू" }, f: [330, 240], z: 1.8 },
    throat: { c: "#4fd0ff", ic: "🗣️", n: { en: "Throat & voice box", ur: "حلق اور آواز کا ڈبہ", hi: "हल्क़ और आवाज़ का डिब्बा" }, f: [140, 540], z: 1.75 },
    nose: { c: "#62e29a", ic: "👃", n: { en: "Nose", ur: "ناک", hi: "नाक" }, f: [540, 130], z: 1.7 }
  };
  /* every point: image coordinates (800 x 800 specimen), zs = zones whose letters are made here, mob = moves with the letter (hidden while a letter plays) */
  const P = [
    { id: "lipU", g: "lips", xy: [685, 255], zs: ["s2"], mob: 1, ar: "الشَّفَةُ العُلْيَا", n: { en: "Upper lip", ur: "اوپر کا ہونٹ", hi: "ऊपर का होंठ" },
      d: { en: "Meets the lower lip for ب م and rounds forward for و.", ur: "ب اور م میں نچلے ہونٹ سے ملتا ہے اور و میں آگے کو گول ہوتا ہے۔", hi: "ب और م में नीचे के होंठ से मिलता है और و में आगे की ओर गोल होता है।" } },
    { id: "lipL", g: "lips", xy: [665, 330], zs: ["s2", "s1"], mob: 1, ar: "الشَّفَةُ السُّفْلَى", n: { en: "Lower lip", ur: "نیچے کا ہونٹ", hi: "नीचे का होंठ" },
      d: { en: "Closes on the upper lip for ب م و. Its inner edge touches the upper front teeth for ف.", ur: "ب م و میں اوپر کے ہونٹ سے بند ہوتا ہے۔ ف میں اس کا اندرونی کنارہ اوپر کے آگے کے دانتوں سے لگتا ہے۔", hi: "ب م و में ऊपर के होंठ से बंद होता है। ف में इसका अंदरूनी किनारा ऊपर के आगे के दाँतों से लगता है।" } },
    { id: "teethU", g: "teeth", xy: [598, 262], zs: ["l8", "l6", "s1"], ar: "الثَّنَايَا العُلْيَا", n: { en: "Upper front teeth", ur: "اوپر کے آگے کے دانت", hi: "ऊपर के आगे के दाँत" },
      d: { en: "The tongue tip touches their edges for ظ ذ ث and their roots for ط د ت. The lower lip touches them for ف.", ur: "ظ ذ ث میں زبان کی نوک ان کے کناروں سے اور ط د ت میں ان کی جڑوں سے لگتی ہے۔ ف میں نچلا ہونٹ ان سے لگتا ہے۔", hi: "ظ ذ ث में ज़बान की नोक इनके किनारों से और ط د ت में इनकी जड़ों से लगती है। ف में नीचे का होंठ इनसे लगता है।" } },
    { id: "teethL", g: "teeth", xy: [592, 326], zs: ["l7"], ar: "الثَّنَايَا السُّفْلَى", n: { en: "Lower front teeth", ur: "نیچے کے آگے کے دانت", hi: "नीचे के आगे के दाँत" },
      d: { en: "The tongue tip rests near them for the whistling letters ص س ز.", ur: "سیٹی والے حروف ص س ز میں زبان کی نوک ان کے قریب رہتی ہے۔", hi: "सीटी वाले हर्फ़ ص س ز में ज़बान की नोक इनके पास रहती है।" } },
    { id: "ridge", g: "teeth", xy: [590, 224], zs: ["l5", "l6"], ar: "اللِّثَة", n: { en: "Gum ridge", ur: "مسوڑھا", hi: "मसूड़ा" },
      d: { en: "The tongue tip touches the gum above the front teeth for ل ن ر.", ur: "ل ن ر میں زبان کی نوک آگے کے دانتوں کے اوپر والے مسوڑھے سے لگتی ہے۔", hi: "ل ن ر में ज़बान की नोक आगे के दाँतों के ऊपर वाले मसूड़े से लगती है।" } },
    { id: "molar", g: "teeth", xy: [535, 256], zs: ["l4"], ar: "الأَضْرَاس", n: { en: "Upper back teeth", ur: "اوپر کی داڑھیں", hi: "ऊपर की दाढ़ें" },
      d: { en: "The side edge of the tongue presses them for ض.", ur: "ض میں زبان کا کنارہ ان پر دبتا ہے۔", hi: "ض में ज़बान का किनारा इन पर दबता है।" } },
    { id: "jaw", g: "teeth", xy: [600, 440], zs: ["jawf"], mob: 1, ar: "الفَكُّ السُّفْلِيّ", n: { en: "Lower jaw", ur: "نچلا جبڑا", hi: "निचला जबड़ा" },
      d: { en: "It drops to open the mouth. The empty space of mouth and throat (Al-Jawf) gives the long ا و ي.", ur: "منہ کھولنے کے لیے نیچے آتا ہے۔ منہ اور حلق کی خالی جگہ (الجوف) سے لمبے ا و ي نکلتے ہیں۔", hi: "मुँह खोलने के लिए नीचे आता है। मुँह और हल्क़ की ख़ाली जगह (अल-जौफ़) से लंबे ا و ي निकलते हैं।" } },
    { id: "tTip", g: "tongue", xy: [562, 306], zs: ["l5", "l6", "l7", "l8"], mob: 1, ar: "طَرَفُ اللِّسَان", n: { en: "Tongue tip", ur: "زبان کی نوک", hi: "ज़बान की नोक" },
      d: { en: "The busiest part: it makes ل ن ر ط د ت ص س ز ظ ذ ث.", ur: "سب سے زیادہ کام کرنے والا حصہ: ل ن ر ط د ت ص س ز ظ ذ ث اسی سے بنتے ہیں۔", hi: "सबसे ज़्यादा काम करने वाला हिस्सा: ل ن ر ط د ت ص س ز ظ ذ ث इसी से बनते हैं।" } },
    { id: "tEdge", g: "tongue", xy: [500, 298], zs: ["l4", "l5"], mob: 1, ar: "حَافَّةُ اللِّسَان", n: { en: "Tongue edge", ur: "زبان کا کنارہ", hi: "ज़बान का किनारा" },
      d: { en: "The side edge presses the upper back teeth for ض and runs along the gum for ل.", ur: "کنارہ ض میں اوپر کی داڑھوں پر دبتا ہے اور ل میں مسوڑھے کے ساتھ لگتا ہے۔", hi: "किनारा ض में ऊपर की दाढ़ों पर दबता है और ل में मसूड़े के साथ लगता है।" } },
    { id: "tMid", g: "tongue", xy: [360, 300], zs: ["l3"], mob: 1, ar: "وَسَطُ اللِّسَان", n: { en: "Middle of the tongue", ur: "زبان کا درمیان", hi: "ज़बान का बीच" },
      d: { en: "It rises to the hard palate for ج ش ي.", ur: "ج ش ي میں سخت تالو کی طرف اٹھتا ہے۔", hi: "ج ش ي में सख़्त तालू की ओर उठता है।" } },
    { id: "tBack", g: "tongue", xy: [245, 365], zs: ["l1", "l2"], mob: 1, ar: "أَقْصَى اللِّسَان", n: { en: "Back of the tongue", ur: "زبان کی جڑ", hi: "ज़बान की जड़" },
      d: { en: "It rises to the soft palate for ق, and a little further forward for ك.", ur: "ق میں نرم تالو کی طرف اٹھتی ہے اور ك میں تھوڑا آگے سے۔", hi: "ق में नर्म तालू की ओर उठती है और ك में थोड़ा आगे से।" } },
    { id: "hard", g: "palate", xy: [420, 180], zs: ["l3"], ar: "الحَنَكُ الأَعْلَى", n: { en: "Hard palate", ur: "سخت تالو", hi: "सख़्त तालू" },
      d: { en: "The bony roof of the mouth. The middle of the tongue meets it for ج ش ي.", ur: "منہ کی ہڈی والی چھت۔ ج ش ي میں زبان کا درمیان اس سے ملتا ہے۔", hi: "मुँह की हड्डी वाली छत। ج ش ي में ज़बान का बीच इससे मिलता है।" } },
    { id: "soft", g: "palate", xy: [205, 228], zs: ["l1", "l2", "kh"], ar: "الحَنَكُ اللَّيِّن", n: { en: "Soft palate", ur: "نرم تالو", hi: "नर्म तालू" },
      d: { en: "The soft roof at the back. ق and ك are made under it. It drops to let air pass through the nose (ghunnah).", ur: "پیچھے کی نرم چھت۔ ق اور ك اس کے نیچے بنتے ہیں۔ غنہ میں یہ نیچے آ کر ہوا کو ناک میں جانے دیتا ہے۔", hi: "पीछे की नर्म छत। ق और ك इसके नीचे बनते हैं। ग़ुन्ना में यह नीचे आकर हवा को नाक में जाने देता है।" } },
    { id: "uvula", g: "palate", xy: [173, 300], zs: ["l1"], ar: "اللَّهَاة", n: { en: "Uvula", ur: "چھوٹی زبان (لھات)", hi: "छोटी जीभ (लहात)" },
      d: { en: "The small hanging tip of the soft palate. The very back of the tongue meets the area beside it for ق.", ur: "نرم تالو کی لٹکتی ہوئی چھوٹی نوک۔ ق میں زبان کی بالکل جڑ اس کے آس پاس لگتی ہے۔", hi: "नर्म तालू की लटकती छोटी नोक। ق में ज़बान की बिल्कुल जड़ इसके आस-पास लगती है।" } },
    { id: "h3", g: "throat", xy: [125, 350], zs: ["h3"], ar: "أَدْنَى الحَلْق", n: { en: "Top of the throat", ur: "حلق کا اوپری حصہ", hi: "हल्क़ का ऊपरी हिस्सा" },
      d: { en: "The part of the throat nearest the mouth: the source of غ and خ.", ur: "حلق کا منہ سے قریب ترین حصہ: غ اور خ یہیں سے نکلتے ہیں۔", hi: "हल्क़ का मुँह के सबसे पास का हिस्सा: غ और خ यहीं से निकलते हैं।" } },
    { id: "h2", g: "throat", xy: [120, 430], zs: ["h2"], ar: "وَسَطُ الحَلْق", n: { en: "Middle of the throat", ur: "حلق کا درمیان", hi: "हल्क़ का बीच" },
      d: { en: "The middle of the throat: the source of ع and ح.", ur: "حلق کا درمیان: ع اور ح یہیں سے نکلتے ہیں۔", hi: "हल्क़ का बीच: ع और ح यहीं से निकलते हैं।" } },
    { id: "h1", g: "throat", xy: [112, 510], zs: ["h1"], ar: "أَقْصَى الحَلْق", n: { en: "Deepest throat", ur: "حلق کی گہرائی", hi: "हल्क़ की गहराई" },
      d: { en: "The deepest part of the throat, just above the voice box: the source of ء and ه.", ur: "حلق کا سب سے گہرا حصہ، آواز کے ڈبے سے ذرا اوپر: ء اور ه یہیں سے نکلتے ہیں۔", hi: "हल्क़ का सबसे गहरा हिस्सा, आवाज़ के डिब्बे से ज़रा ऊपर: ء और ه यहीं से निकलते हैं।" } },
    { id: "epi", g: "throat", xy: [160, 470], zs: [], ar: "لِسَانُ المِزْمَار", n: { en: "Epiglottis", ur: "ایپی گلوٹِس (سانس کا ڈھکن)", hi: "एपिग्लॉटिस (साँस का ढक्कन)" },
      d: { en: "A leaf-shaped flap that covers the windpipe while swallowing. It is not a makhraj, but it sits right below the deepest throat.", ur: "پتے کی شکل کا ڈھکن جو نگلتے وقت سانس کی نالی کو ڈھانپ دیتا ہے۔ یہ مخرج نہیں، مگر حلق کی گہرائی کے بالکل نیچے ہے۔", hi: "पत्ते की शक्ल का ढक्कन जो निगलते वक़्त साँस की नली को ढक देता है। यह मख़रज नहीं, मगर हल्क़ की गहराई के ठीक नीचे है।" } },
    { id: "cords", g: "throat", xy: [135, 622], zs: ["h1"], ar: "الوَتَرَانِ الصَّوْتِيَّان", n: { en: "Vocal folds (voice box)", ur: "آواز کی ڈوریاں", hi: "आवाज़ की डोरियाँ" },
      d: { en: "They vibrate for every voiced letter (jahr) and stay open and quiet for whispered ones (hams).", ur: "ہر آواز دار حرف (جہر) میں یہ تھرتھراتی ہیں اور سرگوشی والے حروف (ہمس) میں کھلی اور خاموش رہتی ہیں۔", hi: "हर आवाज़दार हर्फ़ (जहर) में ये काँपती हैं और फुसफुसाहट वाले हर्फ़ (हम्स) में खुली और ख़ामोश रहती हैं।" } },
    { id: "trachea", g: "throat", xy: [125, 775], zs: [], ar: "القَصَبَةُ الهَوَائِيَّة", n: { en: "Windpipe", ur: "سانس کی نالی", hi: "साँस की नली" },
      d: { en: "The air from the lungs rises through it. Every sound of the Quran rides on this breath.", ur: "پھیپھڑوں کی ہوا اسی سے اوپر آتی ہے۔ قرآن کی ہر آواز اسی سانس پر سوار ہوتی ہے۔", hi: "फेफड़ों की हवा इसी से ऊपर आती है। क़ुरआन की हर आवाज़ इसी साँस पर सवार होती है।" } },
    { id: "nasal", g: "nose", xy: [420, 95], zs: ["kh"], ar: "الخَيْشُوم", n: { en: "Nasal cavity", ur: "ناک کا اندرونی حصہ", hi: "नाक का अंदरूनी हिस्सा" },
      d: { en: "The passage behind the nose that gives the nasal hum (ghunnah) of ن and م.", ur: "ناک کے پیچھے کا راستہ جس سے ن اور م کا غنہ نکلتا ہے۔", hi: "नाक के पीछे का रास्ता जिससे ن और م का ग़ुन्ना निकलता है।" } },
    { id: "nostril", g: "nose", xy: [727, 122], zs: [], ar: "الأَنْف", n: { en: "Nose", ur: "ناک", hi: "नाक" },
      d: { en: "The ghunnah air leaves through the nose. Hold the nose shut and the nasal hum stops.", ur: "غنہ کی ہوا ناک سے باہر نکلتی ہے۔ ناک بند کرو تو غنہ رک جاتا ہے۔", hi: "ग़ुन्ना की हवा नाक से बाहर निकलती है। नाक बंद करो तो ग़ुन्ना रुक जाता है।" } }
  ];
  /* which points belong to which zone (what lights up while a letter plays) */
  const ZA = { jawf: ["jaw"], h1: ["h1", "cords"], h2: ["h2"], h3: ["h3"], l1: ["tBack", "soft", "uvula"], l2: ["tBack", "soft"], l3: ["tMid", "hard"], l4: ["tEdge", "molar"], l5: ["tTip", "ridge"], l6: ["tTip", "teethU", "ridge"], l7: ["tTip", "teethL"], l8: ["tTip", "teethU"], s1: ["lipL", "teethU"], s2: ["lipU", "lipL"], kh: ["nasal", "soft"] };
  /* tissue map (specimen coordinates) */
  const TIS = {
    muscle: { c: "#ff5a7a", n: { en: "Muscle (tongue, lips, soft palate)", ur: "پٹھے (زبان، ہونٹ، نرم تالو)", hi: "मांसपेशी (ज़बान, होंठ, नर्म तालू)" } },
    bone: { c: "#ffc247", n: { en: "Bone", ur: "ہڈی", hi: "हड्डी" } },
    teeth: { c: "#ffffff", n: { en: "Teeth", ur: "دانت", hi: "दाँत" } },
    cart: { c: "#6fb6ff", n: { en: "Cartilage & windpipe", ur: "کرکری ہڈی اور سانس کی نالی", hi: "उपास्थि और साँस की नली" } },
    air: { c: "#3ee0c0", n: { en: "Air passage", ur: "ہوا کا راستہ", hi: "हवा का रास्ता" } }
  };
  const TP = [
    ["air", "265,60 330,10 520,2 610,40 640,100 622,152 540,170 400,158 290,150"],
    ["air", "100,300 165,300 178,420 160,520 110,545 92,420"],
    ["bone", "250,205 280,175 330,162 400,158 480,160 540,170 585,190 615,215 600,222 540,202 470,197 400,198 330,205 270,222"],
    ["bone", "300,525 400,548 500,545 540,535 570,515 592,470 600,420 603,372 580,390 572,425 555,465 520,498 470,505 400,500 300,508"],
    ["teeth", "562,238 596,230 632,233 636,290 600,294 566,282"],
    ["teeth", "569,306 596,301 624,303 620,346 594,350 573,342"],
    ["cart", "143,400 163,404 205,500 217,600 200,626 188,500 152,424"],
    ["cart", "70,540 92,520 106,640 92,720 70,700"],
    ["cart", "96,730 178,730 178,800 96,800"]
  ];
  const UI = {
    all: { en: "All", ur: "سب", hi: "सब" },
    letters: { en: "Letters made here — tap to hear", ur: "یہاں سے بننے والے حروف — سننے کے لیے دباؤ", hi: "यहाँ से बनने वाले हर्फ़ — सुनने के लिए दबाओ" },
    none: { en: "Not a makhraj itself — it helps the sound.", ur: "یہ خود مخرج نہیں، آواز میں مدد کرتا ہے۔", hi: "यह ख़ुद मख़रज नहीं, आवाज़ में मदद करता है।" },
    spec: { en: "Specimen", ur: "اصل تصویر", hi: "असली तस्वीर" },
    map: { en: "Tissue map", ur: "ٹشو نقشہ", hi: "टिशू नक़्शा" },
    tip: { en: "Tap a point to learn it", ur: "کسی نقطے کو دباؤ", hi: "किसी बिंदु को दबाओ" },
    now: { en: "Working now", ur: "ابھی کام میں", hi: "अभी काम में" }
  };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const svgEl = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); return e; };
  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  function ok() { return !!(window.MLab3 && MLab3.ok()); }

  function Lab(sv, lang) {
    let L = lang || "en";
    const par = sv.parentNode, base = MLab3.Lab(sv, lang), wrap = par.querySelector(".ml3"), fig = wrap && wrap.closest(".mlab");
    try { base.labels(false, lang); } catch (e) {}                                                 /* the points replace the old part-name bubbles */
    if (!wrap) return base;
    const ov = svgEl("svg", { viewBox: "0 0 800 800", class: "ml3o ana" }); wrap.appendChild(ov);
    ov.innerHTML = `<defs><clipPath id="anclip"><rect id="anclipr" x="0" y="0" width="0" height="800"/></clipPath>
      <filter id="angl" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <g id="antis" clip-path="url(#anclip)" style="display:none"></g>
      <g id="andv" style="display:none"><line id="andl" x1="0" y1="0" x2="0" y2="800" stroke="#fff" stroke-width="3" opacity=".85"/><g id="anhd" class="anhd" style="cursor:ew-resize"><circle r="26" fill="#0d1822" stroke="#fff" stroke-width="3"/><path d="M-9,-7 L-16,0 L-9,7 M9,-7 L16,0 L9,7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>
      <g id="anpts"></g><g id="antags"></g>`;
    const q = id => ov.querySelector("#" + id);
    let sel = null, chap = null, act = null, play = false, show = true, tissue = 0, dead = false;
    const gP = q("anpts"), gT = q("antags"), tis = q("antis");

    /* ----- points ----- */
    P.forEach((p, i) => { const g = svgEl("g", { class: "anpt", "data-id": p.id, transform: `translate(${p.xy[0]} ${p.xy[1]})`, tabindex: "0", role: "button" });
      g.innerHTML = `<circle r="34" fill="transparent"/><circle class="anring" r="25" fill="none" stroke="${GR[p.g].c}" stroke-width="3"/><circle class="andot" r="16" fill="${GR[p.g].c}" stroke="#0a0f16" stroke-width="3"/><text class="annum" y="7" text-anchor="middle">${i + 1}</text>`;
      g.addEventListener("click", e => { e.stopPropagation(); pick(p.id); }); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(p.id); } }); gP.appendChild(g); });
    const pts = () => [...gP.children];

    /* ----- camera (same transform the word mode uses) ----- */
    let zm = 1;
    function cam(z, f) { zm = z || 1; const s = z || 1, tx0 = z ? Math.min(0, Math.max(1 - s, .5 - f[0] / 800 * s)) : 0, ty0 = z ? Math.min(0, Math.max(1 - s, .5 - f[1] / 800 * s)) : 0;
      [...wrap.querySelectorAll(".ml3c,.ml3o")].forEach(e => e.style.transform = z ? `translate(${tx0 * 100}%,${ty0 * 100}%) scale(${s})` : ""); }

    /* ----- drawing the current state ----- */
    function tagFor(p) { const t = tx(p.n, L), w = Math.max(80, t.length * (L === "en" ? 13 : 15) + 30), right = p.xy[0] < 470, k2 = zm > 1 ? 1.05 / zm : 1, off = 24 * (zm > 1 ? 1 / Math.sqrt(zm) : 1) / k2 + 10, x = right ? off : -off - w;
      const g = svgEl("g", { class: "antag", transform: `translate(${p.xy[0]} ${p.xy[1]}) scale(${k2})` });
      g.innerHTML = `<rect x="${x}" y="-19" width="${w}" height="38" rx="19" fill="#0d1822" fill-opacity=".9" stroke="${GR[p.g].c}" stroke-width="2.5"/><text x="${x + w / 2}" y="8" text-anchor="middle" fill="#fff"${L === "ur" ? ' direction="rtl"' : ""}>${t}</text>`; return g; }
    function render() {
      const onSet = new Set(act || []);
      pts().forEach((g, i) => { const p = P[i], isSel = sel === p.id, inCh = !chap || chap === p.g, isAct = onSet.has(p.id);
        g.setAttribute("transform", `translate(${p.xy[0]} ${p.xy[1]}) scale(${zm > 1 ? 1 / Math.sqrt(zm) : 1})`); g.classList.toggle("sel", isSel); g.classList.toggle("dim", !inCh && !isSel); g.classList.toggle("act", isAct);
        g.style.opacity = !show ? 0 : play && p.mob ? 0 : inCh || isSel ? 1 : .3; g.style.pointerEvents = show && !(play && p.mob) ? "auto" : "none"; });
      gT.innerHTML = ""; if (show && !play) P.forEach(p => { if (sel === p.id || (chap && chap === p.g)) gT.appendChild(tagFor(p)); });
      if (show && play && act) act.forEach(id => { const p = P.find(x => x.id === id); if (p && !p.mob) gT.appendChild(tagFor(p)); });
      tis.style.opacity = play ? 0 : 1; q("andv").style.opacity = play ? 0 : 1;
      if (panel) { $$(".anpill", panel).forEach(b => b.classList.toggle("on", (b.dataset.g || "") === (chap || ""))); }
    }
    const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

    /* ----- panel (chapters + slider) and card ----- */
    const panel = el("div", "anp");
    panel.innerHTML = `<div class="anch"><button class="anpill on" data-g="">🩻 ${tx(UI.all, L)}</button>${Object.entries(GR).map(([k, g]) => `<button class="anpill" data-g="${k}"><i style="background:${g.c}"></i>${g.ic} ${tx(g.n, L)}</button>`).join("")}</div>
      <label class="anr"><span>${tx(UI.spec, L)}</span><input type="range" min="0" max="100" value="0" aria-label="${tx(UI.map, L)}"><span>${tx(UI.map, L)}</span></label>
      <div class="anleg" hidden>${Object.values(TIS).map(t => `<span><i style="background:${t.c}"></i>${tx(t.n, L)}</span>`).join("")}</div>`;
    wrap.after(panel);
    const card = el("div", "anc"); card.innerHTML = `<div class="anh0">📍 ${tx(UI.tip, L)}</div>`;
    const cap = fig && fig.querySelector(".mlcap"); if (cap) cap.after(card); else panel.appendChild(card);
    panel.querySelector(".anch").addEventListener("click", e => { const b = e.target.closest(".anpill"); if (!b) return; focus(b.dataset.g || null); });
    const rng = panel.querySelector("input"), leg = panel.querySelector(".anleg");
    rng.addEventListener("input", () => setTissue(+rng.value / 100));

    function focus(g) { if (g && g === chap) g = null; chap = g; sel = null; act = null; if (chap) cam(GR[chap].z, GR[chap].f); else cam(0); render(); if (!chap) card.innerHTML = `<div class="anh0">📍 ${tx(UI.tip, L)}</div>`; }
    function letterBtns(zs) { const seen = new Set(); let h = ""; zs.forEach(z => String(ZL[z] || "").split(" ").forEach(c => { if (!c || seen.has(c + z)) return; seen.add(c + z); h += `<button class="anlb ar" data-c="${c}" data-z="${z}">${c}</button>`; })); return h; }
    function pick(id) { const p = P.find(x => x.id === id); if (!p) return; sel = id; act = null;
      const g = GR[p.g]; card.innerHTML = `<div class="anh"><i class="and" style="background:${g.c}">${P.indexOf(p) + 1}</i><b class="anar ar">${p.ar}</b><span class="ann">${tx(p.n, L)}</span><button class="anx" aria-label="close">✕</button></div>
        <p class="and2">${tx(p.d, L)}</p>${p.zs.length ? `<small class="anls">${tx(UI.letters, L)}</small><div class="anl">${letterBtns(p.zs)}</div>` : `<p class="annone">${tx(UI.none, L)}</p>`}`;
      card.querySelector(".anx").onclick = () => { sel = null; card.innerHTML = `<div class="anh0">📍 ${tx(UI.tip, L)}</div>`; render(); };
      card.querySelectorAll(".anlb").forEach(b => b.onclick = () => wrap.dispatchEvent(new CustomEvent("mlletter", { detail: { c: b.dataset.c, z: b.dataset.z }, bubbles: true })));
      render(); wrap.dispatchEvent(new CustomEvent("mlstruct", { detail: { id: p.id, zs: p.zs }, bubbles: true }));
      /* on a phone the picture is pinned to the top: bring the card up just under it */
      try { const mw = wrap.closest(".mlwrap"); if (mw && getComputedStyle(mw).position === "sticky") { const wb = mw.getBoundingClientRect().bottom, ct = card.getBoundingClientRect(); if (ct.top < wb || ct.bottom > innerHeight) window.scrollBy({ top: ct.top - wb - 8, behavior: "smooth" }); } } catch (e) {} }

    /* ----- tissue map ----- */
    let tisReady = false;
    function buildTissue() { if (tisReady) return; tisReady = true;
      TP.forEach(([k, pts]) => tis.appendChild(svgEl("polygon", { points: pts, fill: TIS[k].c, "fill-opacity": ".55", stroke: TIS[k].c, "stroke-width": "2", "stroke-opacity": ".9", "stroke-linejoin": "round" })));
      load(BASE + "mk/mkm.png").then(im => { if (dead) return; const c = document.createElement("canvas"); c.width = c.height = 800; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 800, 800);
        const d = x.getImageData(0, 0, 800, 800), a = d.data; for (let i = 0; i < a.length; i += 4) { const m = Math.max(a[i], a[i + 1], a[i + 2]); a[i] = 255; a[i + 1] = 90; a[i + 2] = 122; a[i + 3] = m > 24 ? Math.min(165, m * .65) : 0; }
        x.putImageData(d, 0, 0); const img = svgEl("image", { x: 0, y: 0, width: 800, height: 800, preserveAspectRatio: "none" }); img.setAttribute("href", c.toDataURL()); tis.appendChild(img); }).catch(() => {}); }
    function setTissue(v) { tissue = v; if (v > 0) buildTissue(); q("antis").style.display = v > 0 ? "" : "none"; q("andv").style.display = v > 0 ? "" : "none"; leg.hidden = !(v > 0);
      q("anclipr").setAttribute("width", v * 800); q("andl").setAttribute("x1", v * 800); q("andl").setAttribute("x2", v * 800); q("anhd").setAttribute("transform", `translate(${v * 800} 400)`); rng.value = Math.round(v * 100); }
    { const h = q("anhd"); let drag = false; const mv = e => { if (!drag) return; const r = ov.getBoundingClientRect(); setTissue(Math.max(.02, Math.min(1, (e.clientX - r.left) / r.width))); };
      h.addEventListener("pointerdown", e => { drag = true; try { h.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); }); h.addEventListener("pointermove", mv); h.addEventListener("pointerup", () => drag = false); h.addEventListener("pointercancel", () => drag = false); }

    /* ----- follow the lesson: what is working right now ----- */
    function now(zone) { play = !!zone; act = zone && ZA[zone] ? ZA[zone].slice() : null; if (zone) { sel = null; if (chap) { chap = null; cam(0); }
        const names = (act || []).map(id => P.find(p => p.id === id)).filter(Boolean);
        card.innerHTML = `<div class="anh0 live">🔊 ${tx(UI.now, L)}: ${names.map(p => `<b>${tx(p.n, L)}</b> <span class="ar">${p.ar}</span>`).join(" · ")}</div>`; }
      render(); }
    const wrapP = k => (...a) => { if (k === "to") now(a[1]); else if (k === "rest") { play = false; act = null; card.innerHTML = `<div class="anh0">📍 ${tx(UI.tip, L)}</div>`; render(); } else { play = true; act = null; render(); }
      const r = base[k](...a); if (k !== "to" && k !== "rest" && r && r.then) r.then(() => { play = false; render(); }); return r; };
    render(); setTissue(0);
    return {
      to: wrapP("to"), rest: wrapP("rest"), flow: wrapP("flow"), speak: wrapP("speak"),
      labels(on, lg) { show = !!on; if (lg && lg !== L) L = lg; try { base.labels(false, lg); } catch (e) {} render(); },
      at: base.at,
      destroy() { dead = true; try { panel.remove(); card.remove(); } catch (e) {} base.destroy && base.destroy(); }
    };
  }
  window.MLabAnat = { Lab, ok };
})();
