/* ===== notice.js: شريط الإعلان فوق كل صفحة. النص والظهور من مستند site/notice =====
   لو المستند مش موجود أو حصل خطأ في القراءة: مفيش حاجة بتظهر.
   الحقول: on (boolean) / text (string) / id (string، أي تغيير فيه بيرجّع الشريط للي قفله) / until (رقم، آخر وقت بالمللي)
   الشريط مش بيظهر خالص في صفحة الامتحان. */
(function () {
  "use strict";
  var BAR = "nt-bar", OFF = "nt_off";
  function examOn() {
    try {
      return !!window.__examOpen || !!document.getElementById("cp-sub") || !!document.querySelector(".cp-wm");
    } catch (e) { return false; }
  }
  function rm() { var b = document.getElementById(BAR); if (b && b.parentNode) b.parentNode.removeChild(b); }
  function show(t, ver) {
    if (examOn() || document.getElementById(BAR)) return;
    if (!document.body) return;
    var d = document.createElement("div");
    d.id = BAR;
    d.setAttribute("role", "status");
    d.style.cssText = "position:sticky;top:0;z-index:9990;display:flex;align-items:center;gap:10px;padding:9px 12px;" +
      "background:linear-gradient(90deg,#0f5a41,#1b7f5c);color:#fff;font-size:13.5px;font-weight:bold;line-height:1.55;" +
      "text-align:right;direction:rtl;box-shadow:0 2px 10px rgba(0,0,0,.18);font-family:inherit";
    var s = document.createElement("div");
    s.style.cssText = "flex:1;min-width:0";
    s.textContent = t;
    var x = document.createElement("button");
    x.type = "button";
    x.setAttribute("aria-label", "إغلاق التنبيه");
    x.textContent = "✕";
    x.style.cssText = "flex:0 0 auto;background:rgba(255,255,255,.14);border:0;border-radius:9px;color:#fff;font-size:15px;" +
      "width:28px;height:28px;line-height:1;cursor:pointer;font-family:inherit";
    x.onclick = function () { try { localStorage.setItem(OFF, ver); } catch (e) { } rm(); };
    d.appendChild(s); d.appendChild(x);
    document.body.insertBefore(d, document.body.firstChild);
  }
  function load() {
    try {
      if (!(window.firebase && firebase.firestore)) return;
      firebase.firestore().doc("site/notice").get().then(function (d) {
        if (!d || !d.exists) return;
        var v = d.data() || {};
        if (v.on !== true) return;
        if (v.until && Date.now() > (+v.until || 0)) return;
        var t = String(v.text == null ? "" : v.text).trim();
        if (!t) return;
        var ver = String(v.id || t.slice(0, 24));
        try { if (localStorage.getItem(OFF) === ver) return; } catch (e) { }
        show(t, ver);
      }).catch(function () { });
    } catch (e) { }
  }
  function boot() {
    load();
    setInterval(function () { if (examOn()) rm(); }, 1500);
  }
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
