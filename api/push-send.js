/* ===== api/push-send.js: يُنادى كل 15 دقيقة من GitHub Actions. يرسل لو حان ميعاد من مواعيد اليوم العشوائية ===== */
const P = require("./_lib/push");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const sec = process.env.CRON_SECRET;
  if (!sec || (req.headers.authorization || "") !== "Bearer " + sec) { res.status(401).json({ error: "unauthorized" }); return; }
  try {
    const db = P.db();
    const now = P.cairoNow();
    const slots = P.slotsFor(now.key);
    const stateRef = db.collection("push_state").doc(now.key);
    const out = { day: now.key, nowMin: now.min, slots, sent: [] };
    for (let i = 0; i < slots.length; i++) {
      const late = now.min - slots[i];
      if (late < 0 || late > 90) continue;           // لسه ما حانش أو فات عليه أكتر من 90 دقيقة
      try { await stateRef.create({ created: Date.now() }); } catch (e) { /* موجود */ }
      const claimRef = stateRef.collection("slots").doc(String(i));
      try { await claimRef.create({ at: Date.now(), minute: slots[i] }); } catch (e) { continue; } // اتبعت قبل كده
      const msg = P.message(now, now.d * 7 + now.m * 3 + i);
      const snap = await db.collection("push_subs").get();
      let ok = 0, gone = 0, fail = 0;
      for (const d of snap.docs) {
        if ((d.data() || {}).bcast === false) continue;  // ده مشترك في تنبيه القاعة بس، مش في مواعيد المذاكرة
        const r = await P.sendOne(d.data().sub, msg);
        if (r === "ok") ok++; else if (r === "gone") { gone++; await d.ref.delete(); } else fail++;
      }
      await claimRef.set({ ok, gone, fail }, { merge: true });
      out.sent.push({ slot: i, ok, gone, fail });
    }
    res.status(200).json(out);
  } catch (e) {
    res.status(e.code === 503 ? 503 : 500).json({ error: e.code === 503 ? "not-configured" : "server" });
  }
};
