const express=require("express");
const path=require("path");
const app=express();
const PORT=process.env.PORT||3000;
const TIMEOUT=7000;
app.disable("x-powered-by");
app.use(express.json({limit:"32kb"}));
app.use(express.static(path.join(__dirname,"public"),{maxAge:process.env.NODE_ENV==="production"?"1h":0}));
function normalizeBaseUrl(input){let v=String(input||"").trim();if(!v)throw new Error("กรุณาระบุ Server URL หรือ IP");if(!/^https?:\/\//i.test(v))v=`http://${v}`;const u=new URL(v);if(!["http:","https:"].includes(u.protocol))throw new Error("รองรับเฉพาะ http และ https");return `${u.protocol}//${u.host}`;}
async function fetchJson(url){const c=new AbortController();const t=setTimeout(()=>c.abort(),TIMEOUT);try{const r=await fetch(url,{signal:c.signal,headers:{"User-Agent":"223G/1.0","Accept":"application/json"}});if(!r.ok)throw new Error(`223G ตอบกลับ HTTP ${r.status}`);return await r.json();}finally{clearTimeout(t);}}
app.get("/api/health",(_q,r)=>r.json({ok:true,service:"223G",time:new Date().toISOString()}));
app.get("/api/server",async(req,res)=>{try{const base=normalizeBaseUrl(req.query.url);const [a,b,c]=await Promise.allSettled([fetchJson(`${base}/info.json`),fetchJson(`${base}/dynamic.json`),fetchJson(`${base}/players.json`)]);const info=a.status==="fulfilled"?a.value:null,dynamic=b.status==="fulfilled"?b.value:null,players=c.status==="fulfilled"?c.value:null;if(!info&&!dynamic&&!players)throw new Error("ไม่สามารถเชื่อมต่อ 223G Server ได้ หรือ Server ไม่เปิด endpoint ที่ต้องใช้");res.json({ok:true,server:{info,dynamic,players,playerCount:Array.isArray(players)?players.length:null}});}catch(e){res.status(400).json({ok:false,error:e?.name==="AbortError"?"เชื่อมต่อ 223G Server หมดเวลา":(e?.message||"เกิดข้อผิดพลาด")});}});
app.get("*",(_q,r)=>r.sendFile(path.join(__dirname,"public","index.html")));
process.on("unhandledRejection",e=>console.error("Unhandled rejection:",e));
process.on("uncaughtException",e=>console.error("Uncaught exception:",e));
app.listen(PORT,"0.0.0.0",()=>console.log(`223G running on port ${PORT}`));
