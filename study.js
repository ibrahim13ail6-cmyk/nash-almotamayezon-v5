/* ===== study.js — حساب وقت المذاكرة تلقائيًا لكل مادة أثناء تصفح المنصة ===== */
(function(){
"use strict";
const STEP=15;            /* ثانية لكل نبضة */
const IDLE=150000;        /* بدون تفاعل ٢:٣٠ دقيقة = وقف الحساب */
const KEY="agri_study";
let CUR=null,LAST=Date.now(),PENDING={};
window.__studyTot=window.__studyTot||0;
const todayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function load(){try{return Object.assign({all:{},days:{}},JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){return{all:{},days:{}}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
const poke=()=>{LAST=Date.now()};
["pointerdown","keydown","scroll","touchstart"].forEach(ev=>{try{addEventListener(ev,poke,{passive:true,capture:true})}catch(e){addEventListener(ev,poke)}});

/* نبضة الحساب: بتحسب بس لو صفحة مادة مفتوحة، الشاشة ظاهرة، والطالب نشيط */
setInterval(()=>{
 if(!CUR)return;
 if(document.visibilityState!=="visible")return;
 if(Date.now()-LAST>IDLE)return;
 const o=load(),dk=todayKey(),day=o.days[dk]=o.days[dk]||{};
 day[CUR]=(day[CUR]||0)+STEP;o.all[CUR]=(o.all[CUR]||0)+STEP;
 /* تخفيف التخزين: نحتفظ بآخر ٤٠ يوم بس */
 const ks=Object.keys(o.days).sort();while(ks.length>40)delete o.days[ks.shift()];
 save(o);PENDING[CUR]=(PENDING[CUR]||0)+STEP;
},STEP*1000);

/* تقدير إجمالي وقت المذاكرة (محلي + سحابي) للوحة الأوائل */
function refreshTot(cloudTot){
 const o=load(),loc=Object.keys(o.all).reduce((a,k)=>a+o.all[k],0);
 const base=(typeof cloudTot==="number"&&cloudTot>loc)?cloudTot:loc;
 if(base>(window.__studyTot||0))window.__studyTot=base;
}
refreshTot();
function seedCloud(){
 try{
  if(typeof db==="undefined"||!db||typeof UID==="undefined"||!UID)return;
  db.doc("users/"+UID+"/study/summary").get().then(sn=>{if(sn&&sn.exists){const d=sn.data();refreshTot(+d.tot||0)}}).catch(()=>{});
 }catch(e){}
}
seedCloud();setTimeout(seedCloud,4000);setTimeout(seedCloud,12000);

/* مزامنة مجمّعة مع حساب الطالب كل دقيقتين أو عند إخفاء الصفحة */
function sync(){
 try{
  if(typeof db==="undefined"||!db||typeof UID==="undefined"||!UID||typeof firebase==="undefined")return;
  const ks=Object.keys(PENDING);if(!ks.length)return;
  const inc=firebase.firestore.FieldValue.increment,data={updatedAt:firebase.firestore.FieldValue.serverTimestamp()};let sum=0;
  ks.forEach(k=>{data["all."+k]=inc(PENDING[k]);sum+=PENDING[k]});
  data.tot=inc(sum);
  const snap=PENDING;
  db.doc("users/"+UID+"/study/summary").set(data,{merge:true}).then(()=>{
   ks.forEach(k=>{if(PENDING[k]===snap[k])delete PENDING[k]});
   window.__studyTot=(window.__studyTot||0)+sum;
   /* تحديث ساعات المذاكرة في لوحة الأوائل (لو القواعد الجديدة منشورة) */
   try{db.doc("leaderboard/"+UID).set({studySecs:Math.round(window.__studyTot)},{merge:true}).catch(()=>{})}catch(e){}
  }).catch(()=>{});
 }catch(e){}
}
setInterval(sync,120000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")sync()});

/* تتبّع المادة المفتوحة */
try{const _s=window.subject;window.subject=function(s){CUR=s;return _s.apply(this,arguments)}}catch(e){}
try{const _l=window.subjects;window.subjects=function(){CUR=null;return _l.apply(this,arguments)}}catch(e){}
try{const _h=window.home;window.home=function(){CUR=null;return _h.apply(this,arguments)}}catch(e){}

/* بيانات للعرض: سحابي لو متاح، وإلا المحلي، مع دمج بدون تكرار */
window.studyReport=async function(){
 const local=load();let cloud=null;
 try{if(typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID){
  const sn=await Promise.race([db.doc("users/"+UID+"/study/summary").get(),new Promise((_,r)=>setTimeout(()=>r(0),4000))]);
  if(sn&&sn.exists)cloud=sn.data()}}catch(e){}
 const per={};Object.keys(local.all).forEach(k=>per[k]=local.all[k]);
 if(cloud&&cloud.all)Object.keys(cloud.all).forEach(k=>per[k]=Math.max(per[k]||0,+cloud.all[k]||0));
 const tot=Object.keys(per).reduce((a,k)=>a+per[k],0);
 return{per,tot,day:(local.days[todayKey()]||{}),cloud:!!cloud};
};
window.studyFmt=function(sec){
 sec=Math.round(sec||0);const h=Math.floor(sec/3600),m=Math.round(sec%3600/60);
 if(h&&m)return h+" س "+m+" د";if(h)return h+" ساعة";if(m)return m+" دقيقة";return "أقل من دقيقة";
};
})();
