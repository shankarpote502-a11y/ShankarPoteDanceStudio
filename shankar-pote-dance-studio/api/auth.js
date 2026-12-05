const L=require('./_lib');
module.exports=L.wrap(async(req,res)=>{
if(req.method==='GET'){const u=await L.me(req);if(u)return res.json({user:u});return res.json({user:null,setup:(await L.r('HLEN','users'))===0})}
if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
const b=L.body(req),a=b.action,email=String(b.email||'').trim().toLowerCase();
if(a==='logout'){L.setCookie(res,'',0);return res.json({ok:true})}
const start=(u)=>{L.setCookie(res,L.sign({e:u.email,x:Date.now()+30*864e5}),30*86400);res.json({user:u})};
if(a==='setup'){if((await L.r('HLEN','users'))!==0)return res.status(403).json({error:'Setup is already done'});
if(!process.env.SETUP_KEY||b.key!==process.env.SETUP_KEY)return res.status(403).json({error:'Wrong setup key'});
if(!/^\S+@\S+\.\S+$/.test(email)||String(b.password||'').length<8)return res.status(400).json({error:'Enter a valid email and a password of 8+ characters'});
const u={name:String(b.name||'Owner').slice(0,60),role:'owner'};await L.r('HSET','users',email,JSON.stringify(Object.assign({h:L.hash(b.password)},u)));return start(Object.assign({email},u))}
if(a==='login'){const k='rl:'+email,n=await L.r('INCR',k);if(n===1)await L.r('EXPIRE',k,900);if(n>10)return res.status(429).json({error:'Too many attempts. Try again in 15 minutes.'});
const raw=await L.r('HGET','users',email);const x=raw&&JSON.parse(raw);
if(!x||!L.check(String(b.password||''),x.h))return res.status(401).json({error:'Wrong email or password'});
await L.r('DEL',k);return start({email,name:x.name,role:x.role})}
res.status(400).json({error:'Unknown action'})});
