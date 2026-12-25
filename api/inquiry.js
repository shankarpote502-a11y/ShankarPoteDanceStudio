const L=require('./_lib');
const cut=(v,n)=>String(v==null?'':v).trim().slice(0,n);
async function notify(r,host){const key=process.env.RESEND_API_KEY,to=process.env.NOTIFY_EMAIL;if(!key||!to)throw new Error('Email notifications are not configured. Set RESEND_API_KEY and NOTIFY_EMAIL in Vercel.');
const text=['New '+r.kind+' request','','Name: '+r.name,'Mobile: '+r.mobile,'Interested in: '+r.interest,r.msg?'Details: '+r.msg:'','Received: '+r.date,'','WhatsApp: https://wa.me/91'+r.mobile,'Accept or decline it in the studio app: https://'+host+'/app'].filter(x=>x!==undefined).join('\n');
const x=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({from:process.env.MAIL_FROM||'Studio Requests <onboarding@resend.dev>',to:to.split(',').map(s=>s.trim()),subject:'New '+r.kind+' request: '+r.name+' ('+r.mobile+')',text})});
if(!x.ok)throw new Error('Resend rejected the notification: '+x.status+' '+await x.text());return true}
module.exports=L.wrap(async(req,res)=>{
if(req.method==='POST'){const b=L.body(req);
if(b.action){const me=await L.me(req);if(!me)return res.status(401).json({error:'Please sign in'});
if(!['accept','decline'].includes(b.action))return res.status(400).json({error:'Unknown action'});
const raw=await L.r('HGET','req',String(b.id||''));if(!raw)return res.status(404).json({error:'Request not found'});const it=JSON.parse(raw);
if(it.status!=='Pending')return res.status(409).json({error:'Already '+it.status.toLowerCase()+' by '+(it.by||'someone')});
it.status=b.action==='accept'?'Accepted':'Declined';it.by=me.name;it.at=new Date().toISOString();await L.r('HSET','req',it.id,JSON.stringify(it));return res.json({item:it})}
if(b.website)return res.json({ok:true});
const name=cut(b.name,80),mobile=String(b.mobile||'').replace(/\D/g,'').slice(-10),interest=cut(b.interest,80)||'General inquiry';
if(!name||mobile.length!==10)return res.status(400).json({error:'Please enter your name and a 10-digit mobile number.'});
const ip=String((req.headers['x-forwarded-for']||'x').split(',')[0]).trim(),k='ip:'+ip,n=await L.r('INCR',k);if(n===1)await L.r('EXPIRE',k,3600);
if(n>5)return res.status(429).json({error:'Too many requests. Please call or WhatsApp 8451876711.'});
const ev=[b.date&&'Date: '+cut(b.date,20),b.venue&&'Venue: '+cut(b.venue,100),b.guests&&'Guests: '+cut(b.guests,20)].filter(Boolean).join(', '),m0=cut(b.msg,500);
const r={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name,mobile,interest,msg:(ev?ev+(m0?'. ':''):'')+m0,kind:/^Event/i.test(interest)?'Event':/^(Kids|Adult|Zumba|Yoga)/i.test(interest)?'Class':'General',status:'Pending',date:new Date().toISOString().slice(0,10),ts:Date.now()};
await L.r('HSET','req',r.id,JSON.stringify(r));let notification='sent';try{await notify(r,req.headers.host)}catch(e){notification='pending';console.error('Email error',e.message)}return res.status(notification==='sent'?200:202).json({ok:true,notification})}
const me=await L.me(req);if(!me)return res.status(401).json({error:'Please sign in'});
if(req.method==='GET'){const f=await L.r('HGETALL','req'),items=[];for(let i=0;i<f.length;i+=2){try{items.push(JSON.parse(f[i+1]))}catch(e){}}items.sort((a,b)=>b.ts-a.ts);return res.json({items:items.slice(0,300)})}
res.status(405).json({error:'Method not allowed'})});
