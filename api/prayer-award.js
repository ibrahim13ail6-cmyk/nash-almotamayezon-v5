/* ===== api/prayer-award.js: حفظ علامات الفروض + منح 50 نقطة مرة واحدة في اليوم =====
   - كل حاجة بتتكتب من السيرفر بمفتاح الخدمة: المتصفح مش بيكتب لا العلامات ولا النقاط.
   - التاريخ من ساعة السيرفر بتوقيت القاهرة (Africa/Cairo)، مش من المتصفح.
   - منع التكرار: awarded بيتسجل في users/{uid}/prayer/{date} جوه ترانزاكشن،
     فمهما علّم/شال/علّم تاني الـ50 بتتحسب مرة واحدة بس في اليوم.
   - النقاط بتتزود في نفس صف الطالب في leaderboard (لوحة أوائل المنصة) مع حقل bonus
     عشان إعادة كتابة العميل للنقاط ما تمسحهاش.
   POST {idToken, marks?} → {ok, date, marks, awarded, awardedNow, total} */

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

function cleanMarks(m) {
  const out = {};
  if (!m || typeof m !== "object") return out;
  PRAYERS.forEach(k => { if (m[k] === true) out[k] = true; });
  return out;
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

  const out = { ok: true, date: date, points: POINTS, marks: {}, awarded: false, awardedNow: false, total: null };

  try {
    if (b.marks && typeof b.marks === "object") {
      const m = cleanMarks(b.marks);
      await pRef.set({ marks: m, date: date, updatedAt: Date.now() }, { merge: true });
    }

    await db.runTransaction(async (tx) => {
      const pSnap = await tx.get(pRef);
      const lSnap = await tx.get(lRef);
      const p = pSnap.exists ? (pSnap.data() || {}) : {};
      const marks = p.marks || {};
      out.marks = marks;
      out.awarded = p.awarded === true;
      if (p.awarded === true) return;
      const done = PRAYERS.every(k => marks[k] === true);
      if (!done) return;
      const l = lSnap.exists ? (lSnap.data() || {}) : {};
      const pts = (+l.points || 0) + POINTS;
      const bonus = (+l.bonus || 0) + POINTS;
      tx.set(pRef, { awarded: true, awardedAt: Date.now(), points: POINTS }, { merge: true });
      tx.set(lRef, { name: l.name || name, points: pts, bonus: bonus, updatedAt: Date.now() }, { merge: true });
      out.awarded = true;
      out.awardedNow = true;
      out.total = pts;
    });
  } catch (e) {
    return res.status(500).json({ error: "write", message: String(e && e.message || e).slice(0, 160) });
  }
  if (b.marks && typeof b.marks === "object") out.marks = cleanMarks(b.marks);
  return res.status(200).json(out);
};
