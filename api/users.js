const L=require('./_lib');
module.exports=L.wrap(async(req,res)=>{const me=await L.me(req);if(!me||me.role!=='owner')return res.status(403).json({error:'Owner only'});
if(req.method==='GET'){const f=await L.r('HGETALL','users'),users=[];for(let i=0;i<f.length;i+=2){const x=JSON.parse(f[i+1]);users.push({email:f[i],name:x.name,role:x.role})}return res.json({users})}
if(req.method==='POST'){const b=L.body(req),email=String(b.email||'').trim().toLowerCase();
if(!/^\S+@\S+\.\S+$/.test(email)||String(b.password||'').length<8)return res.status(400).json({error:'Enter a valid email and a password of 8+ characters'});
if(email===me.email&&b.role!=='owner')return res.status(400).json({error:'You cannot remove your own owner role'});
await L.r('HSET','users',email,JSON.stringify({name:String(b.name||email).slice(0,60),role:b.role==='owner'?'owner':'staff',h:L.hash(b.password)}));return res.json({ok:true})}
if(req.method==='DELETE'){const email=String((req.query||{}).email||'').toLowerCase();if(email===me.email)return res.status(400).json({error:'You cannot delete your own account'});await L.r('HDEL','users',email);return res.json({ok:true})}
res.status(405).json({error:'Method not allowed'})});
