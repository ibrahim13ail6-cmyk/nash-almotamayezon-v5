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

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(200).json({ ready: !!process.env.FIREBASE_SERVICE_ACCOUNT });
  const b = req.body || {};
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
    /* كاش: نفس المحاولة بنفس الإجابات مبتتصححش مرتين */
    const stamp = String(entry.savedAt || entry.submittedAt || entry.startedAt || 0) + "|" + String(entry.status || "");
    const cS = await db.doc("users/" + uid + "/late/" + examId).get();
    if (cS.exists) {
      const c = cS.data() || {};
      if (c.stamp === stamp && c.total != null && Array.isArray(c.per)) return res.status(200).json({ ok: true, cached: true, result: c });
    }
    const qsL = (qS.data() || {}).questions || [];
    const KL = {};
    ((kS.data() || {}).key || []).forEach(x => { KL[+x.i] = x; });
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
        const greq = { method: "POST", headers: { authorization: "Bearer " + String(b.idToken || "") }, body: { items: todo } };
        const gres = {
          statusCode: 200, setHeader() { },
          status(c) { this.statusCode = c; return this; },
          json(o) { fin(this.statusCode, o); return this; },
          end() { fin(this.statusCode, null); return this; }
        };
        try { gradeHandler(greq, gres); } catch (e) { fin(500, null); }
      });
      if (g.code !== 200 || !g.body || !Array.isArray(g.body.items)) return res.status(502).json({ error: "grader" });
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
    return res.status(200).json({ ok: true, result: outL });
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
