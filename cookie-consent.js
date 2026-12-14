(() => {
  "use strict";
  const key = "hwr-cookie-consent-v1", id = "G-XQD1TJS93D";
  const signal = () => navigator.globalPrivacyControl === true;
  const read = () => { if (signal()) return "no"; try { const value=localStorage.getItem(key); return ["yes","no"].includes(value)?value:"unset"; } catch {return "unset";} };
  let preference=read(), loaded=false, banner;
  function load() {
    if (loaded || preference !== "yes" || signal()) return;
    loaded=true; window["ga-disable-"+id]=false;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    window.gtag("js",new Date());
    const page=location.origin+location.pathname;
    let referrer="";try{referrer=new URL(document.referrer).origin+"/";}catch{}
    window.gtag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_referrer:referrer});
    window.gtag("event","page_view",{page_location:page,page_referrer:referrer});
    const script=document.createElement("script");script.async=true;script.src="https://www.googletagmanager.com/gtag/js?id="+id;document.head.appendChild(script);
  }
  function stop() {
    window["ga-disable-"+id]=true;
    if (window.gtag) window.gtag("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    for (const name of document.cookie.split(";").map(c=>c.trim().split("=")[0]).filter(n=>/^_ga(?:_|$)/.test(n))) {
      document.cookie=name+"=; Path=/; Max-Age=0";
      document.cookie=name+"=; Path=/; Domain=howworkruns.com; Max-Age=0";
    }
  }
  function choose(value) {
    if (value==="yes"&&signal()) return;
    try{localStorage.setItem(key,value);}catch{}
    preference=value;banner.hidden=true;
    if(value==="yes")load();else{stop();if(loaded)location.reload();}
  }
  function mount() {
    banner=document.createElement("aside");banner.className="hwr-cookie-notice";banner.setAttribute("aria-label","Cookie preferences");
    banner.innerHTML='<strong>We use cookies</strong><p>We use cookies to keep our website working and understand how it is used. You can manage your preferences at any time. <a href="/privacy/">Privacy policy</a></p><div class="hwr-cookie-actions"><button type="button" data-consent="yes">Accept all</button><button type="button" data-consent="no">Essential only</button></div><p data-gpc hidden>Global Privacy Control disables optional analytics.</p>';
    const css=document.createElement("style");css.textContent=".hwr-cookie-notice{position:fixed;left:16px;right:16px;bottom:16px;z-index:10000;max-width:500px;padding:20px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;color:#0b1220;box-shadow:0 8px 30px #0002;font:inherit}.hwr-cookie-notice[hidden]{display:none}.hwr-cookie-notice p{margin:8px 0 14px}.hwr-cookie-actions{display:flex;gap:8px;flex-wrap:wrap}.hwr-cookie-actions button{flex:1;min-height:44px;font:inherit;border:1px solid #0b1220;border-radius:7px;background:#fff;color:#0b1220;padding:10px 16px;cursor:pointer}.hwr-cookie-actions button:disabled{opacity:.5;cursor:default}.hwr-cookie-settings{font:inherit;text-decoration:underline;cursor:pointer;background:transparent;color:inherit;border:0;padding:8px}";
    document.head.append(css);document.body.append(banner);
    banner.querySelector('[data-consent="yes"]').addEventListener("click",()=>choose("yes"));
    banner.querySelector('[data-consent="no"]').addEventListener("click",()=>choose("no"));
    const link=document.createElement("button");link.type="button";link.className="hwr-cookie-settings";link.textContent="Cookie Settings";
    link.addEventListener("click",()=>{banner.hidden=false;banner.querySelector('[data-consent="no"]').focus();});
    (document.querySelector("footer")||document.body).append(link);
    banner.querySelector('[data-consent="yes"]').disabled=signal();banner.querySelector("[data-gpc]").hidden=!signal();
    banner.hidden=preference!=="unset";
  }
  function sync(){const next=read();if(next===preference)return;preference=next;if(next==="yes")load();else{stop();if(loaded)location.reload();}if(banner){banner.hidden=next!=="unset";banner.querySelector('[data-consent="yes"]').disabled=signal();banner.querySelector("[data-gpc]").hidden=!signal();}}
  if(preference==="yes")load();else stop();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
  window.addEventListener("storage",sync);window.addEventListener("focus",sync);window.addEventListener("pageshow",sync);
})();