/* ===== api/turn.js: بيانات TURN قصيرة العمر للطلاب المسجّلين — المفتاح سيرفر سايد =====
   مفيش أي تشغيل غير لما يتحط المفتاح في Vercel:
     METERED_API_KEY        مفتاح حساب metered (بيتولد من الداشبورد)
     METERED_TURN_HOST      اختياري: الدومين بتاع الحساب، افتراضي nahnu-elmotamiezoon.metered.live
   وبيتفتح من ناحية الواجهة بإنك تحط في config/voice:
     turnApi: true
   لحد ما الحقلين دول موجودين، المسار بيرجّع 503 والواجهة بتكمل على STUN بس. */
const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const KEY = process.env.METERED_API_KEY || "";
const HOST = process.env.METERED_TURN_HOST || "nahnu-elmotamiezoon.metered.live";

async function verify(token) {
  if (!token) return null;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FB_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
  });
  if (!r.ok) return null;
  const d = await r.json();
  const u = d.users && d.users[0];
  return u ? { uid: u.localId } : null;
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST" && req.method !== "GET") { res.status(405).json({ error: "method" }); return; }
  if (!KEY) { res.status(503).json({ error: "not-configured" }); return; }
  const tok = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  const me = await verify(tok);
  if (!me) { res.status(401).json({ error: "unauthorized" }); return; }
  try {
    const r = await fetch("https://" + HOST + "/api/v1/turn/credentials?apiKey=" + encodeURIComponent(KEY), { method: "GET" });
    if (!r.ok) { res.status(502).json({ error: "upstream" }); return; }
    const list = await r.json();
    const arr = (Array.isArray(list) ? list : []).filter(x => x && x.urls).slice(0, 12)
      .map(x => ({ urls: x.urls, username: x.username, credential: x.credential }));
    res.status(200).json({ iceServers: arr });
  } catch (e) {
    res.status(500).json({ error: "server" });
  }
};
