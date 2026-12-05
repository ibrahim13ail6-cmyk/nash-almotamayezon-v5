/* ===== notice.js: شريط الإعلان فوق كل صفحة. النص والظهور من مستند site/notice =====
   لو المستند مش موجود أو حصل خطأ في القراءة: مفيش حاجة بتظهر.
   الحقول: on (boolean) / text (string) / id (string، أي تغيير فيه بيرجّع الشريط للي قفله) / until (رقم، آخر وقت بالمللي)
   الشريط مش بيظهر خالص في صفحة الامتحان.
   كمان: سطر حالة المسابقة بيتغيّر لوحده من مواعيد المسابقة نفسها (بدون أي سويتش يدوي):
   قبل البداية → «تبدأ الساعة 7»، من البداية لحد آخر دخول + مدة الامتحان → «الامتحان شغال دلوقتي»، بعدها → «انتهت». */
(function () {
  "use strict";
  var BAR = "nt-bar", OFF = "nt_off";
  var EXAM_ID = "crops1";
  /* احتياطي لو قراءة مستند المسابقة فشلت (نفس مواعيد comp_exams.js) */
  var FB_START = Date.parse("2026-12-05T19:00:00+02:00");
  var FB_END = Date.parse("2026-12-06T00:00:00+02:00");
  var FB_DUR = 60;
  var SRV = 0, manualOn = false, curVer = "", tick = 0;
  function examOn() {
    try {
      return !!window.__examOpen || !!document.getElementById("cp-sub") || !!document.querySelector(".cp-wm");
    } catch (e) { return false; }
  }
  function srvNow() { return Date.now() + SRV; }
  function syncClock() {
    try {
      var t0 = Date.now();
      fetch(location.pathname + "?_n=" + t0, { method: "HEAD", cache: "no-store" }).then(function (r) {
        var d = r.headers.get("date");
        if (!d) return;
        var sv = new Date(d).getTime();
        if (sv > 0) SRV = Math.round(sv - (Date.now() + t0) / 2);
      }).catch(function () { });
    } catch (e) { }
  }
  function rm() { var b = document.getElementById(BAR); if (b && b.parentNode) b.parentNode.removeChild(b); }
  function show(t, ver) {
    if (examOn()) return;
    if (!document.body) return;
    rm();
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
    x.onclick = function () { try { localStorage.setItem(OFF, ver); } catch (e) { } rm(); curVer = ver; };
    d.appendChild(s); d.appendChild(x);
    document.body.insertBefore(d, document.body.firstChild);
  }
  /* النص بيتحدد من الوقت بس، فمفيش سويتش يتنسى */
  function examLine(startAt, endAt, durMin) {
    var t = srvNow(), close = (+endAt || 0) + (+durMin || 60) * 60000;
    if (t < +startAt) return { k: "soon", t: "⏳ مسابقة المحاصيل تبدأ الساعة 7 مساءً" };
    if (t <= close) return { k: "live", t: "🟢 الامتحان شغال دلوقتي" };
    return { k: "done", t: "🏁 مسابقة المحاصيل انتهت" };
  }
  function paintExam(startAt, endAt, durMin) {
    if (manualOn) return;
    var o = examLine(startAt, endAt, durMin), ver = "exam-" + o.k;
    if (examOn()) { rm(); return; }
    var b = document.getElementById(BAR);
    if (ver === curVer && b) return;
    try { if (localStorage.getItem(OFF) === ver) { curVer = ver; if (b) rm(); return; } } catch (e) { }
    curVer = ver;
    show(o.t, ver);
  }
  /* المواعيد بتتقرا مرة واحدة كل 10 دقايق بالكتير، والتغيير نفسه بيحصل محليًا كل 10 ثواني
     (مفيش قراءة Firestore في كل لفة، عشان مفيش استهلاك ولا حمل على السيرفر وقت الامتحان) */
  var T = null;
  function fetchTimes(cb) {
    try {
      if (!(window.firebase && firebase.firestore)) { T = [FB_START, FB_END, FB_DUR]; return cb(); }
      firebase.firestore().doc("comp/" + EXAM_ID).get().then(function (d) {
        var v = (d && d.exists) ? (d.data() || {}) : {};
        T = [+v.startAt || FB_START, +v.endAt || FB_END, +v.durMin || FB_DUR];
        cb();
      }).catch(function () { T = [FB_START, FB_END, FB_DUR]; cb(); });
    } catch (e) { T = [FB_START, FB_END, FB_DUR]; cb(); }
  }
  function examTick() {
    if (examOn()) { rm(); return; }
    if (manualOn) return;
    tick++;
    if (tick % 12 === 1) syncClock();
    if (!T || tick % 60 === 1) return fetchTimes(function () { paintExam(T[0], T[1], T[2]); });
    paintExam(T[0], T[1], T[2]);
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
        manualOn = true;
        try { if (localStorage.getItem(OFF) === ver) return; } catch (e) { }
        curVer = ver;
        show(t, ver);
      }).catch(function () { });
    } catch (e) { }
  }
  function boot() {
    syncClock();
    load();
    examTick();
    setInterval(examTick, 10000);
    setInterval(function () { if (examOn()) rm(); }, 1500);
  }
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot);
})();
