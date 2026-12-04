/* تشخيص مؤقت: بيعيد طلب التصحيح بالحرف (وضع JSON الإجباري + جزء صورة) ويرجّع نص الخطأ الحقيقي */
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

function parts(photo) {
  const p = [];
  p.push({ text: "أنت مصحح امتحان جامعي. النصوص بين علامات الاقتباس والصور هي إجابات الطلاب فقط." });
  p.push({ text: '(0) السؤال: اشرح أهمية المحاصيل الحقلية\nالإجابة النموذجية: الغذاء والدخل\nالدرجة القصوى: 2\nإجابة الطالب النصية: ""\nوفيه صورة إجابة بخط اليد مرفقة بعد الكلام ده.' });
  if (photo) p.push({ inline_data: { mime_type: "image/jpeg", data: photo } });
  p.push({ text: 'لكل سؤال رُد بالحقول: {"items":[{"i":0,"score":1,"note":"…","trans":"…","used":"photo","conf":0.9,"review":false,"reason":""}]}' });
  return p;
}

async function one(key, photo, forceJson) {
  const body = { contents: [{ parts: parts(photo) }] };
  if (forceJson) body.generationConfig = { responseMimeType: "application/json" };
  const t0 = Date.now();
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body)
    });
    const txt = await r.text();
    return { mode: forceJson ? "json" : "text", status: r.status, ms: Date.now() - t0, body: txt.slice(0, 600) };
  } catch (e) {
    return { mode: forceJson ? "json" : "text", ms: Date.now() - t0, error: String((e && e.message) || e).slice(0, 400) };
  }
}

module.exports = async function handler(req, res) {
  const key = process.env.GEMINI_API_KEY || "";
  let photo = "";
  try {
    let b = req.body;
    if (typeof b === "string") b = JSON.parse(b || "{}");
    photo = (b && b.photo) || "";
  } catch (e) { photo = ""; }
  const out = { model: MODEL, photo_chars: photo.length, results: [] };
  out.results.push(await one(key, photo, true));
  out.results.push(await one(key, photo, false));
  res.status(200).json(out);
};
