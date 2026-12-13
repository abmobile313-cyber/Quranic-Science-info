/* Ghar Saathi: legal documents.
   Wizard fields, government fee estimate (who pays what). The draft text itself is in legal-docs.js (English, Hindi, Marathi).
   Drafts are generated from the details given; an advocate reviews them before signing.
   Fee maths: Maharashtra Leave and License (Article 36A, same rate for homes and shops) is calculated; other states are shown as "lawyer confirms". */
import { isComm, COMMERCIAL } from "./legal-docs.js";
export { buildDraft, draftHTML, draftPlain, draftPDF, inWords, fmtD, DLANGS, isComm, COMMERCIAL, money } from "./legal-docs.js";

const rs = n => "₹" + Math.round(+n || 0).toLocaleString("en-IN");
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const soon = (days = 7) => ymd(new Date(Date.now() + days * 864e5));
const blank = (v, n = 14) => (v && String(v).trim()) ? String(v).trim() : "_".repeat(n);

const PTYPES = [["1RK", "1 RK"], ["1BHK", "1 BHK"], ["2BHK", "2 BHK"], ["3BHK", "3 BHK"], ["Shop", "Shop (dukaan)"], ["Office", "Office"], ["Showroom", "Showroom"], ["Godown", "Godown / warehouse"]];
const SPLIT = [["half", "Aadha-aadha (50-50)"], ["p2", "Tenant / Licensee"], ["p1", "Owner / Licensor"]];
const SPLIT_SALE = [["p2", "Buyer"], ["half", "Aadha-aadha (50-50)"], ["p1", "Seller"]];

/* ---------- document kinds ---------- */
export const LEGAL = {
  ll: {
    name: "Leave & License", tag: "Maharashtra", ic: "key", priceKey: "legal_ll",
    desc: "Maharashtra mein ghar, dukaan ya office kiraye par dene ka standard agreement. Registration zaroori.",
    p1: "Licensor (Owner)", p2: "Licensee (Tenant)", months: [1, 60], defMonths: 11,
    steps: [
      { t: "Owner aur Tenant", f: [
        { k: "p1n", l: "Owner ka poora naam", req: 1, ph: "Jaise: Rakesh Sharma" }, { k: "p1a", l: "Umar (saal)", t: "number", half: 1, ph: "45" }, { k: "p1ph", l: "Owner mobile (optional)", half: 1, t: "tel" },
        { k: "p1ad", l: "Owner ka address", req: 1, t: "area" },
        { k: "p2n", l: "Tenant ka poora naam", req: 1 }, { k: "p2a", l: "Umar (saal)", t: "number", half: 1 }, { k: "p2ph", l: "Tenant mobile (optional)", half: 1, t: "tel" },
        { k: "p2ad", l: "Tenant ka permanent address", req: 1, t: "area" }] },
      { t: "Property ki detail", f: [
        { k: "addr", l: "Flat / ghar ka pata", req: 1, ph: "Flat 402, B Wing", t: "area" },
        { k: "society", l: "Building / society", half: 1 }, { k: "loc", l: "Area / locality", req: 1, half: 1 },
        { k: "city", l: "Shehar", req: 1, half: 1 }, { k: "pin", l: "Pincode", half: 1, t: "number" },
        { k: "sqft", l: "Area (sq ft)", half: 1, t: "number" }, { k: "ptype", l: "Property ka type", half: 1, t: "select", o: PTYPES },
        { k: "furn", l: "Furnishing", half: 1, t: "select", o: [["Unfurnished", "Unfurnished"], ["Semi-furnished", "Semi-furnished"], ["Furnished", "Furnished"]] },
        { k: "park", l: "Parking", half: 1, t: "select", o: [["No parking", "Nahi"], ["1 two-wheeler", "1 bike"], ["1 four-wheeler", "1 car"], ["Two-wheeler and four-wheeler", "Bike + car"]] },
        { k: "muni", l: "Municipal Corporation area?", t: "select", o: [["yes", "Haan (Mumbai, Pune, Nashik, Thane…)"], ["no", "Nahi (nagar parishad / gaon)"]] },
        { k: "biz", l: "Kaunsa business hoga", c: 1, req: 1, ph: "Jaise: mobile shop, medical store, office" }, { k: "trade", l: "Business / dukaan ka naam (optional)", c: 1 },
        { k: "fixt", l: "Fittings / saman (optional)", t: "area", ph: "Ceiling fans 3, tube lights 5, geyser 1, modular kitchen…" }] },
      { t: "Rent aur shartein", f: [
        { k: "start", l: "Shuru hone ki tareekh", req: 1, t: "date", half: 1 }, { k: "months", l: "Kitne mahine (max 60)", req: 1, t: "number", half: 1 },
        { k: "rent", l: "Mahine ka license fee / rent (₹)", req: 1, t: "number", half: 1 }, { k: "due", l: "Har mahine kis tareekh tak", t: "number", half: 1, ph: "5" },
        { k: "dep", l: "Security deposit (₹)", req: 1, t: "number", half: 1 }, { k: "nonref", l: "Non-refundable raqam (₹)", t: "number", half: 1, ph: "0" },
        { k: "inc", l: "Saalana badhotri (%)", t: "number", half: 1, ph: "5" }, { k: "lock", l: "Lock-in (mahine)", t: "number", half: 1, ph: "6" },
        { k: "notice", l: "Notice period (mahine)", t: "number", half: 1, ph: "1" }, { k: "mode", l: "Payment kaise", t: "select", half: 1, o: [["UPI / bank transfer", "UPI / Bank"], ["Cheque", "Cheque"], ["Cash", "Cash"]] },
        { k: "fitout", l: "Fit-out ke rent-free din", c: 1, t: "number", half: 1, ph: "15" }, { k: "gst", l: "Rent par GST", c: 1, t: "select", half: 1, o: [["extra", "Alag se (owner GST registered)"], ["none", "Nahi lagta"]] },
        { k: "maint", l: "Society maintenance kaun dega", t: "select", o: [["Licensee", "Tenant"], ["Licensor", "Owner"]] },
        { k: "split", l: "Stamp duty, registration aur lawyer fee kaun dega", t: "select", o: SPLIT }] }
    ]
  },
  rent: {
    name: "Rent Agreement", tag: "11 mahine", ic: "file", priceKey: "legal_rent",
    desc: "Baaki states mein ghar, dukaan ya office ka 11 mahine ka rent agreement. Stamp duty state ke hisab se.",
    p1: "Landlord (Owner)", p2: "Tenant", months: [1, 11], defMonths: 11
  },
  sale: {
    name: "Agreement for Sale", tag: "Flat / dukaan / plot", ic: "stamp", priceKey: "legal_sale",
    desc: "Flat, dukaan, office ya plot kharidne bechne ka agreement. Token, payment aur possession ki shartein.",
    p1: "Seller", p2: "Purchaser", steps: [
      { t: "Seller aur Buyer", f: [
        { k: "p1n", l: "Seller ka poora naam", req: 1 }, { k: "p1a", l: "Umar (saal)", t: "number", half: 1 }, { k: "p1ph", l: "Mobile (optional)", half: 1, t: "tel" }, { k: "p1ad", l: "Seller ka address", req: 1, t: "area" },
        { k: "p2n", l: "Buyer ka poora naam", req: 1 }, { k: "p2a", l: "Umar (saal)", t: "number", half: 1 }, { k: "p2ph", l: "Mobile (optional)", half: 1, t: "tel" }, { k: "p2ad", l: "Buyer ka address", req: 1, t: "area" }] },
      { t: "Property ki detail", f: [
        { k: "addr", l: "Property ka pata", req: 1, t: "area", ph: "Flat 703, C Wing" },
        { k: "society", l: "Project / society", half: 1 }, { k: "loc", l: "Area / locality", req: 1, half: 1 },
        { k: "city", l: "Shehar", req: 1, half: 1 }, { k: "pin", l: "Pincode", half: 1, t: "number" },
        { k: "sqft", l: "Carpet area (sq ft)", req: 1, half: 1, t: "number" }, { k: "floor", l: "Floor", half: 1, ph: "7th of 12" },
        { k: "ptype", l: "Property ka type", half: 1, t: "select", o: [["Flat", "Flat"], ["Shop", "Shop (dukaan)"], ["Office", "Office"], ["Showroom", "Showroom"], ["Godown", "Godown / warehouse"], ["Plot", "Plot"]] }, { k: "rera", l: "RERA number (agar ho)", half: 1 }, { k: "park", l: "Parking", half: 1, t: "select", o: [["No parking", "Nahi"], ["1 covered car parking", "1 car"], ["1 two-wheeler parking", "1 bike"]] }] },
      { t: "Price aur payment", f: [
        { k: "price", l: "Agreed price (₹)", req: 1, t: "number", half: 1 }, { k: "token", l: "Token / earnest (₹)", req: 1, t: "number", half: 1 },
        { k: "balDate", l: "Baaki raqam ki tareekh", req: 1, t: "date", half: 1 }, { k: "poss", l: "Possession ki tareekh", req: 1, t: "date", half: 1 },
        { k: "loan", l: "Home loan se kharid rahe hain?", t: "select", half: 1, o: [["no", "Nahi"], ["yes", "Haan"]] }, { k: "bank", l: "Bank (agar loan)", half: 1 },
        { k: "rate", l: "Stamp duty (%)", t: "number", half: 1, ph: "6" }, { k: "rr", l: "Ready Reckoner value (₹, optional)", t: "number", half: 1 },
        { k: "split", l: "Stamp, registration aur lawyer fee kaun dega", t: "select", o: SPLIT_SALE }] }
    ]
  }
};
LEGAL.rent.steps = LEGAL.ll.steps.map(s => ({ ...s, f: s.f.map(x => ({ ...x })) }));
LEGAL.rent.steps[0].t = "Landlord aur Tenant";
LEGAL.rent.steps[1].f = LEGAL.rent.steps[1].f.filter(x => x.k !== "muni").concat([{ k: "state", l: "State", req: 1, half: 1, ph: "Karnataka" }]);
LEGAL.rent.steps[2].f.find(x => x.k === "months").l = "Kitne mahine (max 11)";

export function defaultsFor(type, pre = {}) {
  const d = { start: soon(7), months: type === "sale" ? "" : 11, due: 5, inc: 5, lock: 6, notice: 1, nonref: 0, mode: "UPI / bank transfer", maint: "Licensee", split: type === "sale" ? "p2" : "half", muni: "yes", ptype: type === "sale" ? "Flat" : "2BHK", fitout: 15, gst: "extra", biz: "", trade: "", furn: "Unfurnished", park: "No parking", city: "Nashik", rate: 6, loan: "no", token: "", ...pre };
  if (type === "rent") d.maint = "Licensee";
  return d;
}
export const fieldsFor = (type, stepIdx, d) => LEGAL[type].steps[stepIdx].f.filter(f => !(f.c && !isComm(d)));
export function validate(type, stepIdx, d) {
  const L = LEGAL[type];
  for (const f of fieldsFor(type, stepIdx, d)) {
    const v = String(d[f.k] ?? "").trim();
    if (f.req && !v) return `${f.l} zaroori hai.`;
    if (f.k === "months" && L.months) { const m = +v; if (!(m >= L.months[0] && m <= L.months[1])) return type === "ll" ? "Leave & License 1 se 60 mahine tak ho sakta hai." : "Rent agreement 11 mahine tak rakhein."; }
    if ((f.k === "rent" || f.k === "price" || f.k === "token") && f.req && !(+v > 0)) return `${f.l} sahi likhein.`;
    if (f.k === "dep" && f.req && !(+v >= 0)) return "Deposit sahi likhein.";
  }
  if (type === "sale" && stepIdx === 2 && +d.token > +d.price) return "Token price se zyada nahi ho sakta.";
  return "";
}

/* ---------- fee estimate ---------- */
const share = (amt, who) => who === "p1" ? [amt, 0] : who === "p2" ? [0, amt] : [Math.round(amt / 2), amt - Math.round(amt / 2)];
export function calcFees(type, d, comm) {
  const num = k => Math.max(0, +d[k] || 0), items = [], info = [];
  const lawyer = (comm.prices || {})["legal_" + type] || 0, who = d.split || "half";
  let unknown = false;
  const commNotes = () => {
    if (!isComm(d)) return;
    if (d.gst === "extra" && num("rent") > 0) info.push(`Rent par 18% GST lagta hai: har mahine ${rs(Math.round(num("rent") * .18))}. Yeh owner ko rent ke upar alag se dena hoga.`);
    info.push("Business tenant ko saalana rent ek limit se zyada hone par TDS katna pad sakta hai. CA ya lawyer confirm karega.");
  };
  if (type === "ll") {
    const m = Math.min(60, Math.max(1, num("months") || 11)), rent = num("rent"), inc = num("inc") / 100, dep = num("dep");
    let total = 0; for (let i = 0; i < m; i++) total += rent * Math.pow(1 + inc, Math.floor(i / 12));
    total = Math.round(total);
    const base = total + num("nonref"), interest = Math.round(dep * 0.10 * m / 12), duty = Math.ceil((base + interest) * 0.0025);
    items.push({ n: "Stamp duty (0.25%)", amt: duty, who, govt: 1, note: num("nonref") ? `Total license fee ${rs(total)} + non-refundable ${rs(num("nonref"))} aur deposit ke 10% saalana notional byaaj ${rs(interest)} par` : `Total license fee ${rs(total)} aur deposit ke 10% saalana notional byaaj ${rs(interest)} par` });
    items.push({ n: "Registration fee", amt: d.muni === "no" ? 500 : 1000, who, govt: 1, note: d.muni === "no" ? "Nagar parishad / gaon" : "Municipal Corporation area" });
    items.push({ n: "Document handling charge", amt: 300, who, govt: 1, note: "IGR e-registration portal par" });
    info.push("Registration Maharashtra mein zaroori hai (Maharashtra Rent Control Act, 1999 ka Section 55).");
    if (isComm(d)) info.push("Dukaan ya office par bhi stamp duty aur registration ghar jaisi hi lagti hai."); else info.push("Owner ko local police station ko license ki soochna deni hoti hai.");
    commNotes();
    info.push("Amounts andaazan hain. Final raqam IGR portal ka calculator dikhata hai, lawyer confirm karega.");
  } else if (type === "rent") {
    unknown = true;
    items.push({ n: "Stamp duty / stamp paper", amt: null, who, govt: 1, note: `${blank(d.state, 5).replace(/_+/, "State")} ke rule ke hisab se. Lawyer exact raqam batayega.` });
    items.push({ n: "Registration (agar zaroori)", amt: null, who, govt: 1, note: "11 mahine ya kam ke liye aam taur par zaroori nahi, state ke hisab se alag." });
    info.push("Stamp duty aur registration ke rates har state mein alag hote hain. Lawyer aapke state ke hisab se exact raqam confirm karega.");
    commNotes();
  } else {
    const price = num("price"), base = Math.max(price, num("rr")), rate = num("rate") || 6;
    items.push({ n: `Stamp duty (${rate}%)`, amt: Math.round(base * rate / 100), who, govt: 1, note: num("rr") > price ? `${rs(base)} par (Ready Reckoner value ka zyada hona). Shehar ke hisab se 5% + cess` : `${rs(base)} par. Shehar ke hisab se 5% + cess` });
    items.push({ n: "Registration fee (1%)", amt: Math.min(30000, Math.round(base * .01)), who, govt: 1, note: "1%, maximum ₹30,000" });
    if (price >= 5e6) info.push(`Buyer ko ${rs(Math.round(price * .01))} (1%) TDS kaat kar jama karna hota hai kyunki price ₹50 lakh ya usse zyada hai (Section 194-IA).`);
    if (d.ptype === "Shop" || d.ptype === "Office") info.push("Under-construction dukaan ya office par GST lag sakta hai. Builder se confirm karein.");
    info.push("Stamp duty ka rate shehar aur property ke hisab se badalta hai. Lawyer final rate aur Ready Reckoner value check karega.");
  }
  items.push({ n: "Lawyer fee (draft + review + registration madad)", amt: lawyer, who, lawyerFee: 1, note: "Hamari service fee isi mein shamil hai, upar se kuch nahi" });
  let p1 = 0, p2 = 0, govt = 0;
  items.forEach(i => { if (i.amt == null) return; const [a, b] = share(i.amt, i.who); p1 += a; p2 += b; if (i.govt) govt += i.amt; });
  items.forEach(i => { i.p1 = i.amt == null ? null : share(i.amt, i.who)[0]; i.p2 = i.amt == null ? null : share(i.amt, i.who)[1]; });
  return { items, p1, p2, govt, lawyer, total: p1 + p2, unknown, info };
}

