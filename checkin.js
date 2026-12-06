/* ===== checkin.js: وقفة صغيرة قبل ما تبدأ =====
   بتظهر بعد تسجيل الدخول. لو الطالب دوس «لسه» بترجع تاني كل 5 دقايق لحد ما يدوس «أيوه، الحمد لله».
   بعد «أيوه» مش بترجع تاني في نفس الجلسة. أول دخول جديد للمنصة (جلسة جديدة) يسأل تاني.
   الحالة كلها في sessionStorage: {c:1} يعني اتأكد، أو {d:<وقت الاستحقاق بالمللي>} يعني لسه.
   كل قراءة/كتابة متغلفة بـ try/catch، فلو التخزين مقفول النافذة بتظهر والموقع مش بيتعطّل.
   مفيش أي تخزين لإجابة الطالب نفسها — الزرارين بيقفلوا وخلاص.
   مش بتظهر في صفحة الامتحان ولا وقت امتحان مفتوح. */
(function () {
  "use strict";
  var KEY = "qk_checkin_v1";
  var GAP_MS = 5 * 60 * 1000; /* 5 دقايق بين كل ظهور والتاني لحد التأكيد */
  var mem = { c: false, d: 0 };
  var timer = null, showing = false;

  function examOn() {
    try {
      return !!window.__examOpen || !!document.getElementById("cp-sub") || !!document.querySelector(".cp-wm");
    } catch (e) { return false; }
  }
  function signedIn() {
    try { return !!(window.firebase && firebase.auth && firebase.auth().currentUser); } catch (e) { return false; }
  }

  /* ---------- الحالة ---------- */
  function read() {
    try {
      var s = sessionStorage.getItem(KEY);
      if (!s) return { c: false, d: 0 };
      if (s === "yes") return { c: true, d: 0 };
      var o = JSON.parse(s);
      return { c: !!o.c, d: +o.d || 0 };
    } catch (e) { return { c: mem.c, d: mem.d }; }
  }
  function write(st) {
    mem = st;
    try {
      if (st.c) sessionStorage.setItem(KEY, "yes");
      else sessionStorage.setItem(KEY, JSON.stringify({ d: st.d }));
    } catch (e) { }
  }

  /* ---------- المؤقّت (مؤقّت واحد بس، مستحيل يتكرر) ---------- */
  function clearTimer() {
    if (timer) { clearTimeout(timer); timer = null; }
  }
  function schedule(ms) {
    clearTimer();
    timer = setTimeout(fire, Math.max(500, ms));
  }
  function fire() {
    timer = null;
    var st = read();
    if (st.c) return;
    var now = Date.now();
    if (now < st.d) { schedule(st.d - now); return; }
    show();
  }

  /* ---------- النافذة ---------- */
  function onKey(e) {
    if (e && e.key === "Escape") {
      var o = document.getElementById("qk-ov");
      if (o) close(o, "later");
    }
  }
  function removeOverlay() {
    try {
      var o = document.getElementById("qk-ov");
      if (o && o.parentNode) o.parentNode.removeChild(o);
    } catch (e) { }
    document.removeEventListener("keydown", onKey);
    showing = false;
  }
  function close(o, which) {
    if (which === "yes") {
      write({ c: true, d: 0 });
      clearTimer();
    } else {
      write({ c: false, d: Date.now() + GAP_MS });
      schedule(GAP_MS);
    }
    removeOverlay();
  }

  function build() {
    if (!document.body) return false;
    if (document.getElementById("qk-ov")) return true;
    var st = document.createElement("style");
    st.id = "qk-css";
    st.textContent =
      "#qk-ov{position:fixed;inset:0;z-index:99996;background:rgba(10,25,18,.55);display:flex;align-items:center;" +
      "justify-content:center;padding:18px;direction:rtl;font-family:inherit;-webkit-tap-highlight-color:transparent}" +
      "#qk-ov .qk-c{background:#fbf3e0;color:#14231b;border:2px solid #d4a017;border-radius:22px;max-width:340px;width:100%;" +
      "padding:24px 18px 18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.45);animation:qkIn .32s ease;position:relative}" +
      "#qk-ov .qk-ic{width:62px;height:62px;margin:-50px auto 10px;border-radius:50%;background:#1b5e3f;border:3px solid #d4a017;" +
      "display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px rgba(27,94,63,.35)}" +
      "#qk-ov h2{margin:4px 0 8px;font-size:20px;line-height:1.6;color:#1b5e3f}" +
      "#qk-ov .qk-hr{height:2px;margin:10px auto 12px;max-width:180px;" +
      "background:linear-gradient(90deg,rgba(212,160,23,0),#d4a017,rgba(212,160,23,0))}" +
      "#qk-ov p{margin:7px 0;font-size:15px;font-weight:bold;line-height:1.95;color:#3f4d44}" +
      "#qk-ov .qk-bs{display:flex;flex-direction:column;gap:10px;margin-top:16px}" +
      "#qk-ov .qk-pair{display:flex;gap:10px}" +
      "#qk-ov button{width:100%;min-height:48px;border-radius:14px;font-size:16px;font-weight:bold;" +
      "font-family:inherit;cursor:pointer;box-sizing:border-box}" +
      "#qk-ov .qk-mini{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;min-height:46px;padding:0 6px;" +
      "border:2px solid #d4a017;border-radius:14px;background:#fff8e6;color:#1b5e3f;font-size:15px;font-weight:bold;" +
      "text-decoration:none;font-family:inherit;box-sizing:border-box;cursor:pointer}" +
      "#qk-ov .qk-mini:active{background:#fbeecb}" +
      "#qk-ov .qk-yes{background:#1b5e3f;color:#fff;border:0}" +
      "#qk-ov .qk-yes:active{background:#154a32}" +
      "#qk-ov .qk-later{background:transparent;color:#1b5e3f;border:2px solid #d4a017}" +
      "@keyframes qkIn{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}";
    try { document.head.appendChild(st); } catch (e) { }

    var o = document.createElement("div");
    o.id = "qk-ov";
    o.innerHTML =
      '<div class="qk-c" role="dialog" aria-modal="true" aria-labelledby="qk-t">' +
      '<div class="qk-ic" aria-hidden="true">' +
      '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#d4a017" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z"/>' +
      '<path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5A2.5 2.5 0 0 1 20 21.5z"/></svg>' +
      '</div>' +
      '<h2 id="qk-t"></h2>' +
      '<div class="qk-hr"></div>' +
      '<p class="qk-l1"></p>' +
      '<p class="qk-l2"></p>' +
      '<div class="qk-bs">' +
      '<div class="qk-pair">' +
      '<a class="qk-mini qk-read" href="https://quran.com/ar" target="_blank" rel="noopener noreferrer"></a>' +
      '<a class="qk-mini qk-pray" href="prayer.html" target="_blank" rel="noopener noreferrer"></a>' +
      '</div>' +
      '<button type="button" class="qk-yes"></button>' +
      '<button type="button" class="qk-later"></button>' +
      '</div></div>';
    o.querySelector("#qk-t").textContent = "وقفة صغيرة قبل ما تبدأ";
    o.querySelector(".qk-l1").textContent = "هل قرأت وردك من القرآن النهاردة؟";
    o.querySelector(".qk-l2").textContent = "وهل صلّيت الفروض اللي عليك؟";
    o.querySelector(".qk-yes").textContent = "أيوه، الحمد لله";
    o.querySelector(".qk-later").textContent = "لسه";
    o.querySelector(".qk-read").textContent = "اقرأ وردك";
    o.querySelector(".qk-pray").textContent = "الصلاه";

    o.querySelector(".qk-yes").onclick = function () { close(o, "yes"); };
    o.querySelector(".qk-later").onclick = function () { close(o, "later"); };
    o.addEventListener("click", function (e) { if (e.target === o) close(o, "later"); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(o);
    return true;
  }

  function show() {
    if (showing || document.getElementById("qk-ov")) { showing = true; return; }
    if (!signedIn()) { schedule(GAP_MS); return; }
    if (examOn()) {
      /* مش بنزعّج في امتحان: نأجّلها 5 دقايق من غير ما نلمس حالة التأكيد */
      write({ c: false, d: Date.now() + GAP_MS });
      schedule(GAP_MS);
      return;
    }
    if (!build()) { schedule(2000); return; }
    showing = true;
  }

  /* ---------- التشغيل ---------- */
  function start() {
    var st = read();
    if (st.c) return;                 /* اتأكد في الجلسة دي — مفيش ظهور تاني */
    if (!st.d) { st.d = Date.now(); write(st); }  /* أول دخول: مستحقة دلوقتي */
    var now = Date.now();
    if (now >= st.d) show();
    else schedule(st.d - now);
  }

  function watch() {
    try {
      if (!(window.firebase && firebase.auth)) { setTimeout(watch, 600); return; }
      firebase.auth().onAuthStateChanged(function (u) {
        if (u) setTimeout(start, 700);
        else clearTimer();
      });
    } catch (e) { }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
  else watch();
})();
