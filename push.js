/* ===== push.js: زر تفعيل الإشعارات بعد تسجيل الدخول ===== */
(function(){
"use strict";
const ENABLED=true; /* السيرفر متظبط ومتجرّب — الطالب يقدر يفعّل الإشعارات */
const PUB="BK4uG1jwWwMEY-DgYAsRUsGuxANZe4KAtBeEhZqMytioSlJKCCHdqcw4XFy1tyTe7fjhWXvoEG4fzX6AWSzhO9k";
const supported=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const ios=()=>/iphone|ipad|ipod/i.test(navigator.userAgent);
const standalone=()=>(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true;
const u8=b=>{const p="=".repeat((4-b.length%4)%4),s=(b+p).replace(/-/g,"+").replace(/_/g,"/"),r=atob(s),o=new Uint8Array(r.length);for(let i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o};
const KEY="push_on_";
const uidOk=()=>typeof UID!=="undefined"&&UID;
const nm=()=>{try{return typeof user!=="undefined"&&user||""}catch(e){return""}};
const on=()=>{try{return localStorage.getItem(KEY+(uidOk()?UID:""))==="1"&&Notification.permission==="granted"}catch(e){return false}};
function msg(t){const e=document.getElementById("pushMsg");if(e)e.textContent=t}
async function enable(){
 if(!supported()){msg(ios()&&!standalone()?"على الآيفون لازم تضيف المنصة للشاشة الرئيسية الأول (مشاركة ثم إضافة إلى الشاشة الرئيسية) وتفتحها من هناك.":"المتصفح ده مش بيدعم الإشعارات.");return}
 if(ios()&&!standalone()){msg("على الآيفون لازم تضيف المنصة للشاشة الرئيسية (مشاركة ثم إضافة إلى الشاشة الرئيسية) وتفتحها من هناك وبعدين تفعّل.");return}
 try{
  msg("جاري التفعيل...");
  const p=await Notification.requestPermission();
  if(p!=="granted"){msg("الإشعارات مش مسموحة. فعّلها من إعدادات المتصفح للموقع ده وارجع جرّب.");return}
  const reg=await navigator.serviceWorker.register("push-sw.js");await navigator.serviceWorker.ready;
  let sub=await reg.pushManager.getSubscription();
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(PUB)});
  let tok="";try{tok=await firebase.auth().currentUser.getIdToken()}catch(e){}
  if(!tok){msg("سجّل الدخول الأول عشان تفعّل الإشعارات.");return}
  const r=await fetch("/api/push-subscribe",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+tok},body:JSON.stringify({sub:sub.toJSON(),name:nm()})});
  if(!r.ok)throw new Error("srv");
  try{localStorage.setItem(KEY+(uidOk()?UID:""),"1")}catch(e){}
  const b=document.getElementById("pushOpen");if(b)b.outerHTML=btn();
 }catch(e){msg("حصلت مشكلة في التفعيل. جرّب تاني بعد شوية.")}
}
function btn(){
 if(on())return `<div id="pushOpen" style="width:100%;padding:11px;border:2px solid var(--pri,#1b7f5c);border-radius:14px;background:var(--card,#fff);color:var(--pri2,#0f5a41);text-align:center;font-weight:bold;margin-bottom:10px">🔔 الإشعارات مفعّلة</div>`;
 return `<div id="pushOpen" style="margin-bottom:10px"><button onclick="typeof enablePush==='function'&&enablePush()" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;border:2px solid var(--pri,#1b7f5c);border-radius:14px;background:var(--card,#fff);color:var(--pri2,#0f5a41);font-size:16px;font-weight:bold;font-family:inherit">🔔 فعّل الإشعارات</button><div id="pushMsg" style="font-size:12.5px;color:var(--mut,#5b6b62);text-align:center;margin-top:5px">إشعارات القاعات: صاحبك ينبّهك لما يفتح قاعة مذاكرة</div></div>`;
}
window.enablePush=enable;
window.pushBtn=()=>(ENABLED&&uidOk())?btn():"";
})();
