/* ===== api/push-notify.js: إشعار لطالب واحد — «فلان فتح قاعة مذاكرة» ===== */
const P = require("./_lib/push");
const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const LIMIT = 6, WINDOW = 10 * 60 * 1000;
const hits = new Map();

async function verify(token) {
  if (!token) return null;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FB_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
  });
  if (!r.ok) return null;
  const d = await r.json();
  const u = d.users && d.users[0];
  return u ? { uid: u.localId, email: u.email || "" } : null;
}
const clean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  const tok = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const me = await verify(tok);
  if (!me) { res.status(401).json({ error: "unauthorized" }); return; }

  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const to = clean(b && b.to, 80);
  const code = clean(b && b.code, 8).replace(/[^A-Za-z0-9]/g, "");

  if (!to || to === me.uid) { res.status(400).json({ error: "bad-to" }); return; }
  if (!code) { res.status(400).json({ error: "bad-code" }); return; }

  const now = Date.now();
  const arr = (hits.get(me.uid) || []).filter(t => now - t < WINDOW);
  if (arr.length >= LIMIT) { res.status(429).json({ error: "too-many" }); return; }
  arr.push(now); hits.set(me.uid, arr);

  /* ===== حراسة السيرفر: مش بنثق في الواجهة =====
     1) اللي بيبعت لازم يكون قاعد على كرسي في القاعة اللي بيذكرها.
     2) اللي بيتبعتله لازم يكون صاحبه فعلًا: لازم سجل صداقة عنده بكود صاحبك الحقيقي،
        أو سجل صداقة متبادل. كده مفيش حد يقدر يبعت إشعار لـ uid عشوائي. */
  let gate = "", from = "طالب";
  try {
    const g = P.db();
    const seat = await g.doc("hall/" + code + "/seats/" + me.uid).get();
    if (!seat.exists) gate = "not-in-hall";
    else from = clean((seat.data() || {}).name, 40) || "طالب";
    if (!gate) {
      const fr = await g.doc("users/" + me.uid + "/friends/" + to).get();
      if (!fr.exists) gate = "not-friend";
      else {
        const fc = String((fr.data() || {}).code || "").trim();
        let ok = false;
        if (fc) {
          const c = await g.doc("codes/" + fc).get();
          ok = c.exists && String((c.data() || {}).uid || "") === to;
        }
        if (!ok) {
          const mu = await g.doc("users/" + to + "/friends/" + me.uid).get();
          ok = mu.exists;
        }
        if (!ok) gate = "not-friend";
      }
    }
  } catch (e) { gate = "gate-error"; }
  if (gate) { res.status(gate === "gate-error" ? 500 : 403).json({ error: gate }); return; }

  try {
    const db = P.db();
    const snap = await db.collection("push_subs").where("uid", "==", to).get();
    if (snap.empty) { res.status(200).json({ ok: true, sent: 0, reason: "no-subs" }); return; }
    const payload = {
      title: "🚪 " + from + " فتح قاعة مذاكرة",
      body: code ? ("كود القاعة: " + code + " — افتح المنصة وادخل") : "افتح المنصة وادخل القاعة",
      url: "https://nahnu-elmotamiezoon.vercel.app/"
    };
    let sent = 0, gone = 0, fail = 0;
    for (const d of snap.docs) {
      const r = await P.sendOne(d.data().sub, payload);
      if (r === "ok") sent++; else if (r === "gone") { gone++; await d.ref.delete().catch(() => {}); } else fail++;
    }
    res.status(200).json({ ok: true, sent, gone, fail });
  } catch (e) {
    res.status(e.code === 503 ? 503 : 500).json({ error: e.code === 503 ? "not-configured" : "server" });
  }
};
