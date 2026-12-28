import {nahrAudio} from "./nahr-audio.js?v=1";
import {arafahAudio} from "./arafah-audio.js?v=1";
import {dhikrAudio} from "./dhikr-audio.js?v=1";
import {hajjDemo,hajjStops,hajjSources} from "./hajj-demo.js?v=1";

const api="https://swaterplant.pulseclinic.site/tera/public/";
const rawId=new URLSearchParams(location.search).get("id");
const isHajjDemo=rawId===hajjDemo.id;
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
 const rows=Object.entries(roomNames).flatMap(([k,label])=>{
  const amount=fare(d[k]);
  return amount?['<tr><th scope="row">'+esc(label)+'</th><td><bdi>'+esc(amount)+'</bdi></td></tr>']:[];
 });
 const note=textValue(d.price_note);
 if(!rows.length&&!note)return '';
 const table=rows.length?'<table class="journey-price-table" aria-labelledby="journey-price-title"><thead><tr><th scope="col">نوع الغرفة</th><th scope="col">السعر</th></tr></thead><tbody>'+rows.join("")+'</tbody></table>':'';
 return '<section class="journey-prices" aria-labelledby="journey-price-title"><div class="journey-price-heading"><span aria-hidden="true">✦</span><h2 id="journey-price-title">أسعار الغرف</h2></div>'+table+(note?'<p class="journey-price-note">'+esc(note)+'</p>':'')+'</section>';
}
function features(d){
 const items=textValue(d.includes).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 return items.length?'<aside class="journey-card journey-side-note"><h3>مزايا البرنامج</h3><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></aside>':'';
}
function planeArt(landing){
 const file=landing?"flight-landing.svg":"flight-takeoff.svg";
 const alt=landing?"رسمة طائرة تستعد للهبوط":"رسمة طائرة تقلع";
 return '<figure class="journey-plane-art"><img src="'+file+'" alt="'+alt+'" width="480" height="320" decoding="async"></figure>';
}
function flightFacts(d,returning=false){
 const airline=returning?d.return_airline:d.airline;
 const number=returning?d.return_flight_number:d.flight_number;
 const time=textValue(returning?d.return_flight_time:d.flight_time);
 return fact("الخطوط الجوية",textValue(airline))+fact("رقم الرحلة",textValue(number))
   +fact("الإقلاع",/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)?time+" بتوقيت المطار":"");
}
function transferArt(){
 return '<figure class="journey-plane-art journey-transfer-art"><img src="transfer-vehicles.svg" alt="رسمة أتوبيس وقطار وسيارة" width="480" height="320" loading="lazy" decoding="async"></figure>';
}
function poster(t){
 return t.has_photo===true?'<figure class="journey-poster"><img src="'+api+'?published_photo='+encodeURIComponent(t.id)+'" alt="صورة إعلان الرحلة" decoding="async" referrerpolicy="no-referrer"></figure>':'';
}
const routeTrace="M230 54 C231 65 231 69 241 72 C256 77 268 87 281 97 C286 102 280 109 285 114 C292 121 304 124 312 132 C320 141 315 156 313 166 C309 176 312 185 310 194 C307 203 308 215 314 223 C320 231 334 231 333 239 C332 247 325 255 326 264 C326 274 335 281 339 287 C343 294 338 301 339 310 C339 320 351 329 350 340 C349 351 337 356 336 368 C333 379 323 380 317 391 C311 402 302 403 289 408 C280 412 279 422 267 428 C261 431 264 439 259 445 C254 452 249 455 242 445";
function routeDrawing(reverse){
 const transform=reverse?' transform="translate(0 499) scale(1 -1)"':'';
 return '<svg class="journey-route-trace" viewBox="204 54 172 391" preserveAspectRatio="none" aria-hidden="true"><g'+transform+'><path d="'+routeTrace+'" class="trace-edge"/><path d="'+routeTrace+'" class="trace-road"/><path d="'+routeTrace+'" class="trace-marks"/></g><g class="trace-arrows"></g></svg>';
}
const place={makkah:"مكة المكرمة",madinah:"المدينة المنورة"};

function landscape(city="route",small=false){
 const makkah=city==="makkah", medina=city==="madinah";
 const peaks='<path d="M-8 120 65 65l21 14 53-49 32 31 22-10 68 69M6 120l59-55 16 36 21-8 37-63 9 61 23-30 20 29 12-8 44 38M38 106l17-4 12-17m54 21 18-25 10 24m26 1 16-14 13 11"/>';
 const masjid=makkah?'<path d="M91 86l48-11 28 14v38l-28 11-48-14z" fill="#3f4536" stroke="none"/><path d="m91 86 48 12 28-9m-28 9v40m-48-39 48 13 28-10" stroke="#dbc17c" stroke-width="2"/><path d="M68 124V79m-4 10h8m119 35V72m-4 10h8M80 140q53 17 108-2M48 134q88 28 169 0"/>':medina?'<path d="M79 123V97h98v26M66 123V70m-4 12h8m120 41V62m-4 12h8M109 96q19-35 38 0z" fill="#657654"/><path d="M128 76v-7m-42 54v-15h13v15m14 0v-15h12v15m12 0v-15h12v15m13 0v-15h12v15m-95 2h99"/>':'<path d="M-5 140q75-38 138 1t130-5M-6 153q93-44 170-1m26 4q37 8 75-9"/><circle cx="194" cy="42" r="13" stroke="#a76052"/>';
 return '<svg class="'+(small?'journey-sketch':'journey-landscape')+'" viewBox="0 0 256 160" fill="none" aria-hidden="true"><g stroke="#706f50" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"><g opacity="'+(makkah||medina?'.35':'.7')+'">'+peaks+'</g>'+masjid+'</g></svg>';
}
function hero(t,picker=''){
 return '<div class="journey-cover">'+landscape("route",true)+'<div class="journey-cover-copy"><p class="journey-eyebrow"><span></span> تيرا الصفوة <span></span></p><h1 id="trip-title">'+(t===hajjDemo?'رحلة الحج<br>مسار المناسك':esc(t.title))+'</h1>'+(t===hajjDemo?picker:'<p class="journey-cover-sub">'+(t.kind==="hajj"?"رحلة حج":"رحلة عمرة")+' <span>✦</span> مكة المكرمة والمدينة المنورة</p>')+'<span class="journey-ribbon">'+(t===hajjDemo?'من الميقات إلى طواف الوداع':'محطات الرحلة من السفر للعودة')+'</span></div></div>';
}
function hotelPhoto(t,d,city){
 if(!Array.isArray(t.hotel_photos)||!t.hotel_photos.includes(city))return '';
 const name=textValue(d[city])||"فندق "+place[city];
 return '<figure class="journey-hotel-photo"><img src="'+api+'?published_photo='+encodeURIComponent(t.id)+'&amp;hotel='+city+'" alt="صورة '+esc(name)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>'+esc(name)+'</figcaption></figure>';
}
function hotelStagePhoto(t,d,city){
 return hotelPhoto(t,d,city)||'<figure class="journey-plane-art journey-hotel-art"><img src="hotel-illustration.svg" alt="" width="480" height="320" loading="lazy" decoding="async"><figcaption>رسم توضيحي للفندق</figcaption></figure>';
}
function hotelDates(d,city){
 const format=key=>{
  const v=textValue(d[city+"_"+key]);
  return /^\d{4}-\d{2}-\d{2}$/.test(v)?v:"";
 };
 return fact("تاريخ التسكين",format("checkin"))+fact("تاريخ المغادرة",format("checkout"));
}
function hotelStayNote(d,city){
 const note=textValue(city==="makkah"?d.hotel_note:d.madinah_hotel_note);
 return note?'<aside class="journey-card journey-side-note"><h3>ملاحظات السكن</h3><p>'+esc(note)+'</p></aside>':'';
}
function lodging(t,d){
 const photos=["makkah","madinah"].map(city=>hotelPhoto(t,d,city)).filter(Boolean).join("");
 return '<article class="journey-card journey-lodging"><h2>الإقامة في مكة والمدينة</h2><dl>'+fact(place.makkah,textValue(d.makkah))+hotelDates(d,"makkah")+fact(place.madinah,textValue(d.madinah))+hotelDates(d,"madinah")+fact("ملاحظات سكن مكة",textValue(d.hotel_note))+fact("ملاحظات سكن المدينة",textValue(d.madinah_hotel_note))+'</dl>'+(photos?'<div class="journey-hotel-gallery">'+photos+'</div>':'')+'</article>';
}
function direction(from,to){
 const short={makkah:"مكة",madinah:"المدينة"};
 return '<div class="journey-direction" aria-label="من '+place[from]+' إلى '+place[to]+'" dir="rtl"><span>'+short[from]+'</span><span aria-hidden="true">←</span><span>'+short[to]+'</span></div>';
}
function cityCard(city,d,stageLabel){
 const hotel=fact("الفندق",textValue(d[city]))+hotelDates(d,city);
 return '<article class="journey-card journey-city journey-'+city+'"><span class="journey-kicker">'+stageLabel+'</span><h2>'+place[city]+'</h2>'+(hotel?'<dl>'+hotel+'</dl>':'')+'</article>';
}
function dates(hijri,greg){
 return fact("بالهجري",textValue(hijri))+fact("بالميلادي",textValue(greg));
}
function hajjOverview(t,d){
 const times='<article class="journey-card journey-hajj-dates"><h2>مواعيد الحج</h2><div class="journey-hajj-time"><section><h3>السفر</h3><dl>'+dates(d.hijri_out,t.departure)+fact("المدة",textValue(d.days)?textValue(d.days)+" يوم":"")+flightFacts(d)+'</dl></section><section><h3>العودة</h3><dl>'+dates(d.hijri_back,t.return)+flightFacts(d,true)+'</dl></section></div></article>';
 return hero(t)+cash(d)+'<section class="journey-hajj-summary" aria-label="بيانات الحج">'+times+poster(t)+lodging(t,d)+features(d)+'</section>';
}
function hajjStageArt(key){
 if(key==="kaaba")return '<img class="hajj-stop-kaaba" src="kaaba-diorama.webp" alt="" width="340" height="311" loading="lazy" decoding="async">';
 const art={
  tents:'<path d="M16 72 41 31l26 41zM51 72l31-51 34 51zM101 72l22-36 24 36z" fill="#eee0b9"/><path d="M40 72V49l15 23m29 0V42l18 30m22 0V52l12 20" fill="#87936d"/>',
  mount:'<path d="m13 73 35-30 13 9 26-28 20 11 46 38z" fill="#d4ad74"/><path d="m87 24-6 26 26-15m-59 8 6 21 7-12M87 24v-9h5v12M43 74l16-12m44 6 18-5" fill="none"/>',
  night:'<path d="M111 22a21 21 0 1 0 19 29 23 23 0 0 1-19-29Z" fill="#dbba6f"/><path d="m16 75 36-28 32 25 18-11 46 14z" fill="#7e8864"/><path d="M66 19v9m-4-4h8m-39 7v7m-3-3h6m109-11v8m-4-4h8"/>',
  jamarat:'<path d="M14 69h133M26 69v12m52-12v12m55-12v12M23 56h120l-6 13H29z" fill="#dcc69a"/><path d="M45 56V40h9v16m23 0V33h10v23m25 0V26h10v30" fill="#ac735b"/><path d="M28 62h109" stroke-dasharray="3 5"/>'
 }[key];
 return '<svg class="hajj-stop-sketch" viewBox="0 0 160 95" aria-hidden="true"><ellipse cx="80" cy="80" rx="72" ry="6" fill="#c9b991" opacity=".34"/><g stroke="#6a6b48" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">'+art+'</g></svg>';
}
const hajjModes={
 tamattu:{label:"التمتّع",intro:"عمرة بإحرام مستقل، ثم تحلّل، وبعدها إحرام جديد للحج."},
 qiran:{label:"القِران",intro:"الحج والعمرة بإحرام واحد، من غير تحلّل بينهما. على القارن هدي النسك.",
 start:"الإحرام من الميقات بالحج والعمرة معًا، ثم طواف القدوم عند دخول مكة، والبقاء على الإحرام إلى يوم النحر.",
 sacrifice:"رمي جمرة العقبة، وأداء هدي القِران، ثم الحلق أو التقصير."},
 ifrad:{label:"الإفراد",intro:"إحرام بالحج وحده. لا يلزم هدي بسبب نسك الإفراد.",
 start:"الإحرام للحج وحده من الميقات، ثم طواف القدوم عند دخول مكة، والبقاء على الإحرام إلى يوم النحر.",
 sacrifice:"رمي جمرة العقبة، ثم الحلق أو التقصير. لا يلزم هدي بسبب الإفراد."}
};
function getHajjMode(){
 const key=new URLSearchParams(location.search).get("nusuk");
 return Object.hasOwn(hajjModes,key)?key:"tamattu";
}
const umrahGuides=[
 ["انْوِ الدخول في العمرة عند الميقات، وابدأ التلبية.","البس ملابس الإحرام المناسبة قبل الدخول في النسك.","بعد الإحرام، التزم بمحظوراته لحد التحلّل."],
 ["ابدأ من محاذاة الحجر الأسود، وخلي الكعبة على شمالك.","طُف ٧ أشواط. كل شوط يبدأ وينتهي عند محاذاة الحجر الأسود.","لو المكان زحمة، ما تزاحمش عشان توصل للحجر."],
 ["ابدأ من الصفا واتجه للمروة: ده الشوط الأول.","الرجوع من المروة للصفا شوط تاني. كمّل ٧ أشواط، وآخرها عند المروة."],
 ["بعد السعي، يحلق الرجل شعره أو يقصّره، والمرأة تقصّ قدرًا يسيرًا من أطراف شعرها.","بكده تتم العمرة وينتهي إحرامها. في التمتّع، بتحرم للحج من جديد لما يبدأ."]
];
const umrahDhikr=[
 [
  ["عند الميقات","عند الدخول في نسك العمرة: لبيك عمرةً."],
  ["التلبية","لبيك اللهم لبيك، لبيك لا شريك لك لبيك، إن الحمد والنعمة لك والملك، لا شريك لك."],
  ["في الطريق إلى الحرم","ردّد التلبية حتى تبدأ الطواف."]
 ],
 [
  ["عند محاذاة الحجر الأسود","الله أكبر، عند بداية كل شوط."],
  ["بين الركن اليماني والحجر الأسود","ربنا آتنا في الدنيا حسنةً وفي الآخرة حسنةً وقنا عذاب النار."],
  ["في باقي الطواف","اذكر الله وادعُ بما تحب. مفيش دعاء مخصوص لكل شوط."]
 ],
 [
  ["عند بداية السعي على الصفا","﴿إن الصفا والمروة من شعائر الله﴾، ثم: أبدأ بما بدأ الله به."],
  ["على الصفا والمروة","استقبل القبلة وكبّر، وقل: لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير. لا إله إلا الله وحده، أنجز وعده، ونصر عبده، وهزم الأحزاب وحده. كرّر الذكر ثلاث مرات وادعُ بينه."],
  ["أثناء السعي","اذكر الله وادعُ بما تحب، من غير دعاء مخصوص لكل شوط."]
 ],
 [
  ["عند الحلق أو التقصير","مفيش ذكر مخصوص للتحلّل. ممكن تحمد ربنا وتدعي بقبول العمرة، من غير التزام بصيغة معيّنة."]
 ]
];
const umrahArt=[
 {label:"رسم توضيحي للميقات وملابس الإحرام",caption:"بداية العمرة: الإحرام من الميقات",body:`
  <path d="M40 155h240" stroke="#dccda6" stroke-width="2" stroke-dasharray="4 6"/>
  <path d="M55 152V91Q90 58 125 91v61M67 152v-49q23-25 46 0v49" fill="#e1ce99" stroke="#615e44" stroke-width="2.5"/>
  <path d="M79 67c0-12 21-12 21 0 0 9-10.5 18-10.5 18S79 76 79 67z" fill="#9a5140"/><circle cx="89.5" cy="67" r="3" fill="#fff8e6"/>
  <rect x="159" y="43" width="112" height="115" rx="16" fill="#e8e9d9"/>
  <path d="M181 68q18-9 37-5l29 9v31q-23-10-48-9l-18 7z" fill="#fffaf0" stroke="#6c7256" stroke-width="2"/>
  <path d="M180 108q25 8 68-1l-3 33q-30 8-62-1z" fill="#fffaf0" stroke="#6c7256" stroke-width="2"/>
  <path d="M199 68v25m36 20-3 21" stroke="#dbca9d" stroke-width="2"/>
  <text x="90" y="174">الميقات</text>`},
 {label:"رسم يوضّح اتجاه الطواف عكس عقارب الساعة والكعبة على اليسار",caption:"٧ أشواط، والكعبة على شمالك",body:`
  <ellipse cx="160" cy="101" rx="112" ry="61" fill="#eee7ce" stroke="#dac99c"/>
  <path d="M250 129 A100 51 0 1 0 70 129" fill="none" stroke="#5d714b" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 7"/>
  <path d="M108 56l-13 10 16 1M252 109l5-12 8 10M66 106l4 13 8-10" fill="none" stroke="#5d714b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M127 86l49-14 21 15-51 14z" fill="#474238"/><path d="M127 86l19 15v39l-19-13z" fill="#3a352e"/><path d="M146 101l51-14v40l-51 13z" fill="#24251f"/><path d="M127 97l19 13 51-14v6l-51 14-19-13z" fill="#ccad66"/><path d="M179 113l9-3v14l-9 3z" fill="#d5b974"/>
  <text x="160" y="174">اتجاه الطواف</text>`},
 {label:"السعي يبدأ من الصفا للمروة، وكل اتجاه شوط منفصل",caption:"تبدأ من الصفا وتنتهي عند المروة",body:`
  <path d="M20 126l27-40 30 40zM242 126l31-40 27 40z" fill="#d8bd82" stroke="#6d6748" stroke-width="2.5"/>
  <path d="M239 86H84m12-8-12 8 12 8" stroke="#526b44" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M82 116h154m-12-8 12 8-12 8" stroke="#9a5140" stroke-width="3" stroke-dasharray="7 5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="159" y="68">الشوط الأول</text><text x="159" y="142">الشوط التاني</text>
  <text x="48" y="165">المروة</text><text x="272" y="165">الصفا</text>`},
 {label:"رسم رمزي لمقص وماكينة حلاقة بعد السعي",caption:"الحلق أو التقصير بعد السعي",body:`
  <rect x="42" y="32" width="108" height="119" rx="20" fill="#efe0c0"/><rect x="170" y="32" width="108" height="119" rx="20" fill="#e7ead9"/>
  <g fill="none" stroke="#805342" stroke-width="5" stroke-linecap="round"><circle cx="76" cy="113" r="12"/><circle cx="116" cy="113" r="12"/><path d="M86 104l35-49m-13 49L72 55"/><circle cx="97" cy="88" r="2"/></g>
  <rect x="208" y="75" width="32" height="53" rx="10" fill="#546947"/>
  <rect x="203" y="60" width="42" height="17" rx="4" fill="#d8bf83" stroke="#50533b" stroke-width="2"/>
  <path d="M208 61v-8m8 8v-8m8 8v-8m8 8v-8m8 8v-8" stroke="#50533b" stroke-width="2.5"/>
  <circle cx="224" cy="98" r="4" fill="#fff6de"/><text x="96" y="173">التقصير</text><text x="224" y="173">الحلق</text>`}
];
function umrahGuideArt(index){
 const art=umrahArt[index];
 return art?'<svg viewBox="0 0 320 185" role="img" aria-label="'+esc(art.label)+'" xmlns="http://www.w3.org/2000/svg"><rect x="1" y="1" width="318" height="183" rx="18" fill="#f8f1dc" stroke="#dfcfaa"/>'+art.body+'</svg><figcaption>'+esc(art.caption)+'</figcaption>':'';
}
const tarwiyaSource="https://www.dar-alifta.org/ar/Fatwa/Details/17239";
const umrahGuideSource="https://www.nusuk.sa/en/coming-for-umrah/how-to-perform-umrah/";
const tarwiyaTalbiyah=[["التلبية في الطريق وفي منى",umrahDhikr[0][1][1]]];
function tarwiyaGuide(mode){
 return [
  "يوم التروية هو ٨ ذي الحجة. "+(mode==="tamattu"?"المتمتّع يُحرم للحج من مكان إقامته في مكة ويقول: لبيك حجًّا.":"القارن والمفرد يكملوا على إحرامهم، من غير تجديد الإحرام."),
  "لو برنامج الحملة فيه نزول منى، صلِّ هناك الظهر والعصر والمغرب والعشاء، وفجر يوم عرفة. تُقصر الصلاة الرباعية لمن له القصر، من غير جمع.",
  "الذهاب إلى منى والمبيت فيها ليلة عرفة سنّة، مش ركن ولا واجب. لو الحملة راحت عرفة مباشرة، الحج صحيح ولا يلزم دم لترك المبيت ده."
 ];
}
const arafahSource="https://www.dar-alifta.org/ar/haj/details/1191";
const arafahGuide=[
 "الوقوف بعرفة يوم ٩ ذي الحجة ركن من أركان الحج. المقصود وجودك داخل حدود عرفة في وقت الوقوف، مش الوقوف على رجليك ولا صعود جبل الرحمة.",
 "صلِّ الظهر والعصر جمع تقديم، مع قصر الرباعية لمن له القصر، واتبع ترتيب الصلاة والتنقّل مع الحملة.",
 "اشتغل بالدعاء والذكر والاستغفار، وخليك داخل حدود عرفة لحد غروب الشمس إذا وصلت بالنهار. بعد الغروب تتحرك إلى مزدلفة حسب توجيهات الحملة."
];
const arafahDhikr=[
 ["التلبية",umrahDhikr[0][1][1],"0-1"],
 ["التهليل","لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير.","arafah-tahlil"],
 ["مثال لدعاء عام",umrahDhikr[1][1][1],"1-1"]
];
const muzdalifahSource="https://www.dar-alifta.org/ar/fatwa/details/12544/حكم-المبيت-بالمزدلفة";
const muzdalifahGuide=[
 "بعد غروب شمس يوم عرفة، اتجه إلى مزدلفة بهدوء واتبع تعليمات الحملة.",
 "في مزدلفة، صلِّ المغرب والعشاء جمع تأخير في وقت العشاء. المغرب ثلاث ركعات، والعشاء ركعتان لمن له القصر.",
 "في المسار المعتاد تبيت بمزدلفة وتصلي الفجر فيها. بعد الفجر يُستحب استقبال القبلة والذكر والدعاء، ثم التوجّه إلى منى قبل طلوع الشمس حسب تنظيم الحملة. مش لازم تروح لمسجد المشعر الحرام عشان تذكر ربنا.",
 "ممكن تجمع حصى الرمي من مزدلفة أو من مكان تاني؛ جمعها هناك مش شرط.",
 "المبيت بمزدلفة مش ركن، وهو واجب عند جمهور الفقهاء مع تفصيل في القدر المطلوب. فيه رخصة لأصحاب الأعذار؛ اتبع تنظيم الحملة واسأل مرشدها لو عندك عذر أو حصل تأخير."
];
const muzdalifahDhikr=[
 ["في الطريق من عرفات",umrahDhikr[0][1][1],"0-1"],
 ["بعد الفجر: ذكر الله والتهليل",arafahDhikr[1][1],"arafah-tahlil"],
 ["مثال لدعاء عام",umrahDhikr[1][1][1],"1-1"]
];
const nahrSource="https://dar-alifta.org/ar/fatwa/details/17207/بيان-أعمال-الحج-مرتبة-بحسب-الأيام";
function nahrGuide(mode){
 return [
  "١. رمي جمرة العقبة الكبرى: واجب، وهي الجمرة الوحيدة اللي بتترمى يوم النحر. ارمِ ٧ حصيات متفرّقة، ويُسنّ تقول «الله أكبر» مع كل حصاة. التزم بموعد التفويج ومتزاحمش.",
  mode==="ifrad"?"٢. الهدي: مش واجب بسبب نسك الإفراد.":"٢. الهدي: واجب على المتمتع والقارن مع القدرة. نسّق أداءه عن طريق الجهة المعتمدة مع الحملة.",
  "٣. الحلق أو التقصير: من أعمال التحلّل، وهو واجب عند جمهور الفقهاء. الرجل يحلق أو يقصّر، والمرأة تقصّر من أطراف شعرها.",
  "٤. طواف الإفاضة ركن، وتفاصيله في محطة ٦. الترتيب ده هو الأصل، ويجوز تقديم بعض أعمال يوم النحر أو تأخيرها؛ اسأل مرشد الحملة عن حالتك."
 ];
}
const nahrDhikr=[
 ["مع كل حصاة عند رمي جمرة العقبة","الله أكبر.","nahr-takbir"],
 ["مثال لدعاء عام، مش ذكر مخصوص للرمي",umrahDhikr[1][1][1],"1-1"]
];
const tawafAdhkar=[
 ["عند محاذاة الحجر الأسود","الله أكبر، عند بداية كل شوط.","nahr-takbir"],
 ["بين الركن اليماني والحجر الأسود",umrahDhikr[1][1][1],"1-1"],
 ["في باقي الطواف",umrahDhikr[1][2][1],"1-2"]
];
const finalHajjStops={
 ifadah:{
  station:6, place:"مكة", label:"طواف الإفاضة", action:"إرشادات الإفاضة", ruling:"طواف الإفاضة: ركن",
  source:"https://www.dar-alifta.org/ar/haj/details/1191/-أركان-الحج", sourceLabel:"أركان الحج",
  guide:mode=>[
   "طواف الإفاضة ركن من أركان الحج. طُف حول الكعبة ٧ أشواط، من محاذاة الحجر الأسود، والكعبة على شمالك. يُستحبّ تصلي ركعتين بعد الطواف لو تيسّر.",
   mode==="tamattu"?"المتمتّع يسعى للحج بعد طواف الإفاضة. سعي العمرة الأول مش بديل عن سعي الحج.":"القارن والمفرد يسعيان بعد الإفاضة لو ما عملوش سعي الحج بعد طواف القدوم. لو عملوه وقتها، مش محتاجين يكرروا السعي.",
   "سعي الحج ٧ أشواط من الصفا إلى المروة، وهو ركن عند جمهور الفقهاء. لو عندك عذر أو شكّ في إتمام الطواف أو السعي، اسأل مرشد الحملة."
  ],
  dhikr:mode=>[...tawafAdhkar,[mode==="tamattu"?"عند السعي":"لو لسه عليك سعي الحج",umrahDhikr[2][0][1],"2-0"],["على الصفا والمروة",umrahDhikr[2][1][1],"2-1"]]
 },
 tashriq:{
  station:7, place:"منى", label:"أيام التشريق", action:"إرشادات التشريق", ruling:"رمي الجمرات الثلاث: واجب",
  source:"https://dar-alifta.org/ar/fatwa/details/17207/بيان-أعمال-الحج-مرتبة-بحسب-الأيام", sourceLabel:"أعمال أيام التشريق",
  guide:()=>[
   "في ١١ و١٢ ذي الحجة، ارْمِ الجمرات بالترتيب: الصغرى، ثم الوسطى، ثم العقبة الكبرى. لكل جمرة ٧ حصيات متفرّقة، مع التكبير عند كل حصاة. اتبع التفويج ووقت الرمي اللي تحدده الحملة.",
   "يُستحب الدعاء بعد الصغرى والوسطى بعيدًا عن الزحام، من غير الوقوف للدعاء بعد الكبرى.",
   "المبيت بمنى ليالي التشريق واجب عند جمهور الفقهاء، وفيه قول بالسُّنّة ورخص لأصحاب الأعذار. ده غير مبيت ليلة عرفة في يوم التروية.",
   "بعد رمي يوم ١٢، لو هتتعجّل اخرج من منى قبل المغرب في المسار المعتاد. اللي هيتأخّر بيرمي الجمرات الثلاث كمان يوم ١٣. لو حصل تأخير اتبع توجيه الحملة."
  ],
  dhikr:()=>[
   ["مع كل حصاة","الله أكبر.","nahr-takbir"],
   ["بعد الصغرى والوسطى: مثال لدعاء عام",umrahDhikr[1][1][1],"1-1"]
  ]
 },
 wada:{
  station:8, place:"مكة", label:"طواف الوداع", action:"إرشادات الوداع", ruling:"طواف الوداع: فيه خلاف",
  source:"https://www.dar-alifta.org/ar/fatwa/details/12624/حكم-طواف-الوداع", sourceLabel:"حكم طواف الوداع",
  guide:()=>[
   "بعد ما تخلّص المناسك وقبل ما تغادر مكة، طُف ٧ أشواط. طواف الوداع مالوش سعي بعده.",
   "الوداع مش ركن. علماء قالوا واجب، ودار الإفتاء المصرية بتفتي إنه سُنّة. الحائض والنفساء معذورتان في تركه.",
   "الوداع غير طواف الإفاضة، اللي هو ركن. لو عليك الإفاضة أو عندك عذر، راجع مرشد الحملة قبل السفر."
  ],
  dhikr:()=>tawafAdhkar
 }
};
const finalHajjKeys={5:"ifadah",6:"tashriq",7:"wada"};
function finalHajjActions(key){
 const stage=finalHajjStops[key];
 if(!stage)return "";
 return '<span class="tarwiya-ruling">'+esc(stage.ruling)+'</span><div class="tarwiya-actions"><button type="button" class="umrah-guide-trigger" data-umrah-guide="'+key+'" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">'+esc(stage.action)+'</button><button type="button" class="umrah-dhikr-trigger" data-umrah-dhikr="'+key+'" data-step-title="'+esc(stage.label)+'" aria-label="أذكار '+esc(stage.label)+'" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div>';
}
function hajjRoute(){
 const active=getHajjMode(),mode=hajjModes[active];
 const picker='<div class="journey-cover-sub hajj-picker" role="group" aria-label="نوع الحج">'+Object.entries(hajjModes).map(([key,value])=>'<button type="button" data-hajj-mode="'+key+'" aria-pressed="'+(key===active)+'" aria-controls="hajj-mode-route">'+esc(value.label)+'</button>').join("")+'</div>';
 const changes=active==="tamattu"?{}:{0:mode.start,1:"التوجّه إلى منى يوم التروية والمبيت فيها، مع البقاء على الإحرام نفسه.",4:mode.sacrifice,5:"طواف الإفاضة في المسجد الحرام، وسعي الحج إن لم يكن الحاج قد أدّاه بعد طواف القدوم."};
 const umrahSteps=[["الإحرام","من الميقات"],["الطواف","٧ أشواط حول الكعبة"],["السعي","٧ أشواط بين الصفا والمروة"],["التحلّل","بالحلق أو التقصير"]];
 const umrahBranch='<section class="hajj-umrah-branch" aria-labelledby="first-umrah-title"><h3 id="first-umrah-title">خطوات العمرة</h3><ol>'+umrahSteps.map(([title,note],i)=>'<li id="hajj-umrah-step-'+i+'" data-umrah-copy="'+i+'"><span class="hajj-umrah-dot" aria-hidden="true">'+fmt.format(i+1)+'</span><div><div class="umrah-step-actions"><button class="umrah-guide-trigger" type="button" data-umrah-guide="'+i+'" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">'+esc(title)+'</button><button class="umrah-dhikr-trigger" type="button" data-umrah-dhikr="'+i+'" data-step-title="'+esc(title)+'" aria-label="أذكار '+esc(title)+'" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div><small>'+esc(note)+'</small></div></li>').join("")+'</ol><p>بعدها الإقامة في مكة حتى بدء الحج.</p></section>';
 const tarwiyaActions='<span class="tarwiya-ruling">الذهاب والمبيت بمنى: سنّة</span><div class="tarwiya-actions"><button type="button" class="umrah-guide-trigger" data-umrah-guide="tarwiya" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">إرشادات التروية</button><button type="button" class="umrah-dhikr-trigger" data-umrah-dhikr="tarwiya" data-step-title="يوم التروية" aria-label="أذكار يوم التروية" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div>';
 const arafahActions='<span class="tarwiya-ruling">الوقوف بعرفة: ركن</span><div class="tarwiya-actions"><button type="button" class="umrah-guide-trigger" data-umrah-guide="arafah" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">أعمال يوم عرفة</button><button type="button" class="umrah-dhikr-trigger" data-umrah-dhikr="arafah" data-step-title="يوم عرفة" aria-label="أذكار يوم عرفة" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div>';
 const muzdalifahActions='<span class="tarwiya-ruling">المبيت: واجب عند الجمهور</span><div class="tarwiya-actions"><button type="button" class="umrah-guide-trigger" data-umrah-guide="muzdalifah" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">إرشادات مزدلفة</button><button type="button" class="umrah-dhikr-trigger" data-umrah-dhikr="muzdalifah" data-step-title="مزدلفة" aria-label="أذكار مزدلفة" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div>';
 const nahrActions='<span class="tarwiya-ruling">رمي جمرة العقبة: واجب</span><div class="tarwiya-actions"><button type="button" class="umrah-guide-trigger" data-umrah-guide="nahr" aria-haspopup="dialog" aria-controls="umrah-guide-dialog">أعمال يوم النحر</button><button type="button" class="umrah-dhikr-trigger" data-umrah-dhikr="nahr" data-step-title="يوم النحر" aria-label="أذكار يوم النحر" aria-haspopup="dialog" aria-controls="umrah-guide-dialog"><span aria-hidden="true">▶</span></button></div>';
 const guideDialog='<dialog class="umrah-guide-dialog" id="umrah-guide-dialog" aria-labelledby="umrah-guide-heading"><div class="umrah-guide-panel"><p class="umrah-guide-kicker">إرشادات العمرة</p><h2 id="umrah-guide-heading"></h2><figure class="umrah-guide-illustration"></figure><ul class="umrah-guide-points"></ul><ol class="umrah-dhikr-list" hidden></ol><p class="umrah-audio-status" role="status" hidden></p><a class="umrah-guide-source" href="'+umrahGuideSource+'">دليل العمرة من نسك</a><form method="dialog"><button type="submit" autofocus>إغلاق</button></form></div></dialog>';
 const umrahRing='<span class="hajj-umrah-ring" role="group" aria-label="اختيار خطوة العمرة">'+umrahSteps.map(([title],i)=>'<button type="button" class="hajj-umrah-orbit" data-umrah-step="'+i+'" aria-label="'+fmt.format(i+1)+'، '+esc(title)+'" aria-controls="hajj-umrah-step-'+i+'" aria-pressed="false">'+fmt.format(i+1)+'</button>').join("")+'</span>';
 const rows=hajjStops.map((stop,i)=>({...stop,text:changes[i]??stop.text})).map((s,i)=>'<li class="journey-step hajj-stop'+(i===0&&active==="tamattu"?' hajj-umrah-stop':'')+'"'+(i===1?' id="tarwiya-stop"':i===2?' id="arafah-stop"':i===3?' id="muzdalifah-stop"':i===4?' id="nahr-stop"':finalHajjKeys[i]?' id="'+finalHajjKeys[i]+'-stop"':'')+'><span class="journey-pin">'+fmt.format(i+1)+(i===0&&active==="tamattu"?umrahRing:'')+'</span><div class="journey-main"><article class="journey-card"><span class="journey-kicker">'+esc(s.time)+'</span><h2>'+esc(s.title)+'</h2>'+(i===0&&active==="tamattu"?umrahBranch:'<p>'+esc(s.text)+'</p>')+(i===1?tarwiyaActions:i===2?arafahActions:i===3?muzdalifahActions:i===4?nahrActions:finalHajjActions(finalHajjKeys[i]))+'</article></div><div class="journey-extra">'+hajjStageArt(s.art)+'</div></li>').join("");
 const refs=hajjSources.map(([label,url])=>'<a href="'+esc(url)+'">'+esc(label)+'</a>').join(' <span aria-hidden="true">·</span> ');
 return hero(hajjDemo,picker)+'<div id="hajj-mode-route"><aside class="hajj-route-note" role="status"><strong>مسار حج '+esc(mode.label)+'</strong><p>'+esc(mode.intro)+'</p><p>مسار توضيحي، مش حجز أو تتبّع مباشر. ترتيب بعض الأعمال ومواعيد التنقل ممكن تختلف حسب تنظيم الحملة.</p></aside><div class="journey-route-board hajj-route" data-reverse="no">'+routeDrawing(false)+'<ol class="journey-steps" aria-label="محطات حج '+esc(mode.label)+'">'+rows+'</ol></div><aside class="hajj-route-note"><strong>المراجع الرسمية</strong><p>'+refs+'</p></aside>'+guideDialog+'</div>';
}
function leg(t,d){
 if(t===hajjDemo)return hajjRoute();
 if(t.kind==="hajj")return hajjOverview(t,d);
 const from=d.start_city,ordered=Object.hasOwn(place,from),to=from==="makkah"?"madinah":"makkah";
 const starts='<article class="journey-card journey-start"><span class="journey-kicker">المحطة الأولى</span><h2>مرحلة الطيران</h2><dl>'+flightFacts(d)+dates(d.hijri_out,t.departure)+fact("مدينة البداية",ordered?place[from]:"")+fact("المدة",textValue(d.days)?textValue(d.days)+" يوم":"")+'</dl></article>';
 const transit='<article class="journey-card"><span class="journey-kicker">بين المدينتين</span><h2>طريق مكة والمدينة</h2>'+(ordered?direction(from,to):'')+'</article>';
 const end='<article class="journey-card journey-end"><span class="journey-kicker">نهاية الرحلة</span><h2>العودة</h2><dl>'+dates(d.hijri_back,t.return)+flightFacts(d,true)+'</dl></article>';
 const items=ordered?[
   ["departed","مرحلة الطيران",starts,planeArt(true)],
   ["first","الوصول إلى "+place[from],cityCard(from,d,"الفندق الأول"),hotelStagePhoto(t,d,from)+hotelStayNote(d,from),from],
   ["transfer","في الطريق إلى "+place[to],transit,transferArt()],
   ["second","الوصول إلى "+place[to],cityCard(to,d,"محطة الإقامة التانية"),hotelStagePhoto(t,d,to)+hotelStayNote(d,to),to],
   ["returned","تمت العودة",end,planeArt(false)]
 ]:[
   ["departed","مرحلة الطيران",starts,planeArt(true)],
   ["","محطات الإقامة",lodging(t,d),""],
   ["transfer","طريق مكة والمدينة",transit,transferArt()],
   ["returned","تمت العودة",end,planeArt(false)]
 ];
 const current=ordered?items.findIndex(([code])=>code===d.progress_stage):-1;
 const date=typeof d.progress_at==="string"?new Date(d.progress_at):null;
 const updated=ordered&&date&&!Number.isNaN(date.valueOf())?'<small>آخر تحديث: '+esc(new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short",timeZone:"Africa/Cairo"}).format(date))+' بتوقيت مصر</small>':'';
 const state=ordered?(current<0?"الرحلة لسه ما بدأتش":current===items.length-1?"تمت العودة":items[current][1]):"ترتيب المدينتين لسه مش محدد";
 const rows=items.map(([code,title,main,side,city],i)=>{
   const first=i===0,last=i===items.length-1,status=current===items.length-1||i<current?"complete":i===current?"current":"next";
   const tag=fmt.format(i+1); const flag=status==="current"?"إحنا هنا":first?"البداية":last?"النهاية":"";
   return '<li class="journey-step journey-'+status+(code==="transfer"?" journey-transfer":"")+'"'+(status==="current"?' aria-current="step"':'')+'>'+'<div class="journey-pin" aria-label="'+esc(title+(status==="complete"?"، انتهت":""))+'">'+tag+(status==="complete"?'<span class="journey-pin-check" aria-hidden="true">✓</span>':'')+(city==="makkah"?'<img class="journey-kaaba-marker" src="kaaba-diorama.webp" alt="" width="340" height="311" decoding="async">':city==="madinah"?'<img class="journey-kaaba-marker" src="madinah-diorama.webp" alt="" width="340" height="340" decoding="async">':'')+(flag?'<span class="journey-flag'+(status==="current"?' journey-here':'')+'">'+flag+'</span>':'')+'</div><div class="journey-main">'+main+'</div>'+(side?'<div class="journey-extra">'+side+'</div>':'')+'</li>';
 }).join("");
 return hero(t)+cash(d)+'<div class="journey-status" role="status"><strong>'+esc(state)+'</strong>'+updated+'</div><div class="journey-route-board" data-reverse="'+(from==='makkah'?'yes':'no')+'">'+routeDrawing(from==='makkah')+'<ol class="journey-steps" aria-label="مسار الرحلة من البداية للنهاية">'+rows+'</ol></div>'+features(d)+(t.has_photo===true?'<details class="journey-trip-ad"><summary>إعلان الرحلة</summary>'+poster(t)+'</details>':'');
}

let resizeRoute=null;
function fitRoute(){
 const board=content.querySelector(".journey-route-board");
 if(!board)return;
 const svg=board.querySelector(".journey-route-trace"), path=svg.querySelector(".trace-road"), pins=[...board.querySelectorAll(".journey-pin")];
 if(pins.length<2)return;
 const rect=board.getBoundingClientRect(), rev=board.dataset.reverse==="yes", length=path.getTotalLength(), width=svg.getBoundingClientRect().width;
 const positions=pins.map(pin=>{const r=pin.getBoundingClientRect();return r.top+r.height/2-rect.top;});
 const first=positions[0], height=positions.at(-1)-first;
 if(height<1||width<1)return;
 svg.style.top=first+"px"; svg.style.height=height+"px";
 function pointLength(ratio){
  if(ratio<=0||ratio>=1)return ((ratio<=0)!==rev)?0:length;
  const y=54+(rev?1-ratio:ratio)*391;
  let low=0,high=length;
  for(let n=0;n<18;n++){const mid=(low+high)/2;if(path.getPointAtLength(mid).y<y)low=mid;else high=mid;}
  return (low+high)/2;
 }
 pins.forEach((pin,i)=>{
  const x=path.getPointAtLength(pointLength((positions[i]-first)/height)).x;
  pin.style.setProperty("--trace-x",((x-290)/172*width).toFixed(2)+"px");
 });
 const sx=width/172, sy=height/391, sign=rev?-1:1;
 const arrows=positions.slice(0,-1).map((top,i)=>{
  const gap=positions[i+1]-top;
  if(gap<90)return "";
  const at=pointLength((top+gap*.46-first)/height);
  const p=path.getPointAtLength(at), next=path.getPointAtLength(Math.max(0,Math.min(length,at+sign*2)));
  const angle=Math.atan2((next.y-p.y)*sy*sign,(next.x-p.x)*sx)*180/Math.PI;
  return '<path class="trace-arrow" d="M 6 0 L -5 -4.5 L -3 0 L -5 4.5 Z" transform="translate('+p.x+' '+(rev?499-p.y:p.y)+') scale('+(1/sx)+' '+(1/sy)+') rotate('+angle+')"/>';
 });
 svg.querySelector(".trace-arrows").innerHTML=arrows.join("");
 svg.classList.add("is-fit");
}

let previousTracking=null;
function details(t){return t.details&&typeof t.details==="object"?t.details:{};}
function trackingKey(t){return JSON.stringify([t.id,t.title,t.kind,t.departure,t.return,t.has_photo,t.hotel_photos,details(t)]);}
function render(t){
 document.title=t.title+" | تيرا الصفوة";
 previousTracking=trackingKey(t);
 resizeRoute?.disconnect();
 content.innerHTML='<article id="trip-route-island" aria-labelledby="trip-title">'+leg(t,details(t))+'</article>';
 fitRoute();
 const board=content.querySelector('.journey-route-board');
 if(board&&typeof ResizeObserver==='function'){resizeRoute=new ResizeObserver(fitRoute);resizeRoute.observe(board);content.querySelectorAll('.journey-step').forEach(row=>resizeRoute.observe(row));}
}
async function load(){
 if(isHajjDemo){render(hajjDemo);return;}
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
let activeDhikrAudio=null;
function stopDhikrAudio(){
 const current=activeDhikrAudio;
 if(!current)return;
 activeDhikrAudio=null;
 current.button.setAttribute("aria-pressed","false");
 current.button.setAttribute("aria-label","استمع: "+current.title);
 current.button.textContent="▶";
 current.audio.pause();
 current.audio.currentTime=0;
}
function playDhikrLine(button){
 const row=button.closest("li"),dialog=button.closest("dialog");
 if(!row||!dialog?.open)return;
 const status=dialog.querySelector(".umrah-audio-status");
 const title=row.querySelector("strong")?.textContent??"";
 const line=row.querySelector("p")?.textContent??"";
 const previous=activeDhikrAudio?.button===button;
 stopDhikrAudio();
 status.hidden=true;
 if(previous||!line)return;
 const unavailable=()=>{
  status.textContent="التسجيل ما اشتغلش. جرّب تشغيله تاني.";
  status.hidden=false;
 };
 const audioKey=button.dataset.dhikrAudio;
 const recording=audioKey==="nahr-takbir"?nahrAudio:audioKey==="arafah-tahlil"?arafahAudio:dhikrAudio[audioKey];
 if(!recording){unavailable();return;}
 const audio=new Audio(recording);
 activeDhikrAudio={button,title,audio};
 button.setAttribute("aria-pressed","true");
 button.setAttribute("aria-label","أوقف القراءة: "+title);
 button.textContent="■";
 const finish=(failed)=>{
  if(activeDhikrAudio?.audio!==audio)return;
  stopDhikrAudio();
  if(failed&&dialog.open)unavailable();
 };
 audio.addEventListener("ended",()=>finish(false),{once:true});
 audio.addEventListener("error",()=>finish(true),{once:true});
 try{audio.play()?.catch(()=>finish(true));}catch{finish(true);}
}
if(isHajjDemo){
 window.addEventListener("pagehide",stopDhikrAudio);
 content.addEventListener("click",event=>{
  const audio=event.target.closest("button[data-dhikr-audio]");
  if(audio){playDhikrLine(audio);return;}
  const dhikr=event.target.closest("button[data-umrah-dhikr]");
  const guide=event.target.closest("button[data-umrah-guide]");
  if(dhikr||guide){
   const trigger=dhikr||guide;
   const key=dhikr?trigger.dataset.umrahDhikr:trigger.dataset.umrahGuide;
   const finalStage=Object.hasOwn(finalHajjStops,key)?finalHajjStops[key]:null;
   const isTarwiya=key==="tarwiya",isArafah=key==="arafah",isMuzdalifah=key==="muzdalifah",isNahr=key==="nahr",isHajjStop=Boolean(finalStage)||isTarwiya||isArafah||isMuzdalifah||isNahr,index=Number(key);
   const notes=finalStage?(dhikr?finalStage.dhikr(getHajjMode()):finalStage.guide(getHajjMode())):isNahr?(dhikr?nahrDhikr:nahrGuide(getHajjMode())):isMuzdalifah?(dhikr?muzdalifahDhikr:muzdalifahGuide):isArafah?(dhikr?arafahDhikr:arafahGuide):isTarwiya?(dhikr?tarwiyaTalbiyah:tarwiyaGuide(getHajjMode())):(dhikr?umrahDhikr[index]:umrahGuides[index]);
   const dialog=content.querySelector("#umrah-guide-dialog");
   if(!notes||!dialog||dialog.open)return;
   const art=dialog.querySelector(".umrah-guide-illustration");
   const points=dialog.querySelector(".umrah-guide-points");
   const list=dialog.querySelector(".umrah-dhikr-list");
   const source=dialog.querySelector(".umrah-guide-source");
   source.href=finalStage?finalStage.source:isNahr?nahrSource:isMuzdalifah?muzdalifahSource:isArafah?arafahSource:isTarwiya?tarwiyaSource:umrahGuideSource;
   source.textContent=finalStage?finalStage.sourceLabel+" · دار الإفتاء المصرية":isNahr?"أعمال يوم النحر · دار الإفتاء المصرية":isMuzdalifah?"حكم المبيت بمزدلفة · دار الإفتاء المصرية":isArafah?"أركان الحج · دار الإفتاء المصرية":isTarwiya?"حكم يوم التروية · دار الإفتاء المصرية":"دليل العمرة من نسك";
   dialog.querySelector(".umrah-guide-kicker").textContent=finalStage?"المحطة "+fmt.format(finalStage.station)+" · "+finalStage.place:isNahr?"المحطة ٥ · منى":isMuzdalifah?"المحطة ٤ · مزدلفة":isArafah?"المحطة ٣ · عرفات":isTarwiya?"المحطة ٢ · منى":(dhikr?"أذكار العمرة":"إرشادات العمرة");
   dialog.querySelector("#umrah-guide-heading").textContent=dhikr?"أذكار "+trigger.dataset.stepTitle:trigger.textContent;
   art.hidden=Boolean(dhikr)||isHajjStop;
   points.hidden=Boolean(dhikr);
   list.hidden=!dhikr;
   const audioStatus=dialog.querySelector(".umrah-audio-status");
   audioStatus.hidden=true;
   audioStatus.textContent="";
   if(dhikr){
     dialog.addEventListener("close",stopDhikrAudio,{once:true});
    art.innerHTML=points.innerHTML="";
    list.innerHTML=notes.map(([when,recite,clip],lineNumber)=>'<li><div class="umrah-audio-row"><strong>'+esc(when)+'</strong><button class="umrah-audio-play" type="button" data-dhikr-audio="'+(clip??(isTarwiya?"0-1":index+"-"+lineNumber))+'" aria-label="استمع: '+esc(when)+'" aria-pressed="false">▶</button></div><p>'+esc(recite)+'</p></li>').join("");
   }else{
    list.innerHTML="";
    art.innerHTML=isHajjStop?"":umrahGuideArt(index);
    points.innerHTML=notes.map(note=>'<li>'+esc(note)+'</li>').join("");
   }
   dialog.showModal();
   return;
  }
  if(event.target.matches?.("#umrah-guide-dialog")){event.target.close();return;}
  const step=event.target.closest("button[data-umrah-step]")?.dataset.umrahStep;
  if(step!==undefined){
   content.querySelectorAll("button[data-umrah-step]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.umrahStep===step)));
   content.querySelectorAll("[data-umrah-copy]").forEach(row=>row.classList.toggle("is-picked",row.dataset.umrahCopy===step));
   return;
  }
  const key=event.target.closest("button[data-hajj-mode]")?.dataset.hajjMode;
  if(!Object.hasOwn(hajjModes,key)||key===getHajjMode())return;
  const url=new URL(location.href);
  url.searchParams.set("nusuk",key);
  history.replaceState(history.state,"",url);
  render(hajjDemo);
  content.querySelector('button[aria-pressed="true"]')?.focus({preventScroll:true});
 });
}
window.addEventListener("pageshow",e=>{if(e.persisted)refreshTracking();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")refreshTracking();});
setInterval(refreshTracking,60000);
load();
