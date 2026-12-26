import * as NEW from "./w.mjs";
let calls=0, kv={}; const fs={get:async()=>{calls++;return null},query:async()=>{calls++;return []},merge:async()=>{calls++;return {}},add:async()=>{calls++;return {}}};
const BACKUP={put:async(k,v)=>{calls++;kv[k]=v}};
// 2:05 AM IST = 20:35 UTC previous day
const out=await NEW.runCron({SITE:"x",BACKUP},fs,Date.parse("2026-12-25T20:35:00Z"),async()=>({ok:true,json:async()=>({}),text:async()=>""}));
console.log("backup written:",Object.keys(kv),"total calls (incl KV):",calls,"errors:",out.errors,"skipped:",out.skipped);
