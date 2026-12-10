/* SAIS coordinator referral: keeps the first ?ref= code a visitor arrives with,
   so MatchMarket and the expo forms credit the business to that coordinator. */
(function(){try{
 var q=new URLSearchParams(location.search).get('ref');
 if(q){q=q.trim().toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,20);if(q&&!localStorage.getItem('sais_ref'))localStorage.setItem('sais_ref',q)}
 var r=localStorage.getItem('sais_ref');if(!r)return;
 var fill=function(){document.querySelectorAll('input[name="coordinator_ref"]').forEach(function(i){i.value=r})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fill);else fill();
}catch(e){}})();
