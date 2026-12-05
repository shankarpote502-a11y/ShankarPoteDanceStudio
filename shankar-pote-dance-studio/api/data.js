const L=require('./_lib');
const parse=s=>{try{return JSON.parse(s||'{}')}catch(e){return{}}};
module.exports=L.wrap(async(req,res)=>{const me=await L.me(req);if(!me)return res.status(401).json({error:'Please sign in'});
if(req.method==='GET'){let core=await L.r('GET','core');
if(core&&me.role!=='owner'){const c=parse(core);delete c.exp;core=JSON.stringify(c)}
const f=await L.r('HGETALL','att'),att={};for(let i=0;i<f.length;i+=2)att[f[i]]=f[i+1];return res.json({core,att})}
if(req.method==='PUT'){const b=L.body(req);
if(typeof b.core==='string'){if(b.core.length>900000)return res.status(413).json({error:'Data too large'});let c=parse(b.core);
if(me.role!=='owner'){const old=parse(await L.r('GET','core'));c.exp=old.exp||[];c.staff=old.staff||c.staff;if(old.name)c.name=old.name}
await L.r('SET','core',JSON.stringify(c))}
for(const m in(b.att||{})){if(/^\d{4}-\d{2}$/.test(m)&&typeof b.att[m]==='string'&&b.att[m].length<900000)await L.r('HSET','att',m,b.att[m])}
return res.json({ok:true})}
res.status(405).json({error:'Method not allowed'})});
