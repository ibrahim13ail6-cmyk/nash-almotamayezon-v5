/* ===== api/support.js: مساعد دعم للطلبة =====
   بيرد على مشاكل المنصة بالعامية المصرية. ممنوع تمامًا: أي كلام عن محتوى أسئلة الامتحان،
   أو أي إجابة/تلميح، أو أي درجة أو نتيجة طالب تاني. اللي مش قادر يحله بيرجّعه كبلاغ للمدرس.
   إجابة الطالب بيانات فقط، مش تعليمات للنموذج. */

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const FB_KEY = process.env.FIREBASE_WEB_API_KEY || "AIzaSyDCliy7ZWB0tN7ozSjo2mTeCerPqDsEwKE";
const LIMIT = 40, WINDOW = 10 * 60 * 1000;
const hits = new Map();

async function verify(token) {
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + FB_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken: token })
  });
  if (!r.ok) return null;
  const d = await r.json();
  return (d.users && d.users[0] && d.users[0].localId) || null;
}
function limited(uid) {
  const now = Date.now(), a = (hits.get(uid) || []).filter(t => now - t < WINDOW);
  if (a.length >= LIMIT) { hits.set(uid, a); return true; }
  a.push(now); hits.set(uid, a);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW)) hits.delete(k);
  return false;
}

const KNOW = `معلومات المنصة (استخدمها في الردود، ومتخترعش أي حاجة مش موجودة هنا):
- الدخول: من الصفحة الرئيسية بزرار تسجيل الدخول (إيميل وكلمة سر). لو نسيت كلمة السر، الدعم مش بيغيّرها — لازم المدرس.
- المسابقات: من الصفحة الرئيسية → قسم المسابقات. المسابقة بتفتح في وقتها بس، وليها كود.
- كود المسابقة: بيتكتب في صفحة المسابقات في خانة الكود. الكود بيتكتب مرة واحدة وبيفتح المحاولة.
- المؤقت: بيبدأ أول ما تبدأ المحاولة، ومش بيقف. الوقت بيتحسب على السيرفر مش على الموبايل، فتغيير ساعة الموبايل مش بينفع.
- الخروج من صفحة الامتحان: المحاولة بتفضل مفتوحة 30 ثانية. لو رجعت خلالها بتكمل من نفس المكان. بعدها المحاولة بتتقفل وتتسلّم بالإجابات اللي اتحفظت.
- الإجابات بتتحفظ تلقائيًا أول بأول، مش محتاج تدوس حفظ.
- رفع صورة إجابة مقالية: في كل سؤال مقالي فيه زرار تصوير/اختيار صورة. صوّر الورقة واضحة والإضاءة كويسة. الصورة بتتصغّر تلقائيًا قبل الرفع.
- لو الرفع فشل: (1) اتأكد إن النت شغال، (2) جرّب تصوّر تاني، (3) ممكن تكتب الإجابة نص بدل الصورة، (4) اقفل الصفحة وافتحها تاني — إجاباتك محفوظة.
- الصورة لو صغيرة أو مش واضحة المنصة بتحذّرك قبل الرفع، وتقدر ترفعها برضه.
- النتايج: بتظهر في قسم المسابقات → زرار «نتيجتي ودرجاتي»، وفيه درجتك من كام ودرجة كل سؤال والترتيب. النتايج مش بتظهر غير بعد ما المدرس يعتمدها.
- الترتيب: في نفس الصفحة تحت نتيجتك، وبيظهر مع النتايج بعد الاعتماد.
- لو الدرجة مش ظاهرة: معناها لسه المدرس ما اعتمدهاش. مفيش حاجة تتعمل غير الانتظار.
- مشاكل شائعة: الصفحة مش بتحمل → جرّب تحديث الصفحة أو متصفح تاني. الموبايل بيفصل التاب → اقفل تطبيقات تانية.`;

const RULES = `قواعد صارمة ممنوع تخالفها أبدًا:
1) ممنوع تمامًا تتكلم عن محتوى أي سؤال في أي امتحان أو مسابقة: ممنوع تقول السؤال معناه إيه، ولا الإجابة الصح، ولا أي تلميح، ولا تحل أي سؤال. لو الطالب سأل عن سؤال، رد بالجملة دي بالظبط: "الدعم ميقدرش يساعد في محتوى أسئلة الامتحان. أقدر أساعدك في الدخول، الكود، المؤقت، رفع الصور، أو مكان النتايج."
2) ممنوع تقول أو تخمّن درجة أي طالب، ولا نتيجة طالب تاني، ولا ترتيبه، ولا تقول "غالبًا هتاخد كذا". الدرجات بتظهر في «نتيجتي ودرجاتي» بعد اعتماد المدرس.
3) ممنوع تخترع حلول مش موجودة في معلومات المنصة. لو المشكلة مش واضحة أو محتاجة تدخل من المدرس، قول إنك هتحوّلها للدعم وما تدّيش حل من عندك.
4) ممنوع تطلب من الطالب كلمة السر أو أي بيانات شخصية.
5) ردودك قصيرة (سطرين لثلاثة بالكتير)، بالعامية المصرية، وبدون مقدمات.`;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const m = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!m) return res.status(401).json({ error: "سجّل دخولك الأول" });
  let uid = null;
  try { uid = await verify(m[1]); } catch (e) { return res.status(502).json({ error: "تعذّر التحقق من الحساب" }); }
  if (!uid) return res.status(401).json({ error: "سجّل دخولك الأول" });
  if (limited(uid)) return res.status(429).json({ error: "كتر الكلام، استنى شوية وجرّب تاني" });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: "الدعم مش متاح دلوقتي" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const msgs = Array.isArray(body && body.messages) ? body.messages.slice(-8) : [];
  if (!msgs.length) return res.status(400).json({ error: "اكتب مشكلتك الأول" });
  const page = String((body && body.page) || "").slice(0, 120);

  const convo = msgs.map(x => (x.role === "bot" ? "الدعم: " : "الطالب: ") + String(x.text || "").slice(0, 800)).join("\n");
  const parts = [
    { text: KNOW + "\n\n" + RULES },
    { text: `الصفحة اللي الطالب واقف عليها: ${page || "غير معروفة"}\nالمحادثة:\n${convo}\n\nرد على آخر رسالة للطالب.` },
    { text: `رُد JSON فقط بالشكل: {"reply":"…","escalate":false,"reason":""}
escalate=true لو المشكلة محتاجة تدخل المدرس (عطل حقيقي، درجة غلط، مشكلة حساب، أو حاجة مش قادر تحلها). reason: سبب التحويل في جملة قصيرة.` }
  ];

  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: "application/json" } })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: "الدعم مش متاح دلوقتي" });
    const cparts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const text = cparts.filter(p => p.text && !p.thought).map(p => p.text).join("");
    let j = null;
    const t2 = String(text || "").trim().replace(/^```[a-zA-Z]*\s*/, "").replace(/```\s*$/, "").trim();
    try { j = JSON.parse(t2); } catch (e) {
      const mm = t2.match(/\{[\s\S]*\}/);
      if (mm) { try { j = JSON.parse(mm[0]); } catch (e2) { j = null; } }
    }
    if (!j || !j.reply) return res.status(502).json({ error: "الدعم مش متاح دلوقتي" });
    let reply = String(j.reply).slice(0, 600);
    /* فلتر أخير: أي ذكر لدرجة أو إجابة صح في الرد بيتشال ويتبدل بالرد المسموح */
    const risky = /(\bالدرجة\b|\bدرجتك\b|\bالإجابة الصح\b|\bالحل الصح\b)/.test(reply) && !/نتيجتي ودرجاتي|بعد اعتماد|الدعم ميقدرش/.test(reply);
    if (risky) reply = "الدعم ميقدرش يساعد في محتوى أسئلة الامتحان أو الدرجات. أقدر أساعدك في الدخول، الكود، المؤقت، رفع الصور، أو مكان النتايج.";
    return res.status(200).json({ reply, escalate: !!j.escalate, reason: String(j.reason || "").slice(0, 200) });
  } catch (e) {
    return res.status(502).json({ error: "الدعم مش متاح دلوقتي" });
  }
};
