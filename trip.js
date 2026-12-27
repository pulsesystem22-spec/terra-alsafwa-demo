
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
