/* ===== econlab_sync.js — حفظ تقدّم «معمل الاقتصاد» على حساب الطالب =====
   المشكلة القديمة: كل التقدم والإجابات وحالة الشرائح كانت بتتحفظ في مفتاح واحد في المتصفح
   (econlab.progress.v1) مشترك بين كل الحسابات، فطالبين على نفس الموبايل بيكتبوا فوق بعض.

   الحل هنا:
   - المفتاح القديم econlab.progress.v1 مش بيتقرأ ولا بيتكتب خالص (مافيش استيراد لشغل مشترك لحساب حد).
   - محليًا: econlab.progress.v2.<uid> لكل حساب، و econlab.progress.v2.guest للي مش داخل بحساب.
   - سحابيًا: users/<uid>/lab/econ — قواعد Firestore الحالية بتسمح لصاحب الحساب يقرا ويكتب في users/<uid>/**.
   - الدمج وقت الدخول: الأحدث يفوز، والإجابات بتتدمج مفتاح بمفتاح فمافيش إجابة أحدث بتضيع.
   - شغل الزائر على نفس المتصفح: أول حساب يدخل بيلتقطه مرة واحدة والنسخة الزائرة بتتمسح، فحساب تاني مايورثهوش.
   - الأوفلاين: الكتابة المحلية فورية، ورفع السحابة مؤجل شوية وبيتحاول تاني، فالشغل ما بيضيعش لو النت قطع.
*/
(function () {
  "use strict";

  var FBC = {
    apiKey: "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE",
    authDomain: "ibrahim-38a8f.firebaseapp.com",
    projectId: "ibrahim-38a8f",
    storageBucket: "ibrahim-38a8f.firebasestorage.app",
    messagingSenderId: "952002782051",
    appId: "1:952002782051:web:77cf39cc589eee94912956"
  };

  var LEGACY = "econlab.progress.v1";       /* قديم ومشترك — مقروء ولا مكتوب */
  var K_GUEST = "econlab.progress.v2.guest";
  var K_UID = "econlab.progress.v2.";

  var uid = null, authx = null, dbx = null, cloudOK = false;
  var pending = null, timer = null, pushes = 0, lastErr = "";

  function keyFor(u) { return u ? (K_UID + u) : K_GUEST; }
  function readKey(k) {
    try {
      var raw = localStorage.getItem(k);
      if (!raw) return null;
      var o = JSON.parse(raw);
      return (o && typeof o === "object") ? o : null;
    } catch (e) { return null; }
  }
  function writeKey(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) { } }
  function delKey(k) { try { localStorage.removeItem(k); } catch (e) { } }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; } }

  /* دمج نسختين: nw هي الأحدث (بتفوز في المكان والمكانة وحالة الشرائح)، وإجابات القديم
     اللي مش موجودة في الأحدث بتتنقل، وإجابات الأحدث بتفوز لو نفس السؤال. */
  function merge(oldS, nw) {
    if (!oldS) return nw ? clone(nw) : null;
    if (!nw) return clone(oldS);
    var out = clone(nw);
    function mergeMap(a, b) {
      var r = {}, k;
      for (k in (a || {})) { if (Object.prototype.hasOwnProperty.call(a, k)) r[k] = a[k]; }
      for (k in (b || {})) { if (Object.prototype.hasOwnProperty.call(b, k)) r[k] = b[k]; }
      return r;
    }
    out.qa = mergeMap(oldS.qa, nw.qa);
    out.ta = mergeMap(oldS.ta, nw.ta);
    var tk = [], i;
    (oldS.tok || []).concat(nw.tok || []).forEach(function (x) { if (tk.indexOf(x) < 0) tk.push(x); });
    out.tok = tk;
    if (!out.nv && oldS.nv) out.nv = clone(oldS.nv);
    if ((!out.sk || !out.sk.length) && oldS.sk) out.sk = clone(oldS.sk);
    out.at = Math.max(+oldS.at || 0, +nw.at || 0);
    return out;
  }
  function mergeByTime(a, b) {
    if (!a) return b ? clone(b) : null;
    if (!b) return clone(a);
    return (+a.at || 0) <= (+b.at || 0) ? merge(a, b) : merge(b, a);
  }

  function docRef(u) { return dbx.doc("users/" + u + "/lab/econ"); }

  function pushNow(s) {
    if (!uid || !dbx || !s) return;
    var payload = clone(s) || {};
    payload.at = +payload.at || Date.now();
    payload.by = uid;
    pushes++;
    try {
      docRef(uid).set(payload).then(function () { cloudOK = true; lastErr = ""; })
        .catch(function (e) { cloudOK = false; lastErr = String((e && e.code) || e || "err"); });
    } catch (e) { cloudOK = false; lastErr = String((e && e.code) || e || "err"); }
  }
  function queue(s) {
    pending = s;
    if (timer) return;
    timer = setTimeout(function () {
      timer = null;
      var p = pending; pending = null;
      if (p) pushNow(p);
    }, 2500);
  }
  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (pending) { var p = pending; pending = null; pushNow(p); }
  }

  function loadSdk(cb) {
    var srcs = [
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
      "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"
    ];
    var left = srcs.length, failed = false;
    srcs.forEach(function (src) {
      var s = document.createElement("script");
      s.src = src; s.async = false;
      s.onload = function () { if (--left === 0 && !failed) cb(true); };
      s.onerror = function () { failed = true; cb(false); };
      (document.head || document.documentElement).appendChild(s);
    });
  }

  var api = {
    /* الحالة المحلية للحساب الحالي (أو الزائر قبل معرفة الحساب) */
    local: function () { return readKey(keyFor(uid)); },
    who: function () { return uid; },
    status: function () { return { uid: uid, cloud: cloudOK, pushes: pushes, err: lastErr }; },

    /* حفظ: محلي فورًا + رفع سحابي مؤجل (لو فيه حساب) */
    save: function (st) {
      var s = clone(st) || {};
      s.at = Date.now();
      s.by = uid || null;
      writeKey(keyFor(uid), s);
      if (uid) queue(s);
      return s;
    },

    /* مسح تقدم الحساب الحالي (محلي + سحابي) */
    clear: function () {
      if (timer) { clearTimeout(timer); timer = null; }
      pending = null;
      delKey(keyFor(uid));
      if (!uid) delKey(K_GUEST);
      if (uid && dbx) { try { docRef(uid).delete().catch(function () { }); } catch (e) { } }
    },

    /* جاهزية الهوية: بترجع الحالة المدمجة (أو null) بعد معرفة الحساب وسحب نسخته السحابية */
    ready: function (cb) {
      var done = false;
      function finish(st) {
        if (done) return;
        done = true;
        try { cb(st); } catch (e) { }
      }
      var guard = setTimeout(function () { finish(api.local()); }, 3000);
      loadSdk(function (ok) {
        if (!ok) { clearTimeout(guard); return finish(api.local()); }
        try { if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(FBC); } catch (e) { }
        try { authx = firebase.auth(); dbx = firebase.firestore(); }
        catch (e) { clearTimeout(guard); return finish(api.local()); }
        var settled = false;
        authx.onAuthStateChanged(function (u) {
          if (settled) return;
          settled = true;
          uid = u ? u.uid : null;
          if (!uid) { clearTimeout(guard); return finish(api.local()); }
          var loc = readKey(K_UID + uid);
          var guest = readKey(K_GUEST);
          docRef(uid).get().then(function (snap) {
            var cloud = (snap && snap.exists) ? snap.data() : null;
            var base = mergeByTime(loc, cloud);
            /* التقات شغل الزائر: مرة واحدة، وأول حساب يدخل بس */
            if (guest && guest.st && (!guest.by || guest.by === uid)) {
              base = mergeByTime(base, guest);
              delKey(K_GUEST);
            }
            if (base) {
              base.by = uid;
              writeKey(K_UID + uid, base);
              if (!cloud || (+base.at || 0) > (+(cloud && cloud.at) || 0)) pushNow(base);
            }
            clearTimeout(guard);
            finish(base);
          }).catch(function (e) {
            lastErr = String((e && e.code) || e || "err");
            clearTimeout(guard);
            finish(loc);
          });
        }, function () { clearTimeout(guard); finish(api.local()); });
      });
    }
  };

  window.addEventListener("pagehide", flush);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(); });
  window.LabStore = api;
})();
