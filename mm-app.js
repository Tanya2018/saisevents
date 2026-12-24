/* SAIS MatchMarket app: puts MatchMarket on the phone home screen.
   Used by market.html (small "Get the app" strip) and app.html (full page). */
(function(){
var ua=navigator.userAgent||'';
var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var isAndroid=/Android/i.test(ua);
// Browsers inside Facebook, Instagram and similar apps cannot add to the home screen
var inApp=/FBAN|FBAV|FB_IAB|Instagram|LinkedInApp|Line\/|MicroMessenger|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(ua);
var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
var prompt=null,root=document.documentElement;
if(standalone)root.classList.add('mm-installed');

if('serviceWorker' in navigator)
 addEventListener('load',function(){navigator.serviceWorker.register('/mm-sw.js',{scope:'/market'}).catch(function(){})});

function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}

// Which instructions fit this phone right now
function state(){
 if(standalone)return 'open';
 if(prompt)return 'button';
 if(inApp)return isIOS?'inapp-ios':'inapp';
 if(isIOS)return 'ios';
 if(isAndroid)return 'android';
 return 'desktop';
}
function paint(){
 root.setAttribute('data-mm',state());
 var bar=document.getElementById('getApp');if(!bar)return;
 var until=Number(get('mm_app_later')||0);
 var st=state();
 bar.hidden=st==='open'||st==='desktop'||Date.now()<until;
}
function install(){
 if(!prompt)return false;
 var p=prompt;prompt=null;p.prompt();
 p.userChoice.then(function(){paint()},function(){paint()});
 return true;
}
addEventListener('beforeinstallprompt',function(e){e.preventDefault();prompt=e;paint()});
addEventListener('appinstalled',function(){prompt=null;set('mm_app_later',String(Date.now()+31536e6));root.setAttribute('data-mm','done');var b=document.getElementById('getApp');if(b)b.hidden=true});
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('[data-app-install],[data-app-later],[data-app-copy],[data-how-close]');if(!t)return;
 var how=document.getElementById('how');
 if(t.hasAttribute('data-how-close'))how.close();
 else if(t.hasAttribute('data-app-install')){if(install())e.preventDefault();else if(how)how.showModal()}
 else if(t.hasAttribute('data-app-later')){set('mm_app_later',String(Date.now()+14*864e5));paint()}
 else{var u='https://saisevents.com/app';
  var ok=function(){t.textContent='Link copied'};
  if(navigator.clipboard)navigator.clipboard.writeText(u).then(ok,function(){t.textContent='saisevents.com/app'});else t.textContent='saisevents.com/app'}
});
// Inside the app, the logo stays in the app
if(standalone){var home=document.querySelector('header.top a[href="/"]');if(home){home.setAttribute('href','/market.html');home.setAttribute('aria-label','MatchMarket home')}}
paint();
})();
