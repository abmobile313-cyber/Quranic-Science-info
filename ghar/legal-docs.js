/* Ghar Saathi: legal draft text in English, Hindi and Marathi, plus HTML / PDF output.
   Drafts are generated from the details given; an advocate reviews them before signing.
   The text lives here (not in the UI dictionary) because it is a legal document, written once per language. */
import { tr } from "./i18n.js";

export const DLANGS = [["en", "English"], ["hi", "हिंदी"], ["mr", "मराठी"]];

/* ---------- numbers in words (Indian system) ---------- */
const N = {
  en: { o: ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"], t: ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"], cr: "Crore", lk: "Lakh", th: "Thousand", only: "only", zero: "Zero" },
  hi: { o: "|एक|दो|तीन|चार|पाँच|छह|सात|आठ|नौ|दस|ग्यारह|बारह|तेरह|चौदह|पंद्रह|सोलह|सत्रह|अठारह|उन्नीस|बीस|इक्कीस|बाईस|तेईस|चौबीस|पच्चीस|छब्बीस|सत्ताईस|अट्ठाईस|उनतीस|तीस|इकतीस|बत्तीस|तैंतीस|चौंतीस|पैंतीस|छत्तीस|सैंतीस|अड़तीस|उनतालीस|चालीस|इकतालीस|बयालीस|तैंतालीस|चौवालीस|पैंतालीस|छियालीस|सैंतालीस|अड़तालीस|उनचास|पचास|इक्यावन|बावन|तिरपन|चौवन|पचपन|छप्पन|सत्तावन|अट्ठावन|उनसठ|साठ|इकसठ|बासठ|तिरसठ|चौंसठ|पैंसठ|छियासठ|सड़सठ|अड़सठ|उनहत्तर|सत्तर|इकहत्तर|बहत्तर|तिहत्तर|चौहत्तर|पचहत्तर|छिहत्तर|सतहत्तर|अठहत्तर|उनासी|अस्सी|इक्यासी|बयासी|तिरासी|चौरासी|पचासी|छियासी|सतासी|अट्ठासी|नवासी|नब्बे|इक्यानवे|बानवे|तिरानवे|चौरानवे|पंचानवे|छियानवे|सत्तानवे|अट्ठानवे|निन्यानवे".split("|"), cr: "करोड़", lk: "लाख", th: "हज़ार", hun: "सौ", only: "मात्र", zero: "शून्य" },
  mr: { o: "|एक|दोन|तीन|चार|पाच|सहा|सात|आठ|नऊ|दहा|अकरा|बारा|तेरा|चौदा|पंधरा|सोळा|सतरा|अठरा|एकोणीस|वीस|एकवीस|बावीस|तेवीस|चोवीस|पंचवीस|सव्वीस|सत्तावीस|अठ्ठावीस|एकोणतीस|तीस|एकतीस|बत्तीस|तेहतीस|चौतीस|पस्तीस|छत्तीस|सदतीस|अडतीस|एकोणचाळीस|चाळीस|एक्केचाळीस|बेचाळीस|त्रेचाळीस|चव्वेचाळीस|पंचेचाळीस|सेहेचाळीस|सत्तेचाळीस|अठ्ठेचाळीस|एकोणपन्नास|पन्नास|एक्कावन्न|बावन्न|त्रेपन्न|चोपन्न|पंचावन्न|छप्पन्न|सत्तावन्न|अठ्ठावन्न|एकोणसाठ|साठ|एकसष्ट|बासष्ट|त्रेसष्ट|चौसष्ट|पासष्ट|सहासष्ट|सदुसष्ट|अडुसष्ट|एकोणसत्तर|सत्तर|एकाहत्तर|बाहत्तर|त्र्याहत्तर|चौऱ्याहत्तर|पंच्याहत्तर|शहात्तर|सत्त्याहत्तर|अठ्ठ्याहत्तर|एकोणऐंशी|ऐंशी|एक्क्याऐंशी|ब्याऐंशी|त्र्याऐंशी|चौऱ्याऐंशी|पंच्याऐंशी|शहाऐंशी|सत्त्याऐंशी|अठ्ठ्याऐंशी|एकोणनव्वद|नव्वद|एक्क्याण्णव|ब्याण्णव|त्र्याण्णव|चौऱ्याण्णव|पंच्याण्णव|शहाण्णव|सत्त्याण्णव|अठ्ठ्याण्णव|नव्व्याण्णव".split("|"), cr: "कोटी", lk: "लाख", th: "हजार", only: "फक्त", zero: "शून्य" }
};
const two = (n, l) => l === "en" ? (n < 20 ? N.en.o[n] : N.en.t[Math.floor(n / 10)] + (n % 10 ? " " + N.en.o[n % 10] : "")) : N[l].o[n];
const three = (n, l) => {
  const h = Math.floor(n / 100), r = n % 100;
  if (!h) return two(r, l);
  const hw = l === "en" ? N.en.o[h] + " Hundred" : l === "hi" ? N.hi.o[h] + " सौ" : (h === 1 ? "शंभर" : N.mr.o[h] + "शे");
  return hw + (r ? " " + two(r, l) : "");
};
export function inWords(n, l = "en") {
  n = Math.round(+n || 0); const Z = N[l]; if (n === 0) return Z.zero;
  const cr = Math.floor(n / 1e7), lk = Math.floor(n % 1e7 / 1e5), th = Math.floor(n % 1e5 / 1e3), rest = n % 1e3, o = [];
  if (cr) o.push(cr < 100 ? two(cr, l) : three(cr, l), Z.cr); if (lk) o.push(two(lk, l), Z.lk); if (th) o.push(two(th, l), Z.th); if (rest) o.push(three(rest, l));
  return o.join(" ");
}
const fmtN = n => Math.round(+n || 0).toLocaleString("en-IN");
export const money = (n, l = "en") => l === "en" ? `Rs. ${fmtN(n)}/- (Rupees ${inWords(n, l)} only)` : `रु. ${fmtN(n)}/- (अक्षरी रुपये ${inWords(n, l)} ${N[l].only})`;

/* ---------- dates ---------- */
const MON = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  hi: ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
  mr: ["जानेवारी", "फेब्रुवारी", "मार्च", "एप्रिल", "मे", "जून", "जुलै", "ऑगस्ट", "सप्टेंबर", "ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"]
};
const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
export const fmtD = (s, l = "en") => { const d = new Date(s + "T00:00:00"); if (isNaN(d)) return "____"; return (l === "en" ? ord(d.getDate()) : d.getDate()) + " " + MON[l][d.getMonth()] + " " + d.getFullYear(); };
const docDate = l => { const d = new Date(); return l === "en" ? `${ord(d.getDate())} day of ${MON.en[d.getMonth()]} ${d.getFullYear()}` : `${d.getDate()} ${MON[l][d.getMonth()]} ${d.getFullYear()}`; };
const addM = (s, m) => { const d = new Date(s + "T00:00:00"); if (isNaN(d)) return ""; d.setMonth(d.getMonth() + m); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const blank = (v, n = 14) => (v && String(v).trim()) ? String(v).trim() : "_".repeat(n);

export const COMMERCIAL = ["Shop", "Office", "Showroom", "Godown"];
export const isComm = d => COMMERCIAL.includes(d.ptype);

/* ---------- value labels per language ---------- */
const VAL = {
  en: { furn: { Unfurnished: "unfurnished", "Semi-furnished": "semi-furnished", Furnished: "furnished" }, mode: { "UPI / bank transfer": "UPI / bank transfer", Cheque: "cheque", Cash: "cash" }, ptype: { Shop: "shop", Office: "office", Showroom: "showroom", Godown: "godown / warehouse", Flat: "flat", Plot: "plot" }, park: { "No parking": "no parking", "1 two-wheeler": "1 two-wheeler parking", "1 four-wheeler": "1 four-wheeler parking", "Two-wheeler and four-wheeler": "two-wheeler and four-wheeler parking", "1 covered car parking": "1 covered car parking", "1 two-wheeler parking": "1 two-wheeler parking" } },
  hi: { furn: { Unfurnished: "बिना फ़र्नीचर", "Semi-furnished": "अर्ध-सुसज्जित", Furnished: "सुसज्जित" }, mode: { "UPI / bank transfer": "UPI / बैंक ट्रांसफ़र", Cheque: "चेक", Cash: "नकद" }, ptype: { Shop: "दुकान", Office: "कार्यालय", Showroom: "शोरूम", Godown: "गोदाम", Flat: "फ़्लैट", Plot: "प्लॉट" }, park: { "No parking": "पार्किंग नहीं", "1 two-wheeler": "1 दोपहिया वाहन पार्किंग", "1 four-wheeler": "1 चारपहिया वाहन पार्किंग", "Two-wheeler and four-wheeler": "दोपहिया और चारपहिया वाहन पार्किंग", "1 covered car parking": "1 कवर्ड कार पार्किंग", "1 two-wheeler parking": "1 दोपहिया वाहन पार्किंग" } },
  mr: { furn: { Unfurnished: "फर्निचरविना", "Semi-furnished": "अर्ध-सुसज्जित", Furnished: "सुसज्जित" }, mode: { "UPI / bank transfer": "UPI / बँक ट्रान्सफर", Cheque: "धनादेश (चेक)", Cash: "रोख" }, ptype: { Shop: "दुकान (गाळा)", Office: "कार्यालय", Showroom: "शोरूम", Godown: "गोदाम", Flat: "सदनिका (फ्लॅट)", Plot: "भूखंड (प्लॉट)" }, park: { "No parking": "पार्किंग नाही", "1 two-wheeler": "1 दुचाकी पार्किंग", "1 four-wheeler": "1 चारचाकी पार्किंग", "Two-wheeler and four-wheeler": "दुचाकी व चारचाकी पार्किंग", "1 covered car parking": "1 झाकलेली कार पार्किंग", "1 two-wheeler parking": "1 दुचाकी पार्किंग" } }
};
const lab = (l, grp, k, def) => (VAL[l][grp] || {})[k] || (grp === "ptype" ? String(k || def || "").toLowerCase() : String(k || def || "").toLowerCase());

/* ---------- drafts ---------- */
export function buildDraft(type, d, lang = "en") {
  const l = DLANGS.some(x => x[0] === lang) ? lang : "en";
  const isLL = type === "ll", isRent = type === "rent", isSale = type === "sale", comm = isComm(d) || (isSale && isComm({ ptype: d.ptype }));
  const b = (k, n = 12) => blank(d[k], n), s = [];
  const word = {
    en: { A: isLL ? "Licensor" : isRent ? "Landlord" : "Seller", B: isLL ? "Licensee" : isRent ? "Tenant" : "Purchaser" },
    hi: { A: isLL ? "लाइसेंसर" : isRent ? "मालिक" : "विक्रेता", B: isLL ? "लाइसेंसी" : isRent ? "किरायेदार" : "खरीदार" },
    mr: { A: isLL ? "लायसन्सर" : isRent ? "घरमालक" : "विक्रेता", B: isLL ? "लायसन्सी" : isRent ? "भाडेकरू" : "खरेदीदार" }
  }[l];
  if (l === "mr" && comm && isRent) word.A = "मालक";
  const A = word.A, B = word.B;
  const city = blank(d.city, 8), m = Math.max(1, +d.months || 11), end = isSale ? "" : addM(d.start, m);
  const rent = +d.rent || 0, dep = +d.dep || 0, nonref = +d.nonref || 0, fit = +d.fitout || 0;
  const biz = blank(d.biz, 14), trade = (d.trade || "").trim();
  const ptL = lab(l, "ptype", d.ptype, ""), furnL = lab(l, "furn", d.furn, "Unfurnished"), parkL = lab(l, "park", d.park, "No parking");
  const parts = [blank(d.addr, 10), d.society, d.loc, blank(d.city, 6) + (d.pin ? " - " + d.pin : "")].filter(x => x && String(x).trim());
  const prem = parts.join(", "), sq = blank(d.sqft, 4);
  const ph = (x) => x ? ({ en: ", Mobile ", hi: ", मोबाइल ", mr: ", मोबाईल " })[l] + x : "";
  const splitW = ({
    en: { p1: "by the " + A, p2: "by the " + B, half: "equally by both parties" },
    hi: { p1: A + " द्वारा", p2: B + " द्वारा", half: "दोनों पक्षों द्वारा बराबर-बराबर" },
    mr: { p1: A + " यांनी", p2: B + " यांनी", half: "दोन्ही पक्षांनी निम्मे-निम्मे" }
  })[l][d.split || (isSale ? "p2" : "half")];
  const maintW = d.maint === "Licensor" ? A : B;
  const fw = isLL ? ({ en: "license fee", hi: "लाइसेंस शुल्क", mr: "लायसन्स फी" })[l] : ({ en: "rent", hi: "किराया", mr: "भाडे" })[l];
  const docN = ({
    en: { ll: "Leave and License Agreement", rent: "Rent Agreement", sale: "Agreement for Sale" },
    hi: { ll: "लीव एंड लाइसेंस अनुबंध", rent: "किराया अनुबंध", sale: "बिक्री अनुबंध" },
    mr: { ll: "लीव्ह अँड लायसन्स करार", rent: "भाडे करार", sale: "विक्री करार" }
  })[l][type];
  const title = l === "en" ? docN.toUpperCase() : docN;
  const note = { en: "DRAFT prepared on Ghar Saathi from the details given by the parties. Not legal advice. To be reviewed and finalised by an advocate before signing.", hi: "मसौदा: यह मसौदा Ghar Saathi पर पक्षकारों द्वारा दी गई जानकारी से तैयार किया गया है। यह कानूनी सलाह नहीं है। हस्ताक्षर से पहले अधिवक्ता द्वारा इसकी समीक्षा और अंतिम रूप आवश्यक है।", mr: "मसुदा: हा मसुदा Ghar Saathi वर पक्षकारांनी दिलेल्या माहितीवरून तयार केला आहे. ही कायदेशीर सल्ला नाही. सहीपूर्वी वकिलांकडून तपासून अंतिम करणे आवश्यक आहे." }[l];
  const P = (x) => s.push({ t: "p", x }), H = (x) => s.push({ t: "h", x }), C = (h, x) => s.push({ t: "c", h, x });
  s.push({ t: "title", x: title }); s.push({ t: "note", x: note });
  P({ en: `This ${docN} is made and executed at ${city} on this ${docDate("en")}`, hi: `यह ${docN} ${city} में दिनांक ${docDate("hi")} को बनाया और निष्पादित किया गया`, mr: `हा ${docN} ${city} येथे दिनांक ${docDate("mr")} रोजी तयार करून अंमलात आणला` }[l]);
  H({ en: "BETWEEN", hi: "के बीच", mr: "यांच्यात" }[l]);
  P({
    en: `${b("p1n")}, aged about ${blank(d.p1a, 3)} years, residing at ${b("p1ad")}${ph(d.p1ph)}, hereinafter called the "${A.toUpperCase()}" (which expression shall, unless repugnant to the context, include his/her heirs, executors, administrators and assigns) of the ONE PART;`,
    hi: `${b("p1n")}, आयु लगभग ${blank(d.p1a, 3)} वर्ष, निवासी ${b("p1ad")}${ph(d.p1ph)}, जिन्हें आगे "${A}" कहा गया है (जिस शब्द में, संदर्भ के प्रतिकूल न होने पर, उनके वारिस, निष्पादक, प्रशासक और अधिकार-प्राप्तकर्ता शामिल माने जाएँगे), प्रथम पक्ष;`,
    mr: `${b("p1n")}, वय सुमारे ${blank(d.p1a, 3)} वर्षे, राहणार ${b("p1ad")}${ph(d.p1ph)}, यापुढे "${A}" म्हणून संबोधले जातील (ज्या संज्ञेत, संदर्भाशी विसंगत नसल्यास, त्यांचे वारस, कार्यकारी, प्रशासक व हक्क-प्राप्तकर्ते यांचा समावेश आहे), पहिला पक्ष;`
  }[l]);
  H({ en: "AND", hi: "और", mr: "आणि" }[l]);
  P({
    en: `${b("p2n")}, aged about ${blank(d.p2a, 3)} years, residing at ${b("p2ad")}${ph(d.p2ph)}, hereinafter called the "${B.toUpperCase()}" (which expression shall, unless repugnant to the context, include his/her heirs, executors, administrators and permitted assigns) of the OTHER PART.`,
    hi: `${b("p2n")}, आयु लगभग ${blank(d.p2a, 3)} वर्ष, निवासी ${b("p2ad")}${ph(d.p2ph)}, जिन्हें आगे "${B}" कहा गया है (जिस शब्द में, संदर्भ के प्रतिकूल न होने पर, उनके वारिस, निष्पादक, प्रशासक और अनुमत अधिकार-प्राप्तकर्ता शामिल माने जाएँगे), द्वितीय पक्ष।`,
    mr: `${b("p2n")}, वय सुमारे ${blank(d.p2a, 3)} वर्षे, राहणार ${b("p2ad")}${ph(d.p2ph)}, यापुढे "${B}" म्हणून संबोधले जातील (ज्या संज्ञेत, संदर्भाशी विसंगत नसल्यास, त्यांचे वारस, कार्यकारी, प्रशासक व परवानगीप्राप्त हक्क-प्राप्तकर्ते यांचा समावेश आहे), दुसरा पक्ष.`
  }[l]);
  H({ en: "WHEREAS", hi: "जबकि", mr: "ज्याअर्थी" }[l]);
  const tradeEn = trade ? ` under the trade name "${trade}"` : "", tradeHi = trade ? ` "${trade}" नाम से` : "", tradeMr = trade ? ` "${trade}" या नावाने` : "";
  if (isSale) {
    const fl = d.floor ? ({ en: `, ${d.floor} floor`, hi: `, ${d.floor} मंज़िल`, mr: `, ${d.floor} मजला` })[l] : "", so = d.society ? ({ en: `, in ${d.society}`, hi: `, ${d.society} में`, mr: `, ${d.society} मध्ये` })[l] : "", re = d.rera ? ({ en: `, RERA Registration No. ${d.rera}`, hi: `, रेरा पंजीकरण क्र. ${d.rera}`, mr: `, रेरा नोंदणी क्र. ${d.rera}` })[l] : "";
    const pt = ptL || ({ en: "property", hi: "संपत्ति", mr: "मिळकत" })[l], pin = d.pin ? " - " + d.pin : "";
    P({
      en: `A. The ${A} is the absolute owner of, and is well and sufficiently entitled to, the ${pt} at ${b("addr", 10)}${fl}${so}, ${blank(d.loc, 6)}, ${city}${pin}, admeasuring about ${sq} sq. ft. carpet area${re}, together with ${parkL} (the "Property").`,
      hi: `क. ${A} ${blank(d.addr, 10)}${fl}${so}, ${blank(d.loc, 6)}, ${city}${pin} स्थित ${pt} (क्षेत्रफल लगभग ${sq} वर्ग फुट कारपेट एरिया${re}), ${parkL} सहित ("संपत्ति") के पूर्ण स्वामी हैं और उसे बेचने के लिए पूरी तरह अधिकृत हैं।`,
      mr: `अ. ${A} हे ${blank(d.addr, 10)}${fl}${so}, ${blank(d.loc, 6)}, ${city}${pin} येथील ${pt} (क्षेत्रफळ सुमारे ${sq} चौ. फूट कारपेट एरिया${re}), ${parkL} सहित ("मिळकत") याचे पूर्ण मालक असून ती विकण्यास पूर्णपणे सक्षम आहेत.`
    }[l]);
    P({
      en: `B. The ${A} has agreed to sell and the ${B} has agreed to purchase the Property free from all encumbrances, claims and charges, on the terms set out below.`,
      hi: `ख. ${A} ने संपत्ति को सभी बोझ, दावों और भारों से मुक्त बेचना और ${B} ने खरीदना स्वीकार किया है, नीचे लिखी शर्तों पर।`,
      mr: `ब. ${A} यांनी मिळकत सर्व बोजे, दावे व भारांपासून मुक्त विकण्यास व ${B} यांनी ती खरेदी करण्यास खालील अटींवर मान्यता दिली आहे.`
    }[l]);
  } else {
    const kind = isLL ? ({ en: "a", hi: "", mr: "" })[l] : "";
    P({
      en: `A. The ${A} is the owner of ${prem}, admeasuring about ${sq} sq. ft., a ${ptL || "premises"} (${furnL}) with ${parkL} (the "Premises").`,
      hi: `क. ${A} ${prem} (क्षेत्रफल लगभग ${sq} वर्ग फुट), जो ${ptL || "परिसर"} (${furnL}) है और जिसके साथ ${parkL} है ("परिसर"), के स्वामी हैं।`,
      mr: `अ. ${A} हे ${prem} (क्षेत्रफळ सुमारे ${sq} चौ. फूट), म्हणजे ${ptL || "जागा"} (${furnL}), ${parkL} सहित ("जागा") याचे मालक आहेत.`
    }[l]);
    if (comm) P({
      en: isLL ? `B. The ${B} carries on, or intends to carry on, the business of ${biz}${tradeEn}, and has approached the ${A} for permission to use and occupy the Premises for the said business. The ${A} has agreed to grant the same purely on Leave and License basis, on the terms below.` : `B. The ${B} carries on, or intends to carry on, the business of ${biz}${tradeEn}, and has requested the ${A} to let the Premises for the said business. The ${A} has agreed on the terms below.`,
      hi: isLL ? `ख. ${B}${tradeHi} ${biz} का व्यवसाय करते हैं या करना चाहते हैं, और उक्त व्यवसाय के लिए परिसर का उपयोग और कब्ज़ा करने की अनुमति ${A} से माँगी है। ${A} ने केवल लीव एंड लाइसेंस आधार पर, नीचे लिखी शर्तों पर, यह अनुमति देना स्वीकार किया है।` : `ख. ${B}${tradeHi} ${biz} का व्यवसाय करते हैं या करना चाहते हैं, और उक्त व्यवसाय के लिए परिसर किराये पर देने का अनुरोध ${A} से किया है। ${A} ने नीचे लिखी शर्तों पर इसे स्वीकार किया है।`,
      mr: isLL ? `ब. ${B}${tradeMr} ${biz} हा व्यवसाय करतात किंवा करू इच्छितात, आणि सदर व्यवसायासाठी जागेचा वापर व ताबा घेण्याची परवानगी ${A} यांच्याकडे मागितली आहे. ${A} यांनी केवळ लीव्ह अँड लायसन्स तत्त्वावर, खालील अटींवर ती परवानगी देण्यास मान्यता दिली आहे.` : `ब. ${B}${tradeMr} ${biz} हा व्यवसाय करतात किंवा करू इच्छितात, आणि सदर व्यवसायासाठी जागा भाड्याने देण्याची विनंती ${A} यांच्याकडे केली आहे. ${A} यांनी खालील अटींवर ती मान्य केली आहे.`
    }[l]);
    else P({
      en: isLL ? `B. The ${B} has approached the ${A} for permission to use and occupy the Premises for his/her residence, and the ${A} has agreed to grant the same purely on Leave and License basis, on the terms below.` : `B. The ${B} has requested the ${A} to let the Premises for residential use, and the ${A} has agreed on the terms below.`,
      hi: isLL ? `ख. ${B} ने अपने निवास के लिए परिसर का उपयोग और कब्ज़ा करने की अनुमति ${A} से माँगी है, और ${A} ने केवल लीव एंड लाइसेंस आधार पर, नीचे लिखी शर्तों पर, यह अनुमति देना स्वीकार किया है।` : `ख. ${B} ने आवासीय उपयोग के लिए परिसर किराये पर देने का अनुरोध ${A} से किया है, और ${A} ने नीचे लिखी शर्तों पर इसे स्वीकार किया है।`,
      mr: isLL ? `ब. ${B} यांनी स्वतःच्या निवासासाठी जागेचा वापर व ताबा घेण्याची परवानगी ${A} यांच्याकडे मागितली आहे, आणि ${A} यांनी केवळ लीव्ह अँड लायसन्स तत्त्वावर, खालील अटींवर ती परवानगी देण्यास मान्यता दिली आहे.` : `ब. ${B} यांनी निवासी वापरासाठी जागा भाड्याने देण्याची विनंती ${A} यांच्याकडे केली आहे, आणि ${A} यांनी खालील अटींवर ती मान्य केली आहे.`
    }[l]);
  }
  H({ en: "NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:", hi: "अब यह अनुबंध निम्नलिखित शर्तों पर साक्षी है:", mr: "आता हा करार खालीलप्रमाणे साक्ष देतो:" }[l]);

  if (isSale) {
    const price = +d.price || 0, token = +d.token || 0, bal = Math.max(0, price - token), bank = d.bank ? ({ en: ` from ${d.bank}`, hi: ` ${d.bank} से`, mr: ` ${d.bank} कडून` })[l] : "";
    C({ en: "Sale and Price", hi: "बिक्री और मूल्य", mr: "विक्री व किंमत" }[l], {
      en: `The ${A} agrees to sell and the ${B} agrees to purchase the Property for a total consideration of ${money(price, l)} (the "Consideration").`,
      hi: `${A} संपत्ति बेचने और ${B} उसे खरीदने के लिए कुल प्रतिफल ${money(price, l)} ("प्रतिफल") पर सहमत हैं।`,
      mr: `${A} मिळकत विकण्यास व ${B} ती खरेदी करण्यास एकूण मोबदला ${money(price, l)} ("मोबदला") वर सहमत आहेत.`
    }[l]);
    C({ en: "Payment", hi: "भुगतान", mr: "देयक" }[l], {
      en: `(a) ${money(token, l)} is paid by the ${B} to the ${A} on signing this Agreement as earnest money / part payment, receipt of which the ${A} acknowledges.\n(b) The balance ${money(bal, l)} shall be paid on or before ${fmtD(d.balDate, l)}, against execution and registration of the Sale Deed / handing over of possession, whichever is earlier.${d.loan === "yes" ? `\n(c) The ${B} is financing the purchase through a home loan${bank}. The ${A} shall co-operate in providing the documents the lender requires. A delay by the lender in releasing funds shall not by itself be a default of the ${B} if the sanction is in place.` : ""}`,
      hi: `(क) ${B} द्वारा इस अनुबंध पर हस्ताक्षर के समय बयाना / आंशिक भुगतान के रूप में ${money(token, l)} ${A} को दिया गया है, जिसकी प्राप्ति ${A} स्वीकार करते हैं।\n(ख) शेष राशि ${money(bal, l)} विक्रय-पत्र के निष्पादन और पंजीकरण / कब्ज़ा सौंपने, जो भी पहले हो, के समय ${fmtD(d.balDate, l)} तक या उससे पहले दी जाएगी।${d.loan === "yes" ? `\n(ग) ${B} यह खरीद होम लोन${bank} के माध्यम से कर रहे हैं। ऋणदाता द्वारा माँगे गए दस्तावेज़ देने में ${A} सहयोग करेंगे। यदि ऋण स्वीकृत है तो ऋणदाता द्वारा राशि जारी करने में देरी अपने आप में ${B} की चूक नहीं मानी जाएगी।` : ""}`,
      mr: `(अ) ${B} यांनी या कराराच्या सहीच्या वेळी बयाणा / अंशतः रक्कम म्हणून ${money(token, l)} ${A} यांना दिले असून त्याची पोच ${A} मान्य करतात.\n(ब) उर्वरित रक्कम ${money(bal, l)} खरेदीखत करून नोंदणी करताना / ताबा देताना, जे आधी घडेल तेव्हा, ${fmtD(d.balDate, l)} रोजी किंवा त्यापूर्वी द्यावी.${d.loan === "yes" ? `\n(क) ${B} ही खरेदी गृहकर्ज${bank} घेऊन करत आहेत. कर्जदात्याला आवश्यक कागदपत्रे देण्यात ${A} सहकार्य करतील. मंजुरी असल्यास कर्जदात्याकडून रक्कम मिळण्यास विलंब झाल्यास ती केवळ त्यामुळे ${B} यांची चूक मानली जाणार नाही.` : ""}`
    }[l]);
    C({ en: "Title and Encumbrances", hi: "स्वामित्व और बोझ", mr: "मालकी हक्क व बोजे" }[l], {
      en: `The ${A} declares that he/she has a clear and marketable title to the Property, that it is free from mortgage, lien, attachment, litigation, tenancy and any claim of any third party, and that all property tax, society dues, electricity and water charges are paid up to the date of possession. If any encumbrance is found, the ${A} shall clear it at his/her own cost before the Sale Deed.`,
      hi: `${A} घोषणा करते हैं कि संपत्ति पर उनका स्पष्ट और विक्रय-योग्य स्वामित्व है, वह बंधक, ग्रहणाधिकार, कुर्की, मुकदमे, किरायेदारी और किसी तीसरे पक्ष के दावे से मुक्त है, और संपत्ति कर, सोसाइटी बकाया, बिजली व पानी के शुल्क कब्ज़े की तारीख तक चुकाए जा चुके हैं। यदि कोई बोझ मिले तो ${A} विक्रय-पत्र से पहले उसे अपने खर्च पर हटाएँगे।`,
      mr: `${A} घोषित करतात की मिळकतीवर त्यांचा स्पष्ट व विक्रीयोग्य मालकी हक्क आहे, ती गहाण, बोजा, जप्ती, दावा, भाडेकरू व कोणत्याही तिसऱ्या व्यक्तीच्या दाव्यापासून मुक्त आहे, आणि मिळकत कर, सोसायटी थकबाकी, वीज व पाणी शुल्क ताब्याच्या तारखेपर्यंत भरले आहे. कोणताही बोजा आढळल्यास ${A} तो खरेदीखतापूर्वी स्वखर्चाने दूर करतील.`
    }[l]);
    C({ en: "Possession", hi: "कब्ज़ा", mr: "ताबा" }[l], {
      en: `Vacant and peaceful possession of the Property shall be handed over by the ${A} to the ${B} on or before ${fmtD(d.poss, l)}, along with all original title documents, society share certificate, keys and other papers.`,
      hi: `संपत्ति का खाली और शांतिपूर्ण कब्ज़ा ${A} द्वारा ${B} को ${fmtD(d.poss, l)} तक या उससे पहले, सभी मूल स्वामित्व दस्तावेज़ों, सोसाइटी शेयर प्रमाणपत्र, चाबियों और अन्य कागज़ात सहित सौंपा जाएगा।`,
      mr: `मिळकतीचा रिकामा व शांततेचा ताबा ${A} यांनी ${B} यांना ${fmtD(d.poss, l)} रोजी किंवा त्यापूर्वी, सर्व मूळ मालकी कागदपत्रे, सोसायटी शेअर प्रमाणपत्र, चाव्या व इतर कागदपत्रांसह द्यावा.`
    }[l]);
    C({ en: "Society and Authorities", hi: "सोसाइटी और प्राधिकरण", mr: "सोसायटी व प्राधिकरणे" }[l], {
      en: `The ${A} shall obtain the no-objection certificate and transfer permission from the society / developer where required, and shall sign all forms needed for transfer of the Property in the ${B}'s name.`,
      hi: `जहाँ आवश्यक हो, ${A} सोसाइटी / डेवलपर से अनापत्ति प्रमाणपत्र और हस्तांतरण की अनुमति प्राप्त करेंगे और संपत्ति ${B} के नाम हस्तांतरित करने के लिए आवश्यक सभी फ़ॉर्म पर हस्ताक्षर करेंगे।`,
      mr: `जिथे आवश्यक असेल तिथे ${A} सोसायटी / विकासकाकडून ना-हरकत प्रमाणपत्र व हस्तांतरणाची परवानगी मिळवतील आणि मिळकत ${B} यांच्या नावे करण्यासाठी लागणाऱ्या सर्व अर्जांवर सही करतील.`
    }[l]);
    C({ en: "Stamp Duty and Registration", hi: "स्टाम्प ड्यूटी और पंजीकरण", mr: "मुद्रांक शुल्क व नोंदणी" }[l], {
      en: `Stamp duty, registration fee and incidental charges for this Agreement and the Sale Deed shall be borne ${splitW}. The parties shall get this Agreement and the Sale Deed registered with the Sub-Registrar as required by law.`,
      hi: `इस अनुबंध और विक्रय-पत्र का स्टाम्प ड्यूटी, पंजीकरण शुल्क और आनुषंगिक खर्च ${splitW} वहन किया जाएगा। पक्षकार कानून के अनुसार इस अनुबंध और विक्रय-पत्र को उप-पंजीयक के पास पंजीकृत कराएँगे।`,
      mr: `या कराराचे व खरेदीखताचे मुद्रांक शुल्क, नोंदणी शुल्क व आनुषंगिक खर्च ${splitW} सोसावा. कायद्यानुसार पक्षकार हा करार व खरेदीखत दुय्यम निबंधकाकडे नोंदवतील.`
    }[l]);
    C({ en: "Tax Deduction", hi: "स्रोत पर कर कटौती", mr: "स्रोतावर कर कपात" }[l], {
      en: `The ${B} shall deduct tax at source under Section 194-IA of the Income-tax Act, 1961 where applicable and provide the proof of payment to the ${A}.`,
      hi: `जहाँ लागू हो, ${B} आयकर अधिनियम, 1961 की धारा 194-IA के अंतर्गत स्रोत पर कर काटेंगे और भुगतान का प्रमाण ${A} को देंगे।`,
      mr: `जिथे लागू असेल तिथे ${B} आयकर अधिनियम, 1961 च्या कलम 194-IA नुसार स्रोतावर कर कपात करतील आणि भरणा केल्याचा पुरावा ${A} यांना देतील.`
    }[l]);
    C({ en: "Default", hi: "चूक", mr: "कसूर" }[l], {
      en: `If the ${B} fails to pay the balance Consideration within the agreed time, the ${A} may, after 15 days' written notice, cancel this Agreement and refund the amounts received after deducting reasonable and proven losses, not exceeding 10% of the Consideration. If the ${A} fails to perform, the ${B} may cancel and receive back all amounts paid, or seek specific performance.`,
      hi: `यदि ${B} तय समय में शेष प्रतिफल नहीं चुकाते, तो ${A} 15 दिन की लिखित सूचना के बाद यह अनुबंध रद्द कर सकते हैं और प्राप्त राशि से उचित व सिद्ध हानि (प्रतिफल के 10% से अधिक नहीं) काटकर शेष लौटाएँगे। यदि ${A} अपना दायित्व पूरा नहीं करते, तो ${B} अनुबंध रद्द कर चुकाई गई पूरी राशि वापस पा सकते हैं या विशिष्ट पालन की माँग कर सकते हैं।`,
      mr: `${B} यांनी ठरलेल्या वेळेत उर्वरित मोबदला न भरल्यास ${A} 15 दिवसांची लेखी नोटीस देऊन हा करार रद्द करू शकतात आणि मिळालेल्या रकमेतून वाजवी व सिद्ध झालेले नुकसान (मोबदल्याच्या 10% पेक्षा जास्त नाही) वजा करून उर्वरित रक्कम परत करतील. ${A} यांनी कर्तव्य पाळले नाही तर ${B} करार रद्द करून भरलेली सर्व रक्कम परत मिळवू शकतात किंवा विशिष्ट पालनाची मागणी करू शकतात.`
    }[l]);
    C({ en: "Indemnity", hi: "क्षतिपूर्ति", mr: "नुकसानभरपाई" }[l], {
      en: `The ${A} shall indemnify the ${B} against any loss caused by any defect in title or any claim relating to the period before possession.`,
      hi: `स्वामित्व में किसी दोष या कब्ज़े से पहले की अवधि से जुड़े किसी दावे से हुई हानि की क्षतिपूर्ति ${A} करेंगे।`,
      mr: `मालकी हक्कातील कोणत्याही दोषामुळे किंवा ताब्यापूर्वीच्या कालावधीशी संबंधित कोणत्याही दाव्यामुळे झालेल्या नुकसानीची भरपाई ${A} करतील.`
    }[l]);
  } else {
    const grantEn = isLL ? `The ${A} grants to the ${B} leave and license to use and occupy the Premises for ${comm ? `commercial purposes, namely the business of ${biz},` : "residential purposes only,"} for a period of ${m} months, commencing from ${fmtD(d.start, "en")} and ending on ${fmtD(end, "en")}. The parties declare that this Agreement creates only a personal permission (license) and does not create any tenancy, lease, or any interest in the Premises in favour of the ${B}.` : `The ${A} lets and the ${B} takes the Premises on rent for ${comm ? `commercial purposes, namely the business of ${biz},` : "residential purposes only,"} for a period of ${m} months, commencing from ${fmtD(d.start, "en")} and ending on ${fmtD(end, "en")}.`;
    const grantHi = isLL ? `${A} ${B} को ${comm ? `व्यावसायिक उद्देश्य, अर्थात् ${biz} के व्यवसाय,` : "केवल आवासीय उद्देश्य"} के लिए परिसर का उपयोग और कब्ज़ा करने की लीव एंड लाइसेंस अनुमति ${fmtD(d.start, "hi")} से ${fmtD(end, "hi")} तक, ${m} माह की अवधि के लिए देते हैं। पक्षकार घोषणा करते हैं कि यह अनुबंध केवल व्यक्तिगत अनुमति (लाइसेंस) है और ${B} के पक्ष में कोई किरायेदारी, पट्टा या परिसर में कोई हित उत्पन्न नहीं करता।` : `${A} परिसर ${B} को ${comm ? `व्यावसायिक उद्देश्य, अर्थात् ${biz} के व्यवसाय,` : "केवल आवासीय उद्देश्य"} के लिए ${fmtD(d.start, "hi")} से ${fmtD(end, "hi")} तक, ${m} माह की अवधि के लिए किराये पर देते हैं और ${B} किराये पर लेते हैं।`;
    const grantMr = isLL ? `${A} हे ${B} यांना ${comm ? `व्यावसायिक वापरासाठी, म्हणजे ${biz} या व्यवसायासाठी,` : "केवळ निवासी वापरासाठी"} जागेचा वापर व ताबा घेण्याची लीव्ह अँड लायसन्स परवानगी ${fmtD(d.start, "mr")} पासून ${fmtD(end, "mr")} पर्यंत, ${m} महिन्यांच्या कालावधीसाठी देतात. पक्षकार घोषित करतात की हा करार केवळ वैयक्तिक परवानगी (लायसन्स) असून ${B} यांच्या बाजूने कोणतेही भाडेकरूपण, भाडेपट्टा किंवा जागेतील कोणताही हक्क निर्माण करत नाही.` : `${A} हे जागा ${B} यांना ${comm ? `व्यावसायिक वापरासाठी, म्हणजे ${biz} या व्यवसायासाठी,` : "केवळ निवासी वापरासाठी"} ${fmtD(d.start, "mr")} पासून ${fmtD(end, "mr")} पर्यंत, ${m} महिन्यांच्या कालावधीसाठी भाड्याने देतात आणि ${B} ती भाड्याने घेतात.`;
    C({ en: isLL ? "Grant of License" : "Letting", hi: isLL ? "लाइसेंस की स्वीकृति" : "किराये पर देना", mr: isLL ? "लायसन्स प्रदान" : "भाड्याने देणे" }[l], { en: grantEn, hi: grantHi, mr: grantMr }[l]);
    const dueN = +d.due || 5, incOn = m > 12 && +d.inc > 0;
    C({ en: isLL ? "License Fee" : "Rent", hi: isLL ? "लाइसेंस शुल्क" : "किराया", mr: isLL ? "लायसन्स फी" : "भाडे" }[l], {
      en: `The ${B} shall pay to the ${A} ${fw} of ${money(rent, l)} per month, in advance, on or before the ${ord(dueN)} day of each month, by ${lab(l, "mode", d.mode, "UPI / bank transfer")}.${incOn ? ` After every completed period of 12 months the ${fw} shall increase by ${d.inc}%.` : ""}`,
      hi: `${B} ${A} को प्रति माह ${money(rent, l)} ${fw}, हर माह की ${dueN} तारीख तक या उससे पहले अग्रिम, ${lab(l, "mode", d.mode, "")} द्वारा देंगे।${incOn ? ` हर पूर्ण 12 माह की अवधि के बाद ${fw} में ${d.inc}% की वृद्धि होगी।` : ""}`,
      mr: `${B} ${A} यांना दरमहा ${money(rent, l)} ${fw}, प्रत्येक महिन्याच्या ${dueN} तारखेपर्यंत किंवा त्यापूर्वी आगाऊ, ${lab(l, "mode", d.mode, "")} द्वारे देतील.${incOn ? ` प्रत्येक पूर्ण 12 महिन्यांच्या कालावधीनंतर ${fw} मध्ये ${d.inc}% वाढ होईल.` : ""}`
    }[l]);
    C({ en: "Security Deposit", hi: "सुरक्षा जमा राशि", mr: "सुरक्षा अनामत रक्कम" }[l], {
      en: `The ${B} has paid to the ${A} an interest-free refundable security deposit of ${money(dep, l)}${nonref ? `, and a non-refundable amount of ${money(nonref, l)}` : ""}. The deposit shall be refunded without interest when the Premises are handed back in the same condition (normal wear and tear excepted), after adjusting any unpaid dues, utility bills and the cost of damage. The deposit shall not be adjusted against ${fw} during the term unless the ${A} agrees in writing.`,
      hi: `${B} ने ${A} को ${money(dep, l)} की ब्याज-रहित वापसी योग्य सुरक्षा जमा राशि${nonref ? ` और ${money(nonref, l)} की अप्रतिदेय राशि` : ""} दी है। परिसर उसी स्थिति में (सामान्य टूट-फूट को छोड़कर) वापस सौंपने पर, बकाया, उपयोगिता बिल और क्षति की लागत समायोजित करने के बाद, जमा राशि बिना ब्याज लौटाई जाएगी। ${A} की लिखित सहमति के बिना अवधि के दौरान जमा राशि को ${fw} में समायोजित नहीं किया जाएगा।`,
      mr: `${B} यांनी ${A} यांना ${money(dep, l)} इतकी बिनव्याजी परतावा-योग्य सुरक्षा अनामत रक्कम${nonref ? ` आणि ${money(nonref, l)} इतकी न परत करण्याजोगी रक्कम` : ""} दिली आहे. जागा त्याच स्थितीत (सामान्य झीज वगळून) परत केल्यावर, थकबाकी, उपयोगिता बिले व नुकसानीचा खर्च वजा करून अनामत रक्कम बिनव्याज परत केली जाईल. ${A} यांच्या लेखी संमतीशिवाय कालावधीत ही रक्कम ${fw} मध्ये समायोजित केली जाणार नाही.`
    }[l]);
    C({ en: "Lock-in and Notice", hi: "लॉक-इन और नोटिस", mr: "लॉक-इन व नोटीस" }[l], {
      en: `There shall be a lock-in period of ${+d.lock || 0} months from the commencement date. If the ${B} leaves during the lock-in period, ${fw} for the balance lock-in period shall be payable. After the lock-in period either party may end this Agreement by giving ${+d.notice || 1} month(s) written notice.`,
      hi: `प्रारंभ की तारीख से ${+d.lock || 0} माह का लॉक-इन काल होगा। लॉक-इन काल में ${B} के जाने पर शेष लॉक-इन काल का ${fw} देय होगा। लॉक-इन काल के बाद कोई भी पक्ष ${+d.notice || 1} माह की लिखित सूचना देकर यह अनुबंध समाप्त कर सकता है।`,
      mr: `सुरुवातीच्या तारखेपासून ${+d.lock || 0} महिन्यांचा लॉक-इन कालावधी असेल. लॉक-इन कालावधीत ${B} निघून गेल्यास उर्वरित लॉक-इन कालावधीचे ${fw} देय असेल. लॉक-इन कालावधीनंतर कोणताही पक्ष ${+d.notice || 1} महिन्याची लेखी नोटीस देऊन हा करार संपवू शकतो.`
    }[l]);
    C({ en: "Use of Premises", hi: "परिसर का उपयोग", mr: "जागेचा वापर" }[l], comm ? {
      en: `The Premises shall be used only for the business of ${biz} and for no other purpose. No illegal, hazardous or noxious activity shall be carried on, and no dangerous or prohibited goods shall be stored. The ${B} shall comply with all laws applicable to the business, including the Shops and Establishments law, fire safety and pollution rules, and the rules of the society / building.`,
      hi: `परिसर का उपयोग केवल ${biz} के व्यवसाय के लिए होगा, किसी अन्य उद्देश्य के लिए नहीं। कोई अवैध, खतरनाक या हानिकारक गतिविधि नहीं होगी और कोई खतरनाक या प्रतिबंधित सामान संग्रहित नहीं किया जाएगा। ${B} व्यवसाय पर लागू सभी कानूनों, जिनमें दुकान एवं प्रतिष्ठान कानून, अग्नि सुरक्षा और प्रदूषण नियम तथा सोसाइटी / इमारत के नियम शामिल हैं, का पालन करेंगे।`,
      mr: `जागेचा वापर केवळ ${biz} या व्यवसायासाठी केला जाईल, इतर कोणत्याही कारणासाठी नाही. कोणतीही बेकायदेशीर, धोकादायक किंवा हानिकारक कृती केली जाणार नाही आणि धोकादायक किंवा प्रतिबंधित माल साठवला जाणार नाही. ${B} हे दुकाने व आस्थापना कायदा, अग्निसुरक्षा व प्रदूषण नियम तसेच सोसायटी / इमारतीचे नियम यांसह व्यवसायाला लागू सर्व कायद्यांचे पालन करतील.`
    }[l] : {
      en: `The Premises shall be used only for residence. The ${B} shall not carry on any business, illegal or immoral activity, or cause nuisance or annoyance to neighbours, and shall follow the rules of the society.`,
      hi: `परिसर का उपयोग केवल निवास के लिए होगा। ${B} कोई व्यवसाय, अवैध या अनैतिक गतिविधि नहीं करेंगे और पड़ोसियों को कोई उपद्रव या परेशानी नहीं देंगे, तथा सोसाइटी के नियमों का पालन करेंगे।`,
      mr: `जागेचा वापर केवळ निवासासाठी केला जाईल. ${B} कोणताही व्यवसाय, बेकायदेशीर किंवा अनैतिक कृत्य करणार नाहीत, शेजाऱ्यांना त्रास देणार नाहीत आणि सोसायटीचे नियम पाळतील.`
    }[l]);
    if (comm) {
      C({ en: "Fit-out and Signage", hi: "फ़िट-आउट और साइनेज", mr: "फिट-आउट व फलक" }[l], {
        en: `The ${B} may carry out interior fit-out and install shelves, counters and a name board at its own cost, with the ${A}'s prior written consent where any structural work is involved and subject to the society / authority rules. ${fit > 0 ? `A fit-out period of ${fit} days from the commencement date is allowed, during which no ${fw} is payable (utility charges excepted). ` : ""}On leaving, the ${B} shall remove its fittings and board and make good any damage.`,
        hi: `${B} अपने खर्च पर आंतरिक फ़िट-आउट, अलमारियाँ, काउंटर और नाम-पट्ट लगा सकते हैं; जहाँ कोई संरचनात्मक कार्य हो वहाँ ${A} की पूर्व लिखित सहमति और सोसाइटी / प्राधिकरण के नियमों के अधीन। ${fit > 0 ? `प्रारंभ की तारीख से ${fit} दिन का फ़िट-आउट काल दिया गया है, जिसमें ${fw} देय नहीं होगा (उपयोगिता शुल्क को छोड़कर)। ` : ""}जाते समय ${B} अपना फ़िट-आउट और नाम-पट्ट हटाएँगे और कोई क्षति हो तो उसे ठीक करेंगे।`,
        mr: `${B} हे स्वखर्चाने अंतर्गत सजावट, कपाटे, काउंटर व नामफलक लावू शकतात; जिथे कोणतेही संरचनात्मक काम असेल तिथे ${A} यांची पूर्वलेखी संमती व सोसायटी / प्राधिकरणाचे नियम लागू राहतील. ${fit > 0 ? `सुरुवातीच्या तारखेपासून ${fit} दिवसांचा फिट-आउट कालावधी दिला आहे, त्यात ${fw} देय नसेल (उपयोगिता शुल्क वगळून). ` : ""}निघताना ${B} आपली सजावट व फलक काढून घेतील आणि काही नुकसान झाले असल्यास ते दुरुस्त करतील.`
      }[l]);
      C({ en: "Business Licences", hi: "व्यावसायिक लाइसेंस", mr: "व्यवसाय परवाने" }[l], {
        en: `The ${B} shall obtain at its own cost all licences and registrations needed for the business (such as shop / establishment registration, trade licence, GST registration, and food or other licences as applicable). The ${A} shall give the ownership documents and no-objection letters reasonably needed for this, without any liability.`,
        hi: `व्यवसाय के लिए आवश्यक सभी लाइसेंस और पंजीकरण (जैसे दुकान / प्रतिष्ठान पंजीकरण, ट्रेड लाइसेंस, GST पंजीकरण, तथा लागू होने पर खाद्य या अन्य लाइसेंस) ${B} अपने खर्च पर प्राप्त करेंगे। इसके लिए उचित रूप से आवश्यक स्वामित्व दस्तावेज़ और अनापत्ति पत्र ${A} बिना किसी दायित्व के देंगे।`,
        mr: `व्यवसायासाठी आवश्यक सर्व परवाने व नोंदण्या (जसे दुकान / आस्थापना नोंदणी, व्यापार परवाना, GST नोंदणी, तसेच लागू असल्यास अन्न किंवा इतर परवाने) ${B} स्वखर्चाने मिळवतील. यासाठी वाजवी रीतीने लागणारी मालकी कागदपत्रे व ना-हरकत पत्रे ${A} कोणत्याही जबाबदारीशिवाय देतील.`
      }[l]);
      C({ en: "GST and Tax Deduction", hi: "GST और कर कटौती", mr: "GST व कर कपात" }[l], {
        en: `${d.gst === "extra" ? `The ${fw} stated above is exclusive of GST. If GST is chargeable on the ${fw}, the ${B} shall pay it at the applicable rate in addition, against a valid tax invoice.` : `No GST is charged on the ${fw} at present. If the law later makes GST chargeable, it shall be dealt with as the law requires and the parties shall co-operate.`} If the law requires the ${B} to deduct tax at source (TDS) from the ${fw}, the ${B} shall deduct it, deposit it with the Government and give the TDS certificate to the ${A}.`,
        hi: `${d.gst === "extra" ? `ऊपर लिखा ${fw} GST के बिना है। यदि ${fw} पर GST लगता है, तो ${B} उसे लागू दर से, वैध कर चालान के विरुद्ध, अतिरिक्त चुकाएँगे।` : `वर्तमान में ${fw} पर GST नहीं लिया जा रहा। यदि कानून बाद में GST लगाए, तो कानून की आवश्यकता अनुसार कार्य होगा और पक्षकार सहयोग करेंगे।`} यदि कानून ${B} से ${fw} पर स्रोत पर कर कटौती (TDS) अपेक्षित करता है, तो ${B} उसे काटकर सरकार के पास जमा करेंगे और TDS प्रमाणपत्र ${A} को देंगे।`,
        mr: `${d.gst === "extra" ? `वर नमूद ${fw} हे GST वगळून आहे. ${fw} वर GST लागू होत असल्यास ${B} तो लागू दराने, वैध कर बिलाविरुद्ध, अतिरिक्त भरतील.` : `सध्या ${fw} वर GST आकारला जात नाही. कायद्याने पुढे GST लागू केल्यास कायद्याच्या आवश्यकतेनुसार कार्यवाही होईल आणि पक्षकार सहकार्य करतील.`} कायद्यानुसार ${B} यांनी ${fw} मधून स्रोतावर कर (TDS) कापणे आवश्यक असल्यास ${B} तो कापून शासनाकडे जमा करतील आणि TDS प्रमाणपत्र ${A} यांना देतील.`
      }[l]);
    }
    C({ en: "No Sub-letting", hi: "उप-किरायेदारी निषेध", mr: "पोट-भाडेकरू निषेध" }[l], {
      en: `The ${B} shall not sub-let, sub-license, transfer or part with possession of the Premises or any part of it to anyone.`,
      hi: `${B} परिसर या उसके किसी भाग को किसी को उप-किराये पर, उप-लाइसेंस पर, हस्तांतरित या कब्ज़े में नहीं देंगे।`,
      mr: `${B} जागा किंवा तिचा कोणताही भाग कोणालाही पोट-भाड्याने, पोट-लायसन्सने, हस्तांतरित करणार नाहीत किंवा ताबा देणार नाहीत.`
    }[l]);
    C({ en: "Outgoings", hi: "नियमित खर्च", mr: "नियमित खर्च" }[l], {
      en: `Electricity, water, gas, internet and other service charges for the period of occupation shall be paid by the ${B} as per actual bills. ${comm ? "Common area maintenance and society charges" : "Society maintenance charges"} shall be borne by the ${maintW}. Property tax and major structural repairs shall be borne by the ${A}.`,
      hi: `कब्ज़े की अवधि के बिजली, पानी, गैस, इंटरनेट और अन्य सेवा शुल्क ${B} वास्तविक बिलों के अनुसार चुकाएँगे। ${comm ? "सामान्य क्षेत्र रखरखाव और सोसाइटी शुल्क" : "सोसाइटी रखरखाव शुल्क"} ${maintW} वहन करेंगे। संपत्ति कर और बड़ी संरचनात्मक मरम्मत ${A} वहन करेंगे।`,
      mr: `ताब्याच्या कालावधीतील वीज, पाणी, गॅस, इंटरनेट व इतर सेवा शुल्क ${B} प्रत्यक्ष बिलांनुसार भरतील. ${comm ? "सामाईक क्षेत्र देखभाल व सोसायटी शुल्क" : "सोसायटी देखभाल शुल्क"} ${maintW} सोसतील. मिळकत कर व मोठी संरचनात्मक दुरुस्ती ${A} सोसतील.`
    }[l]);
    C({ en: "Repairs and Alterations", hi: "मरम्मत और परिवर्तन", mr: "दुरुस्ती व बदल" }[l], {
      en: `The ${B} shall keep the Premises in good condition and carry out minor day-to-day repairs at his/her own cost. No structural change, addition or alteration shall be made without the ${A}'s written consent.`,
      hi: `${B} परिसर को अच्छी स्थिति में रखेंगे और छोटी दैनिक मरम्मत अपने खर्च पर कराएँगे। ${A} की लिखित सहमति के बिना कोई संरचनात्मक बदलाव, वृद्धि या परिवर्तन नहीं किया जाएगा।`,
      mr: `${B} जागा चांगल्या स्थितीत ठेवतील आणि लहान दैनंदिन दुरुस्त्या स्वखर्चाने करतील. ${A} यांच्या लेखी संमतीशिवाय कोणताही संरचनात्मक बदल, भर किंवा फेरफार केला जाणार नाही.`
    }[l]);
    C({ en: "Fittings and Fixtures", hi: "फ़िटिंग और सामान", mr: "फिटिंग्ज व साहित्य" }[l], {
      en: `The fittings and fixtures listed in Schedule II are handed over in working condition and shall be returned in the same condition, normal wear and tear excepted.`,
      hi: `अनुसूची II में सूचीबद्ध फ़िटिंग और सामान चालू स्थिति में सौंपे गए हैं और सामान्य टूट-फूट को छोड़कर उसी स्थिति में लौटाए जाएँगे।`,
      mr: `अनुसूची II मध्ये नमूद फिटिंग्ज व साहित्य चालू स्थितीत दिले आहे आणि सामान्य झीज वगळून त्याच स्थितीत परत केले जाईल.`
    }[l]);
    C({ en: "Inspection", hi: "निरीक्षण", mr: "तपासणी" }[l], {
      en: `The ${A} or his/her representative may inspect the Premises at reasonable hours on giving prior notice.`,
      hi: `${A} या उनके प्रतिनिधि पूर्व सूचना देकर उचित समय पर परिसर का निरीक्षण कर सकते हैं।`,
      mr: `${A} किंवा त्यांचे प्रतिनिधी पूर्वसूचना देऊन योग्य वेळी जागेची तपासणी करू शकतात.`
    }[l]);
    C({ en: isLL ? "Police Intimation and Documents" : "Identity and Police Verification", hi: "पहचान और पुलिस सूचना", mr: "ओळख व पोलीस माहिती" }[l], {
      en: `The ${B} shall provide a copy of identity and address proof and necessary photographs, and the parties shall comply with local police intimation / verification requirements. The ${A} shall inform the local police station as required by law.`,
      hi: `${B} पहचान और पते का प्रमाण तथा आवश्यक फ़ोटो देंगे, और पक्षकार स्थानीय पुलिस सूचना / सत्यापन की आवश्यकताओं का पालन करेंगे। कानून के अनुसार ${A} स्थानीय पुलिस थाने को सूचित करेंगे।`,
      mr: `${B} ओळख व पत्त्याचा पुरावा आणि आवश्यक छायाचित्रे देतील, आणि पक्षकार स्थानिक पोलीस माहिती / पडताळणीच्या आवश्यकतांचे पालन करतील. कायद्यानुसार ${A} स्थानिक पोलीस ठाण्यास कळवतील.`
    }[l]);
    C({ en: "Termination", hi: "समाप्ति", mr: "समाप्ती" }[l], {
      en: `The ${A} may terminate this Agreement by 15 days' written notice if the ${B} fails to pay ${fw} for two consecutive months or breaches any term and does not cure it within that notice. On termination or expiry the ${B} shall hand over vacant and peaceful possession.`,
      hi: `यदि ${B} लगातार दो माह ${fw} नहीं चुकाते या किसी शर्त का उल्लंघन करते हैं और उस सूचना अवधि में सुधार नहीं करते, तो ${A} 15 दिन की लिखित सूचना देकर यह अनुबंध समाप्त कर सकते हैं। समाप्ति या अवधि पूरी होने पर ${B} खाली और शांतिपूर्ण कब्ज़ा सौंपेंगे।`,
      mr: `${B} यांनी सलग दोन महिने ${fw} न भरल्यास किंवा कोणत्याही अटीचा भंग करून त्या नोटीस कालावधीत सुधारणा न केल्यास ${A} 15 दिवसांची लेखी नोटीस देऊन हा करार संपवू शकतात. समाप्ती किंवा मुदत संपल्यावर ${B} रिकामा व शांततेचा ताबा देतील.`
    }[l]);
    C({ en: "Overstay", hi: "अवधि के बाद ठहराव", mr: "मुदतीनंतर वास्तव्य" }[l], {
      en: `If the ${B} continues in the Premises after expiry or termination without written permission, he/she shall pay compensation at 1.5 times the monthly ${fw} for every month or part of a month of overstay, without creating any right to remain.`,
      hi: `यदि ${B} अवधि समाप्त होने या अनुबंध समाप्त होने के बाद लिखित अनुमति के बिना परिसर में रहते हैं, तो वे ठहराव के हर माह या माह के भाग के लिए मासिक ${fw} का 1.5 गुना मुआवज़ा देंगे, इससे उन्हें रहने का कोई अधिकार नहीं मिलेगा।`,
      mr: `मुदत संपल्यानंतर किंवा करार समाप्त झाल्यानंतर लेखी परवानगीशिवाय ${B} जागेत राहिल्यास, राहिलेल्या प्रत्येक महिन्यासाठी किंवा महिन्याच्या भागासाठी मासिक ${fw} च्या 1.5 पट भरपाई देतील; यामुळे त्यांना राहण्याचा कोणताही हक्क मिळणार नाही.`
    }[l]);
    C({ en: "Stamp Duty and Registration", hi: "स्टाम्प ड्यूटी और पंजीकरण", mr: "मुद्रांक शुल्क व नोंदणी" }[l], {
      en: `Stamp duty, registration fee and drafting charges of this Agreement shall be borne ${splitW}. ${isLL ? "The parties shall get this Agreement registered with the Sub-Registrar as required under the Maharashtra Rent Control Act, 1999 and the Registration Act, 1908." : "The parties shall register this Agreement if the law of the State requires it."}`,
      hi: `इस अनुबंध का स्टाम्प ड्यूटी, पंजीकरण शुल्क और ड्राफ्टिंग खर्च ${splitW} वहन किया जाएगा। ${isLL ? "महाराष्ट्र किराया नियंत्रण अधिनियम, 1999 और पंजीकरण अधिनियम, 1908 की आवश्यकता अनुसार पक्षकार यह अनुबंध उप-पंजीयक के पास पंजीकृत कराएँगे।" : "यदि राज्य का कानून आवश्यक करे, तो पक्षकार यह अनुबंध पंजीकृत कराएँगे।"}`,
      mr: `या कराराचे मुद्रांक शुल्क, नोंदणी शुल्क व मसुदा तयार करण्याचा खर्च ${splitW} सोसावा. ${isLL ? "महाराष्ट्र भाडे नियंत्रण अधिनियम, 1999 व नोंदणी अधिनियम, 1908 नुसार आवश्यकतेप्रमाणे पक्षकार हा करार दुय्यम निबंधकाकडे नोंदवतील." : "राज्याच्या कायद्यानुसार आवश्यक असल्यास पक्षकार हा करार नोंदवतील."}`
    }[l]);
    C({ en: "Indemnity", hi: "क्षतिपूर्ति", mr: "नुकसानभरपाई" }[l], {
      en: `The ${B} shall be responsible for and shall indemnify the ${A} against any loss or damage to the Premises or to any person caused by the ${B}, his/her family members${comm ? ", employees, customers" : ""} or visitors.`,
      hi: `${B} स्वयं, उनके परिवारजनों${comm ? ", कर्मचारियों, ग्राहकों" : ""} या आगंतुकों द्वारा परिसर या किसी व्यक्ति को हुई किसी हानि या क्षति के लिए उत्तरदायी होंगे और ${A} की क्षतिपूर्ति करेंगे।`,
      mr: `${B} स्वतः, त्यांचे कुटुंबीय${comm ? ", कर्मचारी, ग्राहक" : ""} किंवा पाहुणे यांच्यामुळे जागेचे किंवा कोणत्याही व्यक्तीचे झालेल्या नुकसानीस ${B} जबाबदार असतील आणि ${A} यांना नुकसानभरपाई देतील.`
    }[l]);
  }
  C({ en: "Notices", hi: "सूचनाएँ", mr: "नोटीस" }[l], { en: `All notices shall be in writing and sent to the addresses written above (or to any changed address informed in writing).`, hi: `सभी सूचनाएँ लिखित होंगी और ऊपर लिखे पतों पर (या लिखित रूप से बताए गए बदले हुए पते पर) भेजी जाएँगी।`, mr: `सर्व नोटिसा लेखी असतील आणि वर लिहिलेल्या पत्त्यांवर (किंवा लेखी कळवलेल्या बदललेल्या पत्त्यावर) पाठवल्या जातील.` }[l]);
  C({ en: "Governing Law and Jurisdiction", hi: "शासी कानून और क्षेत्राधिकार", mr: "लागू कायदा व अधिकारक्षेत्र" }[l], { en: `This Agreement is governed by the laws of India. Courts at ${city} alone shall have jurisdiction over any dispute arising out of it.`, hi: `यह अनुबंध भारत के कानूनों द्वारा शासित है। इससे उत्पन्न किसी भी विवाद पर केवल ${city} के न्यायालयों का क्षेत्राधिकार होगा।`, mr: `हा करार भारताच्या कायद्यांनुसार चालेल. यातून उद्भवणाऱ्या कोणत्याही वादावर केवळ ${city} येथील न्यायालयांचे अधिकारक्षेत्र असेल.` }[l]);
  C({ en: "Entire Agreement", hi: "संपूर्ण अनुबंध", mr: "संपूर्ण करार" }[l], { en: `This Agreement is the entire understanding between the parties. Any change shall be valid only if made in writing and signed by both parties.`, hi: `यह अनुबंध पक्षकारों के बीच संपूर्ण समझ है। कोई भी परिवर्तन केवल तभी मान्य होगा जब वह लिखित हो और दोनों पक्षकारों द्वारा हस्ताक्षरित हो।`, mr: `हा करार पक्षकारांमधील संपूर्ण समज आहे. कोणताही बदल केवळ लेखी व दोन्ही पक्षकारांच्या सहीनेच वैध असेल.` }[l]);
  P({ en: `IN WITNESS WHEREOF the parties have signed this Agreement on the date first written above.`, hi: `जिसके साक्ष्य में पक्षकारों ने ऊपर लिखी पहली तारीख को इस अनुबंध पर हस्ताक्षर किए।`, mr: `याची साक्ष म्हणून पक्षकारांनी वर नमूद पहिल्या तारखेस या करारावर सह्या केल्या.` }[l]);
  s.push({ t: "sig", a: A, an: d.p1n, b: B, bn: d.p2n });
  s.push({ t: "wit", l1: { en: "Witness 1", hi: "साक्षी 1", mr: "साक्षीदार 1" }[l], l2: { en: "Witness 2", hi: "साक्षी 2", mr: "साक्षीदार 2" }[l], sub: { en: "Name & address", hi: "नाम और पता", mr: "नाव व पत्ता" }[l] });
  const sch = { en: [isSale ? "PROPERTY" : "PREMISES", "SCHEDULE I: DESCRIPTION OF ", "SCHEDULE II: FITTINGS AND FIXTURES"], hi: [isSale ? "संपत्ति" : "परिसर", "अनुसूची I: विवरण: ", "अनुसूची II: फ़िटिंग और सामान"], mr: [isSale ? "मिळकत" : "जागा", "अनुसूची I: वर्णन: ", "अनुसूची II: फिटिंग्ज व साहित्य"] }[l];
  H(sch[1] + sch[0]);
  const flS = d.floor ? ({ en: `, ${d.floor} floor`, hi: `, ${d.floor} मंज़िल`, mr: `, ${d.floor} मजला` })[l] : "", sqS = d.sqft ? ({ en: `, about ${d.sqft} sq. ft.`, hi: `, लगभग ${d.sqft} वर्ग फुट`, mr: `, सुमारे ${d.sqft} चौ. फूट` })[l] : "";
  P(`${prem}${sqS}${flS}.`);
  if (!isSale) { H(sch[2]); P((d.fixt && d.fixt.trim()) || ({ en: "As per inspection at the time of handing over possession (to be listed by the parties).", hi: "कब्ज़ा सौंपते समय निरीक्षण के अनुसार (पक्षकारों द्वारा सूचीबद्ध किया जाएगा)।", mr: "ताबा देतेवेळी केलेल्या तपासणीनुसार (पक्षकारांनी यादी करावी)." })[l]); }
  return { type, lang: l, title, sections: s };
}

export function draftPlain(dr) {
  let n = 0;
  return dr.sections.map(x => x.t === "c" ? `${++n}. ${x.h}: ${x.x}` : x.t === "sig" ? `\n${x.a}: ${blank(x.an, 18)}          ${x.b}: ${blank(x.bn, 18)}` : x.t === "wit" ? `\n${x.l1}: ____________   ${x.l2}: ____________` : x.x).join("\n\n");
}
export function draftHTML(dr, esc) {
  let n = 0;
  return dr.sections.map(x => {
    if (x.t === "title") return `<div class="pt">${esc(x.x)}</div>`;
    if (x.t === "note") return `<div class="pn">${esc(x.x)}</div>`;
    if (x.t === "h") return `<div class="ph2">${esc(x.x)}</div>`;
    if (x.t === "c") return `<p><b>${++n}. ${esc(x.h)}.</b> ${esc(x.x).replace(/\n/g, "<br>")}</p>`;
    if (x.t === "sig") return `<div class="psig"><div><i></i>${esc(x.a)}<br><b>${esc(blank(x.an, 16))}</b></div><div><i></i>${esc(x.b)}<br><b>${esc(blank(x.bn, 16))}</b></div></div>`;
    if (x.t === "wit") return `<div class="psig w"><div><i></i>${esc(x.l1 || "Witness 1")}<br>${esc(x.sub || "Name & address")}</div><div><i></i>${esc(x.l2 || "Witness 2")}<br>${esc(x.sub || "Name & address")}</div></div>`;
    return `<p>${esc(x.x).replace(/\n/g, "<br>")}</p>`;
  }).join("");
}

/* ---------- PDF ---------- */
const PL = { en: { note: "Draft prepared on Ghar Saathi. For review by an advocate before signing.", page: "Page ", wm: "DRAFT", fees: "ESTIMATED CHARGES FOR THIS DOCUMENT", item: "Item", amt: "Amount", o: "Owner / Seller", t: "Tenant / Buyer", st: "as per State", tot: "Estimated total", totu: "Known total (excluding State fees)" }, hi: { note: "Ghar Saathi पर तैयार मसौदा। हस्ताक्षर से पहले अधिवक्ता द्वारा समीक्षा हेतु।", page: "पृष्ठ ", wm: "मसौदा", fees: "इस दस्तावेज़ के अनुमानित शुल्क", item: "विवरण", amt: "राशि", o: "मालिक / विक्रेता", t: "किरायेदार / खरीदार", st: "राज्य के अनुसार", tot: "अनुमानित कुल", totu: "ज्ञात कुल (राज्य शुल्क छोड़कर)" }, mr: { note: "Ghar Saathi वर तयार मसुदा. सहीपूर्वी वकिलांकडून तपासणीसाठी.", page: "पान ", wm: "मसुदा", fees: "या दस्तऐवजाचे अंदाजित शुल्क", item: "तपशील", amt: "रक्कम", o: "मालक / विक्रेता", t: "भाडेकरू / खरेदीदार", st: "राज्यानुसार", tot: "अंदाजित एकूण", totu: "ज्ञात एकूण (राज्य शुल्क वगळून)" } };
const rsP = (v, l) => v == null ? PL[l].st : (l === "en" ? "Rs. " : "रु. ") + Math.round(v).toLocaleString("en-IN");

export async function draftPDF(dr, fees, jsPDF, name = "Draft") {
  const l = dr.lang || "en";
  return l === "en" ? pdfText(dr, fees, jsPDF, name) : pdfCanvas(dr, fees, jsPDF, name, l);
}
async function pdfText(dr, fees, jsPDF, name) {
  const d = new jsPDF({ unit: "pt", format: "a4" }), W = 595, H = 842, M = 58, TW = W - M * 2, T = PL.en;
  let y = 0, page = 0, n = 0;
  const chrome = () => {
    page++;
    d.setTextColor(238, 241, 250); d.setFont("helvetica", "bold"); d.setFontSize(110); d.text(T.wm, W / 2, H / 2 + 40, { align: "center", angle: 35 });
    d.setFontSize(8); d.setFont("helvetica", "normal"); d.setTextColor(150, 158, 178);
    d.text(T.note, M, 30); d.text(T.page + page, W - M, H - 26, { align: "right" });
    y = 64;
  };
  const need = h => { if (y + h > H - 56) { d.addPage(); chrome(); } };
  const para = (txt, o = {}) => {
    const { size = 10.5, bold = false, gap = 8, align = "left", color = [28, 34, 52], x = M, w = TW } = o;
    d.setFont("times", bold ? "bold" : "normal"); d.setFontSize(size); d.setTextColor(...color);
    String(txt).split("\n").forEach(part => {
      const lines = d.splitTextToSize(part, w);
      lines.forEach(ln => { need(size * 1.45); if (align === "center") d.text(ln, W / 2, y, { align: "center" }); else d.text(ln, x, y); y += size * 1.45; });
    });
    y += gap;
  };
  chrome();
  dr.sections.forEach(x => {
    if (x.t === "title") { para(x.x, { size: 16, bold: true, align: "center", gap: 6 }); d.setDrawColor(79, 116, 245); d.setLineWidth(1.2); d.line(W / 2 - 40, y - 2, W / 2 + 40, y - 2); y += 12; }
    else if (x.t === "note") para(x.x, { size: 8.5, color: [120, 128, 150], align: "center", gap: 12 });
    else if (x.t === "h") para(x.x, { bold: true, size: 10.5, gap: 4 });
    else if (x.t === "c") { n++; need(40); para(n + ". " + x.h + ". " + x.x, { gap: 7 }); }
    else if (x.t === "sig") {
      need(110); y += 24; d.setDrawColor(110, 118, 140); d.setLineWidth(.6); d.line(M, y, M + 190, y); d.line(W - M - 190, y, W - M, y); y += 14;
      d.setFont("times", "normal"); d.setFontSize(10); d.setTextColor(28, 34, 52); d.text(x.a, M, y); d.text(x.b, W - M - 190, y); y += 14;
      d.setFont("times", "bold"); d.text(blank(x.an, 16), M, y); d.text(blank(x.bn, 16), W - M - 190, y); y += 30;
    } else if (x.t === "wit") {
      need(80); d.setDrawColor(110, 118, 140); d.line(M, y + 18, M + 190, y + 18); d.line(W - M - 190, y + 18, W - M, y + 18); y += 32; d.setFont("times", "normal"); d.setFontSize(10); d.text(`${x.l1} (${x.sub})`, M, y); d.text(`${x.l2} (${x.sub})`, W - M - 190, y); y += 30;
    } else para(x.x);
  });
  if (fees) {
    d.addPage(); chrome();
    para(T.fees, { size: 13, bold: true, gap: 10 });
    d.setFont("helvetica", "bold"); d.setFontSize(9); d.setTextColor(90, 100, 128); d.text(T.item, M, y); d.text(T.amt, M + 270, y); d.text(T.o, M + 345, y); d.text(T.t, M + 430, y); y += 8; d.setDrawColor(200, 206, 222); d.line(M, y, W - M, y); y += 14;
    fees.items.forEach(i => {
      d.setFont("helvetica", "normal"); d.setFontSize(9.5); d.setTextColor(28, 34, 52);
      const ln = d.splitTextToSize(tr(i.n, "en"), 255); need(ln.length * 13 + 22);
      d.text(ln, M, y); d.text(rsP(i.amt, "en"), M + 270, y); d.text(i.p1 == null ? "-" : rsP(i.p1, "en"), M + 345, y); d.text(i.p2 == null ? "-" : rsP(i.p2, "en"), M + 430, y);
      y += ln.length * 13 + 2; d.setFontSize(8); d.setTextColor(130, 138, 160); const nl = d.splitTextToSize(tr(i.note || "", "en"), TW - 10); d.text(nl, M, y); y += nl.length * 10 + 8;
    });
    d.setDrawColor(200, 206, 222); d.line(M, y, W - M, y); y += 16; d.setFont("helvetica", "bold"); d.setFontSize(10.5); d.setTextColor(28, 34, 52);
    d.text(fees.unknown ? T.totu : T.tot, M, y); d.text(rsP(fees.total, "en"), M + 270, y); d.text(rsP(fees.p1, "en"), M + 345, y); d.text(rsP(fees.p2, "en"), M + 430, y); y += 26;
    fees.info.forEach(t => para("• " + tr(t, "en"), { size: 9, color: [90, 100, 128], gap: 4 }));
  }
  return new File([d.output("blob")], `${name}.pdf`, { type: "application/pdf" });
}

/* Hindi / Marathi: jsPDF cannot shape Devanagari, so each page is drawn by the browser (which shapes it correctly) and placed in the PDF as an image. */
async function pdfCanvas(dr, fees, jsPDF, name, l) {
  const F = '"Noto Devanagari","Noto Sans Devanagari","Mangal",system-ui,sans-serif', T = PL[l];
  try { await Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 20px "Noto Devanagari"`, "अआक"))); } catch { }
  const S = 2, W = 595 * S, H = 842 * S, M = 58 * S, TW = W - M * 2, d = new jsPDF({ unit: "pt", format: "a4" });
  let cv, g, y, page = 0, n = 0;
  const flush = () => { if (cv) d.addImage(cv.toDataURL("image/jpeg", .9), "JPEG", 0, 0, 595, 842); };
  const fresh = () => {
    if (cv) { flush(); d.addPage(); }
    cv = document.createElement("canvas"); cv.width = W; cv.height = H; g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); page++;
    g.save(); g.translate(W / 2, H / 2); g.rotate(-.61); g.fillStyle = "rgba(226,231,246,.55)"; g.font = `700 ${150 * S}px ${F}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(T.wm, 0, 0); g.restore();
    g.textBaseline = "alphabetic"; g.fillStyle = "#96a0b8"; g.font = `400 ${8.5 * S}px ${F}`; g.textAlign = "left"; g.fillText(T.note, M, 30 * S); g.textAlign = "right"; g.fillText(T.page + page, W - M, H - 24 * S); y = 66 * S;
  };
  const need = h => { if (y + h > H - 56 * S) fresh(); };
  const wrap = (txt, font, w) => { g.font = font; const out = []; String(txt).split("\n").forEach(part => { let cur = ""; part.split(" ").forEach(wd => { const t = cur ? cur + " " + wd : wd; if (g.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }); out.push(cur); }); return out; };
  const para = (txt, o = {}) => {
    const { size = 10.5, bold = false, gap = 8, align = "left", color = "#1c2234", w = TW } = o, font = `${bold ? 700 : 400} ${size * S}px ${F}`, lh = size * S * 1.75;
    wrap(txt, font, w).forEach(ln => { need(lh); g.font = font; g.fillStyle = color; g.textAlign = align === "center" ? "center" : "left"; g.fillText(ln, align === "center" ? W / 2 : M, y); y += lh; });
    y += gap * S;
  };
  fresh();
  dr.sections.forEach(x => {
    if (x.t === "title") { para(x.x, { size: 16, bold: true, align: "center", gap: 6 }); g.strokeStyle = "#4f74f5"; g.lineWidth = 2.4 * S; g.beginPath(); g.moveTo(W / 2 - 40 * S, y - 4 * S); g.lineTo(W / 2 + 40 * S, y - 4 * S); g.stroke(); y += 12 * S; }
    else if (x.t === "note") para(x.x, { size: 8.5, color: "#788096", align: "center", gap: 12 });
    else if (x.t === "h") para(x.x, { bold: true, size: 10.5, gap: 4 });
    else if (x.t === "c") { n++; need(60 * S); para(n + ". " + x.h + ". " + x.x, { gap: 7 }); }
    else if (x.t === "sig") {
      need(120 * S); y += 26 * S; g.strokeStyle = "#6e768c"; g.lineWidth = 1.2 * S; g.beginPath(); g.moveTo(M, y); g.lineTo(M + 190 * S, y); g.moveTo(W - M - 190 * S, y); g.lineTo(W - M, y); g.stroke(); y += 18 * S;
      g.fillStyle = "#1c2234"; g.textAlign = "left"; g.font = `400 ${10 * S}px ${F}`; g.fillText(x.a, M, y); g.fillText(x.b, W - M - 190 * S, y); y += 18 * S; g.font = `700 ${10 * S}px ${F}`; g.fillText(blank(x.an, 16), M, y); g.fillText(blank(x.bn, 16), W - M - 190 * S, y); y += 30 * S;
    } else if (x.t === "wit") {
      need(90 * S); g.strokeStyle = "#6e768c"; g.lineWidth = 1.2 * S; g.beginPath(); g.moveTo(M, y + 18 * S); g.lineTo(M + 190 * S, y + 18 * S); g.moveTo(W - M - 190 * S, y + 18 * S); g.lineTo(W - M, y + 18 * S); g.stroke(); y += 36 * S;
      g.fillStyle = "#1c2234"; g.textAlign = "left"; g.font = `400 ${10 * S}px ${F}`; g.fillText(`${x.l1} (${x.sub})`, M, y); g.fillText(`${x.l2} (${x.sub})`, W - M - 190 * S, y); y += 30 * S;
    } else para(x.x);
  });
  if (fees) {
    fresh(); para(T.fees, { size: 13, bold: true, gap: 10 });
    const cols = [M, M + 270 * S, M + 345 * S, M + 430 * S];
    g.font = `700 ${9 * S}px ${F}`; g.fillStyle = "#5a6480"; g.textAlign = "left"; [T.item, T.amt, T.o, T.t].forEach((t, i) => g.fillText(t, cols[i], y)); y += 10 * S; g.strokeStyle = "#c8cede"; g.lineWidth = S; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke(); y += 16 * S;
    fees.items.forEach(i => {
      const ln = wrap(tr(i.n, l), `400 ${9.5 * S}px ${F}`, 255 * S), nl = wrap(tr(i.note || "", l), `400 ${8 * S}px ${F}`, TW - 10 * S); need((ln.length * 15 + nl.length * 12 + 14) * S);
      g.fillStyle = "#1c2234"; g.font = `400 ${9.5 * S}px ${F}`; ln.forEach((t, k) => g.fillText(t, M, y + k * 15 * S)); g.fillText(rsP(i.amt, l), cols[1], y); g.fillText(i.p1 == null ? "-" : rsP(i.p1, l), cols[2], y); g.fillText(i.p2 == null ? "-" : rsP(i.p2, l), cols[3], y);
      y += ln.length * 15 * S; g.fillStyle = "#828aa0"; g.font = `400 ${8 * S}px ${F}`; nl.forEach((t, k) => g.fillText(t, M, y + k * 12 * S)); y += nl.length * 12 * S + 10 * S;
    });
    g.strokeStyle = "#c8cede"; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke(); y += 20 * S; g.fillStyle = "#1c2234"; g.font = `700 ${10.5 * S}px ${F}`;
    g.fillText(fees.unknown ? T.totu : T.tot, M, y); g.fillText(rsP(fees.total, l), cols[1], y); g.fillText(rsP(fees.p1, l), cols[2], y); g.fillText(rsP(fees.p2, l), cols[3], y); y += 28 * S;
    fees.info.forEach(t => para("• " + tr(t, l), { size: 9, color: "#5a6480", gap: 4 }));
  }
  flush();
  return new File([d.output("blob")], `${name}.pdf`, { type: "application/pdf" });
}
