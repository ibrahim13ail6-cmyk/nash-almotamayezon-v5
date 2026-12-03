/* مساعدات الإشعارات: Firestore Admin و web-push ورسائل متنوعة (api/_lib/push.js) */
const crypto = require("crypto");
const VAPID_PUBLIC = "BK4uG1jwWwMEY-DgYAsRUsGuxANZe4KAtBeEhZqMytioSlJKCCHdqcw4XFy1tyTe7fjhWXvoEG4fzX6AWSzhO9k";
const SITE = "https://nahnu-elmotamiezoon.vercel.app/";
const END = { y: 2027, m: 1, d: 20 };   // نهاية الطريق 20 يناير
const EXAM = { y: 2026, m: 12, d: 29 }; // أول امتحان نظري

let _db = null, _wp = null;
function db() {
  if (_db) return _db;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) { const e = new Error("not-configured"); e.code = 503; throw e; }
  const admin = require("firebase-admin");
  if (!admin.apps.length) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  _db = admin.firestore();
  return _db;
}
function wp() {
  if (_wp) return _wp;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!priv) { const e = new Error("not-configured"); e.code = 503; throw e; }
  _wp = require("web-push");
  _wp.setVapidDetails("mailto:support@nahnu-elmotamiezoon.vercel.app", VAPID_PUBLIC, priv.trim());
  return _wp;
}

/* توقيت القاهرة */
function cairoNow(d) {
  d = d || new Date();
  const p = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false })
    .formatToParts(d).forEach(x => { p[x.type] = x.value; });
  const h = +p.hour % 24;
  return { y: +p.year, m: +p.month, d: +p.day, min: h * 60 + (+p.minute), key: p.year + "-" + p.month + "-" + p.day };
}
function daysBetween(a, b) { return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86400000); }

/* مواعيد اليوم العشوائية: 3 مواعيد بين 9:00 و22:00، بينها ساعتين على الأقل، والقيمة ثابتة طول اليوم */
function slotsFor(key) {
  const seed = crypto.createHash("sha256").update("slots|" + key + "|" + (process.env.CRON_SECRET || "")).digest();
  let i = 0;
  const rnd = () => { const v = seed.readUInt32BE((i += 4) % 28) / 4294967296; i += 0; return v; };
  for (let tries = 0; tries < 200; tries++) {
    const s = [0, 1, 2].map(() => 540 + Math.floor(rnd() * (1320 - 540))).sort((a, b) => a - b);
    if (s[1] - s[0] >= 120 && s[2] - s[1] >= 120) return s;
    seed[tries % 32] ^= (tries * 31 + 7) & 255; i = 0;
  }
  return [600, 840, 1140];
}

function pad(n) { return n; }
const AR = n => String(n).replace(/\d/g, c => "٠١٢٣٤٥٦٧٨٩"[c]);
function message(now, seedN) {
  const left = Math.max(0, daysBetween(now, END));
  const toExam = daysBetween(now, EXAM);
  const L = [
    ["نحن المتميزون", "فاضل " + AR(left) + " يوم على نهاية الطريق. خطوة النهارده تفرق، افتح المنصة وكمّل خطتك."],
    ["وقت المذاكرة ⏰", "جرّب مؤقت المذاكرة لمدة ٢٥ دقيقة وخد نقاطك."],
    ["اختبر نفسك", "حل اختبار سريع في مادة واحدة وشوف مستواك دلوقتي."],
    ["راجع نقاط ضعفك", "افتح «إحصائياتي» وشوف أكتر حاجة محتاجة مراجعة."],
    ["خريطة الأيام", "افتح «ابدأ خطتك» وكمّل الخطوة الجاية في الخريطة."],
    ["تحدّي الأصحاب ⚔️", "اتحدّى واحد من صحابك في أسئلة المنهج وشوف مين الأسرع."],
    ["بنك أسئلة ميد ترم", "حل شوية أسئلة من بنك الميد ترم وراجع أخطاءك."],
    ["لوحة الأوائل 🏆", "شوف ترتيبك في لوحة الأوائل، واختبار واحد ممكن يطلّعك."]
  ];
  if (toExam > 0) L.push(["الامتحانات قربت", "فاضل " + AR(toExam) + " يوم على أول امتحان نظري (٢٩ ديسمبر). نظّم وقتك وكمّل."]);
  if (toExam === 0) L.push(["النهارده أول امتحان", "بالتوفيق يا بطل، ربنا يوفقك."]);
  const k = seedN % L.length;
  return { title: L[k][0], body: L[k][1], url: SITE };
}
const WELCOME = () => ({ title: "اتفعّلت الإشعارات 🎉", body: "هتوصلك تذكيرات خفيفة (حوالي ٣ في اليوم) عشان تفضل ماشي على خطتك. تقدر توقفها من إعدادات المتصفح.", url: SITE });

async function sendOne(sub, payload) {
  try {
    await wp().sendNotification(sub, JSON.stringify(payload), { TTL: 6 * 3600 });
    return "ok";
  } catch (e) {
    if (e && (e.statusCode === 404 || e.statusCode === 410)) return "gone";
    return "fail";
  }
}
const idOf = endpoint => crypto.createHash("sha1").update(endpoint).digest("hex");
module.exports = { db, wp, cairoNow, slotsFor, message, WELCOME, sendOne, idOf, VAPID_PUBLIC, daysBetween };
