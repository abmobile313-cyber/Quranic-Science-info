/* Ghar Saathi
   One PWA, three roles: customer, partner, admin.
   Data: Firebase (live) or a local sandbox (demo). Same screens for both.
   Admin accounts are listed in Firestore doc gs_config/admins (field: emails), not in this file. */

import { sfx, sound, wireSounds, countUp, rollAll, burst, celebrate, wireTilt } from "./fx.js";
import { commission, commissionNote, mergeComm, PACKS, CUSTOM_PACK, DEF_COMM } from "./money.js";
import { LEGAL, defaultsFor, validate, fieldsFor, calcFees, isComm, COMMERCIAL, buildDraft, draftHTML, draftPDF, DLANGS } from "./legal.js";
import { LANGS, getLang, setLang, loc, tr, startI18n } from "./i18n.js";

const CFG = {
  live: false, // turns true once the gs_* rules are published in Firebase (see firestore-ghar.rules)
  firebase: {
    apiKey: "AIzaSyCCoqjw2BzgWcal6OVBqONYOB7x--WP12g",
    authDomain: "quranicscience-682ff.firebaseapp.com",
    projectId: "quranicscience-682ff",
    storageBucket: "quranicscience-682ff.firebasestorage.app",
    messagingSenderId: "573259128290",
    appId: "1:573259128290:web:ac11b77238e1bd7354edbb"
  },
  wa: "919272527913",
  brand: "Ghar Saathi",
  by: "Property · Services · Legal",
  warrantyDays: 15
};
const FBV = "10.12.2";

const CATS = {
  plumber:      { n: "Plumber",      d: "Nal, leakage, fitting", ic: "wrench" },
  electrician:  { n: "Electrician",  d: "Wiring, fan, MCB",      ic: "bolt" },
  lawyer:       { n: "Lawyer",       d: "Agreement, kanooni salah", ic: "scale" },
  loan_agent:   { n: "Loan Agent",   d: "Home loan, LAP",        ic: "bank" },
  documentation:{ n: "Documentation",d: "Registry, 7/12, Rent agreement", ic: "file" },
  builder:      { n: "Builder",      d: "Property listing",      ic: "home", hidden: true }
};
const SERVICE_CATS = Object.keys(CATS).filter(k => !CATS[k].hidden);
const DEFAULT_FEES = { plumber: 30, electrician: 30, lawyer: 99, loan_agent: 99, documentation: 49, property: 149 };
const STATUS = { pending: ["Pending", "warn"], accepted: ["Partner assigned", "cyan"], completed: ["Done", "ok"], cancelled: ["Cancelled", "bad"] };
const LSTEPS = [["sent", "Bheja"], ["reviewing", "Lawyer check"], ["ready", "E-stamp"], ["signed", "Sign"], ["done", "Done"]];

/* ---------- icons (Lucide-style strokes) ---------- */
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  scale: '<path d="M12 3v18M5 21h14M7 7h10M7 7l-3 7a3 3 0 0 0 6 0zM17 7l-3 7a3 3 0 0 0 6 0z"/>',
  bank: '<path d="M3 10h18L12 4zM5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
  file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  wallet: '<path d="M19 7V5a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-4a2 2 0 0 0 0 4h4v2a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  cube: '<path d="M21 16V8l-9-5-9 5v8l9 5z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  bed: '<path d="M2 20V8M2 16h20v4M22 16v-4a3 3 0 0 0-3-3h-8v7M6 12a2 2 0 1 0 0-.01"/>',
  area: '<path d="M3 3h18v18H3zM3 9h18M9 21V9"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  wa: '<path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/><path d="M9 10c0 3 2 5 5 5l1.5-1.5-2-1-1 1c-1 0-2.5-1.5-2.5-2.5l1-1-1-2z"/>',
  dl: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  chart: '<path d="M3 3v18h18M7 16v-4M12 16V8M17 16v-7"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
  dl2: '<path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4M12 3v12M7 10l5 5 5-5"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  soundoff: '<path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/>',
  stamp: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
  send: '<path d="m22 2-11 11M22 2l-7 20-4-9-9-4z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  heart: '<path d="M20.8 5.6a5.2 5.2 0 0 0-7.4 0L12 7l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21.8l8.8-8.8a5.2 5.2 0 0 0 0-7.4z"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
  share: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="m8.6 10.6 6.8-3.2M8.6 13.4l6.8 3.2"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'
};
const ic = (n, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24">${P[n] || ""}</svg>`;

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rs = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const UNIT = { en: ["/month", "Cr", "Lakh"], hi: ["/माह", "करोड़", "लाख"], mr: ["/महिना", "कोटी", "लाख"] };
const priceTxt = p => { const u = UNIT[getLang()]; return p.type === "rent" ? rs(p.price) + u[0] : (p.price >= 1e7 ? "₹" + (p.price / 1e7).toFixed(2).replace(/\.?0+$/, "") + " " + u[1] : p.price >= 1e5 ? "₹" + (p.price / 1e5).toFixed(1).replace(/\.0$/, "") + " " + u[2] : rs(p.price)); };
const when = t => { if (!t) return ""; const d = new Date(t); return d.toLocaleDateString(loc(), { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString(loc(), { hour: "numeric", minute: "2-digit" }); };
const day = t => new Date(t).toLocaleDateString(loc(), { day: "numeric", month: "short", year: "numeric" });
const PT = { "1rk": "1 RK", "1bhk": "1 BHK", "2bhk": "2 BHK", "3bhk": "3 BHK", shop: "Shop", office: "Office", showroom: "Showroom", godown: "Godown" };
const ptLabel = k => PT[k] || String(k || "").toUpperCase();
const COMM_K = ["shop", "office", "showroom", "godown"];
const uid8 = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const firstName = n => String(n || "").trim().split(/\s+/)[0] || "Customer";
const invNo = (bid, t) => { const d = new Date(t || Date.now()); return "GS-" + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0") + "-" + bid.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase(); };
let toastT;
const NEG = /nahi|galat|error|kam hai|likhein|chunein|ijazat|zaroori|nahin|sahi|cancel|fail|pehle/i;
function toast(m) { const t = $("#toast"), bad = NEG.test(m); t.textContent = m; t.classList.toggle("err", bad); t.classList.add("on"); (bad ? sfx.err : sfx.pop)(); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2800); }
function sheet(html, onMount) {
  const w = document.createElement("div"); w.className = "sheet";
  w.innerHTML = `<div class="bx">${html}</div>`;
  w.addEventListener("click", e => { if (e.target === w || e.target.closest("[data-close]")) w.remove(); });
  document.body.appendChild(w); sfx.whoosh(); onMount && onMount(w.querySelector(".bx"), () => w.remove());
  return w;
}
const deliverFile = async file => {
  const A = window.GharAndroid;
  if (A && A.saveBegin) {
    const buf = new Uint8Array(await file.arrayBuffer());
    if (A.saveBegin(file.name, file.type || "application/pdf")) {
      for (let i = 0; i < buf.length; i += 196608) { let bin = ""; const part = buf.subarray(i, i + 196608); for (let j = 0; j < part.length; j += 8192) bin += String.fromCharCode.apply(null, part.subarray(j, j + 8192)); A.saveChunk(btoa(bin)); }
      A.saveEnd(); return;
    }
  }
  const x = document.createElement("a"); x.href = URL.createObjectURL(file); x.download = file.name; x.click();
};
const waLink = (num, msg) => `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
const loadScript = src => new Promise((ok, no) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
const isDark = () => document.documentElement.dataset.theme === "dark";
function applyTheme(t) { document.documentElement.dataset.theme = t; try { window.GharAndroid && GharAndroid.bars(t === "dark"); } catch { } try { localStorage.setItem("gs_theme", t); } catch { } const m = document.getElementById("tc"); if (m) m.content = t === "dark" ? "#070b16" : "#e8edf7"; }
try { window.GharAndroid && GharAndroid.bars(isDark()); } catch { }
const favs = () => { try { return JSON.parse(localStorage.getItem("gs_fav") || "[]"); } catch { return []; } };
const setFav = (id, on) => { const a = favs().filter(x => x !== id); if (on) a.push(id); try { localStorage.setItem("gs_fav", JSON.stringify(a)); } catch { } };
let COMM = mergeComm(null);
const errMsg = e => { const m = String(e && (e.message || e)); if (/permission|insufficient/i.test(m)) return "Ijazat nahi mili (permission)."; return m.replace(/^Firebase:\s*/, ""); };

/* ---------- floor plan presets ---------- */
const PLANS = {
  "1rk": { w: 22, h: 16, rooms: [{ n: "Room", x: 0, y: 0, w: 14, h: 16, c: "#5b82f5" }, { n: "Kitchen", x: 14, y: 0, w: 8, h: 9, c: "#35b79a" }, { n: "Bath", x: 14, y: 9, w: 8, h: 7, c: "#4aa3df" }] },
  "1bhk": { w: 30, h: 22, rooms: [{ n: "Hall", x: 0, y: 0, w: 16, h: 13, c: "#5b82f5" }, { n: "Bedroom", x: 16, y: 0, w: 14, h: 13, c: "#8f7fe8" }, { n: "Kitchen", x: 0, y: 13, w: 11, h: 9, c: "#35b79a" }, { n: "Bath", x: 11, y: 13, w: 7, h: 9, c: "#4aa3df" }, { n: "Balcony", x: 18, y: 13, w: 12, h: 9, c: "#5fbf8a" }] },
  "2bhk": { w: 38, h: 28, rooms: [{ n: "Hall", x: 0, y: 0, w: 18, h: 15, c: "#5b82f5" }, { n: "Bedroom 1", x: 18, y: 0, w: 20, h: 13, c: "#8f7fe8" }, { n: "Kitchen", x: 0, y: 15, w: 12, h: 13, c: "#35b79a" }, { n: "Bedroom 2", x: 18, y: 13, w: 20, h: 15, c: "#c98ad8" }, { n: "Bath", x: 12, y: 15, w: 6, h: 8, c: "#4aa3df" }, { n: "WC", x: 12, y: 23, w: 6, h: 5, c: "#4aa3df" }] },
  "3bhk": { w: 46, h: 32, rooms: [{ n: "Hall", x: 0, y: 0, w: 20, h: 16, c: "#5b82f5" }, { n: "Dining", x: 20, y: 0, w: 12, h: 16, c: "#f0a35e" }, { n: "Master Bed", x: 32, y: 0, w: 14, h: 16, c: "#8f7fe8" }, { n: "Kitchen", x: 0, y: 16, w: 13, h: 16, c: "#35b79a" }, { n: "Bedroom 2", x: 13, y: 16, w: 14, h: 16, c: "#c98ad8" }, { n: "Bath", x: 27, y: 16, w: 7, h: 9, c: "#4aa3df" }, { n: "Bedroom 3", x: 34, y: 16, w: 12, h: 16, c: "#7a8cf0" }, { n: "WC", x: 27, y: 25, w: 7, h: 7, c: "#4aa3df" }] },
  "shop": { w: 24, h: 14, rooms: [{ n: "Shop Floor", x: 0, y: 0, w: 18, h: 14, c: "#f0a35e" }, { n: "Store", x: 18, y: 0, w: 6, h: 9, c: "#35b79a" }, { n: "WC", x: 18, y: 9, w: 6, h: 5, c: "#4aa3df" }] }
};
const DOCS = {
  shop: ["Owner ka Aadhaar aur PAN", "Tenant ka Aadhaar aur PAN", "Business ka GST number (agar ho)", "Shop Act / trade license (business ke hisab se)", "Property tax receipt aur light bill", "Registered Leave & License agreement", "Security deposit ki receipt", "Society ya building ka NOC"],
  rent: ["Aadhaar card (ID proof)", "PAN card", "2 passport size photo", "Police verification form (Leave & License ke saath)", "Registered Leave & License agreement (Maharashtra)", "Security deposit ki receipt", "Pichle makan-malik ka NOC (agar ho)"],
  buy: ["Sale deed / Agreement for sale copy", "7/12 extract ya Property card", "Approved building plan", "OC (Occupancy Certificate)", "RERA registration number", "Society NOC / Share certificate", "30 saal ka search report (title clear)", "Property tax aur bijli bill ki latest receipt", "Home loan ke liye: salary slip, 6 mahine bank statement, ITR"]
};

/* ---------- demo sandbox seed ---------- */
function seed() {
  const now = Date.now(), H = 3600e3;
  const props = [
    { id: "p1", title: "1BHK, Camp Road ke paas", type: "rent", price: 9000, bhk: "1bhk", sqft: 560, locality: "Deolali Camp", city: "Nashik", floor: "2nd of 4", furnish: "Semi-furnished", deposit: 27000, maint: 500, amen: "Lift,Parking,24x7 water,Security", plan: "1bhk", video: "", model3d: "", builderId: "demo_b1", docs: DOCS.rent, live: true, createdAt: now - 50 * H },
    { id: "p2", title: "2BHK Ready Possession, lift + parking", type: "buy", price: 4250000, bhk: "2bhk", sqft: 910, locality: "Nashik Road", city: "Nashik", floor: "5th of 7", furnish: "Unfurnished", maint: 1200, amen: "Lift,Covered parking,Power backup,Garden,Gym", plan: "2bhk", video: "", model3d: "", builderId: "demo_b1", docs: DOCS.buy, live: true, createdAt: now - 40 * H },
    { id: "p3", title: "3BHK Premium, garden facing", type: "buy", price: 8900000, bhk: "3bhk", sqft: 1420, locality: "Gangapur Road", city: "Nashik", floor: "8th of 12", furnish: "Semi-furnished", maint: 2400, amen: "Lift,2 parkings,Clubhouse,Pool,Security,Power backup", plan: "3bhk", video: "", model3d: "", builderId: "demo_b1", docs: DOCS.buy, live: true, createdAt: now - 30 * H },
    { id: "p4", title: "2BHK family flat, school ke paas", type: "rent", price: 14500, bhk: "2bhk", sqft: 880, locality: "Indira Nagar", city: "Nashik", floor: "3rd of 5", furnish: "Furnished", deposit: 43500, maint: 800, amen: "Parking,24x7 water,Security", plan: "2bhk", video: "", model3d: "", builderId: "", docs: DOCS.rent, live: true, createdAt: now - 20 * H },
    { id: "p5", title: "1RK student/bachelor", type: "rent", price: 5500, bhk: "1rk", sqft: 300, locality: "Bhagur", city: "Nashik", floor: "1st of 2", furnish: "Unfurnished", plan: "1rk", video: "", model3d: "", builderId: "", docs: DOCS.rent, live: true, createdAt: now - 12 * H },
    { id: "p6", title: "Main road shop, 330 sq ft", type: "buy", price: 2600000, bhk: "shop", sqft: 330, locality: "Deolali Gaon", city: "Nashik", floor: "Ground", furnish: "Shutter + WC", plan: "shop", video: "", model3d: "", builderId: "", docs: DOCS.buy, live: true, createdAt: now - 6 * H },
    { id: "p8", title: "Shop for rent, main market road", type: "rent", price: 22000, bhk: "shop", sqft: 280, locality: "Deolali Gaon", city: "Nashik", floor: "Ground", furnish: "Shutter + WC", deposit: 132000, maint: 600, amen: "Main road,Shutter,WC,Power meter", plan: "shop", video: "", model3d: "", builderId: "", docs: DOCS.shop, live: true, createdAt: now - 5 * H },
    { id: "p9", title: "Office space for rent, 1st floor", type: "rent", price: 31000, bhk: "office", sqft: 650, locality: "College Road", city: "Nashik", floor: "1st of 4", furnish: "Semi-furnished", deposit: 186000, maint: 1500, amen: "Lift,Parking,Power backup,Reception area,CCTV", plan: "shop", video: "", model3d: "", builderId: "", docs: DOCS.shop, live: true, createdAt: now - 4 * H },
    { id: "p7", title: "2BHK new project, RERA approved", type: "buy", price: 5100000, bhk: "2bhk", sqft: 960, locality: "Pathardi Phata", city: "Nashik", floor: "4th of 11", furnish: "Unfurnished", plan: "2bhk", video: "", model3d: "", builderId: "demo_b1", docs: DOCS.buy, live: true, createdAt: now - 3 * H }
  ];
  const users = {
    demo_c: { uid: "demo_c", name: "Demo Customer", phone: "9800000001", city: "Nashik", role: "customer", createdAt: now - 90 * H },
    demo_p1: { uid: "demo_p1", name: "Demo Plumber", phone: "9800000002", city: "Nashik", role: "partner", createdAt: now - 80 * H },
    demo_p2: { uid: "demo_p2", name: "Demo Electrician", phone: "9800000003", city: "Nashik", role: "partner", createdAt: now - 70 * H },
    demo_p3: { uid: "demo_p3", name: "Adv. Demo Lawyer", phone: "9800000004", city: "Nashik", role: "partner", createdAt: now - 60 * H },
    demo_b1: { uid: "demo_b1", name: "Demo Builders", phone: "9800000005", city: "Nashik", role: "partner", createdAt: now - 60 * H },
    demo_c2: { uid: "demo_c2", name: "Rohan Mehta", phone: "9800000011", city: "Nashik", role: "customer", createdAt: now - 10 * H },
    demo_c3: { uid: "demo_c3", name: "Neha Joshi", phone: "9800000012", city: "Nashik", role: "customer", createdAt: now - 9 * H },
    demo_admin: { uid: "demo_admin", name: "Admin", phone: "9272527913", city: "Nashik", role: "customer", createdAt: now - 99 * H }
  };
  const partners = {
    demo_p1: { uid: "demo_p1", name: "Demo Plumber", category: "plumber", area: "Deolali Camp, Nashik Road", bio: "12 saal ka tajurba. Leakage, nal, tank fitting.", introVideo: "", wallet: 100, verified: true, blocked: false, jobs: 0, createdAt: now - 80 * H },
    demo_p2: { uid: "demo_p2", name: "Demo Electrician", category: "electrician", area: "Indira Nagar, Cidco", bio: "House wiring, MCB, inverter.", introVideo: "", wallet: 60, verified: true, blocked: false, jobs: 0, createdAt: now - 70 * H },
    demo_p3: { uid: "demo_p3", name: "Adv. Demo Lawyer", category: "lawyer", area: "Nashik court", bio: "Property aur agreement matters.", introVideo: "", wallet: 300, verified: true, blocked: false, jobs: 0, createdAt: now - 60 * H },
    demo_b1: { uid: "demo_b1", name: "Demo Builders", category: "builder", area: "Nashik", bio: "Residential projects.", introVideo: "", wallet: 500, verified: true, blocked: false, jobs: 0, createdAt: now - 60 * H }
  };
  const bookings = {}, contacts = {};
  const mk = (id, cust, cat, desc, loc, inH, est, pack) => {
    bookings[id] = { id, customerId: cust, customerName: firstName(users[cust].name), kind: "service", category: cat, description: desc, locality: loc, scheduledTime: now + inH * H, status: "pending", partnerId: null, targetPartner: "", pack, est, leadFee: commission(est), createdAt: now - 2 * H };
    contacts[id] = { name: users[cust].name, phone: users[cust].phone, address: "Flat 4, Example Society, " + loc + ", Nashik" };
  };
  mk("b1", "demo_c2", "plumber", "Kitchen sink ke neeche se paani tapak raha hai.", "Deolali Camp", 5, 499, "pl_leak");
  mk("b2", "demo_c3", "plumber", "Bathroom ka nal badalna hai, 2 pieces.", "Nashik Road", 20, 598, "pl_tap");
  mk("b3", "demo_c2", "electrician", "Hall ka fan awaaz kar raha hai aur MCB baar baar gir raha hai.", "Indira Nagar", 8, 1298, "el_fan");
  mk("b4", "demo_c3", "electrician", "Poore ghar ki wiring ka safety check.", "Gangapur Road", 30, 1499, "el_house");
  return { v: 3, users, partners, props, bookings, contacts, drafts: {}, comm: mergeComm(null), txns: [], invoices: {}, fees: { ...DEFAULT_FEES } };
}

/* ---------- Local (demo) API ---------- */
function LocalAPI() {
  const KEY = "gs_demo_v3";
  let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch { }
  if (!db || db.v !== 3) db = seed();
  const subs = new Set();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { } subs.forEach(f => f()); };
  addEventListener("storage", e => { if (e.key === KEY) { try { db = JSON.parse(e.newValue) || db; } catch { } subs.forEach(f => f()); } });
  const watch = (q, cb) => { const f = () => cb(q()); subs.add(f); setTimeout(f, 0); return () => subs.delete(f); };
  let me = null, onAuth;
  const meU = () => me && { ...db.users[me], email: "", isAdmin: me === "demo_admin" };
  const sortT = a => a.sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
  const myP = () => db.partners[me];
  return {
    mode: "demo",
    async init(cb) { onAuth = cb; me = sessionStorage.getItem("gs_demo_me"); cb(me ? meU() : null); },
    async demoLogin(role) { me = { customer: "demo_c", partner: "demo_p1", electrician: "demo_p2", lawyer: "demo_p3", builder: "demo_b1", admin: "demo_admin" }[role]; sessionStorage.setItem("gs_demo_me", me); onAuth(meU()); },
    async signOut() { me = null; sessionStorage.removeItem("gs_demo_me"); onAuth(null); },
    async resetDemo() { db = seed(); save(); },
    async saveProfile(p) { db.users[me] = { ...db.users[me], ...p, uid: me }; save(); onAuth(meU()); },
    async getPartner(id) { return db.partners[id || me] || null; },
    async savePartner(p) { const cur = db.partners[me]; db.partners[me] = cur ? { ...cur, name: p.name, area: p.area, bio: p.bio } : { uid: me, name: p.name, category: p.category, area: p.area, bio: p.bio, introVideo: "", wallet: 0, verified: false, blocked: false, jobs: 0, createdAt: Date.now() }; save(); },
    async listProps() { return sortT(db.props.filter(p => p.live !== false).map(p => ({ ...p }))); },
    async listAllProps() { return sortT(db.props.map(p => ({ ...p }))); },
    async getProp(id) { return db.props.find(p => p.id === id) || null; },
    async saveProp(p) { if (!p.id) { p.id = "p" + uid8(); p.createdAt = Date.now(); db.props.push(p); } else { const i = db.props.findIndex(x => x.id === p.id); db.props[i] = { ...db.props[i], ...p }; } save(); return p.id; },
    async delProp(id) { db.props = db.props.filter(p => p.id !== id); save(); },
    async getFees() { return { ...DEFAULT_FEES, ...db.fees }; },
    async saveFees(f) { db.fees = f; save(); },
    async getComm() { return mergeComm(db.comm); },
    async saveComm(c) { db.comm = c; save(); },
    async createBooking(b, contact, draft) { const id = "b" + uid8(); db.bookings[id] = { ...b, id, customerId: me, customerName: firstName(contact.name), status: "pending", partnerId: null, createdAt: Date.now() }; db.contacts[id] = contact; if (draft) db.drafts[id] = draft; save(); return id; },
    async getDraft(id) { const b = db.bookings[id]; if (!b) return null; if (b.customerId === me || b.partnerId === me || meU().isAdmin) return db.drafts[id] ? JSON.parse(JSON.stringify(db.drafts[id])) : null; throw new Error("permission"); },
    async setLegalStatus(id, st, note) { const b = db.bookings[id]; if (!b || b.partnerId !== me || b.status !== "accepted") throw new Error("Abhi status nahi badal sakte."); b.legalStatus = st; b.legalNote = note || b.legalNote || ""; save(); },
    async cancelBooking(id) { const b = db.bookings[id]; if (b && b.customerId === me && b.status === "pending") { b.status = "cancelled"; save(); } },
    watchMyBookings(cb) { return watch(() => sortT(Object.values(db.bookings).filter(b => b.customerId === me).map(b => ({ ...b }))), cb); },
    watchLeads(cb) { return watch(() => { const p = myP(); if (!p || !p.verified || p.blocked) return []; return sortT(Object.values(db.bookings).filter(b => b.status === "pending" && (b.category === p.category || b.targetPartner === me)).map(b => ({ ...b }))); }, cb); },
    watchJobs(cb) { return watch(() => sortT(Object.values(db.bookings).filter(b => b.partnerId === me).map(b => ({ ...b }))), cb); },
    watchPartner(cb) { return watch(() => db.partners[me] ? { ...db.partners[me] } : null, cb); },
    async acceptLead(id) {
      const b = db.bookings[id], p = myP();
      if (!b || b.status !== "pending") throw new Error("Yeh lead pehle hi kisi aur ne le li.");
      if (!p.verified || p.blocked) throw new Error("Aapka account abhi verified nahi hai.");
      if (p.wallet < b.leadFee) throw new Error("WALLET");
      p.wallet -= b.leadFee; p.lastLead = id;
      Object.assign(b, { status: "accepted", partnerId: me, partnerName: p.name, partnerPhone: db.users[me].phone, acceptedAt: Date.now() });
      db.txns.push({ id, partnerId: me, amount: b.leadFee, type: "debit", bookingId: id, note: (CATS[b.category] ? CATS[b.category].n : "Site visit") + " lead", createdAt: Date.now() });
      save(); return { ...db.contacts[id] };
    },
    async getContact(id) { const b = db.bookings[id]; if (!b) return null; if (b.customerId === me || b.partnerId === me || meU().isAdmin) return { ...db.contacts[id] }; throw new Error("permission"); },
    async createInvoice(id, amount, note) {
      const b = db.bookings[id]; if (!b || b.partnerId !== me || b.status !== "accepted") throw new Error("Yeh booking bill ke liye tayyar nahi.");
      const inv = { id, number: invNo(id), bookingId: id, amount: Number(amount), note: note || "", warrantyDays: CFG.warrantyDays, partnerId: me, partnerName: myP().name, partnerPhone: db.users[me].phone, category: b.category, customerId: b.customerId, customerName: db.contacts[id].name, description: b.description, createdAt: Date.now() };
      db.invoices[id] = inv; b.status = "completed"; b.invoiceId = id; b.completedAt = Date.now(); myP().jobs = (myP().jobs || 0) + 1; save(); return inv;
    },
    async getInvoice(id) { return db.invoices[id] ? { ...db.invoices[id] } : null; },
    watchTxns(cb) { return watch(() => sortT(db.txns.filter(t => t.partnerId === me).map(t => ({ ...t }))), cb); },
    watchAllBookings(cb) { return watch(() => sortT(Object.values(db.bookings).map(b => ({ ...b }))), cb); },
    watchAllPartners(cb) { return watch(() => sortT(Object.values(db.partners).map(p => ({ ...p, id: p.uid, phone: (db.users[p.uid] || {}).phone }))), cb); },
    async listUsers() { return sortT(Object.values(db.users).map(u => ({ ...u }))); },
    async allTxns() { return sortT(db.txns.map(t => ({ ...t }))); },
    async setPartner(id, patch) { db.partners[id] = { ...db.partners[id], ...patch }; save(); },
    async addBalance(id, amt, note) { const p = db.partners[id]; p.wallet = (p.wallet || 0) + Number(amt); db.txns.push({ id: "t" + uid8(), partnerId: id, amount: Number(amt), type: "credit", note: note || "Wallet recharge", createdAt: Date.now() }); save(); }
  };
}

/* ---------- Firebase (live) API ---------- */
async function FirebaseAPI() {
  const base = `https://www.gstatic.com/firebasejs/${FBV}/`;
  const [{ initializeApp }, A, F] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-auth.js"), import(base + "firebase-firestore.js")]);
  const app = initializeApp(CFG.firebase, "ghar");
  const auth = A.getAuth(app), fs = F.getFirestore(app);
  const { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, onSnapshot, writeBatch, increment, serverTimestamp } = F;
  const C = n => collection(fs, n), D = (...p) => doc(fs, ...p);
  const ts = v => v && v.toMillis ? v.toMillis() : v;
  const norm = s => { const d = s.data(); for (const k of ["createdAt", "acceptedAt", "completedAt"]) if (d[k]) d[k] = ts(d[k]); return { id: s.id, ...d }; };
  const sortT = a => a.sort((x, y) => (y.createdAt || 0) - (x.createdAt || 0));
  let me = null, onAuth;
  async function load(u) {
    if (!u) { me = null; return onAuth(null); }
    const [s, adm] = await Promise.all([getDoc(D("gs_users", u.uid)).catch(() => null), u.emailVerified ? getDoc(D("gs_config", "admins")).catch(() => null) : null]);
    const isAdmin = !!(adm && adm.exists() && (adm.data().emails || []).map(e => String(e).toLowerCase()).includes(String(u.email).toLowerCase()));
    me = { uid: u.uid, email: u.email || "", isAdmin, ...(s && s.exists() ? s.data() : { name: u.displayName || "", phone: (u.phoneNumber || "").replace(/^\+91/, ""), role: null }) };
    onAuth({ ...me });
  }
  const watchQ = (qs, cb) => {
    const parts = qs.map(() => []); const uns = qs.map((q, i) => onSnapshot(q, s => { parts[i] = s.docs.map(norm); const m = new Map(); parts.flat().forEach(x => m.set(x.id, x)); cb(sortT([...m.values()])); }, e => { console.warn(e); toast(errMsg(e)); cb([]); }));
    return () => uns.forEach(u => u());
  };
  return {
    mode: "live",
    async init(cb) { onAuth = cb; A.onAuthStateChanged(auth, load); },
    async signInGoogle() { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); },
    async signInEmail(email, pw, isNew) { if (isNew) { const r = await A.createUserWithEmailAndPassword(auth, email, pw); A.sendEmailVerification(r.user).catch(() => { }); } else await A.signInWithEmailAndPassword(auth, email, pw); },
    async resetPw(email) { await A.sendPasswordResetEmail(auth, email); },
    async signOut() { await A.signOut(auth); },
    async saveProfile(p) {
      const ref = D("gs_users", me.uid), s = await getDoc(ref);
      if (s.exists()) await updateDoc(ref, { name: p.name, phone: p.phone, city: p.city });
      else await setDoc(ref, { name: p.name, phone: p.phone, city: p.city, role: p.role, createdAt: serverTimestamp() });
      await load(auth.currentUser);
    },
    async getPartner(id) { const s = await getDoc(D("gs_partners", id || me.uid)); return s.exists() ? norm(s) : null; },
    async savePartner(p) {
      const ref = D("gs_partners", me.uid), s = await getDoc(ref);
      if (s.exists()) await updateDoc(ref, { name: p.name, area: p.area, bio: p.bio });
      else await setDoc(ref, { uid: me.uid, name: p.name, category: p.category, area: p.area, bio: p.bio, introVideo: "", wallet: 0, verified: false, blocked: false, jobs: 0, createdAt: serverTimestamp() });
    },
    async listProps() { const s = await getDocs(query(C("gs_props"), where("live", "==", true))); return sortT(s.docs.map(norm)); },
    async listAllProps() { const s = await getDocs(C("gs_props")); return sortT(s.docs.map(norm)); },
    async getProp(id) { const s = await getDoc(D("gs_props", id)); return s.exists() ? norm(s) : null; },
    async saveProp(p) { const id = p.id || "p" + uid8(); const d = { ...p }; delete d.id; if (!p.id) d.createdAt = Date.now(); await setDoc(D("gs_props", id), d, { merge: true }); return id; },
    async delProp(id) { await deleteDoc(D("gs_props", id)); },
    async getFees() { const s = await getDoc(D("gs_config", "fees")).catch(() => null); return { ...DEFAULT_FEES, ...(s && s.exists() ? s.data() : {}) }; },
    async saveFees(f) { await setDoc(D("gs_config", "fees"), f); },
    async getComm() { const s = await getDoc(D("gs_config", "commission")).catch(() => null); return mergeComm(s && s.exists() ? s.data() : null); },
    async saveComm(c) { await setDoc(D("gs_config", "commission"), JSON.parse(JSON.stringify(c))); },
    async createBooking(b, contact, draft) {
      const ref = doc(C("gs_bookings")), bt = writeBatch(fs);
      bt.set(ref, { ...b, customerId: me.uid, customerName: firstName(contact.name), status: "pending", partnerId: null, createdAt: serverTimestamp() });
      bt.set(D("gs_bookings", ref.id, "private", "contact"), contact);
      if (draft) bt.set(D("gs_bookings", ref.id, "private", "draft"), draft);
      await bt.commit(); return ref.id;
    },
    async getDraft(id) { const c = await getDoc(D("gs_bookings", id, "private", "draft")); return c.exists() ? c.data() : null; },
    async setLegalStatus(id, st, note) { await updateDoc(D("gs_bookings", id), { legalStatus: st, legalNote: note || "" }); },
    async cancelBooking(id) { await updateDoc(D("gs_bookings", id), { status: "cancelled" }); },
    watchMyBookings(cb) { return watchQ([query(C("gs_bookings"), where("customerId", "==", me.uid))], cb); },
    watchLeads(cb) {
      let un = () => { };
      const ps = onSnapshot(D("gs_partners", me.uid), s => {
        un(); const p = s.exists() ? s.data() : null;
        if (!p || !p.verified || p.blocked) { cb([]); un = () => { }; return; }
        un = watchQ([query(C("gs_bookings"), where("status", "==", "pending"), where("category", "==", p.category)), query(C("gs_bookings"), where("status", "==", "pending"), where("targetPartner", "==", me.uid))], cb);
      });
      return () => { ps(); un(); };
    },
    watchJobs(cb) { return watchQ([query(C("gs_bookings"), where("partnerId", "==", me.uid))], cb); },
    watchPartner(cb) { return onSnapshot(D("gs_partners", me.uid), s => cb(s.exists() ? norm(s) : null)); },
    async acceptLead(id) {
      const [bs, ps] = await Promise.all([getDoc(D("gs_bookings", id)), getDoc(D("gs_partners", me.uid))]);
      const b = bs.data(), p = ps.data();
      if (!b || b.status !== "pending") throw new Error("Yeh lead pehle hi kisi aur ne le li.");
      if (!p.verified || p.blocked) throw new Error("Aapka account abhi verified nahi hai.");
      if ((p.wallet || 0) < b.leadFee) throw new Error("WALLET");
      const bt = writeBatch(fs);
      bt.update(D("gs_bookings", id), { status: "accepted", partnerId: me.uid, partnerName: p.name, partnerPhone: me.phone || "", acceptedAt: serverTimestamp() });
      bt.update(D("gs_partners", me.uid), { wallet: increment(-b.leadFee), lastLead: id });
      bt.set(D("gs_txns", id), { partnerId: me.uid, amount: b.leadFee, type: "debit", bookingId: id, note: (CATS[b.category] ? CATS[b.category].n : "Site visit") + " lead", createdAt: serverTimestamp() });
      try { await bt.commit(); } catch (e) { if (/permission/i.test(e.message)) throw new Error("Yeh lead ab available nahi (kisi aur ne le li ya balance kam hai)."); throw e; }
      const c = await getDoc(D("gs_bookings", id, "private", "contact")); return c.data();
    },
    async getContact(id) { const c = await getDoc(D("gs_bookings", id, "private", "contact")); return c.exists() ? c.data() : null; },
    async createInvoice(id, amount, note) {
      const bs = await getDoc(D("gs_bookings", id)), b = bs.data(), c = await this.getContact(id);
      const inv = { number: invNo(id), bookingId: id, amount: Number(amount), note: note || "", warrantyDays: CFG.warrantyDays, partnerId: me.uid, partnerName: b.partnerName || me.name, partnerPhone: b.partnerPhone || me.phone || "", category: b.category, customerId: b.customerId, customerName: (c && c.name) || b.customerName, description: b.description || "", createdAt: Date.now() };
      const bt = writeBatch(fs);
      bt.set(D("gs_invoices", id), inv);
      bt.update(D("gs_bookings", id), { status: "completed", invoiceId: id, completedAt: serverTimestamp() });
      await bt.commit(); return { id, ...inv };
    },
    async getInvoice(id) { const s = await getDoc(D("gs_invoices", id)); return s.exists() ? norm(s) : null; },
    watchTxns(cb) { return watchQ([query(C("gs_txns"), where("partnerId", "==", me.uid))], cb); },
    watchAllBookings(cb) { return watchQ([C("gs_bookings")], cb); },
    watchAllPartners(cb) {
      const users = {}; let last = [];
      getDocs(C("gs_users")).then(s => { s.docs.forEach(d => users[d.id] = d.data()); cb(last.map(p => ({ ...p, phone: (users[p.id] || {}).phone }))); }).catch(() => { });
      return watchQ([C("gs_partners")], a => { last = a; cb(a.map(p => ({ ...p, phone: (users[p.id] || {}).phone }))); });
    },
    async listUsers() { const s = await getDocs(C("gs_users")); return sortT(s.docs.map(d => ({ uid: d.id, ...norm(d) }))); },
    async allTxns() { const s = await getDocs(C("gs_txns")); return sortT(s.docs.map(norm)); },
    async setPartner(id, patch) { await updateDoc(D("gs_partners", id), patch); },
    async addBalance(id, amt, note) {
      const bt = writeBatch(fs);
      bt.update(D("gs_partners", id), { wallet: increment(Number(amt)) });
      bt.set(doc(C("gs_txns")), { partnerId: id, amount: Number(amt), type: "credit", note: note || "Wallet recharge", createdAt: serverTimestamp() });
      await bt.commit();
    }
  };
}

/* ---------- state + router ---------- */
let api, U = null, VIEW = null, unsubs = [], installEvt = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installEvt = e; });
const cleanup = () => { unsubs.forEach(f => { try { f(); } catch { } }); unsubs = []; };
const app = () => $("#app");
const role = () => !U ? null : (U.isAdmin && VIEW === "admin") ? "admin" : U.role;
const go = h => { if (location.hash === h) route(); else location.hash = h; };

/* hero: pastel glass skyline. The windows light up once, left to right, then a glass plate holds the words. */
function skyline() {
  let sd = 20241213; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const W = 360, H = 300; let svg = "";
  const layer = (cls, minW, maxW, minH, maxH, lit) => {
    let x = -10;
    while (x < W + 10) {
      const w = Math.round(minW + rnd() * (maxW - minW)), h = Math.round(minH + rnd() * (maxH - minH)), top = H - h;
      svg += `<rect class="${cls}" x="${x}" y="${top}" width="${w}" height="${h + 6}" rx="5"/>`;
      if (lit) for (let cy = top + 14; cy < H - 12; cy += 18) for (let cx = x + 8; cx < x + w - 9; cx += 14) if (rnd() < lit) svg += `<rect class="w" x="${cx}" y="${cy}" width="6" height="9" rx="2" style="animation-delay:${(0.5 + (cx / W) * 1.5 + rnd() * .35).toFixed(2)}s"/>`;
      x += w + (rnd() < .4 ? 4 : 0);
    }
  };
  layer("t1", 28, 44, 120, 215, 0);
  layer("t2", 30, 48, 90, 220, .34);
  layer("t3", 32, 54, 50, 150, .52);
  return `<svg class="sk" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${svg}</svg>`;
}
const hero = inner => `<section class="hero"><div class="sky"></div><i class="sun"></i><i class="o o1"></i><i class="o o2"></i>${skyline()}<div class="plate">${inner}</div></section>`;

function topbar(extra = "") {
  return `<div class="top"><div class="logo"><img src="icon-192.png" alt=""><div>${CFG.brand}<small>${CFG.by}</small></div></div><div class="sp"></div>${api && api.mode === "demo" && !U ? `<span class="chip cyan demo">Demo</span>` : ""}${extra}<button class="chip ibtn lg" id="lgBtn" data-notr aria-label="Language / भाषा">${(LANGS.find(x => x[0] === getLang()) || LANGS[0])[2]}</button><button class="chip ibtn" id="thBtn" aria-label="Day ya night theme">${ic("contrast")}</button><button class="chip ibtn" id="sdBtn" aria-label="Sound on ya off">${ic(sound.on ? "sound" : "soundoff")}</button>${U ? `<button class="chip" id="meBtn" aria-label="Account">${ic("user")}<span class="mn"> ${esc(firstName(U.name) || "Account")}</span></button>` : ""}</div>`;
}
function setNav(items, cur) {
  const n = $("#nav"); if (!items) { n.hidden = true; return; }
  n.hidden = false;
  $("#navIn").innerHTML = `<i class="lens" id="lens"></i>` + items.map(([h, l, i]) => `<a href="${h}" class="${cur === h.split("/")[1] ? "on" : ""}">${ic(i)}${l}</a>`).join("");
  placeLens();
}
function placeLens() {
  const on = document.querySelector("#navIn a.on"), lens = $("#lens"); if (!lens) return;
  if (!on) { lens.style.width = "0"; return; }
  lens.style.width = on.offsetWidth + "px"; lens.style.transform = `translateX(${on.offsetLeft}px)`;
}
addEventListener("resize", placeLens);
const NAVS = {
  customer: [["#/home", "Home", "home"], ["#/props", "Ghar", "grid"], ["#/book", "Services", "wrench"], ["#/legal", "Legal", "stamp"], ["#/bookings", "Bookings", "list"]],
  partner: [["#/leads", "Leads", "bolt"], ["#/jobs", "Mere kaam", "list"], ["#/wallet", "Wallet", "wallet"], ["#/profile", "Profile", "user"]],
  admin: [["#/admin", "Overview", "chart"], ["#/apartners", "Partners", "shield"], ["#/aprops", "Property", "home"], ["#/abookings", "Bookings", "list"]]
};

async function route() {
  cleanup(); window.scrollTo(0, 0);
  document.querySelectorAll(".sheet").forEach(s => s.remove());
  const [, seg, arg0] = (location.hash || "#/").split("/"); const [arg, rq] = String(arg0 || "").split("?");
  if (!U) { setNav(null); return viewLogin(); }
  if (!U.role && !U.isAdmin) { setNav(null); return viewOnboard(); }
  if (U.isAdmin && !U.role) U.role = "customer";
  const r = role();
  const allowed = { customer: ["home", "props", "prop", "book", "bookings", "invoice", "legal", "lnew", "draft"], partner: ["leads", "jobs", "wallet", "profile", "invoice", "draft"], admin: ["admin", "apartners", "aprops", "aprop", "abookings", "invoice", "prop", "draft"] }[r];
  const def = { customer: "home", partner: "leads", admin: "admin" }[r];
  const s = allowed.includes(seg) ? seg : def;
  setNav(NAVS[r], s === "prop" ? (r === "admin" ? "aprops" : "props") : s === "aprop" ? "aprops" : (s === "lnew" || (s === "draft" && r === "customer")) ? "legal" : s === "draft" ? (r === "admin" ? "abookings" : "jobs") : s);
  try { COMM = await api.getComm(); } catch { }
  if (r === "partner" && s !== "profile") { const p = await api.getPartner(); if (!p) { setNav(NAVS.partner, "profile"); return viewPartnerProfile(true); } }
  ({ home: viewHome, props: viewProps, prop: () => viewProp(arg), book: () => viewBook(arg), bookings: viewBookings, invoice: () => viewInvoice(arg), leads: viewLeads, jobs: viewJobs, wallet: viewWallet, profile: () => viewPartnerProfile(false), admin: viewAdmin, apartners: viewAPartners, aprops: viewAProps, aprop: () => viewAProp(arg), abookings: viewABookings, legal: viewLegal, lnew: () => viewLegalNew(arg, new URLSearchParams(rq || "").get("p")), draft: () => viewDraft(arg) })[s]();
}
addEventListener("hashchange", route);
document.addEventListener("click", e => {
  if (e.target.closest("#meBtn")) accountSheet();
  if (e.target.closest("#lgBtn")) langSheet();
  const th = e.target.closest("#thBtn"); if (th) { applyTheme(isDark() ? "light" : "dark"); sfx.pop(); }
  const sd = e.target.closest("#sdBtn"); if (sd) { sound.set(!sound.on); sd.innerHTML = ic(sound.on ? "sound" : "soundoff"); }
  const rb = e.target.closest(".btn"); if (rb && !rb.disabled) { const r = rb.getBoundingClientRect(), z = Math.max(r.width, r.height), sp = document.createElement("span"); sp.className = "rip"; sp.style.cssText = `width:${z}px;height:${z}px;left:${e.clientX - r.left - z / 2}px;top:${e.clientY - r.top - z / 2}px`; rb.appendChild(sp); setTimeout(() => sp.remove(), 650); }
});

function langSheet() {
  sheet(`<div class="row"><h3 class="grow" data-notr>Language · भाषा</h3><button class="btn s" data-close>✕</button></div>
    <div class="lang" data-notr>${LANGS.map(([k, n, s]) => `<button class="lbtn ${k === getLang() ? "on" : ""}" data-l="${k}"><i>${s}</i><b>${n}</b>${k === getLang() ? ic("check") : ""}</button>`).join("")}</div>`, (bx, close) => {
    bx.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { setLang(b.dataset.l); sfx.ok(); close(); route(); });
  });
}

/* ---------- login + onboarding ---------- */
function viewLogin() {
  const demo = api.mode === "demo";
  app().innerHTML = topbar() + `
  ${hero(`<h1>Ghar dhoondo,<br>kaam karwao.</h1><p class="lead soft">Agreement bhi, minutes mein.</p><p class="lead">Rent ya kharid ke liye ghar 3D plan aur video ke saath dekhein. Verified partner bulayein aur rent agreement ka poora draft banwayein.</p>`)}
  <div class="trust"><span class="chip gold">${ic("shield")} Verified</span><span class="chip cyan">${ic("stamp")} Legal draft</span><span class="chip ok">${ic("check")} ${CFG.warrantyDays} din warranty</span></div>
  <div class="glass card">
    ${demo ? `<h3>Demo dekhein (koi login nahi)</h3><p class="mut sm">Har role ka poora app chala kar dekh sakte hain. Data sirf is phone par rehta hai.</p>
      <div class="grid2" style="margin-top:10px">
        <button class="btn pri" data-demo="customer">${ic("user")} Customer</button>
        <button class="btn cy" data-demo="partner">${ic("wrench")} Partner (Plumber)</button>
        <button class="btn" data-demo="electrician">${ic("bolt")} Partner (Electrician)</button>
        <button class="btn" data-demo="lawyer">${ic("scale")} Partner (Lawyer)</button>
        <button class="btn" data-demo="admin">${ic("shield")} Admin</button>
      </div>` : `
      <h3>Login karein</h3><p class="mut sm">Pehli baar? Wahi button se account ban jayega.</p>
      <button class="btn pri full" id="gBtn" style="margin-top:10px">${ic("user")} Google se login</button>
      <div class="mut sm" style="text-align:center;margin:12px 0">ya email se</div>
      <input class="in" id="em" type="email" placeholder="Email" autocomplete="email">
      <input class="in" id="pw" type="password" placeholder="Password (kam se kam 6)" style="margin-top:8px" autocomplete="current-password">
      <div class="grid2" style="margin-top:10px"><button class="btn" id="eIn">Login</button><button class="btn cy" id="eUp">Naya account</button></div>
      <a class="sm" id="fpw" style="display:block;text-align:center;margin-top:10px;cursor:pointer">Password bhool gaye?</a>`}
  </div>
  <div class="foot">${CFG.brand} · ${CFG.by}</div>`;
  app().querySelectorAll("[data-demo]").forEach(b => b.onclick = () => api.demoLogin(b.dataset.demo));
  if (!demo) {
    $("#gBtn").onclick = () => api.signInGoogle().catch(e => toast(errMsg(e)));
    const em = () => $("#em").value.trim(), pw = () => $("#pw").value;
    $("#eIn").onclick = () => api.signInEmail(em(), pw(), false).catch(e => toast(errMsg(e)));
    $("#eUp").onclick = () => api.signInEmail(em(), pw(), true).catch(e => toast(errMsg(e)));
    $("#fpw").onclick = () => em() ? api.resetPw(em()).then(() => toast("Reset link email par bheja.")).catch(e => toast(errMsg(e))) : toast("Pehle email likhein.");
  }
}
function viewOnboard() {
  let r = "customer";
  app().innerHTML = topbar() + `<div class="glass card"><div class="steps"><i class="on"></i><i></i></div>
    <h2 style="margin-top:4px">Aap kaun hain?</h2>
    <div class="seg" id="rs"><button class="on" data-r="customer">Customer</button><button data-r="partner">Partner (kaam dene wala)</button></div>
    <p class="mut sm" id="rh">Ghar dhoondna ya service book karna.</p>
    <label class="f">Poora naam</label><input class="in" id="nm" value="${esc(U.name)}">
    <label class="f">Mobile number (10 digit)</label><input class="in" id="ph" inputmode="numeric" maxlength="10" value="${esc(U.phone)}">
    <label class="f">Shehar</label><input class="in" id="ct" value="${esc(U.city || "Nashik")}">
    <button class="btn pri full" id="go" style="margin-top:16px">Aage badhein</button></div>`;
  $("#rs").onclick = e => { const b = e.target.closest("button"); if (!b) return; r = b.dataset.r; $("#rs").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); $("#rh").textContent = r === "partner" ? "Plumber, electrician, lawyer, loan agent, documentation ya builder. Leads milengi." : "Ghar dhoondna ya service book karna."; };
  $("#go").onclick = async () => {
    const name = $("#nm").value.trim(), phone = $("#ph").value.replace(/\D/g, ""), city = $("#ct").value.trim();
    if (name.length < 2) return toast("Naam likhein."); if (!/^[6-9]\d{9}$/.test(phone)) return toast("Sahi 10 digit mobile number likhein.");
    try { await api.saveProfile({ name, phone, city, role: r }); go(r === "partner" ? "#/profile" : "#/home"); } catch (e) { toast(errMsg(e)); }
  };
}
function accountSheet() {
  sheet(`<div class="row"><div class="av">${ic("user")}</div><div class="grow"><h3>${esc(U.name)}</h3><div class="mut sm">${esc(U.phone)} ${U.email ? "· " + esc(U.email) : api.mode === "demo" ? "· Demo account" : ""}</div></div><button class="btn s" data-close>✕</button></div>
    <div class="row wrap" style="margin-top:12px"><span class="chip">${U.isAdmin ? "Admin" : U.role === "partner" ? "Partner" : "Customer"}</span>${api.mode === "demo" ? '<span class="chip cyan">Demo mode</span>' : ""}</div>
    <div class="swrow" style="margin-top:8px"><div class="grow"><b>Night theme</b><div class="mut sm">Din ya raat ka look</div></div><button class="sw ${isDark() ? "on" : ""}" id="swT" aria-label="Night theme"></button></div>
    <div class="swrow"><div class="grow"><b>Sound effects</b><div class="mut sm">Tap aur success ki awaaz</div></div><button class="sw ${sound.on ? "on" : ""}" id="swS" aria-label="Sound"></button></div>
    ${U.isAdmin ? `<label class="f">App ko is roop mein dekhein</label><div class="seg" id="vs"><button data-v="admin" class="${VIEW === "admin" ? "on" : ""}">Admin panel</button><button data-v="customer" class="${VIEW !== "admin" ? "on" : ""}">Customer app</button></div>` : ""}
    <button class="btn full" id="inst" style="margin-top:14px">${ic("dl2")} App install karein</button>
    <a class="btn full" style="margin-top:10px" href="${waLink(CFG.wa, "Hello, Ghar Saathi app ke baare mein madad chahiye.")}" target="_blank">${ic("wa")} Madad (WhatsApp)</a>
    ${api.mode === "demo" ? `<button class="btn full" id="rst" style="margin-top:10px">Demo data reset</button>` : ""}
    <button class="btn mar full" id="lo" style="margin-top:10px">${ic("out")} Logout</button>`, (bx, close) => {
    bx.querySelector("#lo").onclick = () => { close(); location.hash = "#/"; api.signOut(); };
    const swT = bx.querySelector("#swT"); swT.onclick = () => { applyTheme(isDark() ? "light" : "dark"); swT.classList.toggle("on", isDark()); sfx.pop(); };
    const swS = bx.querySelector("#swS"); swS.onclick = () => { sound.set(!sound.on); swS.classList.toggle("on", sound.on); const b = $("#sdBtn"); if (b) b.innerHTML = ic(sound.on ? "sound" : "soundoff"); };
    const vs = bx.querySelector("#vs"); if (vs) vs.onclick = e => { const b = e.target.closest("button"); if (!b) return; VIEW = b.dataset.v; sessionStorage.setItem("gs_view", VIEW); close(); go(VIEW === "admin" ? "#/admin" : "#/home"); };
    const rst = bx.querySelector("#rst"); if (rst) rst.onclick = async () => { await api.resetDemo(); close(); toast("Demo data naya ho gaya."); route(); };
    bx.querySelector("#inst").onclick = async () => {
      if (installEvt) { installEvt.prompt(); installEvt = null; close(); }
      else if (/iphone|ipad/i.test(navigator.userAgent)) toast("Safari mein Share ⬆ dabayein, phir 'Add to Home Screen'.");
      else if (matchMedia("(display-mode: standalone)").matches) toast("App pehle se install hai.");
      else toast("Chrome menu (⋮) mein 'Install app' / 'Add to Home screen' dabayein.");
    };
  });
}

/* ---------- 2D plan thumbnail + 3D viewer ---------- */
function planOf(p) { if (p.planJson) { try { return JSON.parse(p.planJson); } catch { } } return PLANS[p.plan] || null; }
function drawPlan(cv, plan) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1), W = (r.width || 320), H = (r.height || 150);
  cv.width = W * dpr; cv.height = H * dpr; const g = cv.getContext("2d"); g.scale(dpr, dpr);
  const dk = isDark(), bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, dk ? "#0f1a3a" : "#dbe5ff"); bg.addColorStop(1, dk ? "#1a1f48" : "#efe4ff"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (!plan) return;
  const pad = 16, bp = cv.closest(".pcard") ? 60 : 0, s = Math.min((W - pad * 2) / plan.w, (H - pad * 2 - bp) / plan.h), ox = (W - plan.w * s) / 2, oy = (H - bp - plan.h * s) / 2 + 4;
  plan.rooms.forEach(rm => {
    g.fillStyle = rm.c || "#35607e"; g.globalAlpha = .85; g.fillRect(ox + rm.x * s, oy + rm.y * s, rm.w * s, rm.h * s); g.globalAlpha = 1;
    g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 2.5; g.strokeRect(ox + rm.x * s, oy + rm.y * s, rm.w * s, rm.h * s);
    g.fillStyle = "#fff"; g.shadowColor = "rgba(20,40,110,.45)"; g.shadowBlur = 4; g.font = "600 " + Math.max(9, Math.min(12, rm.w * s / 7)) + "px Outfit,system-ui"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(rm.n, ox + (rm.x + rm.w / 2) * s, oy + (rm.y + rm.h / 2) * s - 6);
    g.fillStyle = "rgba(255,255,255,.8)"; g.font = "10px Outfit,system-ui"; g.fillText(rm.w + "×" + rm.h + " ft", ox + (rm.x + rm.w / 2) * s, oy + (rm.y + rm.h / 2) * s + 8);
  });
}
async function view3D(host, plan) {
  host.innerHTML = '<div style="display:grid;place-items:center;height:100%;color:var(--mut)">3D load ho raha hai…</div>';
  await loadScript("https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js");
  await loadScript("https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js");
  const T = window.THREE; if (!host.isConnected) return; host.innerHTML = "";
  const W = host.clientWidth, H = host.clientHeight;
  const rd = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); rd.setPixelRatio(Math.min(2, devicePixelRatio)); rd.setSize(W, H); rd.shadowMap.enabled = true; host.appendChild(rd.domElement);
  const sc = new T.Scene(); const dk = isDark(), bgc = dk ? 0x0b1330 : 0xe6ecfa; sc.background = new T.Color(bgc); sc.fog = new T.Fog(bgc, 90, 180);
  const cam = new T.PerspectiveCamera(42, W / H, .5, 500);
  const cx = plan.w / 2, cz = plan.h / 2, span = Math.max(plan.w, plan.h);
  cam.position.set(cx + span * .55, span * .95, cz + span * 1.05);
  sc.add(new T.HemisphereLight(0xffffff, dk ? 0x1a2650 : 0xc9d6f5, dk ? .7 : .95));
  const sun = new T.DirectionalLight(0xfff0d8, dk ? .7 : .8); sun.position.set(cx - 30, 60, cz - 20); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60 }); sun.target.position.set(cx, 0, cz); sc.add(sun, sun.target);
  const ground = new T.Mesh(new T.PlaneGeometry(span * 4, span * 4), new T.MeshStandardMaterial({ color: dk ? 0x0e1840 : 0xd6e0f7, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -.05, cz); ground.receiveShadow = true; sc.add(ground);
  const wallM = new T.MeshStandardMaterial({ color: 0xf6f8ff, roughness: .85 }), trim = new T.MeshStandardMaterial({ color: 0x6f8ff7, metalness: .4, roughness: .35 });
  const WH = 3.2, WT = .35;
  const wall = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1); if (len < .2) return;
    const door = len > 7 ? 3 : 0;
    const seg = (a, b) => { const L = (b - a) * len; if (L < .2) return; const t = (a + b) / 2, ry = -Math.atan2(z2 - z1, x2 - x1); const m = new T.Mesh(new T.BoxGeometry(L, WH, WT), wallM); m.position.set(x1 + (x2 - x1) * t, WH / 2, z1 + (z2 - z1) * t); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; sc.add(m); const cap = new T.Mesh(new T.BoxGeometry(L, .12, WT + .05), trim); cap.position.set(m.position.x, WH + .06, m.position.z); cap.rotation.y = ry; sc.add(cap); };
    if (door) { const d = door / len; seg(0, .5 - d / 2); seg(.5 + d / 2, 1); } else seg(0, 1);
  };
  const label = (txt, x, z) => {
    const c = document.createElement("canvas"); c.width = 256; c.height = 64; const g = c.getContext("2d");
    g.fillStyle = "rgba(255,255,255,.88)"; g.beginPath(); if (g.roundRect) g.roundRect(8, 8, 240, 48, 24); else g.rect(8, 8, 240, 48); g.fill();
    g.fillStyle = "#2f55d4"; g.font = "600 26px Outfit,system-ui"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 128, 33);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); s.scale.set(6.4, 1.6, 1); s.position.set(x, WH + 2.2, z); sc.add(s);
  };
  const edges = new Set();
  plan.rooms.forEach(r => {
    const f = new T.Mesh(new T.BoxGeometry(r.w - .05, .1, r.h - .05), new T.MeshStandardMaterial({ color: new T.Color(r.c || "#2b7a99"), roughness: .7 }));
    f.position.set(r.x + r.w / 2, .05, r.y + r.h / 2); f.receiveShadow = true; sc.add(f);
    [[r.x, r.y, r.x + r.w, r.y], [r.x + r.w, r.y, r.x + r.w, r.y + r.h], [r.x, r.y + r.h, r.x + r.w, r.y + r.h], [r.x, r.y, r.x, r.y + r.h]].forEach(e => {
      const k = e.map(v => v.toFixed(1)).join(","); if (edges.has(k)) return; edges.add(k); wall(...e);
    });
    label(r.n, r.x + r.w / 2, r.y + r.h / 2);
  });
  const ctl = new T.OrbitControls(cam, rd.domElement); ctl.target.set(cx, 0, cz); ctl.enableDamping = true; ctl.autoRotate = true; ctl.autoRotateSpeed = .9; ctl.maxPolarAngle = Math.PI / 2.15; ctl.minDistance = span * .5; ctl.maxDistance = span * 2.4;
  rd.domElement.addEventListener("pointerdown", () => ctl.autoRotate = false);
  let alive = true; const loop = () => { if (!alive || !host.isConnected) { rd.dispose(); return; } ctl.update(); rd.render(sc, cam); requestAnimationFrame(loop); }; loop();
  unsubs.push(() => { alive = false; });
}
const ytEmbed = u => { const m = String(u || "").match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/); return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?rel=0&modestbranding=1&playsinline=1` : /^https:\/\//.test(u || "") ? u : ""; };
const model3dEmbed = u => { const s = String(u || ""); const m = s.match(/sketchfab\.com\/3d-models\/[^?#]*?([0-9a-f]{32})/); if (m) return "https://sketchfab.com/models/" + m[1] + "/embed?autostart=1&ui_infos=0&ui_watermark=0"; return /^https:\/\//.test(s) ? s : ""; };

/* ---------- customer ---------- */
function propCard(p) {
  const f = favs().includes(p.id);
  return `<div class="glass pcard" data-p="${esc(p.id)}"><div class="ph">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : `<canvas data-plan="${esc(p.id)}"></canvas>`}
    <span class="chip gold tag">${p.type === "rent" ? "Rent" : "Buy"}</span>${p.model3d || planOf(p) ? `<span class="chip cyan tag2">${ic("cube")} 3D</span>` : ""}<button class="chip ibtn hrt ${f ? "on" : ""}" data-fav="${esc(p.id)}" aria-label="Save">${ic("heart")}</button></div>
    <div class="bd"><div class="row"><div class="price grow">${priceTxt(p)}</div>${p.video ? `<span class="chip cyan">${ic("video")} Video</span>` : ""}</div>
    <h3 style="margin-top:2px">${esc(p.title)}</h3>
    <div class="feat"><span>${ic("pin")}${esc(p.locality)}</span><span>${ic("bed")}${esc(ptLabel(p.bhk))}</span><span>${ic("area")}${esc(p.sqft)} sq ft</span></div></div></div>`;
}
function paintPlans(root, list) {
  root.querySelectorAll("canvas[data-plan]").forEach(cv => { const p = list.find(x => x.id === cv.dataset.plan); drawPlan(cv, p && planOf(p)); });
  root.querySelectorAll("[data-p]").forEach(el => el.onclick = () => go("#/prop/" + el.dataset.p));
  root.querySelectorAll("[data-fav]").forEach(b => b.onclick = e => { e.stopPropagation(); const on = !b.classList.contains("on"); b.classList.toggle("on", on); setFav(b.dataset.fav, on); on ? sfx.ok() : sfx.tap(); });
}
async function viewHome() {
  const dn = (id, cls, icn, t, d) => `<div class="door ${cls}" ${id}><div class="ico">${ic(icn)}</div><b>${t}</b><span>${d}</span></div>`;
  app().innerHTML = topbar() + `
  ${hero(`<div class="hi">Hello</div><h1>${esc(firstName(U.name))}</h1><p class="lead">Ghar, kaam ya agreement. Aaj kya chahiye?</p>`)}
  <div class="doors">
    ${dn('data-go="#/props"', "main span2", "home", "Ghar dekhein", "Rent aur Buy, 3D plan aur video ke saath")}
    ${dn('data-c="plumber"', "", CATS.plumber.ic, CATS.plumber.n, CATS.plumber.d)}
    ${dn('data-c="electrician"', "", CATS.electrician.ic, CATS.electrician.n, CATS.electrician.d)}
    ${dn('data-c="lawyer"', "", CATS.lawyer.ic, CATS.lawyer.n, CATS.lawyer.d)}
    ${dn('data-c="loan_agent"', "", CATS.loan_agent.ic, CATS.loan_agent.n, CATS.loan_agent.d)}
    ${dn('data-c="documentation"', "", CATS.documentation.ic, "Documents", "Registry, 7/12, NOC")}
    ${dn('data-go="#/legal"', "legal span2", "stamp", "Legal documents", "Rent aur Leave & License ka poora draft, fees ke saath")}
  </div>
  <div class="row" style="margin-top:26px"><h2 class="grow" style="margin:0">Naye ghar</h2><a href="#/props" class="sm">Sab dekhein</a></div>
  <div id="hl"><div class="spin"></div></div>
  <div class="glass card row">${ic("lock", "lg")}<div class="sm mut">Aapka number aur address sirf usi partner ko dikhta hai jo aapka kaam accept kare. Kaam ke baad official bill aur ${CFG.warrantyDays} din ki service warranty milti hai.</div></div>`;
  app().querySelectorAll("[data-c]").forEach(t => t.onclick = () => go("#/book/" + t.dataset.c));
  app().querySelectorAll("[data-go]").forEach(t => t.onclick = () => go(t.dataset.go));
  const list = (await api.listProps()).slice(0, 3); const hl = $("#hl"); if (!hl) return;
  hl.innerHTML = list.length ? list.map(propCard).join("") : `<div class="empty glass">${ic("home")}<p>Abhi koi property listed nahi.</p></div>`; paintPlans(hl, list);
}
async function viewProps() {
  const st = JSON.parse(sessionStorage.getItem("gs_pf") || '{"t":"all","q":"","b":"all","o":"new"}'); st.o = st.o || "new";
  app().innerHTML = topbar() + `<h2>Ghar dhoondein</h2>
    <div class="seg" id="ty"><button data-t="all">Sab</button><button data-t="rent">Rent</button><button data-t="buy">Buy</button><button data-t="fav">${ic("heart")} Saved</button></div>
    <div class="row" style="margin-top:10px"><div class="grow" style="position:relative"><input class="in" id="q" placeholder="Area likhein: Deolali, Nashik Road…" value="${esc(st.q)}" style="padding-left:40px"><span style="position:absolute;left:13px;top:15px;color:var(--mut)">${ic("search")}</span></div></div>
    <div class="grid2" style="margin-top:8px"><select class="in" id="bk"><option value="all">Sab type</option>${Object.keys(PT).map(k => `<option value="${k}">${PT[k]}</option>`).join("")}</select>
    <select class="in" id="so"><option value="new">Naye pehle</option><option value="lo">Sasta pehle</option><option value="hi">Mehenga pehle</option></select></div>
    <div id="pl"><div class="spin"></div></div>`;
  const all = await api.listProps(); if (!$("#pl")) return;
  const draw = () => {
    sessionStorage.setItem("gs_pf", JSON.stringify(st));
    $("#ty").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === st.t)); $("#bk").value = st.b; $("#so").value = st.o;
    const q = st.q.toLowerCase().trim(), fv = favs();
    const l = all.filter(p => (st.t === "all" || (st.t === "fav" ? fv.includes(p.id) : p.type === st.t)) && (st.b === "all" || p.bhk === st.b) && (!q || (p.locality + " " + p.title + " " + p.city).toLowerCase().includes(q)));
    l.sort((a, b) => st.o === "lo" ? a.price - b.price : st.o === "hi" ? b.price - a.price : (b.createdAt || 0) - (a.createdAt || 0));
    $("#pl").innerHTML = `<div class="mut sm" style="margin:12px 0 0">${l.length} ghar mile</div>` + (l.length ? l.map(propCard).join("") : `<div class="empty glass">${ic(st.t === "fav" ? "heart" : "search")}<p>${st.t === "fav" ? "Abhi koi ghar save nahi kiya. Card par dil dabayein." : "Is filter mein kuch nahi mila. Area badal kar dekhein."}</p></div>`);
    paintPlans($("#pl"), l);
  };
  $("#ty").onclick = e => { const b = e.target.closest("button"); if (b) { st.t = b.dataset.t; draw(); } };
  $("#q").oninput = e => { st.q = e.target.value; draw(); };
  $("#bk").onchange = e => { st.b = e.target.value; draw(); };
  $("#so").onchange = e => { st.o = e.target.value; draw(); };
  draw();
}
const fr = (a, b, n = "") => `<div class="fr"><span>${a}</span><b>${b}</b>${n ? `<div class="n">${n}</div>` : ""}</div>`;
async function viewProp(id) {
  app().innerHTML = topbar() + '<div class="spin"></div>';
  const p = await api.getProp(id); if (!p) { app().innerHTML = topbar() + `<div class="empty glass">${ic("info")}<p>Property nahi mili.</p></div>`; return; }
  const plan = planOf(p), m3 = model3dEmbed(p.model3d), vid = ytEmbed(p.video), docs = p.docs || DOCS[p.type] || [];
  const done = JSON.parse(localStorage.getItem("gs_docs_" + id) || "[]");
  const amen = String(p.amen || "").split(",").map(x => x.trim()).filter(Boolean), rent = p.type === "rent", dep = p.deposit || p.price * 3;
  const comm = COMM_K.includes(p.bhk), agr = rent ? calcFees("ll", defaultsFor("ll", { rent: p.price, dep, months: 11, city: p.city, ptype: comm ? ({ shop: "Shop", office: "Office", showroom: "Showroom", godown: "Godown" })[p.bhk] : "2BHK" }), COMM) : calcFees("sale", defaultsFor("sale", { price: p.price, token: Math.round(p.price * .05) }), COMM);
  const tenantShare = agr.p2, govt = agr.govt;
  app().innerHTML = topbar() + `<a class="back" onclick="history.back()">${ic("back")} Wapas</a>
    <div class="row wrap"><span class="chip gold">${rent ? "Rent" : "Buy"}</span><span class="chip">${ic("pin")} ${esc(p.locality)}, ${esc(p.city)}</span><span class="grow"></span><button class="chip ibtn hrt ${favs().includes(id) ? "on" : ""}" id="fv" aria-label="Save">${ic("heart")}</button><button class="chip ibtn" id="shr" aria-label="Share">${ic("share")}</button></div>
    <h1>${esc(p.title)}</h1><div class="price" style="font-size:26px">${priceTxt(p)}</div>
    <div class="feat" style="font-size:14px"><span>${ic("bed")}${esc(ptLabel(p.bhk))}</span><span>${ic("area")}${esc(p.sqft)} sq ft</span><span>${esc(p.floor || "")}</span><span>${esc(p.furnish || "")}</span></div>
    ${amen.length ? `<div class="row wrap" style="margin-top:12px;gap:6px">${amen.map(a => `<span class="chip">${esc(a)}</span>`).join("")}</div>` : ""}
    ${p.desc ? `<p class="mut">${esc(p.desc)}</p>` : ""}
    <h2>${ic("cube")} 3D Floor Plan</h2>
    ${m3 ? `<div class="frame"><iframe src="${esc(m3)}" loading="lazy" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe></div>` : plan ? `<div class="frame" id="v3"></div><div class="mut sm" style="margin-top:6px">Ungli se ghumaayein, do ungliyon se zoom karein.</div>` : `<div class="glass empty">3D plan jald aayega.</div>`}
    <h2>${ic("video")} Video Walkthrough</h2>
    ${vid ? `<div class="frame"><iframe src="${esc(vid)}" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` : `<div class="glass card mut sm">Video walkthrough abhi upload nahi hua. Site visit book karein, partner khud dikhayega.</div>`}
    <h2>${ic("wallet")} ${rent ? "Shuru mein kitna lagega" : "Kharidne ka kharcha"}</h2>
    <div class="glass card fee">
      ${rent ? fr("Pehle mahine ka rent", rs(p.price)) + fr("Security deposit (wapas milta hai)", rs(dep), p.deposit ? "" : "Andaza: 3 mahine ka rent. Owner se pakka karein.") + (p.maint ? fr("Society maintenance", rs(p.maint) + "/mahina") : "") + fr("Agreement ke charges (aapka hissa)", rs(tenantShare), `${comm ? "Dukaan / office ka Leave & License, 11 mahine, Maharashtra. GST alag se lag sakta hai. " : "Leave & License, 11 mahine, Maharashtra. "}Stamp duty, registration aur lawyer fee mila kar ${rs(govt + agr.lawyer)}, aadha-aadha.`)
        + `<div class="fr" style="padding-top:14px"><span><b>Andazan total</b></span><b class="price" style="font-size:22px" data-roll="${p.price + dep + tenantShare}">${rs(p.price + dep + tenantShare)}</b></div>`
        : fr("Property ki keemat", priceTxt(p)) + agr.items.filter(i => i.amt != null).map(i => fr(esc(i.n), rs(i.amt), i.lawyerFee ? "" : esc(i.note || ""))).join("") + `<div class="fr" style="padding-top:14px"><span><b>Keemat ke upar kharcha</b></span><b class="price" style="font-size:22px" data-roll="${agr.total}">${rs(agr.total)}</b></div>`}
      <div class="note">${ic("info")}<span>Andaazan raqam hai. Final charges lawyer ya sarkari calculator se confirm hote hain.</span></div>
    </div>
    ${rent ? "" : `<h2>${ic("calc")} EMI calculator</h2><div class="glass card" id="emi">
      <div class="row"><span class="grow mut sm">Loan (keemat ka)</span><b id="e1v"></b></div><input type="range" id="e1" min="10" max="90" step="5" value="80" style="width:100%">
      <div class="row" style="margin-top:8px"><span class="grow mut sm">Byaaj (saalana)</span><b id="e2v"></b></div><input type="range" id="e2" min="6" max="14" step="0.1" value="8.5" style="width:100%">
      <div class="row" style="margin-top:8px"><span class="grow mut sm">Saal</span><b id="e3v"></b></div><input type="range" id="e3" min="5" max="30" step="1" value="20" style="width:100%">
      <div class="est" style="margin-top:14px"><span class="mut">Har mahine ki EMI</span><span class="big" id="emiv"></span><span class="mut">Loan raqam</span><b id="loanv"></b><span class="mut">Kul byaaj</span><b id="intv"></b></div></div>`}
    <h2>${ic("file")} Zaroori Documents Checklist</h2>
    <div class="glass card" id="dc">${docs.map((d, i) => `<label class="check"><input type="checkbox" data-i="${i}" ${done.includes(i) ? "checked" : ""}><span>${esc(d)}</span></label>`).join("")}
      <div class="mut sm" style="margin-top:8px">Tick karke apni taiyari track karein. Documentation ki madad chahiye? <a href="#/book/documentation">Expert bulayein</a></div></div>
    <div class="grid2" style="margin-top:14px"><button class="btn pri" id="sv">${ic("cal")} Site Visit Book</button><button class="btn cy" id="cb">${ic("phone")} Callback</button></div>
    <a class="btn full" style="margin-top:10px" href="#/lnew/${rent ? "ll" : "sale"}?p=${esc(p.id)}">${ic("stamp")} ${rent ? (comm ? "Shop / office rent agreement" : "Rent agreement") : "Sale agreement"} ka draft banwayein</a>
    ${rent ? "" : `<a class="btn full" style="margin-top:10px" href="#/book/loan_agent">${ic("bank")} Home loan ki baat karein</a>`}`;
  $("#dc").onchange = () => { const a = [...$("#dc").querySelectorAll("input:checked")].map(x => +x.dataset.i); localStorage.setItem("gs_docs_" + id, JSON.stringify(a)); };
  $("#fv").onclick = e => { const on = !e.currentTarget.classList.contains("on"); e.currentTarget.classList.toggle("on", on); setFav(id, on); on ? sfx.ok() : sfx.tap(); };
  $("#shr").onclick = async () => { const u = location.href, t = p.title + " · " + priceTxt(p); try { if (navigator.share) { await navigator.share({ title: t, url: u }); return; } await navigator.clipboard.writeText(u); toast("Link copy ho gaya."); } catch { } };
  if (!rent) {
    const emi = () => {
      const pc = +$("#e1").value, rate = +$("#e2").value, yr = +$("#e3").value, loan = Math.round(p.price * pc / 100), r = rate / 1200, n = yr * 12;
      const e = r ? loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : loan / n;
      $("#e1v").textContent = pc + "% · " + priceTxt({ type: "buy", price: loan }); $("#e2v").textContent = rate.toFixed(1) + "%"; $("#e3v").textContent = yr + " saal";
      $("#emiv").textContent = rs(Math.round(e)); $("#loanv").textContent = rs(loan); $("#intv").textContent = rs(Math.round(e * n - loan));
    };
    $("#emi").oninput = emi; emi();
  }
  if (!m3 && plan) view3D($("#v3"), plan).catch(() => { const v = $("#v3"); if (v) { v.innerHTML = `<canvas></canvas>`; drawPlan(v.querySelector("canvas"), plan); } });
  const ask = kind => {
    if (role() === "admin") return toast("Admin view mein booking nahi hoti. Customer app par switch karein.");
    sheet(`<div class="row"><h3 class="grow">${kind === "visit" ? "Site visit book karein" : "Callback mangwayein"}</h3><button class="btn s" data-close>✕</button></div>
      <p class="mut sm">${esc(p.title)} · ${esc(p.locality)}</p>
      <label class="f">Naam</label><input class="in" id="n" value="${esc(U.name)}">
      <label class="f">Mobile</label><input class="in" id="m" inputmode="numeric" maxlength="10" value="${esc(U.phone)}">
      ${kind === "visit" ? `<label class="f">Kab aana chahte hain?</label><input class="in" id="t" type="datetime-local">` : ""}
      <label class="f">Kuch poochna ho (optional)</label><textarea class="in" id="d" placeholder="Jaise: parking hai? Loan chahiye?"></textarea>
      <button class="btn pri full" id="ok" style="margin-top:14px">Request bhejein</button>`, (bx, close) => {
      const t = bx.querySelector("#t"); if (t) { const d = new Date(Date.now() + 864e5); d.setHours(11, 0, 0, 0); t.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); }
      bx.querySelector("#ok").onclick = async e => {
        const name = bx.querySelector("#n").value.trim(), phone = bx.querySelector("#m").value.replace(/\D/g, ""), q = bx.querySelector("#d").value.trim();
        if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) return toast("Naam aur sahi mobile number likhein.");
        e.target.disabled = true;
        try {
          const fees = await api.getFees();
          await api.createBooking({ kind, category: "property", propertyId: p.id, propertyTitle: p.title, targetPartner: p.builderId || "", description: (kind === "visit" ? "Site visit: " : "Callback: ") + p.title + (q ? " · " + q : ""), locality: p.locality, scheduledTime: t ? new Date(t.value).getTime() : Date.now(), leadFee: fees.property }, { name, phone, address: "Property: " + p.title + ", " + p.locality });
          close(); celebrate("Request chali gayi", "Partner jald call karega."); go("#/bookings");
        } catch (er) { e.target.disabled = false; toast(errMsg(er)); }
      };
    });
  };
  $("#sv").onclick = () => ask("visit"); $("#cb").onclick = () => ask("callback");
}
function viewBook(pre) {
  const st = { cat: CATS[pre] && !CATS[pre].hidden ? pre : null, pk: null, est: 0 }; st.step = st.cat ? 2 : 1;
  const fmtEst = () => st.est > 0 ? `<span class="mut">Andazan kharcha</span><span class="big">${rs(st.est)}</span><span class="mut sm" style="grid-column:1/-1">Final rate partner dekh kar batayega. Platform ka koi extra charge aap par nahi.</span>` : `<span class="mut sm" style="grid-column:1/-1">Ek package chunein ya apna budget likhein.</span>`;
  const draw = () => {
    app().innerHTML = topbar() + `<h2>Service book karein</h2><div class="steps">${[1, 2, 3].map(i => `<i class="${i <= st.step ? "on" : ""}"></i>`).join("")}</div>` + (
      st.step === 1 ? `<p class="mut">Kis kaam ke liye partner chahiye?</p><div class="catpick">${SERVICE_CATS.map(k => `<button data-k="${k}" class="${st.cat === k ? "on" : ""}">${ic(CATS[k].ic, "lg")}${CATS[k].n}</button>`).join("")}</div>`
        : st.step === 2 ? `<div class="glass card"><div class="row"><div class="av">${ic(CATS[st.cat].ic)}</div><div class="grow"><h3>${CATS[st.cat].n}</h3><div class="mut sm">${CATS[st.cat].d}</div></div><button class="btn s" id="chg">Badlein</button></div>
          <label class="f">Kaunsa kaam?</label>
          ${(PACKS[st.cat] || []).concat([CUSTOM_PACK]).map(k => `<button class="pack ${st.pk === k.id ? "on" : ""}" data-pk="${k.id}"><span class="rd"></span><span class="grow"><b>${k.n}</b><div class="mut sm">${k.d}</div></span>${k.p ? `<span class="pp">${rs(k.p)}</span>` : ""}</button>`).join("")}
          <div id="cu" style="display:${st.pk === "custom" ? "block" : "none"}"><label class="f">Aapka budget (₹, kam se kam 100)</label><input class="in" id="ce" type="number" inputmode="numeric" min="100" value="${st.pk === "custom" && st.est ? st.est : ""}"></div>
          <div class="est" id="es">${fmtEst()}</div>
          <label class="f">Kya problem hai?</label><textarea class="in" id="ds" placeholder="Jaise: kitchen sink se paani tapak raha hai">${esc(st.ds || "")}</textarea>
          <label class="f">Area / locality</label><input class="in" id="lc" placeholder="Deolali Camp, Nashik Road…" value="${esc(st.lc || "")}">
          <label class="f">Kab chahiye?</label><input class="in" id="tm" type="datetime-local" value="${esc(st.tm || "")}">
          <button class="btn pri full" id="nx" style="margin-top:14px">Aage</button></div>`
          : `<div class="glass card"><h3>Contact details</h3><p class="mut sm">${ic("lock")} Yeh details sirf us partner ko dikhengi jo kaam accept karega.</p>
          <label class="f">Naam</label><input class="in" id="nm" value="${esc(st.nm || U.name)}">
          <label class="f">Mobile</label><input class="in" id="ph" inputmode="numeric" maxlength="10" value="${esc(st.ph || U.phone)}">
          <label class="f">Poora address</label><textarea class="in" id="ad" placeholder="Flat/ghar no., building, landmark">${esc(st.ad || "")}</textarea>
          <div class="est"><span class="mut">${CATS[st.cat].n} · ${esc(st.lc)}</span><span class="big">${rs(st.est)}</span><span class="mut sm" style="grid-column:1/-1">${when(new Date(st.tm).getTime())} · ${esc(st.ds)}</span></div>
          <div class="grid2" style="margin-top:14px"><button class="btn" id="bk2">Wapas</button><button class="btn pri" id="cf">Booking confirm</button></div></div>`);
    if (st.step === 1) app().querySelectorAll("[data-k]").forEach(b => b.onclick = () => { st.cat = b.dataset.k; st.pk = null; st.est = 0; st.step = 2; draw(); });
    if (st.step === 2) {
      if (!st.tm) { const d = new Date(Date.now() + 2 * 36e5); d.setMinutes(0, 0, 0); if (d.getHours() < 9) d.setHours(10); else if (d.getHours() > 20) { d.setDate(d.getDate() + 1); d.setHours(10); } st.tm = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); $("#tm").value = st.tm; }
      $("#chg").onclick = () => { st.step = 1; draw(); };
      app().querySelectorAll("[data-pk]").forEach(b => b.onclick = () => {
        st.pk = b.dataset.pk; const pk = (PACKS[st.cat] || []).find(x => x.id === st.pk); st.est = pk ? pk.p : (+$("#ce").value || 0);
        app().querySelectorAll("[data-pk]").forEach(x => x.classList.toggle("on", x === b)); $("#cu").style.display = st.pk === "custom" ? "block" : "none"; $("#es").innerHTML = fmtEst();
      });
      $("#ce").oninput = e => { st.est = Math.round(+e.target.value || 0); $("#es").innerHTML = fmtEst(); };
      $("#nx").onclick = () => { st.ds = $("#ds").value.trim(); st.lc = $("#lc").value.trim(); st.tm = $("#tm").value; if (!st.pk) return toast("Pehle kaam chunein."); if (st.pk === "custom" && st.est < 100) return toast("Budget kam se kam ₹100 likhein."); if (st.ds.length < 5) return toast("Problem thoda detail mein likhein."); if (st.lc.length < 2) return toast("Area likhein."); if (!st.tm) return toast("Time chunein."); st.step = 3; draw(); };
    }
    if (st.step === 3) {
      $("#bk2").onclick = () => { st.nm = $("#nm").value; st.ph = $("#ph").value; st.ad = $("#ad").value; st.step = 2; draw(); };
      $("#cf").onclick = async e => {
        const name = $("#nm").value.trim(), phone = $("#ph").value.replace(/\D/g, ""), address = $("#ad").value.trim();
        if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) return toast("Naam aur sahi mobile number likhein."); if (address.length < 6) return toast("Address likhein.");
        e.target.disabled = true;
        try {
          const pk = (PACKS[st.cat] || []).find(x => x.id === st.pk);
          await api.createBooking({ kind: "service", category: st.cat, description: (pk ? pk.n + ": " : "") + st.ds, locality: st.lc, scheduledTime: new Date(st.tm).getTime(), pack: st.pk, est: st.est, leadFee: commission(st.est, COMM), targetPartner: "" }, { name, phone, address });
          celebrate("Booking ho gayi", "Partner milte hi update milega."); go("#/bookings");
        } catch (er) { e.target.disabled = false; toast(errMsg(er)); }
      };
    }
  };
  draw();
}
const bookingTitle = b => b.kind === "legal" ? ((LEGAL[b.docType] || {}).name || "Legal") + " draft" : b.category === "property" ? (b.kind === "visit" ? "Site visit" : "Callback") : (CATS[b.category] || {}).n || b.category;
const bIcon = b => b.kind === "legal" ? "stamp" : b.category === "property" ? "home" : (CATS[b.category] || CATS.plumber).ic;
const legalTl = b => { const i = Math.max(0, LSTEPS.findIndex(x => x[0] === (b.legalStatus || "sent"))); return `<div class="tl">${LSTEPS.map(([k, l], n) => `<div class="${n <= i ? "d" : ""}">${l}</div>`).join("")}</div>`; };
function viewBookings() {
  app().innerHTML = topbar() + `<h2>Meri bookings</h2><div id="bl"><div class="spin"></div></div>`;
  unsubs.push(api.watchMyBookings(list => {
    const bl = $("#bl"); if (!bl) return;
    bl.innerHTML = list.length ? list.map(b => { const [sl, sc] = STATUS[b.status] || [b.status, ""]; return `<div class="glass" style="padding:14px;margin:10px 0">
      <div class="row"><div class="av">${ic(bIcon(b))}</div><div class="grow"><h3>${esc(bookingTitle(b))}</h3><div class="mut sm">${ic("cal")} ${when(b.scheduledTime)} · ${esc(b.locality)}</div></div><span class="chip ${sc}">${sl}</span></div>
      <p class="sm" style="margin:8px 0 0">${esc(b.description)}</p>
      ${b.est ? `<div class="mut sm" style="margin-top:4px">Andazan kharcha: <b>${rs(b.est)}</b></div>` : ""}
      ${b.kind === "legal" ? legalTl(b) + (b.legalNote ? `<div class="note">${ic("info")}<span>${esc(b.legalNote)}</span></div>` : "") + `<a class="btn s cy" style="margin-top:8px" href="#/draft/${b.id}">${ic("file")} Draft dekhein</a>` : ""}
      ${b.status === "pending" ? `<div class="lock">${ic("info")} ${b.kind === "legal" ? "Lawyer dhoonda ja raha hai. Accept hote hi aapka draft unhe dikh jayega." : "Partner dhoonda ja raha hai. Accept hote hi yahan naam aur number aa jayega."}</div><button class="btn s" data-x="${b.id}" style="margin-top:8px">Cancel</button>` : ""}
      ${b.status === "accepted" ? `<div class="unl row"><div class="grow"><b>${esc(b.partnerName)}</b><div class="mut sm">${b.kind === "legal" ? "Aapka lawyer" : "Aapka partner"}</div></div>${b.partnerPhone ? `<a class="btn s pri" href="tel:${esc(b.partnerPhone)}">${ic("phone")} Call</a>` : ""}</div>` : ""}
      ${b.status === "completed" ? `<div class="row wrap" style="margin-top:10px"><span class="warranty">${ic("shield")} ${CFG.warrantyDays}-Day Service Warranty</span><a class="btn s cy" href="#/invoice/${b.id}">${ic("file")} Bill dekhein</a></div>` : ""}
    </div>`; }).join("") : `<div class="empty glass">${ic("list")}<p>Abhi koi booking nahi.</p><a class="btn pri" href="#/book">Service book karein</a></div>`;
    bl.querySelectorAll("[data-x]").forEach(x => x.onclick = () => api.cancelBooking(x.dataset.x).then(() => toast("Booking cancel ho gayi.")).catch(e => toast(errMsg(e))));
  }));
}

/* ---------- invoice + PDF ---------- */
async function viewInvoice(id) {
  app().innerHTML = topbar() + '<div class="spin"></div>';
  let inv; try { inv = await api.getInvoice(id); } catch { inv = null; }
  if (!inv) { app().innerHTML = topbar() + `<div class="empty glass">${ic("file")}<p>Bill nahi mila.</p></div>`; return; }
  const till = inv.createdAt + inv.warrantyDays * 864e5, active = Date.now() < till;
  app().innerHTML = topbar() + `<a class="back" onclick="history.back()">${ic("back")} Wapas</a>
    <div class="glass card" style="padding:20px">
      <div class="row"><img src="icon-192.png" style="width:44px;height:44px;border-radius:12px" alt=""><div class="grow"><h3 style="margin:0">${CFG.brand}</h3><div class="mut sm">${CFG.by}</div></div><div style="text-align:right"><div class="mut sm">Invoice</div><b>${esc(inv.number)}</b></div></div>
      <div class="grid2 sm" style="margin-top:16px"><div><div class="mut">Tareekh</div>${day(inv.createdAt)}</div><div><div class="mut">Service</div>${esc((CATS[inv.category] || {}).n || "Property")}</div><div><div class="mut">Customer</div>${esc(inv.customerName)}</div><div><div class="mut">Partner</div>${esc(inv.partnerName)}</div></div>
      <p class="sm" style="margin:14px 0 0"><span class="mut">Kaam:</span> ${esc(inv.description)}${inv.note ? `<br><span class="mut">Note:</span> ${esc(inv.note)}` : ""}</p>
      <div class="row" style="margin-top:16px;padding-top:12px;border-top:1px solid var(--line)"><div class="grow mut">Kul rakam</div><div class="price" style="font-size:26px">${rs(inv.amount)}</div></div>
      <div style="margin-top:12px"><span class="warranty">${ic("shield")} ${inv.warrantyDays}-Day Service Warranty · ${active ? "valid till " + day(till) : "khatam " + day(till)}</span></div>
    </div>
    <div class="grid2"><button class="btn pri" id="pdf">${ic("dl")} PDF download</button><button class="btn cy" id="shr">${ic("wa")} WhatsApp share</button></div>
    ${role() === "customer" && active ? `<a class="btn full" style="margin-top:10px" href="${waLink(CFG.wa, `Warranty claim: Invoice ${inv.number}, ${(CATS[inv.category] || {}).n || ""}. Masla: `)}" target="_blank">${ic("shield")} Warranty claim karein</a>` : ""}`;
  $("#pdf").onclick = async () => { try { const f = await invoicePDF(inv); await deliverFile(f); } catch (e) { toast("PDF nahi bana: " + errMsg(e)); } };
  $("#shr").onclick = async () => {
    try { const f = await invoicePDF(inv); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: "Invoice " + inv.number, text: `${CFG.brand} invoice ${inv.number}` }); return; } } catch { }
    open(waLink("", `${CFG.brand} Invoice ${inv.number}\nService: ${(CATS[inv.category] || {}).n || ""}\nAmount: ${rs(inv.amount)}\nWarranty: ${inv.warrantyDays} din (valid till ${day(till)})\nPartner: ${inv.partnerName}`), "_blank");
  };
}
async function invoicePDF(inv) {
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const { jsPDF } = window.jspdf, d = new jsPDF({ unit: "pt", format: "a4" }), W = 595;
  const logo = await new Promise(ok => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = c.height = 128; c.getContext("2d").drawImage(i, 0, 0, 128, 128); ok(c.toDataURL("image/png")); }; i.onerror = () => ok(null); i.src = "icon-192.png"; });
  const money = n => "Rs. " + Number(n).toLocaleString("en-IN");
  d.setFillColor(232, 237, 247); d.rect(0, 0, W, 120, "F"); d.setFillColor(74, 116, 245); d.rect(0, 120, W, 4, "F");
  if (logo) d.addImage(logo, "PNG", 40, 32, 56, 56);
  d.setTextColor(47, 85, 212); d.setFont("helvetica", "bold"); d.setFontSize(24); d.text(CFG.brand, 110, 62);
  d.setTextColor(90, 103, 133); d.setFont("helvetica", "normal"); d.setFontSize(10); d.text(CFG.by + "  |  +91 92725 27913", 110, 80);
  d.setTextColor(15, 26, 51); d.setFont("helvetica", "bold"); d.setFontSize(13); d.text("SERVICE INVOICE", W - 40, 52, { align: "right" });
  d.setFont("helvetica", "normal"); d.setFontSize(11); d.text("No. " + inv.number, W - 40, 70, { align: "right" }); d.text("Date: " + day(inv.createdAt), W - 40, 86, { align: "right" });
  let y = 170;
  const kv = (k, v, x) => { d.setFont("helvetica", "normal"); d.setFontSize(9); d.setTextColor(120, 110, 105); d.text(k.toUpperCase(), x, y); d.setFont("helvetica", "bold"); d.setFontSize(12); d.setTextColor(30, 24, 26); d.text(String(v || "-"), x, y + 16); };
  kv("Billed to", inv.customerName, 40); kv("Service partner", inv.partnerName, 300); y += 46;
  kv("Service", (CATS[inv.category] || {}).n || "Property", 40); kv("Partner phone", inv.partnerPhone, 300); y += 60;
  d.setFillColor(232, 237, 247); d.rect(40, y, W - 80, 28, "F"); d.setTextColor(30, 24, 26); d.setFontSize(10); d.setFont("helvetica", "bold"); d.text("Description", 52, y + 18); d.text("Amount", W - 52, y + 18, { align: "right" }); y += 46;
  d.setFont("helvetica", "normal"); d.setFontSize(11); const lines = d.splitTextToSize(inv.description + (inv.note ? "\nWork done: " + inv.note : ""), 360); d.text(lines, 52, y); d.text(money(inv.amount), W - 52, y, { align: "right" }); y += lines.length * 14 + 20;
  d.setDrawColor(74, 116, 245); d.setLineWidth(1); d.line(40, y, W - 40, y); y += 26;
  d.setFont("helvetica", "bold"); d.setFontSize(15); d.text("Total", 52, y); d.text(money(inv.amount), W - 52, y, { align: "right" }); y += 46;
  const till = inv.createdAt + inv.warrantyDays * 864e5;
  d.setFillColor(225, 247, 236); d.setDrawColor(60, 180, 120); d.roundedRect(40, y, W - 80, 68, 10, 10, "FD");
  d.setTextColor(20, 110, 70); d.setFont("helvetica", "bold"); d.setFontSize(15); d.text(inv.warrantyDays + "-DAY SERVICE WARRANTY", 60, y + 28);
  d.setFont("helvetica", "normal"); d.setFontSize(10); d.text("Valid till " + day(till) + ". Agar isi kaam mein dobara problem ho to WhatsApp +91 92725 27913 par invoice number ke saath batayein.", 60, y + 46, { maxWidth: W - 120 });
  y += 104; d.setTextColor(140, 130, 125); d.setFontSize(9);
  d.text("Yeh bill Ghar Saathi platform par record hai. Invoice number " + inv.number + " se app mein verify karein.", 40, y, { maxWidth: W - 80 });
  d.text("Thank you for choosing Ghar Saathi", W / 2, 800, { align: "center" });
  return new File([d.output("blob")], `GharSaathi-${inv.number}.pdf`, { type: "application/pdf" });
}

/* ---------- partner ---------- */
async function viewPartnerProfile(first) {
  const p = await api.getPartner();
  let cat = p ? p.category : null;
  const C = p ? (CATS[p.category] || CATS.plumber) : null;
  app().innerHTML = topbar() + `<h2>${first ? "Partner profile banayein" : "Meri profile"}</h2>
    ${p ? `<div class="glass card row"><div class="av">${ic(C.ic)}</div><div class="grow"><h3>${esc(p.name)}</h3><div class="mut sm">${C.n} · ${esc(p.area)}</div></div>${p.blocked ? '<span class="chip bad">Blocked</span>' : p.verified ? `<span class="chip ok">${ic("check")} Verified</span>` : '<span class="chip warn">Verification baaki</span>'}</div>
      ${!p.verified ? `<div class="glass card sm">${ic("info")} Admin aapki profile check karke verify karega. Jaldi ke liye ID proof aur kaam ki photos WhatsApp karein.<a class="btn cy full" style="margin-top:10px" href="${waLink(CFG.wa, `Ghar Saathi partner verification: ${p.name}, ${C.n}, ${U.phone}`)}" target="_blank">${ic("wa")} Verification ke liye WhatsApp</a></div>` : ""}
      ${p.introVideo ? `<div class="frame"><iframe src="${esc(ytEmbed(p.introVideo))}" loading="lazy" allowfullscreen></iframe></div>` : ""}` : `<p class="mut">Aap kis kaam ke expert hain?</p><div class="catpick" id="cp">${Object.keys(CATS).map(k => `<button data-k="${k}">${ic(CATS[k].ic, "lg")}${CATS[k].n}</button>`).join("")}</div>`}
    <div class="glass card"><label class="f">Business / poora naam</label><input class="in" id="nm" value="${esc(p ? p.name : U.name)}">
    <label class="f">Kin areas mein kaam karte hain?</label><input class="in" id="ar" placeholder="Deolali Camp, Nashik Road" value="${esc(p ? p.area : "")}">
    <label class="f">Apne baare mein (tajurba, khaas kaam)</label><textarea class="in" id="bi">${esc(p ? p.bio : "")}</textarea>
    <button class="btn pri full" id="sv" style="margin-top:14px">${p ? "Save" : "Profile banayein"}</button></div>`;
  const cp = $("#cp"); if (cp) cp.onclick = e => { const b = e.target.closest("button"); if (!b) return; cat = b.dataset.k; cp.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
  $("#sv").onclick = async () => {
    const d = { category: cat, name: $("#nm").value.trim(), area: $("#ar").value.trim(), bio: $("#bi").value.trim() };
    if (!d.category) return toast("Apna kaam chunein."); if (d.name.length < 2 || d.area.length < 2) return toast("Naam aur area likhein.");
    try { await api.savePartner(d); toast("Profile save ho gayi."); setNav(NAVS.partner, "profile"); viewPartnerProfile(false); } catch (e) { toast(errMsg(e)); }
  };
}
function leadCard(b) {
  const net = b.est ? b.est - b.leadFee : 0;
  return `<div class="glass" style="padding:14px;margin:10px 0"><div class="row"><div class="av">${ic(bIcon(b))}</div><div class="grow"><h3>${esc(bookingTitle(b))}${b.kind === "legal" ? "" : " · " + esc(b.customerName)}</h3><div class="mut sm">${ic("pin")} ${esc(b.locality)} · ${ic("cal")} ${when(b.scheduledTime)}</div></div><span class="chip gold">${rs(b.leadFee)}</span></div>
    <p class="sm" style="margin:8px 0 0">${esc(b.description)}</p>
    ${b.est ? `<div class="est"><span class="mut">Job ka andaza</span><b>${rs(b.est)}</b><span class="mut">Hamara commission (${commissionNote(b.est, COMM)})</span><b>${rs(b.leadFee)}</b><span class="mut">Aapki andazan kamai</span><b style="color:var(--ok)">${rs(net)}</b></div>` : ""}
    <div class="lock">${ic("lock")} Customer ka number aur poora address accept karne ke baad hi dikhega.</div>
    <button class="btn pri full" data-a="${b.id}" style="margin-top:10px">${ic("unlock")} Accept & Unlock · ${rs(b.leadFee)} wallet se</button></div>`;
}
function viewLeads() {
  app().innerHTML = topbar(`<a class="chip gold" href="#/wallet" id="wb">${ic("wallet")} …</a>`) + `<h2>Nayi leads</h2><p class="mut sm" style="margin-top:-4px">Sirf aapki category ki leads. Real-time update.</p><div id="ll"><div class="spin"></div></div>`;
  let P = null, L = [];
  const draw = () => {
    const ll = $("#ll"); if (!P || !ll) return;
    $("#wb").innerHTML = ic("wallet") + " " + rs(P.wallet);
    if (P.blocked) { ll.innerHTML = `<div class="empty glass">${ic("lock")}<p>Aapka account abhi block hai. Admin se baat karein.</p></div>`; return; }
    if (!P.verified) { ll.innerHTML = `<div class="empty glass">${ic("shield")}<p>Verification ke baad leads dikhengi.</p><a class="btn pri" href="#/profile">Profile dekhein</a></div>`; return; }
    ll.innerHTML = L.length ? L.map(leadCard).join("") : `<div class="empty glass">${ic("bolt")}<p>Abhi koi nayi lead nahi. Nayi aate hi yahan dikhegi.</p></div>`;
    ll.querySelectorAll("[data-a]").forEach(btn => btn.onclick = () => accept(btn));
  };
  const accept = async btn => {
    const b = L.find(x => x.id === btn.dataset.a); btn.disabled = true;
    try {
      const c = await api.acceptLead(b.id);
      sfx.unlock(); burst(innerWidth / 2, innerHeight * .35, 16);
      sheet(`<div style="text-align:center"><div class="av" style="margin:0 auto;color:var(--ok)">${ic("unlock")}</div><h2 style="justify-content:center">Lead unlock ho gayi</h2><p class="mut sm">${rs(b.leadFee)} wallet se kata.</p></div>
        <div class="unl"><b>${esc(c.name)}</b><div>${esc(c.phone)}</div><div class="mut sm">${esc(c.address)}</div></div>
        <div class="grid2" style="margin-top:14px"><a class="btn pri" href="tel:${esc(c.phone)}">${ic("phone")} Call</a><a class="btn cy" href="${waLink("91" + c.phone, `Hello ${firstName(c.name)}, main ${P.name}, Ghar Saathi se. Aapke ${bookingTitle(b)} ke kaam ke liye.`)}" target="_blank">${ic("wa")} WhatsApp</a></div>
        ${b.kind === "legal" ? `<a class="btn cy full" data-close style="margin-top:10px" href="#/draft/${b.id}">${ic("file")} Draft dekhein</a>` : ""}
        <a class="btn full" data-close style="margin-top:10px" href="#/jobs">Mere kaam mein dekhein</a>`);
    } catch (e) {
      btn.disabled = false;
      if (e.message === "WALLET") sheet(`<h2>Wallet mein balance kam hai</h2><p class="mut">Is lead ke liye ${rs(b.leadFee)} chahiye. Aapke paas ${rs(P.wallet)} hai.</p><a class="btn pri full" href="#/wallet" data-close>${ic("wallet")} Wallet recharge</a>`);
      else toast(errMsg(e));
    }
  };
  unsubs.push(api.watchPartner(p => { P = p; draw(); }));
  unsubs.push(api.watchLeads(l => { L = l; draw(); }));
}
function viewJobs() {
  app().innerHTML = topbar() + `<h2>Mere kaam</h2><div class="tabs" id="jt"><button data-s="accepted" class="on">Chal rahe</button><button data-s="completed">Pure hue</button></div><div id="jl"><div class="spin"></div></div>`;
  let S = "accepted", L = [];
  const draw = () => {
    const jl = $("#jl"); if (!jl) return;
    $("#jt").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.s === S));
    const l = L.filter(b => b.status === S);
    jl.innerHTML = l.length ? l.map(b => `<div class="glass" style="padding:14px;margin:10px 0"><div class="row"><div class="av">${ic(bIcon(b))}</div><div class="grow"><h3>${esc(bookingTitle(b))}</h3><div class="mut sm">${ic("cal")} ${when(b.scheduledTime)} · ${esc(b.locality)}</div></div><span class="chip ${STATUS[b.status][1]}">${STATUS[b.status][0]}</span></div>
      <p class="sm" style="margin:8px 0 0">${esc(b.description)}</p><div class="unl" data-c="${b.id}"><span class="mut sm">Contact load ho raha hai…</span></div>
      ${b.kind === "legal" ? `${legalTl(b)}<div class="row wrap" style="gap:6px;margin-top:8px">${LSTEPS.slice(1).map(([k, l]) => `<button class="btn s ${b.legalStatus === k ? "pri" : ""}" data-ls="${b.id}|${k}">${l}</button>`).join("")}</div><a class="btn s cy" style="margin-top:8px" href="#/draft/${b.id}">${ic("file")} Draft dekhein</a>` : ""}
      ${b.status === "accepted" ? `<button class="btn pri full" data-bill="${b.id}" style="margin-top:10px">${ic("file")} Generate Official Bill</button>` : `<a class="btn s cy" style="margin-top:10px" href="#/invoice/${b.id}">${ic("file")} Bill dekhein</a>`}</div>`).join("")
      : `<div class="empty glass">${ic("list")}<p>${S === "accepted" ? "Koi chalta kaam nahi. Leads tab se kaam lein." : "Abhi tak koi kaam pura nahi hua."}</p></div>`;
    jl.querySelectorAll("[data-c]").forEach(async el => { try { const c = await api.getContact(el.dataset.c); el.innerHTML = `<div class="row"><div class="grow"><b>${esc(c.name)}</b> · ${esc(c.phone)}<div class="mut sm">${esc(c.address)}</div></div><a class="btn s pri" href="tel:${esc(c.phone)}">${ic("phone")}</a></div>`; } catch { el.innerHTML = '<span class="mut sm">Contact nahi mila</span>'; } });
    jl.querySelectorAll("[data-ls]").forEach(btn => btn.onclick = async () => { const [id, k] = btn.dataset.ls.split("|"); try { await api.setLegalStatus(id, k, ""); sfx.ok(); toast("Status update ho gaya."); } catch (e) { toast(errMsg(e)); } });
    jl.querySelectorAll("[data-bill]").forEach(btn => btn.onclick = () => billSheet(L.find(x => x.id === btn.dataset.bill)));
  };
  $("#jt").onclick = e => { const b = e.target.closest("button"); if (b) { S = b.dataset.s; draw(); } };
  unsubs.push(api.watchJobs(l => { L = l; draw(); }));
}
function billSheet(b) {
  sheet(`<div class="row"><h3 class="grow">Official bill banayein</h3><button class="btn s" data-close>✕</button></div><p class="mut sm">${esc(bookingTitle(b))} · ${esc(b.description)}</p>
    <label class="f">Final amount (₹)</label><input class="in" id="am" type="number" inputmode="numeric" min="1" placeholder="Jaise 650">
    <label class="f">Kya kaam kiya (optional)</label><textarea class="in" id="nt" placeholder="Jaise: naya nal aur pipe joint"></textarea>
    <div class="sm mut" style="margin-top:8px">${ic("shield")} Bill ke saath customer ko ${CFG.warrantyDays} din ki service warranty milegi.</div>
    <button class="btn pri full" id="mk" style="margin-top:14px">Bill banayein & kaam pura karein</button>`, (bx, close) => {
    bx.querySelector("#mk").onclick = async e => {
      const am = Number(bx.querySelector("#am").value); if (!(am > 0 && am < 1e7)) return toast("Sahi amount likhein.");
      e.target.disabled = true;
      try { const inv = await api.createInvoice(b.id, Math.round(am), bx.querySelector("#nt").value.trim()); close(); toast("Bill ban gaya: " + inv.number); go("#/invoice/" + b.id); }
      catch (er) { e.target.disabled = false; toast(errMsg(er)); }
    };
  });
}
function viewWallet() {
  app().innerHTML = topbar() + `<div class="glass card" style="padding:20px"><div class="mut sm">Wallet balance</div><div class="price" style="font-size:38px" id="bal">…</div><p class="mut sm" style="margin:0">Har lead accept karne par commission isi se katta hai.<span id="fee"></span></p>
    <div class="grid2" style="margin-top:14px">${[200, 500, 1000, 2000].map(a => `<button class="btn ${a === 500 ? "pri" : ""}" data-r="${a}">${rs(a)}</button>`).join("")}</div>
    <p class="sm mut" style="margin:10px 0 0">Amount dabane par WhatsApp khulega. UPI se payment bhej kar screenshot bhejein, admin wallet mein jod dega.</p></div>
    <h2>Hisaab</h2><div id="tl"><div class="spin"></div></div>`;
  api.getFees().then(f => unsubs.push(api.watchPartner(p => { const e = $("#fee"); if (!p || !e) return; const c = COMM, lo = c.fixed[0], hi = c.fixed[c.fixed.length - 1]; e.textContent = p.category === "builder" ? " Property lead: " + rs(f.property) + "." : ` Chhote kaam (${rs(hi[0])} tak): ${rs(lo[1])} se ${rs(hi[1])} flat. Usse bade kaam: ${c.pct[c.pct.length - 1][1]} se ${c.pct[0][1]}%.`; })));
  unsubs.push(api.watchPartner(p => { const e = $("#bal"); if (p && e) e.textContent = rs(p.wallet); }));
  app().querySelectorAll("[data-r]").forEach(a => a.onclick = () => open(waLink(CFG.wa, `Ghar Saathi wallet recharge: ${rs(a.dataset.r)}\nPartner: ${U.name} (${U.phone})\nUPI payment ka screenshot bhej raha hoon.`), "_blank"));
  unsubs.push(api.watchTxns(l => {
    const tl = $("#tl"); if (!tl) return;
    tl.innerHTML = l.length ? `<div class="glass" style="padding:4px 14px">${l.map(t => `<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="av" style="width:36px;height:36px;${t.type === "credit" ? "color:var(--ok);background:rgba(60,207,142,.12)" : ""}">${ic(t.type === "credit" ? "plus" : "unlock")}</div><div class="grow"><div>${esc(t.note || (t.type === "credit" ? "Recharge" : "Lead unlock"))}</div><div class="mut sm">${when(t.createdAt)}</div></div><b style="color:${t.type === "credit" ? "var(--ok)" : "var(--txt)"}">${t.type === "credit" ? "+" : "−"}${rs(t.amount)}</b></div>`).join("")}</div>` : `<div class="empty glass">${ic("wallet")}<p>Abhi koi transaction nahi.</p></div>`;
  }));
}

/* ---------- admin ---------- */
function adminGuard() { if (!U.isAdmin) { go("#/"); return false; } return true; }
async function viewAdmin() {
  if (!adminGuard()) return;
  app().innerHTML = topbar(`<span class="chip cyan">Admin</span>`) + `<h2>Overview</h2><div class="grid2" id="k"><div class="spin"></div></div>
    <h2>${ic("wallet")} Commission (partner se)</h2><div class="glass card" id="fz"><div class="spin"></div></div>`;
  const [users, txns, fees, props, comm] = await Promise.all([api.listUsers().catch(() => []), api.allTxns().catch(() => []), api.getFees(), api.listAllProps().catch(() => []), api.getComm().catch(() => mergeComm(null))]);
  if (!$("#k")) return;
  let B = [], PS = [];
  const draw = () => {
    const k = $("#k"); if (!k) return;
    const rev = txns.filter(t => t.type === "debit").reduce((x, t) => x + t.amount, 0), rch = txns.filter(t => t.type === "credit").reduce((x, t) => x + t.amount, 0), pend = PS.filter(q => !q.verified).length;
    const lg = B.filter(b => b.kind === "legal");
    k.innerHTML = [["Users", users.length], ["Partners", PS.length + (pend ? ` <small class="mut" style="font-size:12px">(${pend} verify baaki)</small>` : "")], ["Bookings", B.length], ["Pending leads", B.filter(b => b.status === "pending").length], ["Commission revenue", `<span data-roll="${rev}">${rs(rev)}</span>`], ["Wallet recharge", `<span data-roll="${rch}">${rs(rch)}</span>`], ["Kaam pure", B.filter(b => b.status === "completed").length], ["Legal drafts", `${lg.length} <small class="mut" style="font-size:12px">(${lg.filter(b => b.status === "pending").length} lawyer ka intezar)</small>`], ["Properties", props.length]].map(([a, b]) => `<div class="glass kpi"><b>${b}</b><span>${a}</span></div>`).join("");
  };
  unsubs.push(api.watchAllBookings(l => { B = l; draw(); }));
  unsubs.push(api.watchAllPartners(l => { PS = l; draw(); }));
  const num = (k, v, w = 96, extra = "") => `<input class="in" style="width:${w}px;min-height:44px;padding:8px 12px" type="number" inputmode="numeric" data-k="${k}" value="${v}" ${extra}>`;
  $("#fz").innerHTML = `<div class="mut sm">Chhote kaam: flat commission</div>` + comm.fixed.map((r, i) => `<div class="row" style="margin:6px 0"><span class="grow sm">₹ ${num("fu" + i, r[0])} tak</span><span class="sm">commission ₹</span>${num("ff" + i, r[1], 78)}</div>`).join("")
    + `<div class="mut sm" style="margin-top:14px">Bade kaam (flat slab ke upar): percent</div>` + comm.pct.map((r, i, a) => `<div class="row" style="margin:6px 0"><span class="grow sm">${i === a.length - 1 ? "Baaki sab" : "₹ " + num("pu" + i, r[0]) + " tak"}</span>${num("pp" + i, r[1], 70)}<span class="sm">%</span></div>`).join("")
    + `<div class="row" style="margin:10px 0 0"><span class="grow sm">Kam se kam commission ₹</span>${num("min", comm.min, 78)}</div>`
    + `<div class="row" style="margin:6px 0"><span class="grow sm">Property site visit lead ₹</span>${num("prop", fees.property, 78)}</div>`
    + `<div class="mut sm" style="margin-top:14px">Lawyer ka draft package (customer se)</div>` + Object.keys(LEGAL).map(k => `<div class="row" style="margin:6px 0"><span class="grow sm">${LEGAL[k].name}</span><span class="sm">₹</span>${num("lp_" + k, comm.prices["legal_" + k], 90)}</div>`).join("")
    + `<button class="btn pri full" id="sf" style="margin-top:14px">Save commission</button>`;
  $("#sf").onclick = async () => {
    const v = k => Math.max(0, Math.round(+$("#fz").querySelector(`[data-k="${k}"]`).value || 0));
    const c = { fixed: comm.fixed.map((r, i) => [v("fu" + i), v("ff" + i)]), pct: comm.pct.map((r, i, a) => [i === a.length - 1 ? 1e12 : v("pu" + i), v("pp" + i)]), min: v("min"), prices: {} };
    Object.keys(LEGAL).forEach(k => c.prices["legal_" + k] = v("lp_" + k));
    for (let i = 1; i < c.fixed.length; i++) if (c.fixed[i][0] <= c.fixed[i - 1][0]) return toast("Slab ki limit badhti hui honi chahiye.");
    if (c.fixed.some(r => r[1] > 40)) return toast("Flat commission ₹40 se zyada nahi rakh sakte.");
    if (c.pct.some(r => r[1] > 5)) return toast("Percent 5 se zyada nahi rakh sakte.");
    try { await api.saveComm(c); await api.saveFees({ ...fees, property: v("prop") }); COMM = mergeComm(c); sfx.ok(); toast("Commission save ho gaya."); } catch (e) { toast(errMsg(e)); }
  };
}
function viewAPartners() {
  if (!adminGuard()) return;
  app().innerHTML = topbar(`<span class="chip cyan">Admin</span>`) + `<h2>Partners</h2><div class="tabs" id="ft"><button data-f="all" class="on">Sab</button><button data-f="pending">Verify baaki</button>${Object.keys(CATS).map(k => `<button data-f="${k}">${CATS[k].n}</button>`).join("")}</div><div id="pl"><div class="spin"></div></div>`;
  let F = "all", L = [];
  const draw = () => {
    const pl = $("#pl"); if (!pl) return;
    $("#ft").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.f === F));
    const l = L.filter(p => F === "all" || (F === "pending" ? !p.verified : p.category === F));
    pl.innerHTML = l.length ? l.map(p => `<div class="glass" style="padding:14px;margin:10px 0"><div class="row"><div class="av">${ic((CATS[p.category] || CATS.plumber).ic)}</div><div class="grow"><h3>${esc(p.name)} ${p.verified ? `<span class="chip ok" style="font-size:11px;padding:2px 8px">${ic("check")}</span>` : ""}${p.blocked ? '<span class="chip bad" style="font-size:11px;padding:2px 8px">Blocked</span>' : ""}</h3><div class="mut sm">${esc((CATS[p.category] || {}).n)} · ${esc(p.area)}${p.phone ? " · " + esc(p.phone) : ""}</div></div><b class="price" style="font-size:16px">${rs(p.wallet)}</b></div>
      ${p.bio ? `<p class="sm mut" style="margin:6px 0 0">${esc(p.bio)}</p>` : ""}
      <div class="row wrap" style="margin-top:10px;gap:6px">
        <button class="btn s ${p.verified ? "" : "pri"}" data-v="${esc(p.id)}">${p.verified ? "Unverify" : ic("check") + " Verify"}</button>
        <button class="btn s ${p.blocked ? "cy" : "mar"}" data-b="${esc(p.id)}">${p.blocked ? "Unblock" : "Block"}</button>
        <button class="btn s cy" data-w="${esc(p.id)}">${ic("plus")} Balance</button>
        <button class="btn s" data-iv="${esc(p.id)}">${ic("video")} Intro video</button>
        ${p.phone ? `<a class="btn s" href="tel:${esc(p.phone)}">${ic("phone")}</a>` : ""}</div></div>`).join("") : `<div class="empty glass">${ic("shield")}<p>Koi partner nahi.</p></div>`;
    const Pf = id => L.find(x => x.id === id);
    pl.querySelectorAll("[data-v]").forEach(b => b.onclick = () => api.setPartner(b.dataset.v, { verified: !Pf(b.dataset.v).verified }).then(() => toast("Update ho gaya.")).catch(e => toast(errMsg(e))));
    pl.querySelectorAll("[data-b]").forEach(b => b.onclick = () => api.setPartner(b.dataset.b, { blocked: !Pf(b.dataset.b).blocked }).then(() => toast("Update ho gaya.")).catch(e => toast(errMsg(e))));
    pl.querySelectorAll("[data-iv]").forEach(b => b.onclick = () => { const p = Pf(b.dataset.iv); sheet(`<h3>Intro video: ${esc(p.name)}</h3><label class="f">YouTube link (unlisted chalega)</label><input class="in" id="u" value="${esc(p.introVideo || "")}" placeholder="https://youtu.be/…"><button class="btn pri full" id="s" style="margin-top:12px">Save</button>`, (bx, close) => bx.querySelector("#s").onclick = () => api.setPartner(b.dataset.iv, { introVideo: bx.querySelector("#u").value.trim() }).then(() => { close(); toast("Video save."); }).catch(e => toast(errMsg(e)))); });
    pl.querySelectorAll("[data-w]").forEach(b => b.onclick = () => { const p = Pf(b.dataset.w); sheet(`<h3>${esc(p.name)} ka wallet</h3><p class="mut sm">Abhi: ${rs(p.wallet)}</p><div class="grid2">${[100, 200, 500, 1000].map(a => `<button class="btn" data-q="${a}">+${rs(a)}</button>`).join("")}</div><label class="f">Ya amount likhein</label><input class="in" id="a" type="number" inputmode="numeric"><label class="f">Note</label><input class="in" id="n" value="UPI recharge"><button class="btn pri full" id="s" style="margin-top:12px">Balance jodein</button>`, (bx, close) => {
      bx.querySelectorAll("[data-q]").forEach(q => q.onclick = () => bx.querySelector("#a").value = q.dataset.q);
      bx.querySelector("#s").onclick = async e => { const a = Math.round(+bx.querySelector("#a").value); if (!(a > 0)) return toast("Amount likhein."); e.target.disabled = true; try { await api.addBalance(b.dataset.w, a, bx.querySelector("#n").value.trim()); close(); toast(rs(a) + " jod diye."); } catch (er) { e.target.disabled = false; toast(errMsg(er)); } };
    }); });
  };
  $("#ft").onclick = e => { const b = e.target.closest("button"); if (b) { F = b.dataset.f; draw(); } };
  unsubs.push(api.watchAllPartners(l => { L = l; draw(); }));
}
async function viewAProps() {
  if (!adminGuard()) return;
  app().innerHTML = topbar(`<span class="chip cyan">Admin</span>`) + `<div class="row"><h2 class="grow">Properties</h2><a class="btn s pri" href="#/aprop/new">${ic("plus")} Nayi</a></div><div id="al"><div class="spin"></div></div>`;
  const l = await api.listAllProps(); const al = $("#al"); if (!al) return;
  al.innerHTML = l.length ? l.map(p => `<div class="glass" style="padding:12px 14px;margin:10px 0"><div class="row"><div class="grow"><h3>${esc(p.title)}</h3><div class="mut sm">${p.type === "rent" ? "Rent" : "Buy"} · ${priceTxt(p)} · ${esc(p.locality)}</div></div>${p.live === false ? '<span class="chip">Hidden</span>' : '<span class="chip ok">Live</span>'}</div>
    <div class="row" style="margin-top:8px;gap:6px"><a class="btn s" href="#/aprop/${p.id}">${ic("edit")} Edit</a><a class="btn s" href="#/prop/${p.id}">Dekhein</a><button class="btn s mar" data-d="${p.id}">${ic("trash")}</button></div></div>`).join("") : `<div class="empty glass">${ic("home")}<p>Koi property nahi.</p></div>`;
  al.querySelectorAll("[data-d]").forEach(b => b.onclick = async () => { if (!confirm("Yeh property delete karein?")) return; await api.delProp(b.dataset.d).catch(e => toast(errMsg(e))); viewAProps(); });
}
async function viewAProp(id) {
  if (!adminGuard()) return;
  const isNew = id === "new", p = isNew ? { type: "rent", plan: "2bhk", bhk: "2bhk", city: "Nashik", live: true, docs: DOCS.rent } : await api.getProp(id);
  if (!p) return go("#/aprops");
  const partners = await new Promise(ok => { let un = null, done = false; un = api.watchAllPartners(l => { if (done) return; done = true; ok(l); setTimeout(() => un && un(), 0); }); });
  const builders = partners.filter(x => x.category === "builder");
  const F = (k, l, t = "text", ph = "") => `<label class="f">${l}</label><input class="in" id="f_${k}" type="${t}" value="${esc(p[k] ?? "")}" placeholder="${ph}">`;
  app().innerHTML = topbar(`<span class="chip cyan">Admin</span>`) + `<a class="back" href="#/aprops">${ic("back")} Properties</a><h2>${isNew ? "Nayi property" : "Edit property"}</h2>
    <div class="glass card"><div class="seg" id="ty"><button data-t="rent">Rent</button><button data-t="buy">Buy</button></div>
    ${F("title", "Title", "text", "2BHK Ready Possession, lift + parking")}
    <div class="grid2"><div>${F("price", "Price (₹, rent = mahina)", "number")}</div><div>${F("sqft", "Area (sq ft)", "number")}</div></div>
    <div class="grid2"><div>${F("locality", "Locality", "text", "Deolali Camp")}</div><div>${F("city", "Shehar")}</div></div>
    <div class="grid2"><div>${F("floor", "Floor", "text", "3rd of 5")}</div><div>${F("furnish", "Furnishing", "text", "Semi-furnished")}</div></div>
    <div class="grid2"><div>${F("deposit", "Deposit (₹, rent par)", "number")}</div><div>${F("maint", "Maintenance (₹/mahina)", "number")}</div></div>
    ${F("amen", "Amenities (comma se alag)", "text", "Lift, Parking, Security")}
    <label class="f">Type</label><select class="in" id="f_bhk">${Object.keys(PT).map(k => `<option value="${k}" ${p.bhk === k ? "selected" : ""}>${PT[k]}</option>`).join("")}</select>
    <label class="f">Description</label><textarea class="in" id="f_desc">${esc(p.desc || "")}</textarea>
    ${F("photo", "Photo link (optional)", "url", "https://…jpg")}
    ${F("video", "Video walkthrough (YouTube unlisted / Cloudinary link)", "url", "https://youtu.be/…")}
    ${F("model3d", "3D model link (Sketchfab / Matterport, optional)", "url", "https://sketchfab.com/3d-models/…")}
    <label class="f">Built-in 3D floor plan (agar 3D link nahi)</label><select class="in" id="f_plan"><option value="">Koi nahi</option>${Object.keys(PLANS).map(k => `<option value="${k}" ${p.plan === k ? "selected" : ""}>${k.toUpperCase()} layout</option>`).join("")}</select>
    <details style="margin-top:8px"><summary class="sm mut">Apna room layout (advanced)</summary><textarea class="in" id="f_planJson" style="margin-top:6px;font-family:monospace;font-size:12px" placeholder='{"w":30,"h":22,"rooms":[{"n":"Hall","x":0,"y":0,"w":16,"h":13}]}'>${esc(p.planJson || "")}</textarea></details>
    <label class="f">Builder / owner partner (site visit lead isko jayegi)</label><select class="in" id="f_builderId"><option value="">Admin khud handle karega</option>${builders.map(b => `<option value="${esc(b.id)}" ${p.builderId === b.id ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select>
    <label class="f">Documents checklist (har line ek document)</label><textarea class="in" id="f_docs" style="min-height:140px">${esc((p.docs || []).join("\n"))}</textarea>
    <label class="check" style="margin-top:8px"><input type="checkbox" id="f_live" ${p.live !== false ? "checked" : ""}><span>App par live dikhayein</span></label>
    <button class="btn pri full" id="sv" style="margin-top:14px">Save property</button></div>`;
  let type = p.type; const ty = $("#ty"); const sync = () => ty.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.t === type)); sync();
  ty.onclick = e => { const b = e.target.closest("button"); if (!b) return; type = b.dataset.t; sync(); const d = $("#f_docs"); if (!d.value.trim() || d.value.trim() === DOCS[type === "rent" ? "buy" : "rent"].join("\n")) d.value = DOCS[type].join("\n"); };
  $("#sv").onclick = async e => {
    const v = k => $("#f_" + k).value.trim();
    const d = { ...(isNew ? {} : { id: p.id }), type, title: v("title"), price: Math.round(+v("price")), sqft: Math.round(+v("sqft")), locality: v("locality"), city: v("city"), floor: v("floor"), furnish: v("furnish"), deposit: Math.round(+v("deposit")) || 0, maint: Math.round(+v("maint")) || 0, amen: v("amen"), bhk: v("bhk"), desc: v("desc"), photo: v("photo"), video: v("video"), model3d: v("model3d"), plan: v("plan"), planJson: v("planJson"), builderId: v("builderId"), docs: v("docs").split("\n").map(s => s.trim()).filter(Boolean), live: $("#f_live").checked };
    if (d.title.length < 4 || !(d.price > 0) || d.locality.length < 2) return toast("Title, price aur locality zaroori hain.");
    if (d.planJson) { try { JSON.parse(d.planJson); } catch { return toast("Room layout JSON sahi nahi."); } }
    e.target.disabled = true;
    try { await api.saveProp(d); toast("Property save ho gayi."); go("#/aprops"); } catch (er) { e.target.disabled = false; toast(errMsg(er)); }
  };
}
function viewABookings() {
  if (!adminGuard()) return;
  app().innerHTML = topbar(`<span class="chip cyan">Admin</span>`) + `<h2>Sab bookings <span class="chip ok" style="vertical-align:middle">● Live</span></h2><div class="tabs" id="st"><button data-s="all" class="on">Sab</button>${Object.keys(STATUS).map(k => `<button data-s="${k}">${STATUS[k][0]}</button>`).join("")}</div><div class="glass tw" style="padding:4px 10px"><table><thead><tr><th>Kab</th><th>Kaam</th><th>Status</th><th>Partner</th><th></th></tr></thead><tbody id="tb"><tr><td colspan="5"><div class="spin"></div></td></tr></tbody></table></div>`;
  let S = "all", L = [];
  const draw = () => {
    const tb = $("#tb"); if (!tb) return;
    $("#st").querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.s === S));
    const l = L.filter(b => S === "all" || b.status === S);
    tb.innerHTML = l.length ? l.map(b => `<tr><td>${when(b.createdAt)}</td><td><b>${esc(bookingTitle(b))}</b><div class="mut">${esc(b.locality)} · ${esc(b.customerName)}</div></td><td><span class="chip ${(STATUS[b.status] || [])[1]}">${(STATUS[b.status] || [b.status])[0]}</span></td><td>${esc(b.partnerName || "—")}${b.status !== "pending" && b.partnerId ? `<div class="mut">${rs(b.leadFee)}</div>` : ""}</td><td><button class="btn s" data-c="${b.id}">${ic("user")}</button></td></tr>`).join("") : `<tr><td colspan="5" class="mut">Koi booking nahi.</td></tr>`;
    tb.querySelectorAll("[data-c]").forEach(x => x.onclick = async () => { try { const c = await api.getContact(x.dataset.c); const b = L.find(y => y.id === x.dataset.c); sheet(`<h3>${esc(bookingTitle(b))}</h3><p class="sm">${esc(b.description)}</p><div class="unl"><b>${esc(c.name)}</b> · ${esc(c.phone)}<div class="mut sm">${esc(c.address)}</div></div>${b.kind === "legal" ? `<a class="btn cy full" data-close style="margin-top:12px" href="#/draft/${b.id}">${ic("file")} Draft dekhein</a>` : ""}<div class="grid2" style="margin-top:12px"><a class="btn pri" href="tel:${esc(c.phone)}">${ic("phone")} Call</a>${b.invoiceId ? `<a class="btn cy" href="#/invoice/${b.id}" data-close>${ic("file")} Bill</a>` : `<button class="btn" data-close>Band</button>`}</div>`); } catch (e) { toast(errMsg(e)); } });
  };
  $("#st").onclick = e => { const b = e.target.closest("button"); if (b) { S = b.dataset.s; draw(); } };
  unsubs.push(api.watchAllBookings(l => { L = l; draw(); }));
}

/* ---------- legal documents ---------- */
const LS = "gs_drafts";
const lsGet = () => { try { return JSON.parse(localStorage.getItem(LS) || "{}"); } catch { return {}; } };
const lsSet = o => { try { localStorage.setItem(LS, JSON.stringify(o)); } catch { } };
const PL = t => t === "sale" ? ["Seller", "Buyer"] : ["Owner", "Tenant"];
function feeHTML(type, f) {
  const [a, b] = PL(type), tot = f.p1 + f.p2, pa = tot ? Math.round(f.p1 * 100 / tot) : 50;
  return `<div class="fee">${f.items.map(i => `<div class="fr"><span>${esc(i.n)}</span><b>${i.amt == null ? "State ke hisab se" : rs(i.amt)}</b><div class="n">${esc(i.note || "")}</div>${i.amt == null ? "" : `<div class="n who">${a} ${rs(i.p1)} · ${b} ${rs(i.p2)}</div>`}</div>`).join("")}</div>
    ${tot ? `<div class="fbar"><i style="width:${pa}%"></i><i style="width:${100 - pa}%"></i></div>` : ""}
    <div class="split2"><div><span class="mut sm">${a} dega</span><b data-roll="${f.p1}">${rs(f.p1)}</b></div><div><span class="mut sm">${b} dega</span><b data-roll="${f.p2}">${rs(f.p2)}</b></div></div>
    ${(f.info || []).map(t => `<div class="note">${ic("info")}<span>${esc(t)}</span></div>`).join("")}
    <div class="note">${ic("shield")}<span>Lawyer fee mein hamari service shamil hai. Upar se koi extra platform charge nahi.</span></div>`;
}
function viewLegal() {
  const saved = lsGet(), sk = Object.keys(saved).filter(k => LEGAL[k] && saved[k].d);
  app().innerHTML = topbar() + `<h2>${ic("stamp")} Legal documents</h2>
    <p class="mut" style="margin-top:-4px">Sirf naam aur property ki detail dijiye. Poora draft, saari fees aur kaun kitna dega, sab ek jagah. Phir ek tap mein lawyer ko bhej dein.</p>
    <div class="lcards">${["ll", "rent", "sale"].map(k => `<div class="lcard" data-t="${k}"><div class="av">${ic(LEGAL[k].ic)}</div><div class="grow"><h3>${LEGAL[k].name}</h3><div class="mut sm">${LEGAL[k].desc}</div><div class="row wrap" style="gap:6px;margin-top:8px"><span class="chip">${LEGAL[k].tag}</span><span class="chip gold">Lawyer fee ${rs(COMM.prices["legal_" + k])}</span></div></div><span style="transform:rotate(180deg);color:var(--mut)">${ic("back")}</span></div>`).join("")}</div>
    ${sk.length ? `<h2>Adhoore drafts</h2>${sk.map(k => `<div class="glass" style="padding:12px 14px;margin:8px 0"><div class="row"><div class="grow"><b>${LEGAL[k].name}</b><div class="mut sm">${esc(saved[k].d.addr || saved[k].d.loc || "Draft")} · ${when(saved[k].t)}</div></div><button class="btn s pri" data-r="${k}">Jaari rakhein</button></div></div>`).join("")}` : ""}
    <h2>Kaise kaam karta hai</h2>
    <div class="glass card"><div class="how"><div><i>1</i>Details bharein</div><div><i>2</i>Draft ban jata hai</div><div><i>3</i>Fees dekhein</div><div><i>4</i>Lawyer ko bhejein</div></div>
    <div class="note">${ic("lock")}<span>Aapka naam aur number lawyer ko tabhi dikhta hai jab woh aapka kaam accept kare.</span></div></div>`;
  app().querySelectorAll("[data-t]").forEach(c => c.onclick = () => go("#/lnew/" + c.dataset.t));
  app().querySelectorAll("[data-r]").forEach(c => c.onclick = () => go("#/lnew/" + c.dataset.r));
}
async function viewLegalNew(type, pid) {
  const L = LEGAL[type]; if (!L) return go("#/legal");
  let pre = {};
  if (pid) {
    const pr = await api.getProp(pid).catch(() => null);
    const PM = { "1rk": "1RK", "1bhk": "1BHK", "2bhk": "2BHK", "3bhk": "3BHK", shop: "Shop", office: "Office", showroom: "Showroom", godown: "Godown" }, cm = COMM_K.includes(pr && pr.bhk);
    if (pr) pre = type === "sale" ? { addr: pr.title, loc: pr.locality, city: pr.city, sqft: pr.sqft, price: pr.price, token: Math.round(pr.price * .05), floor: pr.floor, ptype: cm ? PM[pr.bhk] : "Flat" }
      : { addr: pr.title, loc: pr.locality, city: pr.city, sqft: pr.sqft, rent: pr.price, dep: pr.deposit || pr.price * (cm ? 6 : 3), ptype: PM[pr.bhk] || "2BHK", furn: /^semi/i.test(pr.furnish || "") ? "Semi-furnished" : /^furnished/i.test(pr.furnish || "") ? "Furnished" : "Unfurnished" };
  }
  const old = pid ? null : lsGet()[type];
  const st = { step: 0, d: defaultsFor(type, { ...(old ? old.d : {}), ...pre }), dl: getLang() };
  const persist = () => { const o = lsGet(); o[type] = { d: st.d, t: Date.now() }; lsSet(o); };
  const NS = L.steps.length;
  const fld = f => {
    const v = st.d[f.k] ?? "", base = `data-k="${f.k}"`;
    const inner = f.t === "area" ? `<textarea class="in" ${base} placeholder="${esc(f.ph || "")}">${esc(v)}</textarea>`
      : f.t === "select" ? `<select class="in" ${base}>${f.o.map(([val, l]) => `<option value="${esc(val)}" ${String(v) === String(val) ? "selected" : ""}>${esc(l)}</option>`).join("")}</select>`
        : `<input class="in" ${base} type="${f.t === "number" ? "number" : f.t === "date" ? "date" : f.t === "tel" ? "tel" : "text"}" ${f.t === "number" ? 'inputmode="numeric"' : ""} value="${esc(v)}" placeholder="${esc(f.ph || "")}">`;
    return `<div><label class="f">${esc(f.l)}${f.req ? " *" : ""}</label>${inner}</div>`;
  };
  const formStep = () => {
    const fs = fieldsFor(type, st.step, st.d); let out = "", i = 0;
    while (i < fs.length) { if (fs[i].half && fs[i + 1] && fs[i + 1].half) { out += `<div class="grid2">${fld(fs[i])}${fld(fs[i + 1])}</div>`; i += 2; } else { out += fld(fs[i]); i++; } }
    app().innerHTML = topbar() + `<a class="back" id="bk">${ic("back")} ${st.step ? "Pichla step" : "Legal documents"}</a><h2>${ic(L.ic)} ${L.name}</h2>
      <div class="steps">${[...Array(NS + 1)].map((_, n) => `<i class="${n <= st.step ? "on" : ""}"></i>`).join("")}</div>
      <div class="glass card" style="margin-top:6px"><h3>${esc(L.steps[st.step].t)}</h3>${out}
      <div class="note">${ic("lock")}<span>Aadhaar ya PAN number yahan nahi maange jaate. Sign ke waqt lawyer ke saath bharein.</span></div>
      <button class="btn pri full" id="nx" style="margin-top:14px">${st.step === NS - 1 ? "Draft banayein" : "Aage"}</button></div>`;
    const pt = app().querySelector('[data-k="ptype"]');
    if (pt && type !== "sale") pt.onchange = () => {
      const was = isComm(st.d); collect(); const now = isComm(st.d); if (was === now) return;
      const r = +st.d.rent || 0, dp = +st.d.dep || 0;
      if (r && (!dp || dp === r * (was ? 6 : 3))) st.d.dep = r * (now ? 6 : 3);
      formStep();
    };
    $("#bk").onclick = () => { collect(); st.step ? (st.step--, formStep()) : go("#/legal"); };
    $("#nx").onclick = () => { collect(); if (type !== "sale" && st.step === 1) { const r = +st.d.rent || 0; if (isComm(st.d) && !st.d.biz) st.d.biz = ""; } const er = validate(type, st.step, st.d); if (er) return toast(er); persist(); if (st.step < NS - 1) { st.step++; formStep(); window.scrollTo(0, 0); } else generate(); };
  };
  const collect = () => app().querySelectorAll("[data-k]").forEach(el => st.d[el.dataset.k] = el.value);
  const generate = () => {
    const msgs = ["Details check ho rahi hain", "Clauses likhe ja rahe hain", "Stamp duty aur fees ka hisaab", "Draft tayar ho raha hai"];
    app().innerHTML = topbar() + `<h2>${ic("sparkle")} Draft ban raha hai</h2><div class="glass card"><div class="gen">${msgs.map(m => `<div><i></i>${m}</div>`).join("")}</div></div>`;
    const rows = [...app().querySelectorAll(".gen div")];
    rows.forEach((r, i) => setTimeout(() => { if (!r.isConnected) return; r.classList.add("d"); sfx.tick(); if (i === rows.length - 1) setTimeout(() => { if (r.isConnected) { sfx.ok(); result(true); } }, 450); }, 500 + i * 520));
  };
  const result = anim => {
    const dr = buildDraft(type, st.d, st.dl), f = calcFees(type, st.d, COMM), [a, b] = PL(type);
    const sp = type === "sale" ? [["p2", "Buyer"], ["half", "50-50"], ["p1", "Seller"]] : [["p2", "Tenant"], ["half", "50-50"], ["p1", "Owner"]];
    app().innerHTML = topbar() + `<a class="back" id="ed">${ic("back")} Details badlein</a>
      <div class="row"><h2 class="grow" style="margin:6px 0">Aapka draft tayar hai</h2><span class="chip ok">${ic("check")} Draft</span></div>
      <div class="seg dl" id="dl" data-notr>${DLANGS.map(([k, n]) => `<button data-d="${k}" class="${st.dl === k ? "on" : ""}">${n}</button>`).join("")}</div>
      <div class="paper ${anim ? "rev" : ""}" id="pp" lang="${st.dl}">${draftHTML(dr, esc)}</div>
      <h2>${ic("wallet")} Fees aur kaun dega</h2>
      <div class="glass card"><div class="mut sm" style="margin-bottom:8px">Stamp duty, registration aur lawyer fee kaun dega?</div>
        <div class="seg" id="who">${sp.map(([k, l]) => `<button data-w="${k}" class="${st.d.split === k ? "on" : ""}">${l}</button>`).join("")}</div>
        <div id="fh" style="margin-top:8px">${feeHTML(type, f)}</div></div>
      <div class="grid2" style="margin-top:12px"><button class="btn cy" id="pdf">${ic("dl")} PDF</button><button class="btn pri" id="snd">${ic("send")} Lawyer ko bhejein</button></div>
      <p class="mut sm" style="text-align:center">Lawyer draft ko check karke stamp aur registration mein madad karega.</p>`;
    if (anim) [...$("#pp").children].forEach((el, i) => el.style.animationDelay = Math.min(i * 40, 1500) + "ms");
    $("#ed").onclick = () => { st.step = 0; formStep(); };
    $("#dl").onclick = e => { const bt = e.target.closest("button"); if (!bt || bt.dataset.d === st.dl) return; st.dl = bt.dataset.d; sfx.tap(); result(false); };
    $("#who").onclick = e => { const bt = e.target.closest("button"); if (!bt) return; st.d.split = bt.dataset.w; persist(); const sc = $("#pp").scrollTop; result(false); $("#pp").scrollTop = sc; };
    $("#pdf").onclick = async e => { const bt = e.currentTarget; bt.disabled = true; try { await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"); const file = await draftPDF(dr, f, window.jspdf.jsPDF, "GharSaathi-" + L.name.replace(/[^A-Za-z]+/g, "-") + "-draft-" + st.dl); await deliverFile(file); sfx.ok(); } catch (er) { toast("PDF nahi bana: " + errMsg(er)); } bt.disabled = false; };
    $("#snd").onclick = () => sendSheet(dr, f);
  };
  const sendSheet = (dr, f) => {
    if (role() === "admin") return toast("Admin view mein draft nahi bheja jata. Customer app par switch karein.");
    const price = COMM.prices["legal_" + type];
    sheet(`<div class="row"><h3 class="grow">Lawyer ko bhejein</h3><button class="btn s" data-close>✕</button></div>
      <p class="mut sm">Aapka draft aur details ek verified lawyer ko jayengi. Aapka naam aur number lawyer ko tabhi dikhta hai jab woh kaam accept kare.</p>
      <div class="est"><span class="mut">Lawyer fee (${L.name})</span><span class="big">${rs(price)}</span><span class="mut sm" style="grid-column:1/-1">Draft check, stamp aur registration ki madad. Platform ka extra charge nahi.</span></div>
      <label class="f">Aapka naam</label><input class="in" id="n" value="${esc(U.name)}"><label class="f">Mobile</label><input class="in" id="m" inputmode="numeric" maxlength="10" value="${esc(U.phone)}">
      <label class="f">Shehar / area</label><input class="in" id="c" value="${esc([st.d.loc, st.d.city].filter(Boolean).join(", "))}">
      <button class="btn pri full" id="ok" style="margin-top:14px">${ic("send")} Draft bhej dein</button>`, (bx, close) => {
      bx.querySelector("#ok").onclick = async e => {
        const name = bx.querySelector("#n").value.trim(), phone = bx.querySelector("#m").value.replace(/\D/g, ""), area = bx.querySelector("#c").value.trim();
        if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone)) return toast("Naam aur sahi mobile number likhein."); if (area.length < 2) return toast("Shehar likhein.");
        e.target.disabled = true;
        const d = st.d, what = type === "sale" ? "price " + rs(d.price) : "rent " + rs(d.rent) + "/month · " + d.months + " months";
        try {
          const draft = JSON.parse(JSON.stringify({ v: 2, type, lang: st.dl, inputs: d, sections: dr.sections, fees: f, createdAt: Date.now() }));
          await api.createBooking({ kind: "legal", category: "lawyer", docType: type, pack: "legal_" + type, est: price, leadFee: commission(price, COMM), description: `${L.name} draft · ${isComm(d) ? d.ptype + " · " : ""}${d.city || ""} · ${what}`, locality: d.loc || d.city || "", scheduledTime: Date.now(), legalStatus: "sent", targetPartner: "" }, { name, phone, address: area }, draft);
          const o = lsGet(); delete o[type]; lsSet(o); close(); celebrate("Draft lawyer ko bhej diya", "Status Bookings mein dikhta rahega."); go("#/bookings");
        } catch (er) { e.target.disabled = false; toast(errMsg(er)); }
      };
    });
  };
  formStep();
}
async function viewDraft(id) {
  app().innerHTML = topbar() + '<div class="spin"></div>';
  let dr = null; try { dr = await api.getDraft(id); } catch { }
  if (!dr) { app().innerHTML = topbar() + `<a class="back" onclick="history.back()">${ic("back")} Wapas</a><div class="empty glass">${ic("lock")}<p>Draft nahi mila. Lawyer ko draft lead accept karne ke baad dikhta hai.</p></div>`; return; }
  const L = LEGAL[dr.type] || { name: "Legal" };
  let dl = dr.lang || getLang();
  const mk = () => dr.inputs ? buildDraft(dr.type, dr.inputs, dl) : { title: L.name, lang: "en", sections: dr.sections };
  const draw = () => {
    const doc = mk();
    app().innerHTML = topbar() + `<a class="back" onclick="history.back()">${ic("back")} Wapas</a><div class="row"><h2 class="grow" style="margin:6px 0">${L.name} draft</h2><span class="chip">Draft</span></div>
      ${dr.inputs ? `<div class="seg dl" id="dl" data-notr>${DLANGS.map(([k, n]) => `<button data-d="${k}" class="${dl === k ? "on" : ""}">${n}</button>`).join("")}</div>` : ""}
      <div class="paper" id="pp" lang="${doc.lang || "en"}">${draftHTML(doc, esc)}</div>
      ${dr.fees ? `<h2>${ic("wallet")} Fees aur hissa</h2><div class="glass card">${feeHTML(dr.type, dr.fees)}</div>` : ""}
      <button class="btn pri full" id="pdf" style="margin-top:12px">${ic("dl")} PDF download</button>`;
    const d1 = $("#dl"); if (d1) d1.onclick = e => { const bt = e.target.closest("button"); if (!bt || bt.dataset.d === dl) return; dl = bt.dataset.d; sfx.tap(); draw(); };
    $("#pdf").onclick = async e => { const bt = e.currentTarget; bt.disabled = true; try { await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"); const file = await draftPDF(doc, dr.fees, window.jspdf.jsPDF, "GharSaathi-" + L.name.replace(/[^A-Za-z]+/g, "-") + "-draft-" + (doc.lang || "en")); await deliverFile(file); sfx.ok(); } catch (er) { toast("PDF nahi bana: " + errMsg(er)); } bt.disabled = false; };
  };
  draw();
}

/* ---------- boot ---------- */
(async () => {
  const qs = new URLSearchParams(location.search);
  const wantDemo = qs.has("demo") || !CFG.live;
  try { api = wantDemo ? LocalAPI() : await FirebaseAPI(); } catch (e) { console.warn(e); api = LocalAPI(); }
 
  wireSounds(); wireTilt(); startI18n();
  let moT; new MutationObserver(() => { clearTimeout(moT); moT = setTimeout(() => { app().querySelectorAll("[data-roll]:not([data-done])").forEach(el => { el.dataset.done = "1"; countUp(el, +el.dataset.roll, { prefix: el.dataset.pre ?? "₹", suffix: el.dataset.suf || "" }); }); }, 90); }).observe(app(), { childList: true, subtree: true });
  VIEW = sessionStorage.getItem("gs_view") || "admin";
  let first = true;
  api.init(u => { const wasIn = !!U; U = u; if (!wasIn && U && !first) location.hash = ""; first = false; route(); });
})();
