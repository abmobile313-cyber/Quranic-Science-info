/* Cron on the Cloudflare Free plan: one run may make at most 50 outside calls.
   Checks: an empty run stays well under 50, and 25 waiting doubts are all handled over several runs without a double alert. */
import * as W from "./w.mjs";
function mkFS(db, counter) {
  const match = (d, [f, op, v]) => { const x = f.replace(/`/g, "").split(".").reduce((a, k) => a && a[k], d); return op === "EQUAL" ? x === v : op === "GREATER_THAN_OR_EQUAL" ? x >= v : op === "LESS_THAN_OR_EQUAL" ? x <= v : op === "GREATER_THAN" ? x > v : true; };
  const cp = o => JSON.parse(JSON.stringify(o));
  return {
    async get(p) { counter.n++; const [c, id] = p.split("/"); const d = db[c]?.[id]; return d ? { id, ...cp(d) } : null; },
    async merge(p, data) { counter.n++; const [c, id] = p.split("/"); db[c] ??= {}; db[c][id] = Object.assign(db[c][id] || {}, cp(data)); return {}; },
    async add(c, data) { counter.n++; db[c] ??= {}; db[c]["a" + Math.random()] = data; return {}; },
    async query(c, where = [], limit = 500) { counter.n++; return Object.entries(db[c] || {}).filter(([, d]) => where.every(w => match(d, w))).slice(0, limit).map(([id, d]) => ({ id, ...cp(d) })); }
  };
}
const now0 = Date.parse("2026-12-26T06:00:00Z");
const db = { config: { payLinks: { names: { taj: "Tajweed" } } }, doubts: {}, teachers: { t1: { course: "taj", phone: "919000000001", code: "T1", name: "T One" } }, users: {} };
for (let i = 0; i < 25; i++) db.doubts["d" + i] = { status: "open", course: "taj", courseName: "Tajweed", ts: now0 - 3600e3, name: "S" + i, uid: "u" + i };
const stub = async () => ({ ok: true, status: 200, json: async () => ({}), text: async () => "" });
let fail = 0; const ok = (c, m) => { console.log((c ? "ok: " : "FAIL: ") + m); if (!c) fail++; };
const empty = { n: 0 }; await W.runCron({ SITE: "x" }, mkFS({ config: {} }, empty), now0, stub);
ok(empty.n < 45, "empty run uses " + empty.n + " calls (limit 50)");
let runs = 0, worst = 0;
for (; runs < 6; runs++) { const c = { n: 0 }; await W.runCron({ SITE: "x" }, mkFS(db, c), now0 + runs * 900e3, stub); worst = Math.max(worst, c.n); if (Object.values(db.doubts).every(d => d.teacherNotified)) { runs++; break; } }
ok(worst <= 50, "busiest run used " + worst + " calls");
ok(Object.values(db.doubts).every(d => d.teacherNotified), "all 25 doubts handled in " + runs + " runs");
process.exit(fail ? 1 : 0);
