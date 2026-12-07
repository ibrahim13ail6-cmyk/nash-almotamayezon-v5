/* ===== hall.js — 🚪 قاعة المذاكرة: طاولة شبه 3D، 6 كراسي، باب بالخبط، سبورة أسئلة (نص/صورة) وشات =====
   محتاجة: Firebase Auth + Firestore من core.js، وقواعد firestore.rules (بلوك hall).
   الواجهة العامة: openHall()  */
(function(){
"use strict";
const HL_MAX=6, HL_STALE=180000, HL_IMG=800000, HL_TITLE=60;
const AL="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const HU=()=>typeof UID!=="undefined"?UID:null;
const HD=()=>typeof db!=="undefined"?db:null;
const HN=()=>typeof user!=="undefined"?user:"";
const HOK=()=>!!(HD()&&HU());
const HE=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const HTS=()=>firebase.firestore.FieldValue.serverTimestamp();
const HSAY=m=>{typeof toast==="function"?toast(m):alert(m)};
const HBACK=()=>typeof subjects==="function"?subjects:null;
const HPERM="قاعة المذاكرة لسه مش مفعّلة على قاعدة البيانات (صلاحيات Firestore).";
/* كود القاعة بقى 7 خانات زي كود تحدّي الأصحاب — صعب حد يخمّنه */
const HCODE=()=>{let o="";try{const a=new Uint8Array(7);crypto.getRandomValues(a);for(const x of a)o+=AL[x%32]}catch(e){for(let i=0;i<7;i++)o+=AL[Math.floor(Math.random()*32)]}return o};
const HSHOW=c=>{const x=String(c||"");return x.length===7?x.slice(0,3)+"-"+x.slice(3):x};
const HTYPE=v=>{const c=String(v||"").toUpperCase().replace(/[^0-9A-Z]/g,"").slice(0,7);return c.length>3?c.slice(0,3)+"-"+c.slice(3):c};
const HCLEAN=v=>String(v||"").toUpperCase().replace(/[^0-9A-Z]/g,"").slice(0,7);
const HMILLIS=v=>{try{return v&&v.toMillis?v.toMillis():0}catch(e){return 0}};
const HAGO=v=>{const t=HMILLIS(v);if(!t)return"";const m=Math.round((Date.now()-t)/60000);return m<1?"الآن":m+" د"};

const HL_CSS=`
.hl-code{direction:ltr;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;letter-spacing:.22em;color:var(--pri);user-select:all;-webkit-user-select:all}
.hl-head b{flex:1 1 100%;min-width:0}
@media(min-width:600px){.hl-head b{flex:1 1 auto;min-width:110px}}
.hl-room{position:relative;border-radius:18px;overflow:hidden;background:linear-gradient(180deg,#eaf4ee 0%,#dfeee6 46%,#cfe3d8 100%);border:1px solid var(--line);padding:10px 8px 8px;margin:10px 0}
.hl-wall{position:relative;height:62px;border-radius:12px;background:linear-gradient(180deg,#f6fbf8,#e3f0e8);border:1px solid rgba(15,90,65,.14);display:flex;align-items:center;justify-content:space-between;padding:0 9px}
.hl-door{width:26px;height:44px;border-radius:4px 4px 2px 2px;background:linear-gradient(180deg,#b9803f,#8b5a2b);border:2px solid #7a4d24;position:relative;box-shadow:inset -3px 0 0 rgba(0,0,0,.12);flex:0 0 auto}
.hl-door:after{content:"";position:absolute;top:21px;left:4px;width:4px;height:4px;border-radius:50%;background:#f5d76e}
.hl-door.r{transform:scaleX(-1)}
.hl-chalk{flex:1;margin:0 8px;height:38px;border-radius:8px;background:#0f5a41;color:#eaf7f0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:.76rem;box-shadow:inset 0 0 0 2px rgba(255,255,255,.16);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.hl-scene{position:relative;height:238px;margin-top:6px;perspective:760px}
.hl-table{position:absolute;left:8%;right:8%;top:50%;height:152px;margin-top:-76px;transform:rotateX(60deg);border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#dcb98a,#b8895a 58%,#9a6d43);box-shadow:0 26px 34px rgba(15,90,65,.26),inset 0 0 0 6px rgba(255,255,255,.16)}
.hl-seat{position:absolute;width:30%;text-align:center}
.hl-seat i{display:flex;align-items:center;justify-content:center;width:40px;height:40px;margin:0 auto 3px;border-radius:50%;background:var(--card);border:2px dashed rgba(15,90,65,.3);color:var(--mut);font-style:normal;font-weight:800;font-size:.9rem}
.hl-seat.on i{background:linear-gradient(160deg,#1b7f5c,#16a34a);color:#fff;border:2px solid #0f5a41;box-shadow:0 4px 10px rgba(15,90,65,.28)}
.hl-seat.me i{outline:3px solid #fcd34d;outline-offset:1px}
.hl-seat b{display:block;font-size:.7rem;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--mut)}
.hl-seat.on b{color:var(--pri);font-weight:800}
.hl-tabs{display:flex;gap:8px;margin:8px 0 0}
.hl-tabs button{flex:1;min-height:42px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}
.hl-tabs button.on{border-color:var(--pri);background:rgba(27,127,92,.1);color:var(--pri)}
.hl-item{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;margin:8px 0}
.hl-item img{display:block;width:100%;max-height:240px;object-fit:contain;border-radius:10px;margin-top:8px;background:#fff}
.hl-nm{font-size:.74rem;font-weight:800;color:var(--pri);display:flex;justify-content:space-between;gap:8px}
.hl-nm span{color:var(--mut);font-weight:700}
.hl-tx{margin-top:6px;font-weight:700;line-height:1.6;white-space:pre-wrap;word-break:break-word}
.hl-knock{background:#fff7ed;border:2px solid #f59e0b;border-radius:14px;padding:10px;margin:8px 0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.hl-knock b{flex:1;min-width:100px;font-size:.9rem}
.hl-knock .fr-b,.hl-prev .fr-b{flex:0 0 auto;white-space:nowrap}
.fr-row .fr-b{white-space:nowrap}
.fr-b.xw{flex:0 0 auto;white-space:nowrap;padding:6px 12px;color:var(--bad);border-color:var(--bad)}
.hl-compose{display:flex;gap:6px;align-items:flex-end;margin-top:8px}
.hl-compose textarea{flex:1;min-height:46px;max-height:110px;padding:10px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-weight:700;resize:none}
.hl-prev{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:8px}
.hl-prev img{width:64px;height:64px;object-fit:cover;border-radius:8px}
.hl-prev .fr-b.pri{flex:1 1 100%;min-height:40px}
.hl-doorwrap{text-align:center;padding:14px 10px}
.hl-doorface{width:96px;height:150px;margin:6px auto 12px;border-radius:10px 10px 4px 4px;background:linear-gradient(180deg,#b9803f,#8b5a2b);border:3px solid #7a4d24;position:relative;box-shadow:0 12px 22px rgba(0,0,0,.18)}
.hl-doorface .hl-knob{position:absolute;top:74px;left:12px;width:11px;height:11px;border-radius:50%;background:#f5d76e;box-shadow:0 0 0 3px rgba(0,0,0,.12)}
.hl-m{color:var(--mut);font-size:.82rem;font-weight:700;margin-top:6px}
.hl-mecode{direction:ltr;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:1.55rem;letter-spacing:.14em;color:var(--pri);user-select:all;-webkit-user-select:all;margin:4px 0 6px}
.hl-fr{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px solid var(--line);border-radius:12px;background:var(--bg);margin:6px 0;font-weight:800;color:var(--ink)}
.hl-empty{color:var(--mut);text-align:center;padding:16px 6px;font-weight:700}
.hl-inkwrap{background:#fff;border:2px solid var(--line);border-radius:14px;margin:8px 0 0;overflow:hidden;touch-action:none}
.hl-fsbar{display:flex;align-items:center;gap:8px;margin:8px 0 0}
.hl-fsbar b{flex:1;font-size:.82rem;font-weight:800;color:var(--ink)}
.hl-fsbar button{flex:0 0 auto;min-height:36px;padding:0 12px}
#hlFsExit{display:none}
.hl-boardbox.fs{position:fixed;inset:0;z-index:9000;background:var(--bg);padding:6px 8px 92px;display:flex;flex-direction:column;overflow:hidden}
.hl-boardbox.fs .hl-fsbar{flex:0 0 auto}
.hl-boardbox.fs #hlFsExit{display:inline-block}
.hl-boardbox.fs #hlFsBtn{display:none}
.hl-boardbox.fs .hl-inkwrap{flex:1 1 auto;min-height:36vh;margin:6px 0 0}
.hl-boardbox.fs .hl-inkwrap canvas{height:100%}
.hl-boardbox.fs .hl-pal{flex:0 0 auto}
.hl-boardbox.fs #hlPanel{flex:0 1 auto;overflow-y:auto;max-height:32vh}
.hl-boardbox.fs.hl-annomode .hl-inkwrap{display:none}
.hl-boardbox.fs.hl-annomode #hlPanel{flex:1 1 auto;max-height:none;overflow-y:auto}
.hl-imgfs{position:fixed;inset:0;z-index:9995;background:#0b1512;display:none;flex-direction:column;gap:8px;padding:8px 8px 12px}
.hl-imgfs.on{display:flex}
.hl-imgfs-bar{flex:0 0 auto;display:flex;align-items:center;gap:8px;color:#fff}
.hl-imgfs-bar b{flex:1;font-size:.88rem;font-weight:800}
.hl-imgfs-bar .fr-b{background:#fff;color:#111;border-color:#fff}
.hl-imgfs-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden}
.hl-imgfs .hl-wrap{position:relative;display:block}
.hl-imgfs img{display:block;border-radius:10px;max-width:none;max-height:none}
.hl-imgfs .hl-anno{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:auto;touch-action:none;border-radius:10px;outline:2px dashed #1b7f5c}
.hl-imgfs-pal{flex:0 0 auto;background:#fff;border-radius:14px;padding:4px 6px}
.hl-inkwrap canvas{display:block;width:100%;height:210px;touch-action:none;cursor:crosshair}
.hl-shot{position:relative;display:block;margin-top:6px;max-width:100%}
.hl-shot img{display:block;width:100%;height:auto;max-height:none;object-fit:fill;border-radius:10px}
.hl-anno{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;touch-action:none;border-radius:10px}
.hl-shot.on .hl-anno{pointer-events:auto;outline:2px dashed #1b7f5c}
.hl-annob{position:absolute;left:6px;top:6px;font:inherit;font-size:.7rem;font-weight:800;padding:4px 8px;border-radius:9px;border:2px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
.hl-shot.on .hl-annob{background:#1b7f5c;color:#fff;border-color:#1b7f5c}
.hl-pal{display:flex;gap:6px;row-gap:6px;align-items:center;flex-wrap:wrap;margin:6px 0 0;overflow-x:visible}
.hl-sw{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:2px solid var(--line);background:#fff;cursor:pointer;font:inherit;font-weight:800;display:inline-flex;align-items:center;justify-content:center;padding:0}
.hl-sw.on{border-color:var(--pri);box-shadow:0 0 0 3px rgba(27,127,92,.18)}
.hl-sw.wide{width:auto;border-radius:12px;padding:0 10px;gap:4px}
.hl-room.hl-flash{box-shadow:0 0 0 3px #f59e0b,0 0 18px rgba(245,158,11,.55);animation:hlPulse .8s ease-in-out 2}
@keyframes hlPulse{0%,100%{box-shadow:0 0 0 3px #f59e0b}50%{box-shadow:0 0 0 6px rgba(245,158,11,.35)}}
`;
(function(){const s=document.createElement("style");s.textContent=HL_CSS;document.head.appendChild(s)})();

let HL={code:"",hall:null,seats:{},knock:{},mine:null,board:[],chat:[],ink:[],inkSub:0,unsubs:[],tick:null,beat:0,tab:"board",img:"",shell:"",sigS:"",sigK:"",sigP:"",subK:0,subB:0,subC:0,closing:0,autoKnock:0,seenK:""};

function $h(id){return document.getElementById(id)}
function hlStop(){
  HL.unsubs.forEach(u=>{try{u()}catch(e){}});HL.unsubs=[];
  if(HL.tick){clearInterval(HL.tick);HL.tick=null}
  if(HL.kRetry){clearTimeout(HL.kRetry);HL.kRetry=0}
  HL.subK=HL.subB=HL.subC=0;
}
function hlReset(){hlStop();HL={code:"",hall:null,seats:{},knock:{},mine:null,board:[],chat:[],ink:[],inkSub:0,unsubs:[],tick:null,beat:0,tab:"board",img:"",shell:"",sigS:"",sigK:"",sigP:"",subK:0,subB:0,subC:0,closing:0}}
const hlSeated=()=>!!(HL.seats&&HL.seats[HU()]);
const hlRef=()=>HD().collection("hall").doc(HL.code);

/* ---------- الصفحة الأولى: اعمل قاعة أو ادخل بكود ---------- */
function openHall(){
  if(!HOK()){page('<h2>🚪 قاعة المذاكرة</h2><div class="empty">سجّل الدخول عشان تدخل قاعة وتذاكر مع أصحابك.</div>',HBACK());return}
  const recent=(function(){try{return JSON.parse(localStorage.getItem("hl_last")||"[]")}catch(e){return[]}})();
  page(`<h2>🚪 قاعة المذاكرة</h2>
  <div class="fr-card"><b style="display:block;margin-bottom:6px">اعمل قاعة جديدة</b>
    <div class="fr-row"><input class="fr-in" id="hlT" maxlength="60" placeholder="اسم القاعة (مثال: مراجعة محاصيل)" autocomplete="off"><button class="fr-b pri" id="hlNew" style="flex:0 0 110px">🚪 افتح قاعة</button></div>
    <div class="hl-m">القاعة فيها طاولة واحدة بتشيل ٦ طلاب، وسبورة كل واحد يقدر يعلّق عليها سؤال بالكلام أو بصورة.</div>
  </div>
  <div class="fr-card"><b style="display:block;margin-bottom:6px">معاك كود قاعة؟</b>
    <div class="fr-row"><input class="fr-in" id="hlIn" maxlength="8" placeholder="XXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="fr-b pri" id="hlJg" style="flex:0 0 96px">خبّط</button></div>
    <div class="hl-m">كود القاعة 7 خانات زي ABC-1234. هتخبّط على الباب، واللي جوه يفتحلك.</div>
    ${recent.length?`<div class="hl-m">آخر قاعاتك: ${recent.slice(0,3).map(c=>`<button class="fr-b" data-hc="${HE(c)}" style="min-height:34px;margin:4px 4px 0 0">${HE(HSHOW(c))}</button>`).join("")}</div>`:""}
  </div>
  <div class="fr-card"><small>كودك الشخصي — ابعته لأصحابك عشان يضيفوك</small>
    <div class="hl-mecode" id="hlMeCode">…</div>
    <div class="fr-row"><button class="fr-b" id="hlMeCp">📋 نسخ الكود</button></div>
  </div>
  <div class="fr-card"><b>👥 أصحابك (<span id="hlFrN">…</span>)</b><div id="hlFrList"><div class="hl-m">جاري التحميل…</div></div></div>
  <div class="fr-card"><b>➕ ضيف صاحب بكود</b>
    <div class="fr-row"><input class="fr-in" id="hlAddIn" maxlength="8" placeholder="XXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="fr-b pri" id="hlAddB" style="flex:0 0 96px">إضافة</button></div>
    <div class="hl-m" id="hlAddM">اكتب كود صاحبك (7 خانات زي ABC-1234) وهيظهر في قايمة أصحابك.</div>
  </div>
  <div class="hl-m" id="hlM"></div>`,HBACK());
  const m=t=>{const el=$h("hlM");if(el){el.textContent=t;el.style.color="var(--bad)"}};
  $h("hlNew").onclick=()=>hlCreate($h("hlT").value);
  $h("hlIn").oninput=e=>{e.target.value=HTYPE(e.target.value)};
  $h("hlJg").onclick=()=>hlJoin($h("hlIn").value);
  document.querySelectorAll("[data-hc]").forEach(b=>b.onclick=()=>hlJoin(b.dataset.hc));
  $h("hlMeCp").onclick=async()=>{const c=($h("hlMeCode").textContent||"").trim();try{await navigator.clipboard.writeText(c);HSAY("تم نسخ كودك")}catch(e){HSAY("كودك: "+c)}};
  $h("hlAddIn").oninput=e=>{e.target.value=HTYPE(e.target.value)};
  $h("hlAddB").onclick=async()=>{
    const m=$h("hlAddM"),inp=$h("hlAddIn"),b=$h("hlAddB");
    const msg=(t,c)=>{if(m){m.textContent=t;m.style.color=c==="ok"?"var(--pri)":"var(--bad)"}};
    const v=inp.value;
    if(HCLEAN(v).length!==7){msg("الكود لازم 7 خانات زي ABC-1234");return}
    msg("جاري البحث…","ok");b.disabled=true;
    try{
      const r=(typeof window.chAdd==="function")?await window.chAdd(v):["bad","مش متاح دلوقتي، جرّب تاني"];
      msg(r[1],r[0]);
      if(r[0]==="ok"&&/تمت/.test(r[1])){inp.value="";await hlWho();HSAY(r[1])}
    }catch(e){msg("حصلت مشكلة، جرّب تاني")}
    b.disabled=false;
  };
  hlWho();
}

/* ---------- كودك الشخصي (نفس كود تحدّي الأصحاب) + قايمة أصحابك ---------- */
async function hlMeCode(){
  try{if(typeof window.chMe==="function"){const c=await window.chMe();if(c)return String(c)}}catch(e){}
  try{const s=await HD().doc("users/"+HU()).get();return String((s.data()||{}).friendCode||"")}catch(e){return""}
}
async function hlWho(){
  const cEl=$h("hlMeCode"),lEl=$h("hlFrList"),nEl=$h("hlFrN");
  if(cEl){const c=await hlMeCode();cEl.textContent=c?HSHOW(c):"مش متاح دلوقتي"}
  if(lEl){
    const l=await hlFriends();
    if(nEl)nEl.textContent=(l===null?"—":l.length);
    lEl.innerHTML=l===null?'<div class="hl-m" style="color:var(--bad)">تعذّر تحميل أصحابك، جرّب تاني.</div>'
      :l.length?l.map(f=>'<div class="hl-fr"><span style="flex:1">'+HE(f.name)+'</span></div>').join("")
      :'<div class="hl-m">مفيش أصحاب عندك لسه. ضيف صاحبك بكوده من تحدّي الأصحاب.</div>';
  }
}

async function hlCreate(title){
  if(!HOK())return HSAY("سجّل الدخول الأول.");
  const t=String(title||"").trim().slice(0,HL_TITLE)||"قاعة مذاكرة";
  for(let k=0;k<6;k++){
    const code=HCODE(),ref=HD().collection("hall").doc(code);
    try{
      await HD().runTransaction(async tx=>{
        const s=await tx.get(ref);if(s.exists)throw"taken";
        tx.set(ref,{host:HU(),hostName:(HN()||"طالب").slice(0,40),title:t,closed:false,createdAt:HTS(),at:HTS()});
      });
      hlRemember(code);
      hlOpen(code);
      hlSit();
      return;
    }catch(e){
      if(e!=="taken"){HSAY(e&&e.code==="permission-denied"?HPERM:"تعذّر إنشاء القاعة، جرّب تاني.");return}
    }
  }
  HSAY("تعذّر إنشاء القاعة، جرّب تاني.");
}

async function hlJoin(code){
  const c=HCLEAN(code);
  if(c.length!==7&&c.length!==4){HSAY("كود القاعة 7 خانات زي ABC-1234");return}
  try{
    const s=await HD().collection("hall").doc(c).get();
    if(!s.exists){HSAY("القاعة مش موجودة، اتأكد من الكود.");return}
    if((s.data()||{}).closed){HSAY("القاعة دي اتقفلت.");return}
    hlRemember(c);
    hlOpen(c);
  }catch(e){HSAY(e&&e.code==="permission-denied"?HPERM:"تعذّر الدخول على القاعة، جرّب تاني.")}
}
function hlRemember(code){
  try{
    const a=(JSON.parse(localStorage.getItem("hl_last")||"[]")||[]).filter(x=>x!==code);
    a.unshift(code);localStorage.setItem("hl_last",JSON.stringify(a.slice(0,5)));
  }catch(e){}
}

/* ---------- فتح القاعة ومتابعتها ---------- */
function hlOpen(code){
  hlReset();
  HL.code=code;
  page('<h2>🚪 قاعة المذاكرة</h2><div id="hlWrap"><div class="empty">جاري الدخول…</div></div>',()=>hlLeave(true));
  const ref=hlRef();
  HL.unsubs.push(ref.onSnapshot(s=>{
    if(!s.exists){HSAY("القاعة اتقفلت.");hlExit();return}
    HL.hall=s.data()||{};hlPaint();
  },e=>{HSAY(e&&e.code==="permission-denied"?HPERM:"مشكلة في الاتصال بالقاعة.")}));
  HL.unsubs.push(ref.collection("seats").onSnapshot(s=>{
    HL.seats={};s.forEach(x=>{HL.seats[x.id]=x.data()||{}});
    hlPrune();hlPaint();
  },()=>{}));
  HL.unsubs.push(ref.collection("knock").doc(HU()).onSnapshot(s=>{
    HL.mine=s.exists?(s.data()||{}):null;hlPaint();
  },()=>{}));
  HL.tick=setInterval(()=>{hlBeat();if(hlSeated())hlKnockGet();else hlMineGet();hlPaint()},15000);
  if(!window.__hlVis){window.__hlVis=1;
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&HL.code){HL.beat=0;hlBeat();if(hlSeated())hlKnockGet();else hlMineGet();hlPaint()}});
    window.addEventListener("online",()=>{if(HL.code){HL.beat=0;hlBeat();hlPaint()}});
  }
  hlPaint();
}
/* اشتراك قابل لإعادة المحاولة: لو اتقفل مرة (زي ما القاعدة ترفضه قبل ما الكرسي يتسجّل عند السيرفر) يرجّع يجرّب */
function hlRetry(){
  if(HL.code&&!HL.kRetry){HL.kRetry=setTimeout(()=>{HL.kRetry=0;if(HL.code)hlPaint()},4000)}
}
function hlKnockSub(ref){
  HL.subK=1;
  const un=ref.collection("knock").onSnapshot(s=>{
    HL.knock={};s.forEach(x=>{HL.knock[x.id]=x.data()||{}});hlPaint();
  },()=>{HL.subK=0;try{un()}catch(e){}hlRetry()});
  HL.unsubs.push(un);
}
/* قراءة احتياطية دورية: لو الاشتراك مات في أي لحظة الخبط بيوصل برضه */
function hlKnockGet(){
  if(!HL.code||!HOK()||!hlSeated())return;
  hlRef().collection("knock").get().then(s=>{
    const k={};s.forEach(x=>{k[x.id]=x.data()||{}});
    if(JSON.stringify(k)!==JSON.stringify(HL.knock||{})){HL.knock=k;hlPaint()}
  }).catch(()=>{});
}
function hlMineGet(){
  if(!HL.code||!HOK())return;
  hlRef().collection("knock").doc(HU()).get().then(s=>{
    const m=s.exists?(s.data()||{}):null;
    if(String((m||{}).state||"")!==String((HL.mine||{}).state||"")){HL.mine=m;hlPaint()}
  }).catch(()=>{});
}
function hlSubs(){
  const ref=hlRef();
  if(hlSeated()){
    if(!HL.subK)hlKnockSub(ref);
    if(!HL.subB){HL.subB=1;const un=ref.collection("board").orderBy("at","desc").limit(40).onSnapshot(s=>{HL.board=[];s.forEach(x=>HL.board.push(Object.assign({id:x.id},x.data()||{})));hlPaint()},()=>{HL.subB=0;try{un()}catch(e){}hlRetry()});HL.unsubs.push(un)}
    if(!HL.subC){HL.subC=1;const un=ref.collection("chat").orderBy("at","desc").limit(60).onSnapshot(s=>{HL.chat=[];s.forEach(x=>HL.chat.push(Object.assign({id:x.id},x.data()||{})));HL.chat.reverse();hlPaint()},()=>{HL.subC=0;try{un()}catch(e){}hlRetry()});HL.unsubs.push(un)}
    if(!HL.inkSub){HL.inkSub=1;const un=ref.collection("ink").orderBy("at","asc").limit(HL_INK_MAX).onSnapshot(s=>{
      const rows=[];s.forEach(x=>rows.push(Object.assign({id:x.id},x.data()||{})));
      const keep=[];rows.forEach(r=>{if(r.c==="clear"){keep.length=0;return}keep.push(r)});
      HL.ink=keep;hlInkDraw();
    },()=>{HL.inkSub=0;try{un()}catch(e){}hlRetry()});HL.unsubs.push(un)}
  }
}
function hlPrune(){
  const now=Date.now(),ref=hlRef();
  Object.keys(HL.seats).forEach(k=>{
    const at=HMILLIS(HL.seats[k].at);
    if(at&&now-at>HL_STALE&&k!==HU()){try{ref.collection("seats").doc(k).delete().catch(()=>{})}catch(e){}}
  });
  Object.keys(HL.knock).forEach(k=>{
    const at=HMILLIS(HL.knock[k].at);
    if(at&&now-at>HL_STALE){try{ref.collection("knock").doc(k).delete().catch(()=>{})}catch(e){}}
  });
}
function hlBeat(){
  const now=Date.now();if(now-HL.beat<45000)return;HL.beat=now;
  if(!HL.code||!HOK())return;
  if(hlSeated()){try{hlRef().collection("seats").doc(HU()).set({name:(HN()||"طالب").slice(0,40),seat:+HL.seats[HU()].seat||0,at:HTS()},{merge:true}).catch(()=>{})}catch(e){}}
  if(HL.hall&&HL.hall.host===HU()){try{hlRef().update({at:HTS()}).catch(()=>{})}catch(e){}}
}

/* ---------- القعود على الطاولة والخبط ---------- */
async function hlSit(){
  if(!HL.code||!HOK()||hlSeated())return;
  const used=Object.keys(HL.seats).map(k=>+HL.seats[k].seat).filter(n=>n>=0&&n<HL_MAX);
  let idx=0;while(used.indexOf(idx)>=0)idx++;
  if(idx>=HL_MAX){HSAY("القاعة كاملة (٦ طلاب).");return}
  try{
    await hlRef().collection("seats").doc(HU()).set({name:(HN()||"طالب").slice(0,40),seat:idx,at:HTS()});
  }catch(e){HSAY(e&&e.code==="permission-denied"?"محدش فتحلك الباب لسه.":"تعذّر القعود على الطاولة، جرّب تاني.")}
}
async function hlKnock(){
  if(!HL.code||!HOK())return;
  try{
    await hlRef().collection("knock").doc(HU()).set({name:(HN()||"طالب").slice(0,40),state:"wait",at:HTS()});
    HSAY("خبطت على الباب، استنى حد يفتحلك.");
  }catch(e){HSAY(e&&e.code==="permission-denied"?HPERM:"تعذّر الخبط على الباب.")}
}
async function hlAnswer(uid,open){
  try{await hlRef().collection("knock").doc(uid).update({state:open?"ok":"no"})}
  catch(e){HSAY("تعذّر الرد على الخبط، جرّب تاني.")}
}
async function hlLeave(back){
  const code=HL.code;
  hlStop();
  if(code&&HOK()&&hlSeated()){try{await hlRef().collection("seats").doc(HU()).delete()}catch(e){}}
  hlReset();
  if(back&&HBACK()){HBACK()();return}
  openHall();
}
function hlExit(){hlStop();hlReset();openHall()}
async function hlCloseHall(){
  if(!HL.code||!HL.hall||HL.hall.host!==HU())return;
  HL.closing=1;
  try{await hlRef().update({closed:true,at:HTS()});HSAY("القاعة اتقفلت.")}catch(e){HL.closing=0;HSAY("تعذّر قفل القاعة، جرّب تاني.")}
}

/* ---------- السبورة والشات ---------- */
async function hlSend(){
  if(!hlSeated()){HSAY("مش قادر أبعت دلوقتي — اقفل القاعة وادخل تاني.");return}
  const box=$h("hlTx"),txt=(box&&box.value||"").trim().slice(0,400),img=HL.img||"";
  if(!txt&&!img){HSAY("اكتب سؤالك أو حط صورة الأول.");return}
  if(HL.tab==="chat"&&!txt){HSAY("الشات بالكلام بس.");return}
  const base={uid:HU(),name:(HN()||"طالب").slice(0,40),text:txt,at:Date.now()};
  const write=()=>HL.tab==="chat"
    ? hlRef().collection("chat").add(Object.assign({},base,{text:txt.slice(0,400)}))
    : hlRef().collection("board").add(Object.assign({},base,{img:img}));
  try{
    try{await write()}
    catch(e){
      /* الكرسي ممكن يكون اتمسح وانا لسه جوه القاعة: أقعد تاني وأجرّب مرة واحدة بدل ما الإرسال يضيع */
      if(!(e&&e.code==="permission-denied"))throw e;
      try{await hlRef().collection("seats").doc(HU()).set({name:(HN()||"طالب").slice(0,40),seat:+((HL.seats[HU()]||{}).seat)||0,at:HTS()},{merge:true})}catch(_){}
      await new Promise(r=>setTimeout(r,700));
      await write();
    }
    if(box)box.value="";
    HL.img="";hlPrev();
  }catch(e){HSAY(e&&e.code==="permission-denied"?"مش مسموح تكتب على السبورة دلوقتي — اقفل الصفحة وافتحها تاني.":"تعذّر الإرسال، جرّب تاني.")}
}
function hlPrev(){
  const el=$h("hlPrev");if(!el)return;
  el.innerHTML=HL.img?`<div class="hl-prev"><img src="${HL.img}" alt="صورة السؤال"><span style="flex:1;font-weight:700;color:var(--mut);font-size:.8rem">الصورة جاهزة — دوس انشر</span><button class="fr-b xw" id="hlDrop">شيل</button><button class="fr-b pri" id="hlPub">⬆️ انشر الصورة على السبورة</button></div>`:"";
  const d=$h("hlDrop");if(d)d.onclick=()=>{HL.img="";hlPrev()};
  const p=$h("hlPub");if(p)p.onclick=()=>hlSend();
}
function hlPick(file){
  if(!file)return;
  if(!/^image\//.test(file.type||"")){HSAY("اختار صورة.");return}
  const r=new FileReader();
  r.onload=()=>{
    const im=new Image();
    im.onload=()=>{
      const mx=900,sc=Math.min(1,mx/Math.max(im.width||1,im.height||1));
      const w=Math.max(1,Math.round((im.width||1)*sc)),h2=Math.max(1,Math.round((im.height||1)*sc));
      const c=document.createElement("canvas");c.width=w;c.height=h2;
      c.getContext("2d").drawImage(im,0,0,w,h2);
      let q=0.72,url=c.toDataURL("image/jpeg",q);
      while(url.length>HL_IMG&&q>0.3){q-=0.12;url=c.toDataURL("image/jpeg",q)}
      if(url.length>HL_IMG){HSAY("الصورة كبيرة، جرّب صورة أصغر.");return}
      HL.img=url;
      if(HL.tab==="chat"){HL.tab="board";HL.sigP=""}
      hlPrev();hlPaint();
    };
    im.onerror=()=>HSAY("مش قادر أقرا الصورة دي.");
    im.src=r.result;
  };
  r.onerror=()=>HSAY("مش قادر أقرا الصورة دي.");
  r.readAsDataURL(file);
}

/* ---------- الرسم ---------- */
function hlSeatsHtml(){
  const seats=HL.seats||{},bySeat={};
  Object.keys(seats).forEach(k=>{const n=+seats[k].seat;if(n>=0&&n<HL_MAX)bySeat[n]={uid:k,d:seats[k]}});
  let h='<div class="hl-table"></div>';
  for(let i=0;i<HL_MAX;i++){
    const s=bySeat[i],me=s&&s.uid===HU();
    const left=[2,35,68][i%3],pos=i<3?`top:0`:`bottom:0`;
    const nm=s?String((s.d||{}).name||"طالب"):"";
    const initial=s?(nm.trim().charAt(0)||"؟"):"+";
    h+=`<div class="hl-seat${s?" on":""}${me?" me":""}" style="left:${left}%;${pos}">`
      +`<i>${s?HE(initial):"+"}</i><b>${s?HE(nm)+(me?" (أنت)":""):"كرسي فاضي"}</b></div>`;
  }
  return h;
}
function hlBeep(){
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    if(!window.__hlAC)window.__hlAC=new C();
    const ac=window.__hlAC;if(ac.state==="suspended")ac.resume();
    [0,0.18].forEach((t,i)=>{
      const o=ac.createOscillator(),g=ac.createGain();
      o.type="sine";o.frequency.value=i?880:660;
      g.gain.setValueAtTime(0.0001,ac.currentTime+t);
      g.gain.exponentialRampToValueAtTime(0.18,ac.currentTime+t+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,ac.currentTime+t+0.16);
      o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+t);o.stop(ac.currentTime+t+0.18);
    });
  }catch(e){}
}
function hlKnockAlert(){
  if(!hlSeated())return;
  const waiting=Object.keys(HL.knock||{}).filter(k=>k!==HU()&&((HL.knock[k]||{}).state==="wait")).sort();
  const sig=waiting.join(",");
  if(sig===HL.seenK)return;
  const fresh=waiting.filter(k=>HL.seenK.indexOf(k)<0);
  HL.seenK=sig;
  if(!fresh.length)return;
  const nm=((HL.knock[fresh[0]]||{}).name)||"طالب";
  HSAY(fresh.length===1?("✊ "+nm+" بيخبط على الباب"):("✊ "+fresh.length+" طلاب بيخبطوا على الباب"));
  hlBeep();
  const room=document.querySelector(".hl-room");
  if(room){room.classList.add("hl-flash");setTimeout(()=>room.classList.remove("hl-flash"),1600)}
}
function hlKnockHtml(){
  if(!hlSeated())return "";
  const ks=Object.keys(HL.knock||{}).filter(k=>k!==HU()&&((HL.knock[k]||{}).state==="wait"));
  if(!ks.length)return "";
  const full=Object.keys(HL.seats||{}).length>=HL_MAX;
  return ks.map(k=>{
    const n=(HL.knock[k]||{}).name||"طالب";
    return `<div class="hl-knock"><b>✊ ${HE(n)} بيخبط على الباب</b>`
      +(full?`<span class="hl-m" style="margin:0">القاعة كاملة</span><button class="fr-b xw" data-hnk="${HE(k)}">مش دلوقتي</button>`
             :`<button class="fr-b pri" data-hok="${HE(k)}">افتح الباب</button><button class="fr-b xw" data-hnk="${HE(k)}">مش دلوقتي</button>`)
      +`</div>`;
  }).join("");
}
function hlPanelHtml(){
  if(!hlSeated())return "";
  if(HL.tab==="chat"){
    const rows=(HL.chat||[]).slice(-40);
    if(!rows.length)return '<div class="hl-empty">مفيش كلام لسه. ابدأ انت.</div>';
    return rows.map(m=>`<div class="hl-item" style="padding:8px 10px"><div class="hl-nm">${HE((m||{}).name||"طالب")}<span>${HAGO(new Date(+((m||{}).at||0)))}</span></div><div class="hl-tx" style="margin-top:3px">${HE((m||{}).text||"")}</div></div>`).join("");
  }
  const rows=HL.board||[];
  if(!rows.length)return '<div class="hl-empty">السبورة فاضية. علّق أول سؤال بالكلام أو بصورة.</div>';
  return rows.map(b=>{
    const t=String((b||{}).text||""),img=String((b||{}).img||"");
    return `<div class="hl-item"><div class="hl-nm">${HE((b||{}).name||"طالب")}<span>${HAGO(new Date(+((b||{}).at||0)))}</span></div>`
      +(t?`<div class="hl-tx">${HE(t)}</div>`:"")
      +(img?`<div class="hl-shot" data-shot="${HE(b.id||"")}"><img src="${img}" alt="صورة سؤال على السبورة" loading="lazy"><canvas class="hl-anno" data-anno="${HE(b.id||"")}"></canvas><button class="hl-annob" data-annob="${HE(b.id||"")}">✍️ اشرح على الصورة</button></div>`:"")+`</div>`;
  }).join("");
}

/* ---------- ✏️ أقلام السبورة: رسم حر بيظهر لكل اللي على الطاولة ---------- */
const HL_INK_ALL=true;               /* كل اللي قاعدين يرسموا — خليها false لو عايز المالك بس */
const HL_INK_MAX=200;                /* أقصى عدد خطوط بنحمّلها */
let INK={col:"#111827",erase:false,pen:null,tool:"p"};
let HLIFS={bid:"",open:0};
function hlInkCanDraw(){
  if(!hlSeated())return false;
  if(HL_INK_ALL)return true;
  return !!(HL.hall&&HL.hall.host===HU());
}
function hlInkQ(v){return Math.max(0,Math.min(1000,Math.round(v*1000)))}
/* شكل المستند: pts = "~<boardId>:<kind>|x,y x,y" — bid فاضي = سبورة القاعة نفسها */
function hlInkParse(st){
  const s=String((st||{}).pts||"");
  if(s.charAt(0)!=="~")return {bid:"",kind:"p",pts:s};
  const bar=s.indexOf("|");if(bar<0)return {bid:"",kind:"p",pts:s};
  const head=s.slice(1,bar),c=head.indexOf(":");
  return {bid:c<0?head:head.slice(0,c),kind:c<0?"p":(head.slice(c+1)||"p"),pts:s.slice(bar+1)};
}
function hlInkPts(str){
  return String(str||"").split(" ").filter(Boolean).map(v=>v.split(",").map(Number)).filter(p=>p.length===2&&isFinite(p[0])&&isFinite(p[1]));
}
function hlInkShape(ctx,kind,pts,c,w,W,H,dpr){
  if(pts.length<2)return;
  const A=[pts[0][0]/1000*W*dpr,pts[0][1]/1000*H*dpr],B=[pts[1][0]/1000*W*dpr,pts[1][1]/1000*H*dpr];
  ctx.save();ctx.strokeStyle=c;ctx.lineWidth=Math.max(2,(w/760)*W*dpr*1.6);ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();
  if(kind==="L"){ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1])}
  else if(kind==="R"){ctx.rect(Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]))}
  else if(kind==="T"){const mx=(A[0]+B[0])/2;ctx.moveTo(mx,Math.min(A[1],B[1]));ctx.lineTo(Math.max(A[0],B[0]),Math.max(A[1],B[1]));ctx.lineTo(Math.min(A[0],B[0]),Math.max(A[1],B[1]));ctx.closePath()}
  else {const cx=(A[0]+B[0])/2,cy=(A[1]+B[1])/2;ctx.ellipse(cx,cy,Math.max(1,Math.abs(B[0]-A[0])/2),Math.max(1,Math.abs(B[1]-A[1])/2),0,0,Math.PI*2)}
  ctx.stroke();ctx.restore();
}
function hlInkPaint(ctx,st,W,H,dpr){
  const pr=hlInkParse(st),pts=hlInkPts(pr.pts);
  if(!pts.length)return;
  if(pr.kind!=="p"){hlInkShape(ctx,pr.kind,pts,st.c||"#111827",Number(st.w)||4,W,H,dpr);return}
  if(pts.length<2)return;
  ctx.save();ctx.strokeStyle=st.c||"#111827";ctx.lineWidth=Math.max(1.5,(Number(st.w)||4)/760*W*dpr*1.6);ctx.lineCap="round";ctx.lineJoin="round";
  ctx.beginPath();
  pts.forEach((p,i)=>{const x=p[0]/1000*W*dpr,y=p[1]/1000*H*dpr;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)});
  ctx.stroke();ctx.restore();
}
function hlInkBlank(cv,white){
  const ctx=cv.getContext("2d");ctx.save();ctx.setTransform(1,0,0,1,0,0);
  if(white){ctx.fillStyle="#ffffff";ctx.fillRect(0,0,cv.width,cv.height)}else{ctx.clearRect(0,0,cv.width,cv.height)}
  ctx.restore();
}
function hlSurfSize(cv){
  const box=cv.parentElement;if(!box)return null;
  const w=Math.round(cv.clientWidth||box.clientWidth||300),h=Math.round(cv.clientHeight||box.clientHeight||200),dpr=Math.min(2,window.devicePixelRatio||1);
  if(!w||!h)return null;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  return {w:w,h:h,dpr:dpr};
}
function hlPenDoc(pen){
  return {c:pen.c,w:pen.w,pts:"~"+(pen.bid||"")+":"+(pen.shape||"p")+"|"+pen.pts.map(p=>p[0]+","+p[1]).join(" ")};
}
function hlSurfEntries(bid){
  return (HL.ink||[]).filter(st=>hlInkParse(st).bid===(bid||""));
}
function hlSurfRedraw(cv,bid){
  const s=hlSurfSize(cv);if(!s)return;
  hlInkBlank(cv,(bid||"")==="");
  const ctx=cv.getContext("2d");
  hlSurfEntries(bid).forEach(st=>hlInkPaint(ctx,st,s.w,s.h,s.dpr));
}
function hlInkDraw(){
  const c=$h("hlInkC");if(c)hlSurfRedraw(c,"");
  hlAnnoDraw();
}
function hlAnnoDraw(){
  [].slice.call(document.querySelectorAll("#hlPanel .hl-anno, #hlImgFs .hl-anno")).forEach(cv=>hlSurfRedraw(cv,cv.getAttribute("data-anno")||HLIFS.bid||""));
}
function hlInkPreview(){
  const pen=INK.pen;if(!pen||!pen.cv)return;
  const s=hlSurfSize(pen.cv);if(!s)return;
  hlInkBlank(pen.cv,(pen.bid||"")==="");
  const ctx=pen.cv.getContext("2d");
  hlSurfEntries(pen.bid).forEach(st=>hlInkPaint(ctx,st,s.w,s.h,s.dpr));
  hlInkPaint(ctx,hlPenDoc(pen),s.w,s.h,s.dpr);
}
function hlBindSurface(cv,bid){
  if(!cv||cv.__b)return;cv.__b=1;
  const pos=e=>{const r=cv.getBoundingClientRect();return [hlInkQ((e.clientX-r.left)/Math.max(1,r.width)),hlInkQ((e.clientY-r.top)/Math.max(1,r.height))]};
  cv.addEventListener("pointerdown",e=>{
    if(!hlInkCanDraw()){HSAY("لازم تكون قاعد على الطاولة عشان ترسم.");return}
    if(e.pointerType==="mouse"&&e.button!==0)return;
    try{cv.setPointerCapture(e.pointerId)}catch(x){}
    INK.pen={c:INK.erase?"#ffffff":INK.col,w:INK.erase?14:4,pts:[pos(e)],bid:(cv.getAttribute("data-anno")||bid||""),shape:INK.erase?"p":(INK.tool||"p"),cv:cv};
    hlInkPreview();e.preventDefault();
  });
  cv.addEventListener("pointermove",e=>{
    const pen=INK.pen;if(!pen||pen.cv!==cv)return;
    const p=pos(e),q=pen.pts[pen.pts.length-1];
    if(pen.shape!=="p"){pen.pts=[pen.pts[0],p]}
    else{ if(Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])<4)return; pen.pts.push(p) }
    hlInkPreview();e.preventDefault();
  });
  const end=()=>{const pen=INK.pen;INK.pen=null;if(!pen||pen.pts.length<2)return;hlInkSend(pen)};
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);
}
function hlInkInit(){
  const c=$h("hlInkC");if(!c)return;
  hlBindSurface(c,"");
  [].slice.call(document.querySelectorAll("#hlPal .hl-sw[data-col]")).forEach(b=>{
    b.onclick=()=>{INK.col=b.getAttribute("data-col");INK.erase=false;INK.tool="p";hlInkPal()};
  });
  [].slice.call(document.querySelectorAll("#hlPal .hl-sw[data-shape]")).forEach(b=>{
    b.onclick=()=>{INK.tool=b.getAttribute("data-shape");INK.erase=false;hlInkPal()};
  });
  const er=$h("hlInkEr");if(er)er.onclick=()=>{INK.erase=!INK.erase;if(INK.erase)INK.tool="p";hlInkPal()};
  const cl=$h("hlInkClr");if(cl)cl.onclick=()=>hlInkClear();
  hlInkPal();setTimeout(hlInkDraw,150);window.addEventListener("resize",()=>{hlInkDraw();hlShotFit()});
  if(!window.__hlFsPop){window.__hlFsPop=1;window.addEventListener("popstate",function(){
    if(HLIFS.open||Date.now()-(HLIFS.justClosed||0)<500)return;
    const box=$h("hlBoardBox");if(box&&box.classList.contains("fs")){box.classList.remove("fs");box.classList.remove("hl-annomode");box.style.paddingBottom="";setTimeout(function(){hlInkDraw();hlShotFit();hlAnnoDraw()},80)}
  })}
}
function hlInkPal(){
  [].slice.call(document.querySelectorAll("#hlPal .hl-sw[data-col]")).forEach(b=>{
    b.className="hl-sw"+((!INK.erase&&INK.tool==="p"&&b.getAttribute("data-col")===INK.col)?" on":"");
  });
  [].slice.call(document.querySelectorAll("#hlPal .hl-sw[data-shape]")).forEach(b=>{
    b.className="hl-sw"+((!INK.erase&&INK.tool===b.getAttribute("data-shape"))?" on":"");
  });
  const er=$h("hlInkEr");if(er)er.className="hl-sw"+(INK.erase?" on":"");
}
/* الصورة تاخد قد المتاح مع الحفاظ على نسبتها، والكانفس فوقها بنفس المقاس بالظبط */
function hlShotFit(){
  const bx=$h("hlBoardBox"),panel=$h("hlPanel");
  const fs=!!(bx&&bx.classList.contains("fs"));
  const big=fs&&!!(bx&&bx.classList.contains("hl-annomode"));
  [].slice.call(document.querySelectorAll("#hlPanel .hl-shot")).forEach(sh=>{
    const img=sh.querySelector("img");if(!img)return;
    const par=sh.parentElement;
    let pw=0;
    if(par){const cs=getComputedStyle(par);pw=Math.floor(par.clientWidth-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0))}
    pw=Math.max(80,pw-2);
    let ah=Infinity;
    if(big&&panel){
      const pr=panel.getBoundingClientRect(),sr=sh.getBoundingClientRect();
      ah=Math.max(120,Math.round(panel.clientHeight-(sr.top-pr.top)-8));
    }
    const nw=img.naturalWidth||0,nh=img.naturalHeight||0;
    if(!nw||!nh)return;
    let w=pw,h=Math.round(pw*nh/nw);
    if(h>ah){h=ah;w=Math.round(ah*nw/nh)}
    w=Math.max(60,w);h=Math.max(40,h);
    if(img.getAttribute("data-w")!==w+"x"+h){
      img.style.width=w+"px";img.style.height=h+"px";
      sh.style.width=w+"px";sh.style.height=h+"px";
      img.setAttribute("data-w",w+"x"+h);
    }
  });
}
function hlAnnoToggle(bid){
  const all=[].slice.call(document.querySelectorAll("#hlPanel .hl-shot"));
  const sh=all.filter(s=>s.getAttribute("data-shot")===bid)[0];
  if(!sh)return;
  const on=!sh.classList.contains("on");
  all.forEach(s=>s.classList.remove("on"));
  if(on)sh.classList.add("on");
  all.forEach(s=>{
    const b=s.querySelector(".hl-annob");if(b)b.textContent=s.classList.contains("on")?"✔ خلّصت الرسم":"✍️ اشرح على الصورة";
  });
  const bx=$h("hlBoardBox");
  if(bx)bx.classList.toggle("hl-annomode",document.querySelectorAll("#hlPanel .hl-shot.on").length>0);
  if(on)HSAY("تقدر ترسم على الصورة دلوقتي — اختار القلم أو أي شكل");
  hlShotFit();
  setTimeout(()=>{hlShotFit();hlAnnoDraw()},90);
  hlAnnoDraw();
}
/* ---------- 🖼️ الصورة على الشاشة كلها للشرح عليها ---------- */
function hlImgFsFit(){
  const st=$h("hlImgFsStage"),im=$h("hlImgFsImg"),wrap=$h("hlImgFsWrap");
  if(!st||!im||!wrap)return;
  const nw=im.naturalWidth||0,nh=im.naturalHeight||0;if(!nw||!nh)return;
  const aw=Math.max(80,st.clientWidth-2),ah=Math.max(80,st.clientHeight-2);
  let w=aw,h=Math.round(aw*nh/nw);
  if(h>ah){h=ah;w=Math.round(ah*nw/nh)}
  w=Math.max(40,w);h=Math.max(40,h);
  im.style.width=w+"px";im.style.height=h+"px";
  wrap.style.width=w+"px";wrap.style.height=h+"px";
  const cv=$h("hlImgFsCv");if(cv)hlSurfRedraw(cv,HLIFS.bid);
}
function hlImgFsOpen(bid){
  const sh=[].slice.call(document.querySelectorAll("#hlPanel .hl-shot")).filter(s=>s.getAttribute("data-shot")===bid)[0];
  if(!sh)return;
  const src=sh.querySelector("img");if(!src)return;
  const bx=$h("hlBoardBox");if(!bx)return;
  HLIFS.bid=bid;
  let ov=$h("hlImgFs");
  if(!ov){
    ov=document.createElement("div");ov.id="hlImgFs";ov.className="hl-imgfs";
    ov.innerHTML='<div class="hl-imgfs-bar"><b>✍️ اشرح على الصورة</b><button class="fr-b" id="hlImgFsX">✕ رجوع</button></div>'
      +'<div class="hl-imgfs-stage" id="hlImgFsStage"><div class="hl-wrap" id="hlImgFsWrap"><img id="hlImgFsImg" alt="صورة السؤال"><canvas class="hl-anno" id="hlImgFsCv"></canvas></div></div>'
      +'<div class="hl-imgfs-pal" id="hlImgFsPal"></div>';
    bx.appendChild(ov);
    const x=$h("hlImgFsX");if(x)x.onclick=()=>hlImgFsClose();
    if(!window.__hlImgFsPop){window.__hlImgFsPop=1;window.addEventListener("popstate",function(){if(HLIFS.open)hlImgFsClose(true)})}
  }
  const vbar=document.querySelector(".vx-bar");
  const bh=vbar?Math.round(vbar.getBoundingClientRect().height):0;
  ov.style.paddingBottom=Math.max(12,bh+14)+"px";
  const im=$h("hlImgFsImg");
  im.onload=()=>hlImgFsFit();
  im.src=src.getAttribute("src")||"";
  const pal=$h("hlPal");
  if(pal){
    if(!pal.__home||!pal.__home.parent||!pal.__home.parent.isConnected)pal.__home={parent:pal.parentNode,next:pal.nextSibling};
    const holder=$h("hlImgFsPal");
    if(holder&&pal.parentNode!==holder)holder.appendChild(pal);
  }
  const cv=$h("hlImgFsCv");if(cv){cv.setAttribute("data-anno",bid);hlBindSurface(cv,bid)}
  ov.classList.add("on");
  HLIFS.open=1;
  try{if(!(history.state&&history.state.hlImgFs))history.pushState({hlImgFs:1},"")}catch(e){}
  setTimeout(hlImgFsFit,60);setTimeout(hlImgFsFit,320);
}
function hlImgFsClose(fromPop){
  const ov=$h("hlImgFs");
  if(!ov||!HLIFS.open)return;
  HLIFS.open=0;
  HLIFS.justClosed=Date.now();
  ov.classList.remove("on");
  const pal=$h("hlPal");
  if(pal&&pal.__home&&pal.__home.parent&&pal.__home.parent.isConnected){
    pal.__home.parent.insertBefore(pal,(pal.__home.next&&pal.__home.next.isConnected)?pal.__home.next:null);
  }
  const im=$h("hlImgFsImg");if(im)im.removeAttribute("src");
  hlAnnoDraw();
  if(!fromPop){try{if(history.state&&history.state.hlImgFs)history.back()}catch(e){}}
}
function hlFsOn(on){
  const box=$h("hlBoardBox");if(!box)return;
  if(on){
    box.classList.add("fs");
    const bar=document.querySelector(".vx-bar");
    const bh=bar?Math.min(180,Math.round(bar.getBoundingClientRect().height)+14):12;
    box.style.paddingBottom=Math.max(12,bh+8)+"px";
    try{if(!(history.state&&history.state.hlFs))history.pushState({hlFs:1},"")}catch(e){}
    if(HL.fsTimer)clearInterval(HL.fsTimer);
    HL.fsTimer=setInterval(function(){
      const bx=$h("hlBoardBox");if(!bx||!bx.classList.contains("fs")){clearInterval(HL.fsTimer);HL.fsTimer=null;return}
      const vbar=document.querySelector(".vx-bar");
      const bh=vbar?Math.round(vbar.getBoundingClientRect().height):0;
      bx.style.paddingBottom=Math.max(12,bh+14)+"px";
    },700);
    setTimeout(()=>{hlInkDraw();hlShotFit();hlAnnoDraw()},80);
    setTimeout(()=>{hlInkDraw();hlShotFit();hlAnnoDraw()},420);
  }else{
    box.classList.remove("fs");
    box.classList.remove("hl-annomode");
    box.style.paddingBottom="";
    if(HL.fsTimer){clearInterval(HL.fsTimer);HL.fsTimer=null}
    setTimeout(()=>{hlInkDraw();hlShotFit();hlAnnoDraw()},80);
    try{if(history.state&&history.state.hlFs)history.back()}catch(e){}
  }
}
function hlAnnoInit(){
  [].slice.call(document.querySelectorAll("#hlPanel .hl-anno")).forEach(cv=>hlBindSurface(cv,cv.getAttribute("data-anno")||""));
  [].slice.call(document.querySelectorAll("#hlPanel .hl-annob")).forEach(b=>{
    if(b.__b)return;b.__b=1;b.onclick=()=>hlAnnoToggle(b.getAttribute("data-annob")||"");
  });
  /* نقرة على الصورة نفسها تفتحها على الشاشة كلها للشرح عليها */
  [].slice.call(document.querySelectorAll("#hlPanel .hl-shot")).forEach(sh=>{
    if(sh.__b)return;sh.__b=1;
    sh.onclick=function(e){
      const t=e.target;
      if(t&&(t.tagName==="CANVAS"||(t.classList&&t.classList.contains("hl-annob"))))return;
      if(sh.classList.contains("on"))return;
      hlImgFsOpen(sh.getAttribute("data-shot")||"");
    };
  });
  hlAnnoDraw();
  hlShotFit();
  const bx=$h("hlBoardBox");
  if(bx&&!document.querySelectorAll("#hlPanel .hl-shot.on").length)bx.classList.remove("hl-annomode");
  [].slice.call(document.querySelectorAll("#hlPanel .hl-shot img")).forEach(im=>{
    if(im.__f)return;im.__f=1;
    im.addEventListener("load",()=>{hlShotFit();hlAnnoDraw()});
  });
}
async function hlInkSend(pen){
  const ref=hlRef();if(!ref)return;
  const pts=String(hlPenDoc(pen).pts||"").slice(0,2000);
  try{await ref.collection("ink").add({uid:HU(),pts:pts,c:pen.c,w:pen.w,at:Date.now()})}
  catch(e){HSAY(e&&e.code==="permission-denied"?"مش مسموح ترسم دلوقتي.":"الرسمة مش راحت، جرّب تاني.")}
}
async function hlInkClear(){
  if(!hlInkCanDraw())return;
  const ref=hlRef();if(!ref)return;
  try{await ref.collection("ink").add({uid:HU(),pts:"",c:"clear",w:0,at:Date.now()})}
  catch(e){HSAY("مش قادر أمسح السبورة.")}
}

/* ---------- 🛎️ تنبيه صاحبك إن القاعة فتحت ---------- */
async function hlFriends(){
  if(!HOK())return null;
  try{
    const s=await HD().collection("users/"+HU()+"/friends").get();
    const a=[];s.forEach(d=>{const v=d.data()||{};a.push({uid:d.id,name:String(v.name||"صديق").trim()||"صديق"})});
    a.sort((x,y)=>x.name.localeCompare(y.name,"ar"));
    return a;
  }catch(e){return null}
}
async function hlNudge(){
  if(!HL.code)return;
  const list=await hlFriends();
  const wrap=document.createElement("div");
  wrap.style.cssText="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9997;display:flex;align-items:center;justify-content:center;padding:16px";
  const box=document.createElement("div");
  box.style.cssText="background:#fff;border-radius:16px;max-width:430px;width:100%;max-height:72vh;overflow:auto;padding:14px;color:#111;text-align:right";
  box.innerHTML='<b style="display:block;margin-bottom:4px">🛎️ نبّه صاحبك إن القاعة فتحت</b>'
    +'<div style="font-size:.8rem;color:#64748b;margin-bottom:8px">بيبعتله إشعار على تليفونه لو مفعّل الإشعارات. الكود: '+HE(HSHOW(HL.code))+'</div>'
    +(list===null?'<div style="color:#b91c1c;padding:8px 0">تعذّر تحميل أصحابك. اقفل وجرّب تاني.</div>'
      :list.length?list.map(f=>'<button data-u="'+HE(f.uid)+'" data-n="'+HE(f.name)+'" style="display:flex;align-items:center;gap:8px;width:100%;margin:6px 0;padding:10px;border-radius:12px;border:1px solid #cbd5e1;background:#f8fafc;font:inherit;color:#111"><span style="flex:1;text-align:right;font-weight:700">'+HE(f.name)+'</span><span style="color:#0f5a41">🛎️</span></button>').join("")
      :'<div style="color:#64748b;padding:8px 0">مفيش أصحاب عندك لسه. ضيف صاحبك من صفحة تحدّي الأصحاب الأول.</div>')
    +'<button id="hlNClose" style="margin-top:8px;width:100%;padding:10px;border-radius:12px;border:0;background:#0f5a41;color:#fff;font:inherit">إغلاق</button>';
  wrap.appendChild(box);document.body.appendChild(wrap);
  box.querySelector("#hlNClose").onclick=()=>wrap.remove();
  box.querySelectorAll("[data-u]").forEach(b=>{
    b.onclick=async()=>{
      b.disabled=true;b.textContent="جاري الإرسال…";
      try{
        const t=await firebase.auth().currentUser.getIdToken();
        const r=await fetch("/api/push-notify",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},
          body:JSON.stringify({to:b.dataset.u,code:HL.code,from:(HN()||"طالب")})});
        const j=await r.json().catch(()=>({}));
        if(r.ok&&j.sent>0){b.textContent="تم ✓ "+b.dataset.n;HSAY("وصل إشعار لـ"+b.dataset.n)}
        else if(r.ok&&j.reason==="no-subs"){b.textContent="مفعّلش الإشعارات";HSAY("الطالب ده لسه مفعّلش الإشعارات على جهازه")}
        else if(r.status===403&&j.error==="not-in-hall"){b.textContent="اقعد على كرسي الأول";HSAY("لازم تكون قاعد على كرسي في القاعة عشان تنبّه صحابك")}
        else if(r.status===403&&j.error==="not-friend"){b.textContent="ده مش من أصحابك";HSAY("الطالب ده مش من أصحابك")}
        else if(r.status===429){b.textContent="بلاش كتير";HSAY("بعته كتير، استنى شوية وجرّب")}
        else {b.textContent="مش تم";HSAY("مش قادر أبعت الإشعار دلوقتي")}
      }catch(e){b.textContent="مش تم";HSAY("مش قادر أبعت الإشعار دلوقتي")}
    };
  });
}

function hlShell(){
  if(!HL.hall)return;
  const host=HL.hall.host===HU();
  if(HL.hall.closed){
    HL.shell="closed";
    page(`<h2>🚪 قاعة المذاكرة</h2><div class="fr-card" style="text-align:center"><b>القاعة دي اتقفلت.</b><div class="hl-m">تقدر تفتح قاعة جديدة أو تدخل بكود قاعة تانية.</div></div>
    <button class="fr-b pri big" id="hlBack" style="margin-top:8px">رجوع</button>`,HBACK());
    $h("hlBack").onclick=()=>hlExit();
    return;
  }
  if(!hlSeated()){
    HL.shell="door";
    const st=(HL.mine||{}).state||"";
    page(`<h2>🚪 قاعة المذاكرة</h2>
    <div class="fr-card hl-doorwrap">
      <div class="hl-doorface"><span class="hl-knob"></span></div>
      <b style="display:block">${HE(HL.hall.title||"قاعة مذاكرة")}</b>
      <div class="hl-m">${HE(HL.hall.hostName||"طالب")} فاتح القاعة · <span id="hlDoorCnt">جوه ${Object.keys(HL.seats||{}).length} من ${HL_MAX}</span></div>
      <div id="hlDoorMsg" class="hl-m">${st==="wait"?"خبطت، مستني حد يفتحلك…":st==="no"?"محدش فتح الباب دلوقتي. جرّب تاني.":"انت واقف عند الباب."}</div>
      <button class="fr-b pri big" id="hlK" style="margin-top:10px">${st==="wait"?"✊ خبطت، استنى…":"✊ خبّط على الباب"}</button>
      <button class="fr-b" id="hlOut" style="margin-top:8px">رجوع</button>
    </div>`,HBACK());
    const k=$h("hlK");if(k)k.onclick=()=>{if(((HL.mine||{}).state)==="wait")return;hlKnock()};
    if(!st&&!HL.autoKnock){HL.autoKnock=1;hlKnock()}
    $h("hlOut").onclick=()=>hlExit();
    return;
  }
  HL.shell="in";
  page(`<h2>🚪 قاعة المذاكرة</h2>
  <div class="fr-card hl-head" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
    <b style="margin:0">${HE(HL.hall.title||"قاعة مذاكرة")}</b>
    <span class="hl-code">${HE(HSHOW(HL.code))}</span>
    <button class="fr-b" id="hlCp" style="flex:0 0 auto;min-height:36px;padding:0 10px">📋</button>
    <button class="fr-b" id="hlWp" style="flex:0 0 auto;min-height:36px;padding:0 10px">💬</button>
    <button class="fr-b" id="hlNudge" style="flex:0 0 auto;min-height:36px;padding:0 10px" aria-label="نبّه طالب">🛎️</button>
  </div>
  <div class="hl-room">
    <div class="hl-wall"><div class="hl-door"></div><div class="hl-chalk" id="hlCnt">…</div><div class="hl-door r"></div></div>
    <div class="hl-scene" id="hlSeatsWrap"></div>
  </div>
  <div id="hlKnockList"></div>
  <div class="hl-tabs"><button id="hlTb">📋 السبورة</button><button id="hlTc">💬 الشات</button></div>
  <div class="hl-boardbox" id="hlBoardBox">
  <div class="hl-fsbar"><b>📋 السبورة</b><button class="fr-b" id="hlFsExit" aria-label="رجوع">✕ رجوع</button><button class="fr-b" id="hlFsBtn" aria-label="تكبير السبورة">⛶ تكبير</button></div>
  <div class="hl-inkwrap" id="hlInkWrap"><canvas id="hlInkC"></canvas></div>
  <div class="hl-pal" id="hlPal">
    <button class="hl-sw on" data-col="#111827" style="background:#111827" aria-label="أسود"></button>
    <button class="hl-sw" data-col="#dc2626" style="background:#dc2626" aria-label="أحمر"></button>
    <button class="hl-sw" data-col="#1b7f5c" style="background:#1b7f5c" aria-label="أخضر"></button>
    <button class="hl-sw" data-col="#2563eb" style="background:#2563eb" aria-label="أزرق"></button>
    <button class="hl-sw" data-shape="L" aria-label="خط">／</button>
    <button class="hl-sw" data-shape="R" aria-label="مستطيل">▭</button>
    <button class="hl-sw" data-shape="T" aria-label="مثلث">△</button>
    <button class="hl-sw" data-shape="C" aria-label="دايرة">◯</button>
    <button class="hl-sw" id="hlInkEr" aria-label="مسّاحة">🧽</button>
    <button class="hl-sw wide" id="hlInkClr" aria-label="مسح الكل">🗑 مسح</button>
  </div>
  <div id="hlPanel"></div>
  </div>
  <div class="hl-compose">
    <textarea id="hlTx" maxlength="400" placeholder="اكتب سؤالك لأهل الطاولة…"></textarea>
    <input type="file" id="hlFile" accept="image/*" style="display:none">
    <button class="fr-b" id="hlPic" style="flex:0 0 48px" aria-label="صورة">📷</button>
    <button class="fr-b pri" id="hlSend" style="flex:0 0 82px">إرسال</button>
  </div>
  <div id="hlPrev"></div>
  <div class="fr-row" style="margin-top:10px"><button class="fr-b" id="hlOut">🚪 خروج من القاعة</button>${host?'<button class="fr-b xw" id="hlClose">🔒 قفل القاعة</button>':''}</div>`,()=>hlLeave(true));
  $h("hlCp").onclick=async()=>{try{await navigator.clipboard.writeText(HSHOW(HL.code));HSAY("تم نسخ كود القاعة")}catch(e){HSAY("كود القاعة: "+HSHOW(HL.code))}};
  if($h("hlNudge"))$h("hlNudge").onclick=()=>hlNudge();
  $h("hlWp").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent("تعالى نذاكر مع بعض في قاعة «"+(HL.hall.title||"قاعة مذاكرة")+"» على منصة نحن المتميزين 🌱\nكود القاعة: "+HSHOW(HL.code)),"_blank");
  if($h("hlFsBtn"))$h("hlFsBtn").onclick=()=>hlFsOn(true);
  if($h("hlFsExit"))$h("hlFsExit").onclick=()=>hlFsOn(false);
  $h("hlTb").onclick=()=>{HL.tab="board";HL.sigP="";hlPaint()};
  $h("hlTc").onclick=()=>{HL.tab="chat";HL.sigP="";hlPaint()};
  hlInkInit();
  $h("hlSend").onclick=()=>hlSend();
  $h("hlPic").onclick=()=>{const f=$h("hlFile");if(f)f.click()};
  $h("hlFile").onchange=e=>{const f=e.target.files&&e.target.files[0];hlPick(f);e.target.value=""};
  $h("hlTx").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();hlSend()}});
  $h("hlOut").onclick=()=>hlLeave(true);
  if($h("hlClose")){let arm=0;$h("hlClose").onclick=()=>{
    if(!arm){arm=1;$h("hlClose").textContent="متأكد؟ اضغط تاني";setTimeout(()=>{arm=0;const b=$h("hlClose");if(b)b.textContent="🔒 قفل القاعة"},4000);return}
    hlCloseHall()}};
  HL.sigS=HL.sigK=HL.sigP="";
}

function hlPaint(){
  if(!HL.code)return;
  hlSubs();
  if(!HL.hall){return}
  const want=HL.hall.closed?"closed":(hlSeated()?"in":"door");
  if(want!==HL.shell){hlShell();HL.sigS=HL.sigK=HL.sigP="";}
  if(want==="in"){
    const s=hlSeatsHtml();if(s!==HL.sigS){const el=$h("hlSeatsWrap");if(el)el.innerHTML=s;HL.sigS=s}
    const k=hlKnockHtml();if(k!==HL.sigK){const el=$h("hlKnockList");if(el)el.innerHTML=k;HL.sigK=k;
      el&&el.querySelectorAll("[data-hok]").forEach(b=>b.onclick=()=>hlAnswer(b.dataset.hok,true));
      el&&el.querySelectorAll("[data-hnk]").forEach(b=>b.onclick=()=>hlAnswer(b.dataset.hnk,false));}
    const iw=$h("hlInkWrap"),ip=$h("hlPal"),showInk=HL.tab==="board";
    if(iw)iw.style.display=showInk?"":"none";
    if(ip)ip.style.display=showInk?"":"none";
    const p=hlPanelHtml();if(p!==HL.sigP){const el=$h("hlPanel");if(el)el.innerHTML=p;HL.sigP=p;try{hlAnnoInit()}catch(e){}}
    hlKnockAlert();
    const waiting=Object.keys(HL.knock||{}).filter(k=>k!==HU()&&((HL.knock[k]||{}).state==="wait")).length;
    const cnt=$h("hlCnt");
    if(cnt)cnt.textContent="على الطاولة "+Object.keys(HL.seats||{}).length+" من "+HL_MAX+(waiting?" · "+waiting+" بيخبط":"");
    const tb=$h("hlTb"),tc=$h("hlTc");
    if(tb)tb.className=HL.tab==="board"?"on":"";
    if(tc)tc.className=HL.tab==="chat"?"on":"";
    const tx=$h("hlTx");if(tx)tx.placeholder=HL.tab==="chat"?"اكتب رسالة لأهل الطاولة…":"اكتب سؤالك لأهل الطاولة…";
    if(HL.tab==="chat"&&HL.img){HL.img="";hlPrev()}
    hlPrev();
  }else if(want==="door"){
    if(HL.hall.host===HU()&&(!HL.hostSit||Date.now()-HL.hostSit>8000)){HL.hostSit=Date.now();hlSit()}
    const st=(HL.mine||{}).state||"";
    const dm=$h("hlDoorMsg"),k=$h("hlK"),dc=$h("hlDoorCnt");
    if(dc)dc.textContent="جوه "+Object.keys(HL.seats||{}).length+" من "+HL_MAX;
    if(dm)dm.textContent=st==="wait"?"خبطت، مستني حد يفتحلك…":st==="no"?"محدش فتح الباب دلوقتي. جرّب تاني.":"انت واقف عند الباب.";
    if(k){k.textContent=st==="wait"?"✊ خبطت، استنى…":"✊ خبّط على الباب";k.onclick=()=>{if(st==="wait")return;hlKnock()}}
    if(st==="ok")hlSit();
  }
}

window.HLV=function(){return {code:HL.code,seated:hlSeated(),me:HU(),hall:!!HL.hall,
 seats:Object.keys(HL.seats||{}).map(function(k){return {uid:k,name:(HL.seats[k]||{}).name||"طالب",seat:+((HL.seats[k]||{}).seat||0)}})}};
window.openHall=openHall;
})();
