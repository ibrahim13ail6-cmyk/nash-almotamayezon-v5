/* ===== support_page.js: الدعم الفني جوه إطار المنصة (دعم فني فقط) ===== */
(function(){
"use strict";
const SEEN_KEY="agri_sup_seen";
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

window.openSupport=function(){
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
