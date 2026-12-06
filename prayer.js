/* ===== prayer.js: صفحة الصلاة — يعلّم الفروض الخمسة، و50 نقطة مرة واحدة في اليوم على لوحة أوائل المنصة =====
   العلامات بتتخزن في users/{uid}/prayer/{YYYY-MM-DD} (تاريخ القاهرة).
   النقاط مش بتتكتب من المتصفح: الصفحة بتنادي /api/prayer-award وبس، والسيرفر هو اللي بيضيف الـ50
   ويتأكد إنها مرة واحدة في اليوم. مجرد فتح الصفحة مش بيدّي حاجة. */
(function () {
  "use strict";
  var FBC = {
    apiKey: "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE",
    authDomain: "ibrahim-38a8f.firebaseapp.com",
    projectId: "ibrahim-38a8f",
    storageBucket: "ibrahim-38a8f.firebasestorage.app",
    messagingSenderId: "952002782051",
    appId: "1:952002782051:web:77cf39cc589eee94912956",
    measurementId: "G-NCVF1NTZHQ"
  };
  var PRAYERS = [
    ["fajr", "الفجر"],
    ["dhuhr", "الظهر"],
    ["asr", "العصر"],
    ["maghrib", "المغرب"],
    ["isha", "العشاء"]
  ];
  var app = document.getElementById("app");
  var auth = null, db = null, UID = null;
  var date = "", marks = {}, awarded = false, busy = false;

  function cairoDate() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) {
      return new Date(Date.now() + 2 * 3600000).toISOString().slice(0, 10);
    }
  }
  function prettyDate(d) {
    try {
      var p = String(d).split("-");
      var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2], 12, 0, 0));
      return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Cairo" }).format(dt);
    } catch (e) { return d; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function shell(inner) {
    app.innerHTML =
      '<div class="pr-card">' +
      '<h2>🕌 صلوات النهاردة</h2>' +
      '<div class="pr-date">' + esc(prettyDate(date)) + ' · بتوقيت القاهرة</div>' +
      '<div class="pr-hint">علّم كل فرض صليته النهاردة. لما تكمّل الخمسة بتاخد ٥٠ نقطة على لوحة أوائل المنصة — مرة واحدة كل يوم.</div>' +
      inner +
      '<a class="pr-back" href="index.html">→ رجوع للمنصة</a>' +
      '</div>';
  }

  function render() {
    var rows = PRAYERS.map(function (p) {
      var on = marks[p[0]] === true;
      return '<button type="button" class="prow" data-k="' + p[0] + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span class="pbox" aria-hidden="true"></span>' +
        '<span class="pname">' + p[1] + '</span>' +
        '<span class="pstate">' + (on ? "صلّيتها" : "لسه") + '</span>' +
        '</button>';
    }).join("");
    var done = PRAYERS.filter(function (p) { return marks[p[0]] === true; }).length;
    shell(rows +
      '<div class="pr-count">' + done + ' من ٥</div>' +
      '<div class="pr-msg" id="prmsg"></div>');
    app.querySelectorAll(".prow").forEach(function (b) {
      b.onclick = function () { toggle(b.getAttribute("data-k")); };
    });
    if (awarded) note("ok", "✅ الـ ٥٠ نقطة محسوبة النهاردة خلاص — النقاط بتتحسب مرة واحدة في اليوم.");
  }

  function note(kind, text) {
    var m = document.getElementById("prmsg");
    if (!m) return;
    m.className = "pr-msg " + kind;
    m.textContent = text;
  }

  function save() {
    if (!db || !UID) return Promise.resolve();
    var data = { marks: marks, date: date, updatedAt: Date.now() };
    return db.doc("users/" + UID + "/prayer/" + date).set(data, { merge: true }).catch(function () { });
  }

  function allDone() {
    return PRAYERS.every(function (p) { return marks[p[0]] === true; });
  }

  function toggle(k) {
    if (busy) return;
    marks[k] = marks[k] === true ? false : true;
    render();
    save();
    if (allDone() && !awarded) award();
  }

  function award() {
    if (busy || awarded || !auth || !auth.currentUser) return;
    busy = true;
    note("warn", "⏳ بنسجّل النقاط…");
    auth.currentUser.getIdToken().then(function (tok) {
      return fetch("/api/prayer-award", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: tok })
      });
    }).then(function (r) { return r.json(); }).then(function (d) {
      busy = false;
      if (d && d.awarded) {
        awarded = true;
        note("ok", "🎉 تم! اتضافت ٥٠ نقطة على لوحة أوائل المنصة" + (d.total != null ? " (مجموعك بقى " + d.total + ")" : "") + ". النقاط بتتحسب مرة واحدة كل يوم.");
      } else if (d && d.already) {
        awarded = true;
        note("ok", "✅ الـ ٥٠ نقطة محسوبة النهاردة خلاص — النقاط بتتحسب مرة واحدة في اليوم.");
      } else if (d && d.error === "incomplete") {
        note("warn", "لسه فيه فروض مش معلّمة. علّم الخمسة كلهم.");
      } else {
        note("warn", "تعذر تسجيل النقاط دلوقتي. جرّب تاني بعد شوية.");
      }
    }).catch(function () {
      busy = false;
      note("warn", "تعذر تسجيل النقاط دلوقتي. جرّب تاني بعد شوية.");
    });
  }

  function load() {
    date = cairoDate();
    marks = {}; awarded = false;
    render();
    if (!db || !UID) return;
    db.doc("users/" + UID + "/prayer/" + date).get().then(function (s) {
      if (s.exists) {
        var d = s.data() || {};
        marks = d.marks || {};
        awarded = d.awarded === true;
      }
      render();
      if (allDone() && !awarded) award();
    }).catch(function () { });
  }

  function boot(uid) {
    UID = uid;
    load();
    setInterval(function () {
      var t = cairoDate();
      if (t !== date) load();
    }, 60000);
  }

  function noUser() {
    date = cairoDate();
    shell('<div class="pr-hint" style="margin-top:6px">سجّل الدخول الأول من الصفحة الرئيسية عشان تقدر تعلّم صلواتك وتاخد النقاط.</div>');
  }

  try {
    if (typeof firebase === "undefined") { noUser(); return; }
    if (!firebase.apps.length) firebase.initializeApp(FBC);
    auth = firebase.auth();
    db = firebase.firestore();
    auth.onAuthStateChanged(function (u) {
      if (u) boot(u.uid);
      else noUser();
    });
  } catch (e) { noUser(); }
})();
