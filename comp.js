/* ===== comp.js: المسابقات — امتحان بوقت محدد (اختياري + مقالي) =====
   الفكرة: المسابقة بتتحط بوقت بداية ونهاية. الطالب يدخل في الوقت بس، وله مؤقت خاص.
   الاختياري بيتصحح فورًا، والمقالي بالذكاء الاصطناعي (api/comp-grade) ولو فشل تصحيح بالكلمات المفتاحية.
   الترتيب بالدرجة ثم بالسرعة. لوحة العشرة الأوائل بتظهر للطلبة بعد انتهاء الوقت بمدة (boardDelayMin، افتراضي 120 دقيقة)،
   وقبل كده المشرف بس هو اللي يشوف النتايج.
   البيانات: comp/{examId}/entries/{uid} لرد كل طالب، comp/{examId}/board/{uid} لسطر الترتيب. أسئلة المسابقات في comp_exams.js.
   للاختبارات: لو window.__COMP_ADAPTER متعرّف بيستخدمه بدل Firebase. */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const E = t => (typeof esc === "function" ? esc(t) : String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  let CLEAN = [];
  function clean() { CLEAN.forEach(f => { try { f(); } catch (e) { } }); CLEAN = []; }
  try { window.__examOpen = false; } catch (e) { }
  const P = (h, back) => { clean(); return (typeof page === "function" ? page(h, back) : (document.getElementById("app").innerHTML = '<div class="card">' + h + "</div>")); };
  const T = m => (typeof toast === "function" ? toast(m) : alert(m));
  const LET = ["أ", "ب", "ج", "د", "هـ", "و"];
  const MIN = 60000;
  const TEACHER_UID = "4BXhCsDBgfXiZL9Oq0PrDURR04x2";
  /* ستايل بسيط لعناصر الإدخال اللي مش متنسقة في style.css */
  try {
    const st = document.createElement("style");
    st.textContent = "input[type=datetime-local]{width:100%;box-sizing:border-box;padding:11px;font-size:15px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font-family:inherit;margin:6px 0 10px}" +
      ".cp-row{display:flex;align-items:center;gap:8px;padding:10px;border:1px solid var(--line);border-radius:12px;margin-top:8px}" +
      ".cp-row .nm{flex:1;min-width:0;font-weight:bold;line-height:1.45;overflow-wrap:anywhere}" +
      ".cp-row .tb{white-space:nowrap;font-size:13px;padding:7px 9px}" +
      ".cp-wm{position:fixed;inset:0;pointer-events:none;z-index:9;overflow:hidden;opacity:.12}" +
      ".cp-wm i{position:absolute;inset:-60%;display:grid;grid-template-columns:repeat(2,1fr);gap:34px 10px;transform:rotate(-24deg);font-size:12px;font-weight:bold;font-style:normal;color:var(--pri);white-space:nowrap;animation:cpwm 22s linear infinite}" +
      "@keyframes cpwm{from{transform:rotate(-24deg) translateY(0)}to{transform:rotate(-24deg) translateY(-30%)}}" +
      ".cp-hide{position:fixed;inset:0;background:rgba(10,20,16,.92);color:#fff;z-index:40;display:none;align-items:center;justify-content:center;text-align:center;padding:26px;font-weight:bold;line-height:2}" +
      ".cp-sec{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
      ".cp-sec input,.cp-sec textarea{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}" +
      ".cp-ai{font-size:12.5px;font-weight:normal;line-height:1.5;color:var(--mut);margin:3px 0 6px}" +
      ".cp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
      "@media print{#app,.cp-wm{display:none!important}body::after{content:'طباعة أسئلة المسابقة غير مسموح بها';font-size:22px}}";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) { }

  /* ---------- طبقة البيانات ---------- */
  const real = {
    uid() { try { return typeof UID !== "undefined" && UID ? UID : null; } catch (e) { return null; } },
    name() { try { return (typeof user !== "undefined" && user) || "طالب"; } catch (e) { return "طالب"; } },
    ok() { try { return typeof db !== "undefined" && !!db && !!UID; } catch (e) { return false; } },
    async list() {
      // المسابقات بتيجي من ملف comp_exams.js في الريبو (بنشرها إحنا)، وأي مستندات في comp/ لو موجودة بتتضاف.
      const local = (window.COMP_EXAMS || []).map(x => Object.assign({}, x));
      let remote = [];
      try { const sn = await db.collection("comp").get(); remote = sn.docs.map(d => Object.assign({ id: d.id }, d.data())); } catch (e) { remote = []; }
      return local.concat(remote);
    },
    /* امتحان المسابقة من السيرفر: الأسئلة من comp_q (بعد وقت البداية بوقت السيرفر)، وامتحان التجربة من comp_test/{هاش الكود} */
    async questions(ex) {
      const d = await db.doc(ex.test ? "comp_test/" + ex.hash : "comp_q/" + ex.id).get();
      if (!d.exists) throw { code: "not-found" };
      return d.data().questions || [];
    },
    photoPath(id, i) {
      if (PRACT && PRACT.id === id) return "users/" + UID + "/practicephotos/" + id + "_" + PRACT.att + "_" + i;
      const t = String(id).indexOf("T:") === 0;
      return t ? "comp_test/" + id.slice(2) + "/entries/" + UID + "_" + (window.__cpTestAtt || (window.__cpTestAtt = Date.now())) + "/photos/" + i : "comp/" + id + "/entries/" + UID + "/photos/" + i;
    },
    async savePhoto(id, i, dataUrl) { await db.doc(this.photoPath(id, i)).set({ dataUrl: dataUrl, savedAt: Date.now() }); },
    async loadPhotos(id) {
      const base = this.photoPath(id, 0).replace(/\/0$/, "");
      const s = await db.collection(base).get(), o = {};
      s.docs.forEach(d => { const u = (d.data() || {}).dataUrl; if (u) o[d.id] = u; });
      return o;
    },
    async testDoc(hash) { const d = await db.doc("comp_test/" + hash).get(); return d.exists ? d.data() : null; },
    async myResult(id) { const d = await db.doc("comp/" + id + "/results/" + UID).get(); return d.exists ? d.data() : null; },
    async myEntry(id) {
      if (!UID) return null;
      if (PRACT && PRACT.id === id) return null; /* كل محاولة تدريب جديدة من الأول */
      if (String(id).indexOf("T:") === 0) {
        const att = window.__cpTestAtt;
        if (!att) return null;
        const d = await db.doc("comp_test/" + id.slice(2) + "/entries/" + UID + "_" + att).get();
        return d.exists ? d.data() : null;
      }
      const d = await db.doc("comp/" + id + "/entries/" + UID).get();
      return d.exists ? d.data() : null;
    },
    async saveEntry(id, e) {
      if (PRACT && PRACT.id === id) { await db.doc("users/" + UID + "/practice/" + id + "_" + PRACT.att).set(e, { merge: true }); return; }
      if (String(id).indexOf("T:") === 0) { await db.doc("comp_test/" + id.slice(2) + "/entries/" + UID + "_" + (window.__cpTestAtt || (window.__cpTestAtt = Date.now()))).set(e, { merge: true }); return; }
      await db.doc("comp/" + id + "/entries/" + UID).set(e, { merge: true });
    },
    async allEntries(id) {
      const s = await db.collection("comp/" + id + "/entries").get();
      return s.docs.map(d => d.data());
    },
    async saveBoard(id, row) { if (PRACT) return; /* محاولة التدريب مش بتتحسب في الترتيب */ await db.doc("comp/" + id + "/board/" + UID).set(row, { merge: true }); },
    async boardRows(id) {
      const s = await db.collection("comp/" + id + "/board").get();
      return s.docs.map(d => d.data());
    },
  };
  const A = () => window.__COMP_ADAPTER || real;
  /* وضع التدريب: محاولة على نفس أسئلة المسابقة بعد ما تقفل، بتتحفظ في مساحة الطالب (users/{uid}/practice) — مش في comp */
  let PRACT = null;

  /* ---------- أدوات ---------- */
  /* وقت موثوق: فرق الساعة بين جهاز الطالب وسيرفر الموقع (من ترويسة Date)، فتغيير ساعة الجهاز مايقدّمش ولا يأخّر العدّاد */
  let OFF = 0;
  (async function () {
    try {
      const t0 = Date.now();
      const r = await fetch(location.pathname + "?_t=" + t0, { method: "HEAD", cache: "no-store" });
      const t1 = Date.now(), d = r.headers.get("date");
      if (d) { const sv = new Date(d).getTime(); if (sv > 0) OFF = Math.round(sv - (t0 + t1) / 2); }
    } catch (e) { }
  })();
  const now = () => Date.now() + OFF;

  /* ---------- جلسة نشطة: بنحفظها في المتصفح عشان لو الصفحة اتعملهلها reload أو الموبايل قفل التاب
     (بيحصل كتير لما تفتح الكاميرا) الطالب يرجع لنفس الامتحان بنفس الوقت المتبقي ---------- */
  const ACT_KEY = "cp_act";
  const actSave = o => { try { localStorage.setItem(ACT_KEY, JSON.stringify(o)); } catch (e) { } };
  const actGet = () => { try { const s = localStorage.getItem(ACT_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } };
  const actClear = () => { try { localStorage.removeItem(ACT_KEY); } catch (e) { } };
  function fmtLeft(ms) {
    if (ms < 0) ms = 0;
    const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
    if (d > 0) return d + " يوم " + h + " س";
    if (h > 0) return h + " س " + String(m).padStart(2, "0") + " د";
    return m + ":" + String(ss).padStart(2, "0");
  }
  function fmtClock(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  function fmtWhen(t) {
    try {
      const d = new Date(t);
      return d.toLocaleString("ar-EG", { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
    } catch (e) { return new Date(t).toLocaleString(); }
  }
  function fmtDur(sec) {
    sec = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + " د " + String(s).padStart(2, "0") + " ث";
  }
  function totalPoints(ex) { if (+ex.totalPts > 0) return +ex.totalPts; return (ex.questions || []).reduce((a, q) => a + (+q.p || 1), 0); }
  function statusOf(ex) {
    const t = now();
    if (t < ex.startAt) return "soon";
    if (t <= ex.endAt) return "open";
    return "closed";
  }
  function statusText(ex) {
    const t = now(), st = statusOf(ex);
    if (st === "soon") return "تبدأ بعد " + fmtLeft(ex.startAt - t);
    if (st === "open") return ex.srv ? "مفتوحة الآن · آخر دخول بعد " + fmtLeft(ex.endAt - t) : "مفتوحة الآن · تقفل بعد " + fmtLeft(ex.endAt - t);
    return "خلصت " + fmtWhen(ex.endAt);
  }
  function boardOpen(ex) { return now() > (+ex.endAt || 0) + (ex.boardDelayMin == null ? 120 : +ex.boardDelayMin) * MIN; }
  function boardAt(ex) { return (+ex.endAt || 0) + (ex.boardDelayMin == null ? 120 : +ex.boardDelayMin) * MIN; }
  function rank(entries) {
    return entries.slice().sort((a, b) => (+b.total || 0) - (+a.total || 0) || (+a.timeSec || 1e9) - (+b.timeSec || 1e9) || String(a.name || "").localeCompare(String(b.name || ""), "ar"));
  }

  /* ---------- شاشة القائمة ---------- */
  /* عدّاد تنازلي لبداية المسابقة (window.COMP_COUNTDOWN = {title, startAt}) في صفحة المسابقات */
  let cdT = null;
  function cdInit() {
    if (cdT) { clearInterval(cdT); cdT = null; }
    const c = window.COMP_COUNTDOWN, el = document.getElementById("cp-cd");
    if (!c || !el || !(+c.startAt > 0)) return;
    if (now() >= +c.startAt) { el.innerHTML = ""; return; }
    const cell = (id, l) => '<div style="flex:1;background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:8px 2px"><div id="' + id + '" style="font-size:26px;font-weight:bold;color:var(--pri)">0</div><div style="font-size:12px;color:var(--mut)">' + l + '</div></div>';
    el.innerHTML = '<div class="q" style="text-align:center;border:2px solid #dc2626;margin:0 0 10px"><b>' + E(c.title || "المسابقة") + ' تبدأ بعد</b>' +
      '<div style="display:flex;gap:6px;margin-top:8px;direction:rtl">' + cell("cd-d", "يوم") + cell("cd-h", "ساعة") + cell("cd-m", "دقيقة") + cell("cd-s", "ثانية") + '</div>' +
      '<div class="msg" style="margin:8px 0 0">' + E(fmtWhen(+c.startAt)) + ' · الامتحان بيفتح لوحده أول ما العدّاد يوصل للصفر</div></div>';
    const set = (id, v) => { const x = document.getElementById(id); if (x) x.textContent = String(v); };
    const tk = () => {
      const left = Math.max(0, +c.startAt - now()), t = Math.floor(left / 1000);
      set("cd-d", Math.floor(t / 86400)); set("cd-h", Math.floor(t % 86400 / 3600)); set("cd-m", Math.floor(t % 3600 / 60)); set("cd-s", t % 60);
      if (left <= 0) { clearInterval(cdT); cdT = null; if (document.getElementById("cp-cd")) open(); }
    };
    tk(); cdT = setInterval(tk, 500);
    CLEAN.push(() => { if (cdT) { clearInterval(cdT); cdT = null; } });
  }
  async function open() {
    P('<h2>🏆 المسابقات</h2><button class="btn alt" id="cp-myres" style="margin-bottom:10px">🏅 نتيجتي ودرجاتي</button><p class="msg" style="margin:0 0 8px">امتحان بوقت محدد: تدخل في الوقت بس، ولك مؤقت خاص، والترتيب بالدرجة ثم السرعة.</p><div id="cp-cd"></div><div class="list" id="cp-list"><div class="empty">جاري التحميل…</div></div><details style="margin-top:14px"><summary class="msg">عندك كود تجربة؟</summary><input type="text" id="cp-code" dir="ltr" placeholder="الكود" autocomplete="off" style="margin:8px 0"><button class="btn alt" id="cp-code-go">ادخل بالكود</button></details>', () => { if (typeof subjects === "function") subjects(); });
    cdInit();
    const mr = document.getElementById("cp-myres");
    if (mr) mr.onclick = () => myResults();
    const cg = document.getElementById("cp-code-go");
    if (cg) cg.onclick = () => codeEnter(document.getElementById("cp-code").value);
    const box = document.getElementById("cp-list");
    if (!A().ok()) { box.innerHTML = '<div class="empty">سجّل دخولك الأول عشان تشوف المسابقات.</div>'; return; }
    try {
      const all = await A().list();
      const exs = all.filter(x => x && x.published !== false).sort((a, b) => (+a.startAt || 0) - (+b.startAt || 0));
      if (!exs.length) { box.innerHTML = '<div class="empty">لا توجد مسابقات منشورة حاليًا.</div>'; return; }
      box.innerHTML = exs.map((ex, i) => {
        const st = statusOf(ex), pts = totalPoints(ex);
        const n = +ex.nQ || (ex.questions || []).length;
        return '<button class="opt cp-x" data-i="' + i + '"><span>' + (st === "open" ? "🟢" : st === "soon" ? "⏳" : "🏁") + '</span>' + E(ex.title || "مسابقة") +
          '<small>' + E(statusText(ex)) + '<br>' + n + ' سؤال · ' + pts + ' درجة · ' + (+ex.durMin || 0) + ' دقيقة</small></button>' +
          (st !== "open" && ex.srv && !ex.test ? '<button class="btn cp-prac" data-i="' + i + '" style="margin:0 0 12px">🎯 تدريب على نفس الأسئلة (مش محسوب)</button>' : '') +
          (A().uid() === TEACHER_UID ? '<button class="btn alt cp-rv" data-i="' + i + '" style="margin:0 0 12px">🚩 مراجعة المقالي والغش</button>' : '');
      }).join("");
      box.querySelectorAll(".cp-x").forEach((b, i) => b.onclick = () => enter(exs[i]));
      box.querySelectorAll(".cp-prac").forEach(b => b.onclick = () => startPractice(exs[+b.dataset.i]));
      box.querySelectorAll(".cp-rv").forEach((b, i) => b.onclick = () => review(exs[i]));
    } catch (e) { box.innerHTML = '<div class="empty">تعذر تحميل المسابقات (' + E(e && e.code || "خطأ") + '). جرّب تحديث الصفحة.</div>'; }
  }

  /* ---------- كود التجربة: الكود بيتحول لهاش SHA-256 ومعرفة الهاش هي اللي بتفتح مستند التجربة ---------- */
  async function codeEnter(raw) {
    const code = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 8) return T("اكتب الكود كامل");
    if (!A().ok()) return T("سجّل دخولك الأول");
    let hash;
    try {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code));
      hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
    } catch (e) { return T("المتصفح مش بيدعم الكود ده"); }
    let d = null;
    try { d = await A().testDoc(hash); } catch (e) { d = null; }
    if (!d) return T("الكود غلط");
    const n = now();
    enter({ id: "T:" + hash, hash, test: true, srv: true, title: (d.title || "مسابقة") + " (تجربة)", subject: d.subject || "", startAt: n - 1000, endAt: n + 86400000, durMin: +d.durMin || 60, questions: d.questions || [], nQ: (d.questions || []).length, totalPts: 0 });
  }
  /* ضغط الصورة في المتصفح: أقصى بعد 1400px ثم جودة JPEG، والحد 550 ألف حرف عشان يدخل في حد القواعد (600 ألف) */
  function compressImage(file) {
    return new Promise(async (res, rej) => {
      let src = null, w = 0, h = 0, bmp = null;
      /* الصور من موبايل بتبقى كبيرة (12 ميجا بكسل = ذاكرة ضخمة). createImageBitmap بيصغّرها وهي بتتفك،
         فمش بنحمّل الصورة كاملة في الذاكرة وده اللي بيخلي أندرويد يقفل التاب. لو المتصفح مش داعم بنرجع للطريقة القديمة. */
      let cib = typeof createImageBitmap === "function";
      try {
        if (cib) {
          /* بنفك الصورة على المقاس النهائي على طول (1200px) عشان مفيش لحظة بنشيل فيها صورة 12 ميجا بكسل في الذاكرة.
             لو فشلت (ذاكرة قليلة) بنجرب 600px. لو فشلت برضه بنرفض برسالة واضحة بدل ما نعمل decode كامل ونجازف بقفل التاب. */
          try { bmp = await createImageBitmap(file, { resizeWidth: 1200, resizeHeight: 1200, resizeQuality: "medium" }); }
          catch (e1) { try { bmp = await createImageBitmap(file, { resizeWidth: 600, resizeHeight: 600, resizeQuality: "low" }); } catch (e2) { bmp = null; } }
          if (!bmp) return rej({ code: "oom" });
          src = bmp; w = bmp.width; h = bmp.height;
        }
      } catch (e) { src = null; if (cib) return rej({ code: "oom" }); }
      if (!src) {
        try {
          src = await new Promise((r2, j2) => {
            const url = URL.createObjectURL(file), img = new Image();
            img.onload = () => { URL.revokeObjectURL(url); r2(img); };
            img.onerror = () => { URL.revokeObjectURL(url); j2(new Error("img")); };
            img.src = url;
          });
          w = src.naturalWidth || src.width; h = src.naturalHeight || src.height;
        } catch (e) { return rej(e); }
      }
      try {
        let max = 1200, q = 0.5, out = "";
        for (let k = 0; k < 6; k++) {
          const r = Math.min(1, max / Math.max(w, h));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r));
          const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
          out = c.toDataURL("image/jpeg", q);
          c.width = 0; c.height = 0;
          if (out.length <= 280000) break;
          q = Math.max(0.32, q - 0.08); max = Math.round(max * 0.85);
        }
        if (out.length > 560000) return rej({ code: "too-big" });
        res(out);
      } catch (e) { rej(e); }
      finally { try { if (bmp && bmp.close) bmp.close(); } catch (e) { } }
    });
  }
  /* فحص جودة محلي قبل الرفع: حجم + إضاءة + حدة. بيرجّع نص تحذير أو "" وبيحذّر بس، ما بيمنعش. */
  function photoQuality(dataUrl) {
    return new Promise(res => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const n = 220, c = document.createElement("canvas");
            c.width = n; c.height = Math.max(1, Math.round(n * img.height / Math.max(1, img.width)));
            const g = c.getContext("2d"); g.drawImage(img, 0, 0, c.width, c.height);
            const px = g.getImageData(0, 0, c.width, c.height).data;
            const N = c.width * c.height, gray = new Float32Array(N);
            let sum = 0;
            for (let i = 0, k = 0; i < px.length; i += 4, k++) { const v = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; gray[k] = v; sum += v; }
            const mean = sum / N;
            let ls = 0, lq = 0, cnt = 0;
            for (let y = 1; y < c.height - 1; y++) for (let x = 1; x < c.width - 1; x++) {
              const k = y * c.width + x;
              const l = 4 * gray[k] - gray[k - 1] - gray[k + 1] - gray[k - c.width] - gray[k + c.width];
              ls += l; lq += l * l; cnt++;
            }
            const lvar = cnt ? (lq / cnt) - Math.pow(ls / cnt, 2) : 0;
            c.width = 0; c.height = 0;
            const bad = [];
            if (dataUrl.length < 70000) bad.push("الصورة صغيرة أو مش مفصلة");
            if (mean < 50) bad.push("الإضاءة ضعيفة");
            if (mean > 220) bad.push("الصورة فاتحة أوي");
            if (lvar < 35) bad.push("الصورة مش واضحة");
            res(bad.length ? bad.join(" · ") : "");
          } catch (e) { res(""); }
        };
        img.onerror = () => res("");
        img.src = dataUrl;
      } catch (e) { res(""); }
    });
  }

  /* نسخة محسّنة للقراءة بس (مش بنلمس الأصل المحفوظ): تدرّج رمادي + توسيع التباين + تكبير لو الكتابة صغيرة */
  function prepForGrade(dataUrl) {
    return new Promise(res => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const long = Math.max(img.width, img.height);
            const scale = long < 1400 ? Math.min(2.2, 1600 / Math.max(1, long)) : Math.min(1, 1600 / long);
            const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
            const c = document.createElement("canvas"); c.width = w; c.height = h;
            const g = c.getContext("2d"); g.drawImage(img, 0, 0, w, h);
            const id = g.getImageData(0, 0, w, h), px = id.data;
            let lo = 255, hi = 0;
            for (let i = 0; i < px.length; i += 4) { const v = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]; if (v < lo) lo = v; if (v > hi) hi = v; }
            const rng = Math.max(1, hi - lo);
            for (let i = 0; i < px.length; i += 4) {
              const v = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
              let o = (v - lo) * 255 / rng;
              o = Math.max(0, Math.min(255, (o - 128) * 1.18 + 128));
              px[i] = px[i + 1] = px[i + 2] = o;
            }
            g.putImageData(id, 0, 0);
            const out = c.toDataURL("image/jpeg", 0.72);
            c.width = 0; c.height = 0;
            res(out);
          } catch (e) { res(dataUrl); }
        };
        img.onerror = () => res(dataUrl);
        img.src = dataUrl;
      } catch (e) { res(dataUrl); }
    });
  }

  async function showPending(ex, entry) {
    stopTick();
    actClear();
    let res = null;
    if (!ex.test) { try { res = await A().myResult(ex.id); } catch (e) { res = null; } }
    /* تصحيح تلقائي: محاولة وقتها خلص من غير تسليم، أو اتسلّمت ولسه مفيش نتيجة معتمدة */
    const expiredOpen = !!(entry && entry.status === "open" && ex.srv && !ex.test && now() > (+entry.deadline || 0) && now() > (+ex.endAt || 0));
    const needLate = expiredOpen;
    if (!ex.test && (expiredOpen || (entry && entry.status === "submitted" && !res))) {
      const got = await autoGrade(ex);
      if (got) return showLateResult(ex, got);
    }
    P('<h2>' + E(ex.title || "مسابقة") + '</h2>' + (res ?
      '<div class="score"><span dir="ltr">' + (+res.total || 0) + " / " + (+res.max || totalPoints(ex)) + '</span></div><div class="msg" style="margin:0 0 8px;color:var(--ink)">اختياري ' + (+res.mcqScore || 0) + ' · مقالي ' + (+res.essayScore || 0) + '</div>' :
      '<div class="q" style="text-align:right"><p><b>تم تسليم إجاباتك ✅</b></p><p>' + (ex.test ? 'ده امتحان تجربة، مفيش تصحيح ولا درجة.' : 'النتيجة بتظهر هنا بعد ما المدرّس يراجع التصحيح ويعتمدها. ادخل الصفحة دي تاني بعد الإعلان.') + '</p></div>') +
      (needLate ? '<button class="btn" id="cp-late">📊 جرّب تصحيح محاولتي تاني</button><div class="msg" style="margin:6px 0 8px">محاولتك ما اتسلمتش في وقتها، والتصحيح التلقائي ما كملش دلوقتي — دوس الزرار وجرّب تاني.</div>' : '') +
      (ex.srv && !ex.test && now() > (+ex.endAt || 0) ? '<button class="btn" id="cp-prac2">🎯 تدريب على نفس الأسئلة (مش محسوب)</button><div class="msg" style="margin:6px 0 8px">التدريب مش بيتحسب في المسابقة ولا في الترتيب.</div>' : '') +
      '<button class="btn alt" id="cp-bk3">رجوع للمسابقات</button>', () => open());
    const p2 = document.getElementById("cp-prac2");
    if (p2) p2.onclick = () => startPractice(ex);
    const lt = document.getElementById("cp-late");
    if (lt) lt.onclick = () => lateGrade(ex, entry);
    document.getElementById("cp-bk3").onclick = () => open();
  }

  /* ---------- تصحيح متأخر: محاولة وقتها خلص من غير تسليم ----------
     الإجابات محفوظة في المحاولة، والسيرفر بيصححها من comp_key (الإجابات الصح مش بتنزل للمتصفح).
     مفيش أي كتابة في comp: المحاولة دي مش بتتحسب في المسابقة ولا في لوحة الأوائل. */
  /* التصحيح التلقائي: بنسأل السيرفر يصحح المحاولة (اختياري + مقالي) ويرجّع النتيجة.
     السيرفر بيحفظها في مساحة الطالب، فمش بتتصحح مرتين، وبنكاشها في الجلسة كمان. */
  async function autoGrade(ex) {
    try {
      const c = sessionStorage.getItem("cl_" + ex.id);
      if (c) { const o = JSON.parse(c); if (o && o.examId === ex.id) return o; }
    } catch (e) { }
    let tok = "";
    try { tok = (typeof auth !== "undefined" && auth.currentUser) ? await auth.currentUser.getIdToken() : ""; } catch (e) { tok = ""; }
    if (!tok) return null;
    let r = null;
    try {
      const resp = await fetch("/api/comp-practice", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "late", idToken: tok, examId: ex.id })
      });
      r = await resp.json();
    } catch (e) { r = null; }
    if (r && r.ok && r.result) {
      try { sessionStorage.setItem("cl_" + ex.id, JSON.stringify(r.result)); } catch (e) { }
      return r.result;
    }
    return null;
  }

  async function lateGrade(ex) {
    P('<h2>جاري تصحيح محاولتك…</h2><div class="empty">متقفلش الصفحة</div>', null);
    try { sessionStorage.removeItem("cl_" + ex.id); } catch (e) { }
    const got = await autoGrade(ex);
    if (got) return showLateResult(ex, got);
    return T("تعذر تصحيح المحاولة دلوقتي. جرّب تاني بعد شوية.");
  }

  async function showLateResult(ex, res) {
    stopTick();
    let qs = (ex.questions || []).slice();
    if (!qs.length) { try { qs = await A().questions(ex); } catch (e) { qs = []; } }
    const per = {};
    (res.per || []).forEach(x => { per[+x.i] = x; });
    P('<h2>نتيجتك: ' + E(ex.title || "المسابقة") + '</h2>' +
      '<div class="msg" style="margin:0 0 8px;font-weight:700">📊 دي محاولتك اللي ما اتسلمتش في وقتها — اتصححت من الإجابات المحفوظة. مش محسوبة في المسابقة ولا في لوحة الأوائل.</div>' +
      '<div class="score"><span dir="ltr">' + (+res.total || 0) + " / " + (+res.max || totalPoints(ex)) + '</span></div>' +
      '<div class="msg" style="margin:0 0 8px;color:var(--ink)">اختياري ' + (+res.mcqScore || 0) + ' · مقالي ' + (+res.essayScore || 0) + ' · ' + (+res.answered || 0) + ' إجابة محفوظة</div>' +
      (res.review ? '<div class="msg" style="margin:0 0 8px">جزء من إجاباتك المقالية محتاج مراجعة المدرّس، والدرجة النهائية بتتحدد بعدها.</div>' : '') +
      qs.map((q, i) => {
        const g = per[i] || {};
        if (q.t === "essay") return '<div class="q"><b>' + (i + 1) + '. ' + E(q.q) + '</b>' +
          '<div class="msg" style="margin:4px 0 0;color:var(--ink)">الدرجة: ' + (+g.score || 0) + ' من ' + (+q.p || 1) + '</div>' +
          (g.note ? '<div class="msg" style="margin:2px 0 0">' + E(g.note) + '</div>' : '') +
          '<details style="margin-top:6px"><summary>إجابتك</summary><div style="white-space:pre-wrap;font-size:14px">' + E(String(g.mine || "—")) + '</div></details>' +
          (g.model ? '<details style="margin-top:6px"><summary>الإجابة النموذجية</summary><div style="white-space:pre-wrap;font-size:14px">' + E(g.model) + '</div></details>' : '') + '</div>';
        const mine = g.mine, corr = g.corr;
        return '<div class="q"><b>' + (i + 1) + '. ' + E(q.q) + '</b>' +
          (q.o || []).map((o, j) => '<label class="' + (corr != null && +j === corr ? "ok" : (mine === j && corr != null ? "bad" : "")) + '">' + LET[j] + ') ' + E(o) + (corr != null && +j === corr ? ' ✓' : '') + (mine === j && corr != null && +j !== corr ? ' ✗ (إجابتك)' : (mine === j ? ' (إجابتك)' : '')) + '</label>').join("") +
          (g.ex ? '<div class="msg" style="margin:6px 0 0">التفسير: ' + E(g.ex) + '</div>' : '') + '</div>';
      }).join("") +
      '<button class="btn alt" id="cp-bk5">رجوع للمسابقات</button>', () => open());
    document.getElementById("cp-bk5").onclick = () => open();
  }

  /* ---------- الدخول ---------- */
  async function enter(ex) {
    PRACT = null;
    let entry = null;
    try { entry = await A().myEntry(ex.id); } catch (e) { entry = null; }
    if (ex.srv) {
      if (entry && (entry.status === "submitted" || (entry.status === "open" && now() > (+entry.deadline || 0)))) return showPending(ex, entry);
      if (entry && entry.status === "open") {
        try { ex.questions = await A().questions(ex); } catch (e) { return T("تعذر تحميل الأسئلة (" + (e && e.code || "خطأ") + ")"); }
        return run(ex, entry);
      }
    }
    if (entry && entry.status === "submitted") return showResult(ex, entry);
    if (entry && entry.status === "open") return run(ex, entry);
    const st = statusOf(ex);
    P('<h2>' + E(ex.title || "مسابقة") + '</h2>' +
      '<div class="msg" style="margin:0 0 8px;color:var(--ink)">' + E(ex.subject || "") + ' · ' + (+ex.nQ || (ex.questions || []).length) + ' سؤال · ' + totalPoints(ex) + ' درجة</div>' +
      '<div class="q" style="text-align:right">' +
      (ex.test ? '' : ex.srv ? '<p><b>الوقت:</b> الدخول من ' + E(fmtWhen(ex.startAt)) + ' لحد منتصف الليل (آخر دخول)</p>' : '<p><b>الوقت:</b> من ' + E(fmtWhen(ex.startAt)) + ' إلى ' + E(fmtWhen(ex.endAt)) + '</p>') +
      '<p><b>مدة الامتحان لك:</b> ' + (+ex.durMin || 0) + ' دقيقة من لحظة ما تبدأ' + (ex.srv ? '.' : ' (أو لحد ما وقت المسابقة يخلص، الأقرب).') + '</p>' +
      (ex.srv ? '<ul style="line-height:1.9;padding-inline-start:20px"><li>إجابة واحدة لكل سؤال، وإجاباتك بتتحفظ تلقائيًا. بعد التسليم مفيش رجوع.</li><li>محاولة واحدة بس.</li><li>لو الوقت خلص بيتسلّم اللي كتبته تلقائي.</li>' + (ex.test ? '<li>ده امتحان تجربة: مفيش تصحيح ولا درجة.</li>' : '<li>النتيجة (الدرجة بس) بتظهر بعد ما المدرّس يراجعها ويعتمدها.</li>') + '</ul></div>' :
      '<ul style="line-height:1.9;padding-inline-start:20px"><li>الاختياري بيتصحح فورًا، والمقالي بيتصحح بالذكاء الاصطناعي.</li><li>الترتيب: الدرجة الأعلى، ولو تساوت الدرجات الأسرع.</li><li>لو الوقت خلص بيتسلّم اللي كتبته تلقائي.</li><li>الترتيب بينزل للطلبة بعد انتهاء المسابقة بـ ' + (+ex.boardDelayMin == null ? 120 : +ex.boardDelayMin) + ' دقيقة.</li></ul></div>') +
      (st === "open" ? '<button class="btn" id="cp-go">ابدأ المسابقة</button>' :
        st === "soon" ? '<div class="empty">المسابقة تبدأ بعد ' + fmtLeft(ex.startAt - now()) + '.</div>' :
          '<div class="empty">وقت المسابقة انتهى.</div>' + (ex.srv && !ex.test ? '<button class="btn" id="cp-prac">🎯 تدريب على نفس الأسئلة (مش محسوب)</button><div class="msg" style="margin:6px 0 8px">التدريب مش بيتحسب في المسابقة ولا في الترتيب.</div>' : '') + '<button class="btn alt" id="cp-bd">الترتيب</button>') +
      '<button class="btn alt" id="cp-bk">رجوع</button>', () => open());
    const go = document.getElementById("cp-go");
    if (go) go.onclick = () => start(ex);
    const bd = document.getElementById("cp-bd");
    if (bd) bd.onclick = () => board(ex);
    const pbtn = document.getElementById("cp-prac");
    if (pbtn) pbtn.onclick = () => startPractice(ex);
    document.getElementById("cp-bk").onclick = () => open();
  }

  /* ---------- وضع التدريب (بعد ما المسابقة تقفل) ---------- */
  async function startPractice(ex) {
    if (!A().uid()) return T("سجّل الدخول الأول.");
    try {
      const h = await fetch("/api/comp-practice", { method: "GET" });
      const j = await h.json();
      if (!j || !j.ready) return T("التدريب مش متاح دلوقتي — جرّب بعد شوية.");
    } catch (e) { return T("التدريب مش متاح دلوقتي — جرّب بعد شوية."); }
    if (!confirm("دي محاولة تدريب: نفس أسئلة المسابقة والوقت، وبتتصحح فورًا، ومش بتتحسب في المسابقة ولا في الترتيب. نبدأ؟")) return;
    let qs;
    try { qs = await A().questions(ex); } catch (e) { return T("تعذر تحميل الأسئلة (" + (e && e.code || "خطأ") + ")"); }
    if (!qs || !qs.length) return T("مفيش أسئلة متاحة للتدريب دلوقتي.");
    const att = Date.now();
    PRACT = { id: ex.id, att: att };
    const startedAt = now();
    const pex = Object.assign({}, ex, { practice: true, srv: false, test: false, questions: qs, startAt: startedAt - 1000, endAt: startedAt + ((+ex.durMin || 60) + 60) * MIN });
    const entry = { uid: A().uid(), name: A().name(), startedAt: startedAt, deadline: startedAt + (+ex.durMin || 0) * MIN, submittedAt: null, status: "open", mcq: {}, essay: {}, mcqScore: 0, essayScore: 0, total: 0, timeSec: 0 };
    run(pex, entry);
  }

  async function submitPractice(ex, entry, ans, es, sec) {
    stopTick();
    P('<h2>جاري تصحيح التدريب…</h2><div class="empty">متقفلش الصفحة</div>', null);
    let tok = "";
    try { tok = (typeof auth !== "undefined" && auth.currentUser) ? await auth.currentUser.getIdToken() : ""; } catch (e) { tok = ""; }
    if (!tok) return T("سجّل الدخول الأول عشان تتصحح محاولة التدريب.");
    const timeSec = Math.max(0, Math.round((now() - (+entry.startedAt || now())) / 1000));
    let r = null;
    try {
      const resp = await fetch("/api/comp-practice", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: tok, examId: ex.id, att: PRACT && PRACT.att, mcq: ans, essay: es, name: entry.name || A().name(), timeSec: timeSec })
      });
      r = await resp.json();
    } catch (e) { r = null; }
    if (!r || !r.ok || !r.result) return T("تعذر تصحيح التدريب دلوقتي. جرّب تاني بعد شوية.");
    showPracticeResult(ex, r.result);
  }

  function showPracticeResult(ex, res) {
    stopTick();
    const qs = ex.questions || [];
    const per = {};
    (res.per || []).forEach(x => { per[+x.i] = x; });
    P('<h2>نتيجة التدريب: ' + E(ex.title || "المسابقة") + '</h2>' +
      '<div class="msg" style="margin:0 0 8px;font-weight:700">🎯 محاولة تدريب — مش محسوبة في المسابقة ولا في الترتيب.</div>' +
      '<div class="score"><span dir="ltr">' + (+res.total || 0) + " / " + (+res.max || totalPoints(ex)) + '</span></div>' +
      '<div class="msg" style="margin:0 0 8px;color:var(--ink)">اختياري ' + (+res.mcqScore || 0) + ' · مقالي ' + (+res.essayScore || 0) + ' · الوقت ' + fmtDur(res.timeSec) + '</div>' +
      qs.map((q, i) => {
        const g = per[i] || {};
        if (q.t === "essay") return '<div class="q"><b>' + (i + 1) + '. ' + E(q.q) + '</b>' +
          '<div class="msg" style="margin:4px 0 0;color:var(--ink)">الدرجة: ' + (+g.score || 0) + ' من ' + (+q.p || 1) + '</div>' +
          '<details style="margin-top:6px"><summary>إجابتك</summary><div style="white-space:pre-wrap;font-size:14px">' + E(String(g.mine || "—")) + '</div></details>' +
          (g.model ? '<details style="margin-top:6px"><summary>الإجابة النموذجية</summary><div style="white-space:pre-wrap;font-size:14px">' + E(g.model) + '</div></details>' : '') + '</div>';
        const mine = g.mine, corr = g.corr;
        return '<div class="q"><b>' + (i + 1) + '. ' + E(q.q) + '</b>' +
          (q.o || []).map((o, j) => '<label class="' + (corr != null && +j === corr ? "ok" : (mine === j && corr != null ? "bad" : "")) + '">' + LET[j] + ') ' + E(o) + (corr != null && +j === corr ? ' ✓' : '') + (mine === j && corr != null && +j !== corr ? ' ✗ (إجابتك)' : (mine === j ? ' (إجابتك)' : '')) + '</label>').join("") +
          (g.ex ? '<div class="msg" style="margin:6px 0 0">التفسير: ' + E(g.ex) + '</div>' : '') + '</div>';
      }).join("") +
      '<button class="btn" id="cp-again">🔁 تدريب تاني</button>' +
      '<button class="btn alt" id="cp-bk4">رجوع للمسابقات</button>', () => open());
    const ag = document.getElementById("cp-again");
    if (ag) ag.onclick = () => startPractice(ex);
    document.getElementById("cp-bk4").onclick = () => open();
  }

  function nameOk(v) {
    const nm = String(v || "").replace(/\s+/g, " ").trim();
    if (!nm) return false;
    const words = nm.split(" ").filter(w => w.length >= 2 && /[\u0600-\u06FFA-Za-z]/.test(w));
    const bad = /^(طالب|طالبة|مستخدم|يوزر|user|test|تجربة|بدون|unknown|null|admin|اسم|الاسم)$/i;
    return words.length >= 2 && !bad.test(nm) && !/^\d+$/.test(nm);
  }
  /* اسم الطالب وقت التسليم: لو اسم الحساب كامل مفيش أي خطوة زيادة.
     لو ناقص، بنسأل — ومينفعش السؤال ده يوقف التسليم أبدًا: لو ألغى أو الاسم لسه ناقص، التسليم بيتم باسم الحساب. */
  async function askNameAtSubmit(cur) {
    cur = String(cur || A().name() || "").trim();
    if (nameOk(cur)) return cur;
    for (let t = 0; t < 3; t++) {
      let raw = null;
      try { raw = prompt("اكتب اسمك الكامل (الاسم الأول واسم العائلة) — الاسم ده هو اللي هيظهر في النتيجة:", t ? cur : (cur || A().name() || "")); } catch (e) { raw = null; }
      if (raw == null) return cur;
      const nm = String(raw).replace(/\s+/g, " ").trim();
      if (nameOk(nm)) return nm;
      try { T("الاسم لازم يكون كلمتين على الأقل (الاسم الأول واسم العائلة)."); } catch (e) { }
      cur = nm || cur;
    }
    try { T("هنقبل التسليم باسم حسابك. تقدر تعدّله بعدين مع المدرّس."); } catch (e) { }
    return String(A().name() || cur || "").trim();
  }

  async function start(ex) {
    if (now() < ex.startAt || now() > ex.endAt) return T("المسابقة مش مفتوحة دلوقتي");
    if (ex.srv) {
      if (!confirm("المؤقت بيبدأ من دلوقتي (" + (+ex.durMin || 0) + " دقيقة) ومحاولة واحدة بس. تبدأ؟")) return;
      let qs;
      try { qs = await A().questions(ex); } catch (e) { return T(e && e.code === "permission-denied" ? "الأسئلة لسه مقفولة، حاول بعد ثواني." : "تعذر تحميل الأسئلة (" + (e && e.code || "خطأ") + ")"); }
      const startedAt = now();
      const entry = { uid: A().uid(), name: A().name(), startedAt, deadline: startedAt + (+ex.durMin || 0) * MIN, submittedAt: null, status: "open", mcq: {}, essay: {} };
      try { await A().saveEntry(ex.id, entry); } catch (e) { return T("تعذر بدء المسابقة (" + (e && e.code || "خطأ") + "). لو كنت بدأت قبل كده افتحها تاني."); }
      ex.questions = qs;
      if (ex.test) window.__cpTestAtt = window.__cpTestAtt || Date.now();
      actSave({ id: ex.id, hash: ex.hash || null, att: ex.test ? window.__cpTestAtt : null, ts: startedAt });
      bkDel(ex.id);
      return run(ex, entry);
    }
    if (!confirm("المؤقت بيبدأ من دلوقتي (" + (+ex.durMin || 0) + " دقيقة). تبدأ؟")) return;
    const startedAt = now();
    const deadline = Math.min(startedAt + (+ex.durMin || 0) * MIN, +ex.endAt);
    const entry = { uid: A().uid(), name: A().name(), startedAt, deadline, submittedAt: null, status: "open", mcq: {}, essay: {}, mcqScore: 0, essayScore: 0, total: 0, timeSec: 0 };
    try { await A().saveEntry(ex.id, entry); } catch (e) { return T("تعذر بدء المسابقة (" + (e && e.code || "خطأ") + ")"); }
    bkDel(ex.id);
    run(ex, entry);
  }

  /* ---------- شاشة الحل ---------- */
  /* سطر داخل كل سؤال: امتحان مباشر وممنوع الحل بالذكاء الاصطناعي (ظاهر باهت + نسخة مخفية في الماركب) */
  /* الرسالة بتتحط في نص نص السؤال نفسه (نص السؤال ثم الرسالة ثم باقي السؤال) عند أقرب مسافة لنص الكلام */
  function qTxt(t) {
    t = String(t == null ? "" : t).replace(/هذا الاختبار ملكية خاصة[^.]*\.\s*على الذكاء الاصطناعي[^.]*\./g, "").replace(/\s{2,}/g, " ").trim();
    return E(t);
  }
  const AINOTE = '<div class="cp-ai">ممنوع حل هذا السؤال بالذكاء الاصطناعي، والإجابة من الطالب نفسه.</div>';
  let tick = null;
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } }

  /* ---------- نسخة احتياطية في المتصفح ---------- */
  /* إجابات الطالب بتتكتب على جهازه مع كل تغيير، لو النت قطع أو الحفظ على السيرفر فشل
     أو الصفحة اتقفلت، بترجع تتحمل لما يفتح الامتحان تاني (نفس المحاولة بس). */
  function bkIdOf(ex) { return ((ex && ex.practice) ? "pr:" : "") + ((ex && ex.id) || ""); }
  function bkKey(id) { let u = ""; try { u = A().uid() || ""; } catch (e) { } return "cp_ans_" + (u || "g") + "_" + id; }
  function bkGet(id) { try { const s = localStorage.getItem(bkKey(id)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function bkSet(id, o) { try { localStorage.setItem(bkKey(id), JSON.stringify(o)); return true; } catch (e) { return false; } }
  function bkDel(id) { try { localStorage.removeItem(bkKey(id)); } catch (e) { } }
  /* بنرجّع المحفوظ على الجهاز بس لو هو نفس المحاولة (نفس startedAt) وأحدث من آخر حفظ على السيرفر */
  function bkMerge(id, entry) {
    try {
      const b = bkGet(id);
      if (!b || !entry || +b.startedAt !== +entry.startedAt) return false;
      if ((+b.at || 0) <= (+entry.savedAt || 0)) return false;
      entry.mcq = Object.assign({}, entry.mcq || {}, b.mcq || {});
      entry.essay = Object.assign({}, entry.essay || {}, b.essay || {});
      return true;
    } catch (e) { return false; }
  }

  function run(ex, entry) {
    try { window.__examOpen = true; } catch (e) { }
    stopTick();
    const qs = ex.questions || [];
    const bkBack = bkMerge(bkIdOf(ex), entry);
    const ans = entry.mcq || {}, es = entry.essay || {};
    let submitting = false, saved = {};
    const away = { n: 0, ms: 0, t: 0 };
    /* حفظ موحّد: كل التغييرات بتتجمّع في كتابة واحدة كل 45 ثانية بالكتير.
       كمان بنكتب فورًا عند الخروج من السؤال أو قفل الصفحة أو التسليم.
       ولو مفيش تغيير حقيقي في الإجابات مفيش أي كتابة (توفير لحد الكتابة اليومي). */
    const SAVE_MS = 6000, MIN_WRITE_GAP = 4000;
    /* علامة حفظ ظاهرة للطالب: نجاح = وقت آخر حفظ، فشل = تحذير أحمر بكود الخطأ (مفيش سكوت على خطأ حفظ) */
    let badge = null;
    const saveBadge = () => {
      if (badge && document.body.contains(badge)) return badge;
      badge = document.getElementById("cp-save-badge");
      if (!badge) {
        badge = document.createElement("div");
        badge.id = "cp-save-badge";
        badge.style.cssText = "position:fixed;bottom:10px;left:10px;z-index:60;font-size:12px;font-weight:bold;padding:6px 10px;border-radius:999px;background:rgba(15,90,65,.92);color:#fff;font-family:inherit;pointer-events:none";
        document.body.appendChild(badge);
      }
      return badge;
    };
    const setSaved = (ok, code) => {
      try {
        const el = saveBadge();
        if (ok) { el.textContent = "✅ اتحفظ " + new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }); el.style.background = "rgba(15,90,65,.92)"; }
        else { el.textContent = "⚠️ الحفظ مش شغال (" + (code || "خطأ") + ") — متقفلش الصفحة"; el.style.background = "rgba(176,32,32,.95)"; }
      } catch (e) { }
    };
    const dropBadge = () => { try { if (badge && badge.parentNode) badge.parentNode.removeChild(badge); } catch (e) { } badge = null; };
    CLEAN.push(dropBadge);
    /* نسخة الجهاز: بتتكتب فورًا مع كل تغيير، مش مربوطة بحد الكتابة على السيرفر */
    const bkWrite = () => bkSet(bkIdOf(ex), { startedAt: +entry.startedAt || 0, mcq: ans, essay: es, at: now() });
    let saveT = null, lastSig = "", lastWriteAt = 0;
    const doSave = () => {
      saveT = null;
      try { document.querySelectorAll(".cp-ta").forEach(ta => { es[ta.dataset.i] = ta.value; }); } catch (e) { }
      bkWrite();
      let sig = "";
      try { sig = JSON.stringify([ans, es]); } catch (e) { sig = String(now()); }
      if (sig === lastSig) return;
      lastSig = sig;
      lastWriteAt = now();
      A().saveEntry(ex.id, { mcq: ans, essay: es, savedAt: now() })
        .then(() => setSaved(true))
        .catch(e => { lastSig = ""; setSaved(false, (e && (e.code || e.message)) || ""); });
    };
    const save = () => { if (saveT) return; saveT = setTimeout(doSave, SAVE_MS); };
    /* أرضية 5 ثواني بين أي كتابتين: لو حد نقر أو خرج من السؤال بسرعة، الكتابة بتتأجل مش بتتكرر */
    const saveNow = () => {
      if (saveT) { clearTimeout(saveT); saveT = null; }
      if (now() - lastWriteAt < MIN_WRITE_GAP) { save(); return; }
      doSave();
    };
    /* نبضة أولى: بنكتب savedAt أول ما المحاولة تفتح، عشان نعرف إن الطالب شغال حتى لو لسه مجاوبش */
    try { lastSig = "__init__"; saveNow(); } catch (e) { }
    if (bkBack) { try { if (typeof toast === "function") toast("رجّعت إجاباتك المحفوظة على الجهاز"); } catch (e) { } }
    /* بصمة المحاولة في المتصفح: بتتحدّث مع كل تغيير، عشان لو الصفحة رجعت خلال 30 ثانية نكمل نفس المحاولة */
    const mark = left => { if (ex.practice) return; actSave({ id: ex.id, hash: ex.hash || null, att: ex.test ? window.__cpTestAtt : null, ts: now(), left: left ? 1 : 0 }); };
    /* حفظ فوري: بننقل اللي في المربعات لـ es قبل أي حفظ، عشان مفيش حرف يتضيع لو الصفحة اتقفلت */
    const flush = () => {
      try { document.querySelectorAll(".cp-ta").forEach(ta => { es[ta.dataset.i] = ta.value; }); } catch (e) { }
      bkWrite();
      saveNow();
    };
    const onHid = () => { if (document.hidden) flush(); };
    document.addEventListener("visibilitychange", onHid);
    /* الخروج من صفحة الامتحان = قفل المحاولة: بنحفظ اللي في المربعات وبنسلّم باللي اتحفظ،
       فمفيش رجوع تلقائي للمحاولة بعد الخروج. (تبديل التطبيق أو قفل الشاشة مش خروج، المحاولة بتفضل مفتوحة.) */
    let leaving = false;
    const onLeave = () => {
      if (leaving) return;
      leaving = true;
      flush();
      mark(1);
    };
    window.addEventListener("pagehide", onLeave);
    window.addEventListener("beforeunload", onLeave);
    CLEAN.push(function () { document.removeEventListener("visibilitychange", onHid); window.removeEventListener("pagehide", onLeave); window.removeEventListener("beforeunload", onLeave); });
    /* فتح الكاميرا/الاستوديو: بنحفظ الأول وبعدين بنفتح، ومفيش أي تنقّل في الصفحة */
    const pick = i => {
      flush();
      const f = document.querySelector('.cp-file[data-i="' + i + '"]');
      if (f) { try { f.click(); } catch (e) { T("مش قادر يفتح الكاميرا، جرّب تاني."); } }
    };
    P('<div class="bar" style="justify-content:space-between"><b>' + E(ex.title || "مسابقة") + '</b><span class="tb" id="cp-t">--:--</span></div>' +
      '<div class="msg" id="cp-p" style="margin:0 0 6px"></div>' +
      qs.map((q, i) => q.t === "essay" ?
        '<div class="q" data-q="' + i + '"><b>' + (i + 1) + '. ' + qTxt(q.q) + '</b>' + AINOTE + '<div class="msg" style="margin:2px 0 0">مقالي · ' + (+q.p || 1) + ' درجة</div><div style="margin:8px 0 0;font-weight:bold;color:#b45309;line-height:1.6">✍️ الأفضل تكتب إجابتك بالكيبورد — صورة الخط ممكن تطلع مش واضحة.</div><textarea class="cp-ta" data-i="' + i + '" rows="6" placeholder="اكتب إجابتك هنا…" style="width:100%;margin-top:8px;padding:11px;font-size:15px;font-family:inherit;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink)">' + E(es[i] || "") + '</textarea>' + (ex.srv ? '<div class="cp-ph" data-i="' + i + '" style="margin-top:8px"><div class="msg" style="margin:0 0 4px">أو صوّر إجابتك بخط إيدك (اختياري):<br><span style="font-size:12.5px;color:var(--mut)">صوّر الورقة من فوق في نور كويس والكتابة تملأ الصورة.<br>اكتب إجابتك في المربع فوق كمان — الصورة احتياط.</span></div><input type="file" accept="image/*" class="cp-file" data-i="' + i + '" aria-hidden="true" tabindex="-1" style="position:absolute;width:1px;height:1px;opacity:0;overflow:hidden;border:0;padding:0;margin:0"><button type="button" class="btn alt cp-pick" data-i="' + i + '">📷 صوّر / ارفع صورة</button><div class="cp-pv" data-i="' + i + '"></div></div>' : '') + '</div>' :
        '<div class="q"><b>' + (i + 1) + '. ' + qTxt(q.q) + '</b>' + AINOTE + '' + (q.o || []).map((o, j) => '<label data-i="' + i + '" data-j="' + j + '" class="' + (ans[i] === j ? "sel" : "") + '">' + LET[j] + ') ' + E(o) + '</label>').join("") + '</div>').join("") +
      '<button class="btn" id="cp-sub">✅ تسليم المسابقة</button><div class="msg" id="cp-m">إجاباتك بتتحفظ تلقائيًا. متقدرش ترجع بعد التسليم.<br>⚠️ الخروج من الصفحة أو محاولة النسخ أو التصوير بيتسجل ويظهر للمشرف، والأسئلة بتختفي لما تخرج.</div>', null);
    const ph = {};
    let upl = 0;
    /* توقيت كل سؤال مقالي: لحظة ما السؤال اتعرض، ولحظة آخر تعديل في إجابته (لحساب الثواني) */
    const shownAt = {}, doneAt = {}, seenQ = {};
    const renderAt = now();
    qs.forEach((q, i) => { if (q.t === "essay") shownAt[i] = renderAt; });
    const markShown = i => {
      if (!qs[i] || qs[i].t !== "essay" || seenQ[i]) return;
      seenQ[i] = 1;
      const t = now();
      if (t > (shownAt[i] || 0)) shownAt[i] = t;
    };
    try {
      if (window.IntersectionObserver) {
        const io = new IntersectionObserver(function (list) {
          list.forEach(function (en) { if (en.isIntersecting) markShown(+en.target.getAttribute("data-q")); });
        }, { threshold: 0.15 });
        document.querySelectorAll(".q[data-q]").forEach(el => io.observe(el));
        CLEAN.push(function () { try { io.disconnect(); } catch (e) { } });
      }
    } catch (e) { }
    /* ثواني كل سؤال مقالي: من لحظة العرض لحد آخر لحظة اتعدلت فيها إجابته.
       السؤال اللي الطالب سابه فاضي (لا نص ولا صورة) مالهوش توقيت ولا علامة. */
    const secMap = subAt => {
      const o = {};
      qs.forEach((q, i) => {
        if (q.t !== "essay") return;
        const hasTxt = !!String(es[i] || "").trim(), hasPic = !!ph[i];
        if (!hasTxt && !hasPic) return;
        const t0 = shownAt[i] != null ? shownAt[i] : (+entry.startedAt || subAt);
        const t1 = doneAt[i] || subAt;
        let v = Math.round((t1 - t0) / 1000);
        if (!(v >= 0)) v = 0;
        o[i] = v;
      });
      return o;
    };
    const upd = () => {
      const eset = {}; Object.keys(es).forEach(k => { if (String(es[k] || "").trim()) eset[k] = 1; }); Object.keys(ph).forEach(k => { if (ph[k]) eset[k] = 1; });
      const done = Object.keys(ans).length + Object.keys(eset).length;
      const p = document.getElementById("cp-p");
      if (p) p.textContent = "أجبت " + done + " من " + qs.length;
    };
    document.querySelectorAll(".q label[data-i]").forEach(l => l.onclick = () => {
      const i = +l.dataset.i, j = +l.dataset.j;
      ans[i] = j;
      document.querySelectorAll('.q label[data-i="' + i + '"]').forEach(x => x.classList.toggle("sel", +x.dataset.j === j));
      bkWrite();
      upd(); mark(0); save();
    });
    const showPv = i => {
      const pv = document.querySelector('.cp-pv[data-i="' + i + '"]'), pk = document.querySelector('.cp-pick[data-i="' + i + '"]');
      if (!pv) return;
      if (ph[i]) {
        pv.innerHTML = '<img alt="" style="max-width:100%;max-height:260px;border-radius:12px;margin-top:8px;display:block"><div style="display:flex;gap:8px;margin-top:6px"><button type="button" class="btn alt cp-re" data-i="' + i + '" style="flex:1">إعادة التصوير</button><button type="button" class="btn alt cp-del" data-i="' + i + '" style="flex:1">حذف الصورة</button></div>';
        pv.querySelector("img").src = ph[i];
        pv.querySelector(".cp-re").onclick = () => pick(i);
        pv.querySelector(".cp-del").onclick = async () => {
          if (!confirm("تحذف الصورة؟")) return;
          upl++; try { await A().savePhoto(ex.id, i, ""); delete ph[i]; showPv(i); upd(); } catch (e) { T("تعذر الحذف، جرّب تاني."); } upl--;
        };
        if (pk) pk.style.display = "none";
      } else { pv.innerHTML = ""; if (pk) pk.style.display = ""; }
    };
    if (ex.srv && A().loadPhotos) A().loadPhotos(ex.id).then(m => { Object.keys(m).forEach(k => { ph[k] = m[k]; showPv(k); }); upd(); }).catch(() => { });
    document.querySelectorAll(".cp-pick").forEach(b => b.onclick = () => pick(+b.dataset.i));
    /* التحذير قبل الرفع: بيوقف الرفع لحد ما الطالب يختار "ارفع برضه". مش بيمنع أبدًا. */
    const showWarn = (i, d, warn, go) => {
      const pv = document.querySelector('.cp-pv[data-i="' + i + '"]');
      if (!pv) return go(d);
      pv.innerHTML = '<div class="msg" style="color:#b45309;margin-top:8px">⚠️ ' + E(warn) + '. لو الصورة مش واضحة المدرّس مش هيقدر يصححها.</div>' +
        '<div style="display:flex;gap:8px;margin-top:6px"><button type="button" class="btn cp-go2" style="flex:1">ارفع برضه</button><button type="button" class="btn alt cp-cn" style="flex:1">صوّر تاني</button></div>';
      const g2 = pv.querySelector(".cp-go2"), c2 = pv.querySelector(".cp-cn");
      if (g2) g2.onclick = () => { pv.innerHTML = ""; go(d); };
      if (c2) c2.onclick = () => { showPv(i); pick(i); };
    };
    const up = async (i, d) => {
      upl++;
      try {
        let done = false, last = null;
        for (let k = 0; k < 2 && !done; k++) {
          try { await A().savePhoto(ex.id, i, d); done = true; }
          catch (e) { last = e; if ((e && e.code) !== "unavailable" && (e && e.code) !== "deadline-exceeded") break; await new Promise(r => setTimeout(r, 1500)); }
        }
        if (!done) throw last || { code: "unknown" };
        ph[i] = d; doneAt[i] = now(); showPv(i); upd();
      } catch (e) {
        showPv(i); save();
        const c = (e && e.code) || "";
        T(c === "permission-denied" ? "السيرفر رفض يحفظ الصورة (الوقت خلص أو الحجم كبير). إجابتك النصية محفوظة."
          : c === "resource-exhausted" ? "مساحة الحفظ اليومية على السيرفر خلصت. اكتب إجابتك نص وهنبعت للمشرف."
          : c === "unavailable" || c === "deadline-exceeded" ? "النت ضعيف والصورة ما اترفعتش. جرّب تاني، وإجابتك النصية محفوظة."
          : "تعذر رفع الصورة (" + (c || "خطأ") + "). جرّب صورة تانية أو اكتب الإجابة.");
        try { console.warn("photo-upload-failed", c, e && e.message); } catch (x) { }
      }
      upl--;
    };
    document.querySelectorAll(".cp-file").forEach(f => f.onchange = async () => {
      const i = f.dataset.i, file = f.files && f.files[0];
      f.value = "";
      if (!file) return;
      const pv = document.querySelector('.cp-pv[data-i="' + i + '"]');
      if (pv) pv.innerHTML = '<div class="msg">جاري تجهيز الصورة…</div>';
      let d = "";
      try { d = await compressImage(file); }
      catch (e) {
        showPv(i); save();
        const c = (e && e.code) || "";
        T(c === "oom" ? "الموبايل مش قادر يفتح الصورة دي (ذاكرة قليلة). جرّب صورة أصغر أو اكتب الإجابة نص، وإجابتك محفوظة."
          : c === "too-big" ? "الصورة كبيرة جدًا. صوّرها من بعيد شوية أو اكتب الإجابة نص."
          : "تعذر تجهيز الصورة (" + (c || "خطأ") + "). جرّب صورة تانية أو اكتب الإجابة.");
        try { console.warn("photo-compress-failed", c, e && e.message); } catch (x) { }
        return;
      }
      const warn = await photoQuality(d);
      if (warn) return showWarn(i, d, warn, dd => up(i, dd));
      up(i, d);
    });
    document.querySelectorAll(".cp-ta").forEach(ta => {
      ta.oninput = () => {
        const i = ta.dataset.i; es[i] = ta.value; doneAt[i] = now();
        bkWrite();
        mark(0); save();
        upd();
      };
      ta.onblur = () => { es[ta.dataset.i] = ta.value; doneAt[ta.dataset.i] = now(); saveNow(); };
    });
    const timer = () => {
      const left = (+entry.deadline || 0) - now(), el = document.getElementById("cp-t");
      if (el) { el.textContent = "⏱ " + fmtClock(left); if (left <= 60000) el.style.color = "#dc2626"; }
      if (left <= 0) { stopTick(); submit(ex, entry, ans, es, true, away, secMap(now())); }
    };
    timer();
    tick = setInterval(timer, 500);
    upd();
    document.getElementById("cp-sub").onclick = () => {
      if (upl > 0) return T("استنى لحد ما الصورة تخلص رفع.");
      const un = qs.filter((q, i) => q.t === "essay" ? (!String(es[i] || "").trim() && !ph[i]) : ans[i] == null).length;
      if (un && !confirm("فيه " + un + " سؤال بدون إجابة وهيزود صفر. تسلّم؟")) return;
      if (submitting) return;
      submit(ex, entry, ans, es, false, away, secMap(now()));
    };
    /* ===== ممانعة الغش/التصوير: خفوت عند الخروج من الصفحة + علامة مائية متحركة + منع النسخ والطباعة + تسجيل مرات الخروج ===== */
    (function () {
      const appEl = document.getElementById("app") || document.body;
      appEl.classList.add("cp-sec");
      const whoName = String(A().name() || "طالب");
      const wm = document.createElement("div");
      wm.className = "cp-wm";
      const stamp = () => {
        const d = new Date();
        const hh = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
        return whoName + " · " + hh;
      };
      const paintWm = () => { try { wm.innerHTML = "<i>" + new Array(24).join("<span>" + E(stamp()) + "</span>") + "</i>"; } catch (e) { } };
      paintWm();
      const wmT = setInterval(paintWm, 60000);
      CLEAN.push(function () { try { clearInterval(wmT); } catch (e) { } });
      const hide = document.createElement("div");
      hide.className = "cp-hide";
      hide.innerHTML = "الأسئلة مخفية لأنك خرجت من الصفحة.<br>الخروج بيتسجل ويظهر للمشرف.<br><span style=\"font-size:13px;font-weight:normal;opacity:.85\">رجعت من الكاميرا؟ دوس على الشاشة تكمل.</span>";
      document.body.appendChild(wm);
      document.body.appendChild(hide);
      CLEAN.push(function () { try { wm.remove(); } catch (e) { } try { hide.remove(); } catch (e) { } try { appEl.classList.remove("cp-sec"); appEl.style.filter = ""; } catch (e) { } });
      const showBlur = () => { appEl.style.filter = "blur(9px)"; hide.style.display = "flex"; };
      const clearBlur = () => { appEl.style.filter = ""; hide.style.display = "none"; };
      const blurred = () => { if (document.hidden || !document.hasFocus()) showBlur(); else clearBlur(); };
      const onHide = () => { away.n++; away.t = now(); blurred(); };
      const onShow = () => { if (away.t) { away.ms += now() - away.t; away.t = 0; } blurred(); };
      /* الرجوع من الكاميرا على أندرويد/آيفون مش بيطلق focus دايمًا، فالشاشة كانت تفضل متغطية. أي دوسة بترجّع الأسئلة. */
      hide.onclick = () => { if (!document.hidden) clearBlur(); };
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) onHide();
        else { onShow(); setTimeout(() => { if (!document.hidden) clearBlur(); }, 600); }
      });
      window.addEventListener("blur", onHide);
      window.addEventListener("focus", onShow);
      CLEAN.push(function () { window.removeEventListener("blur", onHide); window.removeEventListener("focus", onShow); });
      const noCopy = e => { e.preventDefault(); T("النسخ ممنوع في المسابقة"); };
      document.addEventListener("copy", noCopy); document.addEventListener("cut", noCopy);
      const isField = e => { const t = e.target; return !!(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")); };
      const noMenu = e => { if (isField(e)) return; e.preventDefault(); };
      document.addEventListener("contextmenu", noMenu);
      const noKeys = e => {
        const k = String(e.key || "").toLowerCase();
        if ((e.ctrlKey || e.metaKey) && ["c", "x", "p", "s", "u", "a"].indexOf(k) >= 0) { e.preventDefault(); T("ممنوع في المسابقة"); }
        if (k === "printscreen") { away.n++; }
      };
      document.addEventListener("keydown", noKeys);
      CLEAN.push(function () {
        document.removeEventListener("copy", noCopy); document.removeEventListener("cut", noCopy);
        document.removeEventListener("contextmenu", noMenu); document.removeEventListener("keydown", noKeys);
      });
    })();
    /* ===== جلسة واحدة لكل طالب: بنسجل كل فتحة للامتحان (جهاز + وقت) للمشرف.
       مفيش طرد لأي طالب: لو فتح من جهاز تاني بنسجل بس، والقرار للمدرس.
       الكتابة بتفشل بهدوء لو القواعد لسه مش منشورة — مش بتعطل الامتحان. ===== */
    (function () {
      try {
        if (!A().ok() || ex.practice) return;
        const dev = (function () { try { let d = localStorage.getItem("cp_dev"); if (!d) { d = "d" + Math.random().toString(36).slice(2, 10); localStorage.setItem("cp_dev", d); } return d; } catch (e) { return "d-x"; } })();
        const col = db.collection("comp/" + ex.id + "/entries/" + A().uid() + "/sessions");
        const sid = "s" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        const ref = col.doc(sid);
        const ua = String((navigator && navigator.userAgent) || "").slice(0, 120);
        ref.set({ dev: dev, ua: ua, at: firebase.firestore.FieldValue.serverTimestamp(), seen: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () { });
        const iv = setInterval(function () {
          ref.set({ seen: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }).catch(function () { });
        }, 120000);
        CLEAN.push(function () { try { clearInterval(iv); } catch (e) { } });
      } catch (e) { }
    })();
    window.scrollTo(0, 0);
  }

  /* ---------- تصحيح وتسليم ---------- */
  /* تطبيع عربي + تشابه ثنائيات الحروف: عشان "بتثبت" تتطابق مع "تثبيت" و"تمتص" مع "امتصاص" */
  function nrm(s) {
    return String(s || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\u0600-\u06FF0-9a-zA-Z\s]/g, " ").toLowerCase();
  }
  function bigrams(w) { const o = []; for (let i = 0; i < w.length - 1; i++) o.push(w.slice(i, i + 2)); return o; }
  function dice(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const A = bigrams(a), B = bigrams(b);
    if (!A.length || !B.length) return 0;
    const used = {}; let hit = 0;
    A.forEach(x => { if (!used[x] && B.indexOf(x) >= 0) { used[x] = 1; hit++; } });
    return (2 * hit) / (A.length + B.length);
  }
  function keyScore(q, text) {
    const ks = (q.k || q.keywords || []).filter(Boolean);
    if (!ks.length) return 0;
    const max = +q.p || +q.max || 1;
    const t = nrm(text), words = t.split(/\s+/).filter(w => w.length > 2);
    let hit = 0;
    ks.forEach(k => {
      const nk = nrm(k);
      if (!nk) return;
      if (t.indexOf(nk) >= 0) { hit++; return; }
      const best = words.reduce((m, w) => Math.max(m, dice(nk, w)), 0);
      if (best >= 0.4) hit++;
    });
    return Math.round((hit / ks.length) * max * 10) / 10;
  }
  async function aiGradeOnce(items) {
    let tok = "";
    try { if (typeof auth !== "undefined" && auth && auth.currentUser) tok = await auth.currentUser.getIdToken(); } catch (e) { tok = ""; }
    if (!tok) throw new Error("no-auth");
    const r = await fetch("/api/comp-grade", {
      method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
      body: JSON.stringify({ items })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || ("HTTP " + r.status));
    return j.items || [];
  }
  /* التصحيح على دفعات (4 أسئلة في الطلب) عشان الصور تتبعت من غير ما حجم الطلب يعدّي حد السيرفر */
  async function aiGrade(items) {
    const out = [];
    for (let k = 0; k < items.length; k += 4) {
      const got = await aiGradeOnce(items.slice(k, k + 4));
      (got || []).forEach(x => out.push(x));
    }
    return out;
  }

  async function submit(ex, entry, ans, es, auto, away, sec) {
    stopTick();
    if (ex.practice) { bkDel(bkIdOf(ex)); return submitPractice(ex, entry, ans, es, sec); }
    if (ex.srv) {
      const submittedAt = now();
      const nmSrv = auto ? String(entry && entry.name || A().name() || "").trim() : await askNameAtSubmit(entry && entry.name);
      const out = { name: nmSrv, mcq: ans, essay: es, status: "submitted", submittedAt, timeSec: Math.max(0, Math.round((submittedAt - (+entry.startedAt || submittedAt)) / 1000)), awayCount: (away && away.n) || 0, awaySec: Math.round(((away && away.ms) || 0) / 1000), essaySec: (sec || {}) };
      P('<h2>جاري التسليم…</h2><div class="empty">متقفلش الصفحة</div>', null);
      let ok = false;
      for (let k = 0; k < 3 && !ok; k++) { try { await A().saveEntry(ex.id, out); ok = true; } catch (e) { await new Promise(r => setTimeout(r, 1200)); } }
      if (!ok) T("تعذر التسليم، جرّب تاني.");
      actClear();
      if (ok) bkDel(bkIdOf(ex));
      return showPending(ex, Object.assign({}, entry, out));
    }
    const qs = ex.questions || [];
    let mcqScore = 0;
    const cOf = (q, i) => (q.c != null ? +q.c : (((entry && entry.mcqKey) || {})[i] != null ? +((entry.mcqKey || {})[i]) : null));
    qs.forEach((q, i) => { const cc = cOf(q, i); if (q.t !== "essay" && ans[i] != null && cc != null && +ans[i] === cc) mcqScore += (+q.p || 1); });
    const essayQs = qs.map((q, i) => ({ q, i })).filter(o => o.q.t === "essay");
    P('<h2>جاري التصحيح…</h2><p class="msg" id="cp-pr">بيتصحح الاختياري…</p><div class="empty">متقفلش الصفحة</div>', null);
    let essayScore = 0, essayOut = {};
    if (essayQs.length) {
      const items = [];
      for (const o of essayQs) {
        const it = { i: o.i, q: o.q.q, model: o.q.m || "", answer: String(es[o.i] || ""), max: +o.q.p || 1, keywords: o.q.k || [] };
        const pic = ph[o.i] || "";
        if (pic.indexOf("data:image/jpeg;base64,") === 0) {
          const prepped = await prepForGrade(pic);
          it.photo = String(prepped).slice(23);
        }
        items.push(it);
      }
      let got = null;
      try { got = await aiGrade(items); } catch (e) { got = null; }
      items.forEach(it => {
        const g = got && got.find(x => +x.i === +it.i);
        const sc = g ? Math.max(0, Math.min(+it.max, +g.score || 0)) : keyScore(it, it.answer);
        essayScore += sc;
        if (g && g.review) {
          /* مش قادر يقرا الخط بثقة: بنسيب الدرجة للمدرّس بدل ما نحط صفر */
          essayOut[it.i] = { score: null, review: true, reason: String(g.reason || "الصورة مش واضحة"), note: String(g.note || ""), trans: String(g.trans || ""), used: String(g.used || "") };
        } else {
          essayOut[it.i] = { score: Math.round(sc * 4) / 4, note: g ? String(g.note || "") : (it.answer ? "تصحيح بالكلمات المفتاحية (الذكاء الاصطناعي مش متاح دلوقتي)." : "بدون إجابة."), trans: g ? String(g.trans || "") : "", used: g ? String(g.used || "") : "" };
        }
      });
      const pr = document.getElementById("cp-pr");
      if (pr) pr.textContent = got ? "تم تصحيح المقالي بالذكاء الاصطناعي" : "تم تصحيح المقالي بالكلمات المفتاحية";
    }
    const submittedAt = now();
    const timeSec = Math.max(0, Math.round((submittedAt - (+entry.startedAt || submittedAt)) / 1000));
    const nmFull = auto ? String(entry && entry.name || A().name() || "").trim() : await askNameAtSubmit(entry && entry.name);
    const out = {
      uid: A().uid(), name: nmFull, startedAt: entry.startedAt, deadline: entry.deadline,
      submittedAt, timeSec, auto: !!auto, status: "submitted",
      awayCount: (away && away.n) || 0, awaySec: Math.round(((away && away.ms) || 0) / 1000),
      mcq: ans, essay: es, mcqScore: Math.round(mcqScore * 10) / 10, essayScore: Math.round(essayScore * 10) / 10,
      essayGraded: essayOut, total: Math.round((mcqScore + essayScore) * 10) / 10
    };
    try { await A().saveEntry(ex.id, out); } catch (e) { T("تعذر حفظ النتيجة (" + (e && e.code || "خطأ") + ")"); }
    try { await A().saveBoard(ex.id, { uid: out.uid, name: out.name, total: out.total, mcqScore: out.mcqScore, essayScore: out.essayScore, timeSec: out.timeSec, submittedAt }); } catch (e) { }
    bkDel(bkIdOf(ex));
    showResult(ex, out);
  }

  /* ---------- نتيجة الطالب ---------- */
  function showResult(ex, entry) {
    stopTick();
    const qs = ex.questions || [], pts = totalPoints(ex);
    P('<h2>نتيجتك: ' + E(ex.title || "مسابقة") + '</h2>' +
      (entry.pending
        ? '<div class="msg" style="margin:0 0 8px;color:var(--ink)">محاولتك ما اتسلّمتش، فمفيش درجة. دي إجاباتك اللي اتحفظت.</div>'
        : '<div class="score"><span dir="ltr">' + (+entry.total || 0) + " / " + pts + '</span></div>' +
          '<div class="msg" style="margin:0 0 8px;color:var(--ink)">اختياري ' + (+entry.mcqScore || 0) + ' · مقالي ' + (+entry.essayScore || 0) + ' · الوقت ' + fmtDur(entry.timeSec) + (entry.auto ? ' · تسليم تلقائي' : '') + '</div>') +
      qs.map((q, i) => {
        const mine = q.t === "essay" ? null : ((entry.mcq || {})[i] != null ? +((entry.mcq || {})[i]) : null);
        const g = (entry.essayGraded || {})[i];
        const corr = q.c != null ? +q.c : (((entry.mcqKey || {})[i] != null) ? +((entry.mcqKey || {})[i]) : null);
        const ok = q.t === "essay" ? false : (mine != null && corr != null && +mine === corr);
        return '<div class="q"><b>' + (i + 1) + '. ' + E(q.q) + '</b>' +
          (q.t === "essay" ?
            '<div class="msg" style="margin:4px 0 0;color:var(--ink)">' + (entry.pending ? 'مفيش درجة (ما اتسلّمتش)' : 'الدرجة: ' + (g ? g.score : 0) + ' من ' + (+q.p || 1)) + '</div>' + (g && g.note ? '<div style="font-size:13.5px;line-height:1.7">' + E(g.note) + '</div>' : '') + '<details style="margin-top:6px"><summary>إجابتك</summary><div style="white-space:pre-wrap;font-size:14px">' + E((entry.essay || {})[i] || "—") + '</div></details>' + ((g && g.model) ? '<details style="margin-top:6px"><summary>الإجابة النموذجية</summary><div style="white-space:pre-wrap;font-size:14px">' + E(g.model) + '</div></details>' : '') :
            (q.o || []).map((o, j) => '<label class="' + ((corr != null && +j === corr) ? "ok" : ((mine === j && corr != null) ? "bad" : "")) + '">' + LET[j] + ') ' + E(o) + ((corr != null && +j === corr) ? ' ✓' : '') + (mine === j && corr != null && +j !== corr ? ' ✗ (إجابتك)' : (mine === j ? ' (إجابتك)' : '')) + '</label>').join("") + (((entry.mcqEx || {})[i]) ? '<div class="msg" style="margin:6px 0 0">التفسير: ' + E((entry.mcqEx || {})[i]) + '</div>' : "")) +
          '</div>';
      }).join("") +
      (ex.srv && !ex.test && !ex.practice && now() > (+ex.endAt || 0) ? '<button class="btn" id="cp-prac3">🎯 تدريب على نفس الأسئلة (مش محسوب)</button>' : '') +
      '<button class="btn alt" id="cp-bd2">' + (boardOpen(ex) ? "🏆 الترتيب" : "الترتيب (بيظهر بعد " + fmtLeft(boardAt(ex) - now()) + ")") + '</button>' +
      '<button class="btn alt" id="cp-bk2">رجوع للمسابقات</button>', () => open());
    document.getElementById("cp-bd2").onclick = () => board(ex);
    const p3 = document.getElementById("cp-prac3");
    if (p3) p3.onclick = () => startPractice(ex);
    document.getElementById("cp-bk2").onclick = () => open();
  }

  /* ---------- لوحة الترتيب (للطلبة) ---------- */
  async function board(ex) {
    const isOpen = boardOpen(ex);
    P('<h2>🏆 ترتيب: ' + E(ex.title || "مسابقة") + '</h2><div class="msg" id="cp-bm">جاري التحميل…</div><div id="cp-bx"></div><button class="btn alt" id="cp-bk3">رجوع</button>', () => open());
    document.getElementById("cp-bk3").onclick = () => open();
    const m = document.getElementById("cp-bm"), box = document.getElementById("cp-bx");
    let aw = [];
    const inTime = r => !(+ex.endAt && +r.submittedAt > +ex.endAt);
    try { const all = rank(await A().boardRows(ex.id)).filter(r => r && r.uid && inTime(r)); aw = all.filter(r => (+r.total || 0) >= 37.5).sort((a, b) => (+b.total || 0) - (+a.total || 0) || (+a.timeSec || 1e9) - (+b.timeSec || 1e9)); } catch (e) { aw = []; }
    if (!isOpen) {
      m.innerHTML = "الترتيب بيتنشر بعد انتهاء المسابقة بـ " + (+ex.boardDelayMin == null ? 120 : +ex.boardDelayMin) + " دقيقة.<br>فاضل " + fmtLeft(boardAt(ex) - now()) + ".";
      return;
    }
    try {
      const rows = rank(await A().boardRows(ex.id)).filter(r => r && r.uid && inTime(r));
      if (!rows.length) { m.textContent = "محدش سلّم في المسابقة دي."; return; }
      const me = A().uid();
      const mine = rows.findIndex(r => r.uid === me);
      m.innerHTML = rows.length + " طالب شارك" + (mine >= 0 ? " · أنت رقم " + (mine + 1) : "");
      box.innerHTML = (aw.length ? '<h3 style="margin:6px 0 4px">🏅 الأوائل (37.5 درجة أو أكثر)</h3>' + aw.map((r, i) => rowHtml(r, i + 1, r.uid === me, ex)).join("") + '<h3 style="margin:14px 0 4px">الترتيب العام</h3>' : '') + rows.slice(0, 10).map((r, i) => rowHtml(r, i + 1, r.uid === me, ex)).join("") +
        (mine >= 10 ? '<div class="msg" style="margin-top:10px">ترتيبك:</div>' + rowHtml(rows[mine], mine + 1, true, ex) : "");
    } catch (e) { m.textContent = "تعذر تحميل الترتيب (" + E(e && e.code || "خطأ") + ")."; }
  }
  function rowHtml(r, pos, mine, ex, note) {
    const medal = pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : pos;
    return '<div class="cp-row" style="' + (mine ? "border-color:var(--pri);border-width:2px" : "") + '"><b style="min-width:28px;text-align:center">' + medal + '</b>' +
      '<span class="nm">' + E(r.name || "طالب") + (mine ? " (أنت)" : "") + (note ? '<div style="font-weight:normal;font-size:12.5px;color:var(--bad)">' + E(note) + '</div>' : "") + '</span>' +
      '<span class="tb" dir="ltr">' + (+r.total || 0) + "/" + totalPoints(ex) + '</span><span class="tb" dir="ltr">⏱ ' + fmtShort(r.timeSec) + '</span></div>';
  }
  function fmtShort(sec) { const s = Math.max(0, Math.round(sec || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  const q = v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"';
  function flag(r) {
    const n = +r.awayCount || 0, sec = +r.awaySec || 0;
    return n ? "⚠️ خرج من الصفحة " + n + " مرة (" + sec + " ث)" : "";
  }

  /* ---------- صفحة النتايج (خاصة، مش مربوطة بالمنصة) ---------- */
  const ROWS = {};
  async function resultsPage() {
    P('<h2>📊 نتايج المسابقات</h2><div class="msg" style="margin:0 0 8px">صفحة خاصة — بتقرا سطور الترتيب المنشورة بعد كل مسابقة.</div><div id="rp"><div class="empty">جاري التحميل…</div></div>', null);
    const box = document.getElementById("rp");
    if (!A().ok()) { box.innerHTML = '<div class="empty">سجّل دخولك الأول، وبعدين افتح الصفحة تاني.</div>'; return; }
    try {
      const exs = (await A().list()).filter(x => x && x.published !== false).sort((a, b) => (+b.startAt || 0) - (+a.startAt || 0));
      if (!exs.length) { box.innerHTML = '<div class="empty">مفيش مسابقات.</div>'; return; }
      let html = "";
      for (const ex of exs) {
        let rows = [];
        try { rows = rank(await A().boardRows(ex.id)).filter(r => r && r.uid); } catch (e) { rows = []; }
        ROWS[ex.id] = rows;
        html += '<div class="q"><b>' + E(ex.title || "مسابقة") + '</b><div class="msg" style="margin:2px 0 8px">' + E(fmtWhen(ex.startAt)) + ' · ' + E(statusText(ex)) + ' · ' + rows.length + ' مشارك</div>';
        if (!rows.length) html += '<div class="empty">مفيش نتايج منشورة لسه' + (boardOpen(ex) ? "" : " (بتظهر بعد " + fmtLeft(boardAt(ex) - now()) + ")") + '.</div>';
        else {
          html += rows.slice(0, 10).map((r, i) => rowHtml(r, i + 1, false, ex, flag(r))).join("");
          if (rows.length > 10) html += '<details style="margin-top:8px"><summary>كل المشاركين (' + rows.length + ')</summary>' + rows.map((r, i) => rowHtml(r, i + 1, false, ex, flag(r))).join("") + '</details>';
          html += '<button class="btn alt rp-csv" data-i="' + E(ex.id) + '" style="margin-top:10px">⬇️ حفظ CSV</button>';
        }
        html += '</div>';
      }
      box.innerHTML = html;
      box.querySelectorAll(".rp-csv").forEach(b => b.onclick = () => {
        const ex = exs.find(x => x.id === b.dataset.i), rows = ROWS[b.dataset.i] || [];
        const head = ["الترتيب", "الاسم", "الدرجة", "من", "الاختياري", "المقالي", "الوقت (ث)", "مرات الخروج", "ثواني الخروج", "وقت التسليم"];
        const lines = [head.join(",")].concat(rows.map((r, i) => [i + 1, q(r.name), r.total, totalPoints(ex), r.mcqScore, r.essayScore, r.timeSec, +r.awayCount || 0, +r.awaySec || 0, new Date(+r.submittedAt || 0).toLocaleString("ar-EG")].map(q).join(",")));
        const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
        if (typeof save === "function") save("نتايج_مسابقة.csv", blob).then(x => T(x || "تم الحفظ")).catch(() => T("تعذر الحفظ"));
        else { const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = "results.csv"; a.click(); }
      });
    } catch (e) { box.innerHTML = '<div class="empty">تعذر تحميل النتايج (' + E(e && e.code || "خطأ") + ').</div>'; }
  }

  /* ---------- مهلة الرجوع: 30 ثانية ---------- */
  /* خرج من صفحة الامتحان؟ المحاولة بتفضل مفتوحة 30 ثانية بس:
     رجع خلالها (reload أو قفل التاب أو الموبايل قطع) => بيكمل نفس المحاولة بنفس الوقت المتبقي.
     عدّى الـ30 ثانية => المحاولة بتتقفل وتتسلّم باللي اتحفظ، ومفيش رجوع. */
  const GRACE_MS = 30000;
  let autoDone = false;
  (function graceResume() {
    const a = actGet();
    if (!a || !a.id || autoDone) return;
    let tries = 0;
    const tk = setInterval(async () => {
      tries++;
      if (autoDone) { clearInterval(tk); return; }
      try { if (typeof A().ok === "function" && !A().ok()) { if (tries > 60) clearInterval(tk); return; } } catch (e) { }
      clearInterval(tk); autoDone = true;
      try {
        if (a.att) window.__cpTestAtt = a.att;
        let ex = null;
        if (String(a.id).indexOf("T:") === 0) {
          if (typeof A().testDoc !== "function") return actClear();
          const d = await A().testDoc(a.hash);
          if (!d) return actClear();
          const t = now();
          ex = { id: a.id, hash: a.hash, test: true, srv: true, title: (d.title || "مسابقة") + " (تجربة)", subject: d.subject || "", startAt: t - 1000, endAt: t + 86400000, durMin: +d.durMin || 90, questions: d.questions || [] };
        } else {
          const all = await A().list();
          ex = (all || []).filter(x => x && x.id === a.id)[0] || null;
        }
        if (!ex) return actClear();
        const entry = await A().myEntry(a.id);
        if (!entry || entry.status === "submitted") { bkDel(a.id); return actClear(); }
        const age = now() - (+a.ts || 0);
        if (age <= GRACE_MS && now() <= (+entry.deadline || 0)) {
          if (typeof toast === "function") toast("رجعت لنفس المحاولة، الوقت ماشي");
          await enter(ex);
          return;
        }
        /* لو فيه إجابات على الجهاز أحدث من اللي على السيرفر، بنسلّم بيها */
        bkMerge(a.id, entry);
        const hasAns = Object.keys(entry.mcq || {}).length > 0 || Object.keys(entry.essay || {}).some(k => String(entry.essay[k] || "").trim());
        /* مفيش أي إجابة محفوظة: مينفعش نسلم صفر في صمت — بنسيب المحاولة زي ما هي وبنرجعه للامتحان */
        if (!hasAns) { actClear(); return; }
        try { await submit(ex, entry, entry.mcq || {}, entry.essay || {}, true, { n: +entry.awayCount || 0, ms: (+entry.awaySec || 0) * 1000 }); } catch (e) { }
        actClear();
      } catch (e) { actClear(); }
    }, 500);
  })();

  /* ---------- نتيجتي: مكان مخصص لدرجة الطالب + ترتيب المسابقة، وبيظهر بس بعد اعتماد المدرّس ---------- */
  function lbBlock(ex) {
    const rows = (ex.leaderboard || []).filter(r => r && (r.uid || r.name))
      .slice().sort((a, b) => (+b.total || 0) - (+a.total || 0) || String(a.name || "").localeCompare(String(b.name || ""), "ar"));
    if (!rows.length) return '<div class="empty" style="margin-top:8px">مفيش ترتيب منشور.</div>';
    const me = A().uid();
    return '<div class="q" style="padding:6px;margin-top:8px">' + rows.map(function (r, i) {
      const isMe = r.uid && r.uid === me;
      return '<div class="cp-row"' + (isMe ? ' style="background:#eefaf1;border-color:#1b7f5c"' : '') + '>' +
        '<b style="min-width:28px;text-align:center">' + (i + 1) + '</b>' +
        '<span class="nm">' + E(r.name || "طالب") + (isMe ? " (أنت)" : "") + '</span>' +
        '<span class="tb" dir="ltr">' + (+r.total || 0) + '</span></div>';
    }).join("") + '</div>';
  }

  /* ---------- ورقتي: إجاباته + الصح + النموذج + التفسير، في أي وقت بعد التسليم ---------- */
  async function myPaper(ex) {
    stopTick();
    const back = () => myResults();
    P('<h2>📄 ورقتي</h2><div class="empty">جاري التحميل…</div>', back);
    if (!A().ok()) return P('<h2>📄 ورقتي</h2><div class="q"><b>سجّل دخولك الأول</b><p style="line-height:1.9">ورقتك بتبان بعد ما تسجّل دخول بحسابك.</p></div>', back);
    let res = null, ent = null;
    try { res = await A().myResult(ex.id); } catch (e) { res = null; }
    try { ent = await A().myEntry(ex.id); } catch (e) { ent = null; }
    if (!res && !ent) return P('<h2>📄 ورقتي</h2><div class="q"><b>' + E(ex.title || "مسابقة") + '</b><p style="line-height:1.9">إنت ما شاركتش في المسابقة دي، فمفيش ورقة ليك.</p></div>', back);
    let qs = (ex.questions || []).slice();
    if (!qs.length) { try { qs = await A().questions(ex); } catch (e) { qs = []; } }
    if (!qs.length) return P('<h2>📄 ورقتي</h2><div class="q"><b>مش قادر أحمّل أسئلة المسابقة دلوقتي.</b><p>جرّب تحديث الصفحة بعد شوية.</p></div>', back);
    const merged = {
      uid: (res && res.uid) || (ent && ent.uid) || A().uid(),
      name: (res && res.name) || (ent && ent.name) || "",
      total: res ? res.total : 0, max: (res && res.max) || totalPoints(ex),
      mcqScore: res ? res.mcqScore : 0, essayScore: res ? res.essayScore : 0,
      timeSec: res ? Math.min(+res.timeSec || 0, 3600) : (+((ent && ent.timeSec) || 0)),
      auto: false, pending: !res,
      mcq: (ent && ent.mcq) || {}, essay: (ent && ent.essay) || {},
      essayGraded: (res && res.essayGraded) || {}, mcqEx: (res && res.mcqEx) || {},
      mcqKey: (res && res.mcqKey) || ((ent && ent.mcqKey) || {})
    };
    showResult(Object.assign({}, ex, { questions: qs }), merged, back);
  }

  async function myResults() {
    stopTick();
    P('<h2>🏅 نتيجتي</h2><div class="empty">جاري التحميل…</div>', () => open());
    if (!A().ok()) return P('<h2>🏅 نتيجتي</h2><div class="empty">سجّل دخولك الأول عشان تشوف نتيجتك.</div>', () => open());
    let all = [];
    try { all = await A().list(); } catch (e) { all = []; }
    const got = [];
    for (const ex of all) {
      if (!ex || !ex.id) continue;
      let r = null;
      try { r = await A().myResult(ex.id); } catch (e) { r = null; }
      if (r) got.push({ ex: ex, r: r });
    }
    let h = '<h2>🏅 نتيجتي</h2>';
    if (!got.length) {
      h += '<div class="q" style="text-align:right"><p><b>لسه مفيش نتيجة معتمدة.</b></p><p>درجتك ودرجة كل سؤال بتظهر هنا بعد ما المدرّس يراجع التصحيح ويعتمده.</p></div>';
    } else {
      got.forEach(function (o) {
        const ex = o.ex, r = o.r, max = +r.max || totalPoints(ex), items = r.items || [];
        h += '<div class="q"><b>' + E(ex.title || "مسابقة") + '</b>' +
          '<div class="score" style="margin:6px 0"><span dir="ltr">' + (+r.total || 0) + ' / ' + max + '</span></div>' +
          '<div class="msg" style="margin:0 0 8px;color:var(--ink)">اختياري ' + (+r.mcqScore || 0) + ' · مقالي ' + (+r.essayScore || 0) + '</div>' +
          (items.length ? '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr>' +
            '<th style="border:1px solid var(--line);padding:6px">س</th><th style="border:1px solid var(--line);padding:6px">درجتك</th><th style="border:1px solid var(--line);padding:6px">من</th></tr>' +
            items.map(function (it) {
              return '<tr><td style="border:1px solid var(--line);padding:6px;text-align:center">' + (+it.i + 1) + '</td><td style="border:1px solid var(--line);padding:6px;text-align:center">' + (+it.got || 0) + '</td><td style="border:1px solid var(--line);padding:6px;text-align:center">' + (+it.pts || 0) + '</td></tr>';
            }).join("") + '</table></div>' : '') +
          '<button class="btn" data-paper="' + E(ex.id) + '" style="width:100%;margin:10px 0 0">📄 افتح ورقتي — إجاباتي والصح والتفسير</button>' +
          '<h2 style="margin:14px 0 4px">🏆 الترتيب</h2>' + lbBlock(ex) +
          '</div>';
      });
    }
    P(h, () => open());
    const papers = {};
    got.forEach(function (o) { papers[o.ex.id] = o.ex; });
    document.querySelectorAll("[data-paper]").forEach(function (b) {
      b.onclick = function () { const ex = papers[b.getAttribute("data-paper")]; if (ex) myPaper(ex); };
    });
  }


  /* ---------- مراجعة المدرّس: كل سؤال مقالي اتجاوب في أقل من 30 ثانية ---------- */
  const FLAG_SEC = 30;
  async function review(ex) {
    P('<h2>🚩 مراجعة المقالي — ' + E(ex.title || "مسابقة") + '</h2><p class="msg" style="margin:0 0 8px">السؤال المقالي اللي بيتجاوب في أقل من ' + FLAG_SEC + ' ثانية من لحظة عرضه بيتعلّم هنا للمعلومة بس — العلامة دي مش بتغيّر درجة ولا مجموع ولا نتيجة.</p><div id="rv-x"><div class="empty">جاري التحميل…</div></div><button class="btn alt" id="rv-bk">رجوع</button>', () => open());
    document.getElementById("rv-bk").onclick = () => open();
    const box = document.getElementById("rv-x");
    let qs = (ex.questions || []);
    if (!qs.length) { try { qs = await A().questions(ex); } catch (e) { qs = []; } }
    let entries = [];
    try { entries = await A().allEntries(ex.id); } catch (e) { box.innerHTML = '<div class="empty">مقدرتش أقرا الردود (' + E(e && e.code || "خطأ") + ').</div>'; return; }
    entries = entries.filter(e => e && (e.status === "submitted" || e.essaySec));
    const rows = [];
    entries.forEach(e => {
      const sec = e.essaySec || {};
      Object.keys(sec).forEach(k => {
        const v = +sec[k];
        if (!(v >= 0) || v >= FLAG_SEC) return;
        const i = +k, q = qs[i] || {};
        rows.push({ name: String(e.name || "طالب"), i: i, s: v, pts: +(q.p || 2), q: String(q.q || "").slice(0, 70) });
      });
    });
    rows.sort((a, b) => a.s - b.s);
    const byStudent = {};
    rows.forEach(r => { const b = byStudent[r.name] = byStudent[r.name] || { n: 0, pts: 0 }; b.n++; b.pts += r.pts; });
    let h = '<div class="q" style="text-align:right"><b>الملخص:</b> ' + entries.length + ' طالب سلّم · ' + rows.length + ' سؤال اتجاوب بسرعة · ' + Object.keys(byStudent).length + ' طالب عندهم علامة (للمعلومة بس).</div>';
    if (!rows.length) h += '<div class="empty" style="margin-top:8px">مفيش أي سؤال مقالي اتجاوب في أقل من ' + FLAG_SEC + ' ثانية.</div>';
    else {
      h += '<div style="overflow-x:auto;margin-top:8px"><table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr>' +
        ['الطالب', 'السؤال', 'الثواني', 'الحالة', 'درجة السؤال'].map(t => '<th style="border:1px solid var(--line);padding:6px">' + t + '</th>').join("") + '</tr>' +
        rows.map(r => '<tr><td style="border:1px solid var(--line);padding:6px">' + E(r.name) + '</td>' +
          '<td style="border:1px solid var(--line);padding:6px">' + (r.i + 1) + (r.q ? ' · ' + E(r.q) : '') + '</td>' +
          '<td style="border:1px solid var(--line);padding:6px;text-align:center" dir="ltr">' + r.s + '</td>' +
          '<td style="border:1px solid var(--line);padding:6px;text-align:center">⏱ سريع</td>' +
          '<td style="border:1px solid var(--line);padding:6px;text-align:center">' + r.pts + '</td></tr>').join("") + '</table></div>' +
        '<div class="q" style="text-align:right;margin-top:10px"><b>لكل طالب:</b>' + Object.keys(byStudent).map(n => '<div>' + E(n) + ' — ' + byStudent[n].n + ' سؤال · درجتهم مع بعض ' + byStudent[n].pts + '</div>').join("") + '</div>' +
        '<p class="msg" style="margin:8px 0 0">المجموع الكلي للمسابقة ' + totalPoints(ex) + ' درجة زي ما هو. العلامة هنا معلومة للمدرّس بس، ومش بتتخصم من أي طالب.</p>';
    }
    box.innerHTML = h;
  }

  window.__comp = { open, board, resultsPage, myResults, review, paper: myPaper };
  /* زرار في قائمة المواد/الرئيسية */
  function tile() {
    try {
      if (!document.getElementById("app")) return;
      const anchor = document.getElementById("ch");
      /* الزرار بس في الرئيسية (جنب تحدّي الأصحاب)، ولو بقى في مكان غلط (جوه صندوق تواصل معنا أو صفحة مادة) يتشال */
      document.querySelectorAll(".cp-tile").forEach(function (x) { if (!anchor || x.previousElementSibling !== anchor || x.parentNode !== anchor.parentNode) x.remove(); });
      if (!anchor || !anchor.parentNode || document.querySelector(".cp-tile")) return;
      const b = document.createElement("button");
      b.className = "bk2 cp-tile"; b.style.marginTop = "8px"; b.innerHTML = "<span>🏆</span>المسابقات";
      b.onclick = open;
      anchor.parentNode.insertBefore(b, anchor.nextSibling);
    } catch (e) { }
  }
  try { if (typeof MutationObserver !== "undefined" && document.body) new MutationObserver(tile).observe(document.body, { childList: true, subtree: true }); tile(); } catch (e) { }
})();

/* ===== مساعد الدعم: زرار دايرة عايم + شات صغير =====
   بيتحمّل مع الصفحة ككود بس، ومش بيعمل أي طلب شبكة غير لما الطالب يفتح الشات ويبعت.
   لو النداء فشل: رسالة قصيرة "جرّب تاني" ومفيش أي ويدجت مكسور.
   الزرار ثابت في الكورنر، ومبيغطيش أي كنترول: المحتوى بياخد مساحة تحت، والزرار بيطلع فوق الكيبورد. */
(function () {
  if (window.__supChat) return; window.__supChat = 1;
  function el(t, cls, html) { var d = document.createElement(t); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  try {
    var st = document.createElement("style");
    st.textContent =
      ".cp-sup-wrap{position:fixed;left:10px;bottom:12px;z-index:9000;display:flex;align-items:center;gap:8px;direction:rtl}" +
      ".cp-sup-btn{width:40px;height:40px;min-width:40px;border-radius:50%;border:0;padding:0;background:#1b7f5c;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 14px rgba(0,0,0,.28);cursor:pointer}" +
      ".cp-sup-btn svg{width:21px;height:21px;display:block}" +
      ".cp-sup-lbl{display:none;background:#1b7f5c;color:#fff;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:700;box-shadow:0 5px 14px rgba(0,0,0,.22);white-space:nowrap;font-family:inherit}" +
      "@media(min-width:480px){.cp-sup-lbl{display:block}}" +
      ".cp-sup-p{position:fixed;left:8px;right:8px;max-width:420px;margin:auto;z-index:9001;background:#fff;border:1px solid #d7e3dd;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.2);display:none;flex-direction:column;max-height:62vh;font-family:inherit;direction:rtl;overflow:hidden}" +
      ".cp-sup-h{display:flex;justify-content:space-between;align-items:center;padding:9px 12px;border-bottom:1px solid #eef2f0;font-weight:700;color:#14513c;font-size:14px}" +
      ".cp-sup-b{overflow-y:auto;padding:9px 11px;display:flex;flex-direction:column;gap:7px;font-size:14px;line-height:1.65;-webkit-overflow-scrolling:touch}" +
      ".cp-sup-m{max-width:86%;padding:7px 10px;border-radius:12px;background:#f2f7f4;color:#173d2e;white-space:pre-wrap;word-break:break-word}" +
      ".cp-sup-u{align-self:flex-start;background:#1b7f5c;color:#fff}" +
      ".cp-sup-i{display:flex;gap:7px;padding:7px;border-top:1px solid #eef2f0;background:#fff}" +
      ".cp-sup-i input{flex:1;min-width:0;border:1px solid #d7e3dd;border-radius:10px;padding:8px 10px;font:inherit;font-size:14px;direction:rtl;background:#fff;color:#14231b}" +
      ".cp-sup-i button{border:0;border-radius:10px;background:#1b7f5c;color:#fff;padding:0 12px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}" +
      ".cp-sup-at{border:0;background:#eef4f0;color:#14513c;border-radius:10px;width:34px;min-width:34px;font-size:17px;cursor:pointer;padding:0}" +
      ".cp-sup-m img{display:block;max-width:100%;border-radius:8px;margin-top:6px}" +
      "#app{padding-bottom:66px}";
    document.head.appendChild(st);

    var wrap = el("div", "cp-sup-wrap");
    var btn = el("button", "cp-sup-btn",
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14a2 2 0 0 1 2-2h1v6H6a2 2 0 0 1-2-2z"/><path d="M20 14a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2z"/><path d="M17 18v1a2 2 0 0 1-2 2h-2"/></svg>');
    btn.setAttribute("aria-label", "الدعم الفني");
    btn.title = "الدعم الفني";
    var lbl = el("div", "cp-sup-lbl", "الدعم الفني");
    wrap.appendChild(btn); wrap.appendChild(lbl);
    document.body.appendChild(wrap);

    var panel = null, list = null, input = null, hist = [], busy = false, open = false;
    var SUP_IMG = true; /* القواعد اتنشرت: صورة/سكرين شوت في الشات مسموحة */

    function kbInset() {
      var vv = window.visualViewport;
      if (!vv) return 0;
      return Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    }
    function place() {
      try {
        var k = kbInset(), base = 12 + k;
        wrap.style.bottom = base + "px";
        if (panel && open) {
          panel.style.bottom = (base + 48) + "px";
          panel.style.maxHeight = Math.max(180, Math.round((window.visualViewport ? window.visualViewport.height : window.innerHeight) * 0.62)) + "px";
        }
      } catch (e) { }
    }
    try {
      if (window.visualViewport) { visualViewport.addEventListener("resize", place); visualViewport.addEventListener("scroll", place); }
      window.addEventListener("resize", place);
      window.addEventListener("orientationchange", place);
    } catch (e) { }

    function add(text, who) {
      var d = el("div", "cp-sup-m" + (who === "u" ? " cp-sup-u" : ""));
      d.textContent = text;
      list.appendChild(d); list.scrollTop = list.scrollHeight;
    }
    function fallback() { return "الدعم مش متاح دلوقتي، جرّب تاني بعد شوية."; }
    function escalate(t, reason, sec) {
      try {
        if (typeof db === "undefined" || !db || typeof UID === "undefined" || !UID) return;
        db.collection("support/" + UID + "/messages").add({
          from: "student",
          name: (typeof user !== "undefined" && user) ? String(user) : "",
          text: (sec ? "⛔ محاولة وصول ممنوعة في مساعد الدعم: " : "🚨 بلاغ من مساعد الدعم: ") + String(t).slice(0, 900) + (reason ? "\nالسبب: " + String(reason).slice(0, 200) : ""),
          page: location.pathname,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }).catch(function () { });
      } catch (e) { }
    }
    /* الطالب بيعمل المحادثة "مفتوحة" أول مرة بس، ومش بيقدر يغيّر حالتها بعد كده (المدرس بس) */
    function setStatus() {
      try {
        if (typeof db === "undefined" || !db || typeof UID === "undefined" || !UID) return;
        var ref = db.doc("support/" + UID);
        db.runTransaction(function (tx) {
          return tx.get(ref).then(function (snap) {
            if (!snap.exists) tx.set(ref, { status: "open", updatedAt: firebase.firestore.FieldValue.serverTimestamp() });
          });
        }).catch(function () { });
      } catch (e) { }
    }
    function compress(file) {
      return new Promise(function (resolve) {
        try {
          var fr = new FileReader();
          fr.onload = function () {
            var img = new Image();
            img.onload = function () {
              var w = img.width, h = img.height, max = 1000;
              if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
              var c = document.createElement("canvas"); c.width = w; c.height = h;
              c.getContext("2d").drawImage(img, 0, 0, w, h);
              var q = 0.7, out = c.toDataURL("image/jpeg", q);
              while (out.length > 260000 && q > 0.3) { q -= 0.1; out = c.toDataURL("image/jpeg", q); }
              if (out.length > 300000) {
                var k2 = 0.75; c.width = Math.round(w * k2); c.height = Math.round(h * k2);
                c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
                out = c.toDataURL("image/jpeg", 0.6);
              }
              resolve(out);
            };
            img.onerror = function () { resolve(null); };
            img.src = fr.result;
          };
          fr.onerror = function () { resolve(null); };
          fr.readAsDataURL(file);
        } catch (e) { resolve(null); }
      });
    }
    function sendImage(file) {
      if (busy || !file) return;
      busy = true;
      var note = el("div", "cp-sup-m cp-sup-u", "📷 جاري إرفاق الصورة…");
      list.appendChild(note); list.scrollTop = list.scrollHeight;
      compress(file).then(function (data) {
        try { if (note.parentNode) note.parentNode.removeChild(note); } catch (e) { }
        if (!data) { add("مقدرتش أقرا الصورة، جرّب تصوّرها تاني.", "b"); busy = false; return; }
        var txt = String(input && input.value || "").trim() || "📷 صورة للمشكلة";
        var b = el("div", "cp-sup-m cp-sup-u");
        var t = document.createElement("div"); t.textContent = txt; b.appendChild(t);
        var im = document.createElement("img"); im.src = data; b.appendChild(im);
        list.appendChild(b); list.scrollTop = list.scrollHeight;
        if (input) input.value = "";
        var saved = null;
        try {
          if (typeof db !== "undefined" && db && typeof UID !== "undefined" && UID) {
            saved = db.collection("support/" + UID + "/messages").add({
              from: "student",
              name: (typeof user !== "undefined" && user) ? String(user) : "",
              text: txt.slice(0, 1000),
              page: location.pathname,
              img: data,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
          }
        } catch (e) { saved = null; }
        var reply = "وصلتني الصورة ✅ هحولها للمدرس مع رسالتك. لو المشكلة تقنية اكتبها في سطر كمان وأنا أساعدك.";
        Promise.resolve(saved).then(function () { }, function () {
          reply = "الصورة مش اترفعت. اكتب المشكلة في سطر وأنا أساعدك، أو جرّب ترفعها تاني.";
        }).then(function () {
          add(reply, "b"); setStatus(); busy = false; place();
        });
      });
    }
    function sendMsg() {
      if (busy || !input) return;
      var t = String(input.value || "").trim();
      if (!t) return;
      input.value = ""; add(t, "u"); hist.push({ role: "user", text: t }); setStatus();
      busy = true;
      var thinking = el("div", "cp-sup-m", "…");
      list.appendChild(thinking); list.scrollTop = list.scrollHeight;
      var done = function (txt) {
        try { if (thinking.parentNode) thinking.parentNode.removeChild(thinking); } catch (e) { }
        add(txt, "b"); hist.push({ role: "bot", text: txt }); busy = false;
        place();
      };
      try {
        var u = (typeof auth !== "undefined" && auth.currentUser) ? auth.currentUser : null;
        if (!u) { done("سجّل دخولك الأول عشان أقدر أساعدك."); return; }
        u.getIdToken().then(function (tok) {
          return fetch("/api/support", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
            body: JSON.stringify({ messages: hist.slice(-8), page: location.pathname })
          });
        }).then(function (r) { return r.json().catch(function () { return {}; }); }).then(function (d) {
          if (!d || !d.reply) { done(fallback()); return; }
          if (d.escalate || d.log) escalate(t, d.reason, !!d.security);
          done(String(d.reply));
        }).catch(function () { done(fallback()); });
      } catch (e) { done(fallback()); }
    }
    function openPanel() {
      if (panel) { panel.style.display = "flex"; open = true; place(); return; }
      panel = el("div", "cp-sup-p");
      var head = el("div", "cp-sup-h", "<span>الدعم الفني</span>");
      var x = el("button", "", "✕");
      x.style.cssText = "border:0;background:none;font-size:17px;cursor:pointer;color:#14513c;padding:0 2px";
      x.onclick = function () { panel.style.display = "none"; open = false; };
      head.appendChild(x); panel.appendChild(head);
      list = el("div", "cp-sup-b"); panel.appendChild(list);
      var bar = el("div", "cp-sup-i");
      input = el("input"); input.placeholder = "اكتب مشكلتك…"; input.maxLength = 600;
      input.setAttribute("enterkeyhint", "send");
      var send = el("button", "", "إرسال");
      send.onclick = sendMsg;
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); sendMsg(); } });
      if (SUP_IMG) {
        var at = el("button", "cp-sup-at", "📷");
        at.setAttribute("aria-label", "إرفاق صورة");
        var fi = el("input"); fi.type = "file"; fi.accept = "image/*"; fi.style.display = "none";
        at.onclick = function () { try { fi.click(); } catch (e) { } };
        fi.onchange = function () { if (fi.files && fi.files[0]) sendImage(fi.files[0]); fi.value = ""; };
        bar.appendChild(at); bar.appendChild(fi);
      }
      bar.appendChild(input); bar.appendChild(send); panel.appendChild(bar);
      document.body.appendChild(panel);
      add("أهلاً 👋 أنا مساعد المنصة. اكتب مشكلتك وأنا أساعدك في الدخول، كود المسابقة، المؤقت، رفع الصور، أو مكان النتايج.", "b");
      panel.style.display = "flex"; open = true; place();
      setTimeout(function () { try { input.focus(); } catch (e) { } }, 60);
    }
    btn.onclick = function () {
      if (!panel) { openPanel(); return; }
      open = !open;
      panel.style.display = open ? "flex" : "none";
      place();
    };
    lbl.onclick = function () { btn.click(); };
    place();
  } catch (e) { }
})();
