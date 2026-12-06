/* ===== api/push-subscribe.js: حفظ اشتراك الإشعارات وإرسال رسالة أول فورية ===== */
const P = require("./_lib/push");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const sub = b && b.sub, name = String((b && b.name) || "").slice(0, 60), uid = String((b && b.uid) || "").slice(0, 80);
  if (!sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || sub.endpoint.length > 600 ||
      !sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string" ||
      sub.keys.p256dh.length > 200 || sub.keys.auth.length > 100) { res.status(400).json({ error: "bad-sub" }); return; }
  try {
    const db = P.db();
    const id = P.idOf(sub.endpoint);
    const ref = db.collection("push_subs").doc(id);
    const had = (await ref.get()).exists;
    await ref.set({ sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, name, uid, bcast: false, ua: String(req.headers["user-agent"] || "").slice(0, 160), at: Date.now() }, { merge: true });
    let r = "skipped";
    if (!had) r = await P.sendOne(sub, P.WELCOME());
    if (r === "gone") await ref.delete();
    res.status(200).json({ ok: true, welcome: r });
  } catch (e) {
    res.status(e.code === 503 ? 503 : 500).json({ error: e.code === 503 ? "not-configured" : "server" });
  }
};
