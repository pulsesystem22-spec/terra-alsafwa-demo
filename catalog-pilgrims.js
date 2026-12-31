import {hajjDemo} from "./hajj-demo.js?v=1";

const $=id=>document.getElementById(id);
const toolbar=document.querySelector(".home-toolbar");
if(toolbar){
 const syncToolbarSize=()=>document.documentElement.style.setProperty("--home-toolbar-size",toolbar.offsetHeight+"px");
 syncToolbarSize();
 new ResizeObserver(syncToolbarSize).observe(toolbar);
}
const api="https://swaterplant.pulseclinic.site/tera/public/";
const labels={all:"الكل",umrah:"عمرة",hajj:"حج"};
const fmt=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
let trips=[],filter="all",state="loading";
const cover=t=>{
 const medina=t.kind==="umrah"&&t.id%2===0;
 const shape=medina
 ? '<path d="M32 108h176v12H32z" fill="#e6dfbd"/><path d="M63 95h119v25H63z" fill="#fff3cd"/><path d="M88 96a33 33 0 0 1 66 0z" fill="#357452"/><path d="M118 60h6v10h-6z" fill="#f4d774"/><path d="M47 56h9v64h-9zm150-8h9v72h-9z" fill="#fff3cd"/><path d="M44 58l7-14 8 14zm150-8 8-14 8 14z" fill="#d8bc70"/>'
 : '<path d="M30 108h181v12H30z" fill="#e6d0a2"/><path d="M86 67l36-12 44 13-37 13z" fill="#393833"/><path d="M86 67l43 14v37l-43-14z" fill="#232621"/><path d="M129 81l37-13v38l-37 12z" fill="#121713"/><path d="M86 76l43 14 37-13v6l-37 13-43-14z" fill="#e7b95f"/><path d="M60 51h7v59h-7zm126 4h7v52h-7z" fill="#f8e7be"/><path d="M58 52l5-13 6 13zm126 5 6-13 6 13z" fill="#e9c170"/>';
 return '<div class="trip-cover '+(medina?'cover-madinah':'cover-makkah')+'" aria-hidden="true"><svg viewBox="0 0 240 128" preserveAspectRatio="xMidYMid slice"><circle cx="173" cy="36" r="23" fill="#f6d383"/><path d="M0 100l42-34 28 24 40-17 34 19 46-31 50 35v32H0z" fill="#38564a" opacity=".42"/><path d="M0 112l47-18 40 12 40-17 37 17 37-8 39 18v12H0z" fill="#213b34" opacity=".35"/>'+shape+'</svg></div>';
};

const priceKeys=["double","triple","quad","quint"];
const price=x=>typeof x==="string"&&/^\d+(?:\.\d{1,2})?$/.test(x)?fmt.format(Number(x))+" ج.م.":"";
const imgUrl=t=>api+"?published_photo="+encodeURIComponent(t.id);
const tripArt=t=>t.has_photo?'<div class="trip-cover"><img src="'+imgUrl(t)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>':cover(t);
function render(){
 $("filter").innerHTML=Object.entries(labels).map(([id,label])=>'<button type="button" data-filter="'+id+'" class="'+(filter===id?'active':'')+'" aria-pressed="'+(filter===id)+'">'+label+'</button>').join("");
 const visible=trips.filter(x=>filter==='all'||x.kind===filter);
 const showDemo=filter!=="umrah";
 if(!showDemo&&(state!=="loaded"||!visible.length)){
  const text=state==="loading"?"جاري تحميل الرحلات…":state==="error"?"تعذّر تحميل الرحلات دلوقتي.":filter==="all"?"مفيش رحلات معلنة حاليًا.":"مفيش رحلات معلنة في الاختيار ده حاليًا.";
  $("cards").innerHTML='<div class="trip-list-empty" role="status">'+text+(state==="error"?' <button type="button" data-retry>جرّب تاني</button>':'')+'</div>';
  return;
 }
 const demoCard=showDemo?'<article class="card trip-card" data-hajj-demo><a class="trip-card-link" href="./trip.html?id=hajj-demo">'+cover(hajjDemo)+'<div class="trip-card-info"><span class="pill">حج · نموذج توضيحي</span><h3>'+esc(hajjDemo.title)+'</h3><p class="muted">حج التمتّع: مكة، منى، عرفات ومزدلفة. مش رحلة متاحة للحجز.</p><div class="trip-card-end"><strong class="price">شوف المسار</strong><span class="trip-detail-arrow" aria-hidden="true">↙</span></div></div></a></article>':'';
 const notice=showDemo&&state==="error"?'<div class="trip-list-empty" role="status">تعذّر تحميل بقية الرحلات. <button type="button" data-retry>جرّب تاني</button></div>':'';
 $("cards").innerHTML=demoCard+visible.map(t=>{
  const d=t.details;const amounts=priceKeys.map(k=>d[k]).filter(x=>price(x)).map(Number);
  const fare=amounts.length?"من "+fmt.format(Math.min(...amounts))+" ج.م.":"";
  const date=d.hijri_out||t.departure||"";
  return '<article class="card trip-card"><a class="trip-card-link" href="./trip.html?id='+encodeURIComponent(t.id)+'">'+tripArt(t)+'<div class="trip-card-info"><span class="pill">'+labels[t.kind]+(d.days?' · '+esc(d.days)+' يوم':'')+'</span><h3>'+esc(t.title)+'</h3>'+(date?'<p class="muted">السفر: <bdi>'+esc(date)+'</bdi></p>':'')+'<div class="trip-card-end"><strong class="price">'+esc(fare)+'</strong><span class="trip-detail-arrow" aria-hidden="true">↙</span></div></div></a></article>';
 }).join("")+notice;
}
async function load(){
 state="loading";render();
 const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),10000);
 try{
  const r=await fetch(api+"?catalog=1",{credentials:"omit",cache:"no-store",signal:ctl.signal});
  if(!r.ok) throw Error("Catalog unavailable");
  const result=await r.json();
  if(!Array.isArray(result.trips)) throw Error("Invalid catalog");
  trips=result.trips.filter(t=>t && Number.isSafeInteger(t.id)&&t.id>0&&(t.kind==="hajj"||t.kind==="umrah")&&typeof t.title==="string")
    .map(t=>({...t,details:t.details&&typeof t.details==="object"?t.details:{}}));
  state="loaded";
 }catch(e){trips=[];state="error";}
 finally{clearTimeout(timer);render();}
}
$("visitor").onclick=()=>{$("trips").scrollIntoView();load();};
const pilotAccount="https://swaterplant.pulseclinic.site/tera/public/pilgrims/";
const accountButton=$("office");
const accountKey="tera.pilgrim.account-ui-until.v1";
let accountUntil=0;
let accountTimer;
function readAccountHint(){
 const fragment=new URLSearchParams(location.hash.slice(1));
 const accountState=fragment.get("tera-account");
 if(accountState==="active"||accountState==="guest"){
  const limit=Number(fragment.get("until"))*1000;
  // Visual hint only; the PHP account page always checks its own session.
  accountUntil=accountState==="active"&&Number.isFinite(limit)&&limit>Date.now()
    ?Math.min(limit,Date.now()+1800000):0;
  try{if(accountUntil)localStorage.setItem(accountKey,String(accountUntil));else localStorage.removeItem(accountKey);}catch{}
  history.replaceState(history.state,"",location.pathname+location.search);
 }else{
  try{accountUntil=Number(localStorage.getItem(accountKey))||0;}catch{}
 }
}
function paintAccountButton(){
 clearTimeout(accountTimer);
 const active=accountUntil>Date.now();
 const label=active?"حسابي":"تسجيل الدخول";
 accountButton.setAttribute("aria-label",label);
 accountButton.title=label;
 if(active){
  accountButton.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" style="display:block"><circle cx="12" cy="7.5" r="3.25"/><path d="M5.5 20v-1.4a6.5 6.5 0 0 1 13 0V20"/></svg>';
  accountButton.style.cssText="padding:0;inline-size:44px;block-size:44px;display:inline-grid;place-items:center;border-radius:50%";
  accountTimer=setTimeout(paintAccountButton,accountUntil-Date.now()+10);
 }else{
  accountButton.textContent=label;
  accountButton.removeAttribute("style");
 }
}
function refreshAccountButton(){readAccountHint();paintAccountButton();}
refreshAccountButton();
window.addEventListener("pageshow",refreshAccountButton);
window.addEventListener("storage",e=>{if(e.key===accountKey)refreshAccountButton();});
accountButton.onclick=()=>window.location.assign(activeAccountLink());
function activeAccountLink(){return accountUntil>Date.now()?pilotAccount+"?mode=login":pilotAccount;}
document.addEventListener("click",e=>{
 const el=e.target.closest("button");if(!el)return;
 if(el.dataset.filter&&Object.hasOwn(labels,el.dataset.filter)){filter=el.dataset.filter;render();}
 if(el.hasAttribute("data-retry")) load();
});
window.addEventListener("pageshow",e=>{if(e.persisted)load();});
load();
