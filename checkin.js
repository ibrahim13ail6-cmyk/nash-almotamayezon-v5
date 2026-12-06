/* ===== checkin.js: وقفة صغيرة قبل ما تبدأ — نافذة تظهر مرة واحدة كل دخول للمنصة =====
   تظهر بعد تسجيل الدخول فقط، مرة واحدة لكل جلسة (sessionStorage)، ومش بتظهر تاني
   وانت بتتنقل بين الصفحات أو السكاشن أو قارئ الملفات في نفس الجلسة.
   مفيش أي تخزين لإجابة الطالب — الزرارين بيقفلوا النافذة وخلاص.
   لو التخزين مش متاح (متصفح مقيّد) النافذة بتظهر عادي ومش بتعطّل الموقع. */
(function () {
  "use strict";
  var KEY = "qk_checkin_v1";
  var shownInPage = false;

  function seen() {
    try { return sessionStorage.getItem(KEY) === "1"; } catch (e) { return shownInPage; }
  }
  function mark() {
    shownInPage = true;
    try { sessionStorage.setItem(KEY, "1"); } catch (e) { }
  }
  function examOn() {
    try {
      return !!window.__examOpen || !!document.getElementById("cp-sub") || !!document.querySelector(".cp-wm");
    } catch (e) { return false; }
  }

  function close(o) {
    try { if (o && o.parentNode) o.parentNode.removeChild(o); } catch (e) { }
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) {
    if (e && e.key === "Escape") {
      var o = document.getElementById("qk-ov");
      if (o) close(o);
    }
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
      "#qk-ov button{width:100%;min-height:48px;border-radius:14px;font-size:16px;font-weight:bold;font-family:inherit;cursor:pointer}" +
      "#qk-ov .qk-yes{background:#1b5e3f;color:#fff;border:0}" +
      "#qk-ov .qk-yes:active{background:#154a32}" +
      "#qk-ov .qk-later{background:transparent;color:#1b5e3f;border:2px solid #d4a017}" +
      "@keyframes qkIn{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}" +
      "@media (prefers-color-scheme:dark){#qk-ov .qk-c{box-shadow:0 18px 50px rgba(0,0,0,.65)}}";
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
      '<button type="button" class="qk-yes"></button>' +
      '<button type="button" class="qk-later"></button>' +
      '</div></div>';
    o.querySelector("#qk-t").textContent = "وقفة صغيرة قبل ما تبدأ";
    o.querySelector(".qk-l1").textContent = "هل قرأت وردك من القرآن النهاردة؟";
    o.querySelector(".qk-l2").textContent = "وهل صلّيت الفروض اللي عليك؟";
    o.querySelector(".qk-yes").textContent = "أيوه، الحمد لله";
    o.querySelector(".qk-later").textContent = "لسه";

    o.querySelector(".qk-yes").onclick = function () { close(o); };
    o.querySelector(".qk-later").onclick = function () { close(o); };
    o.addEventListener("click", function (e) { if (e.target === o) close(o); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(o);
    return true;
  }

  function go() {
    if (examOn()) return;
    if (seen()) return;
    if (!build()) return;
    mark();
  }

  function watch() {
    try {
      if (!(window.firebase && firebase.auth)) { setTimeout(watch, 600); return; }
      firebase.auth().onAuthStateChanged(function (u) {
        if (u) setTimeout(go, 700);
      });
    } catch (e) { }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watch);
  } else {
    watch();
  }
})();
