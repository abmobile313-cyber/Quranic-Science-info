/* Ghar Saathi: legal documents.
   Wizard fields, draft text, government fee estimate (who pays what) and PDF.
   Drafts are generated from the details given; an advocate reviews them before signing.
   Fee maths: Maharashtra Leave and License (Article 36A) is calculated; other states are shown as "lawyer confirms". */

const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const two = n => n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
const three = n => (n >= 100 ? ONES[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " : "") : "") + (n % 100 ? two(n % 100) : "");
export function inWords(n) {
  n = Math.round(+n || 0); if (n === 0) return "Zero";
  const cr = Math.floor(n / 1e7), lk = Math.floor(n % 1e7 / 1e5), th = Math.floor(n % 1e5 / 1e3), rest = n % 1e3, out = [];
  if (cr) out.push(cr < 100 ? two(cr) : three(cr), "Crore"); if (lk) out.push(two(lk), "Lakh"); if (th) out.push(two(th), "Thousand"); if (rest) out.push(three(rest));
  return out.filter(Boolean).join(" ");
}
const R = n => "Rs. " + Math.round(+n || 0).toLocaleString("en-IN") + "/- (Rupees " + inWords(n) + " only)";
const rs = n => "₹" + Math.round(+n || 0).toLocaleString("en-IN");
const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : (n % 10 < 4 ? n % 10 : 0)]);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const fmtD = s => { const d = new Date(s + "T00:00:00"); return isNaN(d) ? "____" : ord(d.getDate()) + " " + MON[d.getMonth()] + " " + d.getFullYear(); };
const addM = (s, m) => { const d = new Date(s + "T00:00:00"); if (isNaN(d)) return ""; d.setMonth(d.getMonth() + m); d.setDate(d.getDate() - 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const ymd = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const soon = (days = 7) => { const d = new Date(Date.now() + days * 864e5); return ymd(d); };
const blank = (v, n = 14) => (v && String(v).trim()) ? String(v).trim() : "_".repeat(n);

const SPLIT = [["half", "Aadha-aadha (50-50)"], ["p2", "Tenant / Licensee"], ["p1", "Owner / Licensor"]];
const SPLIT_SALE = [["p2", "Buyer"], ["half", "Aadha-aadha (50-50)"], ["p1", "Seller"]];

/* ---------- document kinds ---------- */
export const LEGAL = {
  ll: {
    name: "Leave & License", tag: "Maharashtra", ic: "key", priceKey: "legal_ll",
    desc: "Maharashtra mein ghar kiraye par dene ka standard agreement. Registration zaroori.",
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
        { k: "sqft", l: "Area (sq ft)", half: 1, t: "number" }, { k: "ptype", l: "Type", half: 1, t: "select", o: [["1RK", "1 RK"], ["1BHK", "1 BHK"], ["2BHK", "2 BHK"], ["3BHK", "3 BHK"], ["Shop", "Shop"]] },
        { k: "furn", l: "Furnishing", half: 1, t: "select", o: [["Unfurnished", "Unfurnished"], ["Semi-furnished", "Semi-furnished"], ["Furnished", "Furnished"]] },
        { k: "park", l: "Parking", half: 1, t: "select", o: [["No parking", "Nahi"], ["1 two-wheeler", "1 bike"], ["1 four-wheeler", "1 car"], ["Two-wheeler and four-wheeler", "Bike + car"]] },
        { k: "muni", l: "Municipal Corporation area?", t: "select", o: [["yes", "Haan (Mumbai, Pune, Nashik, Thane…)"], ["no", "Nahi (nagar parishad / gaon)"]] },
        { k: "fixt", l: "Fittings / saman (optional)", t: "area", ph: "Ceiling fans 3, tube lights 5, geyser 1, modular kitchen…" }] },
      { t: "Rent aur shartein", f: [
        { k: "start", l: "Shuru hone ki tareekh", req: 1, t: "date", half: 1 }, { k: "months", l: "Kitne mahine (max 60)", req: 1, t: "number", half: 1 },
        { k: "rent", l: "Mahine ka license fee / rent (₹)", req: 1, t: "number", half: 1 }, { k: "due", l: "Har mahine kis tareekh tak", t: "number", half: 1, ph: "5" },
        { k: "dep", l: "Security deposit (₹)", req: 1, t: "number", half: 1 }, { k: "nonref", l: "Non-refundable raqam (₹)", t: "number", half: 1, ph: "0" },
        { k: "inc", l: "Saalana badhotri (%)", t: "number", half: 1, ph: "5" }, { k: "lock", l: "Lock-in (mahine)", t: "number", half: 1, ph: "6" },
        { k: "notice", l: "Notice period (mahine)", t: "number", half: 1, ph: "1" }, { k: "mode", l: "Payment kaise", t: "select", half: 1, o: [["UPI / bank transfer", "UPI / Bank"], ["Cheque", "Cheque"], ["Cash", "Cash"]] },
        { k: "maint", l: "Society maintenance kaun dega", t: "select", o: [["Licensee", "Tenant"], ["Licensor", "Owner"]] },
        { k: "split", l: "Stamp duty, registration aur lawyer fee kaun dega", t: "select", o: SPLIT }] }
    ]
  },
  rent: {
    name: "Rent Agreement", tag: "11 mahine", ic: "file", priceKey: "legal_rent",
    desc: "Baaki states ke liye 11 mahine ka rent agreement. Stamp duty state ke hisab se.",
    p1: "Landlord (Owner)", p2: "Tenant", months: [1, 11], defMonths: 11
  },
  sale: {
    name: "Agreement for Sale", tag: "Flat / plot", ic: "stamp", priceKey: "legal_sale",
    desc: "Ghar ya flat kharidne bechne ka agreement. Token, payment aur possession ki shartein.",
    p1: "Seller", p2: "Purchaser", steps: [
      { t: "Seller aur Buyer", f: [
        { k: "p1n", l: "Seller ka poora naam", req: 1 }, { k: "p1a", l: "Umar (saal)", t: "number", half: 1 }, { k: "p1ph", l: "Mobile (optional)", half: 1, t: "tel" }, { k: "p1ad", l: "Seller ka address", req: 1, t: "area" },
        { k: "p2n", l: "Buyer ka poora naam", req: 1 }, { k: "p2a", l: "Umar (saal)", t: "number", half: 1 }, { k: "p2ph", l: "Mobile (optional)", half: 1, t: "tel" }, { k: "p2ad", l: "Buyer ka address", req: 1, t: "area" }] },
      { t: "Property ki detail", f: [
        { k: "addr", l: "Flat / plot ka pata", req: 1, t: "area", ph: "Flat 703, C Wing" },
        { k: "society", l: "Project / society", half: 1 }, { k: "loc", l: "Area / locality", req: 1, half: 1 },
        { k: "city", l: "Shehar", req: 1, half: 1 }, { k: "pin", l: "Pincode", half: 1, t: "number" },
        { k: "sqft", l: "Carpet area (sq ft)", req: 1, half: 1, t: "number" }, { k: "floor", l: "Floor", half: 1, ph: "7th of 12" },
        { k: "rera", l: "RERA number (agar ho)", half: 1 }, { k: "park", l: "Parking", half: 1, t: "select", o: [["No parking", "Nahi"], ["1 covered car parking", "1 car"], ["1 two-wheeler parking", "1 bike"]] }] },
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
  const d = { start: soon(7), months: type === "sale" ? "" : 11, due: 5, inc: 5, lock: 6, notice: 1, nonref: 0, mode: "UPI / bank transfer", maint: "Licensee", split: type === "sale" ? "p2" : "half", muni: "yes", ptype: "2BHK", furn: "Unfurnished", park: "No parking", city: "Nashik", rate: 6, loan: "no", token: "", ...pre };
  if (type === "rent") d.maint = "Licensee";
  return d;
}
export function validate(type, stepIdx, d) {
  const L = LEGAL[type], st = L.steps[stepIdx];
  for (const f of st.f) {
    const v = String(d[f.k] ?? "").trim();
    if (f.req && !v) return f.l + " zaroori hai.";
    if (f.k === "months" && L.months) { const m = +v; if (!(m >= L.months[0] && m <= L.months[1])) return type === "ll" ? "Leave & License 1 se 60 mahine tak ho sakta hai." : "Rent agreement 11 mahine tak rakhein."; }
    if ((f.k === "rent" || f.k === "price" || f.k === "token") && f.req && !(+v > 0)) return f.l + " sahi likhein.";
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
  if (type === "ll") {
    const m = Math.min(60, Math.max(1, num("months") || 11)), rent = num("rent"), inc = num("inc") / 100, dep = num("dep");
    let total = 0; for (let i = 0; i < m; i++) total += rent * Math.pow(1 + inc, Math.floor(i / 12));
    total = Math.round(total);
    const base = total + num("nonref"), interest = Math.round(dep * 0.10 * m / 12), duty = Math.ceil((base + interest) * 0.0025);
    items.push({ n: "Stamp duty (0.25%)", amt: duty, who, govt: 1, note: `Total license fee ${rs(total)}${num("nonref") ? " + non-refundable " + rs(num("nonref")) : ""} aur deposit ke 10% saalana notional byaaj ${rs(interest)} par` });
    items.push({ n: "Registration fee", amt: d.muni === "no" ? 500 : 1000, who, govt: 1, note: d.muni === "no" ? "Nagar parishad / gaon" : "Municipal Corporation area" });
    items.push({ n: "Document handling charge", amt: 300, who, govt: 1, note: "IGR e-registration portal par" });
    info.push("Registration Maharashtra mein zaroori hai (Maharashtra Rent Control Act, 1999 ka Section 55).", "Owner ko local police station ko license ki soochna deni hoti hai.", "Amounts andaazan hain. Final raqam IGR portal ka calculator dikhata hai, lawyer confirm karega.");
  } else if (type === "rent") {
    unknown = true;
    items.push({ n: "Stamp duty / stamp paper", amt: null, who, govt: 1, note: `${blank(d.state, 5).replace(/_+/, "State")} ke rule ke hisab se. Lawyer exact raqam batayega.` });
    items.push({ n: "Registration (agar zaroori)", amt: null, who, govt: 1, note: "11 mahine ya kam ke liye aam taur par zaroori nahi, state ke hisab se alag." });
    info.push("Stamp duty aur registration ke rates har state mein alag hote hain. Lawyer aapke state ke hisab se exact raqam confirm karega.");
  } else {
    const price = num("price"), base = Math.max(price, num("rr")), rate = num("rate") || 6;
    items.push({ n: `Stamp duty (${rate}%)`, amt: Math.round(base * rate / 100), who, govt: 1, note: `${rs(base)} par${num("rr") > price ? " (Ready Reckoner value ka zyada hona)" : ""}. Shehar ke hisab se 5% + cess` });
    items.push({ n: "Registration fee (1%)", amt: Math.min(30000, Math.round(base * .01)), who, govt: 1, note: "1%, maximum ₹30,000" });
    if (price >= 5e6) info.push(`Buyer ko ${rs(Math.round(price * .01))} (1%) TDS kaat kar jama karna hota hai kyunki price ₹50 lakh ya usse zyada hai (Section 194-IA).`);
    info.push("Stamp duty ka rate shehar aur property ke hisab se badalta hai. Lawyer final rate aur Ready Reckoner value check karega.");
  }
  items.push({ n: "Lawyer fee (draft + review + registration madad)", amt: lawyer, who, lawyerFee: 1, note: "Hamari service fee isi mein shamil hai, upar se kuch nahi" });
  let p1 = 0, p2 = 0, govt = 0;
  items.forEach(i => { if (i.amt == null) return; const [a, b] = share(i.amt, i.who); p1 += a; p2 += b; if (i.govt) govt += i.amt; });
  items.forEach(i => { i.p1 = i.amt == null ? null : share(i.amt, i.who)[0]; i.p2 = i.amt == null ? null : share(i.amt, i.who)[1]; });
  return { items, p1, p2, govt, lawyer, total: p1 + p2, unknown, info };
}

/* ---------- draft text ---------- */
export function buildDraft(type, d) {
  const L = LEGAL[type], s = [], v = k => blank(d[k], 12);
  const isLL = type === "ll", isRent = type === "rent", isSale = type === "sale";
  const A = isLL ? "LICENSOR" : isRent ? "LANDLORD" : "SELLER", B = isLL ? "LICENSEE" : isRent ? "TENANT" : "PURCHASER";
  const Aw = isLL ? "Licensor" : isRent ? "Landlord" : "Seller", Bw = isLL ? "Licensee" : isRent ? "Tenant" : "Purchaser";
  const prem = [blank(d.addr, 10), d.society, d.loc, blank(d.city, 6) + (d.pin ? " - " + d.pin : "")].filter(x => x && String(x).trim()).join(", ");
  const city = blank(d.city, 8);
  const today = fmtD(ymd(new Date()));
  const m = Math.max(1, +d.months || 11), end = isSale ? "" : addM(d.start, m);
  const title = isLL ? "LEAVE AND LICENSE AGREEMENT" : isRent ? "RENT AGREEMENT" : "AGREEMENT FOR SALE";
  s.push({ t: "title", x: title });
  s.push({ t: "note", x: "DRAFT prepared on Ghar Saathi from the details given by the parties. Not legal advice. To be reviewed and finalised by an advocate before signing." });
  s.push({ t: "p", x: `This ${isLL ? "Leave and License Agreement" : isRent ? "Rent Agreement" : "Agreement for Sale"} is made and executed at ${city} on this ${ord(new Date().getDate())} day of ${MON[new Date().getMonth()]} ${new Date().getFullYear()}` });
  s.push({ t: "h", x: "BETWEEN" });
  s.push({ t: "p", x: `${v("p1n")}, aged about ${blank(d.p1a, 3)} years, residing at ${v("p1ad")}${d.p1ph ? ", Mobile " + d.p1ph : ""}, hereinafter called the "${A}" (which expression shall, unless repugnant to the context, include his/her heirs, executors, administrators and assigns) of the ONE PART;` });
  s.push({ t: "h", x: "AND" });
  s.push({ t: "p", x: `${v("p2n")}, aged about ${blank(d.p2a, 3)} years, residing at ${v("p2ad")}${d.p2ph ? ", Mobile " + d.p2ph : ""}, hereinafter called the "${B}" (which expression shall, unless repugnant to the context, include his/her heirs, executors, administrators and permitted assigns) of the OTHER PART.` });
  s.push({ t: "h", x: "WHEREAS" });
  if (isSale) {
    s.push({ t: "p", x: `A. The ${Aw} is the absolute owner of, and is well and sufficiently entitled to, ${blank(d.addr, 10)}${d.floor ? ", " + d.floor + " floor" : ""}${d.society ? ", in " + d.society : ""}, ${blank(d.loc, 6)}, ${city}${d.pin ? " - " + d.pin : ""}, admeasuring about ${blank(d.sqft, 4)} sq. ft. carpet area${d.rera ? ", RERA Registration No. " + d.rera : ""}, together with ${String(d.park || "No parking").toLowerCase()} (the "Property").` });
    s.push({ t: "p", x: `B. The ${Aw} has agreed to sell and the ${Bw} has agreed to purchase the Property free from all encumbrances, claims and charges, on the terms set out below.` });
  } else {
    s.push({ t: "p", x: `A. The ${Aw} is the owner of ${prem}, admeasuring about ${blank(d.sqft, 4)} sq. ft., a ${blank(d.ptype, 4)} (${blank(d.furn, 6).toLowerCase()}) with ${String(d.park || "No parking").toLowerCase()} (the "Premises").` });
    s.push({ t: "p", x: isLL ? `B. The ${Bw} has approached the ${Aw} for permission to use and occupy the Premises for his/her residence, and the ${Aw} has agreed to grant the same purely on Leave and License basis, on the terms below.` : `B. The ${Bw} has requested the ${Aw} to let the Premises for residential use, and the ${Aw} has agreed on the terms below.` });
  }
  s.push({ t: "h", x: "NOW THIS AGREEMENT WITNESSETH AS FOLLOWS:" });
  const C = (h, x) => s.push({ t: "c", h, x });
  if (isSale) {
    const price = +d.price || 0, token = +d.token || 0, bal = Math.max(0, price - token);
    C("Sale and Price", `The ${Aw} agrees to sell and the ${Bw} agrees to purchase the Property for a total consideration of ${R(price)} (the "Consideration").`);
    C("Payment", `(a) ${R(token)} is paid by the ${Bw} to the ${Aw} on signing this Agreement as earnest money / part payment, receipt of which the ${Aw} acknowledges.\n(b) The balance ${R(bal)} shall be paid on or before ${fmtD(d.balDate)}, against execution and registration of the Sale Deed / handing over of possession, whichever is earlier.${d.loan === "yes" ? `\n(c) The ${Bw} is financing the purchase through a home loan${d.bank ? " from " + d.bank : ""}. The ${Aw} shall co-operate in providing the documents the lender requires. A delay by the lender in releasing funds shall not by itself be a default of the ${Bw} if the sanction is in place.` : ""}`);
    C("Title and Encumbrances", `The ${Aw} declares that he/she has a clear and marketable title to the Property, that it is free from mortgage, lien, attachment, litigation, tenancy and any claim of any third party, and that all property tax, society dues, electricity and water charges are paid up to the date of possession. If any encumbrance is found, the ${Aw} shall clear it at his/her own cost before the Sale Deed.`);
    C("Possession", `Vacant and peaceful possession of the Property shall be handed over by the ${Aw} to the ${Bw} on or before ${fmtD(d.poss)}, along with all original title documents, society share certificate, keys and other papers.`);
    C("Society and Authorities", `The ${Aw} shall obtain the no-objection certificate and transfer permission from the society / developer where required, and shall sign all forms needed for transfer of the Property in the ${Bw}'s name.`);
    C("Stamp Duty and Registration", `Stamp duty, registration fee and incidental charges for this Agreement and the Sale Deed shall be borne ${d.split === "p1" ? "by the " + Aw : d.split === "half" ? "equally by both parties" : "by the " + Bw}. The parties shall get this Agreement and the Sale Deed registered with the Sub-Registrar as required by law.`);
    C("Tax Deduction", `The ${Bw} shall deduct tax at source under Section 194-IA of the Income-tax Act, 1961 where applicable and provide the proof of payment to the ${Aw}.`);
    C("Default", `If the ${Bw} fails to pay the balance Consideration within the agreed time, the ${Aw} may, after 15 days' written notice, cancel this Agreement and refund the amounts received after deducting reasonable and proven losses, not exceeding 10% of the Consideration. If the ${Aw} fails to perform, the ${Bw} may cancel and receive back all amounts paid, or seek specific performance.`);
    C("Indemnity", `The ${Aw} shall indemnify the ${Bw} against any loss caused by any defect in title or any claim relating to the period before possession.`);
  } else {
    const rent = +d.rent || 0, dep = +d.dep || 0, nonref = +d.nonref || 0;
    C(isLL ? "Grant of License" : "Letting", isLL
      ? `The ${Aw} grants to the ${Bw} leave and license to use and occupy the Premises for residential purposes only, for a period of ${m} months, commencing from ${fmtD(d.start)} and ending on ${fmtD(end)}. The parties declare that this Agreement creates only a personal permission (license) and does not create any tenancy, lease, or any interest in the Premises in favour of the ${Bw}.`
      : `The ${Aw} lets and the ${Bw} takes the Premises on rent for residential purposes only, for a period of ${m} months, commencing from ${fmtD(d.start)} and ending on ${fmtD(end)}.`);
    C(isLL ? "License Fee" : "Rent", `The ${Bw} shall pay to the ${Aw} ${isLL ? "license fee" : "rent"} of ${R(rent)} per month, in advance, on or before the ${ord(+d.due || 5)} day of each month, by ${String(d.mode || "UPI / bank transfer").toLowerCase()}.${m > 12 && +d.inc > 0 ? ` After every completed period of 12 months the ${isLL ? "license fee" : "rent"} shall increase by ${d.inc}%.` : ""}`);
    C("Security Deposit", `The ${Bw} has paid to the ${Aw} an interest-free refundable security deposit of ${R(dep)}${nonref ? `, and a non-refundable amount of ${R(nonref)}` : ""}. The deposit shall be refunded without interest when the Premises are handed back in the same condition (normal wear and tear excepted), after adjusting any unpaid dues, utility bills and the cost of damage. The deposit shall not be adjusted against ${isLL ? "license fee" : "rent"} during the term unless the ${Aw} agrees in writing.`);
    C("Lock-in and Notice", `There shall be a lock-in period of ${+d.lock || 0} months from the commencement date. If the ${Bw} leaves during the lock-in period, ${isLL ? "license fee" : "rent"} for the balance lock-in period shall be payable. After the lock-in period either party may end this Agreement by giving ${+d.notice || 1} month(s) written notice.`);
    C("Use of Premises", `The Premises shall be used only for residence. The ${Bw} shall not carry on any business, illegal or immoral activity, or cause nuisance or annoyance to neighbours, and shall follow the rules of the society.`);
    C("No Sub-letting", `The ${Bw} shall not sub-let, sub-license, transfer or part with possession of the Premises or any part of it to anyone.`);
    C("Outgoings", `Electricity, water, gas, internet and other service charges for the period of occupation shall be paid by the ${Bw} as per actual bills. Society maintenance charges shall be borne by the ${d.maint === "Licensor" ? Aw : Bw}. Property tax and major structural repairs shall be borne by the ${Aw}.`);
    C("Repairs and Alterations", `The ${Bw} shall keep the Premises in good condition and carry out minor day-to-day repairs at his/her own cost. No structural change, addition or alteration shall be made without the ${Aw}'s written consent.`);
    C("Fittings and Fixtures", `The fittings and fixtures listed in Schedule II are handed over in working condition and shall be returned in the same condition, normal wear and tear excepted.`);
    C("Inspection", `The ${Aw} or his/her representative may inspect the Premises at reasonable hours on giving prior notice.`);
    C(isLL ? "Police Intimation and Documents" : "Identity and Police Verification", `The ${Bw} shall provide a copy of identity and address proof and necessary photographs, and the parties shall comply with local police intimation / verification requirements. The ${Aw} shall inform the local police station as required by law.`);
    C("Termination", `The ${Aw} may terminate this Agreement by 15 days' written notice if the ${Bw} fails to pay ${isLL ? "license fee" : "rent"} for two consecutive months or breaches any term and does not cure it within that notice. On termination or expiry the ${Bw} shall hand over vacant and peaceful possession.`);
    C("Overstay", `If the ${Bw} continues in the Premises after expiry or termination without written permission, he/she shall pay compensation at 1.5 times the monthly ${isLL ? "license fee" : "rent"} for every month or part of a month of overstay, without creating any right to remain.`);
    C("Stamp Duty and Registration", `Stamp duty, registration fee and drafting charges of this Agreement shall be borne ${d.split === "p1" ? "by the " + Aw : d.split === "p2" ? "by the " + Bw : "equally by both parties"}. ${isLL ? "The parties shall get this Agreement registered with the Sub-Registrar as required under the Maharashtra Rent Control Act, 1999 and the Registration Act, 1908." : "The parties shall register this Agreement if the law of the State requires it."}`);
    C("Indemnity", `The ${Bw} shall be responsible for and shall indemnify the ${Aw} against any loss or damage to the Premises or to any person caused by the ${Bw}, his/her family members or visitors.`);
  }
  C("Notices", `All notices shall be in writing and sent to the addresses written above (or to any changed address informed in writing).`);
  C("Governing Law and Jurisdiction", `This Agreement is governed by the laws of India. Courts at ${city} alone shall have jurisdiction over any dispute arising out of it.`);
  C("Entire Agreement", `This Agreement is the entire understanding between the parties. Any change shall be valid only if made in writing and signed by both parties.`);
  s.push({ t: "p", x: `IN WITNESS WHEREOF the parties have signed this Agreement on the date first written above.` });
  s.push({ t: "sig", a: Aw, an: d.p1n, b: Bw, bn: d.p2n });
  s.push({ t: "wit" });
  s.push({ t: "h", x: "SCHEDULE I: DESCRIPTION OF " + (isSale ? "PROPERTY" : "PREMISES") });
  s.push({ t: "p", x: `${prem}${d.sqft ? ", about " + d.sqft + " sq. ft." : ""}${d.floor ? ", " + d.floor + " floor" : ""}.` });
  if (!isSale) { s.push({ t: "h", x: "SCHEDULE II: FITTINGS AND FIXTURES" }); s.push({ t: "p", x: (d.fixt && d.fixt.trim()) || "As per inspection at the time of handing over possession (to be listed by the parties)." }); }
  const lic = v => v;
  s.forEach(x => { for (const k of ["x", "h", "a", "b"]) if (x[k]) x[k] = lic(x[k]); });
  return { type, title, sections: s };
}

export function draftPlain(dr) {
  let n = 0;
  return dr.sections.map(x => x.t === "c" ? `${++n}. ${x.h}: ${x.x}` : x.t === "sig" ? `\n${x.a}: ${blank(x.an, 18)}          ${x.b}: ${blank(x.bn, 18)}` : x.t === "wit" ? "\nWitness 1: ____________   Witness 2: ____________" : x.x).join("\n\n");
}
export function draftHTML(dr, esc) {
  let n = 0;
  return dr.sections.map(x => {
    if (x.t === "title") return `<div class="pt">${esc(x.x)}</div>`;
    if (x.t === "note") return `<div class="pn">${esc(x.x)}</div>`;
    if (x.t === "h") return `<div class="ph2">${esc(x.x)}</div>`;
    if (x.t === "c") return `<p><b>${++n}. ${esc(x.h)}.</b> ${esc(x.x).replace(/\n/g, "<br>")}</p>`;
    if (x.t === "sig") return `<div class="psig"><div><i></i>${esc(x.a)}<br><b>${esc(blank(x.an, 16))}</b></div><div><i></i>${esc(x.b)}<br><b>${esc(blank(x.bn, 16))}</b></div></div>`;
    if (x.t === "wit") return `<div class="psig w"><div><i></i>Witness 1<br>Name &amp; address</div><div><i></i>Witness 2<br>Name &amp; address</div></div>`;
    return `<p>${esc(x.x).replace(/\n/g, "<br>")}</p>`;
  }).join("");
}

/* ---------- PDF ---------- */
export async function draftPDF(dr, fees, jsPDF, name = "Draft") {
  const d = new jsPDF({ unit: "pt", format: "a4" }), W = 595, H = 842, M = 58, TW = W - M * 2;
  let y = 0, page = 0, n = 0;
  const chrome = () => {
    page++;
    d.setTextColor(238, 241, 250); d.setFont("helvetica", "bold"); d.setFontSize(110); d.text("DRAFT", W / 2, H / 2 + 40, { align: "center", angle: 35 });
    d.setFontSize(8); d.setFont("helvetica", "normal"); d.setTextColor(150, 158, 178);
    d.text("Draft prepared on Ghar Saathi. For review by an advocate before signing.", M, 30); d.text("Page " + page, W - M, H - 26, { align: "right" });
    y = 64;
  };
  const need = h => { if (y + h > H - 56) { d.addPage(); chrome(); } };
  const para = (txt, o = {}) => {
    const { size = 10.5, bold = false, gap = 8, align = "left", color = [28, 34, 52], x = M, w = TW } = o;
    d.setFont("times", bold ? "bold" : "normal"); d.setFontSize(size); d.setTextColor(...color);
    String(txt).split("\n").forEach(part => {
      const lines = d.splitTextToSize(part, w);
      lines.forEach(l => { need(size * 1.45); if (align === "center") d.text(l, W / 2, y, { align: "center" }); else d.text(l, x, y); y += size * 1.45; });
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
      need(80); d.setDrawColor(110, 118, 140); d.line(M, y + 18, M + 190, y + 18); d.line(W - M - 190, y + 18, W - M, y + 18); y += 32; d.setFont("times", "normal"); d.setFontSize(10); d.text("Witness 1 (name and address)", M, y); d.text("Witness 2 (name and address)", W - M - 190, y); y += 30;
    } else para(x.x);
  });
  if (fees) {
    d.addPage(); chrome();
    para("ESTIMATED CHARGES FOR THIS DOCUMENT", { size: 13, bold: true, gap: 10 });
    const rs2 = v => v == null ? "as per State" : "Rs. " + Math.round(v).toLocaleString("en-IN");
    d.setFont("helvetica", "bold"); d.setFontSize(9); d.setTextColor(90, 100, 128); d.text("Item", M, y); d.text("Amount", M + 270, y); d.text("Owner / Seller", M + 345, y); d.text("Tenant / Buyer", M + 430, y); y += 8; d.setDrawColor(200, 206, 222); d.line(M, y, W - M, y); y += 14;
    fees.items.forEach(i => {
      d.setFont("helvetica", "normal"); d.setFontSize(9.5); d.setTextColor(28, 34, 52);
      const ln = d.splitTextToSize(i.n, 255); need(ln.length * 13 + 22);
      d.text(ln, M, y); d.text(rs2(i.amt), M + 270, y); d.text(i.p1 == null ? "-" : rs2(i.p1), M + 345, y); d.text(i.p2 == null ? "-" : rs2(i.p2), M + 430, y);
      y += ln.length * 13 + 2; d.setFontSize(8); d.setTextColor(130, 138, 160); const nl = d.splitTextToSize(i.note || "", TW - 10); d.text(nl, M, y); y += nl.length * 10 + 8;
    });
    d.setDrawColor(200, 206, 222); d.line(M, y, W - M, y); y += 16; d.setFont("helvetica", "bold"); d.setFontSize(10.5); d.setTextColor(28, 34, 52);
    d.text(fees.unknown ? "Known total (excluding State fees)" : "Estimated total", M, y); d.text(rs2(fees.total), M + 270, y); d.text(rs2(fees.p1), M + 345, y); d.text(rs2(fees.p2), M + 430, y); y += 26;
    fees.info.forEach(t => para("• " + t, { size: 9, color: [90, 100, 128], gap: 4 }));
  }
  return new File([d.output("blob")], `${name}.pdf`, { type: "application/pdf" });
}
