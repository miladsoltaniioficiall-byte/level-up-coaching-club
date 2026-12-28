const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const KEY = "levelUpClubDemoV1";
const seed = {
  students:[{id:1,name:"آرمان رضایی",status:"فعال",joined:"۱۴۰۵/۰۹/۲۸"},{id:2,name:"پارسا محمدی",status:"در انتظار",joined:"۱۴۰۵/۱۰/۰۲"}],
  workouts:[{id:1,title:"جلسه قدرتی A",day:"شنبه",student:"آرمان رضایی",notes:"تمرکز روی اجرای صحیح و کنترل حرکت",exercises:[
    {id:11,name:"اسکوات",sets:"4",reps:"10",rest:"90 ثانیه",video:"",description:"دامنه حرکت را کنترل کن و ستون فقرات را در وضعیت مناسب نگه دار."},
    {id:12,name:"پرس سینه",sets:"3",reps:"12",rest:"75 ثانیه",video:"",description:"حرکت را بدون عجله و با کنترل انجام بده."}
  ]}],
  requests:[{id:1,name:"پارسا محمدی",contact:"parsa@example.com",status:"در انتظار"}],
  completed:[]
};
let data = loadData(), role = "coach", userName = "کاربر", page = "dashboard";
function loadData(){try{return {...seed,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return structuredClone(seed)}}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeVideo(url){
  try{const u=new URL(url);if(u.protocol!=="https:")return "";if(["youtube.com","www.youtube.com","youtu.be","vimeo.com","www.vimeo.com"].includes(u.hostname)){let id=u.hostname==="youtu.be"?u.pathname.slice(1):u.searchParams.get("v");if(u.hostname.includes("vimeo"))id=u.pathname.split("/").filter(Boolean).pop();return id?`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`:""}return u.href}catch{return ""}
}
function enter(){
 userName=($("#displayName").value.trim()||"کاربر");$("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");
 $("#sideName").textContent=userName;$("#avatarLetter").textContent=userName[0];$("#headerAvatar").textContent=userName[0];$("#sideRole").textContent=role==="coach"?"مربی":"شاگرد";
 $("#todayDate").textContent=new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(new Date());buildNav();render();
}
function buildNav(){
 const items=role==="coach"?[
 ["dashboard","▦","داشبورد"],["students","♟","مدیریت شاگردها"],["workouts","🏋️","برنامه‌های تمرینی"],["requests","✉","درخواست عضویت"],["access","🔐","مدیریت دسترسی"]
 ]:[["dashboard","▦","داشبورد من"],["myworkouts","🏋️","تمرین‌های من"],["progress","↗","پیشرفت من"],["join","＋","درخواست عضویت"]];
 $("#sideNav").innerHTML=items.map(([id,ic,label])=>`<button class="nav-btn ${page===id?"active":""}" data-page="${id}"><span class="nav-icon">${ic}</span>${label}</button>`).join("");
 $$("#sideNav button").forEach(b=>b.addEventListener("click",()=>{page=b.dataset.page;buildNav();render()}));
}
function setPage(title,sub){$("#pageTitle").textContent=title;$("#crumb").textContent=title;$("#pageSubtitle").textContent=sub}
function stat(icon,label,value,sub){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><strong>${value}</strong><small>${sub}</small></div>`}
function panel(title,body,action=""){return `<section class="panel"><div class="panel-head"><h3>${title}</h3>${action}</div>${body}</section>`}
function render(){
 if(role==="coach")renderCoach();else renderStudent();
}
function renderCoach(){
 if(page==="dashboard"){
  setPage("داشبورد مربی","نمای کلی وضعیت شاگردها و برنامه‌های باشگاه");
  const active=data.students.filter(s=>s.status==="فعال").length;
  $("#pageContent").innerHTML=`<div class="stats-grid">${stat("♟","شاگردهای فعال",active,"در حال دریافت برنامه")}${stat("🏋️","برنامه‌های ثبت‌شده",data.workouts.length,"برنامه تمرینی")}${stat("✉","درخواست‌های جدید",data.requests.filter(r=>r.status==="در انتظار").length,"نیازمند بررسی")}${stat("⚡","ثبت انجام تمرین",data.completed.length,"گزارش ثبت‌شده")}</div><div class="content-grid"><div>${panel("آخرین برنامه‌ها",workoutRows())}${panel("شاگردهای اخیر",studentRows())}</div><div>${panel("دسترسی سریع",`<div class="activity-row"><div class="round-icon">➕</div><div class="row-main"><b>ساخت برنامه تمرینی</b><small>برای شاگرد برنامه جدید بساز</small></div><button class="text-btn" data-go="workouts">باز کردن ←</button></div><div class="activity-row"><div class="round-icon">👥</div><div class="row-main"><b>مدیریت شاگردها</b><small>وضعیت اعضا را بررسی کن</small></div><button class="text-btn" data-go="students">باز کردن ←</button></div>`)}${panel("یادآوری باشگاه",`<p class="muted">برای هر حرکت، توضیح اجرای صحیح و لینک ویدئوی آموزشی اضافه کن تا شاگرد بتواند برنامه را بهتر دنبال کند. 🎯</p>`)}</div></div>`;
  $$("[data-go]").forEach(b=>b.onclick=()=>{page=b.dataset.go;buildNav();render()});
 }else if(page==="students")renderStudents();
 else if(page==="workouts")renderWorkouts();
 else if(page==="requests")renderRequests();
 else if(page==="access")renderAccess();
}
function workoutRows(){return data.workouts.length?data.workouts.slice(0,5).map(w=>`<div class="activity-row"><div class="round-icon">🏋️</div><div class="row-main"><b>${escapeHTML(w.title)}</b><small>${escapeHTML(w.student||"بدون شاگرد مشخص")} · ${escapeHTML(w.day||"")}</small></div><span class="tag">${w.exercises.length} حرکت</span></div>`).join(""):`<div class="empty">هنوز برنامه‌ای ساخته نشده است.</div>`}
function studentRows(){return data.students.slice(0,5).map(s=>`<div class="student-row"><div class="avatar">${escapeHTML(s.name[0])}</div><div class="row-main"><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.joined||"عضو باشگاه")}</small></div><span class="tag ${s.status==="فعال"?"green":"red"}">${escapeHTML(s.status)}</span></div>`).join("")||`<div class="empty">هنوز شاگردی ثبت نشده است.</div>`}
function renderStudents(){
 setPage("مدیریت شاگردها","اعضا را مشاهده و وضعیت عضویت آن‌ها را مدیریت کن");
 $("#pageContent").innerHTML=panel("افزودن شاگرد",`<form id="studentForm"><div class="form-grid"><div class="form-group"><label>نام و نام خانوادگی</label><input class="field" name="name" required placeholder="نام شاگرد"></div><div class="form-group"><label>وضعیت عضویت</label><select class="select" name="status"><option>فعال</option><option>در انتظار</option></select></div></div><div class="form-actions"><button class="primary-btn">ثبت شاگرد</button></div></form>`)+panel(`فهرست شاگردها (${data.students.length})`,studentRowsWithActions());
 $("#studentForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);data.students.push({id:Date.now(),name:f.get("name").trim(),status:f.get("status"),joined:new Intl.DateTimeFormat("fa-IR").format(new Date())});save();render();toast("شاگرد اضافه شد")};
 $$("[data-remove-student]").forEach(b=>b.onclick=()=>{data.students=data.students.filter(s=>s.id!==Number(b.dataset.removeStudent));save();render();toast("شاگرد حذف شد")});
}
function studentRowsWithActions(){return data.students.map(s=>`<div class="student-row"><div class="avatar">${escapeHTML(s.name[0])}</div><div class="row-main"><b>${escapeHTML(s.name)}</b><small>${escapeHTML(s.joined||"")}</small></div><span class="tag ${s.status==="فعال"?"green":"red"}">${escapeHTML(s.status)}</span><button class="danger-btn" data-remove-student="${s.id}">حذف</button></div>`).join("")||`<div class="empty">فهرست خالی است.</div>`}
function renderWorkouts(){
 setPage("برنامه‌های تمرینی","برنامه بساز و برای هر حرکت ویدئو و توضیح آموزشی قرار بده");
 const studentOptions=data.students.map(s=>`<option>${escapeHTML(s.name)}</option>`).join("");
 $("#pageContent").innerHTML=panel("ساخت برنامه جدید",`<form id="workoutForm"><div class="form-grid"><div class="form-group"><label>عنوان برنامه</label><input class="field" name="title" required placeholder="مثلاً جلسه قدرتی A"></div><div class="form-group"><label>شاگرد</label><select class="select" name="student"><option value="">همه / انتخاب نشده</option>${studentOptions}</select></div><div class="form-group"><label>روز تمرین</label><select class="select" name="day">${["شنبه","یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه"].map(x=>`<option>${x}</option>`).join("")}</select></div><div class="form-group"><label>توضیحات کلی</label><input class="field" name="notes" placeholder="توضیح کوتاه برای شاگرد"></div></div><hr class="soft-line"><div class="panel-head"><h3>حرکت‌های برنامه</h3><small>برای هر حرکت مشخصات جداگانه وارد کن</small></div><div id="exerciseInputs">${exerciseInput(0)}</div><div class="form-actions"><button type="button" id="addExercise" class="secondary-btn">＋ افزودن حرکت</button><button class="primary-btn">ذخیره برنامه</button></div></form>`)+panel("برنامه‌های ثبت‌شده",workoutCards(true));
 let count=1;$("#addExercise").onclick=()=>{$("#exerciseInputs").insertAdjacentHTML("beforeend",exerciseInput(count++))};
 $("#workoutForm").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);const cards=$$(".exercise-input",$("#exerciseInputs"));const exercises=cards.map((c,i)=>({id:Date.now()+i,name:$('[name="exName"]',c).value.trim(),sets:$('[name="sets"]',c).value,reps:$('[name="reps"]',c).value,rest:$('[name="rest"]',c).value,video:$('[name="video"]',c).value.trim(),description:$('[name="description"]',c).value.trim()})).filter(x=>x.name);if(!exercises.length){toast("حداقل یک حرکت اضافه کن");return}data.workouts.unshift({id:Date.now(),title:f.get("title"),student:f.get("student"),day:f.get("day"),notes:f.get("notes"),exercises});save();render();toast("برنامه با موفقیت ذخیره شد")};
 $$("[data-delete-workout]").forEach(b=>b.onclick=()=>{data.workouts=data.workouts.filter(w=>w.id!==Number(b.dataset.deleteWorkout));save();render();toast("برنامه حذف شد")});
}
function exerciseInput(i){return `<div class="exercise-input panel" style="background:#121212;padding:14px"><div class="form-grid"><div class="form-group"><label>نام حرکت ${i+1}</label><input class="field" name="exName" required placeholder="مثلاً اسکوات"></div><div class="form-group"><label>لینک ویدئوی آموزشی (اختیاری)</label><input class="field" name="video" placeholder="https://..."></div><div class="form-group"><label>تعداد ست</label><input class="field" name="sets" type="number" min="1" value="3"></div><div class="form-group"><label>تکرار</label><input class="field" name="reps" placeholder="مثلاً 10 تا 12"></div><div class="form-group"><label>استراحت</label><input class="field" name="rest" placeholder="مثلاً 60 ثانیه"></div><div class="form-group"><label>نکته آموزشی</label><input class="field" name="description" placeholder="نکته اجرای حرکت"></div></div></div>`}
function workoutCards(withDelete=false){return data.workouts.map(w=>`<div class="exercise-card"><div class="panel-head"><div><h4>🏋️ ${escapeHTML(w.title)}</h4><small class="muted">${escapeHTML(w.student||"همه شاگردها")} · ${escapeHTML(w.day||"")}</small></div>${withDelete?`<button class="danger-btn" data-delete-workout="${w.id}">حذف برنامه</button>`:""}</div>${w.notes?`<p>${escapeHTML(w.notes)}</p>`:""}${w.exercises.map(ex=>`<div class="activity-row"><div class="round-icon">💪</div><div class="row-main"><b>${escapeHTML(ex.name)}</b><small>${escapeHTML(ex.sets)} ست · ${escapeHTML(ex.reps)} تکرار · استراحت ${escapeHTML(ex.rest)}</small></div></div>`).join("")}</div>`).join("")||`<div class="empty">برنامه‌ای وجود ندارد.</div>`}
function renderRequests(){
 setPage("درخواست عضویت","درخواست‌های جدید را بررسی و تأیید کن");
 $("#pageContent").innerHTML=panel("درخواست‌های عضویت",data.requests.map(r=>`<div class="student-row"><div class="avatar">✉</div><div class="row-main"><b>${escapeHTML(r.name)}</b><small>${escapeHTML(r.contact||"اطلاعات تماس ثبت نشده")}</small></div><span class="tag ${r.status==="تأیید شد"?"green":"red"}">${escapeHTML(r.status)}</span>${r.status==="در انتظار"?`<button class="primary-btn" style="padding:8px 12px;font-size:10px" data-approve="${r.id}">تأیید</button>`:""}</div>`).join("")||`<div class="empty">درخواستی ثبت نشده است.</div>`);
 $$("[data-approve]").forEach(b=>b.onclick=()=>{let r=data.requests.find(x=>x.id===Number(b.dataset.approve));if(r){r.status="تأیید شد";let code="LU"+Math.random().toString(36).slice(2,7).toUpperCase();r.inviteCode=code;data.students.push({id:Date.now(),name:r.name,status:"فعال",joined:new Intl.DateTimeFormat("fa-IR").format(new Date())});save();render();toast("درخواست تأیید شد؛ کد دعوت: "+code)}});
}
function renderAccess(){
 setPage("مدیریت دسترسی","نمایش نمونه نقش‌های مدیریتی و کد دعوت");
 $("#pageContent").innerHTML=`<div class="content-grid"><div>${panel("مدیر اصلی",`<div class="student-row"><div class="avatar">👑</div><div class="row-main"><b>مالک اصلی باشگاه</b><small>مدیریت کامل تنظیمات و کاربران (در نسخه واقعی)</small></div><span class="tag green">اصلی</span></div>`)}${panel("مدیر دوم",`<div class="muted">در نسخه نمایشی، نقش مدیر دوم فقط به‌صورت توضیحی نمایش داده می‌شود. برای فعال‌سازی امن آن باید حساب کاربری و سطح دسترسی در بک‌اند تعریف شود.</div><div class="form-actions"><button class="secondary-btn" id="managerInfo">مشاهده سطح دسترسی پیشنهادی</button></div>`)}</div><div>${panel("کد دعوت آزمایشی",`<p class="muted">کد نمونه برای تست روند دعوت:</p><div class="request-code">LU-2026-TEST</div><p class="tiny-note">این کد عمومی و نمایشی است و برای ورود واقعی اعتبار امنیتی ندارد.</p>`)}</div></div>`;
 $("#managerInfo").onclick=()=>toast("مدیر دوم: مدیریت شاگرد و برنامه؛ بدون دسترسی به تنظیمات مالک");
}
function renderStudent(){
 if(page==="dashboard"||page==="myworkouts"){
  setPage(page==="dashboard"?"داشبورد شاگرد":"تمرین‌های من","برنامه‌ها و آموزش‌های اختصاصی تو");
  const assigned=data.workouts.filter(w=>!w.student||w.student===userName||data.students.some(s=>s.name===userName&&w.student===s.name));
  $("#pageContent").innerHTML=`<div class="stats-grid">${stat("🏋️","برنامه‌های من",assigned.length,"برنامه در دسترس")}${stat("✅","تمرین‌های تکمیل‌شده",data.completed.length,"ثبت در این مرورگر")}${stat("🎯","هدف امروز","تمرکز","کیفیت اجرای حرکت")}${stat("⚡","شعار امروز","LEVEL UP","قدم‌به‌قدم پیش برو")}</div>${panel("برنامه تمرینی",assigned.length?assigned.map(w=>`<div class="exercise-card"><div class="panel-head"><div><h4>🏋️ ${escapeHTML(w.title)}</h4><small class="muted">${escapeHTML(w.day)} · ${escapeHTML(w.student||"برنامه عمومی")}</small></div></div>${w.notes?`<p>${escapeHTML(w.notes)}</p>`:""}${w.exercises.map(ex=>studentExercise(w,ex)).join("")}</div>`).join(""):`<div class="empty">فعلاً برنامه‌ای برای این حساب پیدا نشد. از مربی بخواه نامت را در برنامه ثبت کند.</div>`)}`;
  $$("[data-done]").forEach(b=>b.onclick=()=>{const id=Number(b.dataset.done);if(!data.completed.includes(id))data.completed.push(id);save();render();toast("انجام حرکت ثبت شد 💪")});
 }else if(page==="progress"){
  setPage("پیشرفت من","گزارش ثبت‌شده روی همین مرورگر");
  $("#pageContent").innerHTML=panel("فعالیت تمرینی",`<div class="stats-grid">${stat("✅","حرکت‌های ثبت‌شده",data.completed.length,"ثبت‌شده توسط این مرورگر")}${stat("📅","برنامه‌ها",data.workouts.length,"برنامه قابل مشاهده")}</div><p class="muted">برای ثبت دقیق روند پیشرفت، نسخه نهایی به حساب کاربری و پایگاه داده نیاز دارد.</p>`);
 }else if(page==="join"){
  setPage("درخواست عضویت","برای درخواست عضویت، اطلاعاتت را برای مربی ثبت کن");
  $("#pageContent").innerHTML=panel("فرم درخواست عضویت",`<form id="requestForm"><div class="form-grid"><div class="form-group"><label>نام و نام خانوادگی</label><input class="field" name="name" required value="${escapeHTML(userName)}"></div><div class="form-group"><label>ایمیل یا راه ارتباطی</label><input class="field" name="contact" required placeholder="ایمیل یا شماره تماس"></div></div><div class="form-actions"><button class="primary-btn">ارسال درخواست</button></div></form>`);
  $("#requestForm").onsubmit=e=>{e.preventDefault();let f=new FormData(e.target);data.requests.push({id:Date.now(),name:f.get("name"),contact:f.get("contact"),status:"در انتظار"});save();toast("درخواست در نسخه آزمایشی ثبت شد")};
 }
}
function studentExercise(w,ex){const done=data.completed.includes(ex.id),video=safeVideo(ex.video);return `<div class="exercise-card"><div class="panel-head"><h4>${escapeHTML(ex.name)}</h4><span class="tag">${escapeHTML(ex.sets)} ست × ${escapeHTML(ex.reps)}</span></div><div class="exercise-meta"><span>⏱ ${escapeHTML(ex.rest)}</span></div>${ex.description?`<p>${escapeHTML(ex.description)}</p>`:""}${video?`<div class="video-box"><iframe src="${video}" title="آموزش ${escapeHTML(ex.name)}" loading="lazy" allowfullscreen></iframe></div>`:ex.video?`<p class="muted">لینک ویدئو ثبت شده، اما قالب آن برای نمایش مستقیم پشتیبانی نمی‌شود.</p>`:`<div class="video-box">🎬 ویدئوی آموزشی هنوز اضافه نشده</div>`}<div class="form-actions"><button class="${done?"secondary-btn":"check-btn"}" data-done="${ex.id}">${done?"✓ انجام‌شده":"ثبت انجام حرکت"}</button></div></div>`}
$$(".role-card").forEach(b=>b.onclick=()=>{$$(".role-card").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");role=b.dataset.role});
$("#enterBtn").onclick=enter;$("#logoutBtn").onclick=()=>{page="dashboard";$("#appView").classList.add("hidden");$("#loginView").classList.remove("hidden")};
$("#displayName").addEventListener("keydown",e=>{if(e.key==="Enter")enter()});
