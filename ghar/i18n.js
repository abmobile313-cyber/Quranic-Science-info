/* Ghar Saathi: three languages (English, Hindi, Marathi).
   The app text is written once in source form and translated at the DOM level from i18n-data.js, so every screen, sheet, toast and
   form label follows the chosen language. Draft documents are separate (legal-docs.js) and are written per language. */
import { DICT } from "./i18n-data.js";

export const LANGS = [["en", "English", "EN"], ["hi", "हिन्दी", "हिं"], ["mr", "मराठी", "मरा"]];
const IDX = { en: 0, hi: 1, mr: 2 };
let lang = "en";
try {
  const v = typeof localStorage !== "undefined" && localStorage.getItem("gs_lang");
  if (IDX[v] !== undefined) lang = v;
  else { const n = (typeof navigator !== "undefined" && navigator.language || "").slice(0, 2).toLowerCase(); if (n === "hi" || n === "mr") lang = n; }
} catch { }
if (typeof document !== "undefined") document.documentElement.lang = lang;
export const getLang = () => lang;
export const loc = () => ({ en: "en-IN", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn" })[lang];
export function setLang(l) { if (IDX[l] === undefined) return; lang = l; try { localStorage.setItem("gs_lang", l); } catch { } if (typeof document !== "undefined") document.documentElement.lang = l; cache.clear(); }

const exact = new Map(), pats = [], cache = new Map(), miss = new Set();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
for (const [k, v] of Object.entries(DICT)) {
  if (/\{\d+\}/.test(k)) {
    const parts = k.split(/\{(\d+)\}/), order = []; let src = "^\\s*";
    parts.forEach((p, i) => { if (i % 2 === 0) src += esc(p).replace(/\s+/g, "\\s*"); else { src += "([\\s\\S]*?)"; order.push(+p); } });
    pats.push({ re: new RegExp(src + "\\s*$"), order, v, w: parts.filter((_, i) => i % 2 === 0).join("").length });
  } else exact.set(k.replace(/\s+/g, " ").trim(), v);
}
pats.sort((a, b) => b.w - a.w);
if (typeof window !== "undefined") window.__trMiss = miss;

const hasWord = s => /[A-Za-z]{2,}/.test(s);
function trCap(g, l) { g = g.trim(); return hasWord(g) ? tr(g, l) : g; }
function lookup(core, l) {
  const i = IDX[l], e = exact.get(core); if (e) return e[i];
  for (const p of pats) {
    const m = core.match(p.re); if (!m) continue;
    let t = p.v[i]; p.order.forEach((n, gi) => { t = t.split("{" + n + "}").join(trCap(m[gi + 1], l)); }); return t;
  }
  if (/\s\*$/.test(core)) { const t = lookup(core.replace(/\s*\*$/, ""), l); if (t !== null) return t + " *"; }
  if (core.includes(" · ")) { const segs = core.split(" · "), out = segs.map(x => { const t = lookup(x, l); return t === null ? x : t; }); if (out.some((x, k) => x !== segs[k])) return out.join(" · "); }
  miss.add(core); return null;
}
export function tr(s, l = lang) {
  if (s == null) return s; s = String(s);
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2].replace(/\s+/g, " ");
  if (!hasWord(core)) return s;
  const ck = l + "|" + core; let out = cache.get(ck);
  if (out === undefined) { out = lookup(core, l); cache.set(ck, out); }
  return out === null ? s : m[1] + out + m[3];
}

/* ---------- DOM ---------- */
const NO = "[data-notr],.paper,script,style,textarea,svg,code";
const done = new WeakMap(), adone = new WeakMap();
function textNode(n) { if (done.get(n) === n.data) return; const t = tr(n.data); done.set(n, t); if (t !== n.data) n.data = t; }
function attr(el, a) { const v = el.getAttribute(a); if (v == null) return; const m = adone.get(el) || {}; if (m[a] === v) return; const t = tr(v); m[a] = t; adone.set(el, m); if (t !== v) el.setAttribute(a, t); }
const ATTRS = ["placeholder", "aria-label", "title", "alt"];
export function translateTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { if (!root.parentElement || !root.parentElement.closest(NO)) textNode(root); return; }
  if (root.nodeType !== 1 || root.matches(NO) || (root.closest && root.closest(NO))) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, { acceptNode: n => n.nodeType === 1 ? (n.matches(NO) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP) : NodeFilter.FILTER_ACCEPT });
  const list = []; while (w.nextNode()) list.push(w.currentNode); list.forEach(textNode);
  const els = [root, ...root.querySelectorAll("[placeholder],[aria-label],[title],[alt]")];
  els.forEach(el => { if (!el.closest(NO)) ATTRS.forEach(a => el.hasAttribute && el.hasAttribute(a) && attr(el, a)); });
}
export function startI18n() {
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === "childList") m.addedNodes.forEach(translateTree);
      else if (m.type === "characterData") { if (!m.target.parentElement || !m.target.parentElement.closest(NO)) textNode(m.target); }
      else if (m.type === "attributes" && !m.target.closest(NO)) attr(m.target, m.attributeName);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  translateTree(document.body);
}
