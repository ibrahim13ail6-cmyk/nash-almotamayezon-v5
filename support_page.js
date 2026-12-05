/* ===== support_page.js: الدعم الفني جوه إطار المنصة (دعم فني فقط) ===== */
(function(){
"use strict";
const SEEN_KEY="agri_sup_seen";
const TEACHER_UID="4BXhCsDBgfXiZL9Oq0PrDURR04x2";
let unsub=null;
const E=s=>typeof esc==="function"?esc(s):String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ok=()=>typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID;
const toMs=t=>t&&t.toMillis?t.toMillis():Date.now();
const fmt=t=>{try{return new Date(toMs(t)).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"})}catch(e){return""}};
const seenAt=()=>{try{return+(localStorage.getItem(SEEN_KEY)||0)}catch(e){return 0}};
const markSeen=()=>{try{localStorage.setItem(SEEN_KEY,String(Date.now()))}catch(e){}};
function stop(){if(unsub){try{unsub()}catch(e){}unsub=null}}
const back=()=>{stop();if(typeof subjects==="function")subjects()};

/* شارة الردود الجديدة على زر الدعم الفني */
function badge(n){
 const b=document.getElementById("supOpen");if(!b)return;
 let s=b.querySelector(".sup-badge");
 if(!s){s=document.createElement("small");s.className="sup-badge";s.style.cssText="background:#d32f2f;color:#fff;border-radius:10px;padding:1px 7px;margin-inline-start:6px;font-size:12px";b.appendChild(s)}
 s.textContent=n?"🔔 "+n:"";s.style.display=n?"":"none";
}
let watching=false;
const iv=setInterval(()=>{
 if(!ok()||watching)return;watching=true;clearInterval(iv);
 try{db.collection("support/"+UID+"/messages").orderBy("createdAt","desc").limit(1).onSnapshot(s=>{
  let fresh=0;s.forEach(d=>{const m=d.data();if(m.from==="admin"&&toMs(m.createdAt)>seenAt())fresh=1});badge(fresh)},()=>{})}catch(e){}
},1500);

/* ===== للمدرس: كل محادثات الدعم + اللي لسه مفتوح ===== */
/* اسم الطالب اللي بيظهر على المنصة؛ وممنوع نعرض uid خام للمدرس */
function shortName(nm,uid){
 const t=String(nm||"").trim();
 if(t && !/^[A-Za-z0-9]{20,}$/.test(t)) return t;
 const u=String(uid||"");
 return "طالب "+(u?u.slice(-4):"");
}
function teacherList(){
 const back=()=>{if(typeof subjects==="function")subjects()};
 if(!ok()){page(`<h2>🎧 الدعم الفني</h2><div class="empty">سجّل الدخول الأول.</div>`,back);return}
 page(`<h2>🎧 محادثات الدعم</h2><p class="msg" style="margin:0 0 8px">المفتوح الأول. اضغط على المحادثة تشوف الرسايل والصور.</p><div id="taL"><div class="empty">جاري التحميل…</div></div>`,back);
 const L=document.getElementById("taL");
 try{
  db.collection("support").orderBy("updatedAt","desc").limit(60).onSnapshot(snap=>{
   if(!document.getElementById("taL"))return;
   if(snap.empty){L.innerHTML=`<div class="empty">مفيش محادثات دعم لسه.</div>`;return}
   L.innerHTML="";
   const rows=[];
   snap.forEach(d=>rows.push({uid:d.id,data:d.data()}));
   rows.sort((a,b)=>{const sa=a.data.status==="resolved"?1:0,sb=b.data.status==="resolved"?1:0;return sa-sb});
   rows.forEach(r=>{
    const st=r.data.status==="resolved"?"متحلّة ✅":"مفتوحة 🔔";
    const t=r.data.updatedAt&&r.data.updatedAt.toMillis?new Date(r.data.updatedAt.toMillis()).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"}):"";
    const b=document.createElement("button");
    b.className="sub";b.style.cssText="display:flex;flex-direction:column;gap:4px;width:100%;box-sizing:border-box;text-align:right;margin:6px 0;padding:11px 12px;border-radius:10px;border:1px solid var(--line,#d5e2d9);background:var(--card,#fff);font:inherit;cursor:pointer";
    const nmEl=document.createElement("b");
    nmEl.style.cssText="display:block;font-size:15.5px;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    nmEl.textContent=shortName(r.data.name, r.uid);
    const metaEl=document.createElement("small");
    metaEl.style.cssText="display:block;opacity:.75;font-size:12.5px;line-height:1.5";
    metaEl.textContent=st+(t?" · "+t:"");
    b.appendChild(nmEl);b.appendChild(metaEl);
    b.onclick=()=>teacherConvo(r.uid, nmEl.textContent);
    L.appendChild(b);
    /* الاسم الحقيقي من آخر رسالة كتبها الطالب (المستند الأب مش فيه اسم) */
    try{
     db.collection("support/"+r.uid+"/messages").orderBy("createdAt","desc").limit(1).get().then(function(q){
      if(!b.parentNode)return;
      var nm="";q.forEach(function(d){var m=d.data();if(m.name)nm=String(m.name)});
      if(nm)nmEl.textContent=shortName(nm, r.uid);
     },function(){});
    }catch(e){}
   });
  },()=>{if(document.getElementById("taL"))L.innerHTML=`<div class="empty">مقدرتش أقرا المحادثات. تأكد إن قواعد القراءة اتنشرت.</div>`});
 }catch(e){L.innerHTML=`<div class="empty">حصل خطأ.</div>`}
}

function teacherConvo(uid,curName){
 const back=()=>teacherList();
 page(`<h2>🎧 محادثة طالب</h2><p class="msg" style="margin:0 0 6px" id="tcH">${E(shortName("",uid))}</p><div id="tcL" style="display:flex;flex-direction:column;gap:8px;margin:8px 0;max-height:56vh;overflow:auto"></div><button class="btn" id="tcR">تم الحل ✅</button><p class="msg" id="tcM" style="margin:8px 0 0"></p>`,back);
 const L=document.getElementById("tcL");
 try{
  db.collection("support/"+uid+"/messages").orderBy("createdAt").onSnapshot(snap=>{
   if(!document.getElementById("tcL"))return;
   L.innerHTML="";
   let nm="";
   snap.forEach(d=>{
    const m=d.data();if(!nm&&m.name)nm=String(m.name);
    const b=document.createElement("div");
    const mine=m.from==="admin";
    b.style.cssText="max-width:88%;padding:9px 11px;border-radius:12px;white-space:pre-wrap;line-height:1.7;font-size:14px;"+(mine?"align-self:flex-end;background:var(--card,#fff);border:2px solid var(--pri,#1b7f5c)":"align-self:flex-start;background:var(--soft,#e6f3ec);border:1px solid var(--line,#d5e2d9)");
    b.innerHTML=E(m.text||"")+(m.img?`<img src="${E(m.img)}" style="display:block;max-width:100%;border-radius:8px;margin-top:6px">`:"")+`<small style="display:block;opacity:.6;margin-top:3px;font-size:11px">${E(mine?"أنت":(m.from==="student"?"الطالب":"الدعم"))} · ${E(fmt(m.createdAt))}</small>`;
    L.appendChild(b);
   });
   document.getElementById("tcH").textContent=shortName(nm||curName,uid);
   L.scrollTop=L.scrollHeight;
  },()=>{if(document.getElementById("tcL"))L.innerHTML=`<div class="empty">مقدرتش أقرا الرسايل.</div>`});
 }catch(e){}
 document.getElementById("tcR").onclick=async()=>{
  const M=document.getElementById("tcM");
  try{
   await db.doc("support/"+uid).set({status:"resolved",updatedAt:firebase.firestore.FieldValue.serverTimestamp()},{merge:true});
   M.textContent="اتقفلت كمتحلّة ✅";
  }catch(e){M.textContent="مقدرتش أعلّمها متحلّة. جرّب تاني."}
 };
}

window.openSupport=function(){
 if(typeof UID!=="undefined"&&UID===TEACHER_UID){teacherList();return}
 stop();
 const css=`<style>.spb{max-width:85%;padding:9px 11px;border-radius:12px;white-space:pre-wrap;line-height:1.7;font-size:14.5px}.spb small{display:block;opacity:.6;margin-top:3px;font-size:11px}.spm{align-self:flex-start;background:var(--soft,#e6f3ec);border:1px solid var(--line,#d5e2d9)}.spa{align-self:flex-end;background:var(--card,#fff);border:2px solid var(--pri,#1b7f5c)}#spL{display:flex;flex-direction:column;gap:8px;margin:10px 0;max-height:46vh;overflow:auto}#spT{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid var(--line,#d5e2d9);font:inherit;background:var(--card,#fff);color:var(--ink,#14231b);resize:vertical}</style>`;
 if(!ok()){page(css+`<h2>🎧 الدعم الفني</h2><div class="empty">سجّل الدخول الأول عشان تقدر تبعت رسالة للدعم الفني.</div>`,back);return}
 page(css+`<h2>🎧 الدعم الفني</h2><p style="color:var(--mut);margin:0 0 6px">اكتب مشكلتك أو اقتراحك وهنرد عليك هنا جوه المنصة.</p><div id="spL"><div class="empty">جاري التحميل…</div></div><textarea id="spT" rows="4" maxlength="1000" placeholder="اكتب رسالتك هنا…"></textarea><button class="btn" id="spS" style="margin-top:8px">إرسال</button><p class="msg" id="spM" style="margin:8px 0 0"></p>`,back);
 const L=document.getElementById("spL"),T=document.getElementById("spT"),S=document.getElementById("spS"),M=document.getElementById("spM");
 markSeen();badge(0);
 try{
  unsub=db.collection("support/"+UID+"/messages").orderBy("createdAt").onSnapshot(snap=>{
   if(!document.getElementById("spL")){stop();return}
   if(snap.empty){L.innerHTML=`<div class="empty">لسه مفيش رسايل. اكتب مشكلتك واضغط إرسال.</div>`;return}
   L.innerHTML="";
   snap.forEach(d=>{const m=d.data(),mine=m.from!=="admin",b=document.createElement("div");b.className="spb "+(mine?"spm":"spa");b.innerHTML=E(m.text||"")+`<small>${mine?"أنت":"الدعم الفني"} · ${fmt(m.createdAt)}</small>`;L.appendChild(b)});
   L.scrollTop=L.scrollHeight;markSeen();badge(0);
  },()=>{if(document.getElementById("spL"))L.innerHTML=`<div class="empty">الدعم الفني لسه بيتجهّز، جرّب بعد شوية.</div>`});
 }catch(e){}
 S.onclick=async()=>{
  const t=T.value.trim();if(!t){T.style.borderColor="var(--bad,#d32f2f)";T.focus();return}
  S.disabled=true;M.innerHTML="";
  const nm=(typeof user!=="undefined"&&user)||"طالب";
  let sent=false;
  try{
   const tok=(typeof auth!=="undefined"&&auth&&auth.currentUser)?await auth.currentUser.getIdToken():"";
   const r=await fetch("/api/support-mail",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:t,name:nm,token:tok})});
   sent=r.ok;
  }catch(e){}
  try{
   await db.collection("support/"+UID+"/messages").add({from:"student",name:nm,text:t.slice(0,2000),page:"support",createdAt:firebase.firestore.FieldValue.serverTimestamp()});
   sent=true;
  }catch(e){}
  if(sent){T.value="";M.textContent="اتبعتت رسالتك ✅ هنرد عليك في أقرب وقت."}
  else{
   M.innerHTML='تعذّر الإرسال من المنصة دلوقتي. تقدر تبعتها بالإيميل: <a id="spMail" href="#" style="color:var(--pri2);font-weight:bold">افتح الإيميل</a>';
   document.getElementById("spMail").onclick=ev=>{ev.preventDefault();location.href="mailto:ibrahim13ail6@gmail.com?subject="+encodeURIComponent("رسالة دعم من المنصة – "+nm)+"&body="+encodeURIComponent("الاسم: "+nm+"\n\n"+t)};
  }
  S.disabled=false;
 };
};
})();
