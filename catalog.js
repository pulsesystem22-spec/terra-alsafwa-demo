
const $=id=>document.getElementById(id);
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

const fields={days:"المدة بالأيام",hijri_out:"السفر بالهجري",hijri_back:"العودة بالهجري",makkah:"فندق مكة",madinah:"فندق المدينة",hotel_note:"ملاحظات السكن",double:"الغرفة الثنائية",triple:"الغرفة الثلاثية",quad:"الغرفة الرباعية",quint:"الغرفة الخماسية",price_note:"ملاحظات الأسعار",airline:"الطيران",includes:"مزايا البرنامج"};
const priceKeys=["double","triple","quad","quint"];
const price=x=>typeof x==="string"&&/^\d+(?:\.\d{1,2})?$/.test(x)?fmt.format(Number(x))+" ج.م.":"";
const imgUrl=t=>api+"?published_photo="+encodeURIComponent(t.id);
const tripArt=t=>t.has_photo?'<div class="trip-cover"><img src="'+imgUrl(t)+'" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>':cover(t);
function render(){
 $("filter").innerHTML=Object.entries(labels).map(([id,label])=>'<button type="button" data-filter="'+id+'" class="'+(filter===id?'active':'')+'" aria-pressed="'+(filter===id)+'">'+label+'</button>').join("");
 const visible=trips.filter(x=>filter==='all'||x.kind===filter);
 if(state!=="loaded"||!visible.length){
  const text=state==="loading"?"جاري تحميل الرحلات…":state==="error"?"تعذّر تحميل الرحلات دلوقتي.":filter==="all"?"مفيش رحلات معلنة حاليًا.":"مفيش رحلات معلنة في الاختيار ده حاليًا.";
  $("cards").innerHTML='<div class="trip-list-empty" role="status">'+text+(state==="error"?' <button type="button" data-retry>جرّب تاني</button>':'')+'</div>';
  return;
 }
 $("cards").innerHTML=visible.map(t=>{
  const d=t.details;const amounts=priceKeys.map(k=>d[k]).filter(x=>price(x)).map(Number);
  const fare=amounts.length?"من "+fmt.format(Math.min(...amounts))+" ج.م.":"";
  const date=d.hijri_out||t.departure||"";
  return '<article class="card trip-card">'+tripArt(t)+'<div class="trip-card-info"><span class="pill">'+labels[t.kind]+(d.days?' · '+esc(d.days)+' يوم':'')+'</span><h3>'+esc(t.title)+'</h3>'+(date?'<p class="muted">السفر: <bdi>'+esc(date)+'</bdi></p>':'')+'<div class="trip-card-end"><strong class="price">'+esc(fare)+'</strong><button type="button" data-trip-details="'+t.id+'" aria-label="تفاصيل '+esc(t.title)+'" title="تفاصيل الرحلة">↙</button></div></div></article>';
 }).join("");
}
function openTrip(t){
 const d=t.details;
 const rows=Object.entries(fields).filter(([k])=>typeof d[k]==="string"&&d[k]!=="").map(([k,label])=>'<dt>'+label+'</dt><dd>'+esc(priceKeys.includes(k)?price(d[k]):d[k])+'</dd>');
 if(t.departure) rows.unshift('<dt>السفر بالميلادي</dt><dd><bdi>'+esc(t.departure)+'</bdi></dd>');
 if(t.return) rows.unshift('<dt>العودة بالميلادي</dt><dd><bdi>'+esc(t.return)+'</bdi></dd>');
 $("modalBody").innerHTML='<h2 id="public-trip-title">'+esc(t.title)+'</h2><span class="label">'+labels[t.kind]+'</span>'+(t.has_photo?'<img class="published-trip-photo" src="'+imgUrl(t)+'" alt="صورة الرحلة" referrerpolicy="no-referrer">':'')+'<dl class="published-trip-details">'+rows.join("")+'</dl>';
 $("modal").setAttribute("aria-labelledby","public-trip-title");
 $("modal").showModal();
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
$("office").onclick=()=>window.location.assign(api);
$("closeModal").onclick=()=>$("modal").close();
document.addEventListener("click",e=>{
 const el=e.target.closest("button");if(!el)return;
 if(el.dataset.filter&&Object.hasOwn(labels,el.dataset.filter)){filter=el.dataset.filter;render();}
 if(el.hasAttribute("data-retry")) load();
 if(el.dataset.tripDetails){const t=trips.find(t=>t.id===Number(el.dataset.tripDetails));if(t)openTrip(t);}
});
window.addEventListener("pageshow",e=>{if(e.persisted)load();});
load();
