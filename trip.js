
const api="https://swaterplant.pulseclinic.site/tera/public/";
const rawId=new URLSearchParams(location.search).get("id");
const validId=/^[1-9]\d{0,15}$/.test(rawId??"")&&Number.isSafeInteger(Number(rawId));
const content=document.getElementById("trip-content");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const fmt=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2});
const fare=x=>typeof x==="string"&&/^\d+(?:\.\d{1,2})?$/.test(x)?fmt.format(Number(x))+" ج.م.":"";
const roomNames={double:"الغرفة الثنائية",triple:"الغرفة الثلاثية",quad:"الغرفة الرباعية",quint:"الغرفة الخماسية"};

function textValue(value){return typeof value==="string"?value.trim():"";}
function fact(label,value){
 return value?'<div class="journey-fact"><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>':'';
}
function cash(d){
 const lines=Object.entries(roomNames).map(([k,l])=>fact(l,fare(d[k]))).filter(Boolean);
 return lines.length||textValue(d.price_note)?'<aside class="journey-card journey-side-note"><h3>أسعار الغرف</h3><dl>'+lines.join("")+'</dl>'+(textValue(d.price_note)?'<p>'+esc(d.price_note)+'</p>':'')+'</aside>':'';
}
function features(d){
 const items=textValue(d.includes).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 return items.length?'<aside class="journey-card journey-side-note"><h3>مزايا البرنامج</h3><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></aside>':'';
}
function poster(t){
 return t.has_photo===true?'<figure class="journey-poster"><img src="'+api+'?published_photo='+encodeURIComponent(t.id)+'" alt="صورة إعلان الرحلة" decoding="async" referrerpolicy="no-referrer"></figure>':'';
}
function miniMap(){
 return '<figure class="journey-map"><svg viewBox="0 0 260 190" role="img" aria-label="المدينة المنورة شمالًا ومكة المكرمة جنوبًا على مسار تقريبي شرق البحر الأحمر"><defs><linearGradient id="journey-land" x2="1" y2="1"><stop stop-color="#d0c197"/><stop offset="1" stop-color="#a2a16f"/></linearGradient></defs><rect width="260" height="190" fill="url(#journey-land)"/><path d="M0 23c21 11 20 35 35 50 11 12 15 33 39 47s9 47 26 70H0Z" fill="#5c8279"/><path d="M102 21c25-7 56-8 83 5s33 42 57 43m-130 57c36-11 59 13 104 6" fill="none" stroke="#e8dabc" stroke-width="2" opacity=".55"/><path d="M103 33 C104 49 128 50 135 65 S131 91 151 104 S160 125 139 138 S121 149 116 159" fill="none" stroke="#70582d" stroke-opacity=".45" stroke-width="7"/><path d="M103 33 C104 49 128 50 135 65 S131 91 151 104 S160 125 139 138 S121 149 116 159" fill="none" stroke="#ffe284" stroke-width="3.8" stroke-linecap="round"/><circle cx="103" cy="33" r="5" fill="#ffe284"/><circle cx="116" cy="159" r="5" fill="#ffe284"/><g class="journey-map-labels"><text x="112" y="29">المدينة</text><text x="128" y="170">مكة</text></g></svg><figcaption>مسار توضيحي بين المدينتين</figcaption></figure>';
}
const place={makkah:"مكة المكرمة",madinah:"المدينة المنورة"};

function landscape(city="route",small=false){
 const makkah=city==="makkah", medina=city==="madinah";
 const peaks='<path d="M-8 120 65 65l21 14 53-49 32 31 22-10 68 69M6 120l59-55 16 36 21-8 37-63 9 61 23-30 20 29 12-8 44 38M38 106l17-4 12-17m54 21 18-25 10 24m26 1 16-14 13 11"/>';
 const masjid=makkah?'<path d="M91 86l48-11 28 14v38l-28 11-48-14z" fill="#3f4536" stroke="none"/><path d="m91 86 48 12 28-9m-28 9v40m-48-39 48 13 28-10" stroke="#dbc17c" stroke-width="2"/><path d="M68 124V79m-4 10h8m119 35V72m-4 10h8M80 140q53 17 108-2M48 134q88 28 169 0"/>':medina?'<path d="M79 123V97h98v26M66 123V70m-4 12h8m120 41V62m-4 12h8M109 96q19-35 38 0z" fill="#657654"/><path d="M128 76v-7m-42 54v-15h13v15m14 0v-15h12v15m12 0v-15h12v15m13 0v-15h12v15m-95 2h99"/>':'<path d="M-5 140q75-38 138 1t130-5M-6 153q93-44 170-1m26 4q37 8 75-9"/><circle cx="194" cy="42" r="13" stroke="#a76052"/>';
 return '<svg class="'+(small?'journey-sketch':'journey-landscape')+'" viewBox="0 0 256 160" fill="none" aria-hidden="true"><g stroke="#706f50" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><g opacity="'+(makkah||medina?'.35':'.7')+'">'+peaks+'</g>'+masjid+'</g></svg>';
}
function cityArt(city){return '<figure class="journey-illustration journey-illustration-'+city+'">'+landscape(city)+'<figcaption>'+place[city]+'</figcaption></figure>';}
function hero(t){
 return '<div class="journey-cover">'+landscape("route",true)+'<div class="journey-cover-copy"><p class="journey-eyebrow"><span></span> تيرا الصفوة <span></span></p><h1 id="trip-title">'+esc(t.title)+'</h1><p class="journey-cover-sub">'+(t.kind==="hajj"?"رحلة حج":"رحلة عمرة")+' <span>✦</span> مكة المكرمة والمدينة المنورة</p><span class="journey-ribbon">محطات الرحلة من السفر للعودة</span></div></div>';
}
function cityCard(city,d,stageLabel){
 return '<article class="journey-card journey-city journey-'+city+'"><span class="journey-kicker">'+stageLabel+'</span><h2>'+place[city]+'</h2>'+(textValue(d[city])?'<dl>'+fact("الفندق",textValue(d[city]))+'</dl>':'')+'</article>';
}
function dates(hijri,greg){
 return fact("بالهجري",textValue(hijri))+fact("بالميلادي",textValue(greg));
}
function leg(t,d){
 const from=d.start_city,ordered=Object.hasOwn(place,from),to=from==="makkah"?"madinah":"makkah";
 const starts='<article class="journey-card journey-start"><span class="journey-kicker">المحطة الأولى على الطريق</span><h2>بداية الرحلة</h2><dl>'+dates(d.hijri_out,t.departure)+fact("مدينة البداية",ordered?place[from]:"لسه مش محددة")+fact("المدة",textValue(d.days)?textValue(d.days)+" يوم":"")+fact("خطوط الطيران",textValue(d.airline))+'</dl></article>';
 const transit='<article class="journey-card"><span class="journey-kicker">بين المدينتين</span><h2>طريق مكة والمدينة</h2>'+miniMap()+'</article>';
 const end='<article class="journey-card journey-end"><span class="journey-kicker">نهاية الرحلة</span><h2>العودة</h2><dl>'+dates(d.hijri_back,t.return)+'</dl></article>';
 const stay=textValue(d.hotel_note)?'<aside class="journey-card journey-side-note"><h3>ملاحظات السكن</h3><p>'+esc(d.hotel_note)+'</p></aside>':'';
 const items=ordered?[
   ["departed","بداية السفر",starts,poster(t)],
   ["first","الوصول إلى "+place[from],cityCard(from,d,"محطة الإقامة الأولى"),cityArt(from)+stay],
   ["transfer","في الطريق إلى "+place[to],transit,features(d)],
   ["second","الوصول إلى "+place[to],cityCard(to,d,"محطة الإقامة التانية"),cityArt(to)+cash(d)],
   ["returned","تمت العودة",end,landscape("route",true)]
 ]:[
   ["departed","بداية السفر",starts,poster(t)],
   ["","محطات الإقامة",'<article class="journey-card"><span class="journey-kicker">من غير ترتيب محدد</span><h2>الإقامة في مكة والمدينة</h2><dl>'+fact(place.makkah,textValue(d.makkah))+fact(place.madinah,textValue(d.madinah))+fact("ملاحظات السكن",textValue(d.hotel_note))+'</dl></article>',features(d)],
   ["transfer","طريق مكة والمدينة",transit,cash(d)],
   ["returned","تمت العودة",end,landscape("route",true)]
 ];
 const current=ordered?items.findIndex(([code])=>code===d.progress_stage):-1;
 const date=typeof d.progress_at==="string"?new Date(d.progress_at):null;
 const updated=ordered&&date&&!Number.isNaN(date.valueOf())?'<small>آخر تحديث: '+esc(new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Cairo"}).format(date))+' بتوقيت مصر</small>':'';
 const state=ordered?(current<0?"الرحلة لسه ما بدأتش":current===items.length-1?"تمت العودة":items[current][1]):"ترتيب المدينتين لسه مش محدد";
 const rows=items.map(([,title,main,side],i)=>{
   const first=i===0,last=i===items.length-1,status=current===items.length-1||i<current?"complete":i===current?"current":"next";
   const top=i%2===0?"C 5 14 8 33 40 50":"C 75 14 72 33 40 50",bottom=i%2===0?"C 72 67 75 86 40 100":"C 8 67 5 86 40 100";
   const path=first?"M40 50 "+bottom:last?"M40 0 "+top:"M40 0 "+top+" "+bottom;
   const svg='<svg class="journey-spine" viewBox="0 0 80 100" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'" class="journey-road-fill"/><path d="'+path+'" class="journey-road-dash"/></svg>';
   const tag=fmt.format(i+1); const flag=first?"البداية":last?"النهاية":"";
   return '<li class="journey-step journey-'+status+'"'+(status==="current"?' aria-current="step"':'')+'>'+svg+'<div class="journey-pin" aria-label="'+esc(title)+'">'+tag+(flag?'<span class="journey-flag">'+flag+'</span>':'')+'</div><div class="journey-main">'+main+'</div>'+(side?'<div class="journey-extra">'+side+'</div>':'')+'</li>';
 }).join("");
 return hero(t)+'<div class="journey-status" role="status"><strong>'+esc(state)+'</strong>'+updated+'</div><ol class="journey-steps" aria-label="مسار الرحلة من البداية للنهاية">'+rows+'</ol>';
}
let previousTracking=null;
function details(t){return t.details&&typeof t.details==="object"?t.details:{};}
function trackingKey(t){return JSON.stringify([t.id,t.title,t.kind,t.departure,t.return,t.has_photo,details(t)]);}
function render(t){
 document.title=t.title+" | تيرا الصفوة";
 previousTracking=trackingKey(t);
 content.innerHTML='<article id="trip-route-island" aria-labelledby="trip-title">'+leg(t,details(t))+'</article>';
}
async function load(){
 if(!validId){content.innerHTML='<p class="trip-list-empty" role="status">رابط الرحلة مش صحيح.</p>';return;}
 content.innerHTML='<p class="trip-list-empty" role="status">جاري تحميل تفاصيل الرحلة…</p>';
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),10000);
 try{
  const r=await fetch(api+"?catalog=1",{credentials:"omit",cache:"no-store",signal:ctl.signal});
  if(!r.ok)throw Error("Catalog unavailable");
  const payload=await r.json();
  if(!Array.isArray(payload.trips))throw Error("Invalid catalog");
  const t=payload.trips.find(x=>x&&x.id===Number(rawId)&&(x.kind==="hajj"||x.kind==="umrah")&&typeof x.title==="string");
  if(!t){content.innerHTML='<p class="trip-list-empty" role="status">الرحلة دي مش متاحة حاليًا.</p>';return;}
  render(t);
 }catch(e){
  content.innerHTML='<p class="trip-list-empty" role="status">تعذّر تحميل التفاصيل دلوقتي. <button type="button" id="retry-trip">جرّب تاني</button></p>';
  document.getElementById("retry-trip").onclick=load;
 }finally{clearTimeout(timer);}
}
let refreshing=false;
async function refreshTracking(){
 if(!validId || document.visibilityState!=="visible" || refreshing) return;
 const island=document.getElementById("trip-route-island");
 if(!island)return;
 refreshing=true;
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
 try{
   const r=await fetch(api+"?catalog=1",{credentials:"omit",cache:"no-store",signal:ctl.signal});
   if(!r.ok)return;
   const body=await r.json();if(!Array.isArray(body.trips))return;
   const t=body.trips.find(x=>x&&x.id===Number(rawId));
   if(!t){content.innerHTML='<p class="trip-list-empty" role="status">الرحلة دي مش متاحة حاليًا.</p>';return;}
   const key=trackingKey(t);
   if(key!==previousTracking){render(t);}
 }catch(e){}finally{clearTimeout(timer);refreshing=false;}
}
window.addEventListener("pageshow",e=>{if(e.persisted)refreshTracking();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshTracking();});
setInterval(refreshTracking,60000);
load();
