/* "Who is going" box on expo pages: live counts from SAIS MatchMarket (no names or contacts). */
(function(){
var box=document.querySelector('[data-going]');if(!box)return;var expo=box.getAttribute('data-going');
var URL_='https://hbobppslyikleonzvzxp.supabase.co/rest/v1/rpc/expo_going',KEY='sb_publishable_G-a5q9AhRKqdAWIwDUonuA_BGVupI6s';
var plural={Buyer:'Buyers',Importer:'Importers',Manufacturer:'Manufacturers',Supplier:'Suppliers',Exporter:'Exporters','Service provider':'Service providers',Distributor:'Distributors'};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var css='.wg{max-width:1100px;margin:28px auto;padding:0 max(16px,env(safe-area-inset-left))}.wg-c{background:#04211A;color:#F6F0E2;border-radius:20px;padding:28px;border:1px solid rgba(217,180,73,.35)}.wg-k{color:#D9B449;font:700 12px/1 "DM Sans",Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase}.wg-h{font:700 clamp(26px,4vw,38px)/1.15 Fraunces,Georgia,serif;margin:10px 0 6px;color:#F6F0E2}.wg-p{margin:0 0 16px;color:rgba(246,240,226,.85);font:16px/1.5 "DM Sans",Arial,sans-serif}.wg-row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.wg-chip{background:rgba(246,240,226,.1);border:1px solid rgba(246,240,226,.18);border-radius:999px;padding:6px 12px;font:600 14px "DM Sans",Arial,sans-serif;color:#F6F0E2}.wg-chip b{color:#D9B449}.wg-a{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:8px}.wg-btn{background:#D9B449;color:#04211A;text-decoration:none;border-radius:999px;padding:12px 22px;font:700 15px "DM Sans",Arial,sans-serif}.wg-n{font:14px "DM Sans",Arial,sans-serif;color:rgba(246,240,226,.7)}';
function rpc(fn){return fetch(URL_.replace('expo_going',fn),{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_expo:expo})}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
Promise.all([rpc('expo_going'),rpc('expo_public_reviews')]).then(function(res){
 var d=res[0],rv=res[1],html='';
 if(d&&d.total>=5){
  var cs=(d.top_countries||[]).map(function(x){return '<span class="wg-chip">'+esc(x.c)+' <b>'+x.n+'</b></span>'}).join('');
  var rs=(d.roles||[]).map(function(x){return '<span class="wg-chip">'+esc(plural[x.r]||x.r)+' <b>'+x.n+'</b></span>'}).join('');
  html+='<div class="wg-c"><div class="wg-k">Already registered</div><h2 class="wg-h">'+d.total+' companies from '+d.countries+' countries</h2><p class="wg-p">have registered for '+esc(expo)+' through SAIS MatchMarket so far.</p>'+(cs?'<div class="wg-row">'+cs+'</div>':'')+(rs?'<div class="wg-row">'+rs+'</div>':'')+'<div class="wg-a"><a class="wg-btn" href="/market.html?expo='+encodeURIComponent(expo)+'">Join them free on MatchMarket</a><span class="wg-n">Company names and contacts are open to SAIS VIP members.</span></div></div>';
 }
 if(rv&&rv.count>0){
  var it=(rv.items||[]).slice(0,3).map(function(x){return '<blockquote class="wg-q"><div class="wg-s">'+'&#9733;'.repeat(x.stars)+'</div>'+esc(x.story)+'<cite>'+esc(x.who)+'</cite></blockquote>'}).join('');
  html+='<div class="wg-c" style="margin-top:14px"><div class="wg-k">What our delegates say</div><h2 class="wg-h">'+rv.avg+' out of 5</h2><p class="wg-p">from '+rv.count+' SAIS delegate'+(rv.count>1?'s':'')+' who went to '+esc(expo)+'.</p>'+it+'</div>';
 }
 if(!html)return;
 var st=document.createElement('style');st.textContent=css+'.wg-q{margin:0 0 12px;padding:14px 16px;background:rgba(246,240,226,.06);border-left:3px solid #D9B449;border-radius:10px;font:16px/1.5 "DM Sans",Arial,sans-serif;color:#F6F0E2}.wg-q cite{display:block;margin-top:6px;font-style:normal;font-size:13px;color:rgba(246,240,226,.7)}.wg-s{color:#D9B449;letter-spacing:2px;margin-bottom:4px}';document.head.appendChild(st);
 box.className='wg';box.innerHTML=html;
});
})();
