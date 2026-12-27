const $=id=>document.getElementById(id), key="tera-demo-v1";
const seed={trips:[],bookings:[]};
let data;try{data=JSON.parse(localStorage.getItem(key))||structuredClone(seed)}catch{data=structuredClone(seed)}
const save=()=>localStorage.setItem(key,JSON.stringify(data));
const money=n=>new Intl.NumberFormat("ar-EG").format(n)+" ج.م.";
const number=n=>new Intl.NumberFormat("ar-EG").format(n);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
// Ignore the original sample cards even in browsers with an older demo cache.
const bundledDemoIds=new Set([1,2,3]);
if (!Array.isArray(data.trips)) data.trips=[];
data.trips=data.trips.filter(t=>!bundledDemoIds.has(Number(t.id)));
document.querySelector('aside.notice')?.remove();
document.querySelector('.pilgrim-note')?.remove();
let filter="الكل",office=false,timer;
const toast=(s)=>{$("toast").textContent=s;$("toast").hidden=false;clearTimeout(timer);timer=setTimeout(()=>$("toast").hidden=true,3600)};
const statuses=["طلب جديد","قيد المراجعة","مؤكد","ملغي"];
const docs=["غير مكتملة","تحت المراجعة","مكتملة"];

const cover=t=>{
 const medina=t.type!=="حج"&&t.id!==1;
 const shape=medina
 ? '<path d="M32 108h176v12H32z" fill="#e6dfbd"/><path d="M63 95h119v25H63z" fill="#fff3cd"/><path d="M88 96a33 33 0 0 1 66 0z" fill="#357452"/><path d="M118 60h6v10h-6z" fill="#f4d774"/><path d="M47 56h9v64h-9zm150-8h9v72h-9z" fill="#fff3cd"/><path d="M44 58l7-14 8 14zm150-8 8-14 8 14z" fill="#d8bc70"/>'
 : '<path d="M30 108h181v12H30z" fill="#e6d0a2"/><path d="M86 67l36-12 44 13-37 13z" fill="#393833"/><path d="M86 67l43 14v37l-43-14z" fill="#232621"/><path d="M129 81l37-13v38l-37 12z" fill="#121713"/><path d="M86 76l43 14 37-13v6l-37 13-43-14z" fill="#e7b95f"/><path d="M60 51h7v59h-7zm126 4h7v52h-7z" fill="#f8e7be"/><path d="M58 52l5-13 6 13zm126 5 6-13 6 13z" fill="#e9c170"/>';
 return '<div class="trip-cover '+(medina?'cover-madinah':'cover-makkah')+'" aria-hidden="true"><svg viewBox="0 0 240 128" preserveAspectRatio="xMidYMid slice"><circle cx="173" cy="36" r="23" fill="#f6d383"/><path d="M0 100l42-34 28 24 40-17 34 19 46-31 50 35v32H0z" fill="#38564a" opacity=".42"/><path d="M0 112l47-18 40 12 40-17 37 17 37-8 39 18v12H0z" fill="#213b34" opacity=".35"/>'+shape+'</svg></div>';
};
function render(){
 $("visitorView").hidden=office;$("officeView").hidden=!office;
 $("visitor").classList.toggle("active",!office);$("office").classList.toggle("active",office);
 $("filter").innerHTML=["الكل","عمرة","حج"].map(t=>`<button type="button" data-filter="${t}" class="${filter===t?"active":""}" aria-pressed="${filter===t}">${t}</button>`).join("");
 $("cards").innerHTML=data.trips.filter(t=>t.open&&(filter==="الكل"||t.type===filter)).map(t=>`<article class="card trip-card">${cover(t)}<div class="trip-card-info"><span class="pill">${esc(t.type)} · ${number(t.days)} يومًا</span><h3>${esc(t.title)}</h3><p class="muted">${esc(t.stay)}</p><div class="trip-card-end"><strong class="price">${money(t.price)}</strong><button type="button" data-request="${Number(t.id)}" aria-label="جرّب حجز ${esc(t.title)}" title="جرّب طلب حجز">↙</button></div></div></article>`).join("")||(filter==="الكل"?'<p class="trip-list-empty">مفيش رحلات معلنة حاليًا.</p>':'<p class="trip-list-empty">مفيش رحلات معلنة في الاختيار ده حاليًا.</p>');
 $("stats").innerHTML=[["طلبات الحجز",number(data.bookings.length)],["حجوزات مؤكدة",number(data.bookings.filter(x=>x.status==="مؤكد").length)],["مدفوعات مسجلة",money(data.bookings.reduce((a,b)=>a+b.paid,0))]].map(([l,v])=>`<div class="stat">${l}<strong>${v}</strong></div>`).join("");
 $("staffEmpty").hidden=data.bookings.length>0;
 $("bookings").innerHTML=data.bookings.map(b=>`<div class="row"><div class="details"><strong>${esc(b.alias)} · ${esc(b.trip)}</strong><p class="muted">${esc(b.code)} · ${number(b.people)} مسافر · ${b.status}</p><p>المتبقي: ${money(b.total-b.paid)} · المستندات: ${b.docs}</p></div><button type="button" data-booking="${b.code}">تحديث الطلب</button></div>`).join("");
 $("programs").innerHTML=data.trips.map(t=>`<div class="row"><div><strong>${esc(t.title)}</strong><p class="muted">${t.type} · ${money(t.price)} · ${t.open?"معروض":"مخفي"}</p></div><div class="actions"><button type="button" data-trip="${t.id}">تعديل</button><button type="button" data-toggle="${t.id}">${t.open?"إخفاء":"عرض"}</button></div></div>`).join("");
}
function show(inside,onSubmit){
 $("modalBody").innerHTML=inside;$("modal").showModal();
 const form=$("modalBody").querySelector("form");
 if(form)form.onsubmit=e=>{e.preventDefault();if(onSubmit(new FormData(form),form)!==false){save();$("modal").close();render()}};
}
function view(isOffice){office=isOffice;render();window.scrollTo(0,0)}
$("visitor").onclick=()=>view(false);$("office").onclick=()=>window.location.assign("https://swaterplant.pulseclinic.site/tera/public/");$("closeModal").onclick=()=>$("modal").close();
function book(t){show(`<h2>طلب حجز تجريبي</h2><p>${esc(t.title)} · ${money(t.price)} للفرد</p><p class="muted">دي تجربة على المتصفح ده بس. مفيش طلب بيتبعت للشركة، وما تدخلش بيانات حقيقية.</p><form><label>اسم تجريبي<input name="alias" value="عميل تجريبي" maxlength="50" required></label><label>عدد المسافرين<input type="number" name="people" min="1" max="20" value="1" required></label><button class="primary">جرّب الحجز</button></form>`,f=>{
 const code="TS-"+Date.now().toString(36).toUpperCase();
 data.bookings.unshift({code,alias:f.get("alias").trim()||"عميل تجريبي",trip:t.title,people:+f.get("people"),total:t.price*+f.get("people"),paid:0,status:statuses[0],docs:docs[0]});toast("اتحفظت تجربة الحجز "+code+" على المتصفح ده بس. مفيش طلب اتبعت للشركة.");
});}
const options=(values,selected)=>values.map(v=>`<option ${v===selected?"selected":""}>${v}</option>`).join("");
function editBooking(b){show(`<h2>تحديث طلب ${esc(b.code)}</h2><p>إجمالي الحجز التجريبي: ${money(b.total)}</p><form><label>الحالة<select name="status">${options(statuses,b.status)}</select></label><label>المبلغ المدفوع الإجمالي<input type="number" name="paid" min="0" max="${b.total}" value="${b.paid}" required></label><label>المستندات<select name="docs">${options(docs,b.docs)}</select></label><button class="primary">حفظ التحديث</button></form>`,f=>{Object.assign(b,{status:f.get("status"),paid:+f.get("paid"),docs:f.get("docs")});toast("تم تحديث الطلب.")});}
function editTrip(t){show(`<h2>${t?"تعديل البرنامج":"إضافة برنامج"}</h2><form><label>اسم البرنامج<input name="title" maxlength="60" required value="${esc(t?.title)}"></label><label>النوع<select name="type">${options(["عمرة","حج"],t?.type)}</select></label><label>المدة بالأيام<input name="days" type="number" min="1" max="120" required value="${t?.days??""}"></label><label>السعر التجريبي بالجنيه<input name="price" type="number" min="1" max="9999999" required value="${t?.price??""}"></label><label>الإقامة<input name="stay" maxlength="100" required value="${esc(t?.stay)}"></label><button class="primary">حفظ البرنامج</button></form>`,f=>{
 const patch={title:f.get("title").trim(),type:f.get("type"),days:+f.get("days"),price:+f.get("price"),stay:f.get("stay").trim()};if(!patch.title||!patch.stay){toast("اكتب اسم البرنامج والإقامة.");return false}
 if(t)Object.assign(t,patch);else data.trips.push({id:Date.now(),open:true,...patch});toast("تم حفظ البرنامج.");
});}
$("newTrip").onclick=()=>editTrip(null);
document.addEventListener("click",e=>{const el=e.target.closest("button");if(!el)return;const a=el.dataset;
 if(a.filter){filter=a.filter;render()}
 if(a.request){const t=data.trips.find(t=>t.id===+a.request&&t.open);if(t)book(t)}
 if(a.booking){const b=data.bookings.find(b=>b.code===a.booking);if(b)editBooking(b)}
 if(a.trip){const t=data.trips.find(t=>t.id===+a.trip);if(t)editTrip(t)}
 if(a.toggle){const t=data.trips.find(t=>t.id===+a.toggle);if(t){t.open=!t.open;save();render()}}
});
render();
