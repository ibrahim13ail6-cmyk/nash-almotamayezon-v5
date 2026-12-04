/* تشخيص مؤقت: بيقول سبب فشل نداء التصحيح من غير ما يطلع أي مفتاح */
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
module.exports = async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY || "";
  const out = {
    key_len: key.length,
    key_has_space_or_newline: /[\s]/.test(key),

    model: MODEL,
    model_env_set: !!process.env.GEMINI_MODEL,
    node: process.version
  };
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts: [{ text: "قل: تم" }] }] })
    });
    out.provider_status = r.status;
    out.provider_body = (await r.text()).slice(0, 500);
  } catch (e) {
    out.fetch_error = String((e && e.message) || e).slice(0, 300);
  }
  res.status(200).json(out);
};
