(function(){document.documentElement.classList.add('js');
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var mb=$('.mb'),nv=$('nav');if(mb)mb.onclick=function(){var o=nv.classList.toggle('on');mb.setAttribute('aria-expanded',o)};
$$('nav a').forEach(function(a){a.addEventListener('click',function(){nv.classList.remove('on')})});
var io=window.IntersectionObserver?new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12}):null;
function rv(){$$('.rv:not(.in)').forEach(function(el){io?io.observe(el):el.classList.add('in')})}rv();
if(window.PREVIEW){var P=$$('.pg');function show(){var h=(location.hash||'#home').slice(1),f=false;P.forEach(function(p){var on=p.dataset.page===h;if(on)f=true;p.classList.toggle('on',on)});if(!f){h='home';P[0].classList.add('on')}
$$('nav a').forEach(function(a){if(a.getAttribute('href')==='#'+h)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});window.scrollTo(0,0);rv()}
window.addEventListener('hashchange',show);show()}
$$('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var ok=$('.ok',f),er=$('.er',f),sb=$('button',f);ok.textContent=er.textContent='';var d={};new FormData(f).forEach(function(v,k){d[k]=v});
if(window.PREVIEW){var L=['Hello! I am '+d.name+' ('+d.mobile+').',(f.dataset.k==='event'?'I want to book: ':'I am interested in: ')+d.interest+'.'];if(d.date)L.push('Date: '+d.date);if(d.venue)L.push('Venue: '+d.venue);if(d.guests)L.push('Guests: '+d.guests);if(d.msg)L.push(d.msg);
var a=document.createElement('a');a.className='btn';a.target='_blank';a.rel='noopener';a.style.marginTop='6px';a.textContent='Tap to send on WhatsApp';a.href='https://wa.me/918451876711?text='+encodeURIComponent(L.join('\n'));ok.appendChild(a);return}
if(f.dataset.k==='event')d.interest='Event: '+d.interest;sb.disabled=true;fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok&&!j.ok)throw new Error(j.error||'Could not send. Please call or WhatsApp 8451876711.');f.reset();ok.textContent=j.notification==='pending'?'Request received. Please WhatsApp us if you need an immediate reply.':'Thank you! We will contact you soon.'})}).catch(function(x){er.textContent=x.message}).then(function(){sb.disabled=false})})});
var U=location.href.split('#')[0],T='Shankar Pote Dance & Zumba Studio, Badlapur',sw=$('#sw'),sn=$('#sn'),cp=$('#cp'),cm=$('#cm');
if(sw)sw.href='https://wa.me/?text='+encodeURIComponent(T+' - '+U);if(sn){if(!navigator.share)sn.style.display='none';else sn.onclick=function(){navigator.share({title:T,url:U}).catch(function(){})}}
if(cp)cp.onclick=function(){(navigator.clipboard?navigator.clipboard.writeText(U):Promise.reject()).then(function(){cm.textContent='Link copied.'}).catch(function(){cm.textContent=U})}})();
