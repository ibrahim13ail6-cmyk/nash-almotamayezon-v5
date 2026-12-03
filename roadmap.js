/* ===== خريطة الـ١٠ أيام: خطوة بخطوة لحد نهاية المنهج (roadmap.js) =====
   كل المحتوى الموجود على المنصة فقط. التقدّم يتحفظ لكل مستخدم (على الجهاز + Firestore). */
(function(){
"use strict";
const UN={"P":[["الكيمياء",[["sec",1,"سكشن عملي 1: الكلوريد والبروميد",15],["quiz",7,"اختبار عملي: الكلوريد والبروميد",15]]],["الكيمياء",[["sec",2,"سكشن عملي 2: الرصاص والنحاس والحديد",15],["quiz",8,"اختبار عملي: الرصاص والنحاس والحديد",15]]],["الكيمياء",[["sec",3,"سكشن عملي 3: الكربونات والبيكربونات",15],["quiz",9,"اختبار عملي: الكربونات والبيكربونات",15]]],["الكيمياء",[["sec",4,"سكشن عملي 4: المنجنيز والكالسيوم والباريوم واللهب",15],["quiz",10,"اختبار عملي: المنجنيز والكالسيوم والباريوم واللهب",15],["quiz",11,"اختبار عملي شامل",20]]],["نبات",[["sec",1,"سكشن إنبات البذور",15]]],["نبات",[["sec",2,"سكشن الجذور",15]]],["نبات",[["sec",3,"سكشن الساق",15]]],["نبات",[["sec",4,"صور نماذج الامتحان العملي",20],["quiz",26,"اختبار عملي: التعرف على العينات",16]]],["حيوان زراعي",[["sec",1,"السكشن 1: المجهر والخلية والأنسجة",15],["quiz",34,"السكشن 1: اختبار شامل",20]]],["حيوان زراعي",[["sec",2,"السكشن 2: التصنيف والأوليات",15],["quiz",35,"السكشن 2: اختبار التصنيف والأوليات",31]]],["حيوان زراعي",[["sec",3,"السكشن 3: الإسفنجيات والجوفمعويات",15],["quiz",36,"السكشن 3: اختبار",20]]],["حيوان زراعي",[["sec",4,"السكشن 4: الديدان المفلطحة",15],["quiz",37,"السكشن 4: اختبار",42]]],["حيوان زراعي",[["sec",5,"السكشن 5: الأسطوانية والحلقية",15],["quiz",38,"السكشن 5: اختبار",25]]],["حيوان زراعي",[["sec",6,"السكشن 6: مفصليات الأرجل",15],["quiz",39,"السكشن 6: اختبار",43]]],["حيوان زراعي",[["sec",7,"السكشن 7: الأسماك والبرمائيات",15],["quiz",40,"السكشن 7: اختبار",41]]],["حيوان زراعي",[["sec",8,"السكشن 8: الطيور والثدييات",15],["quiz",41,"السكشن 8: اختبار",36]]],["محاصيل",[["quiz",16,"اختبار الحرث والتمشيط",15]]],["محاصيل",[["sec",1,"السكشن 1: الحرث",15],["quiz",20,"السكشن 1: اختبار شامل",25]]],["محاصيل",[["sec",2,"السكشن 2: المحاريث والتزحيف",15],["quiz",23,"السكشن 2: اختبار شامل",25]]],["محاصيل",[["sec",3,"السكشن 3: التسوية والتمشيط",15],["quiz",26,"السكشن 3: اختبار شامل",25]]],["محاصيل",[["sec",4,"السكشن 4: التخطيط والتقسيم",15],["quiz",30,"السكشن 4: اختبار شامل",25]]]],"T":[["الكيمياء",[["lec",1,"المحاضرة 1: مكونات الذرة والجدول الدوري",30],["quiz",1,"امتحان المحاضرة 1",15]]],["الكيمياء",[["lec",2,"المحاضرة 2: التركيب الإلكتروني وقاعدة هوند",30],["quiz",2,"امتحان المحاضرة 2",15]]],["الكيمياء",[["lec",3,"المحاضرة 3: إكمال الجدول الدوري وخصائص الذرة",30],["quiz",3,"امتحان المحاضرة 3",15]]],["الكيمياء",[["lec",4,"المحاضرة 4: الروابط الأيونية والتساهمية",30],["quiz",4,"امتحان المحاضرة 4",15]]],["الكيمياء",[["lec",5,"المحاضرة 5: تراكيب لويس والقطبية",30],["quiz",5,"امتحان المحاضرة 5",15],["quiz",6,"اختبار شامل المحاضرات 1-5",20]]],["الكيمياء",[["lec",6,"الباب الثالث: الكيمياء الكهربائية",30]]],["الكيمياء",[["lec",8,"الفصل 8: المول والأوزان المكافئة",30],["quiz",12,"اختبار المول والأوزان المكافئة",11]]],["الكيمياء",[["lec",9,"الفصل 9: تركيز المحاليل",30],["quiz",13,"اختبار تركيز المحاليل",12]]],["الكيمياء",[["lec",10,"الفصل 10: تحويل التركيزات",30],["quiz",17,"اختبار تحويل التركيزات",9]]],["الكيمياء",[["lec",11,"الفصل 11: المحاليل المائية والاتزان",30],["quiz",18,"اختبار المحاليل المائية والاتزان",10]]],["الكيمياء",[["lec",12,"الفصل 12: الرقم الهيدروجيني وحاصل الإذابة",30],["quiz",19,"اختبار الرقم الهيدروجيني وحاصل الإذابة",9]]],["الكيمياء",[["lec",13,"الفصل 13: التحليل الكمي الحجمي",30],["quiz",20,"اختبار التحليل الكمي الحجمي",10]]],["الكيمياء",[["lec",14,"الفصل 14: معايرات الترسيب",30],["lec",15,"الفصل 15: الأكسدة والاختزال",30]]],["نبات",[["lec",1,"شرح الباب 1: دورة الحياة والإنبات",30],["quiz",1,"اختبار الباب 1",17]]],["نبات",[["lec",2,"شرح الباب 2: الجذر وتحوراته",30],["quiz",3,"اختبار الباب 2",16]]],["نبات",[["lec",3,"شرح الباب 3: الساق والبراعم",30],["quiz",5,"اختبار الباب 3",23]]],["نبات",[["lec",4,"شرح الباب 4: الورقة",30],["quiz",7,"اختبار الباب 4",26]]],["نبات",[["lec",5,"شرح الباب 5: الخلية النباتية",30],["quiz",10,"اختبار الباب 5",23]]],["نبات",[["lec",6,"شرح الباب 6: الأنسجة المرستيمية والبسيطة",30],["quiz",13,"اختبار الباب 6",24]]],["نبات",[["lec",7,"شرح الباب 7: البشرة والثغور والزوائد",30],["quiz",15,"اختبار الباب 7",21]]],["نبات",[["lec",8,"شرح الباب 8: الخشب واللحاء",30],["quiz",17,"اختبار الباب 8",22]]],["نبات",[["lec",9,"شرح الباب 9: الأنسجة الإفرازية والواقية والحزم",30],["quiz",19,"اختبار الباب 9",17]]],["نبات",[["lec",10,"شرح الباب 10: تشريح الجذر",30],["quiz",21,"اختبار الباب 10",20]]],["نبات",[["lec",11,"شرح الباب 11: تشريح الساق",30],["quiz",23,"اختبار الباب 11",21]]],["نبات",[["lec",12,"شرح الباب 12: تشريح الورقة",30],["quiz",25,"اختبار الباب 12",25]]],["نبات",[["quiz",33,"اختبار شامل على النبات",20]]],["حيوان زراعي",[["lec",1,"المحاضرة 1: الخلية والانقسام الخلوي",30],["quiz",7,"اختبار الخلية الحيوانية",20],["quiz",8,"اختبار الانقسام الخلوي",12]]],["حيوان زراعي",[["lec",2,"المحاضرة 2: الأنسجة الطلائية",30],["lec",3,"المحاضرة 3: الأنسجة الضامة",30],["quiz",9,"اختبار الأنسجة الحيوانية",11]]],["حيوان زراعي",[["lec",4,"المحاضرة 4: الإسفنجيات والجوفمعويات",30]]],["حيوان زراعي",[["lec",5,"المحاضرة 5: الأميبا والبراميسيوم",30],["quiz",18,"اختبار الأميبا",11],["quiz",19,"اختبار البراميسيوم",12]]],["حيوان زراعي",[["lec",6,"المحاضرة 6: الديدان المفلطحة والأسطوانية",30],["quiz",22,"اختبار الفاشيولا",11]]],["حيوان زراعي",[["lec",7,"المحاضرة 7: الديدان الحلقية",30],["quiz",24,"اختبار دودة الأرض",12]]],["حيوان زراعي",[["lec",8,"المحاضرة 8: مفصليات الأرجل",30]]],["حيوان زراعي",[["lec",9,"المحاضرة 9: الرخويات",30]]],["حيوان زراعي",[["lec",10,"المحاضرة 10: الحبليات",30]]],["حيوان زراعي",[["lec",11,"المحاضرة 11: الثدييات والقوارض",30],["quiz",42,"اختبار شامل على المذكرة كلها",40]]],["محاصيل",[["lec",1,"المحاضرة 1: مقدمة علم المحاصيل وتاريخ الزراعة",30],["quiz",4,"اختبار المحاضرة 1",18]]],["محاصيل",[["lec",2,"المحاضرة 2: بيئة المحصول: الضوء والحرارة",30],["quiz",7,"اختبار المحاضرة 2",13]]],["محاصيل",[["lec",3,"المحاضرة 3: الرطوبة والأمطار والغازات والرياح",30],["quiz",8,"اختبار المحاضرة 3",11]]],["محاصيل",[["lec",4,"المحاضرة 4: بيئة المحصول الأرضية: التربة",30],["quiz",11,"اختبار المحاضرة 4",10]]],["محاصيل",[["lec",5,"المحاضرتان 5 و6: التربة والماء والنبات",30],["quiz",15,"اختبار المحاضرتين 5 و6",20]]],["محاصيل",[["lec",7,"خدمة الأرض قبل الزراعة",30]]],["محاصيل",[["lec",8,"المحاضرة 8: مواعيد الزراعة وطرقها وعمقها",30]]],["محاصيل",[["lec",9,"المحاضرة 9: التقاوي وكثافة النباتات",30]]],["محاصيل",[["lec",10,"المحاضرة 10: الري والتسميد",30]]],["محاصيل",[["lec",11,"المحاضرة 11: مقاومة الحشائش والآفات والدورة الزراعية",30]]],["محاصيل",[["lec",12,"المحاضرة 12: الحصاد وما بعده",30]]],["اقتصاد",[["lec",1,"المحاضرة 1: السوق والطلب وقانون الطلب",30]]],["اقتصاد",[["lec",2,"المحاضرة 2: محددات الطلب والمرونة السعرية",30]]],["اقتصاد",[["lec",3,"المحاضرة 3: المرونة الدخلية والعبورية",30]]],["اقتصاد",[["lec",4,"المحاضرة 4: العرض وقانونه ومحدداته",30]]],["اقتصاد",[["lec",5,"المحاضرة 5: التوازن السوقي",30]]],["اقتصاد",[["lec",6,"الوحدة الرابعة: الإنتاج",30],["quiz",1,"اختبار عناصر الإنتاج",11],["quiz",2,"اختبار دالة الإنتاج",10]]],["اقتصاد",[["quiz",4,"اختبار قانون تناقص الغلة",9],["quiz",5,"اختبار مراحل الدالة الإنتاجية",11],["quiz",8,"اختبار المعدل الحدي للإحلال",9],["quiz",9,"اختبار التوليفة المثلى",10]]],["رياضة عامة",[["lec",1,"المحاضرة 1: مجموعات الأعداد والأعداد المركبة",30],["quiz",1,"اختبار المحاضرة 1",12]]],["رياضة عامة",[["lec",2,"المحاضرة 2: القيمة المطلقة",30],["quiz",2,"اختبار المحاضرة 2",9]]],["رياضة عامة",[["lec",3,"المحاضرة 3: الأعداد المركبة والفترات",30],["quiz",3,"اختبار المحاضرة 3",10]]],["رياضة عامة",[["lec",4,"المحاضرة 4: المتباينات (درجة أولى ومزدوجة)",30],["quiz",4,"اختبار المحاضرة 4",9]]],["رياضة عامة",[["lec",5,"المحاضرة 5: المتباينات (تكملة)",30],["quiz",5,"اختبار المحاضرة 5",12],["quiz",6,"اختبار شامل المحاضرات 1-5",20]]],["حاسب آلي",[["lec",1,"المحاضرة 1: الحاسب الآلي ومكوناته",30],["quiz",1,"امتحان المحاضرة 1",15]]],["حاسب آلي",[["lec",2,"المحاضرة 2: البرمجيات وأنواع الحاسبات",30],["quiz",2,"امتحان المحاضرة 2",15]]],["حاسب آلي",[["lec",3,"المحاضرة 3: مدخل إلى تكنولوجيا المعلومات",30],["quiz",3,"امتحان المحاضرة 3",15]]],["حاسب آلي",[["lec",4,"المحاضرة 4: الرقمنة والتحول الرقمي",30],["quiz",4,"امتحان المحاضرة 4",15],["quiz",5,"اختبار شامل المحاضرات 1-4",20]]]]};
const SUBS=["الكيمياء","نبات","حيوان زراعي","محاصيل","اقتصاد","رياضة عامة","حاسب آلي"];
const AR=n=>Number(n).toLocaleString("ar-EG"),DAY=864e5;
const PTS={lec:10,sec:10,quiz:15},DAYB=25,ALLB=100;
const PRAC=new Date(2026,11,11),THEO=new Date(2026,11,29);
const KEY=()=>"rm_"+(typeof user!=="undefined"&&user?user:"guest");
const d0=t=>{const x=new Date(t);x.setHours(0,0,0,0);return x.getTime()};
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let S=null,OPEN=null;
function load(){try{const o=JSON.parse(localStorage.getItem(KEY())||"null");if(o&&o.done)return o}catch(e){}return{ans:null,start:null,done:{}}}
function save(){try{localStorage.setItem(KEY(),JSON.stringify(S))}catch(e){}
 try{if(typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID)db.doc("users/"+UID+"/roadmap/main").set({data:JSON.stringify(S),updatedAt:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{})}catch(e){}}
async function pull(){S=load();
 try{if(typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID){const r=await db.doc("users/"+UID+"/roadmap/main").get();
  if(r.exists){const c=JSON.parse(r.data().data||"null");if(c){const done=Object.assign({},c.done||{},S.done||{});
   S={ans:S.ans||c.ans,start:S.start||c.start,done};}}}}catch(e){}
 return S}
const sid=(s,k,n)=>k+"|"+s+"|"+n;
/* تحويل الإجابات إلى خطة أيام */
function build(ans,startMs){
 const tot=[].concat(UN.P,UN.T).reduce((a,u)=>a+u[1].reduce((b,s)=>b+s[3],0),0);
 const N=Math.max(6,Math.min(10,Math.ceil(tot/(ans.h*60))));
 const weak=ans.weak||[];const ord=SUBS.slice().sort((a,b)=>(weak.includes(b)?1:0)-(weak.includes(a)?1:0)||SUBS.indexOf(a)-SUBS.indexOf(b));
 const rank=s=>ord.indexOf(s);
 const P=UN.P.slice().sort((a,b)=>rank(a[0])-rank(b[0])),T=UN.T.slice().sort((a,b)=>rank(a[0])-rank(b[0]));
 const D10=Math.round((d0(new Date(2026,11,10))-d0(startMs))/DAY)+1;
 const pd=Math.max(1,Math.min(N,D10)),sum=u=>u[1].reduce((a,s)=>a+s[3],0);
 const pm=P.reduce((a,u)=>a+sum(u),0),tgt=(tot)/N,days=Array.from({length:N},()=>[]);
 let d=0,cur=0;const pt=pm/pd;
 P.forEach(u=>{const m=sum(u);if(d<pd-1&&cur>0&&cur+m/2>pt){d++;cur=0}days[d].push([u[0],u[1],1]);cur+=m});
 const pr=days.map(x=>x.reduce((a,u)=>a+u[1].reduce((b,s)=>b+s[3],0),0));
 d=0;cur=0;
 T.forEach(u=>{const m=sum(u),cap=Math.max(tgt-pr[d],tgt*.3);if(d<N-1&&cur>0&&cur+m/2>cap){d++;cur=0}days[d].push([u[0],u[1],0]);cur+=m});
 return days.map((x,i)=>{const st=[];x.forEach(u=>u[1].forEach(s=>st.push({s:u[0],k:s[0],n:s[1],t:s[2],m:s[3],p:u[2]})));
  st.sort((a,b)=>rank(a.s)-rank(b.s)||a.p-b.p);return{i:i+1,date:startMs+i*DAY,steps:st}})}
function plan(){return S.ans&&S.start?build(S.ans,S.start):null}
function stat(pl){let all=0,dn=0,pts=0,days=0;
 pl.forEach(d=>{let c=0;d.steps.forEach(s=>{all++;if(S.done[sid(s.s,s.k,s.n)]){dn++;c++;pts+=PTS[s.k]}});if(c===d.steps.length&&c)days++});
 pts+=days*DAYB;if(all&&dn===all)pts+=ALLB;
 return{all,dn,pts,days,pct:all?Math.round(dn/all*100):0,mins:pl.reduce((a,d)=>a+d.steps.reduce((b,s)=>b+s.m,0),0)}}
function nextStep(pl){for(const d of pl)for(const s of d.steps)if(!S.done[sid(s.s,s.k,s.n)])return{d,s};return null}
const fdate=ms=>new Date(ms).toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"});
const left=dt=>Math.ceil((dt.getTime()-d0(Date.now()))/DAY);
const ICON={lec:"📚",sec:"🧑‍🏫",quiz:"📝"};
const LAB={lec:"شرح",sec:"سكشن",quiz:"اختبار"};
/* فتح الخطوة مباشرة */
function go(st){
 try{
  if(st.k==="quiz"){const q=(QUIZZES[st.s]||[])[st.n-1];if(!q){toast("الاختبار ده مش متاح دلوقتي");return}float(st);quiz(st.s,q);return}
  float(st);item(st.s,st.k,"pdf",st.n);
 }catch(e){toast("تعذر فتح الخطوة")}}
function float(st){let f=document.getElementById("rmfl");if(f)f.remove();
 f=document.createElement("div");f.id="rmfl";
 f.style.cssText="position:fixed;left:10px;right:10px;bottom:10px;z-index:9999;display:flex;gap:8px;background:var(--card);border:2px solid var(--pri);border-radius:16px;padding:8px;box-shadow:0 8px 24px rgba(0,0,0,.25)";
 f.innerHTML=`<button id="rmfd" style="flex:2;background:var(--pri);color:#fff;border:0;border-radius:12px;padding:11px;font-weight:bold;font-size:14px">✅ خلصت الخطوة (+${AR(PTS[st.k])} نقطة)</button><button id="rmfm" style="flex:1;background:none;border:1px solid var(--line);color:var(--ink);border-radius:12px;padding:11px;font-size:13px">🧭 الخريطة</button>`;
 document.body.appendChild(f);document.body.style.paddingBottom="84px";
 document.getElementById("rmfd").onclick=()=>{S.done[sid(st.s,st.k,st.n)]=1;save();f.remove();document.body.style.paddingBottom="";celebrate(st);openRoadmap()};
 document.getElementById("rmfm").onclick=()=>{f.remove();document.body.style.paddingBottom="";openRoadmap()}}
function celebrate(st){try{const pl=plan(),s=stat(pl);toast("برافو! +"+PTS[st.k]+" نقطة · إجمالي "+s.pts)}catch(e){}}
/* أسئلة البداية */
function ask(){
 const a=Object.assign({h:6,off:0,weak:[],tm:"any"},S.ans||{});
 const chip=(on,att,txt)=>`<button ${att} style="margin:4px 4px 0 0;padding:9px 14px;border-radius:999px;border:2px solid ${on?"var(--pri)":"var(--line)"};background:${on?"var(--pri)":"var(--card)"};color:${on?"#fff":"var(--ink)"};font-size:14px;font-weight:bold">${txt}</button>`;
 const q=(t,b)=>`<div style="margin:14px 0 0"><div style="font-weight:bold;font-size:15px">${t}</div><div>${b}</div></div>`;
 const od=[0,1,2].map(i=>{const m=d0(Date.now())+i*DAY;return chip(a.off===i,`data-off="${i}"`,(["النهارده","بكرة","بعد بكرة"][i])+"، "+new Date(m).toLocaleDateString("ar-EG",{day:"numeric",month:"long"}))}).join("");
 page(`<h2>🧭 خلّينا نظبط خطتك</h2><div style="color:var(--mut);font-size:13px">٤ أسئلة بالضغط وخلاص، والخطة تتبني على إجاباتك وعلى مواعيد الامتحانات.</div>
 ${q("١) تقدر تذاكر كام ساعة في اليوم؟",[[3,"٣–٤ ساعات"],[6,"٥–٦ ساعات"],[8,"٧–٨ ساعات"],[10,"٩ ساعات أو أكتر"]].map(x=>chip(a.h===x[0]||(a.h===4&&x[0]===3),`data-h="${x[0]===3?4:x[0]}"`,x[1])).join(""))}
 ${q("٢) هتبدأ إمتى؟",od)}
 ${q("٣) أي المواد حاسسها أضعف؟ (اختار لحد ٣، هتبدأ بيها)",SUBS.map(s=>chip(a.weak.includes(s),`data-w="${E(s)}"`,E(s))).join(""))}
 ${q("٤) بتذاكر أحسن إمتى؟",[["am","☀️ الصبح"],["pm","🌙 بالليل"],["any","مفرقش"]].map(x=>chip(a.tm===x[0],`data-tm="${x[0]}"`,x[1])).join(""))}
 <button id="rmgo" style="width:100%;margin-top:18px;padding:15px;border:0;border-radius:14px;background:var(--pri);color:#fff;font-size:18px;font-weight:bold">ابني خطتي ←</button>`,S.ans?openRoadmap:subjects);
 app.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{a.h=+b.dataset.h;S.ans=a;ask()});
 app.querySelectorAll("[data-off]").forEach(b=>b.onclick=()=>{a.off=+b.dataset.off;S.ans=a;ask()});
 app.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{const w=b.dataset.w,i=a.weak.indexOf(w);if(i>=0)a.weak.splice(i,1);else if(a.weak.length<3)a.weak.push(w);S.ans=a;ask()});
 app.querySelectorAll("[data-tm]").forEach(b=>b.onclick=()=>{a.tm=b.dataset.tm;S.ans=a;ask()});
 document.getElementById("rmgo").onclick=()=>{S.ans=a;S.start=d0(Date.now())+a.off*DAY;save();OPEN=null;openRoadmap()}}
function openRoadmap(){
 if(!S){S=load();pull().then(()=>{if(document.getElementById("rmroot"))openRoadmap()})}
 const pl=plan();if(!pl){ask();return}
 const s=stat(pl),nx=nextStep(pl),ts=S.ans.tm==="am"?"☀️ الأفضل تذاكر الصبح":S.ans.tm==="pm"?"🌙 الأفضل تذاكر بالليل":"";
 const pe=left(PRAC),te=left(THEO),lastP=pl.reduce((m,d)=>d.steps.some(x=>x.p)?d.i:m,0);
 const cdy=OPEN!=null?OPEN:(nx?nx.d.i:1);
 const bar=`<div style="background:linear-gradient(135deg,#0f5a41,#1b7f5c);color:#fff;border-radius:16px;padding:14px;box-shadow:0 6px 16px rgba(15,90,65,.25)">
  <div style="display:flex;justify-content:space-between;align-items:center;font-weight:bold"><span>⭐ ${AR(s.pts)} نقطة</span><span>${AR(s.pct)}٪ · ${AR(s.dn)}/${AR(s.all)} خطوة</span></div>
  <div style="margin-top:8px;height:12px;background:rgba(255,255,255,.25);border-radius:99px;overflow:hidden"><div style="height:100%;width:${s.pct}%;background:#fde68a;border-radius:99px"></div></div>
  <div style="margin-top:8px;font-size:13px">${s.pct>=100?"🏆 خلصت المنهج كله، مبروك يا بطل":s.pct>=60?"هانت، الطريق قرب يخلص":s.pct>=25?"ماشي تمام، كمّل":"يلا يا بطل، ابدأ بأول خطوة"}</div></div>`;
 const notes=`<div style="margin-top:10px;font-size:12.5px;color:var(--mut);line-height:1.7">🧪 العملي حوالي ${AR(11)} ديسمبر ${pe>0?"(متبقي "+AR(pe)+" يوم)":""} · 📝 النظري يبدأ ${AR(29)} ديسمبر ${AR(9)}:${AR(30)} ص ${te>0?"(متبقي "+AR(te)+" يوم)":""}<br>الخطة ${AR(pl.length)} أيام، المحتوى العملي كله لحد اليوم ${AR(lastP)}${new Date(pl[lastP-1].date)>=new Date(2026,11,11)?" ⚠️ بعد موعد العملي التقريبي، ابدأ بدري أكتر أو زوّد الساعات":""}.${ts?"<br>"+ts:""}</div>`;
 const nxt=nx?`<div style="margin-top:12px;border:2px solid var(--pri);border-radius:16px;padding:12px;background:var(--card)"><div style="font-size:12px;color:var(--mut)">خطوتك الجاية · اليوم ${AR(nx.d.i)}</div><div style="font-weight:bold;margin:4px 0">${ICON[nx.s.k]} ${E(nx.s.s)}: ${E(nx.s.t)}</div><button id="rmstart" style="width:100%;background:var(--pri);color:#fff;border:0;border-radius:12px;padding:13px;font-size:17px;font-weight:bold">ابدأ ▶</button></div>`:"";
 const dh=pl.map(d=>{const c=d.steps.filter(x=>S.done[sid(x.s,x.k,x.n)]).length,fin=c===d.steps.length,op=d.i===cdy,subs=[...new Set(d.steps.map(x=>x.s))];
  const isNx=nx&&nx.s&&d.steps.includes(nx.s);
  return `<div style="margin-top:10px;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--card)"><button data-d="${d.i}" style="width:100%;text-align:right;background:${fin?"rgba(21,128,61,.12)":"none"};border:0;padding:12px;color:var(--ink)"><div style="display:flex;justify-content:space-between;font-weight:bold"><span>${fin?"✅":"📅"} اليوم ${AR(d.i)}</span><span style="font-size:13px;color:var(--mut)">${AR(c)}/${AR(d.steps.length)}</span></div><div style="font-size:12px;color:var(--mut);margin-top:3px">${E(fdate(d.date))} · ${E(subs.join(" + "))}${d.steps.some(x=>x.p)?" · 🧪 عملي":""}</div></button>${op?`<div style="padding:0 10px 10px">${d.steps.map(x=>{const id=sid(x.s,x.k,x.n),dn=!!S.done[id],cu=nx&&nx.s===x;
   return `<div style="display:flex;align-items:center;gap:8px;margin-top:8px;padding:8px;border-radius:12px;border:${cu?"2px solid var(--pri)":"1px solid var(--line)"};background:${cu?"rgba(27,127,92,.10)":"none"}"><button data-t="${E(id)}" aria-label="تم" style="flex:none;width:30px;height:30px;border-radius:8px;border:2px solid var(--pri);background:${dn?"var(--pri)":"none"};color:#fff;font-size:16px">${dn?"✓":""}</button><div style="flex:1;font-size:13.5px;${dn?"opacity:.55;text-decoration:line-through":""}"><span style="color:var(--mut);font-size:11px">${E(x.s)} · ${LAB[x.k]}${x.p?" عملي":""} · +${AR(PTS[x.k])}</span><br>${ICON[x.k]} ${E(x.t)}</div><button data-g="${E(id)}" style="flex:none;background:${cu?"var(--pri)":"none"};color:${cu?"#fff":"var(--pri)"};border:1px solid var(--pri);border-radius:10px;padding:8px 11px;font-weight:bold;font-size:13px">${cu?"ابدأ":"فتح"}</button></div>`}).join("")}</div>`:""}</div>`}).join("");
 page(`<div id="rmroot"></div><h2>🧭 خريطة الـ${AR(pl.length)} أيام</h2>${bar}${nxt}${notes}${dh}<div style="margin-top:14px;font-size:12px;color:var(--mut);line-height:1.7">الوقت المقدّر حوالي ${AR(Math.round(s.mins/60))} ساعة كلها، وكل خطوة بتفتح مكانها مباشرة. باقي الاختبارات متاحة من صفحة كل مادة.</div><button id="rmre" class="back" style="margin-top:12px;font-size:13px!important;background:none!important;color:var(--pri)!important;box-shadow:none!important;border:1px solid var(--pri)">↻ تعديل الخطة</button>`,subjects);
 const find=id=>{for(const d of pl)for(const x of d.steps)if(sid(x.s,x.k,x.n)===id)return x};
 const stb=document.getElementById("rmstart");if(stb)stb.onclick=()=>go(nx.s);
 app.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{OPEN=+b.dataset.d===cdy&&OPEN!=null?-1:+b.dataset.d;openRoadmap()});
 app.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{const id=b.dataset.t;if(S.done[id])delete S.done[id];else{S.done[id]=1;celebrate(find(id))}save();openRoadmap()});
 app.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>go(find(b.dataset.g)));
 document.getElementById("rmre").onclick=ask}
function btn(){let p="";try{const o=JSON.parse(localStorage.getItem(KEY())||"null");if(o&&o.ans&&o.start){const pl=build(o.ans,o.start),s=stat0(pl,o);p=` · ${AR(s)}٪`}}catch(e){}
 const has=(()=>{try{const o=JSON.parse(localStorage.getItem(KEY())||"null");return !!(o&&o.ans&&o.start)}catch(e){return false}})();
 return `<button id="rmOpen" onclick="typeof openRoadmap==='function'&&openRoadmap()" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;margin-top:12px;padding:16px;border:0;border-radius:16px;background:linear-gradient(135deg,#c2410c,#f59e0b);color:#fff;font-size:19px;font-weight:bold;box-shadow:0 6px 16px rgba(194,65,12,.35)"><span style="font-size:24px">🧭</span>${has?"كمّل خطتك":"ابدأ خطتك"} · خريطة ١٠ أيام${p}</button>`}
function stat0(pl,o){let a=0,d=0;pl.forEach(x=>x.steps.forEach(s=>{a++;if(o.done[sid(s.s,s.k,s.n)])d++}));return a?Math.round(d/a*100):0}
window.openRoadmap=openRoadmap;window.roadmapBtn=btn;window.ROADMAP_LOADED=true;
})();

/* ترتيب الرئيسية بعد الدخول: ترحيب ← ابدأ خطتك ← نهاية الطريق ← المواد ← أدوات سريعة ← الواتساب */
(function(){const st=document.createElement("style");st.textContent=`
.card:has(#rmOpen){display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start}
.card:has(#rmOpen)>*{width:100%;margin:0!important;box-sizing:border-box}
.card:has(#rmOpen)>h2{order:1;font-size:21px}
.card:has(#rmOpen)>.welcome{order:2;font-size:14px}
.card:has(#rmOpen)>#rmOpen{order:3}
.card:has(#rmOpen)>#waCard+div{order:4}
.card:has(#rmOpen)>p:not(.welcome){order:5;font-weight:bold;color:var(--pri2)!important;margin-top:4px!important}
.card:has(#rmOpen)>.grid{order:6;gap:10px}
.card:has(#rmOpen)>.bk2{order:7;width:calc(50% - 5px);padding:12px 8px!important;font-size:13.5px!important;text-align:center;justify-content:center;display:flex;flex-direction:column;align-items:center;gap:4px;min-height:78px;border-radius:14px}
.card:has(#rmOpen)>.bk2 span{font-size:22px}
.card:has(#rmOpen)>#mtOpen{display:none}
.card:has(#rmOpen)>.wacard{order:8}
.card:has(#rmOpen)>#out,.card:has(#rmOpen)>#lo{order:9;width:auto;margin-top:6px!important}
.card:has(#rmOpen)>div:last-child{order:10}
`;(document.head||document.documentElement).appendChild(st)})();
