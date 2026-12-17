/* SAIS Help: floating help button with searchable FAQs and an "Ask us" form.
   Questions go to Netlify Forms (form "help-question"); submission-created emails info@ and the asker. */
(function(){
if(window.__saisHelp)return;window.__saisHelp=1;
var FAQ=[{"q": "What does MICE mean, and is SAIS Events a MICE company?", "a": "MICE stands for Meetings, Incentives, Conferences and Exhibitions. SAIS Events is a MICE company based in Nairobi, Kenya. We focus on the business side of events: we source, qualify and connect buyers, exhibitors and delegates for international exhibitions, hosted buyer programmes, trade missions and business forums. We do not sell event tickets, and we do not organise the exhibitions ourselves."}, {"q": "What is the difference between a hosted buyer programme and a buyer delegation?", "a": "A hosted buyer programme is run by the exhibition organiser. Selected buyers receive benefits paid for by the organiser, and these differ by show. The organiser decides who is approved. A buyer delegation is a group that SAIS Events coordinates. Members pay their own travel, and we handle registration, matchmaking and visa invitation letters."}, {"q": "Do you organise trade missions and factory visits?", "a": "Yes. We put together business delegations and customised factory visits for buyers who want to meet manufacturers directly. Past visits have covered China, the UAE, India, Egypt and Morocco. Tell us your product, target volumes and timing, and we plan the visit around them."}, {"q": "What is SAIS Events?", "a": "SAIS Events is a MICE and international trade events company based in Nairobi, Kenya, with a team in Dubai. We source vetted delegates, hosted buyers and exhibitors from Africa and the Middle East for international trade expos, and we serve clients worldwide."}, {"q": "What is a hosted buyer programme?", "a": "A hosted buyer programme is run by the expo organiser. Qualified buyers get benefits such as free hotel nights, airport and expo transfers, and pre-arranged B2B meetings with exhibitors. In return, buyers attend their meetings and visit the show. The benefits differ for each expo."}, {"q": "How do I register for an expo with SAIS Events?", "a": "First, create your free company profile on <a href=\"/market.html\">SAIS MatchMarket</a> so we can vet your company. Then register for the expo you want from our <a href=\"/index.html#expos\">expo list</a>. We prepare your application and send it to the organiser."}, {"q": "How does SAIS Events vet delegates?", "a": "You create a company profile on SAIS MatchMarket with your website or social page, what you buy and sell, and your markets. Our team checks that your business is real and active, reviews your buying needs, and may ask for your company registration documents. Vetted companies are then put forward to organisers."}, {"q": "What documents will I need?", "a": "Usually a valid passport, your company registration certificate or chamber of commerce certificate, and a tax certificate. Some organisers also ask for proof of your flight booking. We tell you exactly what each expo needs."}, {"q": "How early should I apply?", "a": "As early as possible. Hosted buyer places are limited and organisers set deadlines, often 6 to 8 weeks before the show."}, {"q": "Does it cost anything to join?", "a": "Joining our delegate programme and SAIS MatchMarket is free. Delegates pay for their own flights. Extra services such as visa processing, flight booking and one-on-one sourcing consultations are agreed with you before any work starts. Our optional <a href=\"/vip-members.html\">VIP Members Programme</a> has a one-time fee of USD 300."}, {"q": "Do you guarantee a hosted buyer place?", "a": "No. The expo organiser reviews every application and makes the final decision. We prepare a strong application and recommend vetted companies, but we never promise approval."}, {"q": "Do you help with visas and flights?", "a": "Yes. We prepare visa invitation letters for the expos we coordinate, and our partner visa and flight ticketing agents help delegates with visa applications and air tickets."}, {"q": "Which expos do you cover?", "a": "We work with expos in China, Türkiye, Egypt, the UAE, India, Europe and the Americas. Our current official partner expos include AGROEXPO 2027 in İzmir, Türkiye, AFROPLAST 2027 in Cairo, Egypt, and ALUMINIUM CHINA 2027 in Shanghai. See the full list on our <a href=\"/index.html#expos\">expos page</a>."}, {"q": "Which countries can delegates come from?", "a": "We bring delegates from across Africa and the Middle East, including the UAE and the wider Gulf."}, {"q": "What is SAIS MatchMarket?", "a": "<a href=\"/matchmarket.html\">SAIS MatchMarket</a> is our free B2B platform. Buyers, importers, exporters, manufacturers, suppliers and expo organisers create a company profile, get vetted, and are matched with partners. Members can message each other, book meetings and open deal rooms. Conversations are private to the two companies and SAIS."}, {"q": "What is the SAIS VIP Members Programme?", "a": "VIP members pay a one-time fee of USD 300. We vet their company, assess their import and export capacity, and recommend them first to organisers, manufacturers and buyers at every expo we work with. <a href=\"/vip-members.html\">Read more about VIP membership</a>."}, {"q": "Can SAIS Events help my company exhibit abroad?", "a": "Yes. For selected expos we recruit African exhibitors, share booth and pavilion options, and help with registration, visas and travel. Tell us which product and market you want to reach on <a href=\"/https://wa.me/254722170385\">WhatsApp</a>."}, {"q": "How do expo organisers work with SAIS Events?", "a": "Organisers appoint SAIS Events as a regional delegate sourcing agent under a written agreement. We recruit and vet buyers through SAIS MatchMarket, industry associations, our business community networks and direct pitching, and we send weekly progress reports. <a href=\"/partner.html\">See how we work with organisers</a>."}, {"q": "How do organisers pay SAIS Events?", "a": "We agree the terms in a written contract before we start. Usually the organiser pays a fee per approved and attending buyer company, or a commission on exhibitors we bring. There are no hidden costs for our marketing, booths or printing."}, {"q": "How fast can SAIS Events start recruiting?", "a": "As soon as the agreement is signed. We list the show on our website and SAIS MatchMarket, share it with our business networks and associations, and send weekly progress reports."}, {"q": "Which buyers can SAIS Events bring to an expo?", "a": "Importers, distributors, manufacturers, factory owners, food and beverage producers, farmers and agribusinesses, packaging companies, recyclers, and procurement managers from Africa and the Middle East. We match recruitment to the buyer profile each organiser asks for."}, {"q": "How do I contact SAIS Events?", "a": "Email <a href=\"/mailto:info@saisevents.com\">info@saisevents.com</a> or WhatsApp <a href=\"/https://wa.me/254722170385\">+254 722 170 385</a>. Join our <a href=\"/https://whatsapp.com/channel/0029VbB97FCISTkRZscbs42b\">WhatsApp channel</a> for new expos and hosted buyer places."}];
var TOP=[4,5,7,9,10];
var WA="254722170385";
var css=`
#sh-btn{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:8px;background:#04211A;color:#F6F0E2;border:1px solid rgba(217,180,73,.55);border-radius:999px;padding:12px 18px;font:700 15px 'DM Sans',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(4,33,26,.28)}
#sh-btn svg{width:20px;height:20px}
#sh-panel{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:calc(max(18px,env(safe-area-inset-bottom)) + 62px);z-index:2147483001;width:380px;max-width:calc(100vw - 24px);max-height:min(640px,calc(100vh - 110px));display:flex;flex-direction:column;background:#F6F0E2;color:#04211A;border-radius:18px;overflow:hidden;box-shadow:0 18px 48px rgba(4,33,26,.35);font:15px/1.5 'DM Sans',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}
#sh-panel[hidden]{display:none!important}
.sh-head{background:linear-gradient(135deg,#04211A,#0B3A2C);color:#F6F0E2;padding:22px 22px 54px;position:relative}
.sh-head h2{margin:0;font:600 24px/1.2 'Fraunces',Georgia,serif;color:#F6F0E2}
.sh-head p{margin:6px 0 0;color:#D9B449;font-size:14px}
.sh-x{position:absolute;top:14px;right:14px;width:34px;height:34px;border-radius:10px;border:0;background:rgba(246,240,226,.14);color:#F6F0E2;font-size:20px;cursor:pointer;line-height:1}
.sh-body{position:relative;z-index:1;overflow:auto;padding:0 14px 16px;margin-top:-40px}
.sh-card{background:#fff;border-radius:14px;padding:16px;box-shadow:0 2px 10px rgba(4,33,26,.08);margin-bottom:12px}
.sh-card h3{margin:0 0 10px;font-size:16px;font-weight:700}
.sh-search{display:flex;border:1px solid rgba(4,33,26,.2);border-radius:10px;overflow:hidden}
.sh-search input{flex:1;min-width:0;border:0;padding:11px 12px;font:inherit;color:#04211A;background:#fff;outline:none}
.sh-lbl{margin:14px 0 8px;font-size:12px;color:#46524D;text-transform:uppercase;letter-spacing:.06em}
.sh-q{display:block;width:100%;text-align:left;border:0;background:#F3EEE2;border-radius:10px;padding:11px 12px;margin:0 0 8px;font:inherit;font-size:14px;color:#04211A;cursor:pointer}
.sh-q:hover{background:#EBE3CF}
.sh-a{font-size:14px;color:#26332E;padding:2px 4px 12px}
.sh-a a{color:#7A6320;font-weight:700}
.sh-back{border:0;background:none;color:#7A6320;font-family:inherit;font-weight:700;font-size:14px;cursor:pointer;padding:0 0 10px}
.sh-none{font-size:14px;color:#46524D;margin:4px 0 0}
.sh-form label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px}
.sh-form input,.sh-form textarea{width:100%;box-sizing:border-box;border:1px solid rgba(4,33,26,.22);border-radius:10px;padding:10px 12px;font:inherit;color:#04211A;background:#fff}
.sh-form textarea{min-height:84px;resize:vertical}
.sh-go{margin-top:14px;width:100%;border:0;border-radius:999px;background:#04211A;color:#F6F0E2;padding:12px;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}
.sh-go[disabled]{opacity:.6}
.sh-err{color:#A33;font-size:13px;margin:8px 0 0}
.sh-ok{text-align:center;padding:8px 4px}
.sh-ok b{display:block;font-size:17px;margin-bottom:6px}
.sh-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;border:1px solid #04211A;border-radius:999px;padding:10px;color:#04211A;text-decoration:none;font-weight:700;font-size:14px}
.sh-hp{position:absolute;left:-9999px}
@media (max-width:480px){#sh-panel{right:12px;left:12px;width:auto;max-width:none}#sh-btn span{display:none}#sh-btn{padding:14px}}
`;
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function el(h){var d=document.createElement('div');d.innerHTML=h.trim();return d.firstChild}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var btn=el('<button id="sh-btn" type="button" aria-expanded="false" aria-controls="sh-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg><span>Help</span></button>');
var panel=el(`<section id="sh-panel" role="dialog" aria-label="SAIS Events help" hidden>
<div class="sh-head"><h2>Welcome to SAIS Help</h2><p>Ask us anything about expos, hosted buyer places and MatchMarket.</p><button class="sh-x" type="button" aria-label="Close">&times;</button></div>
<div class="sh-body">
<div class="sh-card"><h3>Got questions?</h3>
<div class="sh-search"><input type="search" placeholder="Search for help" aria-label="Search for help"></div>
<div class="sh-lbl">Suggested questions</div><div class="sh-list"></div></div>
<div class="sh-card"><h3>Ask us a question</h3><p style="margin:0;font-size:14px;color:#46524D">Leave your details and we reply on WhatsApp or email, usually within 24 hours.</p>
<form class="sh-form" novalidate>
<p class="sh-hp"><label>Leave empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
<label for="sh-n">Your name</label><input id="sh-n" name="name" autocomplete="name" required>
<label for="sh-e">Email address</label><input id="sh-e" name="email" type="email" autocomplete="email" required>
<label for="sh-w">WhatsApp number</label><input id="sh-w" name="whatsapp" type="tel" autocomplete="tel" placeholder="+254 7XX XXX XXX" required>
<label for="sh-m">Your question</label><textarea id="sh-m" name="question" required></textarea>
<p class="sh-err" hidden></p>
<button class="sh-go" type="submit">Send my question</button>
</form>
<a class="sh-wa" href="https://wa.me/${WA}?text=${encodeURIComponent("Hello SAIS Events, I found you on saisevents.com and I have a question about ")}" target="_blank" rel="noopener">Or chat with us on WhatsApp</a>
</div></div></section>`);
document.body.appendChild(panel);document.body.appendChild(btn);
var list=panel.querySelector('.sh-list'),search=panel.querySelector('.sh-search input'),lbl=panel.querySelector('.sh-lbl');
function render(idx,label){
 lbl.textContent=label;list.innerHTML='';
 if(!idx.length){list.innerHTML='<p class="sh-none">No answer found. Ask us below and we will reply.</p>';return}
 idx.forEach(function(i){var b=el('<button type="button" class="sh-q"></button>');b.textContent=FAQ[i].q;b.onclick=function(){open1(i)};list.appendChild(b)});
}
function open1(i){
 lbl.textContent='Answer';list.innerHTML='';
 var back=el('<button type="button" class="sh-back">&larr; Back to questions</button>');back.onclick=function(){run()};
 var q=el('<div class="sh-q" style="cursor:default;font-weight:700"></div>');q.textContent=FAQ[i].q;
 var a=el('<div class="sh-a"></div>');a.innerHTML=FAQ[i].a;
 list.appendChild(back);list.appendChild(q);list.appendChild(a);
}
function run(){
 var v=search.value.trim().toLowerCase();
 if(!v){render(TOP,'Suggested questions');return}
 var words=v.split(/\s+/).filter(function(w){return w.length>1});
 var hits=FAQ.map(function(f,i){var t=(f.q+' '+f.a.replace(/<[^>]+>/g,'')).toLowerCase();var s=0;words.forEach(function(w){if(f.q.toLowerCase().indexOf(w)>-1)s+=3;else if(t.indexOf(w)>-1)s+=1});return[s,i]}).filter(function(x){return x[0]>0}).sort(function(a,b){return b[0]-a[0]}).slice(0,6).map(function(x){return x[1]});
 render(hits,'Results');
}
search.addEventListener('input',run);run();
function toggle(show){panel.hidden=!show;btn.setAttribute('aria-expanded',show?'true':'false');if(show)setTimeout(function(){search.focus()},50)}
btn.onclick=function(){toggle(panel.hidden)};
panel.querySelector('.sh-x').onclick=function(){toggle(false);btn.focus()};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)toggle(false)});
var form=panel.querySelector('form'),err=panel.querySelector('.sh-err'),go=panel.querySelector('.sh-go');
form.addEventListener('submit',function(e){
 e.preventDefault();err.hidden=true;
 var d=new FormData(form),n=(d.get('name')||'').trim(),em=(d.get('email')||'').trim(),w=(d.get('whatsapp')||'').trim(),q=(d.get('question')||'').trim();
 var bad=!n?'Please add your name.':!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)?'Please add a valid email address.':w.replace(/\D/g,'').length<9?'Please add your WhatsApp number with country code.':!q?'Please type your question.':'';
 if(bad){err.textContent=bad;err.hidden=false;return}
 var body=new URLSearchParams();body.append('form-name','help-question');
 d.forEach(function(v,k){body.append(k,v)});body.append('page',location.pathname);
 try{var r=localStorage.getItem('sais_ref');if(r)body.append('coordinator_ref',r)}catch(x){}
 go.disabled=true;go.textContent='Sending...';
 fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()}).then(function(r){
  if(!r.ok)throw 0;
  form.parentNode.replaceChild(el('<div class="sh-ok"><b>Thank you, '+esc(n.split(' ')[0])+'.</b>We have your question and will reply on WhatsApp or email, usually within 24 hours.</div>'),form);
 }).catch(function(){go.disabled=false;go.textContent='Send my question';err.textContent='Sorry, that did not send. Please try again, or chat with us on WhatsApp.';err.hidden=false});
});
})();
