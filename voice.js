/* ===== voice.js: صوت مباشر جوه قاعة المذاكرة وغرف الأسئلة — بث بس، مفيش تسجيل ولا تخزين ===== */
(function(){
if(window.__voice)return;window.__voice=1;

var UID_=function(){return typeof UID!=="undefined"?UID:null};
var DB=function(){return typeof db!=="undefined"?db:null};
var STUN=["stun:stun.l.google.com:19302","stun:stun.cloudflare.com:3478"];
var CFG={on:false,turn:[],turnApi:false,turnKey:"",turnHost:""};   /* المفتاح بيتقرا من config/voice — يتقفل من غير نشر */
var LS="agri_voice_cfg";
try{var c0=JSON.parse(localStorage.getItem(LS)||"null");if(c0&&typeof c0.on==="boolean"){CFG=c0;CFG.turnKey=CFG.turnKey||"";CFG.turnHost=CFG.turnHost||""}}catch(e){}

var bar=null;     /* شريط الصوت تحت */
var PC={};        /* pairId -> {pc,peer,mode,au,remoteSet,candN} */
var MIC=null,MICERR="",MICBUSY=0;
var CTX={mode:"",code:"",me:"",peers:[],title:""};
var RINGS={};     /* pairId -> {peer,name} */
var TABLE=false;  /* صوت الطاولة شغال */
var TALK=false;   /* زرار اتكلم مضغوط */
var PRIV=null;    /* pairId للمكالمة الخاصة المفتوحة */
var HEARD={};     /* peer -> {name,el} */
var armed=0;

/* ---------- أدوات ---------- */
function toast(t){
  var d=document.getElementById("vxToast");
  if(!d){d=document.createElement("div");d.id="vxToast";d.className="vx-toast";document.body.appendChild(d)}
  d.textContent=t;d.classList.add("on");clearTimeout(toast.t);
  toast.t=setTimeout(function(){d.classList.remove("on")},3200);
}
function css(){
  if(document.getElementById("vxCSS"))return;
  var s=document.createElement("style");s.id="vxCSS";s.textContent=[
   ".vx-bar{position:fixed;inset-inline:8px;bottom:6px;z-index:9998;background:#0f5a41;color:#fff;border-radius:16px;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));box-shadow:0 8px 26px rgba(0,0,0,.28);display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:.86rem;max-height:56vh;overflow-y:auto;overscroll-behavior:contain}",
   ".vx-bar b{flex:1;min-width:96px;font-weight:700}",
   ".vx-btn{background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.3);color:#fff;border-radius:12px;padding:8px 10px;font:inherit;cursor:pointer}",
   ".vx-btn.on{background:#fcd34d;color:#3b2f00;border-color:#fcd34d}",
   ".vx-btn.big{min-height:46px;font-weight:700}",
   ".vx-ring{background:#fff7ed;color:#7c2d12;border:2px solid #f59e0b;border-radius:14px;padding:8px;margin:8px 0;display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
   ".vx-ring b{flex:1;min-width:110px;font-size:.88rem}",
   ".vx-toast{position:fixed;inset-inline:12px;bottom:76px;z-index:9999;background:#111827;color:#fff;border-radius:12px;padding:10px 12px;font-size:.86rem;opacity:0;transform:translateY(8px);transition:.2s;pointer-events:none}",
   ".vx-toast.on{opacity:1;transform:none}",
   ".vx-peer{display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,.12);border-radius:99px;padding:3px 9px;font-size:.78rem}",
   ".vx-mix{display:flex;align-items:center;gap:6px;width:100%;background:rgba(255,255,255,.10);border-radius:12px;padding:4px 6px}",
   ".vx-mix .vx-nm{flex:0 0 84px;max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8rem;font-weight:700;line-height:1.2}",
   ".vx-mix.mut .vx-nm{opacity:.6;text-decoration:line-through}",
   ".vx-mix input[type=range]{flex:1 1 auto;min-width:60px;height:30px;accent-color:#fcd34d;background:transparent;margin:0}",
   ".vx-mix .vx-btn{flex:0 0 auto;min-width:42px;min-height:34px;padding:6px 8px;font-size:.82rem;white-space:nowrap}",
   ".vx-mix .vx-btn.on{background:#fcd34d;color:#3b2f00;border-color:#fcd34d}",
   ".vx-fail{width:100%;background:#fef2f2;color:#991b1b;border:1px solid #fecaca;border-radius:12px;padding:7px 9px;font-size:.8rem;line-height:1.55;font-weight:700}",
   ".vx-tip{flex:1 0 100%;background:#f1f5f9;color:#334155;border:1px solid #cbd5e1;border-radius:11px;padding:6px 9px;font-size:.72rem;line-height:1.55;font-weight:700;margin-top:2px}"
  ].join("");
  document.head.appendChild(s);
}

/* ---------- فتح الصوت على الموبايل (سياسة التشغيل التلقائي) ---------- */
var AC=null;
function unlockAudio(){
  try{
    var C=window.AudioContext||window.webkitAudioContext;
    if(C){AC=AC||new C();if(AC.state==="suspended")AC.resume();var b=AC.createBuffer(1,1,22050),src=AC.createBufferSource();src.buffer=b;src.connect(AC.destination);src.start(0)}
  }catch(e){}
  Object.keys(PC).forEach(function(k){var a=PC[k]&&PC[k].au;if(a&&a.paused){a.play().catch(function(){})}});
}
document.addEventListener("pointerdown",unlockAudio,true);
document.addEventListener("touchend",unlockAudio,true);

/* ---------- المفتاح ---------- */
function loadCfg(){
  var d=DB();if(!d)return;
  d.collection("config").doc("voice").get().then(function(s){
    if(!s.exists)return;
    var v=s.data()||{};
    CFG={on:v.on===true,turn:Array.isArray(v.turn)?v.turn:[],turnApi:v.turnApi===true,turnKey:String(v.turnKey||""),turnHost:String(v.turnHost||"")};
    try{localStorage.setItem(LS,JSON.stringify({on:CFG.on,turn:CFG.turn,turnApi:CFG.turnApi,turnHost:CFG.turnHost}))}catch(e){}
    if(CFG.turnApi||CFG.turnKey)prefetchTurn();
    sync();
  }).catch(function(){});
}
/* ---------- TURN (مطفي لحد ما يتحط مفتاح) ---------- */
var TURNX=null,TURNP=null;
function turnNorm(a){
  return (Array.isArray(a)?a:[]).filter(function(x){return x&&x.urls}).slice(0,12)
    .map(function(x){return {urls:x.urls,username:x.username,credential:x.credential}});
}
function prefetchTurn(){
  if(!CFG.turnApi&&!CFG.turnKey)return Promise.resolve([]);
  if(TURNP)return TURNP;
  TURNP=(function(){
    if(CFG.turnKey){
      /* المفتاح المقيّد بالاعتماد: مصرّح استخدامه من الصفحة، وبيرجّع قايمة ICE بس */
      var host=String(CFG.turnHost||"nahnu-elmotamiezoon.metered.live").replace(/^https?:\/\//,"").replace(/\/+$/,"");
      var url="https://"+host+"/api/v1/turn/credentials?apiKey="+encodeURIComponent(CFG.turnKey);
      return fetch(url,{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){
        TURNX=turnNorm(Array.isArray(j)?j:((j&&j.iceServers)||[]));return TURNX;
      }).catch(function(){TURNX=[];return TURNX});
    }
    var tokP;
    try{tokP=firebase.auth().currentUser.getIdToken()}catch(e){tokP=Promise.reject(e)}
    return tokP.then(function(t){
      return fetch("/api/turn",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t}});
    }).then(function(r){return r.ok?r.json():null}).then(function(j){
      TURNX=turnNorm((j&&j.iceServers)||[]);return TURNX;
    }).catch(function(){TURNX=[];return TURNX});
  })();
  return TURNP;
}
function turnList(){
  var a=(CFG.turn||[]).slice();
  if(TURNX&&TURNX.length)a=a.concat(TURNX);
  return a;
}
function hasTurn(){return turnList().length>0}
function ice(){
  /* لازم كل عنصر يكون {urls:...} — النص المجرّد بيرمي RTCPeerConnection */
  var s=[{urls:STUN.slice()}];
  turnList().forEach(function(t){
    if(!t)return;
    if(typeof t==="string"){s.push({urls:t});return}
    if(t.urls)s.push({urls:t.urls,username:t.username,credential:t.credential});
  });
  return s;
}
/* حالة الفشل: بنستنى شوية قبل ما نعلنها، ومبنعلنهاش واحنا لسه بنتفاوض */
var FAIL={},FAILT={};
function clearFail(pairId){delete FAIL[pairId];try{clearTimeout(FAILT[pairId])}catch(e){}delete FAILT[pairId]}
function vFail(pairId){
  var E=PC[pairId];if(!E||!E.pc)return;
  var st="";try{st=E.pc.connectionState}catch(e){}
  if(st==="connected"||st==="completed"){clearFail(pairId);render();return}
  if(!E.retried){
    E.retried=true;
    if(hasTurn()&&!E.relay){        /* فيه ريلاي متظبط: نعيد المحاولة بالريلاي بس */
      var m=E.mode,k=E.kind,pp=E.peer;
      drop(pairId);connect(m,CTX.code,pp,k,true);return;
    }
    try{E.pc.restartIce&&E.pc.restartIce()}catch(e){}
    E.born=Date.now();
    FAILT[pairId]=setTimeout(function(){vFail(pairId)},7000);
    return;
  }
  FAIL[pairId]=1;render();
}

/* ---------- الميكروفون ---------- */
/* الميكروفون: مهلة عشان لو إذن المتصفح علق ميفضلش الزرار ميت من غير رسالة */
function mic(){
  if(MIC)return Promise.resolve(MIC);
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
    MICERR="المتصفح ده مش بيدعم الميكروفون.";return Promise.reject(MICERR)}
  MICBUSY=1;MICERR="";
  var p=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  var guard=new Promise(function(_,rej){setTimeout(function(){rej({name:"TimeoutError"})},15000)});
  return Promise.race([p,guard]).then(function(st){
    MICBUSY=0;MIC=st;MICERR="";return st;
  }).catch(function(e){
    MICBUSY=0;
    MICERR=(e&&(e.name==="NotAllowedError"||e.name==="SecurityError"))?"لازم تسمح بالوصول للميكروفون من إعدادات المتصفح."
      :(e&&e.name==="TimeoutError")?"الميكروفون مفتحش. راجع إذن الميكروفون في المتصفح وجرّب تاني."
      :"مش قادر أوصل للميكروفون.";
    p.then(function(st){if(MIC!==st){try{st.getTracks().forEach(function(t){t.stop()})}catch(x){}}},function(){});
    toast(MICERR);render();throw MICERR;
  });
}
var VOL={},MUTE={},ALLMUTE=false,SELFMIC=false;
function volOf(uid){var v=VOL[uid];return (typeof v==="number")?v:0.85}
function applyAudio(uid){var a=AU[uid];if(!a||!a.el)return;
  try{a.el.volume=ALLMUTE?0:volOf(uid);a.el.muted=!!(MUTE[uid]||ALLMUTE)}catch(e){}}
function setVol(uid,v){VOL[uid]=Math.max(0,Math.min(1,v));applyAudio(uid)}
function setMute(uid,on){MUTE[uid]=!!on;applyAudio(uid);render()}
function muteAll(on){ALLMUTE=!!on;Object.keys(AU).forEach(applyAudio);micOn(TABLE||TALK);render()}
function selfMic(on){SELFMIC=!!on;micOn(TABLE||TALK);render()}
function micOn(on){
  if(!MIC)return;
  var eff=!!on&&!SELFMIC&&!ALLMUTE;
  MIC.getAudioTracks().forEach(function(t){t.enabled=eff});
}

/* عنصر صوت واحد لكل طالب بعيد — ممنوع نسخة تانية بتعمل صدى */
var AU={};
function auFor(peer){
  if(AU[peer]&&AU[peer].el)return AU[peer].el;
  var el=new Audio();el.autoplay=true;el.playsInline=true;el.setAttribute("playsinline","");el.volume=0.85;
  document.body.appendChild(el);
  AU[peer]={el:el};applyAudio(peer);
  return el;
}
function auRelease(peer,el){
  var a=AU[peer];if(!a)return;
  if(a.el!==el)return;
  var used=Object.keys(PC).some(function(k){var x=PC[k];return x&&x.peer===peer&&x.au===el&&x.pc&&x.pc.connectionState!=="closed"});
  if(used)return;
  try{a.el.srcObject=null;a.el.remove()}catch(e){}
  delete AU[peer];
}

/* ---------- إشارة الاتصال في فايرستور ---------- */
function vref(mode,code,pairId){
  var d=DB();if(!d)return null;
  var base=mode==="hall"?d.collection("hall").doc(code):d.collection("rooms").doc(code);
  return base.collection("voice").doc(pairId);
}
function pairOf(a,b){return (a<b)?a+"_"+b:b+"_"+a}

function connect(mode,code,peer,kind,relay){
  var me=UID_();if(!me||!peer||peer===me)return;
  var pairId=pairOf(me,peer);
  if(PC[pairId])return PC[pairId];
  var ref=vref(mode,code,pairId);if(!ref)return;
  var caller=me<peer;
  var E={pc:null,peer:peer,mode:mode,kind:kind||"table",au:null,remoteSet:false,candN:0,unsub:null,pend:[],relay:false,retried:false,born:0};
  PC[pairId]=E;
  mic().catch(function(){return null}).then(function(st){
    var useRelay=!!(relay&&hasTurn());
    var pc=new RTCPeerConnection({iceServers:ice(),iceCandidatePoolSize:2,iceTransportPolicy:useRelay?"relay":"all"});
    E.pc=pc;E.relay=useRelay;E.born=Date.now();
    pc.onconnectionstatechange=function(){
      var st="";try{st=pc.connectionState}catch(e){}
      if(st==="connected"||st==="completed"){clearFail(pairId);render();return}
      if(st!=="failed"&&st!=="disconnected")return;
      if(Date.now()-(E.born||0)<5000)return;      /* لسه بيتفاوض: منعلنش فشل */
      try{clearTimeout(FAILT[pairId])}catch(e){}
      FAILT[pairId]=setTimeout(function(){vFail(pairId)},st==="failed"?1500:6000);
    };
    if(st&&st.getAudioTracks){st.getAudioTracks().forEach(function(t){pc.addTrack(t,st)})}
    else {try{pc.addTransceiver("audio",{direction:"recvonly"})}catch(e){}}
    pc.onicecandidate=function(ev){
      if(!ev.candidate)return;
      var f=caller?"candA":"candB",o={};o[f]=firebase.firestore.FieldValue.arrayUnion(JSON.stringify(ev.candidate));
      ref.set(o,{merge:true}).catch(function(){});
    };
    pc.ontrack=function(ev){
      var st2=ev.streams&&ev.streams[0];if(!st2)return;
      if(!E.au){E.au=auFor(E.peer)}
      E.au.srcObject=st2;applyAudio(E.peer);E.au.play().catch(function(){E.au.__need=1;unlockAudio()});
    };
    if(caller){
      return pc.createOffer().then(function(o){return pc.setLocalDescription(o)}).then(function(){
        return ref.set({uids:[me,peer].sort(),mode:mode,kind:E.kind,state:"ok",o:pc.localDescription.sdp,ob:me,at:Date.now()},{merge:true})});
    }
    return null;
  }).then(function(){
    E.unsub=ref.onSnapshot(function(s){
      if(!s.exists)return;
      var d=s.data()||{},pc=E.pc;if(!pc)return;
      var remote=caller?d.a:d.o;
      if(remote&&!E.remoteSet){
        E.remoteSet=true;
        var desc={type:caller?"answer":"offer",sdp:remote};
        if(!caller){
          pc.setRemoteDescription(new RTCSessionDescription(desc)).then(function(){
            E.pend.splice(0).forEach(function(c){try{pc.addIceCandidate(c).catch(function(){})}catch(e){}});
            return pc.createAnswer()}).then(function(a){return pc.setLocalDescription(a)}).then(function(){
            return ref.set({a:pc.localDescription.sdp,state:"ok"},{merge:true})}).catch(function(){});
        }else{
          pc.setRemoteDescription(new RTCSessionDescription(desc)).then(function(){
            E.pend.splice(0).forEach(function(c){try{pc.addIceCandidate(c).catch(function(){})}catch(e){}})
          }).catch(function(){});
        }
      }
      var cands=(caller?d.candB:d.candA)||[];
      for(var i=E.candN;i<cands.length;i++){
        var c=null;try{c=new RTCIceCandidate(JSON.parse(cands[i]))}catch(e){}
        if(c){ if(E.remoteSet&&pc.remoteDescription){try{pc.addIceCandidate(c).catch(function(){})}catch(e){}} else {E.pend.push(c)} }
        E.candN=i+1;
      }
    },function(){});
  }).catch(function(e){toast(String(e&&e.message||e))});
  return E;
}
function drop(pairId){
  var E=PC[pairId];clearFail(pairId);if(!E)return;
  try{if(E.unsub)E.unsub()}catch(e){}
  try{if(E.pc)E.pc.close()}catch(e){}
  try{if(E.au)auRelease(E.peer,E.au)}catch(e){}
  try{var r=vref(E.mode,CTX.code,pairId);if(r)r.delete().catch(function(){})}catch(e){}
  delete PC[pairId];
}
function dropAll(){
  Object.keys(PC).forEach(drop);Object.keys(FAIL).forEach(clearFail);TABLE=false;TALK=false;PRIV=null;RINGS={};
}

/* ---------- الحالة من القاعة والغرف ---------- */
function sync(){
  if(!CFG.on){if(bar){bar.remove();bar=null}return}
  var me=UID_();if(!me)return;
  var H=(typeof window.HLV==="function")?window.HLV():null;
  var R=(typeof window.RMV==="function")?window.RMV():null;
  var mode="",code="",peers=[],title="";
  if(H&&H.seated&&H.code){mode="hall";code=H.code;title="صوت الطاولة";peers=(H.seats||[]).map(function(s){return {uid:s.uid,name:s.name||"طالب"}}).filter(function(s){return s.uid!==me})}
  else if(R&&R.open&&R.code){mode="room";code=R.code;title="صوت الغرفة";peers=(R.members||[]).map(function(m){return {uid:m.uid,name:m.name||"طالب"}}).filter(function(m){return m.uid!==me})}
  if(mode!==CTX.mode||code!==CTX.code){
    dropAll();CTX={mode:mode,code:code,me:me,peers:peers,title:title};
    if(bar){bar.remove();bar=null}
  }else{
    CTX.peers=peers;CTX.me=me;
  }
  if(!mode){if(bar){bar.remove();bar=null}return}
  if(TABLE&&mode==="hall"){
    var privPeer=PRIV?String(PRIV).split("_").filter(function(u){return u!==me})[0]:"";
    peers.forEach(function(p){if(privPeer&&p.uid===privPeer)return;connect("hall",code,p.uid,"table")});
  }
  render();
}

/* ---------- الواجهة ---------- */
var ACT={},ACTN=0;
function btn(label,cls,fn){
  var b=document.createElement("button");b.className="vx-btn "+(cls||"");b.type="button";b.textContent=label;
  var k="a"+(++ACTN);ACT[k]=fn;b.setAttribute("data-act",k);return b;
}
var SIG="";
function sig(){
  var ps=(CTX.peers||[]).map(function(p){
    var id=pairOf(CTX.me,p.uid),E=PC[id];
    var st=(E&&E.pc)?E.pc.connectionState:"";
    return p.uid+":"+(p.name||"")+":"+st+":"+(FAIL[id]?"F":"")+":"+(E?1:0)+":"+(MUTE[p.uid]?1:0);
  }).join(",");
  return [CTX.mode,CTX.code,TABLE?1:0,TALK?1:0,PRIV||"",Object.keys(RINGS).sort().join("+"),ps,MICERR||"",MICBUSY?1:0,ALLMUTE?1:0,SELFMIC?1:0].join("|");
}
function render(){
  css();
  if(!CFG.on||!CTX.mode){if(bar){bar.remove();bar=null}SIG="";return}
  if(!bar){
    bar=document.createElement("div");bar.className="vx-bar";
    /* مستمع واحد على الشريط: لو الزرار اتغيّر تحت الصباع الضغطة متتوهش */
    bar.addEventListener("click",function(e){
      var t=e.target,b=t&&t.closest?t.closest("[data-act]"):null;
      if(!b||!bar.contains(b))return;
      var f=ACT[b.getAttribute("data-act")];
      if(f){try{f()}catch(err){}}
    });
    /* سلايدر الصوت: input مش click، وبنعدّل من غير ما نعيد رسم الشريط */
    bar.addEventListener("input",function(e){
      var t=e.target;
      if(!t||!t.getAttribute)return;
      var uid=t.getAttribute("data-vol");
      if(!uid)return;
      setVol(uid,(+t.value)/100);
    });
    document.body.appendChild(bar);
  }
  var S=sig();
  if(S===SIG&&bar.firstChild)return;
  SIG=S;ACT={};
  bar.innerHTML="";
  var head=document.createElement("b");
  head.textContent="🎙️ "+(CTX.mode==="hall"?"صوت الطاولة":"صوت الغرفة");
  bar.appendChild(head);

  var ringIds=Object.keys(RINGS);
  if(ringIds.length){
    var rid=ringIds[0],r=RINGS[rid];
    var card=document.createElement("div");card.className="vx-ring";
    card.innerHTML='<b>🎙️ '+(r.name||"طالب")+' عايز يكلمك لوحده</b>';
    card.appendChild(btn("اقبل","pri",function(){accept(rid)}));
    card.appendChild(btn("لا",null,function(){decline(rid)}));
    bar.appendChild(card);
  }

  if(CTX.mode==="hall"){
    if(!TABLE){
      bar.appendChild(btn("🔊 شغّل صوت الطاولة","pri big",function(){startTable()}));
      if(MICBUSY){var wb=document.createElement("span");wb.className="vx-peer";wb.textContent="بنستنى إذن الميكروفون…";bar.appendChild(wb)}
      if(MICERR){var fb=document.createElement("div");fb.className="vx-fail";fb.textContent=MICERR;bar.appendChild(fb)}
    }else{
      bar.appendChild(btn("🔇 اقفل صوت الطاولة","on",function(){stopTable()}));
      if(!(CTX.peers||[]).length){
        var w=document.createElement("span");w.className="vx-peer";w.textContent="مستني طالب تاني يقعد على الطاولة";
        bar.appendChild(w);
      }
      (CTX.peers||[]).forEach(function(p){
        var id=pairOf(CTX.me,p.uid);
        var st=(PC[id]&&PC[id].pc)?PC[id].pc.connectionState:"";
        var mark=FAIL[id]?"":(st==="connected"?"🟢 ":st?"🟡 ":"⚪ ");
        var muted=!!(MUTE[p.uid]||ALLMUTE);
        var row=document.createElement("div");
        row.className="vx-mix"+(muted?" mut":"");
        var nm=document.createElement("span");nm.className="vx-nm";
        nm.textContent=mark+(p.name||"طالب")+(muted?" 🔇":"");
        row.appendChild(nm);
        var sl=document.createElement("input");
        sl.type="range";sl.min="0";sl.max="100";sl.step="5";
        sl.value=String(Math.round(volOf(p.uid)*100));
        sl.setAttribute("data-vol",p.uid);
        sl.setAttribute("aria-label","مستوى صوت "+(p.name||"الطالب"));
        row.appendChild(sl);
        row.appendChild(btn(MUTE[p.uid]?"🔊":"🔇",MUTE[p.uid]?"on":"",function(){setMute(p.uid,!MUTE[p.uid])}));
        if(!PRIV)row.appendChild(btn("🔒","",function(){ring(p)}));
        bar.appendChild(row);
      });
      bar.appendChild(btn(SELFMIC?"🔇 ميكي مكتوم":"🎙️ ميكي شغال",SELFMIC?"on":"",function(){selfMic(!SELFMIC)}));
      bar.appendChild(btn(ALLMUTE?"🔊 رجّع الصوت":"🔇 كتم الكل",ALLMUTE?"on":"",function(){muteAll(!ALLMUTE)}));
      var tip=document.createElement("div");tip.className="vx-tip";
      tip.textContent="لو الاتنين في نفس الأوضة، استخدموا هيدفون — الصدى بيجي من سماعة الموبايل نفسها، مش من التطبيق.";
      bar.appendChild(tip);
      var anyFail=Object.keys(FAIL).some(function(id){return PC[id]&&PC[id].mode===CTX.mode});
      if(anyFail){
        var f=document.createElement("div");f.className="vx-fail";
        f.textContent="مش قادرين نتصل ببعض. جرّبوا الاتنين على واي فاي، أو كلموا بعض على التليفون.";
        bar.appendChild(f);
        bar.appendChild(btn("🔄 جرّب تاني",null,function(){
          Object.keys(FAIL).forEach(function(id){
            var E=PC[id];if(!E)return;
            var m=E.mode,k=E.kind,pp=E.peer;clearFail(id);drop(id);connect(m,CTX.code,pp,k,false);
          });
          render();
        }));
      }
      if(PRIV)bar.appendChild(btn(TALK?"🎙️ بتتكلم…":"🎙️ اضغط تتكلم","big "+(TALK?"on":""),function(){ptt(!TALK)}));
      if(PRIV)bar.appendChild(btn("✖ اقفل","x",function(){endPriv()}));
    }
  }else{
    bar.appendChild(btn(TALK?"🎙️ بتتكلم…":"🎙️ اضغط تتكلم","pri big "+(TALK?"on":""),function(){ptt(!TALK)}));
    if(TALK)(CTX.peers||[]).forEach(function(p){connect("room",CTX.code,p.uid,"room")});
  }
}

function startTable(){
  unlockAudio();
  MICERR="";render();
  mic().then(function(){
    TABLE=true;micOn(true);
    (CTX.peers||[]).forEach(function(p){connect("hall",CTX.code,p.uid,"table")});
    render();toast("صوت الطاولة شغال — كله سامع كله");
  }).catch(function(){});
}
function stopTable(){
  TABLE=false;micOn(false);
  Object.keys(PC).forEach(function(id){if(PC[id].kind==="table")drop(id)});
  render();
}
function ptt(on){
  unlockAudio();
  TALK=!!on;
  if(TALK){
    mic().then(function(){micOn(true);render()}).catch(function(){TALK=false;render()});
  }else{micOn(false);render()}
}

/* مكالمة خاصة: اللي بيطلب بيكتب ring، والتاني بيقبل */
function ring(p){
  if(PRIV)return;
  var me=UID_();if(!me||!p||!p.uid)return;
  var pairId=pairOf(me,p.uid),ref=vref("hall",CTX.code,pairId);if(!ref)return;
  ref.set({uids:[me,p.uid].sort(),mode:"hall",kind:"private",ring:me,ringName:(typeof user!=="undefined"?user:"طالب"),state:"ring",at:Date.now()},{merge:true}).then(function(){
    PRIV=pairId;drop(pairOf(me,p.uid));toast("مستني "+String(p.name||"الطالب")+" يقبل…");
    watchPrivate(pairId,p.uid);render();
    mic().then(function(){micOn(false)}).catch(function(){});
  }).catch(function(){});
}
function watchPrivate(pairId,peer){
  var ref=vref("hall",CTX.code,pairId);if(!ref)return;
  if(PC[pairId]&&PC[pairId].unsub)return;
  var stop=ref.onSnapshot(function(s){
    if(!s.exists){if(PRIV===pairId){PRIV=null;drop(pairId);render()}return}
    var d=s.data()||{};
    if(d.state==="no"){toast("محدش قبل المكالمة.");if(PRIV===pairId)PRIV=null;drop(pairId);render();return}
    if(d.state==="ok"&&PRIV===pairId&&!PC[pairId])connect("hall",CTX.code,peer,"private");
  },function(){});
  if(!PC[pairId])PC[pairId]={unsub:stop};
  else PC[pairId].unsub=stop;
}
function accept(pairId){
  unlockAudio();
  var r=RINGS[pairId];if(!r)return;
  var ref=vref("hall",CTX.code,pairId);if(!ref)return;
  ref.set({state:"ok"},{merge:true}).then(function(){
    delete RINGS[pairId];PRIV=pairId;
    mic().then(function(){micOn(false)}).catch(function(){});
    connect("hall",CTX.code,r.peer,"private");
    render();
  }).catch(function(){});
}
function decline(pairId){
  var ref=vref("hall",CTX.code,pairId);
  if(ref)ref.set({state:"no"},{merge:true}).catch(function(){});
  delete RINGS[pairId];drop(pairId);render();
}
function endPriv(){
  if(PRIV){drop(PRIV);PRIV=null;micOn(false);render()}
}

/* ---------- الاستماع للطلبات الجاية ---------- */
function watchIncoming(){
  var me=UID_();if(!me||!CTX.code||!CFG.on)return;
  if(watchIncoming.key===CTX.mode+CTX.code)return;
  watchIncoming.key=CTX.mode+CTX.code;
  var d=DB();if(!d)return;
  var base=CTX.mode==="hall"?d.collection("hall").doc(CTX.code):d.collection("rooms").doc(CTX.code);
  base.collection("voice").onSnapshot(function(s){
    var now={};
    s.forEach(function(x){
      var v=x.data()||{},uids=v.uids||[];
      if(v.kind!=="private"||v.state!=="ring")return;
      if(v.ring===me)return;
      if(uids.indexOf(me)<0)return;
      var other=uids.filter(function(u){return u!==me})[0];
      if(!other)return;
      now[x.id]={peer:other,name:v.ringName||"طالب"};
    });
    var changed=false;
    Object.keys(now).forEach(function(k){if(!RINGS[k]){RINGS[k]=now[k];changed=true}});
    Object.keys(RINGS).forEach(function(k){if(!now[k]){delete RINGS[k];changed=true}});
    if(changed)render();
  },function(){});
}

/* ---------- التشغيل ---------- */
loadCfg();
/* قاعدة config بتقبل القراءة للمسجّلين بس: لو القراءة حصلت قبل ما الدخول يخلص نعيدها */
try{
  if(window.firebase&&firebase.auth)firebase.auth().onAuthStateChanged(function(u){
    if(!u)return;
    TURNP=null;TURNX=null;
    loadCfg();
  });
}catch(e){}
setInterval(function(){
  if(!CFG.on)return;
  sync();
  watchIncoming();
},2000);
window.addEventListener("beforeunload",function(){try{dropAll()}catch(e){}});
window.VOICE={cfg:function(){return {on:CFG.on,turn:CFG.turn,turnApi:CFG.turnApi,turnHost:CFG.turnHost,hasKey:!!CFG.turnKey}},on:function(){return CFG.on}};
})();
