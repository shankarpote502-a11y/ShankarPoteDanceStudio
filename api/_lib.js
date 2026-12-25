const crypto=require('crypto');
const URL_=process.env.KV_REST_API_URL||process.env.UPSTASH_REDIS_REST_URL||process.env.UPSTASH_KV_REST_API_URL||process.env.REDIS_REST_API_URL||process.env.VERCEL_KV_REST_API_URL,TOK=process.env.KV_REST_API_TOKEN||process.env.UPSTASH_REDIS_REST_TOKEN||process.env.UPSTASH_KV_REST_API_TOKEN||process.env.REDIS_REST_API_TOKEN||process.env.VERCEL_KV_REST_API_TOKEN;
async function r(...cmd){if(!URL_||!TOK)throw new Error('Database is not connected (missing KV_REST_API_URL / KV_REST_API_TOKEN)');
const x=await fetch(URL_,{method:'POST',headers:{Authorization:'Bearer '+TOK},body:JSON.stringify(cmd)});const j=await x.json();if(j.error)throw new Error(j.error);return j.result}
const sec=()=>{if(!process.env.SESSION_SECRET)throw new Error('SESSION_SECRET is not set');return process.env.SESSION_SECRET};
const mac=d=>crypto.createHmac('sha256',sec()).update(d).digest('base64url');
const sign=p=>{const d=Buffer.from(JSON.stringify(p)).toString('base64url');return d+'.'+mac(d)};
function verify(t){if(!t)return null;const[d,s]=t.split('.');if(!d||!s)return null;const e=mac(d);if(s.length!==e.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(e)))return null;try{const p=JSON.parse(Buffer.from(d,'base64url'));return p.x>Date.now()?p:null}catch(e){return null}}
const hash=(pw,salt=crypto.randomBytes(16).toString('hex'))=>salt+':'+crypto.scryptSync(pw,salt,64).toString('hex');
function check(pw,h){const[s,x]=h.split(':'),y=crypto.scryptSync(pw,s,64).toString('hex');return x.length===y.length&&crypto.timingSafeEqual(Buffer.from(x),Buffer.from(y))}
const sid=req=>{const m=(req.headers.cookie||'').match(/(?:^|; )sid=([^;]+)/);return m&&m[1]};
async function me(req){const p=verify(sid(req));if(!p)return null;const u=await r('HGET','users',p.e);if(!u)return null;const x=JSON.parse(u);return{email:p.e,name:x.name,role:x.role}}
const body=req=>{try{return typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{})}catch(e){return{}}};
const setCookie=(res,v,age)=>res.setHeader('Set-Cookie','sid='+v+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+age);
const wrap=f=>async(req,res)=>{try{await f(req,res)}catch(e){console.error(e);res.status(500).json({error:e.message})}};
module.exports={r,sign,hash,check,me,body,setCookie,wrap};
