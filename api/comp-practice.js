/* ===== api/comp-practice.js: تدريب على أسئلة المسابقة بعد ما تقفل =====
   التصحيح على السيرفر بمفتاح الخدمة (الإجابات الصح مش بتنزل للمتصفح)،
   والمحاولة بتتحفظ في مساحة الطالب نفسه: users/{uid}/practice/{examId}_{att} — مش في comp. */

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
