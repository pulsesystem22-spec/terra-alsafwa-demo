
const api="https://swaterplant.pulseclinic.site/tera/public/";
const rawId=new URLSearchParams(location.search).get("id");
const validId=/^[1-9]\d{0,15}$/.test(rawId??"")&&Number.isSafeInteger(Number(rawId));
const content=document.getElementById("trip-content");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const fmt=new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2});
const fare=x=>typeof x==="string"&&/^\d+(?:\.\d{1,2})?$/.test(x)?fmt.format(Number(x))+" ج.م.":"";
const roomNames={double:"الغرفة الثنائية",triple:"الغرفة الثلاثية",quad:"الغرفة الرباعية",quint:"الغرفة الخماسية"};
function fragment(title,rows){
 return rows.length?'<section class="trip-panel"><h2>'+title+'</h2><dl>'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl></section>':'';
}

const cityInfo={
 makkah:{name:"مكة المكرمة",hotel:"makkah",landmark:"المسجد الحرام",icon:'<path d="M45 33 65 26l23 8-20 8z" fill="#4b4530"/><path d="M45 33l23 9v24l-23-8zm23 9 20-8v24l-20 8z" fill="#283229"/><path d="m45 38 23 9 20-8v5l-20 8-23-9z" fill="#d8af5c"/>'},
 madinah:{name:"المدينة المنورة",hotel:"madinah",landmark:"المسجد النبوي",icon:'<path d="M36 63h63V50H36z" fill="#f5e9ca"/><path d="M46 50a21 21 0 0 1 42 0z" fill="#3b6d50"/><path d="M64 25h5v6h-5z" fill="#ba8d42"/><path d="M36 34h6v27h-6zm57-5h6v32h-6z" fill="#f5e9ca"/><path d="m35 35 4-8 4 8zm57-5 4-8 4 8z" fill="#ba8d42"/>'}
};

const marks={departed:'<path d="M33 40l28 7L83 26l7 3-12 23 18 8-3 5-24-4-12 14-7-2 5-16-24-12z" fill="#58633d"/>',
 transfer:'<path d="M31 52h75v13H31zM38 39h59l9 13H30z" fill="#697651"/><circle cx="46" cy="67" r="6" fill="#303c28"/><circle cx="92" cy="67" r="6" fill="#303c28"/><path d="M42 43h47l7 8H38z" fill="#e8e5c8"/>',
 returned:'<path d="M42 25v42M42 26h39l-7 10 7 10H42" stroke="#63764a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="#a9b480"/>'};
const trackDate=new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Cairo"});
function trackingKey(d) {return JSON.stringify([d.start_city,d.progress_stage,d.progress_at,d.makkah,d.madinah]);}

function regionalMap(start,stage){
 const end=start==="makkah"?"madinah":start==="madinah"?"makkah":"";
 const active=stage==="first"?start:stage==="second"?end:"";
 const first=cityInfo[start]?.name;
 const legend=first?"البداية: "+first:"ترتيب البداية لسه مش محدد";
 const pins=(key,name)=>{
   const m=key==="madinah";
   return '<g class="map-pin'+(active===key?' map-pin-live':'')+'"><circle cx="'+(m?137:149)+'" cy="'+(m?39:267)+'" r="7"/><text x="'+(m?162:172)+'" y="'+(m?35:284)+'">'+name+'</text></g>';
 };
 return '<figure class="hejaz-map"><div class="hejaz-map-head"><strong>طريق مكة والمدينة</strong><span>'+legend+'</span></div>'+
 '<svg class="hejaz-map-art" viewBox="0 0 340 308" role="img" aria-label="مسار توضيحي: المدينة المنورة شمالًا ومكة المكرمة جنوبًا، شرق البحر الأحمر" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><linearGradient id="hejaz-ground" x2="1" y2="1"><stop stop-color="#c1ae80"/><stop offset="1" stop-color="#8e8c5b"/></linearGradient><pattern id="hejaz-texture" width="40" height="34" patternUnits="userSpaceOnUse"><path d="M0 30 16 16l5 3 6-10 13 8M6 2l9 7 6-4 10 4" fill="none" stroke="#eee2bc" stroke-opacity=".25"/></pattern></defs>'+
 '<rect width="340" height="308" fill="url(#hejaz-ground)"/><rect width="340" height="308" fill="url(#hejaz-texture)"/>'+
 '<path d="M0 44c13 12 12 25 23 39s13 30 28 38 10 27 21 41 5 37 22 45 9 35 21 53 3 29 21 48H0z" fill="#3e6660"/>'+
 '<path d="M116 29c10-9 45-18 75-14 24 4 32 20 33 45 1 19 32 30 56 24m-175 22c26-9 46 5 60 22 14 18 14 36 49 43 22 5 66-13 85 10M108 196c16 2 22 19 39 24 16 6 48 1 68-11 16-8 43-6 62 5m-60 61c15-23 58-38 87-27" fill="none" stroke="#d4c498" stroke-opacity=".65" stroke-width="1.4"/>'+
 '<path class="map-connector" d="M137 39 C138 58 168 62 171 78 S193 91 192 111 179 134 191 148 202 167 195 182 221 202 201 218 183 237 170 242 159 260 149 267" fill="none"/>'+
 pins("madinah","المدينة المنورة")+pins("makkah","مكة المكرمة")+
 '<text x="19" y="179" class="hejaz-water-label">البحر الأحمر</text><path d="M307 51v-21m-5 7 5-8 5 8" fill="none" stroke="#243b2d" stroke-width="1.5"/><text x="291" y="64" class="hejaz-compass">شمال</text></svg>'+
 '<figcaption>اتجاه الطريق مرسوم للتوضيح، مش خريطة ملاحة ولا موقع حي.</figcaption></figure>';
}

function route(d){
 const start=d.start_city,known=start==="makkah"||start==="madinah",end=start==="makkah"?"madinah":"makkah";
 if(!known){
  const cities=Object.values(cityInfo).map(c=>'<li><strong>'+c.name+'</strong>'+(typeof d[c.hotel]==="string"&&d[c.hotel]?'<p>الإقامة: '+esc(d[c.hotel])+'</p>':'')+'</li>').join("");
  return '<section class="route-profile"><div class="route-title-line"><span aria-hidden="true">✦</span><h2>محطات الرحلة</h2></div><p class="route-description">ترتيب البداية لسه مش محدد.</p><ul class="track-unsorted">'+cities+'</ul>'+regionalMap()+'</section>';
 }
 const mk=(key,city)=>{
   const c=cityInfo[city],hotel=typeof d[c.hotel]==="string"?d[c.hotel].trim():"";
   return {key,title:c.name,note:hotel?"الإقامة: "+hotel:c.landmark,icon:c.icon,kind:city};
 };
 const stops=[{key:"departed",title:"بداية السفر",note:"الانطلاق في الرحلة",icon:marks.departed},mk("first",start),
 {key:"transfer",title:"الانتقال بين المدينتين",note:"الطريق إلى "+cityInfo[end].name,icon:marks.transfer},mk("second",end),
 {key:"returned",title:"العودة",note:"نهاية الرحلة",icon:marks.returned}];
 const stage=stops.findIndex(s=>s.key===d.progress_stage);
 const state=stage===4?"تمت العودة":stage===2?"في الطريق إلى "+cityInfo[end].name:stage>=0?"المرحلة الحالية: "+stops[stage].title:"الرحلة لسه ما بدأتش";
 const updated=typeof d.progress_at==="string"?new Date(d.progress_at):null;
 const when=updated&&!Number.isNaN(updated.valueOf())?'<small class="track-updated">آخر تحديث: '+esc(trackDate.format(updated))+' بتوقيت مصر</small>':'';
 const roadPath="M60 1 C39 16 94 26 60 42 C25 63 27 105 60 126 C99 145 95 189 60 210 C28 232 20 271 60 294 C96 321 103 354 60 378 C30 399 36 411 60 419";
 const road='<svg class="track-road" viewBox="0 0 120 420" preserveAspectRatio="none" aria-hidden="true"><path d="'+roadPath+'" stroke="#727857" stroke-width="18" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/><path d="'+roadPath+'" stroke="#fff8e5" stroke-width="1.6" stroke-dasharray="5 7" fill="none" vector-effect="non-scaling-stroke"/></svg>';
 const cards=stops.map((s,i)=>{
   const status=i===stage&&stage!==4?"current":i<stage||stage===4?"done":"next";
   const label=status==="current"?"الحالية":status==="done"?"تمت":"قادمة";
   return '<li class="track-stop track-'+status+'"'+(status==="current"?' aria-current="step"':'')+'><div class="track-copy"><span class="track-stage">'+label+'</span><h3>'+s.title+'</h3><p>'+esc(s.note)+'</p></div><span class="track-pin" aria-hidden="true">'+(status==="done"?"✓":fmt.format(i+1))+'</span><div class="track-card '+(s.kind==="madinah"?"track-madinah":"")+'" aria-hidden="true"><svg viewBox="0 0 140 76" fill="none"><circle cx="103" cy="23" r="12" fill="#f2ca77"/><path d="M0 57l29-15 28 11 33-16 50 21v18H0z" fill="#768051" opacity=".31"/><path d="M12 66h116v6H12z" fill="#f0ddaa"/>'+s.icon+'</svg></div></li>';
 }).join("");
 return '<section class="route-profile track-profile" aria-labelledby="route-heading"><div class="route-title-line"><span aria-hidden="true">✦</span><h2 id="route-heading">مسار وتتبع الرحلة</h2></div><p class="route-description">'+cityInfo[start].name+' ← '+cityInfo[end].name+'</p><div class="track-status" role="status"><strong>'+state+'</strong>'+when+'</div>'+regionalMap(start,d.progress_stage)+'<div class="track-flag">بداية الرحلة</div><div class="route-board">'+road+'<ol class="track-stops">'+cards+'</ol></div><div class="track-flag">العودة</div><p class="route-disclaimer">الحالة بتتحدّث من الشركة. المسار توضيحي، مش تتبّع GPS.</p></section>';
}
let previousTracking=null;
function render(t){
 const d=t.details&&typeof t.details==="object"?t.details:{};
 const str=x=>typeof x==="string"?x.trim():"";
 const kind=t.kind==="hajj"?"حج":"عمرة";
 const out=[str(d.hijri_out),str(t.departure)].filter(Boolean).join(" / ");
 const back=[str(d.hijri_back),str(t.return)].filter(Boolean).join(" / ");
 const prices=Object.entries(roomNames).map(([k,l])=>[l,fare(d[k])]).filter(([,v])=>v);
 const hotels=[["فندق مكة",str(d.makkah)],["فندق المدينة",str(d.madinah)],["ملاحظات السكن",str(d.hotel_note)]].filter(([,v])=>v);
 const features=str(d.includes).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const art=t.has_photo===true?'<figure class="trip-poster"><img src="'+api+'?published_photo='+encodeURIComponent(t.id)+'" alt="صورة إعلان رحلة '+esc(t.title)+'" decoding="async" referrerpolicy="no-referrer"></figure>':'';
 previousTracking=trackingKey(d);
 document.title=t.title+" | تيرا الصفوة";
 content.innerHTML='<article aria-labelledby="trip-title"><div class="trip-detail-hero">'+
 '<span class="trip-kind-badge">'+kind+'</span><h1 id="trip-title">'+esc(t.title)+'</h1>'+
 (str(d.days)?'<p>مدة الرحلة: '+esc(d.days)+' يوم</p>':'')+'</div>'+
 '<div id="trip-route-island">'+route(d)+'</div>'+
 art+
 fragment("مواعيد الرحلة",[["السفر",out],["العودة",back]].filter(([,v])=>v))+
 fragment("الفنادق والإقامة",hotels)+
 fragment("أسعار الغرف",prices.concat(str(d.price_note)?[["ملاحظات الأسعار",str(d.price_note)]]:[]))+
 fragment("الطيران",str(d.airline)?[["خطوط الطيران",str(d.airline)]]:[])+
 (features.length?'<section class="trip-panel"><h2>مزايا البرنامج</h2><ul class="trip-features">'+features.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></section>':'')+
 '</article>';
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
   const d=t.details&&typeof t.details==="object"?t.details:{},key=trackingKey(d);
   if(key!==previousTracking){island.innerHTML=route(d);previousTracking=key;}
 }catch(e){}finally{clearTimeout(timer);refreshing=false;}
}
window.addEventListener("pageshow",e=>{if(e.persisted)refreshTracking();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshTracking();});
setInterval(refreshTracking,60000);
load();
