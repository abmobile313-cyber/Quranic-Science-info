/* ===== Quranic Science Learning App ("My App"): a full-screen student app inside the website and the Android app.
   Same login, same Firebase data, so anything done in the app shows on the website and the other way round, instantly.
   Tabs: Home (next class, streak, goals, progress), Classes (live room + recordings), Tests (practice tests + analysis),
   Offline (saved lessons and tests), Me (badges, streak calendar, certificates, receipts). ===== */
(() => {
"use strict";
const LSg = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const LSs = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const U = () => (typeof AUTH !== "undefined" && AUTH.user) || null;
const FB = () => typeof AUTH !== "undefined" && AUTH.mode === "firebase" && AUTH.fb && AUTH.fb.db;
const OWN = () => { try { return isOwner(); } catch (e) { return false; } };
const E = s => { try { return esc(s); } catch (e) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); } };
const T = s => typeof s === "string" ? s : (s && (s[(typeof LG !== "undefined" && (LG === "ur" || LG === "ar")) ? LG : "en"] || s.en || s.ur || s.ar)) || "";
const say = m => { const r = document.getElementById("qhApp"); if (r && r.classList.contains("on")) { let t = r.querySelector(".qh-toast"); if (!t) { t = document.createElement("div"); t.className = "qh-toast"; t.setAttribute("role", "status"); r.appendChild(t); } t.textContent = (typeof L === "function" ? L(m) : m); t.classList.remove("show"); void t.offsetWidth; t.classList.add("show"); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2800); return; } try { toast(m); } catch (e) {} };
const snd = k => { try { play(k); } catch (e) {} };
const IS_APP = /QSApp\//.test(navigator.userAgent) || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
const LITE = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4 && /Android/.test(navigator.userAgent));
const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ymd = d => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const DAY = 864e5;
const COURSES = () => ((DATA.learn || {}).courses || []);
const myCourses = () => COURSES().map((c, i) => ({ c, i })).filter(x => { try { return unlocked(x.c); } catch (e) { return false; } });
/* AI courses (Nov 2026): a student who bought only an AI course has no live class, so the app must still open and list those lessons */
const AIK = { tajweed: { n: "Tajweed with AI Ustad", ic: "📖", url: "/ai/#tajweed", keys: ["ai-tajweed", "ai-tajweed-arabic-combo", "ai-tajweed-full", "ai-combo-full", "ai-tajweed-live", "ai-combo-live"] },
  arabic: { n: "Arabic with AI Ustad", ic: "🕋", url: "/ai/#arabic", keys: ["ai-arabic", "ai-tajweed-arabic-combo", "ai-arabic-full", "ai-combo-full", "ai-arabic-live", "ai-combo-live"] },
  editing: { n: "Video Editing with AI Teacher", ic: "🎬", url: "/creator/#editing", keys: ["ai-video-editing", "ai-video-editing-full", "ai-creator", "ai-creator-full", "ai-video-editing-live", "ai-creator-live"] },
  content: { n: "Content Creation with AI Teacher", ic: "📱", url: "/creator/#content", keys: ["ai-content-creation", "ai-content-creation-full", "ai-creator", "ai-creator-full", "ai-content-creation-live", "ai-creator-live"] },
  design: { n: "Graphic Design with AI Teacher", ic: "🎨", url: "/creator/#design", keys: ["ai-creator", "ai-creator-full", "ai-creator-live"] } };
const aiMine = () => { const u = U(); if (!u) return []; const own = OWN(), a = u.access || {}; return Object.keys(AIK).filter(k => own || AIK[k].keys.some(x => a[x] === true)).map(k => Object.assign({ k }, AIK[k])); };
const aiHTML = i0 => { const a = aiMine(); if (!a.length) return ""; return `<section class="rv" style="--i:${i0}"><h3 class="qh-h">${L("My AI classes")}</h3><div class="qh-aig">${a.map(c => `<button class="qh-card qh-ai" data-ai="${E(c.url)}"><span class="qh-aiic">${c.ic}</span><span class="qh-aitx"><b>${L(c.n)}</b><small class="qh-mut">${L("Daily lessons · voice · practice · questions")}</small></span><span class="qh-aigo">${L("Continue")} ›</span></button>`).join("")}</div></section>`; };
const HOLIDAY = () => { const h = +((DATA.learn || {}).weeklyHoliday ?? ((DATA.edu || {}).weeklyHoliday) ?? 0); return h >= 0 && h <= 6 ? h : 0; };
const kid = k => k.id || classKey(k);
const tm = k => { try { return classTime(k); } catch (e) { return null; } };
const zoomOf = k => k.zoom || k.link || "";


/* ---------- languages: English, اردو, हिन्दी, العربية (chosen on the first screen, changeable in Me) ---------- */
const I18N = {"Class brief": ["کلاس کا خلاصہ", "क्लास का सार", "ملخص الحصة"], "First batch": ["پہلا بیچ", "पहला बैच", "الدفعة الأولى"], "Classes start on 1 January": ["کلاسیں 1 جنوری سے شروع", "क्लासें 1 जनवरी से शुरू", "تبدأ الدروس في 1 يناير"], "Your teacher, class time and Zoom link appear here before the first class. You get a reminder 30 minutes before.": ["پہلی کلاس سے پہلے آپ کے استاد، کلاس کا وقت اور زوم لنک یہاں آ جائیں گے۔ 30 منٹ پہلے یاد دہانی ملے گی۔", "पहली क्लास से पहले आपके उस्ताद, क्लास का वक़्त और ज़ूम लिंक यहाँ आ जाएँगे। 30 मिनट पहले याद-दहानी मिलेगी।", "سيظهر هنا معلّمك ووقت الدرس ورابط Zoom قبل الدرس الأول، ويصلك تذكير قبل 30 دقيقة."], "Recording": ["ریکارڈنگ", "रिकॉर्डिंग", "التسجيل"], "Your progress is low": ["آپ کی پیش رفت کم ہے", "आपकी प्रगति कम है", "تقدّمك منخفض"], "You could not pass the class questions after 2 attempts. Message your teacher – they will explain and open your next class.": ["آپ 2 کوششوں کے بعد بھی کلاس کے سوال پاس نہیں کر سکے۔ اپنے استاد کو میسج کریں – وہ سمجھا کر آپ کی اگلی کلاس کھول دیں گے۔", "आप 2 कोशिशों के बाद भी क्लास के सवाल पास नहीं कर सके। अपने उस्ताद को मैसेज करें – वो समझाकर आपकी अगली क्लास खोल देंगे।", "لم تتمكّن من اجتياز أسئلة الدرس بعد محاولتين. راسل معلّمك – سيشرح لك ويفتح درسك التالي."], "Message my teacher": ["اپنے استاد کو میسج کریں", "अपने उस्ताद को मैसेज करें", "راسل معلّمي"], "🔒 Pass the 3 questions of the previous class first": ["🔒 پہلے پچھلی کلاس کے 3 سوالوں کے جواب دیں", "🔒 पहले पिछली क्लास के 3 सवालों के जवाब दें", "🔒 أجب أولًا عن الأسئلة الثلاثة للدرس السابق"], "App": ["ایپ", "ऐप", "التطبيق"], "Learning app": ["لرننگ ایپ", "लर्निंग ऐप", "تطبيق التعلّم"], "Student": ["طالب علم", "स्टूडेंट", "طالب"], "Student app": ["طالب علم ایپ", "स्टूडेंट ऐप", "تطبيق الطالب"], "Teacher": ["استاد", "उस्ताद", "المعلّم"], "Owner": ["مالک", "मालिक", "المالك"], "Home": ["ہوم", "होम", "الرئيسية"], "Classes": ["کلاسیں", "क्लासें", "الدروس"], "Tests": ["ٹیسٹ", "टेस्ट", "الاختبارات"], "Offline": ["آف لائن", "ऑफ़लाइन", "بلا إنترنت"], "Me": ["میں", "मैं", "حسابي"], "My class": ["میری کلاس", "मेरी क्लास", "صفّي"], "Doubts": ["سوالات", "सवालात", "الأسئلة"], "Namaz": ["نماز", "नमाज़", "الصلاة"], "Could not load. Please check your internet and try again.": ["لوڈ نہیں ہو سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔", "लोड नहीं हो सका। इंटरनेट देखकर दोबारा कोशिश करें।", "تعذّر التحميل. تحقّق من الإنترنت وحاول مرة أخرى."], "Live now": ["ابھی لائیو", "अभी लाइव", "مباشر الآن"], "Now": ["ابھی", "अभी", "الآن"], "Ilm Jo Soch Badal De": ["علم جو سوچ بدل دے", "इल्म जो सोच बदल दे", "علمٌ يغيّر طريقة التفكير"], "Live Tajweed, Arabic and AI classes · tests · offline lessons · namaz times": ["تجوید، عربی اور AI کی لائیو کلاسیں · ٹیسٹ · آف لائن اسباق · نماز کے اوقات", "तजवीद, अरबी और AI की लाइव क्लासें · टेस्ट · ऑफ़लाइन सबक़ · नमाज़ के वक़्त", "دروس مباشرة في التجويد والعربية والذكاء الاصطناعي · اختبارات · دروس بلا إنترنت · مواقيت الصلاة"], "🔒 This app is only for enrolled students and teachers of Quranic Science.": ["🔒 یہ ایپ صرف قرآنک سائنس کے داخل شدہ طلبہ اور اساتذہ کے لیے ہے۔", "🔒 यह ऐप सिर्फ़ क़ुरानिक साइंस के दाख़िल स्टूडेंट्स और उस्तादों के लिए है।", "🔒 هذا التطبيق للطلاب المسجّلين ومعلّمي قرآنك ساينس فقط."], "I am a student": ["میں طالب علم ہوں", "मैं स्टूडेंट हूँ", "أنا طالب"], "Login with Google, that’s all": ["گوگل لاگ اِن + آپ کا اسٹوڈنٹ کوڈ", "गूगल लॉगिन + आपका स्टूडेंट कोड", "دخول Google + رمز الطالب"], "I am a teacher": ["میں استاد ہوں", "मैं उस्ताद हूँ", "أنا معلّم"], "Google login + your teacher code": ["گوگل لاگ اِن + آپ کا ٹیچر کوڈ", "गूगल लॉगिन + आपका टीचर कोड", "دخول Google + رمز المعلّم"], "Not a student yet? Join a course on our website, then you get your code on WhatsApp.": ["ابھی طالب علم نہیں؟ ویب سائٹ پر کورس جوائن کریں، پھر آپ کا کوڈ واٹس ایپ پر آئے گا۔", "अभी स्टूडेंट नहीं? वेबसाइट पर कोर्स जॉइन करें, फिर आपका कोड व्हाट्सऐप पर आएगा।", "لست طالبًا بعد؟ سجّل في دورة على موقعنا، وسيصلك رمزك على واتساب."], "👀 Just looking? Try a sample login": ["👀 صرف دیکھنا ہے؟ نمونہ لاگ اِن آزمائیں", "👀 सिर्फ़ देखना है? सैंपल लॉगिन आज़माएँ", "👀 تريد التجربة فقط؟ جرّب دخولًا تجريبيًا"], "Sample student": ["نمونہ طالب علم", "सैंपल स्टूडेंट", "طالب تجريبي"], "Sample teacher": ["نمونہ استاد", "सैंपल उस्ताद", "معلّم تجريبي"], "Join a course": ["کورس جوائن کریں", "कोर्स जॉइन करें", "سجّل في دورة"], "Quran & science videos": ["قرآن اور سائنس ویڈیوز", "क़ुरान और साइंस वीडियो", "فيديوهات القرآن والعلم"], "Choose your language": ["اپنی زبان چنیں", "अपनी ज़बान चुनें", "اختر لغتك"], "Language": ["زبان", "ज़बान", "اللغة"], "You can change it any time in Me.": ["آپ اسے کبھی بھی \"میں\" میں بدل سکتے ہیں۔", "आप इसे कभी भी \"मैं\" में बदल सकते हैं।", "يمكنك تغييرها في أي وقت من \"حسابي\"."], "Fajr": ["فجر", "फ़ज्र", "الفجر"], "Sunrise": ["طلوع", "तुलू", "الشروق"], "Dhuhr": ["ظہر", "ज़ुहर", "الظهر"], "Asr": ["عصر", "अस्र", "العصر"], "Maghrib": ["مغرب", "मग़रिब", "المغرب"], "Isha": ["عشاء", "इशा", "العشاء"], "🕌 Next namaz": ["🕌 اگلی نماز", "🕌 अगली नमाज़", "🕌 الصلاة القادمة"], "Namaz times": ["نماز کے اوقات", "नमाज़ के वक़्त", "مواقيت الصلاة"], "Could not load namaz times. Please check your internet.": ["نماز کے اوقات لوڈ نہیں ہو سکے۔ انٹرنیٹ دیکھیں۔", "नमाज़ के वक़्त लोड नहीं हो सके। इंटरनेट देखें।", "تعذّر تحميل مواقيت الصلاة. تحقّق من الإنترنت."], "Times by Aladhan (Karachi method). Change Hanafi / Shafi'i Asr in the website's Namaz section.": ["اوقات: الاذان (کراچی طریقہ)۔ حنفی / شافعی عصر ویب سائٹ کے نماز سیکشن میں بدلیں۔", "वक़्त: अलअज़ान (कराची तरीक़ा)। हनफ़ी / शाफ़ई अस्र वेबसाइट के नमाज़ सेक्शन में बदलें।", "المواقيت من Aladhan (طريقة كراتشي). غيّر عصر الحنفي / الشافعي من قسم الصلاة في الموقع."], "Assalamu Alaikum": ["السلام علیکم", "अस्सलामु अलैकुम", "السلام عليكم"], "👨‍🏫 Teacher code": ["👨‍🏫 ٹیچر کوڈ", "👨‍🏫 टीचर कोड", "👨‍🏫 رمز المعلّم"], "Enter the teacher code the owner sent you on WhatsApp, with your mobile number. Only once on this phone.": ["مالک کا واٹس ایپ پر بھیجا ہوا ٹیچر کوڈ اور اپنا موبائل نمبر ڈالیں۔ اس فون پر صرف ایک بار۔", "मालिक का व्हाट्सऐप पर भेजा हुआ टीचर कोड और अपना मोबाइल नंबर डालें। इस फ़ोन पर सिर्फ़ एक बार।", "أدخل رمز المعلّم الذي أرسله المالك على واتساب مع رقم جوالك. مرة واحدة فقط على هذا الهاتف."], "Enter teacher code": ["ٹیچر کوڈ ڈالیں", "टीचर कोड डालें", "أدخل رمز المعلّم"], "This app is for enrolled students": ["یہ ایپ داخل شدہ طلبہ کے لیے ہے", "यह ऐप दाख़िल स्टूडेंट्स के लिए है", "هذا التطبيق للطلاب المسجّلين"], "We could not find a paid course on this Google account. Join a course on our website. After your fee is confirmed, log in here with the same Google account. Your classes open by themselves.": ["اس گوگل اکاؤنٹ پر کوئی ادا شدہ کورس نہیں ملا۔ ویب سائٹ پر کورس جوائن کریں۔ فیس کی تصدیق کے بعد آپ کا اسٹوڈنٹ کوڈ واٹس ایپ پر آئے گا، پھر یہاں لاگ اِن کریں۔", "इस गूगल अकाउंट पर कोई पेड कोर्स नहीं मिला। वेबसाइट पर कोर्स जॉइन करें। फ़ीस की तसदीक़ के बाद आपका स्टूडेंट कोड व्हाट्सऐप पर आएगा, फिर यहाँ लॉगिन करें।", "لم نجد دورة مدفوعة على حساب Google هذا. سجّل في دورة على موقعنا، وبعد تأكيد الرسوم يصلك رمز الطالب على واتساب، ثم سجّل الدخول هنا."], "Use another Google account": ["دوسرا گوگل اکاؤنٹ استعمال کریں", "दूसरा गूगल अकाउंट इस्तेमाल करें", "استخدم حساب Google آخر"], "Teacher? Ask the owner to add your Gmail.": ["استاد ہیں؟ مالک سے اپنا جی میل شامل کروائیں۔", "उस्ताद हैं? मालिक से अपना जीमेल जुड़वाएँ।", "معلّم؟ اطلب من المالك إضافة بريدك Gmail."], "Enter your teacher code": ["اپنا ٹیچر کوڈ ڈالیں", "अपना टीचर कोड डालें", "أدخل رمز المعلّم"], "👨‍🎓 Your student code": ["👨‍🎓 آپ کا اسٹوڈنٹ کوڈ", "👨‍🎓 आपका स्टूडेंट कोड", "👨‍🎓 رمز الطالب"], "Type the student code from your WhatsApp message (for example ABC123E or ABC123E-TAJ). Only once on this phone.": ["واٹس ایپ میسج والا اسٹوڈنٹ کوڈ لکھیں (مثلاً ABC123E یا ABC123E-TAJ)۔ اس فون پر صرف ایک بار۔", "व्हाट्सऐप मैसेज वाला स्टूडेंट कोड लिखें (जैसे ABC123E या ABC123E-TAJ)। इस फ़ोन पर सिर्फ़ एक बार।", "اكتب رمز الطالب من رسالة واتساب (مثل ABC123E أو ABC123E-TAJ). مرة واحدة فقط على هذا الهاتف."], "Student code": ["اسٹوڈنٹ کوڈ", "स्टूडेंट कोड", "رمز الطالب"], "Sample login: the code is filled in for you.": ["نمونہ لاگ اِن: کوڈ خود بھر دیا گیا ہے۔", "सैंपल लॉगिन: कोड ख़ुद भर दिया गया है।", "دخول تجريبي: تمّت كتابة الرمز لك."], "Open my app": ["میری ایپ کھولیں", "मेरा ऐप खोलें", "افتح تطبيقي"], "Lost your code? It is on your fee receipt, or ask us on WhatsApp.": ["کوڈ گم ہو گیا؟ فیس کی رسید پر لکھا ہے، یا ہم سے واٹس ایپ پر پوچھیں۔", "कोड खो गया? फ़ीस की रसीद पर लिखा है, या हमसे व्हाट्सऐप पर पूछें।", "فقدت رمزك؟ تجده في إيصال الرسوم، أو اسألنا على واتساب."], "Good morning": ["صبح بخیر", "सुबह बख़ैर", "صباح الخير"], "Good afternoon": ["دوپہر بخیر", "दोपहर बख़ैर", "طاب يومك"], "Good evening": ["شام بخیر", "शाम बख़ैर", "مساء الخير"], "day streak": ["دن مسلسل", "दिन लगातार", "أيام متتالية"], "Start learning with us": ["ہمارے ساتھ سیکھنا شروع کریں", "हमारे साथ सीखना शुरू करें", "ابدأ التعلّم معنا"], "Join a course to unlock live classes, tests, offline lessons, badges and your progress dashboard.": ["کورس جوائن کریں اور لائیو کلاسیں، ٹیسٹ، آف لائن اسباق، بیج اور اپنی ترقی دیکھیں۔", "कोर्स जॉइन करें और लाइव क्लासें, टेस्ट, ऑफ़लाइन सबक़, बैज और अपनी तरक़्क़ी देखें।", "سجّل في دورة لتفتح الدروس المباشرة والاختبارات والدروس بلا إنترنت والأوسمة ولوحة تقدّمك."], "See courses": ["کورسز دیکھیں", "कोर्स देखें", "عرض الدورات"], "● LIVE": ["● لائیو", "● लाइव", "● مباشر"], "Next class": ["اگلی کلاس", "अगली क्लास", "الدرس القادم"], "Class": ["کلاس", "क्लास", "الدرس"], "Join live class": ["لائیو کلاس جوائن کریں", "लाइव क्लास जॉइन करें", "انضم للدرس المباشر"], "Open live room": ["لائیو روم کھولیں", "लाइव रूम खोलें", "افتح غرفة الدرس"], "All classes": ["تمام کلاسیں", "सभी क्लासें", "كل الدروس"], "No class scheduled right now": ["ابھی کوئی کلاس طے نہیں", "अभी कोई क्लास तय नहीं", "لا يوجد درس مجدول الآن"], "Your teacher adds the next class here. You get a WhatsApp and app reminder 30 minutes before.": ["استاد اگلی کلاس یہاں ڈالیں گے۔ آپ کو 30 منٹ پہلے واٹس ایپ اور ایپ پر یاد دہانی ملے گی۔", "उस्ताद अगली क्लास यहाँ डालेंगे। आपको 30 मिनट पहले व्हाट्सऐप और ऐप पर याद-दहानी मिलेगी।", "يضيف معلّمك الدرس القادم هنا، ويصلك تذكير على واتساب والتطبيق قبل 30 دقيقة."], "Attend today’s class": ["آج کی کلاس میں شامل ہوں", "आज की क्लास में शामिल हों", "احضر درس اليوم"], "No class today, revise one recording": ["آج کلاس نہیں، ایک ریکارڈنگ دہرائیں", "आज क्लास नहीं, एक रिकॉर्डिंग दोहराएँ", "لا درس اليوم، راجع تسجيلًا واحدًا"], "Answer the 3 class questions": ["کلاس کے 3 سوالوں کے جواب دیں", "क्लास के 3 सवालों के जवाब दें", "أجب عن أسئلة الدرس الثلاثة"], "Take a 2-minute practice test": ["2 منٹ کا پریکٹس ٹیسٹ دیں", "2 मिनट का प्रैक्टिस टेस्ट दें", "خذ اختبار تدريب لمدة دقيقتين"], "Today’s goals": ["آج کے اہداف", "आज के लक्ष्य", "أهداف اليوم"], "Start practice test": ["پریکٹس ٹیسٹ شروع کریں", "प्रैक्टिस टेस्ट शुरू करें", "ابدأ اختبار التدريب"], "My courses": ["میرے کورسز", "मेरे कोर्स", "دوراتي"], "classes attended": ["کلاسوں میں حاضری", "क्लासों में हाज़िरी", "دروس حضرتها"], "⭐ This week’s Star Students": ["⭐ اس ہفتے کے اسٹار طلبہ", "⭐ इस हफ़्ते के स्टार स्टूडेंट्स", "⭐ نجوم هذا الأسبوع"], "MashaAllah, you are on the list this week! 🎉": ["ماشاءاللہ، اس ہفتے آپ کا نام لسٹ میں ہے! 🎉", "माशाअल्लाह, इस हफ़्ते आपका नाम लिस्ट में है! 🎉", "ما شاء الله، أنت في القائمة هذا الأسبوع! 🎉"], "Attend, answer and practise every day to see your name here next week.": ["روز حاضری دیں، جواب دیں اور مشق کریں، اگلے ہفتے آپ کا نام یہاں ہو سکتا ہے۔", "रोज़ हाज़िरी दें, जवाब दें और मश्क़ करें, अगले हफ़्ते आपका नाम यहाँ हो सकता है।", "احضر وأجب وتدرّب كل يوم ليظهر اسمك هنا الأسبوع القادم."], "Watch new videos": ["نئی ویڈیوز دیکھیں", "नई वीडियो देखें", "شاهد فيديوهات جديدة"], "Quran & science videos with references, on our website.": ["حوالوں کے ساتھ قرآن اور سائنس کی ویڈیوز، ہماری ویب سائٹ پر۔", "हवालों के साथ क़ुरान और साइंस की वीडियो, हमारी वेबसाइट पर।", "فيديوهات القرآن والعلم مع المراجع على موقعنا."], "Open": ["کھولیں", "खोलें", "افتح"], "📲 Get the Android app": ["📲 اینڈرائیڈ ایپ لیں", "📲 एंड्रॉयड ऐप लें", "📲 حمّل تطبيق أندرويد"], "Faster, alerts, offline lessons. Same account, everything stays in sync.": ["تیز، الرٹس، آف لائن اسباق۔ وہی اکاؤنٹ، سب کچھ ساتھ ساتھ۔", "तेज़, अलर्ट, ऑफ़लाइन सबक़। वही अकाउंट, सब कुछ साथ-साथ।", "أسرع، تنبيهات، دروس بلا إنترنت. الحساب نفسه وكل شيء متزامن."], "Download": ["ڈاؤن لوڈ", "डाउनलोड", "تنزيل"], "Verify your teacher code": ["اپنا ٹیچر کوڈ تصدیق کریں", "अपना टीचर कोड तसदीक़ करें", "تحقّق من رمز المعلّم"], "Enter the teacher code the owner sent you on WhatsApp, once. Then your class tools open here.": ["مالک کا واٹس ایپ پر بھیجا ٹیچر کوڈ ایک بار ڈالیں، پھر آپ کے کلاس ٹولز یہاں کھل جائیں گے۔", "मालिक का व्हाट्सऐप पर भेजा टीचर कोड एक बार डालें, फिर आपके क्लास टूल्स यहाँ खुल जाएँगे।", "أدخل رمز المعلّم الذي أرسله المالك مرة واحدة، فتفتح أدوات صفّك هنا."], "Student view": ["طالب علم کا منظر", "स्टूडेंट व्यू", "واجهة الطالب"], "Starts soon": ["جلد شروع", "जल्द शुरू", "يبدأ قريبًا"], "Your next class": ["آپ کی اگلی کلاس", "आपकी अगली क्लास", "درسك القادم"], "🎥 Start class on Zoom": ["🎥 زوم پر کلاس شروع کریں", "🎥 ज़ूम पर क्लास शुरू करें", "🎥 ابدأ الدرس على Zoom"], "✏️ Update link": ["✏️ لنک بدلیں", "✏️ लिंक बदलें", "✏️ حدّث الرابط"], "Open Zoom 1 hour before. If the link changed, update it here and every student gets the new one at once.": ["زوم ایک گھنٹہ پہلے کھولیں۔ لنک بدلے تو یہاں بدلیں، ہر طالب علم کو نیا لنک فوراً مل جائے گا۔", "ज़ूम एक घंटा पहले खोलें। लिंक बदले तो यहाँ बदलें, हर स्टूडेंट को नया लिंक फ़ौरन मिल जाएगा।", "افتح Zoom قبل ساعة. إذا تغيّر الرابط فحدّثه هنا ويصل الجديد لكل طالب فورًا."], "No upcoming class": ["کوئی آنے والی کلاس نہیں", "कोई आने वाली क्लास नहीं", "لا يوجد درس قادم"], "Add your next class with the date, Zoom link and 3 questions. Students see it instantly.": ["اگلی کلاس تاریخ، زوم لنک اور 3 سوالوں کے ساتھ ڈالیں۔ طلبہ کو فوراً نظر آئے گی۔", "अगली क्लास तारीख़, ज़ूम लिंक और 3 सवालों के साथ डालें। स्टूडेंट्स को फ़ौरन दिखेगी।", "أضف درسك القادم بالتاريخ ورابط Zoom و3 أسئلة، فيراه الطلاب فورًا."], "students": ["طلبہ", "स्टूडेंट्स", "طلاب"], "classes": ["کلاسیں", "क्लासें", "دروس"], "open doubts": ["کھلے سوالات", "खुले सवालात", "أسئلة مفتوحة"], "Quick actions": ["فوری کام", "फ़ौरी काम", "إجراءات سريعة"], "Add a class": ["کلاس شامل کریں", "क्लास जोड़ें", "أضف درسًا"], "Classes & attendance": ["کلاسیں اور حاضری", "क्लासें और हाज़िरी", "الدروس والحضور"], "Answer doubts": ["سوالوں کے جواب", "सवालों के जवाब", "أجب عن الأسئلة"], "Rate students": ["طلبہ کو اسٹار دیں", "स्टूडेंट्स को स्टार दें", "قيّم الطلاب"], "Schedule Zoom": ["زوم شیڈول کریں", "ज़ूम शेड्यूल करें", "جدولة Zoom"], "Upload recording": ["ریکارڈنگ اپ لوڈ کریں", "रिकॉर्डिंग अपलोड करें", "ارفع التسجيل"], "Enter your teacher code once to manage your class.": ["اپنی کلاس چلانے کے لیے ٹیچر کوڈ ایک بار ڈالیں۔", "अपनी क्लास चलाने के लिए टीचर कोड एक बार डालें।", "أدخل رمز المعلّم مرة واحدة لإدارة صفّك."], "Enter your teacher code once to answer student doubts.": ["طلبہ کے سوالوں کے جواب کے لیے ٹیچر کوڈ ایک بار ڈالیں۔", "स्टूडेंट्स के सवालों के जवाब के लिए टीचर कोड एक बार डालें।", "أدخل رمز المعلّم مرة واحدة للإجابة عن أسئلة الطلاب."], "Could not open. Please try again.": ["کھل نہیں سکا۔ دوبارہ کوشش کریں۔", "खुल नहीं सका। दोबारा कोशिश करें।", "تعذّر الفتح. حاول مرة أخرى."], "Student doubts": ["طلبہ کے سوالات", "स्टूडेंट्स के सवालात", "أسئلة الطلاب"], "open": ["کھلے", "खुले", "مفتوحة"], "Type your answer and send. The student gets a free app / WhatsApp alert.": ["جواب لکھ کر بھیجیں۔ طالب علم کو ایپ / واٹس ایپ پر مفت الرٹ جائے گا۔", "जवाब लिखकर भेजें। स्टूडेंट को ऐप / व्हाट्सऐप पर मुफ़्त अलर्ट जाएगा।", "اكتب جوابك وأرسله، فيصل الطالب تنبيه مجاني على التطبيق / واتساب."], "No doubts yet": ["ابھی کوئی سوال نہیں", "अभी कोई सवाल नहीं", "لا أسئلة بعد"], "When a student asks, it appears here.": ["جب طالب علم پوچھے گا، یہاں نظر آئے گا۔", "जब स्टूडेंट पूछेगा, यहाँ दिखेगा।", "عندما يسأل طالب يظهر السؤال هنا."], "AI's quick reply to the student": ["طالب علم کو AI کا فوری جواب", "स्टूडेंट को AI का फ़ौरी जवाब", "ردّ الذكاء الاصطناعي السريع للطالب"], "Write your answer…": ["اپنا جواب لکھیں…", "अपना जवाब लिखें…", "اكتب جوابك…"], "✓ Answered": ["✓ جواب دیا", "✓ जवाब दिया", "✓ تمّت الإجابة"], "Update answer": ["جواب بدلیں", "जवाब बदलें", "حدّث الجواب"], "Send answer": ["جواب بھیجیں", "जवाब भेजें", "أرسل الجواب"], "No classes yet": ["ابھی کوئی کلاس نہیں", "अभी कोई क्लास नहीं", "لا دروس بعد"], "Join a course to see your live classes and recordings here.": ["کورس جوائن کریں، آپ کی لائیو کلاسیں اور ریکارڈنگز یہاں نظر آئیں گی۔", "कोर्स जॉइन करें, आपकी लाइव क्लासें और रिकॉर्डिंग यहाँ दिखेंगी।", "سجّل في دورة لترى دروسك المباشرة وتسجيلاتها هنا."], "Attended": ["حاضر", "हाज़िर", "حضرت"], "● Live now": ["● ابھی لائیو", "● अभी लाइव", "● مباشر الآن"], "Upcoming": ["آنے والی", "आने वाली", "قادم"], "Missed": ["چھوٹ گئی", "छूट गई", "فاتك"], "Join": ["جوائن", "जॉइन", "انضم"], "Live room": ["لائیو روم", "लाइव रूम", "غرفة الدرس"], "▶ Recording": ["▶ ریکارڈنگ", "▶ रिकॉर्डिंग", "▶ التسجيل"], "✓ Questions": ["✓ سوالات", "✓ सवालात", "✓ الأسئلة"], "3 questions": ["3 سوال", "3 सवाल", "3 أسئلة"], "✓ Saved": ["✓ محفوظ", "✓ सेव", "✓ محفوظ"], "⤓ Offline": ["⤓ آف لائن", "⤓ ऑफ़लाइन", "⤓ بلا إنترنت"], "💬 Ask your teacher": ["💬 استاد سے پوچھیں", "💬 उस्ताद से पूछें", "💬 اسأل معلّمك"], "Stuck on something? Your teacher answers here, AI replies at once.": ["کہیں اٹک گئے؟ استاد یہاں جواب دیں گے، AI فوراً جواب دیتا ہے۔", "कहीं अटक गए? उस्ताद यहाँ जवाब देंगे, AI फ़ौरन जवाब देता है।", "توقّفت عند شيء؟ يجيب معلّمك هنا، والذكاء الاصطناعي يردّ فورًا."], "Ask a doubt": ["سوال پوچھیں", "सवाल पूछें", "اطرح سؤالًا"], "Practice tests": ["پریکٹس ٹیسٹ", "प्रैक्टिस टेस्ट", "اختبارات التدريب"], "Join a course to practise with tests made from your own classes.": ["کورس جوائن کریں اور اپنی کلاسوں سے بنے ٹیسٹ سے مشق کریں۔", "कोर्स जॉइन करें और अपनी क्लासों से बने टेस्ट से मश्क़ करें।", "سجّل في دورة لتتدرّب باختبارات من دروسك."], "Practice test": ["پریکٹس ٹیسٹ", "प्रैक्टिस टेस्ट", "اختبار تدريب"], "questions": ["سوال", "सवाल", "أسئلة"], "about": ["تقریباً", "तक़रीबन", "حوالي"], "min": ["منٹ", "मिनट", "دقيقة"], "Unlocks after your first class": ["پہلی کلاس کے بعد کھلے گا", "पहली क्लास के बाद खुलेगा", "يُفتح بعد درسك الأول"], "Questions come from your classes. Instant answers, then a full analysis. Works offline too.": ["سوال آپ کی کلاسوں سے آتے ہیں۔ فوراً جواب، پھر پورا تجزیہ۔ آف لائن بھی چلتا ہے۔", "सवाल आपकी क्लासों से आते हैं। फ़ौरन जवाब, फिर पूरा तजज़िया। ऑफ़लाइन भी चलता है।", "الأسئلة من دروسك. إجابات فورية ثم تحليل كامل. يعمل بلا إنترنت أيضًا."], "Start test": ["ٹیسٹ شروع کریں", "टेस्ट शुरू करें", "ابدأ الاختبار"], "Retry my mistakes": ["اپنی غلطیاں دوبارہ کریں", "अपनी ग़लतियाँ दोबारा करें", "أعد أخطائي"], "Your results and weak topics will appear here after your first test.": ["پہلے ٹیسٹ کے بعد آپ کے نتائج اور کمزور موضوع یہاں نظر آئیں گے۔", "पहले टेस्ट के बाद आपके नतीजे और कमज़ोर टॉपिक यहाँ दिखेंगे।", "ستظهر نتائجك ومواضيع الضعف هنا بعد أول اختبار."], "average": ["اوسط", "औसत", "المتوسط"], "best %": ["بہترین %", "बेहतरीन %", "أفضل %"], "tests": ["ٹیسٹ", "टेस्ट", "اختبارات"], "Score trend": ["نمبروں کا رجحان", "नंबरों का रुझान", "منحنى الدرجات"], "Take one more test to see your trend.": ["رجحان دیکھنے کے لیے ایک اور ٹیسٹ دیں۔", "रुझान देखने के लिए एक और टेस्ट दें।", "خذ اختبارًا آخر لترى منحناك."], "Focus on these classes": ["ان کلاسوں پر توجہ دیں", "इन क्लासों पर ध्यान दें", "ركّز على هذه الدروس"], "mistake": ["غلطی", "ग़लती", "خطأ"], "mistakes": ["غلطیاں", "ग़लतियाँ", "أخطاء"], "No weak topic. Excellent! 🌟": ["کوئی کمزور موضوع نہیں۔ بہترین! 🌟", "कोई कमज़ोर टॉपिक नहीं। बेहतरीन! 🌟", "لا مواضيع ضعيفة. ممتاز! 🌟"], "History": ["تاریخچہ", "पिछले टेस्ट", "السجلّ"], "MashaAllah! Excellent 🌟": ["ماشاءاللہ! بہترین 🌟", "माशाअल्लाह! बेहतरीन 🌟", "ما شاء الله! ممتاز 🌟"], "Well done! 👏": ["شاباش! 👏", "शाबाश! 👏", "أحسنت! 👏"], "Good try, keep going 💪": ["اچھی کوشش، جاری رکھیں 💪", "अच्छी कोशिश, जारी रखें 💪", "محاولة جيدة، استمر 💪"], "correct": ["درست", "सही", "صحيح"], "seconds": ["سیکنڈ", "सेकंड", "ثانية"], "See analysis": ["تجزیہ دیکھیں", "तजज़िया देखें", "عرض التحليل"], "Retry mistakes": ["غلطیاں دوبارہ", "ग़लतियाँ दोबारा", "أعد الأخطاء"], "No questions yet.": ["ابھی کوئی سوال نہیں۔", "अभी कोई सवाल नहीं।", "لا أسئلة بعد."], "Offline lessons": ["آف لائن اسباق", "ऑफ़लाइन सबक़", "دروس بلا إنترنت"], "Online": ["آن لائن", "ऑनलाइन", "متصل"], "Saved lessons, their questions and your practice tests open even without internet.": ["محفوظ اسباق، ان کے سوال اور پریکٹس ٹیسٹ انٹرنیٹ کے بغیر بھی کھلتے ہیں۔", "सेव किए सबक़, उनके सवाल और प्रैक्टिस टेस्ट बिना इंटरनेट के भी खुलते हैं।", "الدروس المحفوظة وأسئلتها واختبارات التدريب تعمل بلا إنترنت."], "MB used": ["MB استعمال", "MB इस्तेमाल", "MB مستخدمة"], "⤓ Save all my classes": ["⤓ میری تمام کلاسیں محفوظ کریں", "⤓ मेरी सभी क्लासें सेव करें", "⤓ احفظ كل دروسي"], "Nothing saved yet": ["ابھی کچھ محفوظ نہیں", "अभी कुछ सेव नहीं", "لا شيء محفوظ بعد"], "Tap “⤓ Offline” on any class to keep it on this phone.": ["کسی بھی کلاس پر “⤓ آف لائن” دبائیں، وہ اس فون میں محفوظ ہو جائے گی۔", "किसी भी क्लास पर “⤓ ऑफ़लाइन” दबाएँ, वह इस फ़ोन में सेव हो जाएगी।", "اضغط “⤓ بلا إنترنت” على أي درس لحفظه على هذا الهاتف."], "saved": ["محفوظ", "सेव", "حُفظ"], "Open lesson": ["سبق کھولیں", "सबक़ खोलें", "افتح الدرس"], "⤓ Video": ["⤓ ویڈیو", "⤓ वीडियो", "⤓ فيديو"], "Remove": ["ہٹائیں", "हटाएँ", "حذف"], "← Back": ["← واپس", "← वापस", "→ رجوع"], "▶ Watch recording (internet)": ["▶ ریکارڈنگ دیکھیں (انٹرنیٹ)", "▶ रिकॉर्डिंग देखें (इंटरनेट)", "▶ شاهد التسجيل (إنترنت)"], "Saved for offline ✓": ["آف لائن کے لیے محفوظ ✓", "ऑफ़लाइन के लिए सेव ✓", "حُفظ للاستخدام بلا إنترنت ✓"], "All classes saved for offline ✓": ["تمام کلاسیں آف لائن محفوظ ✓", "सभी क्लासें ऑफ़लाइन सेव ✓", "حُفظت كل الدروس بلا إنترنت ✓"], "🔥 streak": ["🔥 مسلسل", "🔥 लगातार", "🔥 متتالية"], "best streak": ["بہترین سلسلہ", "बेहतरीन सिलसिला", "أفضل سلسلة"], "quizzes": ["کوئز", "क्विज़", "اختبارات قصيرة"], "Learning calendar": ["سیکھنے کا کیلنڈر", "सीखने का कैलेंडर", "تقويم التعلّم"], "holiday never breaks your streak": ["چھٹی سے سلسلہ نہیں ٹوٹتا", "छुट्टी से सिलसिला नहीं टूटता", "العطلة لا تقطع سلسلتك"], "Badges": ["بیجز", "बैज", "الأوسمة"], "First step": ["پہلا قدم", "पहला क़दम", "الخطوة الأولى"], "Attend your first class": ["پہلی کلاس میں شامل ہوں", "पहली क्लास में शामिल हों", "احضر درسك الأول"], "On fire": ["جوش میں", "जोश में", "متحمّس"], "3-day learning streak": ["3 دن مسلسل سیکھنا", "3 दिन लगातार सीखना", "3 أيام تعلّم متتالية"], "Week warrior": ["ہفتے کا مجاہد", "हफ़्ते का मुजाहिद", "بطل الأسبوع"], "7-day streak": ["7 دن مسلسل", "7 दिन लगातार", "7 أيام متتالية"], "Steadfast": ["ثابت قدم", "साबित-क़दम", "الثابت"], "30-day streak": ["30 دن مسلسل", "30 दिन लगातार", "30 يومًا متتالية"], "Sharp mind": ["تیز ذہن", "तेज़ ज़हन", "ذهن حاد"], "Pass 10 class quizzes": ["10 کلاس کوئز پاس کریں", "10 क्लास क्विज़ पास करें", "انجح في 10 اختبارات قصيرة"], "Test taker": ["ٹیسٹ دینے والا", "टेस्ट देने वाला", "خاضع الاختبار"], "Finish a practice test": ["ایک پریکٹس ٹیسٹ مکمل کریں", "एक प्रैक्टिस टेस्ट पूरा करें", "أكمل اختبار تدريب"], "Ace": ["ماہر", "माहिर", "المتفوّق"], "Score 90%+ in a test": ["ٹیسٹ میں 90%+ نمبر", "टेस्ट में 90%+ नंबर", "احصل على 90%+ في اختبار"], "Star Student": ["اسٹار طالب علم", "स्टार स्टूडेंट", "طالب نجم"], "Reach the weekly Star Students list": ["ہفتے کی اسٹار لسٹ میں آئیں", "हफ़्ते की स्टार लिस्ट में आएँ", "ادخل قائمة نجوم الأسبوع"], "Never absent": ["کبھی غیر حاضر نہیں", "कभी ग़ैर-हाज़िर नहीं", "لا يغيب أبدًا"], "100% attendance (5+ classes)": ["100% حاضری (5+ کلاسیں)", "100% हाज़िरी (5+ क्लासें)", "حضور 100% (5+ دروس)"], "Graduate": ["فارغ التحصیل", "फ़ारिग़-उत-तहसील", "الخرّيج"], "Complete a course": ["کورس مکمل کریں", "कोर्स पूरा करें", "أكمل دورة"], "Certificates & receipts": ["سرٹیفکیٹ اور رسیدیں", "सर्टिफ़िकेट और रसीदें", "الشهادات والإيصالات"], "🎓 Certificate": ["🎓 سرٹیفکیٹ", "🎓 सर्टिफ़िकेट", "🎓 الشهادة"], "🧾 My receipts & account": ["🧾 میری رسیدیں اور اکاؤنٹ", "🧾 मेरी रसीदें और अकाउंट", "🧾 إيصالاتي وحسابي"], "More on the website": ["ویب سائٹ پر مزید", "वेबसाइट पर और", "المزيد على الموقع"], "Fees, new courses, videos and shop are on our website.": ["فیس، نئے کورسز، ویڈیوز اور شاپ ہماری ویب سائٹ پر ہیں۔", "फ़ीस, नए कोर्स, वीडियो और शॉप हमारी वेबसाइट पर हैं।", "الرسوم والدورات الجديدة والفيديوهات والمتجر على موقعنا."], "Courses & fees": ["کورسز اور فیس", "कोर्स और फ़ीस", "الدورات والرسوم"], "Website home": ["ویب سائٹ ہوم", "वेबसाइट होम", "الموقع"], "Owner tools": ["مالک کے ٹولز", "मालिक के टूल्स", "أدوات المالك"], "Teacher tools": ["استاد کے ٹولز", "उस्ताद के टूल्स", "أدوات المعلّم"], "Switch between the student and teacher app.": ["طالب علم اور استاد ایپ کے بیچ بدلیں۔", "स्टूडेंट और उस्ताद ऐप के बीच बदलें।", "بدّل بين تطبيق الطالب والمعلّم."], "Teacher app": ["استاد ایپ", "उस्ताद ऐप", "تطبيق المعلّم"], "Sample login": ["نمونہ لاگ اِن", "सैंपल लॉगिन", "دخول تجريبي"], "You are trying the app with sample data. See the other side too:": ["آپ نمونہ ڈیٹا کے ساتھ ایپ آزما رہے ہیں۔ دوسری طرف بھی دیکھیں:", "आप सैंपल डेटा के साथ ऐप आज़मा रहे हैं। दूसरी तरफ़ भी देखें:", "أنت تجرّب التطبيق ببيانات تجريبية. شاهد الجهة الأخرى أيضًا:"], "👨‍🎓 Sample student": ["👨‍🎓 نمونہ طالب علم", "👨‍🎓 सैंपल स्टूडेंट", "👨‍🎓 طالب تجريبي"], "👨‍🏫 Sample teacher": ["👨‍🏫 نمونہ استاد", "👨‍🏫 सैंपल उस्ताद", "👨‍🏫 معلّم تجريبي"], "▶ Tour again": ["▶ دوبارہ ٹور", "▶ दोबारा टूर", "▶ الجولة مجددًا"], "Exit sample": ["نمونہ بند کریں", "सैंपल बंद करें", "إنهاء التجربة"], "Share & settings": ["شیئر اور سیٹنگز", "शेयर और सेटिंग्स", "المشاركة والإعدادات"], "📣 Share my progress": ["📣 اپنی ترقی شیئر کریں", "📣 अपनी तरक़्क़ी शेयर करें", "📣 شارك تقدّمي"], "🌐 Website": ["🌐 ویب سائٹ", "🌐 वेबसाइट", "🌐 الموقع"], "📲 Android app": ["📲 اینڈرائیڈ ایپ", "📲 एंड्रॉयड ऐप", "📲 تطبيق أندرويد"], "LIVE": ["لائیو", "लाइव", "مباشر"], "SOON": ["جلد", "जल्द", "قريبًا"], "🤲 Make wudu and sit in a quiet place": ["🤲 وضو کریں اور پرسکون جگہ بیٹھیں", "🤲 वुज़ू करें और पुरसुकून जगह बैठें", "🤲 توضّأ واجلس في مكان هادئ"], "🎧 Use earphones for clear sound": ["🎧 صاف آواز کے لیے ایئر فون لگائیں", "🎧 साफ़ आवाज़ के लिए ईयरफ़ोन लगाएँ", "🎧 استخدم سماعات لصوت واضح"], "📶 Keep the internet on, close other apps": ["📶 انٹرنیٹ چالو رکھیں، باقی ایپس بند کریں", "📶 इंटरनेट चालू रखें, बाक़ी ऐप बंद करें", "📶 أبقِ الإنترنت يعمل وأغلق التطبيقات الأخرى"], "📝 After class answer 3 questions to mark your attendance": ["📝 کلاس کے بعد 3 سوالوں کے جواب دیں، حاضری لگے گی", "📝 क्लास के बाद 3 सवालों के जवाब दें, हाज़िरी लगेगी", "📝 بعد الدرس أجب عن 3 أسئلة ليُسجَّل حضورك"], "🎥 Join class now": ["🎥 ابھی کلاس جوائن کریں", "🎥 अभी क्लास जॉइन करें", "🎥 انضم للدرس الآن"], "Join opens 15 min before": ["جوائن 15 منٹ پہلے کھلے گا", "जॉइन 15 मिनट पहले खुलेगा", "يُفتح الانضمام قبل 15 دقيقة"], "The teacher will add the class link soon.": ["استاد جلد کلاس کا لنک ڈالیں گے۔", "उस्ताद जल्द क्लास का लिंक डालेंगे।", "سيضيف المعلّم رابط الدرس قريبًا."], "After class: 3 questions": ["کلاس کے بعد: 3 سوال", "क्लास के बाद: 3 सवाल", "بعد الدرس: 3 أسئلة"], "Back": ["واپس", "वापस", "رجوع"], "Skip": ["چھوڑیں", "छोड़ें", "تخطٍّ"], "Next": ["آگے", "आगे", "التالي"], "Close": ["بند کریں", "बंद करें", "إغلاق"], "That’s the student app ✓": ["یہ تھی طالب علم ایپ ✓", "यह था स्टूडेंट ऐप ✓", "هذا تطبيق الطالب ✓"], "That’s the teacher app ✓": ["یہ تھی استاد ایپ ✓", "यह था उस्ताद ऐप ✓", "هذا تطبيق المعلّم ✓"], "Now see the teacher side too.": ["اب استاد کی طرف بھی دیکھیں۔", "अब उस्ताद की तरफ़ भी देखें।", "شاهد جهة المعلّم أيضًا."], "Now see the student side too.": ["اب طالب علم کی طرف بھی دیکھیں۔", "अब स्टूडेंट की तरफ़ भी देखें।", "شاهد جهة الطالب أيضًا."], "Your next class with a live countdown. “Open live room” joins the Zoom class (wudu is asked first).": ["آپ کی اگلی کلاس اور اس کا الٹی گنتی۔ “لائیو روم کھولیں” سے زوم کلاس جوائن ہوتی ہے (پہلے وضو پوچھا جاتا ہے)۔", "आपकी अगली क्लास और उसकी उल्टी गिनती। “लाइव रूम खोलें” से ज़ूम क्लास जॉइन होती है (पहले वुज़ू पूछा जाता है)।", "درسك القادم مع عدّ تنازلي. “افتح غرفة الدرس” للانضمام إلى Zoom (يُسأل عن الوضوء أولًا)."], "Namaz times for your city, with the next namaz countdown.": ["آپ کے شہر کے نماز کے اوقات، اگلی نماز کی الٹی گنتی کے ساتھ۔", "आपके शहर के नमाज़ के वक़्त, अगली नमाज़ की उल्टी गिनती के साथ।", "مواقيت الصلاة لمدينتك مع عدّ تنازلي للصلاة القادمة."], "All classes: live, recordings, the 3 questions after class and “Ask a doubt” to your teacher.": ["تمام کلاسیں: لائیو، ریکارڈنگ، کلاس کے بعد 3 سوال اور استاد سے “سوال پوچھیں”۔", "सभी क्लासें: लाइव, रिकॉर्डिंग, क्लास के बाद 3 सवाल और उस्ताद से “सवाल पूछें”।", "كل الدروس: المباشر والتسجيلات والأسئلة الثلاثة بعد الدرس و“اطرح سؤالًا” على معلّمك."], "Practice tests made from your classes, with score, trend and weak topics.": ["آپ کی کلاسوں سے بنے پریکٹس ٹیسٹ، نمبر، رجحان اور کمزور موضوعات کے ساتھ۔", "आपकी क्लासों से बने प्रैक्टिस टेस्ट, नंबर, रुझान और कमज़ोर टॉपिक के साथ।", "اختبارات تدريب من دروسك مع الدرجة والمنحنى ومواضيع الضعف."], "Save lessons and questions to use without internet.": ["اسباق اور سوال محفوظ کریں، انٹرنیٹ کے بغیر استعمال کریں۔", "सबक़ और सवाल सेव करें, बिना इंटरनेट के इस्तेमाल करें।", "احفظ الدروس والأسئلة لاستخدامها بلا إنترنت."], "Your streak, badges, certificate and receipts.": ["آپ کا سلسلہ، بیجز، سرٹیفکیٹ اور رسیدیں۔", "आपका सिलसिला, बैज, सर्टिफ़िकेट और रसीदें।", "سلسلتك وأوسمتك وشهادتك وإيصالاتك."], "The teacher’s next class: start it on Zoom, or update the link and every student gets it at once.": ["استاد کی اگلی کلاس: زوم پر شروع کریں، یا لنک بدلیں اور ہر طالب علم کو فوراً مل جائے گا۔", "उस्ताद की अगली क्लास: ज़ूम पर शुरू करें, या लिंक बदलें और हर स्टूडेंट को फ़ौरन मिल जाएगा।", "درس المعلّم القادم: ابدأه على Zoom، أو حدّث الرابط فيصل لكل طالب فورًا."], "Students, classes and open doubts at a glance.": ["طلبہ، کلاسیں اور کھلے سوالات ایک نظر میں۔", "स्टूडेंट्स, क्लासें और खुले सवालात एक नज़र में।", "الطلاب والدروس والأسئلة المفتوحة بنظرة واحدة."], "Add a class with Zoom link and 3 questions, mark attendance and give students stars.": ["زوم لنک اور 3 سوالوں کے ساتھ کلاس ڈالیں، حاضری لگائیں اور طلبہ کو اسٹار دیں۔", "ज़ूम लिंक और 3 सवालों के साथ क्लास डालें, हाज़िरी लगाएँ और स्टूडेंट्स को स्टार दें।", "أضف درسًا برابط Zoom و3 أسئلة، وسجّل الحضور وامنح الطلاب نجومًا."], "Students’ doubts: type the answer and send. The student gets an alert.": ["طلبہ کے سوالات: جواب لکھ کر بھیجیں، طالب علم کو الرٹ جائے گا۔", "स्टूडेंट्स के सवालात: जवाब लिखकर भेजें, स्टूडेंट को अलर्ट जाएगा।", "أسئلة الطلاب: اكتب الجواب وأرسله، فيصل الطالب تنبيه."], "Namaz times with countdown.": ["نماز کے اوقات الٹی گنتی کے ساتھ۔", "नमाज़ के वक़्त उल्टी गिनती के साथ।", "مواقيت الصلاة مع العدّ التنازلي."], "Welcome back": ["خوش آمدید", "ख़ुश आमदीद", "مرحبًا بعودتك"], "Welcome to Quranic Science": ["قرآنک سائنس میں خوش آمدید", "क़ुरानिक साइंस में ख़ुश आमदीद", "مرحبًا بك في قرآنك ساينس"], "Welcome to your app ✓": ["آپ کی ایپ میں خوش آمدید ✓", "आपके ऐप में ख़ुश आमदीद ✓", "مرحبًا بك في تطبيقك ✓"], "This code does not match your account. Please check your WhatsApp message.": ["یہ کوڈ آپ کے اکاؤنٹ سے میل نہیں کھاتا۔ اپنا واٹس ایپ میسج دیکھیں۔", "यह कोड आपके अकाउंट से मेल नहीं खाता। अपना व्हाट्सऐप मैसेज देखें।", "هذا الرمز لا يطابق حسابك. تحقّق من رسالة واتساب."], "Please write the answer.": ["براہ کرم جواب لکھیں۔", "बराए-करम जवाब लिखें।", "يرجى كتابة الجواب."], "Answer sent ✓ The student gets an alert.": ["جواب بھیج دیا ✓ طالب علم کو الرٹ جائے گا۔", "जवाब भेज दिया ✓ स्टूडेंट को अलर्ट जाएगा।", "أُرسل الجواب ✓ ويصل الطالب تنبيه."], "Could not send. Please check your internet.": ["بھیجا نہیں جا سکا۔ انٹرنیٹ دیکھیں۔", "भेजा नहीं जा सका। इंटरनेट देखें।", "تعذّر الإرسال. تحقّق من الإنترنت."], "Teachers: log in with the Gmail the owner added for you.": ["اساتذہ: اسی جی میل سے لاگ اِن کریں جو مالک نے شامل کیا ہے۔", "उस्ताद: उसी जीमेल से लॉगिन करें जो मालिक ने जोड़ा है।", "المعلّمون: سجّلوا الدخول ببريد Gmail الذي أضافه المالك."], "Students: log in with the Google account you used to join the course.": ["طلبہ: اسی گوگل اکاؤنٹ سے لاگ اِن کریں جس سے کورس جوائن کیا تھا۔", "स्टूडेंट्स: उसी गूगल अकाउंट से लॉगिन करें जिससे कोर्स जॉइन किया था।", "الطلاب: سجّلوا الدخول بحساب Google الذي سجّلتم به في الدورة."], "👨‍🏫 Your teacher": ["👨‍🏫 آپ کے استاد", "👨‍🏫 आपके उस्ताद", "👨‍🏫 معلّمك"]};
const LANGS = [["en", "English"], ["ur", "اردو"], ["hi", "हिन्दी"], ["ar", "العربية"]];
let LG = LSg("qh-lang", "");
const LI = { ur: 0, hi: 1, ar: 2 };
const L = s => { if (!LG || LG === "en" || s == null) return s; const r = I18N[s]; return r ? r[LI[LG]] : s; };
const LOC = () => ({ ur: "ur-PK", hi: "hi-IN", ar: "ar-u-nu-latn" })[LG] || undefined;
const RTL = () => LG === "ur" || LG === "ar";
function i18nDOM(el) {
  if (!el || !LG || LG === "en") return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest("#qhPanel,[data-noi18n],textarea,script,style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const ns = []; while (w.nextNode()) ns.push(w.currentNode);
  ns.forEach(n => { const t = n.nodeValue, k = t.trim(); if (k && I18N[k]) n.nodeValue = t.replace(k, L(k)); });
  el.querySelectorAll("[placeholder],[aria-label],[title]").forEach(x => ["placeholder", "aria-label", "title"].forEach(a => { const v = x.getAttribute(a); if (v && I18N[v]) x.setAttribute(a, L(v)); }));
}
function applyLang() {
  if (!root) return; root.setAttribute("lang", LG || "en"); root.dir = RTL() ? "rtl" : "ltr"; root.setAttribute("translate", "no");
}
/* voice language of the phone alerts: "auto" follows the app language (Urdu/Hindi → Urdu voice, Arabic → Arabic, others → English) */
const ALANG = [["auto", "Same as app"], ["ur", "اردو"], ["ar", "العربية"], ["en", "English"]];
function alertLang() { const p = LSg("qh-alang", "auto"); return p !== "auto" ? p : (LG === "ur" || LG === "hi") ? "ur" : LG === "ar" ? "ar" : "en"; }
function pushAlertLang() { try { if (window.QSNative && QSNative.setAlertLang) QSNative.setAlertLang(alertLang()); } catch (e) {} }
setTimeout(pushAlertLang, 1500);
function setLang(l) {
  LG = l; LSs("qh-lang", l); applyLang(); pushAlertLang();
  /* the website's own popups (login, wudu, teacher panel) follow the same language */
  try { const s = document.getElementById("langSel"); if (s && s.value !== l) { s.value = l; s.dispatchEvent(new Event("change", { bubbles: true })); } } catch (e) {}
}
const langChips = () => `<div class="qh-langs" data-noi18n>${LANGS.map(([c, n]) => `<button class="${(LG || "en") === c ? "on" : ""}" data-lang="${c}" lang="${c}">${n}</button>`).join("")}</div>`;

/* ---------- data (cached for offline) ---------- */
const CACHE = {};
async function classes(x) {
  const u = U() || {}, key = "qh-cls-" + ckey(x.c) + "-" + (u.batch || "");
  if (CACHE[key]) return CACHE[key];
  let cls = null;
  /* the saved list opens at once; the fresh one is fetched in the background (Nov 2026: the app was slow because every screen waited for the network) */
  const saved = LSg(key, null), fresh = () => fetchClasses(ckey(x.c), OWN() ? null : u.batch).then(c => { if (c && c.length) { LSs(key, c); CACHE[key] = c; } return c; });
  if (saved && saved.length && navigator.onLine !== false) { fresh().catch(() => {}); cls = saved; }
  else { if (navigator.onLine !== false) { try { cls = await fresh(); } catch (e) {} } if (!(cls && cls.length)) cls = saved; }
  if (!cls || !cls.length) cls = (x.c.classes || []).map((k, j) => Object.assign({ id: classKey(k), n: j + 1 }, k));
  return (CACHE[key] = cls);
}
async function attendance(x) { try { return await getAttendance(x.c); } catch (e) { return {}; } }
/* a student's question is shown to the teacher in the teacher's app language (stored translations), original underneath */
const trQ = d => { try { return window.pickTr ? pickTr(d.qTr, d.q, LG || "en") : d.q; } catch (e) { return d.q; } };
/* first batch start (India time) – the home screen counts down to it until the teacher adds the first class */
const START = Date.parse("2027-01-01T00:00:00+05:30");
const prog = x => { try { return progOf(x.c); } catch (e) { return { q: {}, t: {} }; } };
/* same rule as the website: a class opens only after the 3 questions of the class before it are passed
   (the teacher's "Unlock" button also counts as passed; the owner sees everything) */
function locks(cls, p) { const s = new Set(); let b = false; cls.forEach(k => { if (b && !OWN()) s.add(kid(k)); const ok = p && p.qz && p.qz[kid(k)] && p.qz[kid(k)].ok; if (!ok) b = true; }); return s; }
const lockHTML = () => `<p class="qh-mut qh-lock">${L("🔒 Pass the 3 questions of the previous class first")}</p>`;
const tests = x => (((U() || {}).tests || {})[ckey(x.c)] || []);
async function saveTest(x, r) {
  const all = Object.assign({}, (U() || {}).tests || {}), ck = ckey(x.c);
  all[ck] = [r].concat(all[ck] || []).slice(0, 40);
  markDay(); try { await saveProfile({ tests: all }); } catch (e) {}
}
/* activity days (for the streak). The weekly holiday never breaks a streak. */
function markDay() {
  const u = U(); if (!u) return; const d = Object.assign({}, u.days || {}), t = ymd(Date.now());
  if (d[t]) return; d[t] = 1; const keys = Object.keys(d).sort().slice(-400), o = {}; keys.forEach(k => o[k] = 1);
  try { saveProfile({ days: o }); } catch (e) {}
}
function activeDays() {
  const u = U() || {}, s = new Set(Object.keys(u.days || {}));
  Object.values(u.att || {}).forEach(m => Object.values(m || {}).forEach(v => v && v.t && s.add(ymd(v.t))));
  Object.values(u.prog || {}).forEach(p => ["qz", "q"].forEach(k => Object.values((p || {})[k] || {}).forEach(v => v && v.t && s.add(ymd(v.t)))));
  Object.values(u.tests || {}).forEach(a => (a || []).forEach(r => r && r.ts && s.add(ymd(r.ts))));
  return s;
}
function streak() {
  const s = activeDays(); let n = 0, d = new Date(); d.setHours(12, 0, 0, 0);
  if (!s.has(ymd(d))) d = new Date(d - DAY);           /* today not done yet: count up to yesterday */
  for (let i = 0; i < 400; i++) {
    if (s.has(ymd(d))) n++; else if (d.getDay() !== HOLIDAY()) break;
    d = new Date(d - DAY);
  }
  let best = 0, run = 0; [...s].sort().forEach((k, i, a) => { const p = a[i - 1]; run = p && (Date.parse(k) - Date.parse(p) <= 2 * DAY) ? run + 1 : 1; best = Math.max(best, run); });
  return { n, best: Math.max(best, n), today: s.has(ymd(Date.now())), days: s };
}

/* ---------- badges ---------- */
const BADGES = [
  ["first", "🌱", "First step", "Attend your first class"],
  ["s3", "🔥", "On fire", "3-day learning streak"],
  ["s7", "⚡", "Week warrior", "7-day streak"],
  ["s30", "🌙", "Steadfast", "30-day streak"],
  ["q10", "🎯", "Sharp mind", "Pass 10 class quizzes"],
  ["t1", "📝", "Test taker", "Finish a practice test"],
  ["ace", "🏆", "Ace", "Score 90%+ in a test"],
  ["star", "⭐", "Star Student", "Reach the weekly Star Students list"],
  ["att", "🕌", "Never absent", "100% attendance (5+ classes)"],
  ["done", "🎓", "Graduate", "Complete a course"]
];
async function earned(st) {
  const u = U() || {}, got = new Set(), mc = myCourses();
  let att = 0, qz = 0, perfect = 0, past = 0, here = 0, done = false;
  for (const x of mc) {
    const a = await attendance(x), p = prog(x), cls = await classes(x);
    att += Object.keys(a).length; qz += Object.values(p.qz || {}).filter(v => v && v.ok).length;
    const ps = cls.filter(k => tm(k) && tm(k) + 3 * 36e5 < Date.now()); past += ps.length; here += ps.filter(k => a[kid(k)] || a[classKey(k)]).length;
    try { if (courseProgress(x.c, a).complete) done = true; } catch (e) {}
  }
  Object.values(u.tests || {}).forEach(arr => (arr || []).forEach(r => { if (r.total && r.score / r.total >= .9) perfect++; }));
  const nt = Object.values(u.tests || {}).reduce((s, a) => s + (a || []).length, 0);
  if (att) got.add("first"); if (st.best >= 3) got.add("s3"); if (st.best >= 7) got.add("s7"); if (st.best >= 30) got.add("s30");
  if (qz >= 10) got.add("q10"); if (nt) got.add("t1"); if (perfect) got.add("ace");
  if (past >= 5 && here === past) got.add("att"); if (done) got.add("done");
  if (u.starWeeks) got.add("star");
  return { got, stats: { att, qz, nt, past, here } };
}

/* ---------- leaders (Star Students, written daily by the automation) ---------- */
async function leaders(x) {
  const u = U() || {}, id = ckey(x.c) + "__" + (u.batch || "E");
  try { if (FB()) { const d = await AUTH.fb.db.collection("leaders").doc(id).get(); const v = d.exists ? d.data() : null; if (v && (v.list || []).some(r => r.uid === u.uid) && !u.starWeeks) saveProfile({ starWeeks: 1 }); return v; } } catch (e) {}
  return null;
}

/* ---------- shell ---------- */
const TABS = [["home", "Home", '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
  ["classes", "Classes", '<rect x="3" y="5" width="13" height="14" rx="3"/><path d="M16 10l5-3v10l-5-3"/>'],
  ["tests", "Tests", '<path d="M9 4h6l1 2h3v15H5V6h3z"/><path d="M9 12l2 2 4-4"/>'],
  ["offline", "Offline", '<path d="M12 4v11m0 0l-4-4m4 4l4-4"/><path d="M5 19h14"/>'],
  ["me", "Me", '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>']];
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TTABS = [["thome", "Home", TABS[0][2]], ["panel", "My class", '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>'],
  ["doubts", "Doubts", '<path d="M4 5h16v11H9l-5 4z"/><path d="M10 9.5a2 2 0 1 1 2.5 1.9V12M12 14.2v.1"/>'],
  ["namaz", "Namaz", '<path d="M12 3c-3 2-5 4.5-5 7.5V20h10v-9.5C17 7.5 15 5 12 3z"/><path d="M5 20h14M10 20v-4a2 2 0 0 1 4 0v4"/>'], ["me", "Me", TABS[4][2]]];
const isT = () => { try { const u = (U() || {}).uid; return OWN() || !!(TEACH.me && u && (teacherVerified() || window.__qsTeachOK === u || TEACH.me.verified === u)); } catch (e) { return false; } };
const hasT = () => { try { return OWN() || !!TEACH.me; } catch (e) { return false; } };
let mode = "s";
const norm = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
/* simpler (Nov 2026): a student logged in with the Google account that paid goes straight in, no code to type */
const stuOK = () => { const u = U(); return !!(u && (myCourses().length || aiMine().length)); };
const gateOK = () => OWN() || isT() || stuOK();   /* s = student app, t = teacher app */
const tabsNow = () => mode === "t" ? TTABS : TABS;
let cur = "home", root = null, sel = 0, timer = null;

function open(tab) {
  if (!U() && !IS_APP) { try { requireLogin(() => open(tab)); } catch (e) {} return; }
  if (!root) {
    root = document.createElement("div"); root.id = "qhApp"; root.className = (LITE ? "lite " : "") + (RM ? "rm " : "");
    root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Quranic Science app");
    root.innerHTML = `<div class="qh-bg" aria-hidden="true"><i class="o1"></i><i class="o2"></i><i class="o3"></i></div>
      <header class="qh-top"><button class="qh-ib" id="qhClose" aria-label="Back to website">${svg('<path d="M15 5l-7 7 7 7"/>')}</button>
        <div class="qh-brand"><img src="/icon-192.png" alt="" width="30" height="30"><b>Quranic Science</b><small>${IS_APP ? "App" : "Learning app"}</small></div>
        <div class="qh-lgw" data-noi18n><button class="qh-ib qh-lgb" id="qhLangBtn" aria-haspopup="true" aria-label="Language">${(LG || "en").toUpperCase()}</button><div class="qh-lgp" id="qhLangPop" hidden>${LANGS.map(([c, n]) => `<button data-lang="${c}" lang="${c}" class="${(LG || "en") === c ? "on" : ""}">${n}</button>`).join("")}</div></div>
        <button class="qh-ib" id="qhWeb" aria-label="Open website">${svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>')}</button></header>
      <main class="qh-main" id="qhMain"></main>
      <nav class="qh-nav" aria-label="App sections" id="qhNav"></nav>`;
    document.body.appendChild(root); applyLang();
    root.addEventListener("click", onClick);
    root.addEventListener("change", e => { const t = e.target; if (t && t.dataset && t.dataset.hwup) hwUpload(t); });
    { const lb = root.querySelector("#qhLangBtn"), lp = root.querySelector("#qhLangPop");
      lb.onclick = e => { e.stopPropagation(); lp.hidden = !lp.hidden; };
      lp.addEventListener("click", () => setTimeout(() => { lp.hidden = true; lb.textContent = (LG || "en").toUpperCase(); lp.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.lang === (LG || "en"))); }, 0));
      document.addEventListener("click", ev => { if (!lp.hidden && !ev.target.closest("#qhLangPop")) lp.hidden = true; }); }
    root.querySelector("#qhClose").onclick = close;
    root.querySelector("#qhWeb").onclick = () => { if (IS_APP) { webOut("#home"); return; } close(); try { location.hash = "#home"; } catch (e) {} say("You are on the website. Tap “My App” to come back."); };
    window.addEventListener("popstate", () => { if (!root || !root.classList.contains("on")) return; if (IS_APP) { if (cur !== "home" && cur !== "thome" && !root.classList.contains("guest")) go(mode === "t" ? "thome" : "home"); return; } if (location.hash !== "#app") close(true); });
  }
  if (!U() && !(typeof AUTH !== "undefined" && AUTH.ready)) { root.classList.add("guest", "on"); document.documentElement.classList.add("qh-open"); root.querySelector("#qhNav").innerHTML = ""; root.querySelector("#qhMain").innerHTML = `<div class="qh-splash"><div class="qh-logo"><img src="/logo-sm.webp" alt=""></div><div class="qh-load"><i></i><i></i><i></i></div></div>`; return; }
  if (IS_APP && !LG) { root.classList.add("guest", "on"); document.documentElement.classList.add("qh-open"); root.querySelector("#qhNav").innerHTML = ""; go("lang"); return; }
  if (!U()) { root.classList.add("guest", "on"); document.documentElement.classList.add("qh-open"); root.querySelector("#qhNav").innerHTML = ""; root.querySelector(".qh-brand small").textContent = L("App"); go("welcome"); greet(); return; }
  root.classList.remove("guest");
  if (!gateOK()) { root.classList.add("guest", "on"); document.documentElement.classList.add("qh-open"); root.querySelector("#qhNav").innerHTML = ""; root.querySelector(".qh-brand small").textContent = L("App"); go("gate"); return; }
  const want = hasT() && !myCourses().length && (OWN() || !aiMine().length) ? "t" : (mode === "t" && hasT() ? "t" : "s");
  if (want !== mode || !root.querySelector("#qhNav button")) setMode(want, true);
  root.classList.add("on"); document.documentElement.classList.add("qh-open");
  if (location.hash !== "#app") try { history.pushState(null, "", "#app"); } catch (e) {}
  if (mode === "t" && tab === "home") tab = "thome";
  markDay(); go(tab || cur); snd("open"); greet();
}
/* guided tour for the sample logins: a spotlight moves over each part of the app with one short line */
const TOURS = {
  s: [["home", ".qh-hero", "Your next class with a live countdown. “Open live room” joins the Zoom class (wudu is asked first)."],
      ["home", ".qh-pray", "Namaz times for your city, with the next namaz countdown."],
      ["classes", '#qhNav [data-qt="classes"]', "All classes: live, recordings, the 3 questions after class and “Ask a doubt” to your teacher."],
      ["tests", '#qhNav [data-qt="tests"]', "Practice tests made from your classes, with score, trend and weak topics."],
      ["offline", '#qhNav [data-qt="offline"]', "Save lessons and questions to use without internet."],
      ["me", '#qhNav [data-qt="me"]', "Your streak, badges, certificate and receipts."]],
  t: [["thome", ".qh-hero", "The teacher’s next class: start it on Zoom, or update the link and every student gets it at once."],
      ["thome", ".qh-stats", "Students, classes and open doubts at a glance."],
      ["panel", '#qhNav [data-qt="panel"]', "Add a class with Zoom link and 3 questions, mark attendance and give students stars."],
      ["doubts", '#qhNav [data-qt="doubts"]', "Students’ doubts: type the answer and send. The student gets an alert."],
      ["namaz", '#qhNav [data-qt="namaz"]', "Namaz times with countdown."]]
};
function tour(kind) {
  const steps = TOURS[kind === "t" ? "t" : "s"]; if (!root || !steps) return; let n = 0;
  const ov = document.createElement("div"); ov.className = "qh-tour"; ov.innerHTML = `<div class="qh-spot"></div><div class="qh-tip"><small></small><p></p><div class="qh-row sp"><button class="qh-btn sm ghost" data-tq="x">Skip</button><button class="qh-btn sm pri" data-tq="n">Next</button></div></div>`;
  root.appendChild(ov); i18nDOM(ov);
  const show = async () => {
    if (n >= steps.length) { ov.querySelector(".qh-spot").style.cssText = "opacity:0"; const tip = ov.querySelector(".qh-tip"); tip.style.cssText = "left:16px;right:16px;top:30%";
      tip.innerHTML = `<p><b>${L(kind === "t" ? "That’s the teacher app ✓" : "That’s the student app ✓")}</b></p><p class="qh-mut">${L(kind === "t" ? "Now see the student side too." : "Now see the teacher side too.")}</p><div class="qh-row sp"><button class="qh-btn sm ghost" data-tq="x">${L("Close")}</button><button class="qh-btn sm pri" data-demotry="${kind === "t" ? "s" : "t"}">${L(kind === "t" ? "👨‍🎓 Sample student" : "👨‍🏫 Sample teacher")}</button></div>`; return; }
    const [tab, sel, txt] = steps[n]; if (cur !== tab) { go(tab); await new Promise(r => setTimeout(r, 1300)); }
    const el = root.querySelector(sel), sp = ov.querySelector(".qh-spot"), tip = ov.querySelector(".qh-tip");
    tip.querySelector("small").textContent = `${n + 1} / ${steps.length}`; tip.querySelector("p").textContent = L(txt);
    if (el) { el.scrollIntoView({ block: "center", behavior: "instant" }); const r = el.getBoundingClientRect(), R = root.getBoundingClientRect();
      sp.style.cssText = `left:${r.left - R.left - 6}px;top:${r.top - R.top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
      const below = r.top + r.height / 2 < R.height / 2; tip.style.cssText = below ? `left:16px;right:16px;top:${Math.min(R.height - 200, r.bottom - R.top + 16)}px` : `left:16px;right:16px;bottom:${Math.min(R.height - 140, R.bottom - r.top + 16)}px`; }
  };
  ov.addEventListener("click", e => { const b = e.target.closest("[data-tq]"); if (!b) return; e.stopPropagation(); if (b.dataset.tq === "x") { ov.remove(); go(kind === "t" ? "thome" : "home"); return; } n++; snd("tap"); show(); });
  show();
}
function greet() {
  let done = false; try { done = !!sessionStorage.getItem("qh-hi"); sessionStorage.setItem("qh-hi", "1"); } catch (e) {}
  if (done) return; const u = U();
  setTimeout(() => { say(u ? `${L("Assalamu Alaikum")}, ${(u.name || "").split(" ")[0]}! 🌙 ${L("Welcome back")}` : `${L("Assalamu Alaikum")}! 🌙 ${L("Welcome to Quranic Science")}`);
    if (u && IS_APP && !document.getElementById("top2v") && window.QS_CLIP) try { window.QS_CLIP("back"); } catch (e) {} }, 700);
}
function setMode(m, quiet) {
  mode = m; const nav = root.querySelector("#qhNav");
  nav.innerHTML = tabsNow().map(([id, l, p]) => `<button data-qt="${id}" aria-label="${L(l)}">${svg(p)}<span>${L(l)}</span></button>`).join("") + `<i class="qh-ind" id="qhInd"></i>`;
  root.classList.toggle("tmode", m === "t"); root.querySelector(".qh-brand small").textContent = L(m === "t" ? (OWN() ? "Owner" : "Teacher") : (IS_APP ? "Student" : "Student app"));
  cur = m === "t" ? "thome" : "home"; if (!quiet) go(cur);
}
function close(fromPop) {
  if (!root) return; root.classList.remove("on"); document.documentElement.classList.remove("qh-open"); clearInterval(timer);
  if (!fromPop && location.hash === "#app") try { history.back(); } catch (e) {}
}
/* Android students must use the Quranic Science app (voice alerts, saved videos, secure recordings). iPhone and computer keep the website. */
const needApp = tab => { try { return /Android/i.test(navigator.userAgent) && !IS_APP && !window.QS_DEMO && !(typeof OWN === "function" && OWN()) && mode !== "t" && ["home", "classes", "tests", "offline", "me"].includes(tab) && (myCourses().length > 0 || aiMine().length > 0); } catch (e) { return false; } };
const appGate = () => `<section class="qh-hero rv" style="--i:0;text-align:center"><div class="qh-logo" style="margin:0 auto 10px"><img src="/logo-sm.webp" alt=""></div>
  <span class="qh-chip gold">${L("Required")}</span><h2>${L("Please install the Quranic Science app")}</h2>
  <p class="qh-mut">${L("Your classes, recordings and tests now open in our Android app. It is free and uses the same account.")}</p>
  <div class="qh-acts" style="justify-content:center;margin-top:12px"><a class="qh-btn pri" href="/download/QuranicScience.apk">📲 ${L("Download the app")}</a><a class="qh-btn" href="intent://quranicscience.info/?app=1#Intent;scheme=https;package=info.quranicscience.app;end">${L("Already installed? Open it")}</a></div></section>
  <section class="qh-card rv" style="--i:1"><h3>${L("Why the app?")}</h3><div class="qh-li">🔔 ${L("Voice alerts for class time, fees, homework and certificates, even when the app is closed")}</div><div class="qh-li">🎬 ${L("Save class videos on your phone, a separate folder for every course, and watch without internet")}</div><div class="qh-li">🔒 ${L("Secure recordings and faster loading")}</div></section>
  <section class="qh-card rv" style="--i:2"><h3>${L("How to install")}</h3><ol class="qh-mut" style="padding-inline-start:20px;line-height:1.8"><li>${L("Tap Download the app.")}</li><li>${L("Open the downloaded file. If the phone asks, allow “Install unknown apps” for your browser.")}</li><li>${L("Tap Install, open the app and log in with the same Google account.")}</li></ol></section>`;
function go(tab) {
  cur = tab; clearInterval(timer);
  root.querySelectorAll("#qhNav [data-qt]").forEach((b, i) => { const on = b.dataset.qt === tab; b.classList.toggle("on", on); b.setAttribute("aria-current", on ? "page" : "false"); if (on) root.querySelector("#qhInd").style.setProperty("--x", i); });
  const main = root.querySelector("#qhMain");
  const render = async () => { main.innerHTML = `<div class="qh-load"><i></i><i></i><i></i></div>`; main.scrollTop = 0; try { main.innerHTML = needApp(tab) ? appGate() : await VIEWS[tab](); } catch (e) { main.innerHTML = `<div class="qh-card"><p>${L("Could not load. Please check your internet and try again.")}</p></div>`; console.log(e); } after(main); };
  if (document.startViewTransition && !RM) document.startViewTransition(render); else render();
}
function after(main) {
  try { window.trFill && trFill(main); } catch (e) {}
  i18nDOM(main);
  main.querySelectorAll("[data-count]").forEach(el => { const to = +el.dataset.count, t0 = performance.now(); if (RM) { el.textContent = to; return; } const f = t => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const cds = [...main.querySelectorAll("[data-cd]")]; if (cds.length) { const tick = () => cds.forEach(cd => { const s = Math.max(0, +cd.dataset.cd - Date.now()); const h = Math.floor(s / 36e5), m = Math.floor(s % 36e5 / 6e4), x = Math.floor(s % 6e4 / 1e3); cd.textContent = s ? (h ? `${h}h ` : "") + `${String(m).padStart(2, "0")}m ${String(x).padStart(2, "0")}s` : L(cd.dataset.done || "Live now"); }); tick(); timer = setInterval(tick, 1000); }
  if (!LITE && !RM && matchMedia("(pointer:fine)").matches) main.querySelectorAll(".tilt").forEach(c => { c.onpointermove = e => { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`; c.style.setProperty("--mx", (px + .5) * 100 + "%"); c.style.setProperty("--my", (py + .5) * 100 + "%"); }; c.onpointerleave = () => c.style.transform = ""; });
}
const ring = (pct, size = 64, lbl = "") => `<div class="qh-ring" style="--p:${Math.max(0, Math.min(100, pct))};--s:${size}px"><b><span data-count="${Math.round(pct)}">0</span>%</b>${lbl ? `<small>${E(lbl)}</small>` : ""}</div>`;
const empty = (icon, h, p, btn) => `<div class="qh-card qh-empty"><div class="qh-emo">${icon}</div><h3>${h}</h3><p>${p}</p>${btn || ""}</div>`;


/* ---------- namaz times (Aladhan, free) ---------- */
const PR = [["Fajr", "فجر"], ["Sunrise", "طلوع"], ["Dhuhr", "ظہر"], ["Asr", "عصر"], ["Maghrib", "مغرب"], ["Isha", "عشاء"]];
const tfetch = (u, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms); return fetch(u, { signal: c.signal }).finally(() => clearTimeout(t)); };
async function loc() {
  const l = LSg("qs-loc", null); if (l && (l.lat || l.addr)) return l;
  const u = U() || {}; if (u.city) return { city: u.city, addr: u.city };
  try { const a = await (await tfetch("https://ipapi.co/json/", 3000)).json(); if (a && a.latitude) { const o = { t: Date.now(), city: a.city || "", lat: a.latitude, lon: a.longitude }; LSs("qs-loc", o); return o; } } catch (e) {}
  return { city: "Mumbai", lat: 19.076, lon: 72.8777 };
}
async function prayers() {
  const day = ymd(Date.now()), c = LSg("qh-pr", null); if (c && c.day === day) return c;
  const l = await loc(), sc = LSg("qs-school", 1), d = new Date(), ds = `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
  try { const u = l.addr && !l.lat ? `https://api.aladhan.com/v1/timingsByAddress/${ds}?address=${encodeURIComponent(l.addr)}&method=1&school=${sc}` : `https://api.aladhan.com/v1/timings/${ds}?latitude=${l.lat}&longitude=${l.lon}&method=1&school=${sc}`;
    const j = (await (await tfetch(u, 5000)).json()).data; const o = { day, city: l.city || "", t: {}, hijri: j.date && j.date.hijri ? `${j.date.hijri.day} ${j.date.hijri.month.en} ${j.date.hijri.year}` : "" };
    PR.forEach(([k]) => o.t[k] = String(j.timings[k]).slice(0, 5)); LSs("qh-pr", o); return o; } catch (e) { return c; }
}
const at = hm => { const [h, m] = hm.split(":").map(Number), d = new Date(); d.setHours(h, m, 0, 0); return +d; };
const fmt12 = hm => { const [h, m] = hm.split(":").map(Number); return `${(h % 12) || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
function nextPr(p) { const now = Date.now(); for (const [k, ur] of PR) { if (k === "Sunrise") continue; const t = at(p.t[k]); if (t > now) return { k, ur, t }; } return { k: "Fajr", ur: "فجر", t: at(p.t.Fajr) + DAY }; }
async function prayerCard(i) {
  const p = await prayers(); if (!p) return "";
  const n = nextPr(p);
  return `<section class="qh-card qh-pray tilt rv" style="--i:${i}"><div class="qh-shine"></div><div class="qh-row sp"><div><small class="qh-mut">${L("🕌 Next namaz")}${p.city ? " · " + E(p.city) : ""}</small><h3>${L(n.k)} ${LG && LG !== "en" ? "" : `<span class="qh-ur">${n.ur}</span>`} <bdi dir="ltr">· ${fmt12(p.t[n.k])}</bdi></h3></div><div class="qh-cd sm" data-cd="${n.t}" data-done="Now">--</div></div>
    <div class="qh-prow">${PR.map(([k]) => `<div class="${k === n.k ? "on" : ""}"><small>${L(k)}</small><b>${fmt12(p.t[k]).replace(" ", "")}</b></div>`).join("")}</div>${p.hijri ? `<small class="qh-mut">📅 ${E(p.hijri)} AH</small>` : ""}</section>`;
}

/* ---------- views ---------- */
async function nextClass() {
  let best = null;
  for (const x of myCourses()) { const cls = await classes(x); cls.forEach(k => { const t = tm(k); if (t && t + 75 * 6e4 > Date.now() && (!best || t < best.t)) best = { x, k, t }; }); }
  return best;
}
const VIEWS = {
  async lang() {
    return `<section class="qh-welcome rv" style="--i:0"><div class="qh-logo sm"><img src="/logo-sm.webp" alt=""></div><h2 data-noi18n>Choose your language<br><span class="qh-mut">اپنی زبان چنیں · अपनी ज़बान चुनें · اختر لغتك</span></h2></section>
      <section class="qh-langbig rv" style="--i:1" data-noi18n>${LANGS.map(([c, n]) => `<button data-lang="${c}" lang="${c}"><b>${n}</b><small>${{ en: "English", ur: "Urdu", hi: "Hindi", ar: "Arabic" }[c]}</small></button>`).join("")}</section>`;
  },
  async gate() {
    const u = U() || {}, role = LSg("qh-role", "s"), enrolled = myCourses().length > 0 || aiMine().length > 0, teacher = hasT();
    const hi = langChips() + `<section class="qh-welcome rv" style="--i:0"><div class="qh-av">${u.photo ? `<img src="${E(u.photo)}" alt="">` : E((u.name || "S")[0])}</div><h2>${L("Assalamu Alaikum")}, ${E((u.name || "").split(" ")[0])}</h2><small class="qh-mut">${E(u.email || "")}</small></section>`;
    if (teacher && (role === "t" || !enrolled)) return hi + `<section class="qh-card rv" style="--i:1"><h3>👨‍🏫 Teacher code</h3><p class="qh-mut">Enter the teacher code the owner sent you on WhatsApp, with your mobile number. Only once on this phone.</p><button class="qh-btn pri" data-tlogin="1">Enter teacher code</button>${enrolled ? `<button class="qh-btn ghost sm" data-role="s">I am a student</button>` : ""}</section>`;
    if (!enrolled) return hi + `<section class="qh-card rv" style="--i:1"><h3>This app is for enrolled students</h3><p class="qh-mut">We could not find a paid course on this Google account. Join a course on our website. After your fee is confirmed, log in here with the same Google account. Your classes open by themselves.</p>
      <div class="qh-acts"><button class="qh-btn pri" data-web="#learn">Join a course</button><button class="qh-btn" data-logout="1">Use another Google account</button></div>
      <p class="qh-mut">Teacher? Ask the owner to add your Gmail.</p><button class="qh-link" data-role="t">Enter your teacher code</button></section>`;
    return hi + `<section class="qh-card rv" style="--i:1"><h3>👨‍🎓 Your student code</h3><p class="qh-mut">Type the student code from your WhatsApp message (for example ABC123E or ABC123E-TAJ). Only once on this phone.</p>
      <input class="qh-in" id="qhCode" autocomplete="off" autocapitalize="characters" placeholder="Student code" maxlength="20" value="${window.QS_DEMO ? E(u.code || "") : ""}">${window.QS_DEMO ? `<small class="qh-mut">Sample login: the code is filled in for you.</small>` : ""}<button class="qh-btn pri" data-code="1">Open my app</button>
      ${teacher ? `<button class="qh-btn ghost sm" data-role="t">I am a teacher</button>` : ""}<p class="qh-mut">Lost your code? It is on your fee receipt, or ask us on WhatsApp.</p></section>`;
  },
  async welcome() {
    return langChips() + `<section class="qh-welcome rv" style="--i:0"><div class="qh-logo"><img src="/logo-sm.webp" alt="Quranic Science" onerror="this.src='/icon-192.png'"></div>
      <h1>Quranic Science</h1><p class="qh-tag">Ilm Jo Soch Badal De</p><p class="qh-mut">Live Tajweed, Arabic and AI classes · tests · offline lessons · namaz times</p>
      <div class="qh-only">🔒 This app is only for enrolled students and teachers of Quranic Science.</div>
      <div class="qh-role"><button class="qh-tile big" data-login="s"><span>👨‍🎓</span><b>I am a student</b><small>Login with Google, that’s all</small></button>
      <button class="qh-tile big" data-login="t"><span>👨‍🏫</span><b>I am a teacher</b><small>Google login + your teacher code</small></button></div>
      <small class="qh-mut">Not a student yet? Join a course on our website, then you get your code on WhatsApp.</small>
      <div class="qh-demo"><span>👀 Just looking? Try a sample login</span><div class="qh-acts"><button class="qh-btn sm" data-demotry="s">Sample student</button><button class="qh-btn sm" data-demotry="t">Sample teacher</button></div></div></section>
      <section class="qh-grid rv" style="--i:1"><button class="qh-tile" data-web="#learn"><span>🎓</span><b>Join a course</b></button><button class="qh-tile" data-web="#quran"><span>📖</span><b>Quran & science videos</b></button></section>
      ${await prayerCard(2)}`;
  },
  async home() {
    const u = U(), st = streak(), mc = myCourses(), nx = await nextClass(), hr = new Date().getHours();
    const hi = hr < 12 ? "Good morning" : hr < 17 ? "Good afternoon" : "Good evening";
    let h = `<section class="qh-hello rv" style="--i:0"><div><small>${L("Assalamu Alaikum")} · ${L(hi)}</small><h1>${E((u.name || "Student").split(" ")[0])} 👋</h1></div>
      <button class="qh-flame ${st.today ? "lit" : ""}" data-qt="me" aria-label="Streak ${st.n} days"><span>🔥</span><b data-count="${st.n}">0</b><small>day streak</small></button></section>`;
    h += aiHTML(1);
    if (!mc.length) {
      if (!aiMine().length) h += empty("🎓", "Start learning with us", "Join a course to unlock live classes, tests, offline lessons, badges and your progress dashboard.", `<button class="qh-btn pri" data-web="#learn">See courses</button>`);
      return h + promo();
    }
    if (nx) {
      const live = Date.now() >= nx.t - 15 * 6e4, nlk = locks(await classes(nx.x), prog(nx.x)).has(kid(nx.k));
      h += `<section class="qh-hero tilt rv ${live ? "live" : ""}" style="--i:1"><div class="qh-shine"></div>
        <div class="qh-row"><span class="qh-chip ${live ? "red" : ""}">${live ? "● LIVE" : "Next class"}</span><span class="qh-chip ghost">${E(nx.x.c.name)}</span></div>
        <h2>${E(T(nx.k.title) || L("Class") + " " + (nx.k.n || ""))}</h2>
        <p class="qh-when">${new Date(nx.t).toLocaleString(LOC(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p>${nx.k.tname ? `<p class="qh-teach"><span>👨‍🏫 Your teacher</span>: <b>${E(nx.k.tname)}</b></p>` : ""}
        <div class="qh-cd" data-cd="${nx.t}">--</div>
        ${nlk ? lockHTML() : ""}<div class="qh-row">${nlk ? "" : `<button class="qh-btn pri" data-room="${nx.x.i}|${E(kid(nx.k))}">${live ? "Join live class" : "Open live room"}</button>`}<button class="qh-btn" data-cls="${nx.x.i}">All classes</button></div></section>`;
    } else if (Date.now() < START) h += `<section class="qh-hero tilt rv" style="--i:1"><div class="qh-shine"></div><div class="qh-row"><span class="qh-chip">${L("First batch")}</span></div><h2>${L("Classes start on 1 January")}</h2><p class="qh-when">${new Date(START).toLocaleDateString(LOC(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p><div class="qh-cd" data-cd="${START}">--</div><p class="qh-mut">${L("Your teacher, class time and Zoom link appear here before the first class. You get a reminder 30 minutes before.")}</p></section>`;
    else h += `<section class="qh-card rv" style="--i:1"><h3>No class scheduled right now</h3><p class="qh-mut">Your teacher adds the next class here. You get a WhatsApp and app reminder 30 minutes before.</p></section>`;
    h += `<div id="qhPrayBox"></div>`; prayerCard(2).then(html => { const el = root && root.querySelector("#qhPrayBox"); if (el && html) el.outerHTML = html; }).catch(() => {});
    /* today's goals */
    const x0 = mc[0], LDp = leaders(x0).catch(() => null), [cls0, a0] = await Promise.all([classes(x0), attendance(x0)]), p0 = prog(x0);
    const todayCls = cls0.find(k => tm(k) && ymd(tm(k)) === ymd(Date.now()));
    const g = [[!!(todayCls && (a0[kid(todayCls)] || a0[classKey(todayCls)])), todayCls ? "Attend today’s class" : "No class today, revise one recording"],
      [!!(todayCls && p0.qz && p0.qz[kid(todayCls)] && p0.qz[kid(todayCls)].ok), "Answer the 3 class questions"],
      [tests(x0).some(r => ymd(r.ts) === ymd(Date.now())), "Take a 2-minute practice test"]];
    const gd = g.filter(z => z[0]).length;
    h += `<section class="qh-card rv" style="--i:2"><div class="qh-row sp"><h3>Today’s goals</h3><span class="qh-chip gold">${gd}/3</span></div>
      ${g.map(([ok, t], j) => `<div class="qh-goal ${ok ? "ok" : ""}"><i>${ok ? "✓" : j + 1}</i><span>${t}</span></div>`).join("")}
      ${g[2][0] ? "" : `<button class="qh-btn sm" data-test="${x0.i}">Start practice test</button>`}</section>`;
    /* progress rings */
    h += `<section class="rv" style="--i:3"><h3 class="qh-h">My courses</h3><div class="qh-scroll">`;
    const ATT = await Promise.all(mc.map(attendance));
    for (const x of mc) { const a = ATT[mc.indexOf(x)]; let pr = { pct: 0 }; try { pr = courseProgress(x.c, a); } catch (e) {} h += `<button class="qh-course tilt" data-cls="${x.i}">${ring(pr.pct, 70)}<b>${E(x.c.name)}</b><small>${Object.keys(a).length} ${L("classes attended")}</small></button>`; }
    h += `</div></section>`;
    /* star students */
    const LD = await Promise.race([LDp, new Promise(r => setTimeout(() => r(null), 1500))]);
    if (LD && (LD.list || []).length) h += `<section class="qh-card rv" style="--i:4"><div class="qh-row sp"><h3>⭐ This week’s Star Students</h3><small class="qh-mut">${E(mc[0].c.name)}</small></div>
      <div class="qh-podium">${LD.list.slice(0, 3).map((r, j) => `<div class="p${j + 1} ${r.uid === u.uid ? "me" : ""}"><span>${["🥇", "🥈", "🥉"][j]}</span><b>${E((r.name || "").split(" ")[0])}</b><small>${r.score}/100</small></div>`).join("")}</div>
      ${LD.list.some(r => r.uid === u.uid) ? `<p class="qh-ok">MashaAllah, you are on the list this week! 🎉</p>` : `<p class="qh-mut">Attend, answer and practise every day to see your name here next week.</p>`}</section>`;
    return h + promo();
  },
  async namaz() {
    const p = await prayers(); if (!p) return empty("🕌", "Namaz times", "Could not load namaz times. Please check your internet.", "");
    const n = nextPr(p);
    return `<section class="qh-room rv" style="--i:0"><small class="qh-mut">${E(p.city || "")} ${p.hijri ? "· " + E(p.hijri) + " AH" : ""}</small><div class="qh-pulse on gold"><span>${n.ur}</span></div><h2>${L(n.k)} <bdi dir="ltr">· ${fmt12(p.t[n.k])}</bdi></h2><div class="qh-cd big" data-cd="${n.t}" data-done="Now">--</div></section>
      <section class="qh-card rv" style="--i:1">${PR.map(([k, ur]) => `<div class="qh-prl ${k === n.k ? "on" : ""}"><span>${L(k)} ${LG && LG !== "en" ? "" : `<i class="qh-ur">${ur}</i>`}</span><b>${fmt12(p.t[k])}</b></div>`).join("")}</section>
      <p class="qh-mut qh-c">Times by Aladhan (Karachi method). Change Hanafi / Shafi'i Asr in the website's Namaz section.</p>`;
  },
  async thome() {
    const u = U(), T0 = TEACH.me || {}, own = OWN();
    if (!isT()) return `<section class="qh-hello rv" style="--i:0"><div><small>Assalamu Alaikum</small><h1>${E((u.name || "Teacher").split(" ")[0])} 👋</h1></div></section>` + empty("🔐", "Verify your teacher code", "Enter the teacher code the owner sent you on WhatsApp, once. Then your class tools open here.", `<button class="qh-btn pri" data-tlogin="1">Enter teacher code</button>`);
    const cs = own ? COURSES().map((c, i) => ({ c, i })) : COURSES().map((c, i) => ({ c, i })).filter(x => ckey(x.c) === T0.course);
    let h = `<section class="qh-hello rv" style="--i:0"><div><small>${L("Assalamu Alaikum")} · ${L(own ? "Owner" : "Teacher")}</small><h1>${E((u.name || "Teacher").split(" ")[0])} 👋</h1></div>${(myCourses().length && !own) || (own && aiMine().length) ? `<button class="qh-btn sm" data-mode="s">Student view</button>` : ""}</section>`;
    if (own) h += aiHTML(1);
    let next = null, nCls = 0, openD = 0, nStu = 0;
    for (const x of cs) { let cls = []; try { cls = await fetchClasses(ckey(x.c), own ? null : (T0.batch === "ALL" ? null : T0.batch)) || []; } catch (e) {} nCls += cls.length;
      cls.forEach(k => { const t = tm(k); if (t && t + 75 * 6e4 > Date.now() && (!next || t < next.t)) next = { x, k, t }; }); }
    try { let q = AUTH.fb.db.collection("doubts"); q = own ? q.where("status", "==", "open") : q.where("course", "==", T0.course); openD = (await q.get()).docs.map(d => d.data()).filter(d => d.status === "open" && (own || !T0.batch || T0.batch === "ALL" || !d.batch || d.batch === T0.batch)).length; } catch (e) {}
    try { if (!own) nStu = (await AUTH.fb.db.collection("users").where(`access.${T0.course}`, "==", true).get()).docs.filter(d => T0.batch === "ALL" || d.data().batch === T0.batch).length; } catch (e) {}
    if (next) { const live = Date.now() >= next.t - 60 * 6e4;
      h += `<section class="qh-hero tilt rv ${Date.now() >= next.t - 15 * 6e4 ? "live" : ""}" style="--i:1"><div class="qh-shine"></div><div class="qh-row"><span class="qh-chip ${live ? "red" : "cyan"}">${live ? "Starts soon" : "Your next class"}</span><span class="qh-chip ghost">${E(next.x.c.name)} · ${L("Class")} ${next.k.n || ""}</span></div>
        <h2>${E(T(next.k.title))}</h2><p class="qh-when">${new Date(next.t).toLocaleString(LOC(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</p><div class="qh-cd" data-cd="${next.t}">--</div>
        <div class="qh-row">${zoomOf(next.k) ? `<button class="qh-btn pri" data-zoom="${E(zoomOf(next.k))}">🎥 Start class on Zoom</button>` : ""}<button class="qh-btn" data-edit="${next.x.i}|${E(next.k.id || "")}">✏️ Update link</button></div>
        <p class="qh-mut">Open Zoom 1 hour before. If the link changed, update it here and every student gets the new one at once.</p></section>`; }
    else h += `<section class="qh-card rv" style="--i:1"><h3>No upcoming class</h3><p class="qh-mut">Add your next class with the date, Zoom link and 3 questions. Students see it instantly.</p></section>`;
    h += `<section class="qh-stats rv" style="--i:2">${own ? "" : `<div><b data-count="${nStu}">0</b><small>students</small></div>`}<div><b data-count="${nCls}">0</b><small>classes</small></div><button data-qt="doubts"><b data-count="${openD}">0</b><small>open doubts</small></button></section>`;
    h += `<section class="qh-card rv" style="--i:3"><h3>Quick actions</h3><div class="qh-grid">
      <button class="qh-tile" data-edit="${cs[0] ? cs[0].i : 0}|"><span>➕</span><b>Add a class</b></button>
      <button class="qh-tile" data-qt="panel"><span>🗂️</span><b>Classes & attendance</b></button>
      <button class="qh-tile" data-qt="doubts"><span>💬</span><b>Answer doubts</b></button>
      <button class="qh-tile" data-qt="panel"><span>⭐</span><b>Rate students</b></button>
      <button class="qh-tile" data-out="https://zoom.us/meeting/schedule"><span>📅</span><b>Schedule Zoom</b></button>
      <button class="qh-tile" data-out="https://drive.google.com/drive/my-drive"><span>☁️</span><b>Upload recording</b></button></div></section>`;
    h += await prayerCard(4);
    return h;
  },
  async panel() {
    if (!isT()) return empty("🔐", "Verify your teacher code", "Enter your teacher code once to manage your class.", `<button class="qh-btn pri" data-tlogin="1">Enter teacher code</button>`);
    setTimeout(async () => { const box = root.querySelector("#qhPanel"); if (!box) return; try { if (!OWN()) { TEACH.ok = true; window.__qsTeachOK = U().uid; } await openTeacherPanel(box); } catch (e) { box.innerHTML = `<p class="qh-mut">Could not open. Please try again.</p>`; } }, 50);
    return `<section class="qh-card qh-embed rv" style="--i:0"><div id="qhPanel"><div class="qh-load"><i></i><i></i><i></i></div></div></section>`;
  },
  async doubts() {
    if (!isT()) return empty("🔐", "Verify your teacher code", "Enter your teacher code once to answer student doubts.", `<button class="qh-btn pri" data-tlogin="1">Enter teacher code</button>`);
    const own = OWN(), T0 = TEACH.me || {}; let list = [];
    try { let q = AUTH.fb.db.collection("doubts"); q = own ? q.orderBy("ts", "desc").limit(150) : q.where("course", "==", T0.course); list = (await q.get()).docs.map(d => Object.assign({ id: d.id }, d.data())); } catch (e) {}
    if (!own && T0.batch && T0.batch !== "ALL") list = list.filter(d => !d.batch || d.batch === T0.batch);
    list.sort((a, b) => (a.answer ? 1 : 0) - (b.answer ? 1 : 0) || b.ts - a.ts);
    const op = list.filter(d => !d.answer).length;
    let h = `<section class="qh-card rv" style="--i:0"><div class="qh-row sp"><h3>Student doubts</h3><span class="qh-chip ${op ? "red" : "green"}">${op} ${L("open")}</span></div><p class="qh-mut">Type your answer and send. The student gets a free app / WhatsApp alert.</p></section>`;
    if (!list.length) return h + empty("💬", "No doubts yet", "When a student asks, it appears here.", "");
    return h + list.slice(0, 60).map((d, j) => `<article class="qh-card qh-doubt rv ${d.answer ? "done" : ""}" style="--i:${Math.min(j + 1, 8)}"><div class="qh-row sp"><b>${E(d.name || "Student")} <small class="qh-mut">${E(d.code || "")}</small></b><small class="qh-mut">${new Date(d.ts).toLocaleString(LOC(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small></div>
      <p class="qh-qtext" dir="auto">❓ <span data-trto="${LG || "en"}">${E(d.q)}</span></p>${d.ai ? `<details><summary class="qh-mut">AI's quick reply to the student</summary><p class="qh-mut" dir="auto">${E(d.ai)}</p></details>` : ""}
      <textarea class="qh-ta" data-dans="${E(d.id)}" dir="auto" placeholder="Write your answer…">${E(d.answer || "")}</textarea><div class="qh-row sp"><small class="qh-mut">${d.answer ? "✓ Answered" : ""}</small><button class="qh-btn sm pri" data-dsend="${E(d.id)}">${d.answer ? "Update answer" : "Send answer"}</button></div></article>`).join("");
  },
  async classes() {
    const mc = myCourses(); if (!mc.length && aiMine().length) return aiHTML(0) + `<p class="qh-mut rv" style="--i:1">${L("Your AI lessons open inside the app. Open a course and continue where you stopped.")}</p>`;
    if (!mc.length) return empty("🎥", "No classes yet", "Join a course to see your live classes and recordings here.", `<button class="qh-btn pri" data-web="#learn">See courses</button>`);
    const x = mc[Math.min(sel, mc.length - 1)], cls = await classes(x), a = await attendance(x), p = prog(x), HWROWS = cls.some(k => k.hw) ? await hwRows() : [];
    let h = seg(mc); const tn = (cls.slice().reverse().find(k => k.tname) || {}).tname;
    if (tn) h += `<p class="qh-teach rv" style="--i:0"><span>👨‍🏫 Your teacher</span>: <b>${E(tn)}</b></p>`;
    const LK = locks(cls, p);
    const LOW = cls.filter(k => { const z = (p.qz || {})[kid(k)]; return z && !z.ok && (z.tries || 0) >= 2; }).length;
    if (LOW) h += `<section class="qh-card qh-lowp rv" style="--i:0"><b>⚠️ ${L("Your progress is low")}</b><p class="qh-mut">${L("You could not pass the class questions after 2 attempts. Message your teacher – they will explain and open your next class.")}</p><button class="qh-btn sm pri" data-qsdoubt="${x.i}">💬 ${L("Message my teacher")}</button></section>`;
    h += `<div class="qh-tl">` + cls.map((k, j) => {
      const t = tm(k), at = a[kid(k)] || a[classKey(k)], ok = p.qz && p.qz[kid(k)] && p.qz[kid(k)].ok, lk = LK.has(kid(k));
      const live = t && Date.now() >= t - 15 * 6e4 && Date.now() <= t + 3 * 36e5, up = t && Date.now() < t - 15 * 6e4, miss = t && !at && Date.now() > t + 3 * 36e5;
      const st = at ? ["Attended", "green"] : live ? ["● Live now", "red"] : up ? ["Upcoming", "cyan"] : miss ? ["Missed", "dim"] : ["Open", "cyan"];
      const saved = !!LSg("qh-off", {})[ckey(x.c) + "|" + kid(k)];
      return `<article class="qh-cls rv ${live ? "live" : ""}" style="--i:${j}"><div class="qh-dot ${st[1]}"></div><div class="qh-cbody">
        <div class="qh-row sp"><small class="qh-mut">${L("Class")} ${k.n || j + 1}${t ? " · " + new Date(t).toLocaleString(LOC(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : ""}</small><span class="qh-chip ${st[1]}">${st[0]}</span></div>
        <h4>${E(T(k.title) || L("Class") + " " + (j + 1))}</h4>
        ${lk ? lockHTML() : ""}<div class="qh-acts">${lk ? "" : live || up ? `<button class="qh-btn sm pri" data-room="${x.i}|${E(kid(k))}">${live ? "Join" : "Live room"}</button>` : ""}
          ${k.recording && !lk ? `<button class="qh-btn sm" data-rec="${E(k.recording)}" data-ci="${x.i}">▶ Recording</button>` : ""}
          ${(k.qs || []).length && !lk && (at || !t || Date.now() > t) ? `<button class="qh-btn sm" data-cls="${x.i}">${ok ? "✓ Questions" : "3 questions"}</button>` : ""}
          ${(k.qs || []).length && !lk ? `<button class="qh-btn sm ${saved ? "on" : ""}" data-save="${x.i}|${E(kid(k))}">${saved ? "✓ Saved" : "⤓ Offline"}</button>` : ""}
          ${k.recording && !lk && NV() && vdlUrl(k.recording) ? (() => { const vid = ckey(x.c) + "|" + kid(k), have = vList().some(v => v.id === vid), p = VDL[vid]; return `<button class="qh-btn sm ${have ? "on" : ""}" data-vdl="${E(vid)}" data-vci="${x.i}" data-vk="${E(kid(k))}" ${p != null ? "disabled" : ""}>${have ? "✓ " + L("Video saved") : p != null ? "⤓ " + p + "%" : "⤓ " + L("Save video")}</button>`; })() : ""}</div>${!lk ? briefBox(k) + hwBox(x, k, cls, HWROWS) : ""}</div></article>`;
    }).join("") + `</div>`;
    return h + `<section class="qh-card qh-promo rv" style="--i:20"><div><b>💬 Ask your teacher</b><p class="qh-mut">Stuck on something? Your teacher answers here, AI replies at once.</p></div><button class="qh-btn sm pri" data-qsdoubt="${x.i}">Ask a doubt</button></section>`;
  },
  async tests() {
    const mc = myCourses(); if (!mc.length && aiMine().length) return aiHTML(0) + `<p class="qh-mut rv" style="--i:1">${L("Every AI lesson has its own questions and practice. Open your course to start.")}</p>`;
    if (!mc.length) return empty("📝", "Practice tests", "Join a course to practise with tests made from your own classes.", `<button class="qh-btn pri" data-web="#learn">See courses</button>`);
    const x = mc[Math.min(sel, mc.length - 1)], bank = await qbank(x), hist = tests(x);
    let h = seg(mc);
    h += `<section class="qh-hero tilt rv" style="--i:0"><div class="qh-shine"></div><span class="qh-chip gold">Practice test</span><h2>${bank.length ? `${Math.min(10, bank.length)} ${L("questions")} · ${L("about")} ${Math.max(1, Math.round(Math.min(10, bank.length) * .4))} ${L("min")}` : L("Unlocks after your first class")}</h2>
      <p class="qh-mut">Questions come from your classes. Instant answers, then a full analysis. Works offline too.</p>
      ${bank.length ? `<div class="qh-row"><button class="qh-btn pri" data-test="${x.i}">Start test</button>${hist.length && hist[0].wrongIds && hist[0].wrongIds.length ? `<button class="qh-btn" data-test="${x.i}|wrong">Retry my mistakes</button>` : ""}</div>` : ""}</section>`;
    if (!hist.length) return h + `<div class="qh-card rv" style="--i:1"><p class="qh-mut">Your results and weak topics will appear here after your first test.</p></div>`;
    const sc = hist.map(r => Math.round(r.score / r.total * 100)), avg = Math.round(sc.reduce((s, v) => s + v, 0) / sc.length), best = Math.max(...sc);
    const wrong = {}; hist.slice(0, 10).forEach(r => (r.wrongIds || []).forEach(id => wrong[id] = (wrong[id] || 0) + 1));
    const byCls = {}; bank.forEach(q => byCls[q.kid] = q.ktitle);
    const weak = Object.entries(wrong).map(([id, n]) => [id.split("#")[0], n]).reduce((m, [c, n]) => (m[c] = (m[c] || 0) + n, m), {});
    h += `<section class="qh-stats rv" style="--i:1"><div>${ring(avg, 74, "average")}</div><div><b data-count="${best}">0</b><small>best %</small></div><div><b data-count="${hist.length}">0</b><small>tests</small></div></section>`;
    h += `<section class="qh-card rv" style="--i:2"><h3>Score trend</h3>${spark(sc.slice(0, 12).reverse())}</section>`;
    const wk = Object.entries(weak).sort((a, b) => b[1] - a[1]).slice(0, 4);
    h += `<section class="qh-card rv" style="--i:3"><h3>Focus on these classes</h3>${wk.length ? wk.map(([c, n]) => `<div class="qh-weak"><span>${E(byCls[c] || L("Class"))}</span><i style="--w:${Math.min(100, n * 25)}%"></i><small>${n} ${L(n > 1 ? "mistakes" : "mistake")}</small></div>`).join("") : `<p class="qh-ok">No weak topic. Excellent! 🌟</p>`}</section>`;
    h += `<section class="qh-card rv" style="--i:4"><h3>History</h3>${hist.slice(0, 8).map(r => `<div class="qh-hist"><span>${new Date(r.ts).toLocaleDateString(LOC(), { day: "numeric", month: "short" })}</span><b>${r.score}/${r.total}</b><small>${Math.round(r.time / 1000)}s</small></div>`).join("")}</section>`;
    return h;
  },
  async offline() {
    const off = LSg("qh-off", {}), items = Object.entries(off);
    let used = ""; try { const e = await navigator.storage.estimate(); used = `${(e.usage / 1048576).toFixed(1)} ${L("MB used")}`; } catch (e) {}
    let h = `<section class="qh-card rv" style="--i:0"><div class="qh-row sp"><h3>Offline lessons</h3><span class="qh-chip ${navigator.onLine === false ? "red" : "green"}">${navigator.onLine === false ? "Offline" : "Online"}</span></div>
      <p class="qh-mut"><span>Saved lessons, their questions and your practice tests open even without internet.</span> <span>${used}</span></p>
      ${myCourses().length ? `<button class="qh-btn sm" data-saveall="1">⤓ Save all my classes</button>` : ""}</section>`;
    const vids = NV() ? vList() : [];
    if (NV()) { let mb = 0; try { mb = (+QSNative.offUsed() || 0) / 1048576; } catch (e) {} h += `<section class="qh-card rv" style="--i:1"><div class="qh-row sp"><h3>🎬 ${L("Saved videos")}</h3><small class="qh-mut">${mb.toFixed(0)} MB</small></div><p class="qh-mut">${L("Class videos kept inside this app, a separate folder for every course. They play without internet.")}</p></section>`; }
    if (!items.length && !vids.length) return h + empty("📥", "Nothing saved yet", "Tap “⤓ Offline” or “⤓ Save video” on any class to keep it on this phone.", "");
    const groups = {}; items.forEach(([id, v]) => { (groups[v.course] = groups[v.course] || { les: [], vid: [] }).les.push([id, v]); });
    vids.forEach(v => { (groups[v.courseName || v.course] = groups[v.courseName || v.course] || { les: [], vid: [] }).vid.push(v); });
    let j = 2;
    Object.keys(groups).sort().forEach(cn => { const g = groups[cn];
      h += `<h3 class="qh-grp rv" style="--i:${j++};margin:18px 4px 8px">📚 ${E(cn)} <small class="qh-mut">· ${g.vid.length} ${L("videos")} · ${g.les.length} ${L("lessons")}</small></h3>`;
      h += g.vid.sort((a, b) => (a.n || 0) - (b.n || 0)).map(v => `<article class="qh-cls rv" style="--i:${j++}"><div class="qh-dot green"></div><div class="qh-cbody">
        <small class="qh-mut">🎬 ${L("Video")} · ${((v.size || 0) / 1048576).toFixed(0)} MB</small><h4>${E(v.title)}</h4>
        <div class="qh-acts"><button class="qh-btn sm pri" data-vplay="${E(v.id)}" data-vt="${E(v.title)}">▶ ${L("Play")}</button><button class="qh-btn sm ghost" data-vdel="${E(v.id)}">${L("Delete")}</button></div></div></article>`).join("");
      h += g.les.sort((a, b) => (a[1].n || 0) - (b[1].n || 0)).map(([id, v]) => `<article class="qh-cls rv" style="--i:${j++}"><div class="qh-dot cyan"></div><div class="qh-cbody">
        <small class="qh-mut">📝 ${L("saved")} ${new Date(v.ts).toLocaleDateString(LOC())}</small><h4>${E(v.title)}</h4>
        <div class="qh-acts"><button class="qh-btn sm" data-read="${E(id)}">Open lesson</button>${v.recording ? `<button class="qh-btn sm" data-rec="${E(v.recording)}">▶ Recording</button>` : ""}<button class="qh-btn sm ghost" data-del="${E(id)}">Remove</button></div></div></article>`).join("");
    });
    return h;
  },
  async me() {
    const u = U(), st = streak(), { got, stats } = await earned(st);
    let h = `<section class="qh-me rv" style="--i:0"><div class="qh-av">${u.photo ? `<img src="${E(u.photo)}" alt="">` : E((u.name || "S")[0])}</div><div><h2>${E(u.name || "Student")}</h2><small class="qh-mut">${E(u.code || u.email || "")}</small></div></section>`;
    h += `<section class="qh-stats rv" style="--i:1"><div><b data-count="${st.n}">0</b><small>🔥 streak</small></div><div><b data-count="${st.best}">0</b><small>best streak</small></div><div><b data-count="${stats.att}">0</b><small>classes</small></div><div><b data-count="${stats.qz}">0</b><small>quizzes</small></div></section>`;
    /* 12-week calendar */
    const s = st.days, d0 = new Date(); d0.setHours(12, 0, 0, 0);
    const start = new Date(+d0 - 83 * DAY); start.setDate(start.getDate() - ((start.getDay() + 6) % 7));   /* start on a Monday, 12 weeks */
    let cells = ""; for (let d = new Date(start); d <= d0; d = new Date(+d + DAY)) cells += `<i class="${s.has(ymd(d)) ? "on" : ""} ${d.getDay() === HOLIDAY() ? "hol" : ""}" title="${ymd(d)}"></i>`;
    h += `<section class="qh-card rv" style="--i:2"><div class="qh-row sp"><h3>Learning calendar</h3><small class="qh-mut">holiday never breaks your streak</small></div><div class="qh-heat">${cells}</div></section>`;
    h += `<section class="qh-card rv" style="--i:3"><div class="qh-row sp"><h3>Badges</h3><span class="qh-chip gold">${got.size}/${BADGES.length}</span></div><div class="qh-badges">${BADGES.map(([id, ic, n, d]) => `<div class="qh-badge ${got.has(id) ? "on" : ""}" title="${E(d)}"><span>${ic}</span><b>${n}</b><small>${d}</small></div>`).join("")}</div></section>`;
    const mc = myCourses();
    if (mc.length) h += `<section class="qh-card rv" style="--i:4"><h3>Certificates & receipts</h3>${mc.map(x => `<div class="qh-row sp qh-li"><span>${E(x.c.name)}</span><span><button class="qh-btn sm" data-cert="${x.i}">🎓 Certificate</button></span></div>`).join("")}<button class="qh-btn sm" data-acct="1">🧾 My receipts & account</button></section>`;
    h += `<section class="qh-card rv" style="--i:5"><h3>Language</h3>${langChips()}</section>`;
    if (window.QSNative && QSNative.setAlertLang) { const ap = LSg("qh-alang", "auto"); h += `<section class="qh-card rv" style="--i:5"><h3>Notification voice</h3><p class="qh-mut">Which language should the phone speak your alerts in?</p><div class="qh-langs" data-noi18n>${ALANG.map(([c, n]) => `<button class="${ap === c ? "on" : ""}" data-alang="${c}">${c === "auto" ? L(n) : n}</button>`).join("")}</div><div class="qh-acts" style="margin-top:8px"><button class="qh-btn sm" data-alangtest="1">🔊 ${L("Play a sample")}</button></div><p class="qh-mut" style="margin-top:8px">${L("To silence an alert, press the power button (like an alarm) or tap Stop.")}</p></section>`;
      let bg = ""; try { bg = QSNative.bgState ? QSNative.bgState() : "ok"; } catch (e) {}
      h += `<section class="qh-card rv" style="--i:5"><h3>${bg === "ok" ? "✅ " : "⚠️ "}${L("Alerts when the app is closed")}</h3><p class="qh-mut">${bg === "ok" ? L("Done. Your phone will speak alerts even after you close the app.") : L("Allow this once so your phone can speak class alerts even after you swipe the app away.")}</p><div class="qh-acts" style="margin-top:8px"><button class="qh-btn sm" data-bgfix="1">${bg === "ok" ? "⚙️ " + L("Auto-start settings") : "✅ " + L("Allow now")}</button></div></section>`; }
    h += `<section class="qh-card rv" style="--i:5"><h3>More on the website</h3><p class="qh-mut">Fees, new courses, videos and shop are on our website.</p><div class="qh-grid">
      <button class="qh-tile" data-web="#learn"><span>🎓</span><b>Courses & fees</b></button><button class="qh-tile" data-web="#quran"><span>📖</span><b>Quran & science videos</b></button>
      <button class="qh-tile" data-web="#home"><span>🌐</span><b>Website home</b></button><button class="qh-tile" data-qt="namaz"><span>🕌</span><b>Namaz times</b></button></div></section>`;
    if (hasT()) h += `<section class="qh-card rv" style="--i:6"><div class="qh-row sp"><div><h3>${OWN() ? "Owner tools" : "Teacher tools"}</h3><p class="qh-mut">Switch between the student and teacher app.</p></div><button class="qh-btn sm pri" data-mode="${mode === "t" ? "s" : "t"}">${mode === "t" ? "Student view" : "Teacher app"}</button></div></section>`;
    if (window.QS_DEMO) h += `<section class="qh-card rv" style="--i:7"><h3>Sample login</h3><p class="qh-mut">You are trying the app with sample data. See the other side too:</p><div class="qh-acts"><button class="qh-btn sm" data-demotry="s">👨‍🎓 Sample student</button><button class="qh-btn sm" data-demotry="t">👨‍🏫 Sample teacher</button><button class="qh-btn sm" data-tourgo="1">▶ Tour again</button><button class="qh-btn sm pri" data-demoexit="1">Exit sample</button></div></section>`;
    h += `<section class="qh-card rv" style="--i:7"><h3>Share & settings</h3><div class="qh-acts"><button class="qh-btn sm" data-share="1">📣 Share my progress</button><button class="qh-btn sm" data-web="#home">🌐 Website</button>${IS_APP ? "" : `<a class="qh-btn sm" href="/download/QuranicScience.apk">📲 Android app</a>`}</div></section>`;
    return h;
  }
};
const seg = mc => mc.length > 1 ? `<div class="qh-seg">${mc.map((x, j) => `<button data-sel="${j}" class="${j === Math.min(sel, mc.length - 1) ? "on" : ""}">${E(x.c.name)}</button>`).join("")}</div>` : `<h3 class="qh-h">${E(mc[0].c.name)}</h3>`;
const promo = () => IS_APP ? `<section class="qh-card qh-promo rv" style="--i:6"><div><b>Watch new videos</b><p class="qh-mut">Quran & science videos with references, on our website.</p></div><button class="qh-btn sm" data-web="#quran">Open</button></section>`
  : `<section class="qh-card qh-promo rv" style="--i:6"><div><b>📲 Get the Android app</b><p class="qh-mut">Faster, alerts, offline lessons. Same account, everything stays in sync.</p></div><a class="qh-btn sm pri" href="/download/QuranicScience.apk">Download</a></section>`;
function spark(v) {
  if (v.length < 2) return `<p class="qh-mut">Take one more test to see your trend.</p>`;
  const W = 300, H = 80, pts = v.map((y, i) => [i / (v.length - 1) * W, H - 6 - y / 100 * (H - 12)]);
  const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  return `<svg class="qh-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="qhg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f2c75c" stop-opacity=".45"/><stop offset="1" stop-color="#f2c75c" stop-opacity="0"/></linearGradient></defs><path d="${d} L${W} ${H} L0 ${H}Z" fill="url(#qhg)"/><path d="${d}" fill="none" stroke="#f2c75c" stroke-width="2.5" pathLength="1" class="qh-draw"/>${pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#1fb6e8"/>`).join("")}</svg>`;
}

/* ---------- question bank + test player ---------- */
async function qbank(x) {
  const cls = await classes(x), a = await attendance(x), p = prog(x), out = [];
  cls.forEach((k, j) => { const t = tm(k), open = OWN() || a[kid(k)] || a[classKey(k)] || (p.qz && p.qz[kid(k)]) || (t && Date.now() > t); if (!open) return;
    (k.qs || []).forEach((q, n) => { if (q && q.o && q.o.length) out.push({ id: kid(k) + "#" + n, kid: kid(k), ktitle: T(k.title) || "Class " + (j + 1), q: q.q, o: q.o, c: +q.c || 0 }); }); });
  LSs("qh-bank-" + ckey(x.c), out); return out.length ? out : LSg("qh-bank-" + ckey(x.c), []);
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
async function runTest(i, mode) {
  const x = myCourses().find(z => z.i === +i); if (!x) return; let bank = await qbank(x);
  if (mode === "wrong") { const w = new Set((tests(x)[0] || {}).wrongIds || []); bank = bank.filter(q => w.has(q.id)); }
  const qs = shuffle(bank).slice(0, 10).map(q => { const order = shuffle(q.o.map((o, n) => n)); return Object.assign({}, q, { order }); });
  if (!qs.length) { say("No questions yet."); return; }
  const main = root.querySelector("#qhMain"), t0 = Date.now(); let n = 0, score = 0; const wrongIds = [];
  root.classList.add("intest");
  const draw = () => {
    const q = qs[n];
    main.innerHTML = `<div class="qh-test"><div class="qh-row sp"><button class="qh-ib" data-quit="1" aria-label="Stop test">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button><b>${n + 1} / ${qs.length}</b><span class="qh-chip gold">✓ ${score}</span></div>
      <div class="qh-bar"><i style="--w:${n / qs.length * 100}%"></i></div>
      <section class="qh-q rv" style="--i:0"><small class="qh-mut">${E(q.ktitle)}</small><h2 dir="auto">${E(T(q.q))}</h2></section>
      <div class="qh-opts">${q.order.map((o, j) => `<button class="qh-opt rv" style="--i:${j + 1}" data-ans="${o}" dir="auto"><i>${(LG === "ar" || LG === "ur" ? "ابج" : LG === "hi" ? "कखग" : "ABC")[j]}</i><span>${E(T(q.o[o]))}</span></button>`).join("")}</div></div>`;
  };
  const finish = async () => {
    const r = { ts: Date.now(), score, total: qs.length, time: Date.now() - t0, wrongIds };
    await saveTest(x, r); root.classList.remove("intest"); snd("success");
    const pct = Math.round(score / qs.length * 100);
    main.innerHTML = `<div class="qh-result rv" style="--i:0"><canvas id="qhConf"></canvas>${ring(pct, 150)}
      <h2>${pct >= 90 ? "MashaAllah! Excellent 🌟" : pct >= 60 ? "Well done! 👏" : "Good try, keep going 💪"}</h2>
      <p class="qh-mut">${score}/${qs.length} ${L("correct")} · ${Math.round(r.time / 1000)} ${L("seconds")}</p>
      <div class="qh-row" style="justify-content:center"><button class="qh-btn pri" data-qt="tests">See analysis</button>${wrongIds.length ? `<button class="qh-btn" data-test="${x.i}|wrong">Retry mistakes</button>` : ""}</div></div>`;
    after(main); if (pct >= 60 && !RM) confetti(main.querySelector("#qhConf"));
  };
  main.onclick = e => {
    const q = e.target.closest("[data-quit]"); if (q) { root.classList.remove("intest"); main.onclick = null; go("tests"); return; }
    const b = e.target.closest("[data-ans]"); if (!b || main.querySelector(".qh-opt.picked")) return;
    const it = qs[n], ok = +b.dataset.ans === it.c; b.classList.add("picked", ok ? "good" : "bad");
    if (!ok) { wrongIds.push(it.id); const g = main.querySelector(`[data-ans="${it.c}"]`); if (g) g.classList.add("good"); try { navigator.vibrate && navigator.vibrate([20, 40, 20]); } catch (er) {} } else score++;
    snd(ok ? "success" : "error");
    setTimeout(() => { n++; if (n < qs.length) draw(); else { main.onclick = null; finish(); } }, ok ? 650 : 1300);
  };
  draw();
}
function confetti(c) {
  if (!c) return; const w = c.width = c.offsetWidth, h = c.height = c.offsetHeight, x = c.getContext("2d"), C = ["#f2c75c", "#1fb6e8", "#a3283a", "#ffffff", "#e0a425"];
  const P = Array.from({ length: 90 }, () => ({ x: w / 2, y: h * .35, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, r: Math.random() * 5 + 3, c: C[Math.random() * 5 | 0], a: Math.random() * 6 }));
  let f = 0; const step = () => { x.clearRect(0, 0, w, h); P.forEach(p => { p.vy += .25; p.x += p.vx; p.y += p.vy; p.a += .2; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }); if (++f < 140) requestAnimationFrame(step); else x.clearRect(0, 0, w, h); }; step();
}

/* ---------- live room ---------- */
/* wudu question before a class or recording (same popup and voice as the website), for courses that ask for it */
function wudu(i, then) { const c = COURSES()[+i]; if (!c || !c.wuduCheck || OWN()) { then(); return; } try { wuduGate(c, then); } catch (e) { then(); } }
async function room(i, id) {
  const x = myCourses().find(z => z.i === +i); if (!x) return; const k = (await classes(x)).find(z => kid(z) === id); if (!k) return;
  const lk = locks(await classes(x), prog(x)).has(kid(k));
  const t = tm(k), live = !t || Date.now() >= t - 15 * 6e4, z = lk ? "" : zoomOf(k), main = root.querySelector("#qhMain");
  clearInterval(timer);
  main.innerHTML = `<section class="qh-room rv" style="--i:0"><div class="qh-pulse ${live ? "on" : ""}"><span>${live ? "LIVE" : "SOON"}</span></div>
    <small class="qh-mut">${E(x.c.name)} · ${L("Class")} ${k.n || ""}</small><h2>${E(T(k.title))}</h2>${k.tname ? `<p class="qh-teach"><span>👨‍🏫 Your teacher</span>: <b>${E(k.tname)}</b></p>` : ""}
    ${t ? `<div class="qh-cd big" data-cd="${t}">--</div>` : ""}
    <ul class="qh-check"><li>🤲 Make wudu and sit in a quiet place</li><li>🎧 Use earphones for clear sound</li><li>📶 Keep the internet on, close other apps</li><li>📝 After class answer 3 questions to mark your attendance</li></ul>
    <div class="qh-row" style="justify-content:center">${lk ? lockHTML() : z ? `<button class="qh-btn pri big" data-zoom="${E(z)}" ${live ? "" : "disabled"}>${live ? "🎥 Join class now" : "Join opens 15 min before"}</button>` : `<p class="qh-mut">The teacher will add the class link soon.</p>`}</div>
    <div class="qh-row" style="justify-content:center"><button class="qh-btn sm" data-cls="${x.i}">After class: 3 questions</button><button class="qh-btn sm ghost" data-qt="home">Back</button></div></section>`;
  after(main); markDay();
}
/* in the Android app the website always opens in the phone's own browser (Chrome etc.), never inside the app.
   The github.io address is not claimed by the app, and GitHub forwards it to quranicscience.info inside the browser. */
function webOut(hash) { openUrl("https://abmobile313-cyber.github.io/Quranic-Science-info/?from=app" + (hash || "")); }
function openUrl(u) { try { if (window.QSNative && QSNative.openExternal) { QSNative.openExternal(u); return; } } catch (e) {} window.open(u, "_blank", "noopener"); }
function dlUrl(u) { const m = /drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]{20,})/.exec(u); return m ? `https://drive.google.com/uc?export=download&id=${m[1]}` : u; }

/* ---------- live-class homework: due before the next class (or the date the teacher set) ---------- */
const HWW = "https://quranic-science-automation.quranicscience01.workers.dev";
let MYHW = null; /* my homework rows */
const hwRows = async () => { if (MYHW) return MYHW; try { const t = await AUTH.fb.auth.currentUser.getIdToken(); const r = await fetch(HWW + "/hw/list", { headers: { authorization: "Bearer " + t } }).then(r => r.json()); MYHW = r.rows || []; } catch (e) { MYHW = []; } return MYHW; };
const hwDue = (k, cls) => { if (k.hwDue) return tms(k.hwDue) || 0; const t = tm(k) || 0; const nx = cls.map(tm).filter(v => v && v > t).sort((a, b) => a - b)[0]; if (nx) return nx; if (!t) return 0; const d = new Date(t + 2 * DAY); d.setHours(23, 59, 0, 0); return +d; };
const briefBox = k => { const b = k.brief && k.brief.text; if (!b) return ""; return `<div class="qh-brief" style="margin-top:10px;padding:10px 12px;border-radius:14px;border:1px solid rgba(34,184,207,.4);background:rgba(34,184,207,.08)"><div class="qh-row sp"><b>📝 ${L("Class brief")}</b><span class="qh-chip cyan">${E(String(k.brief.by || "").split(" ")[0])}</span></div><p dir="auto" style="margin:6px 0;white-space:pre-line">${E(String(b).slice(0, 900))}</p></div>`; };
const hwBox = (x, k, cls, rows) => { if (!k.hw) return ""; const due = hwDue(k, cls), mine = rows.filter(r => r.classId === kid(k)).sort((a, b) => b.ts - a.ts)[0], now = Date.now();
  const st = mine ? (mine.status === "checked" ? ["✓ " + L("Checked") + (mine.marks != null ? " · " + mine.marks + "/10" : ""), "green"] : mine.late ? ["⏰ " + L("Sent late"), "red"] : ["✓ " + L("Sent"), "green"]) : due && now > due ? ["⚠ " + L("Late · send now"), "red"] : due && due - now < DAY ? ["⏳ " + L("Due today"), "gold"] : ["📝 " + L("Pending"), "cyan"];
  return `<div class="qh-hw" style="margin-top:10px;padding:10px 12px;border-radius:14px;border:1px solid rgba(224,164,37,.35);background:rgba(224,164,37,.08)"><div class="qh-row sp"><b>📝 ${L("Homework")}</b><span class="qh-chip ${st[1]}">${st[0]}</span></div>
    <p dir="auto" style="margin:6px 0">${E(T(k.hw) || k.hw)}</p>${due ? `<small class="qh-mut">${L("Last date")}: ${new Date(due).toLocaleString(LOC(), { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</small>` : ""}
    ${mine && mine.feedback ? `<p class="qh-mut" dir="auto" style="margin:6px 0 0">👨‍🏫 ${E(mine.feedback)}</p>` : ""}
    ${mine && mine.aiFeedback ? `<p class="qh-mut" dir="auto" style="margin:6px 0 0">🤖 ${E(mine.aiFeedback)}</p>` : ""}<p class="qh-mut" dir="auto" id="qhAI-${E(kid(k))}" style="margin:6px 0 0"></p>
    <div class="qh-acts"><label class="qh-btn sm ${mine ? "" : "pri"}">📤 ${L(mine ? "Send again" : "Send homework")}<input type="file" accept="audio/*,image/*,video/*" hidden data-hwup="${x.i}|${E(kid(k))}"></label><a class="qh-btn sm ghost" href="/homework.html">${L("All my homework")}</a></div></div>`; };
async function hwUpload(inp) {
  const f = inp.files && inp.files[0]; if (!f) return; const [i, id] = inp.dataset.hwup.split("|"); const x = myCourses().find(z => z.i === +i); if (!x) return;
  const cls = await classes(x), k = cls.find(z => kid(z) === id); if (!k) return;
  if (f.size > 10 * 1048576) { snd("error"); say("File is too big. Please keep it under 10 MB (short video, clear photo or voice note)."); return; }
  const kind = /^audio/.test(f.type) ? "voice" : /^image/.test(f.type) ? "photo" : "video";
  say("Sending your homework…");
  try { const data = await new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(",")[1]); fr.onerror = j; fr.readAsDataURL(f); });
    const t = await AUTH.fb.auth.currentUser.getIdToken();
    const r = await fetch(HWW + "/hw/upload", { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ course: ckey(x.c), lesson: T(k.title) || "Class " + (k.n || ""), classId: kid(k), due: hwDue(k, cls), kind, mime: f.type, data, note: "" }) }).then(r => r.json());
    if (!r.ok) throw new Error(r.error || "error"); MYHW = null; snd("success"); say("Homework sent ✓ Your teacher will check it, and our AI gives you feedback right now."); go(cur);
    hwAI(r.id, kid(k), x.c.name, T(k.title) || "Class " + (k.n || ""), T(k.hw) || k.hw, kind, f.type || (kind === "voice" ? "audio/webm" : kind === "photo" ? "image/jpeg" : "video/mp4"), data);
  } catch (e) { snd("error"); say(String(e.message || "").length > 8 ? e.message : "Could not send. Please check your internet."); }
}
/* AI feedback on live-class homework (voice / photo / video): instant, kind, never replaces the teacher's marks */
let HWAI = null;
async function hwAIModel() {
  if (HWAI) return HWAI;
  const v = "12.4.0", { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`), ac = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-app-check.js`),
    { getAI, getGenerativeModel, GoogleAIBackend } = await import(`https://www.gstatic.com/firebasejs/${v}/firebase-ai.js`);
  const app = initializeApp({ apiKey: "AIzaSyCCoqjw2BzgWcal6OVBqONYOB7x--WP12g", authDomain: "quranicscience-682ff.firebaseapp.com", projectId: "quranicscience-682ff", storageBucket: "quranicscience-682ff.firebasestorage.app", messagingSenderId: "573259128290", appId: "1:573259128290:web:ac11b77238e1bd7354edbb" }, "qs-hwai");
  try { ac.initializeAppCheck(app, { provider: new ac.ReCaptchaEnterpriseProvider("6Lf3gQsuAAAAACWh2Tym8DMJoLbh5RLxNjbokYDx"), isTokenAutoRefreshEnabled: true }); } catch (e) {}
  return HWAI = getGenerativeModel(getAI(app, { backend: new GoogleAIBackend() }), { model: "gemini-3.5-flash-lite" });
}
async function hwAI(id, kid_, course, title, task, kind, mime, data) {
  const el = () => document.getElementById("qhAI-" + kid_); const put = tx => { const e = el(); if (e) e.textContent = tx; };
  put("🤖 AI is checking your homework…");
  try {
    const m = await hwAIModel();
    const ask = `A student of "${course}" sent homework for the class "${title}". The task was: ${task}
The student sent a ${kind}. Check it kindly like a good teacher. If it is Qur'an recitation: listen for makharij, harakat length, ghunnah, madd and the rules of the class; if it is Arabic speaking: pronunciation and grammar; if it is writing: letters and words; if it is video editing, content or design work: cuts, text, colours, layout, audio and the class steps.
Give: 1) what was good, 2) up to 3 specific corrections with the correct form, 3) a mark out of 10. If the file is unclear or unrelated, say so politely and ask them to send again. Never invent mistakes you cannot hear or see. Say clearly that the teacher will also check it. Reply in the same language as the task (English if unsure), under 120 words, plain text.`;
    const r = await Promise.race([m.generateContent({ contents: [{ role: "user", parts: [{ inlineData: { mimeType: String(mime).split(";")[0], data } }, { text: ask }] }] }), new Promise((_, j) => setTimeout(() => j(0), 90000))]);
    const fb = r.response.text().replace(/\*\*?|#+ |`/g, ""); if (!fb) throw 0;
    put("🤖 " + fb); MYHW = null;
    const t = await AUTH.fb.auth.currentUser.getIdToken();
    fetch(HWW + "/hw/review", { method: "POST", headers: { authorization: "Bearer " + t, "content-type": "application/json" }, body: JSON.stringify({ id, feedback: fb, ai: true }) }).catch(() => {});
  } catch (e) { put("🤖 AI could not check right now. Your teacher will check your homework."); }
}
/* ---------- class videos saved inside the Android app (one folder per course, secure player) ---------- */
const NV = () => { try { return !!(window.QSNative && QSNative.features && /offline-video/.test(QSNative.features())); } catch (e) { return false; } };
const driveId = u => { const m = String(u || "").match(/(?:\/d\/|[?&]id=)([\w-]{20,})/); return m ? m[1] : ""; };
const vdlUrl = u => { const id = driveId(u); return id ? "https://drive.usercontent.google.com/download?id=" + id + "&export=download&confirm=t" : (/\.mp4(\?|$)/i.test(u) ? u : ""); };
const vList = () => { try { return JSON.parse(QSNative.offList() || "[]"); } catch (e) { return []; } };
const VDL = {}; /* id -> percent while downloading */
window.qsNativeOff = (id, st, pct, info) => {
  if (st === "progress" || st === "queued") VDL[id] = pct < 0 ? 0 : pct; else delete VDL[id];
  root.querySelectorAll(`[data-vdl="${CSS.escape(id)}"]`).forEach(b => { b.textContent = st === "done" ? "✓ " + L("Video saved") : st === "error" ? "⚠ " + L("Try again") : "⤓ " + (pct > 0 ? pct + "%" : L("Starting…")); b.disabled = st === "progress" || st === "queued"; });
  if (st === "done") { snd("success"); say("Video saved on this phone ✓"); if (cur === "offline" || cur === "classes") go(cur); }
  if (st === "error") { snd("error"); say(/not-public/.test(info) ? "This recording is not shared for download yet. Please tell your teacher." : "Download stopped. Please check your internet and try again."); }
};
/* ---------- offline save ---------- */
async function saveOffline(i, id, quiet) {
  const x = myCourses().find(z => z.i === +i); if (!x) return; const k = (await classes(x)).find(z => kid(z) === id); if (!k) return;
  const off = LSg("qh-off", {}), key = ckey(x.c) + "|" + kid(k);
  off[key] = { course: x.c.name, title: T(k.title) || "Class " + (k.n || ""), n: k.n, date: k.date || "", recording: k.recording || "", qs: (k.qs || []).map(q => ({ q: T(q.q), o: (q.o || []).map(T), c: +q.c || 0 })), ts: Date.now() };
  LSs("qh-off", off); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
  await qbank(x); if (!quiet) { snd("success"); say("Saved for offline ✓"); }
}
function readOffline(id) {
  const v = LSg("qh-off", {})[id]; if (!v) return; const main = root.querySelector("#qhMain");
  main.innerHTML = `<section class="qh-card rv" style="--i:0"><button class="qh-btn sm ghost" data-qt="offline">← Back</button><small class="qh-mut">${E(v.course)}</small><h2>${E(v.title)}</h2>
    ${v.qs.map((q, j) => `<div class="qh-revq"><b dir="auto">${j + 1}. ${E(q.q)}</b><p dir="auto">✓ ${E(q.o[q.c] || "")}</p></div>`).join("")}
    ${v.recording ? `<button class="qh-btn sm" data-rec="${E(v.recording)}">▶ Watch recording (internet)</button>` : ""}</section>`;
  after(main);
}

/* ---------- clicks ---------- */
async function onClick(e) {
  const b = e.target.closest("button,a"); if (!b || !root.contains(b)) return; const d = b.dataset;
  if (d.ai) { snd("tap"); location.href = d.ai; return; }
  if (d.qt) { snd("tab"); go(d.qt); return; }
  if (d.alang) { snd("tap"); LSs("qh-alang", d.alang); pushAlertLang(); go(cur); return; }
  if (d.bgfix) { try { QSNative.bgFix && QSNative.bgFix(); } catch (e) {} setTimeout(() => { if (cur === "me") go("me"); }, 4000); return; }
  if (d.alangtest) { try { QSNative.testAlert && QSNative.testAlert(); } catch (e) {} return; }
  if (d.lang) { snd("tap"); setLang(d.lang); if (root.querySelector("#qhNav button")) setMode(mode, true); if (cur === "lang") { open("home"); return; } go(cur); return; }
  if (d.mode) { snd("toggle"); setMode(d.mode); return; }
  if (d.login) { LSs("qh-role", d.login); try { openLogin(L(d.login === "t" ? "Teachers: log in with the Gmail the owner added for you." : "Students: log in with the Google account you used to join the course.")); } catch (er) { try { requireLogin(() => open("home")); } catch (e2) {} } return; }
  if (d.role) { LSs("qh-role", d.role); go("gate"); return; }
  if (d.logout) { try { await logout(); } catch (er) {} setTimeout(() => open("home"), 600); return; }
  if (d.code) { const u = U(), inp = root.querySelector("#qhCode"), v = norm(inp && inp.value), mine = norm(u.code);
    const ok = mine && v && (v === mine || v.startsWith(mine) || mine.startsWith(v) && v.length >= 6);
    if (!ok) { snd("error"); say("This code does not match your account. Please check your WhatsApp message."); if (inp) inp.classList.add("bad"); return; }
    LSs("qh-ok-" + u.uid, Date.now()); try { await saveProfile({ appOk: Date.now() }); } catch (er) {} snd("success"); say("Welcome to your app ✓"); open("home"); return; }
  if (d.tlogin) { try { openTeacherLogin(); } catch (er) {} if (window.QS_DEMO) setTimeout(() => { const c = document.getElementById("tlC"), p = document.getElementById("tlP"); if (c && !c.value) c.value = "T-BIL210-TAJ-E"; if (p && !p.value) p.value = "+91 98765 43210"; }, 700); return; }
  if (d.dsend) { const ta = root.querySelector(`[data-dans="${d.dsend}"]`), v = (ta && ta.value || "").trim(); if (v.length < 2) { say("Please write the answer."); return; }
    b.disabled = true; try { await AUTH.fb.db.collection("doubts").doc(d.dsend).update({ answer: v.slice(0, 3000), answeredBy: OWN() ? "Arsalan Ahmed Shaikh" : (U().name || "Teacher"), answeredAt: Date.now(), status: "answered", notified: false }); snd("save"); say("Answer sent ✓ The student gets an alert."); go("doubts"); } catch (er) { b.disabled = false; snd("error"); say("Could not send. Please check your internet."); } return; }
  if (d.edit) { const [ci, id] = d.edit.split("|"), c = COURSES()[+ci], b0 = OWN() ? "ALL" : (TEACH.me || {}).batch; const cls = await fetchClasses(ckey(c), b0 === "ALL" ? null : b0) || []; const k = cls.find(z => z.id === id); try { editClass(c, (k && k.batch) || b0, k || null, k ? k.n : cls.length + 1, () => { Object.keys(CACHE).forEach(x => delete CACHE[x]); go(cur); }); } catch (er) { go("panel"); } return; }
  if (d.sel != null) { sel = +d.sel; go(cur); return; }
  if (d.cls != null) { const x = COURSES()[+d.cls]; if (x) { try { eduClasses2(+d.cls); } catch (er) { try { openClasses(+d.cls); } catch (e2) {} } } return; }
  if (d.room) { const [i, id] = d.room.split("|"); wudu(i, () => room(i, id)); return; }
  if (d.zoom) { snd("success"); openUrl(d.zoom); return; }
  if (d.out) { openUrl(d.out); return; }
  if (d.rec) { const go2 = () => (window.qsSecureOpen ? qsSecureOpen(d.rec, L("Recording")) : openUrl(d.rec)); if (d.ci != null) wudu(d.ci, go2); else go2(); return; }
  if (d.test) { const [i, m] = d.test.split("|"); runTest(i, m); return; }
  if (d.save) { const [i, id] = d.save.split("|"); await saveOffline(i, id); go(cur); return; }
  if (d.saveall) { for (const x of myCourses()) for (const k of await classes(x)) if ((k.qs || []).length) await saveOffline(x.i, kid(k), true); snd("success"); say("All classes saved for offline ✓"); go("offline"); return; }
  if (d.vdl) { const x = myCourses().find(z => z.i === +d.vci); if (!x) return; const k = (await classes(x)).find(z => kid(z) === d.vk); if (!k) return;
    if (vList().some(v => v.id === d.vdl)) { go("offline"); return; }
    const u = vdlUrl(k.recording); if (!u) { say("This recording cannot be saved."); return; }
    if (navigator.connection && navigator.connection.type === "cellular") say("Tip: videos are big. Wi-Fi is better.");
    VDL[d.vdl] = 0; b.disabled = true; b.textContent = "⤓ " + L("Starting…");
    try { QSNative.offDownload(JSON.stringify({ id: d.vdl, course: ckey(x.c), courseName: x.c.name, title: T(k.title) || L("Class") + " " + (k.n || ""), n: +k.n || 0, url: u })); } catch (er) { delete VDL[d.vdl]; say("Please update the app to save videos."); }
    return; }
  if (d.vplay) { try { if (!QSNative.offPlay(d.vplay, d.vt || "")) say("This video is not on the phone any more."); } catch (er) {} return; }
  if (d.vdel) { try { QSNative.offDelete(d.vdel); } catch (er) {} snd("tap"); say("Video deleted from this phone."); go("offline"); return; }
  if (d.read) { readOffline(d.read); return; }
  if (d.del) { const o = LSg("qh-off", {}); delete o[d.del]; LSs("qh-off", o); go("offline"); return; }
  if (d.web) { if (IS_APP) { webOut(d.web); return; } close(); setTimeout(() => { try { location.hash = d.web; } catch (er) {} }, 60); return; }
  if (d.demotry) { try { sessionStorage.setItem("qs-demo", "1"); } catch (er) {} LSs("qh-demo-pick", d.demotry); location.href = "/?demo=1"; return; }
  if (d.tourgo) { tour(mode === "t" ? "t" : "s"); return; }
  if (d.demoexit) { try { sessionStorage.removeItem("qs-demo"); } catch (er) {} LSs("qh-demo-pick", ""); location.href = "/?demo=0"; return; }
  if (d.cert != null) { try { openCertificate(+d.cert, false); } catch (er) { try { eduClasses2(+d.cert); } catch (e2) {} } return; }
  if (d.acct) { try { openAccount(); } catch (er) {} return; }
  if (d.share) { const st = streak(), txt = `MashaAllah! I have a ${st.n}-day learning streak on Quranic Science 🔥 Learn Tajweed, Arabic & more: https://quranicscience.info`; try { if (window.QSNative && QSNative.share) QSNative.share(txt); else if (navigator.share) navigator.share({ text: txt }); else { copyText(txt); } } catch (er) {} return; }
}

/* ---------- entry points on the website ---------- */
function addButton() {
  const ctl = document.querySelector(".topctl"), ac = document.getElementById("acctBtn");
  let b = document.getElementById("qhBtn");
  if (!U() || !(myCourses().length || aiMine().length || hasT())) { if (b) b.remove(); return; }
  if (!b && ctl && ac) { b = document.createElement("button"); b.id = "qhBtn"; b.className = "qh-open-btn"; b.setAttribute("aria-label", "Open my learning app"); b.innerHTML = `${svg('<path d="M4 6l8-3 8 3-8 3z"/><path d="M8 8v5c0 1.5 2 3 4 3s4-1.5 4-3V8"/>')}<span>My App</span>`; b.onclick = () => open("home"); ctl.insertBefore(b, ac); }
}
function banner() {
  /* phone visitors on Android: one small "get the app" card at the TOP for 8 seconds (never on top of the courses / AI buttons), once a week */
  if (IS_APP || !/Android/i.test(navigator.userAgent) || LSg("qh-banner-x", 0) > Date.now() - 7 * DAY || document.getElementById("qhBan") || document.querySelector(".veil")) return;
  const d = document.createElement("div"); d.id = "qhBan"; d.innerHTML = `<img src="/icon-192.png" alt="" width="36" height="36"><div><b>Quranic Science app</b><small>For our students & teachers · voice alerts, saved videos</small></div><a href="/download/QuranicScience.apk">Get</a><button aria-label="Close">×</button>`;
  const bye = () => { d.classList.add("out"); setTimeout(() => d.remove(), 400); };
  d.querySelector("button").onclick = () => { LSs("qh-banner-x", Date.now()); bye(); };
  d.querySelector("a").onclick = () => LSs("qh-banner-x", Date.now());
  document.body.appendChild(d); LSs("qh-banner-x", Date.now() - 6 * DAY); setTimeout(bye, 8000);
}
/* a small "App" button in the bottom dock: opens the learning app (logged in) or downloads the Android app */
function dockBtn() {
  const dock = document.querySelector(".dock"); if (!dock || document.getElementById("dApp")) return;
  const b = document.createElement("button"); b.className = "ibtn"; b.id = "dApp"; b.setAttribute("aria-label", "Quranic Science app");
  b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/></svg>`;
  b.onclick = () => { if (U() || IS_APP) open("home"); else if (/Android/i.test(navigator.userAgent)) location.href = "/download/QuranicScience.apk"; else open("home"); };
  const acct = document.getElementById("dAcct"); dock.insertBefore(b, acct || null);
}
const COMBO = { "tajweed-arabic-combo": ["tajweed-class", "arabic-speaking-class"], "all-in-one-creator-course": ["ai-masterclass", "video-editing-course", "content-creation-zero-to-pro"], "aio-ai-film-combo": ["all-in-one-creator-course", "ai-masterclass", "video-editing-course", "content-creation-zero-to-pro", "ai-film-ads-video-editing"] };
window.qsHub = open;
if (window.QS_DEMO) window.QS_DEMO_OFF_WA = true;   /* sample login: no "send Hi on WhatsApp" popup over the tour */
/* Google Play build (user agent has "QSPlay"): no payment buttons inside the app, fees are paid on the website only */
if (/QSPlay/.test(navigator.userAgent)) document.documentElement.classList.add("qs-play");
let lastU = null, autoDone = false;
setInterval(() => {
  const u = U(), id = u && u.uid;
  if (u && u.access) Object.entries(COMBO).forEach(([c, inc]) => { if (u.access[c]) inc.forEach(k => { if (!u.access[k]) u.access[k] = true; }); });   /* combo opens each course inside it */
  const ready = typeof AUTH !== "undefined" && (AUTH.ready || u);
  if (!document.getElementById("qhBtn")) addButton();
  if (id !== lastU) { const was = lastU; lastU = id; Object.keys(CACHE).forEach(k => delete CACHE[k]); addButton();
    if (root) root.querySelectorAll(".qh-tour").forEach(x => x.remove());
    if (root && root.classList.contains("on") && (u || IS_APP) && (was || IS_APP)) { mode = "s"; open("home"); } }
  if (location.hash === "#app" && (u || IS_APP) && !(root && root.classList.contains("on"))) open();
  /* inside the Android app: everyone lands in the app screens (login screen when logged out); the website opens only when they ask */
  if (IS_APP && ready && !autoDone) { autoDone = true; open("home"); }
  if (IS_APP && root && !root.classList.contains("on") && !document.getElementById("veil") && !document.getElementById("top2v")) open("home");   /* the app never shows the website */
  /* sample (demo) login chosen on the welcome screen */
  const pick = LSg("qh-demo-pick", ""); if (pick && window.QS_DEMO && document.getElementById("qsDemoB")) { LSs("qh-demo-pick", ""); LSs("qh-role", pick); LSs("qh-tour", pick); try { document.getElementById("qsDemoB").click(); setTimeout(() => { const b = document.querySelector(`[data-demo="${pick === "t" ? "teacher" : "student"}"]`); if (b) b.click(); }, 300); } catch (e) {} }
  /* sample login: fill and send the code by itself, then start the tour */
  if (window.QS_DEMO && root && root.classList.contains("guest") && u) {
    const tb = root.querySelector("[data-tlogin]"), cb = root.querySelector("[data-code]");
    if (tb && !document.getElementById("top2v") && !tb.dataset.auto) { tb.dataset.auto = 1; tb.click(); setTimeout(() => { const f = document.querySelector("#tlF button[type=submit]"); if (f) f.click(); }, 1500); }
    else if (cb && !cb.dataset.auto) { cb.dataset.auto = 1; cb.click(); }
  }
  if (root && root.classList.contains("on") && !root.classList.contains("guest") && u && LSg("qh-tour", "") && (LSg("qh-tour", "") === "t") === (mode === "t") && !document.getElementById("top2v") && !document.getElementById("qrVeil") && !root.querySelector(".qh-tour")) { const t = LSg("qh-tour", ""); LSs("qh-tour", ""); setTimeout(() => tour(t), 800); }
  /* teacher just verified the code, or student unlocked: move from the gate into the app */
  if (IS_APP && root && root.classList.contains("guest") && u && gateOK() && document.querySelector("#sheet #tpBody")) { try { closeSheet(); } catch (e) {} }   /* teacher code accepted: skip the website panel, go to the teacher app */
  if (root && root.classList.contains("on") && root.classList.contains("guest") && u && gateOK() && !document.getElementById("top2v")) open("home");
}, 400);
setTimeout(banner, 6000); dockBtn(); setTimeout(dockBtn, 3000);
if (IS_APP) { document.documentElement.classList.add("qh-app"); setTimeout(() => open("home"), 0); }
addEventListener("hashchange", () => { if (location.hash === "#app") open(); });
})();
