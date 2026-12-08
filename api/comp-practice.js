/* ===== api/comp-practice.js: تدريب على أسئلة المسابقة بعد ما تقفل =====
   التصحيح على السيرفر بمفتاح الخدمة (الإجابات الصح مش بتنزل للمتصفح)،
   والمحاولة بتتحفظ في مساحة الطالب نفسه: users/{uid}/practice/{examId}_{att} — مش في comp. */

const gradeHandler = require("./comp-grade");
const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const LIMIT = 12, WINDOW = 10 * 60 * 1000;
const hits = new Map();

async function verify(token) {
  if (!token) return null;
  try {
    const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FB_KEY, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
    });
    if (!r.ok) return null;
    const d = await r.json();
    return (d.users && d.users[0] && d.users[0].localId) || null;
  } catch (e) { return null; }
}

function adminDb() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) { const e = new Error("not-configured"); e.code = 503; throw e; }
  const admin = require("firebase-admin");
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  return admin.firestore();
}

function nrm(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}

/* تصحيح محاولة وقتها خلص (كاش أو بالذكاء الاصطناعي) — بيستخدمه الوضع المتأخر والفحص اليومي */
async function gradeAttempt(db, examId, uid, entry, meta, qs, K, token, opts) {
  const now = Date.now();
  /* كاش: نفس المحاولة بنفس الإجابات مبتتصححش مرتين.
     opts.trustCache: المحاولة وقتها خلص ومقفولة (الفحص اليومي) → الكاش المحفوظ هو نفس الإجابات بالظبط. */
  const stamp = String(entry.savedAt || entry.submittedAt || entry.startedAt || 0) + "|" + String(entry.status || "");
  const cS = await db.doc("users/" + uid + "/late/" + examId).get();
  if (cS.exists) {
    const c = cS.data() || {};
    const ok = (opts && opts.trustCache) ? true : (c.stamp === stamp);
    if (ok && c.total != null && Array.isArray(c.per)) return { cached: true, result: c };
  }
  const qsL = qs || [];
  const KL = K || {};
  const mcqL = entry.mcq || {}, essayL = entry.essay || {};
  let mcqS = 0, maxL = 0;
  const perL = [];
  qsL.forEach((q, i) => {
    const p = +q.p || 1; maxL += p;
    const kk = KL[i] || {};
    const rawM = mcqL[i] != null ? mcqL[i] : mcqL[String(i)];
    const mineN = rawM == null || rawM === "" ? null : +rawM;
    const rawE = essayL[i] != null ? essayL[i] : essayL[String(i)];
    if (q.t === "essay") { perL[i] = { i: i, t: "essay", score: 0, max: p, model: kk.m || "", mine: String(rawE == null ? "" : rawE), note: "" }; return; }
    const corr = kk.c != null ? +kk.c : null;
    const ok = corr != null && mineN != null && mineN === corr;
    if (ok) mcqS += p;
    perL[i] = { i: i, t: "mcq", corr: corr, ok: ok, mine: mineN, ex: kk.ex || "" };
  });
  const todo = [];
  qsL.forEach((q, i) => {
    if (q.t !== "essay") return;
    const mine = String((perL[i] && perL[i].mine) || "").trim();
    if (!mine) return;
    const kk = KL[i] || {};
    todo.push({ i: i, q: String(q.q || ""), model: kk.m || "", kp: kk.kp || [], answer: mine.slice(0, 1500), max: +q.p || 1 });
  });
  let essayS = 0, review = false;
  if (todo.length) {
    /* نفس مصحح المسابقة بالذكاء الاصطناعي (api/comp-grade.js) في نفس العملية */
    const g = await new Promise((resolve) => {
      let done = false;
      const fin = (code, body) => { if (!done) { done = true; resolve({ code: code, body: body }); } };
      const greq = { method: "POST", headers: { authorization: "Bearer " + String(token || "") }, body: { items: todo } };
      const gres = {
        statusCode: 200, setHeader() { },
        status(c) { this.statusCode = c; return this; },
        json(o) { fin(this.statusCode, o); return this; },
        end() { fin(this.statusCode, null); return this; }
      };
      try { gradeHandler(greq, gres); } catch (e) { fin(500, null); }
    });
    if (g.code !== 200 || !g.body || !Array.isArray(g.body.items)) throw Object.assign(new Error("grader"), { http: 502 });
    g.body.items.forEach((it, n) => {
      const src = todo[n]; if (!src) return;
      const cell = perL[src.i]; if (!cell) return;
      if (it.score == null) { review = true; cell.note = String(it.reason || it.note || "محتاجة مراجعة المدرّس").slice(0, 300); return; }
      const sc = Math.max(0, Math.min(+src.max || 1, +it.score || 0));
      cell.score = Math.round(sc * 4) / 4;
      cell.note = String(it.note || "").slice(0, 300);
      essayS += cell.score;
    });
  }
  const answeredL = Object.keys(mcqL).filter(k => mcqL[k] != null && mcqL[k] !== "").length +
    Object.keys(essayL).filter(k => String(essayL[k] || "").trim()).length;
  const outL = {
    examId: examId, late: true,
    name: String(entry.name || "").slice(0, 60),
    timeSec: Math.max(0, Math.round(+entry.timeSec || ((+entry.deadline || now) - (+entry.startedAt || now)) / 1000)),
    mcqScore: Math.round(mcqS * 10) / 10, essayScore: Math.round(essayS * 10) / 10,
    total: Math.round((mcqS + essayS) * 10) / 10, max: maxL || +meta.totalPts || 0,
    answered: answeredL, review: review, gradedAt: now, stamp: stamp, per: perL.filter(Boolean)
  };
  try { await db.doc("users/" + uid + "/late/" + examId).set(outL); } catch (e) { }
  return { cached: false, result: outL };
}

/* ===== الفحص اليومي (cron): المحاولات اللي وقتها خلص وصاحبها مش رجع =====
   بنسلّمها بالإجابات المحفوظة على السيرفر (الأحدث)، وبنحسب درجتها بنفس مصحح المسابقة.
   قاعدة لوحة الأوائل: المحاولة اللي بيتسلّمها الفحص اليومي عمرها ما بتدخل لوحة الأوائل، لأن تسليمها
   بيحصل بعد ما المسابقة قفلت (الفحص بيشتغل بعد الوقت). النتيجة بتتحفظ وبتظهر لصاحبها، والاسم مش بيدخل اللوحة.
   اللوحة بتتبني من التسليمات اللي حصلت فعلاً والمسابقة مفتوحة.
   الاستدعاء محمي بـ CRON_SECRET (فيرسل بيه Vercel cron)، وb.dry=1 بيوري اللي هيتعمل من غير أي كتابة. */
async function idTokenFor(uid) {
  const admin = require("firebase-admin");
  const custom = await admin.auth().createCustomToken(String(uid));
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=" + FB_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token: custom, returnSecureToken: true })
  });
  if (!r.ok) throw new Error("token");
  const d = await r.json();
  if (!d || !d.idToken) throw new Error("token");
  return d.idToken;
}

async function sweep(req, res, b) {
  const secret = String(process.env.CRON_SECRET || "");
  const hdr = String((req.headers && (req.headers.authorization || req.headers.Authorization)) || "");
  const given = hdr.replace(/^Bearer\s+/i, "").trim();
  if (!secret || !given || given !== secret) return res.status(401).json({ error: "auth" });
  let db;
  try { db = adminDb(); } catch (e) { return res.status(503).json({ error: "not-configured" }); }
  const dry = b.dry === true || b.dry === "1" || b.dry === 1;
  const GRACE = 10 * 60 * 1000;   /* بنستنى 10 دقايق بعد ما وقت المحاولة يخلص */
  const MAX_AI = 3;               /* أقصى عدد تصحيح بالذكاء الاصطناعي في الفحص الواحد (وقت الدالة) */
  const nowT = Date.now();
  const out = { ok: true, dry: !!dry, at: nowT, exams: 0, open: 0, candidates: 0, finalized: 0, board: 0, unranked: 0, cached: 0, ai: 0, later: 0, items: [] };
  const exs = await db.collection("comp").get();
  out.exams = exs.size;
  for (const exDoc of exs.docs) {
    const examId = exDoc.id;
    const meta = exDoc.data() || {};
    const endAt = +meta.endAt || 0;
    let ents;
    try { ents = await exDoc.ref.collection("entries").where("status", "==", "open").get(); } catch (e) { continue; }
    out.open += ents.size;
    if (ents.empty) continue;
    let qs = null, K = null;
    for (const eDoc of ents.docs) {
      const entry = eDoc.data() || {};
      const uid = eDoc.id;
      const dl = +entry.deadline || 0;
      if (!dl || nowT < dl + GRACE) continue;      /* لسه في وقته أو لسه بيدخل */
      out.candidates++;
      const inWindow = !!(endAt && dl <= endAt);
      if (dry) {
        /* معاينة من غير أي كتابة: بنقرا الكاش بس؛ التصحيح الجديد مش بيتشغّل هنا */
        const stamp0 = String(entry.savedAt || entry.submittedAt || entry.startedAt || 0) + "|" + String(entry.status || "");
        const it = { examId: examId, uid: uid, name: String(entry.name || ""), deadline: dl, inWindow: inWindow, hasCache: false, stampOk: false, total: null, mcqScore: null, essayScore: null, timeSec: Math.max(0, Math.round((dl - (+entry.startedAt || dl)) / 1000)) };
        try {
          const cS = await db.doc("users/" + uid + "/late/" + examId).get();
          it.hasCache = cS.exists;
          const c = cS.exists ? (cS.data() || {}) : {};
          it.stampOk = cS.exists && c.stamp === stamp0;
          it.reusable = cS.exists && c.total != null && Array.isArray(c.per);
          if (it.reusable) { it.total = c.total; it.mcqScore = c.mcqScore != null ? c.mcqScore : null; it.essayScore = c.essayScore != null ? c.essayScore : null; it.review = c.review === true; }
        } catch (e) { }
        out.items.push(it);
        continue;
      }
      if (!qs) {
        const [qS, kS] = await Promise.all([db.doc("comp_q/" + examId).get(), db.doc("comp_key/" + examId).get()]);
        qs = (qS.data() || {}).questions || [];
        K = {}; ((kS.data() || {}).key || []).forEach(x => { K[+x.i] = x; });
      }
      if (out.ai >= MAX_AI) { out.later++; continue; }   /* الباقي في الفحص الجاي */
      let g;
      try {
        const token = await idTokenFor(uid);
        g = await gradeAttempt(db, examId, uid, entry, meta, qs, K, token, { trustCache: true });
      } catch (e) { out.later++; continue; }
      if (g.cached) out.cached++; else out.ai++;
      const r = g.result || {};
      const essayGraded = {};
      (r.per || []).forEach(function (c) { if (c && c.t === "essay") essayGraded[c.i] = { score: c.score, note: String(c.note || "") }; });
      const timeSec = Math.max(0, Math.round((dl - (+entry.startedAt || dl)) / 1000));
      const upd = {
        /* submittedAt = وقت ما التسليم اتسجل فعلاً (وقت الفحص)، مش وقت ما المؤقت خلص — عشان السجل يبقى صادق */
        status: "submitted", submittedAt: nowT, timeSec: timeSec, auto: true,
        mcqScore: +r.mcqScore || 0, essayScore: +r.essayScore || 0, total: +r.total || 0,
        essayGraded: essayGraded, name: String(entry.name || r.name || "").slice(0, 60), savedAt: nowT
      };
      try { await eDoc.ref.set(upd, { merge: true }); } catch (e) { out.later++; continue; }
      out.finalized++;
      /* قاعدة الأوائل (قرار صاحب المنصة 8/12/2026): المحاولة اللي بيتسلّمها الفحص اليومي بتتسلّم بعد ما المسابقة
         تكون قفلت، فدرجتها بتتحفظ ونتيجتها بتظهر لصاحبها، لكن عمرها ما بتدخل لوحة الأوائل.
         عشان كده مفيش أي كتابة في comp/{id}/board من هنا خالص — مهما كان وقت الطالب جوه المسابقة. */
      if (inWindow) out.unranked++;
    }
  }
  /* علامة تشغيل: عشان نتأكد بعدين إن الفحص اليومي اشتغل فعلًا (أرقام بس، مفيش بيانات طلبة) */
  if (!dry) {
    try {
      await db.doc("site/sweep_last").set({
        at: nowT, src: String(b.src || "cron"), exams: out.exams, open: out.open,
        candidates: out.candidates, finalized: out.finalized, board: out.board, unranked: out.unranked,
        cached: out.cached, ai: out.ai, later: out.later
      });
    } catch (e) { }
  }
  return res.status(200).json(out);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const qy = (req.query && typeof req.query === "object") ? req.query : {};
  const qmode = String(qy.mode || "");
  const qdry = String(qy.dry || "");
  /* الفحص اليومي بيجي من Vercel cron بطلب GET على ?mode=sweep — وأي طلب GET شايل السر بيعمل نفس الشغل
     (لو الاستضافة شالت الـquery). الطلب العادي من غير سر بيرجع ready زي الأول. */
  const authHdr = String((req.headers && (req.headers.authorization || req.headers.Authorization)) || "");
  if (req.method === "GET" && (qmode === "sweep" || /^Bearer\s+\S+/i.test(authHdr))) return sweep(req, res, { dry: qdry });
  if (req.method !== "POST") return res.status(200).json({ ready: !!process.env.FIREBASE_SERVICE_ACCOUNT });
  const b = req.body || {};
  if (!b.mode && qmode) b.mode = qmode;
  if (b.dry == null && qdry) b.dry = qdry;
  if (b.mode === "sweep") return sweep(req, res, b);
  const uid = await verify(b.idToken);
  if (!uid) return res.status(401).json({ error: "auth" });

  const now = Date.now();
  const h = (hits.get(uid) || []).filter(t => now - t < WINDOW);
  if (h.length >= LIMIT) return res.status(429).json({ error: "limit" });
  h.push(now); hits.set(uid, h);

  const examId = String(b.examId || "crops1").replace(/[^A-Za-z0-9_-]/g, "");
  const att = Number(b.att) || now;
  let db;
  try { db = adminDb(); } catch (e) { return res.status(503).json({ error: "not-configured" }); }

  const [mS, qS, kS] = await Promise.all([
    db.doc("comp/" + examId).get(), db.doc("comp_q/" + examId).get(), db.doc("comp_key/" + examId).get()
  ]);
  if (!mS.exists || !qS.exists || !kS.exists) return res.status(404).json({ error: "notfound" });
  const meta = mS.data() || {};
  if (!(meta.endAt && now > +meta.endAt)) return res.status(403).json({ error: "open" });

  /* ===== وضع التصحيح المتأخر (mode:"late") =====
     محاولة وقتها خلص من غير ما التسليم يتم (قفل الصفحة، النت قطع، أو رجع بعد مهلة السماح):
     بنصحح الإجابات المحفوظة ونرجّعله نتيجته. الاختياري مقارنة حرفية بالمفتاح، والمقالي بنفس
     مصحح المسابقة بالذكاء الاصطناعي (api/comp-grade.js). مفيش أي كتابة في comp:
     المحاولة دي مش بتتحسب في المسابقة ولا في لوحة الأوائل، والنتيجة بتتحفظ في مساحة الطالب. */
  if (b.mode === "late") {
    const eS = await db.doc("comp/" + examId + "/entries/" + uid).get();
    if (!eS.exists) return res.status(404).json({ error: "noentry" });
    const entry = eS.data() || {};
    /* محاولة متسلمة: بنصححها على طول لو لسه مفيش نتيجة معتمدة لها */
    if (entry.status === "submitted") {
      const rS = await db.doc("comp/" + examId + "/results/" + uid).get();
      if (rS.exists) return res.status(409).json({ error: "submitted" });
    } else {
      if (!(entry.deadline && now > +entry.deadline)) return res.status(403).json({ error: "stillopen" });
    }
    const _qs = (qS.data() || {}).questions || [];
    const _K = {}; ((kS.data() || {}).key || []).forEach(x => { _K[+x.i] = x; });
    let g;
    try { g = await gradeAttempt(db, examId, uid, entry, meta, _qs, _K, b.idToken); }
    catch (e) { return res.status(502).json({ error: "grader" }); }
    return res.status(200).json({ ok: true, cached: !!g.cached, result: g.result });
  }

  const qs = (qS.data() || {}).questions || [];
  const key = (kS.data() || {}).key || [];
  const K = {};
  key.forEach(x => { K[+x.i] = x; });
  const mcq = b.mcq || {}, essay = b.essay || {};
  let mcqScore = 0, essayScore = 0, max = 0;
  const per = [];
  qs.forEach((q, i) => {
    const p = +q.p || 1; max += p;
    const kk = K[i] || {};
    if (q.t === "essay") {
      const txt = nrm(essay[i]);
      const kp = (kk.kp || []).map(nrm).filter(Boolean);
      let frac = 0;
      if (kp.length) { let hit = 0; kp.forEach(x => { if (txt.indexOf(x) >= 0) hit++; }); frac = hit / kp.length; }
      else frac = txt ? 0.5 : 0;
      const sc = Math.round(p * frac * 4) / 4;
      essayScore += sc;
      per.push({ i: i, t: "essay", score: sc, max: p, model: kk.m || "", mine: String(essay[i] || "") });
    } else {
      const corr = kk.c != null ? +kk.c : null;
      const mine = mcq[i] != null ? +mcq[i] : null;
      const ok = corr != null && mine != null && mine === corr;
      if (ok) mcqScore += p;
      per.push({ i: i, t: "mcq", corr: corr, ok: ok, mine: mine, ex: kk.ex || "" });
    }
  });
  const out = {
    examId: examId, att: att, practice: true,
    name: String(b.name || "").slice(0, 60), timeSec: Math.max(0, Math.round(+b.timeSec || 0)),
    mcqScore: Math.round(mcqScore * 10) / 10, essayScore: Math.round(essayScore * 10) / 10,
    total: Math.round((mcqScore + essayScore) * 10) / 10, max: max,
    submittedAt: now, per: per, mcq: mcq, essay: essay
  };
  try { await db.doc("users/" + uid + "/practice/" + examId + "_" + att).set(out); } catch (e) { }
  return res.status(200).json({ ok: true, result: out });
};
