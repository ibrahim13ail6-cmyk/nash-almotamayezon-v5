/* ===== api/comp-late.js: تصحيح محاولة ما اتسلّمتش بعد ما وقت المسابقة يخلص =====
   المشكلة: الطالب اللي وقت محاولته خلص من غير ما التسليم يتم (قفل الصفحة، النت قطع،
   أو خرج ورجع بعد مهلة السماح) محاولته بتفضل "open"، فمكانش بيوصله تصحيح — بيشوف صفر
   أو رسالة "النتيجة بعد ما المدرّس يعتمدها".
   الحل: زرار واحد في صفحة المحاولة المتأخرة بيصحح إجاباته المحفوظة ويرجّعله نتيجته:
     - الاختياري: مقارنة حرفية بمفتاح comp_key (نفس طريقة التصحيح الرسمي بالظبط).
     - المقالي: بنفس مصحح المسابقة بالذكاء الاصطناعي api/comp-grade.js (تصحيح بالمعنى).
   مفيش أي كتابة في comp: المحاولة دي مش بتتحسب في المسابقة ولا في لوحة الأوائل.
   التصحيح بيفتح بعد ما المسابقة تقفل بس، عشان مفيش إجابات تتكشف والمسابقة شغالة.
   النتيجة بتتحفظ في مساحة الطالب: users/{uid}/late/{examId}. */

const gradeHandler = require("./comp-grade");

const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const LIMIT = 6, WINDOW = 10 * 60 * 1000;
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

/* بنستخدم نفس مصحح المقالي اللي المسابقة بتستخدمه (api/comp-grade.js) بدل ما نكرر المنطق:
   بننده الـhandler بتاعه في نفس العملية بتوكن الطالب نفسه. */
function callGrader(token, items) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (code, body) => { if (!done) { done = true; resolve({ code: code, body: body }); } };
    const req = { method: "POST", headers: { authorization: "Bearer " + token }, body: { items: items } };
    const res = {
      statusCode: 200,
      setHeader() { },
      status(c) { this.statusCode = c; return this; },
      json(o) { finish(this.statusCode, o); return this; },
      end() { finish(this.statusCode, null); return this; }
    };
    try { gradeHandler(req, res); } catch (e) { finish(500, null); }
  });
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const token = String(b.idToken || "");
  const uid = await verify(token);
  if (!uid) return res.status(401).json({ error: "auth" });

  const now = Date.now();
  const h = (hits.get(uid) || []).filter(t => now - t < WINDOW);
  if (h.length >= LIMIT) return res.status(429).json({ error: "limit" });
  h.push(now); hits.set(uid, h);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW)) hits.delete(k);

  const examId = String(b.examId || "").replace(/[^A-Za-z0-9_-]/g, "");
  if (!examId) return res.status(400).json({ error: "examid" });

  let db;
  try { db = adminDb(); } catch (e) { return res.status(503).json({ error: "not-configured" }); }

  const [mS, qS, kS, eS] = await Promise.all([
    db.doc("comp/" + examId).get(),
    db.doc("comp_q/" + examId).get(),
    db.doc("comp_key/" + examId).get(),
    db.doc("comp/" + examId + "/entries/" + uid).get()
  ]);
  if (!mS.exists || !qS.exists || !kS.exists) return res.status(404).json({ error: "notfound" });
  if (!eS.exists) return res.status(404).json({ error: "noentry" });
  const meta = mS.data() || {}, entry = eS.data() || {};
  if (entry.status === "submitted") return res.status(409).json({ error: "submitted" });
  /* بعد ما المسابقة تقفل بس، وقبل كده المحاولة لسه في وقتها */
  if (!(meta.endAt && now > +meta.endAt)) return res.status(403).json({ error: "contestopen" });
  if (!(entry.deadline && now > +entry.deadline)) return res.status(403).json({ error: "stillopen" });

  const qs = (qS.data() || {}).questions || [];
  const key = (kS.data() || {}).key || [];
  const K = {};
  key.forEach(x => { K[+x.i] = x; });
  const mcq = entry.mcq || {}, essay = entry.essay || {};

  /* 1) الاختياري: مقارنة حرفية زي التصحيح الرسمي */
  let mcqScore = 0, max = 0;
  const per = [];
  qs.forEach((q, i) => {
    const p = +q.p || 1; max += p;
    const kk = K[i] || {};
    if (q.t === "essay") { per[i] = { i: i, t: "essay", score: 0, max: p, mine: String(essay[i] == null ? (essay[String(i)] || "") : essay[i] || ""), model: kk.m || "", note: "" }; return; }
    const corr = kk.c != null ? +kk.c : null;
    const mine = mcq[i] != null ? +mcq[i] : (mcq[String(i)] != null ? +mcq[String(i)] : null);
    const ok = corr != null && mine != null && mine === corr;
    if (ok) mcqScore += p;
    per[i] = { i: i, t: "mcq", corr: corr, ok: ok, mine: mine, ex: kk.ex || "" };
  });

  /* 2) المقالي: تصحيح بالمعنى عن طريق مصحح المسابقة نفسه، للإجابات اللي فيها كلام بس */
  const todo = [];
  qs.forEach((q, i) => {
    if (q.t !== "essay") return;
    if (!String((per[i] && per[i].mine) || "").trim()) return;
    const kk = K[i] || {};
    todo.push({ i: i, q: String(q.q || ""), model: kk.m || "", kp: kk.kp || [], answer: String(per[i].mine).slice(0, 1500), max: +q.p || 1 });
  });
  let essayScore = 0, review = false, graderDown = false;
  if (todo.length) {
    const g = await callGrader(token, todo);
    if (g.code !== 200 || !g.body || !Array.isArray(g.body.items)) graderDown = true;
    else {
      g.body.items.forEach((it, n) => {
        const src = todo[n]; if (!src) return;
        const cell = per[src.i]; if (!cell) return;
        if (it.score == null) { review = true; cell.score = 0; cell.note = String(it.reason || it.note || "محتاجة مراجعة المدرّس").slice(0, 300); return; }
        const sc = Math.max(0, Math.min(+src.max || 1, +it.score || 0));
        cell.score = Math.round(sc * 4) / 4;
        cell.note = String(it.note || "").slice(0, 300);
        essayScore += cell.score;
      });
    }
  }
  if (graderDown) return res.status(502).json({ error: "grader" });

  const answered = Object.keys(mcq).filter(k => mcq[k] != null && mcq[k] !== "").length +
    Object.keys(essay).filter(k => String(essay[k] || "").trim()).length;
  const out = {
    examId: examId, late: true,
    name: String(entry.name || "").slice(0, 60),
    timeSec: Math.max(0, Math.round(+entry.timeSec || ((+entry.deadline || now) - (+entry.startedAt || now)) / 1000)),
    mcqScore: Math.round(mcqScore * 10) / 10,
    essayScore: Math.round(essayScore * 10) / 10,
    total: Math.round((mcqScore + essayScore) * 10) / 10,
    max: max || +meta.totalPts || 0,
    answered: answered, review: review, gradedAt: now,
    per: per.filter(Boolean)
  };
  try { await db.doc("users/" + uid + "/late/" + examId).set(out); } catch (e) { }
  return res.status(200).json({ ok: true, result: out });
};
