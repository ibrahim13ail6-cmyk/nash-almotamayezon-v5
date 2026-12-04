/* ===== api/support-mail.js: يوصّل رسالة الدعم الفني للإيميل من غير ما يفتح تطبيق الإيميل =====
   المتغيرات: RESEND_API_KEY (مطلوب)، SUPPORT_TO (اختياري، الافتراضي إيميل الدعم). */
const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const TO = process.env.SUPPORT_TO || "ibrahim13ail6@gmail.com";
const LIMIT = 5, WINDOW = 10 * 60 * 1000;
const hits = new Map();

async function verify(token) {
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FB_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
  });
  if (!r.ok) return null;
  const d = await r.json();
  const u = d.users && d.users[0];
  return u ? { uid: u.localId, email: u.email || "" } : null;
}
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.status(405).json({ error: "method" }); return; }
  const key = process.env.RESEND_API_KEY;
  if (!key) { res.status(503).json({ error: "not-configured" }); return; }
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch (e) { b = null; } }
  const text = String((b && b.text) || "").trim().slice(0, 2000);
  const name = String((b && b.name) || "طالب").replace(/[\r\n]/g, " ").slice(0, 60);
  const token = String((b && b.token) || "");
  if (!text || !token) { res.status(400).json({ error: "bad-request" }); return; }
  const u = await verify(token).catch(() => null);
  if (!u) { res.status(401).json({ error: "auth" }); return; }
  const now = Date.now(), a = (hits.get(u.uid) || []).filter(t => now - t < WINDOW);
  if (a.length >= LIMIT) { res.status(429).json({ error: "rate" }); return; }
  a.push(now); hits.set(u.uid, a);
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({
        from: "المنصة <onboarding@resend.dev>", to: [TO],
        subject: "رسالة دعم فني من " + name,
        html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8"><p><b>الاسم:</b> ${esc(name)}</p><p><b>بريد الحساب:</b> ${esc(u.email)}</p><p style="white-space:pre-wrap">${esc(text)}</p></div>`,
        text: "الاسم: " + name + "\nبريد الحساب: " + u.email + "\n\n" + text,
        reply_to: u.email || undefined
      })
    });
    if (!r.ok) { res.status(502).json({ error: "provider" }); return; }
    res.status(200).json({ ok: true });
  } catch (e) { res.status(502).json({ error: "provider" }); }
};
