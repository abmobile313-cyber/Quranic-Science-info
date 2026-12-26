import crypto from "node:crypto";
import W from "./w.mjs";
const secret="wrongsecret0123456789abcdef01234";
const mk = (o)=>JSON.stringify(o);
const good = mk({object:"whatsapp_business_account",entry:[{id:"2313685696074815",changes:[{field:"messages",value:{metadata:{phone_number_id:"1460168003840499"},messages:[],statuses:[]}}]}]});
const badAcc = mk({object:"whatsapp_business_account",entry:[{id:"999",changes:[]}]});
const badPh = mk({object:"whatsapp_business_account",entry:[{id:"2313685696074815",changes:[{value:{metadata:{phone_number_id:"111"}}}]}]});
const notWa = mk({object:"page",entry:[{id:"2313685696074815"}]});
const env = { WA_APP_SECRET: secret, WA_VERIFY_TOKEN: "x", WA_PHONE_ID:"1460168003840499" };
const call = async (b, asn, e=env, sig="sha256="+"0".repeat(64)) => { const r = new Request("https://x.dev/whatsapp",{method:"POST",body:b,headers:{"x-hub-signature-256":sig}}); if(asn!==undefined) Object.defineProperty(r,"cf",{value:{asn}}); try{ return (await W.fetch(r,e,{waitUntil(){}})).status }catch(x){return "threw:"+x.message.slice(0,30)} };
const sign=(b,s)=>"sha256="+crypto.createHmac("sha256",s).update(b).digest("hex");
const ol=console.log; console.log=()=>{};
const out={
 good_meta_wrongsecret: await call(good,32934),
 good_other_asn: await call(good,15169),
 no_cf: await call(good),
 bad_account_meta: await call(badAcc,32934),
 bad_phone_meta: await call(badPh,32934),
 notwa_meta: await call(notWa,32934),
 garbage_meta: await call("zzz",32934),
 good_validsig_noasn: await call(good,undefined,env,sign(good,secret)),
 nosecret_meta_good: await call(good,32934,{WA_VERIFY_TOKEN:"x",WA_PHONE_ID:"1460168003840499"}),
 nosecret_other: await call(good,15169,{WA_VERIFY_TOKEN:"x"}),
};
console.log=ol; console.log(out);
