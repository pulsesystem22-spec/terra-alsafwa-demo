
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
function route(d){
 const start=d.start_city;
 const known=start==="makkah"||start==="madinah";
 const order=known?[start,start==="makkah"?"madinah":"makkah"]:["makkah","madinah"];
 const label=known?"مسار الرحلة":"محطات الرحلة";
 const cards=order.map((key,i)=>{
   const c=cityInfo[key],hotel=typeof d[c.hotel]==="string"?d[c.hotel].trim():"";
   return '<li class="route-stop route-stop-'+key+'"><span class="road-marker" aria-hidden="true">'+(known?String(i+1):'•')+'</span><div class="stop-card"><div class="stop-scene" aria-hidden="true"><svg viewBox="0 0 140 76" fill="none"><circle cx="105" cy="22" r="13" fill="#edc471"/><path d="M0 58l32-17 27 11 25-15 56 18v21H0z" fill="#657956" opacity=".32"/><path d="M12 66h116v6H12z" fill="#f2dfb5"/>'+c.icon+'</svg></div><div class="stop-copy"><span class="stop-caption">'+(known?(i===0?"بداية المسار":"المحطة التانية"):"من محطات الرحلة")+'</span><h3>'+c.name+'</h3>'+(hotel?'<p>الإقامة: '+esc(hotel)+'</p>':'')+'</div></div></li>';
 }).join("");
 const road=known?'<svg class="route-road" viewBox="0 0 120 230" preserveAspectRatio="none" aria-hidden="true"><path d="M60 3 C114 37 104 61 60 95 S6 154 62 185 S105 207 60 227" stroke="#66704a" stroke-width="21" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/><path d="M60 3 C114 37 104 61 60 95 S6 154 62 185 S105 207 60 227" stroke="#fff9e9" stroke-width="1.8" stroke-dasharray="5 8" stroke-linecap="round" fill="none" vector-effect="non-scaling-stroke"/></svg>':'';
 return '<section class="route-profile" aria-labelledby="route-heading"><div class="route-title-line"><span aria-hidden="true">✦</span><h2 id="route-heading">'+label+'</h2></div><p class="route-description">'+(known?cityInfo[order[0]].name+' ← '+cityInfo[order[1]].name:'مكة والمدينة ضمن البرنامج، وترتيب البداية لسه مش محدد.')+'</p><div class="route-board'+(known?' route-ordered':'')+'">'+road+'<ol class="route-stops">'+cards+'</ol></div>'+(known?'<small class="route-disclaimer">رسم توضيحي لترتيب المدن، مش خريطة ملاحة.</small>':'')+'</section>';
}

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
 document.title=t.title+" | تيرا الصفوة";
 content.innerHTML='<article aria-labelledby="trip-title"><div class="trip-detail-hero">'+
 '<span class="trip-kind-badge">'+kind+'</span><h1 id="trip-title">'+esc(t.title)+'</h1>'+
 (str(d.days)?'<p>مدة الرحلة: '+esc(d.days)+' يوم</p>':'')+'</div>'+
 route(d)+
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
window.addEventListener("pageshow",e=>{if(e.persisted)load();});
load();
