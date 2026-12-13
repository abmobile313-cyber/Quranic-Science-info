/* Ghar Saathi: commission rules + service price packages.
   Commission is taken from the PARTNER's wallet when he accepts a job. The customer pays no extra platform charge.
   Small jobs: flat fee. Above Rs 1,000: a percentage that gets lower as the job gets bigger.
   Admin can change all numbers (Firestore doc gs_config/commission). */

export const DEF_COMM = {
  fixed: [[200, 10], [500, 20], [1000, 40]],      // [job amount up to, flat commission]
  pct: [[10000, 5], [50000, 4], [1e12, 3]],        // [job amount up to, percent]  (amount above Rs 1,000)
  min: 10,
  propertyFee: 149,                                 // site visit / callback lead
  prices: { legal_ll: 1499, legal_rent: 999, legal_sale: 4999 }   // lawyer package prices for drafts
};

export function commission(est, c = DEF_COMM) {
  est = Math.round(+est || 0); if (est <= 0) return 0;
  for (const [u, f] of c.fixed) if (est <= u) return f;
  for (const [u, p] of c.pct) if (est <= u) return Math.max(c.min || 10, Math.round(est * p / 100));
  return Math.round(est * (c.pct[c.pct.length - 1][1]) / 100);
}
export function commissionNote(est, c = DEF_COMM) {
  est = Math.round(+est || 0); if (est <= 0) return "";
  for (const [u] of c.fixed) if (est <= u) return "flat fee";
  for (const [u, p] of c.pct) if (est <= u) return p + "%";
  return c.pct[c.pct.length - 1][1] + "%";
}
export function mergeComm(x) {
  const o = { ...DEF_COMM, ...(x || {}) };
  o.fixed = (x && Array.isArray(x.fixed) && x.fixed.length ? x.fixed : DEF_COMM.fixed).map(r => [+r[0], +r[1]]);
  o.pct = (x && Array.isArray(x.pct) && x.pct.length ? x.pct : DEF_COMM.pct).map(r => [+r[0], +r[1]]);
  o.prices = { ...DEF_COMM.prices, ...((x && x.prices) || {}) };
  return o;
}

/* what customers can pick: a fixed starting price per common job */
export const PACKS = {
  plumber: [
    { id: "pl_visit", n: "Visit + quote", p: 199, d: "Plumber aakar dekhega aur rate batayega" },
    { id: "pl_tap", n: "Tap / mixer repair", p: 299, d: "Leak ya tootta hua tap, 1 piece" },
    { id: "pl_leak", n: "Pipe / joint leakage", p: 499, d: "Wall ya sink ke neeche leakage" },
    { id: "pl_drain", n: "Drain / blockage opening", p: 599, d: "Kitchen ya bathroom ki jaam line" },
    { id: "pl_tank", n: "Water tank cleaning", p: 899, d: "Overhead tank, 1000 L tak" },
    { id: "pl_bath", n: "Bathroom fitting set", p: 1499, d: "Naye fittings lagwana (labour)" }
  ],
  electrician: [
    { id: "el_visit", n: "Visit + quote", p: 199, d: "Fault check aur rate" },
    { id: "el_switch", n: "Switch / point repair", p: 249, d: "Socket, switch ya holder" },
    { id: "el_fan", n: "Fan install / repair", p: 349, d: "Ceiling ya wall fan, 1 piece" },
    { id: "el_mcb", n: "MCB / short circuit", p: 449, d: "Baar baar trip hone ki jaanch" },
    { id: "el_inv", n: "Inverter / UPS wiring", p: 899, d: "Connection aur load setup" },
    { id: "el_house", n: "Full house safety check", p: 1499, d: "Wiring, earthing, MCB report" }
  ],
  lawyer: [
    { id: "lw_talk", n: "Legal consultation", p: 599, d: "30 minute call ya meeting" },
    { id: "lw_notice", n: "Legal notice draft", p: 1999, d: "Notice draft + bhejne ki guide" },
    { id: "lw_sale", n: "Sale agreement review", p: 2499, d: "Aapke draft ki line by line jaanch" },
    { id: "lw_title", n: "Property title check", p: 3999, d: "Ownership aur documents ki jaanch" }
  ],
  loan_agent: [
    { id: "ln_elig", n: "Eligibility check", p: 499, d: "Kitna loan milega, kaunsa bank" },
    { id: "ln_home", n: "Home loan file", p: 2999, d: "Documents se sanction tak madad" },
    { id: "ln_lap", n: "Loan against property", p: 3999, d: "LAP file processing" }
  ],
  documentation: [
    { id: "dc_cert", n: "Certified copy / Index-II", p: 599, d: "Registry ki certified copy" },
    { id: "dc_712", n: "7/12 + mutation help", p: 799, d: "Extract aur naam entry ki madad" },
    { id: "dc_rent", n: "Rent / L&L agreement", p: 999, d: "E-stamp aur agreement ka kaam" },
    { id: "dc_noc", n: "Society NOC / transfer", p: 1499, d: "Society ke documents ka kaam" },
    { id: "dc_reg", n: "Property registration help", p: 4999, d: "Sub-registrar tak poori madad" }
  ]
};
export const CUSTOM_PACK = { id: "custom", n: "Apna budget batayein", p: 0, d: "Kaam alag hai? Apna estimate likhein" };
