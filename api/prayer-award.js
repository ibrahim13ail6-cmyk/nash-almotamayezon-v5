/* ===== api/prayer-award.js: منح 50 نقطة مرة واحدة في اليوم لما الطالب يعلّم الفروض الخمسة =====
   - مفيش أي كتابة من المتصفح للنقاط: النقاط بتتزود هنا بمفتاح الخدمة.
   - التاريخ بيتحدد على السيرفر بتوقيت القاهرة (Africa/Cairo)، مش من المتصفح.
   - منع التكرار: بنسجّل awarded في users/{uid}/prayer/{date} جوه ترانزاكشن،
     فمهما علّم/شال/علّم تاني، الـ 50 بتتحسب مرة واحدة بس في اليوم.
   - النقاط بتتزود في نفس صف الطالب في leaderboard (لوحة أوائل المنصة)،
     مع حقل bonus عشان إعادة كتابة العميل للنقاط ما تمسحهاش. */

const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const PRAYERS = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
const POINTS = 50;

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

function cairoDate(d) {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit"
    }).format(d || new Date());
  } catch (e) {
    return new Date(Date.now() + 2 * 3600000).toISOString().slice(0, 10);
  }
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    return res.status(200).json({ ready: !!process.env.FIREBASE_SERVICE_ACCOUNT, points: POINTS, date: cairoDate() });
  }
  const b = req.body || {};
  const uid = await verify(b.idToken);
  if (!uid) return res.status(401).json({ error: "auth" });

  let db;
  try { db = adminDb(); } catch (e) { return res.status(503).json({ error: "not-configured" }); }

  const date = cairoDate();
  const pRef = db.doc("users/" + uid + "/prayer/" + date);
  const lRef = db.doc("leaderboard/" + uid);
  const uRef = db.doc("users/" + uid);

  let name = "طالب";
  try {
    const u = await uRef.get();
    if (u.exists && u.data() && u.data().name) name = String(u.data().name).slice(0, 40);
  } catch (e) { }

  let out = { ok: true, date: date, points: POINTS, awarded: false, already: false, total: null };
  try {
    await db.runTransaction(async (tx) => {
      const pSnap = await tx.get(pRef);
      const lSnap = await tx.get(lRef);
      const p = pSnap.exists ? (pSnap.data() || {}) : {};
      if (p.awarded === true) { out.already = true; out.awarded = false; return; }
      const marks = p.marks || {};
      const done = PRAYERS.every(k => marks[k] === true);
      if (!done) { out.error = "incomplete"; out.awarded = false; return; }
      const l = lSnap.exists ? (lSnap.data() || {}) : {};
      const pts = (+l.points || 0) + POINTS;
      const bonus = (+l.bonus || 0) + POINTS;
      tx.set(pRef, { awarded: true, awardedAt: Date.now(), points: POINTS }, { merge: true });
      tx.set(lRef, { name: l.name || name, points: pts, bonus: bonus, updatedAt: Date.now() }, { merge: true });
      out.awarded = true;
      out.total = pts;
    });
  } catch (e) {
    return res.status(500).json({ error: "write", message: String(e && e.message || e).slice(0, 160) });
  }
  if (out.error === "incomplete") return res.status(409).json(out);
  return res.status(200).json(out);
};
