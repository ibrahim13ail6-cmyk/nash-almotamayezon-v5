/* ===== friends.js — تحدّي الأصحاب: كود لكل طالب + أصحاب + تحدّيات (معركة الأبواب) =====
   يحتاج: Firebase Auth + Firestore (موجودين في core.js) وقواعد firestore-rules-add.txt
   الواجهة العامة: openChallenge() و chPing()  */
(function(){
"use strict";
const GAME="<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>تحدّي المتميزون</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\">\n<link href=\"https://fonts.googleapis.com/css2?family=Lalezar&family=Tajawal:wght@400;500;700;800&display=swap\" rel=\"stylesheet\">\n<style>\n:root{\n  --ink:#10305a; --ink-soft:#4b6a8c; --sky:#e4f3fa; --sky-2:#c6e3f1; --paper:#fff;\n  --orange:#ff8a1f; --orange-d:#d96a00; --wa:#25d366; --wa-d:#17a34a; --bad:#c62828; --line:#c9dfeb;\n  --display:\"Lalezar\",\"Tajawal\",system-ui,sans-serif; --body:\"Tajawal\",system-ui,-apple-system,\"Segoe UI\",sans-serif;\n}\n*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}\nhtml{-webkit-text-size-adjust:100%}\nbody{font-family:var(--body);color:var(--ink);min-height:100vh;min-height:100dvh;min-height:100dvh;line-height:1.6;\n  background:\n    radial-gradient(420px 420px at 100% 0%,#fff6 0,#fff0 70%),\n    radial-gradient(520px 520px at 0% 100%,#ffb76b55 0,#ffb76b00 70%),\n    linear-gradient(180deg,var(--sky),var(--sky-2));\n  background-attachment:fixed}\n.app{max-width:520px;margin:0 auto;padding:max(16px,env(safe-area-inset-top)) 16px max(28px,env(safe-area-inset-bottom))}\n.brand{display:flex;align-items:center;gap:8px;font-weight:800;font-size:.95rem;color:var(--ink-soft);padding:6px 0 2px;margin-bottom:10px}\n.brand i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--paper);font-style:normal;box-shadow:0 2px 0 var(--line)}\n.hero{font-family:var(--display);font-weight:400;font-size:clamp(2.7rem,13vw,4rem);line-height:1.05;margin:14px 0 8px;\n  text-shadow:3px 3px 0 #fff,6px 6px 0 #10305a22}\n.lead{font-size:1.05rem;color:var(--ink-soft);margin-bottom:18px;max-width:34ch}\n.view[hidden]{display:none}\n.card{background:var(--paper);border-radius:20px;padding:16px;margin-bottom:14px;box-shadow:0 3px 0 var(--line),0 14px 28px -18px #10305a66}\n.card h2{font-size:1.05rem;font-weight:800;margin-bottom:10px}\nlabel.f{display:block;font-weight:700;font-size:.92rem;margin:12px 0 6px}\ninput[type=text]{width:100%;min-height:48px;border:2px solid var(--line);border-radius:14px;padding:8px 14px;font:inherit;font-size:1.05rem;color:var(--ink);background:#f7fcff}\ninput[type=text]:focus{outline:3px solid #ff8a1f55;border-color:var(--orange)}\n.chips,.seg{display:grid;gap:8px}\n.chips{grid-template-columns:repeat(2,1fr)}\n.seg{grid-template-columns:repeat(4,1fr)}\n.opt input{position:absolute;opacity:0;pointer-events:none}\n.opt span{display:flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:6px 8px;border-radius:14px;border:2px solid var(--line);background:#f7fcff;font-weight:700;cursor:pointer;text-align:center;transition:transform .1s}\n.opt input:checked+span{background:var(--ink);border-color:var(--ink);color:#fff}\n.opt input:focus-visible+span{outline:3px solid var(--orange);outline-offset:2px}\n.opt span:active{transform:scale(.97)}\n.opt{position:relative}\n.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;border:0;border-radius:16px;padding:10px 16px;font:inherit;font-weight:800;font-size:1.1rem;color:#fff;cursor:pointer;text-decoration:none;\n  background:var(--orange);box-shadow:0 4px 0 var(--orange-d);transition:transform .08s,box-shadow .08s}\n.btn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--orange-d)}\n.btn:focus-visible{outline:3px solid var(--ink);outline-offset:3px}\n.btn.wa{background:var(--wa);box-shadow:0 4px 0 var(--wa-d)}\n.btn.wa:active{box-shadow:0 1px 0 var(--wa-d)}\n.btn.ghost{background:#fff;color:var(--ink);box-shadow:0 3px 0 var(--line);border:2px solid var(--line);min-height:46px;font-size:1rem}\n.btn.ink{background:var(--ink);box-shadow:0 4px 0 #0a1f3c}\n.row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}\n.join{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}\n.join .btn{width:auto;min-width:96px}\n.join input{direction:ltr;text-align:center;letter-spacing:.15em;font-weight:800;font-family:ui-monospace,Menlo,Consolas,monospace;text-transform:uppercase}\n.err{color:var(--bad);font-weight:700;font-size:.9rem;min-height:1.4em;margin-top:6px}\n\n/* تذكرة التحدي */\n.ticket{position:relative;background:var(--paper);border-radius:22px;box-shadow:0 3px 0 var(--line),0 18px 30px -18px #10305a88;margin-bottom:14px;overflow:hidden}\n.t-top{padding:18px 18px 16px;text-align:center}\n.t-top .who{font-weight:700;color:var(--ink-soft);font-size:.95rem}\n.t-top .subj{font-family:var(--display);font-size:2.1rem;line-height:1.2;margin:2px 0 10px}\n.facts{display:flex;justify-content:center;gap:10px;flex-wrap:wrap}\n.facts b{background:var(--sky);border-radius:999px;padding:4px 14px;font-weight:800;font-size:.95rem}\n.tear{position:relative;border-top:3px dashed var(--line);margin:0 22px}\n.tear::before,.tear::after{content:\"\";position:absolute;top:-17px;width:30px;height:30px;border-radius:50%;background:var(--sky-2)}\n.tear::before{right:-37px}.tear::after{left:-37px}\n.t-bot{padding:14px 18px 18px;text-align:center}\n.t-bot small{display:block;color:var(--ink-soft);font-weight:700;margin-bottom:4px}\n.code{direction:ltr;unicode-bidi:isolate;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:clamp(2rem,11vw,2.9rem);letter-spacing:.14em;line-height:1.2;user-select:all;-webkit-user-select:all;padding-inline-start:.14em}\n.pop{animation:pop .35s cubic-bezier(.2,1.4,.4,1)}\n@keyframes pop{from{transform:scale(.92) translateY(10px);opacity:0}to{transform:none;opacity:1}}\n\n/* العدّ التنازلي */\n.ready{min-height:60vh;display:grid;place-content:center;text-align:center;gap:8px}\n.ready .n{font-family:var(--display);font-size:7rem;line-height:1}\n.ready p{color:var(--ink-soft);font-weight:700}\n\n.toast{position:fixed;inset-inline:16px;bottom:max(18px,env(safe-area-inset-bottom));margin:auto;max-width:360px;background:var(--ink);color:#fff;padding:12px 16px;border-radius:14px;text-align:center;font-weight:700;opacity:0;transform:translateY(12px);pointer-events:none;transition:.25s}\n.toast.on{opacity:1;transform:none}\n@media (max-width:360px){.seg{grid-template-columns:repeat(2,1fr)}}\n@media (min-width:700px){.app{padding-top:36px}.hero{font-size:4.4rem}}\n@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n\n#vBattle{padding-bottom:20px}\n.bt-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-weight:800;margin:6px 0 8px}\n.bt-rnd{background:#fff;border-radius:999px;padding:4px 14px;box-shadow:0 2px 0 var(--line)}\n.bt-time{font-family:var(--display);font-size:1.9rem;min-width:2.2ch;text-align:center;line-height:1}\n.bt-bar{height:10px;border-radius:99px;background:#fff;overflow:hidden;box-shadow:inset 0 0 0 2px var(--line)}\n.bt-bar i{display:block;height:100%;width:100%;background:var(--orange);transform-origin:right;transition:transform .1s linear}\n.bt-arena{position:relative;display:flex;justify-content:space-between;align-items:flex-end;gap:8px;margin:14px 0 10px;padding:14px 10px;border-radius:22px;\n  background:linear-gradient(180deg,#ffffffcc,#ffffff66);box-shadow:inset 0 0 0 2px #fff,0 12px 24px -18px #10305a88;perspective:900px;overflow:hidden}\n.bt-arena::after{content:\"\";position:absolute;inset:0;background:#ef4444;opacity:0;pointer-events:none}\n.bt-arena.hit::after{animation:btFlash .4s ease-out}\n.bt-vs{position:absolute;inset-inline:0;top:52%;text-align:center;font-family:var(--display);font-size:1.7rem;opacity:.35;pointer-events:none}\n.bt-side{width:45%;max-width:185px;position:relative}\n.bt-name{display:flex;justify-content:space-between;gap:6px;font-weight:800;font-size:.88rem;margin-bottom:4px}\n.bt-name span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.bt-track{position:relative;height:18px;border-radius:99px;background:#10305a22;overflow:hidden;box-shadow:inset 0 0 0 2px #fff;margin-bottom:12px}\n.bt-ghost,.bt-fill{position:absolute;top:0;bottom:0;right:0;width:100%;border-radius:99px;transition:width .55s cubic-bezier(.3,.8,.3,1),background .3s}\n.opp .bt-ghost,.opp .bt-fill{right:auto;left:0}\n.bt-ghost{background:#fca5a5;transition-duration:.9s;transition-delay:.4s}\n.bt-fill{background:#22c55e}.bt-fill.mid{background:#f59e0b}.bt-fill.low{background:#ef4444}\n\n.bt-door{position:relative;height:200px;--c:#1d6fb8;--cd:#0e4a80;transform:rotateY(14deg);transform-style:preserve-3d}\n.opp .bt-door{--c:#e2611a;--cd:#a8410a;transform:rotateY(-14deg)}\n.bt-frame{position:absolute;inset:0;border-radius:90px 90px 8px 8px;background:var(--cd);box-shadow:0 8px 0 var(--cd),0 14px 18px -8px #0006}\n.bt-room{position:absolute;inset:8px;border-radius:82px 82px 2px 2px;display:grid;place-items:center;overflow:hidden;\n  background:radial-gradient(circle at 50% 65%,#fff 0,#ffe6a0 38%,#8a5a1c 100%);filter:brightness(.55);transition:filter .45s}\n.bt-av{font-size:3.4rem;transform:translateY(10px) scale(.75);opacity:.4;transition:transform .45s,opacity .45s}\n.open .bt-room{filter:brightness(1.15)}\n.open .bt-av{transform:none;opacity:1}\n.bt-leaf{position:absolute;top:8px;bottom:8px;width:calc(50% - 8px);background:linear-gradient(90deg,var(--c),var(--cd));\n  box-shadow:inset 0 0 0 5px #ffffff26;transition:transform .55s cubic-bezier(.5,.1,.2,1);backface-visibility:hidden}\n.bt-leaf::after{content:\"\";position:absolute;top:52%;width:9px;height:9px;border-radius:50%;background:#ffd36b}\n.bt-l1{right:8px;border-radius:0 82px 0 2px;transform-origin:right center}\n.bt-l1::after{left:8px}\n.bt-l2{left:8px;border-radius:82px 0 2px 0;transform-origin:left center}\n.bt-l2::after{right:8px}\n.open .bt-l1{transform:rotateY(-105deg)}\n.open .bt-l2{transform:rotateY(105deg)}\n.bt-door.shake{animation:btShake .5s}\n.bt-door.ko{filter:grayscale(1) brightness(.7)}\n.bt-door.win .bt-room{filter:brightness(1.3) saturate(1.3)}\n.bt-dmg{position:absolute;inset-inline:0;top:20%;text-align:center;font-family:var(--display);font-size:2.3rem;color:#ef4444;text-shadow:2px 2px 0 #fff,-1px -1px 0 #fff;opacity:0;pointer-events:none}\n.bt-dmg.go{animation:btFloat .95s ease-out}\n.bt-orb{position:absolute;left:0;width:38px;height:10px;border-radius:10px;display:none;pointer-events:none;background:linear-gradient(to right,#fff 0,var(--oc,#38bdf8) 35%,transparent 100%);box-shadow:0 0 14px 4px var(--oc,#38bdf8)}\n@keyframes btShake{0%,100%{translate:0 0}15%{translate:-10px 0}30%{translate:9px 0}45%{translate:-7px 0}60%{translate:6px 0}80%{translate:-3px 0}}\n@keyframes btFloat{0%{opacity:0;translate:0 14px;scale:.6}20%{opacity:1;scale:1.15}100%{opacity:0;translate:0 -56px;scale:1}}\n@keyframes btFlash{0%{opacity:.35}100%{opacity:0}}\n\n.bt-msg{min-height:1.7em;text-align:center;font-weight:800;margin:4px 0 8px}\n.bt-q{background:#fff;border-radius:20px;padding:14px;box-shadow:0 3px 0 var(--line),0 14px 28px -18px #10305a66}\n.bt-q h3{font-size:1.1rem;font-weight:800;line-height:1.55;margin-bottom:12px}\n.bt-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.bt-ans{min-height:54px;border:2px solid var(--line);border-radius:14px;background:#f7fcff;font:inherit;font-weight:700;font-size:.98rem;color:var(--ink);padding:8px;cursor:pointer;transition:transform .08s}\n.bt-ans:active{transform:scale(.97)}\n.bt-ans:focus-visible{outline:3px solid var(--orange);outline-offset:2px}\n.bt-ans.ok{background:#dcfce7;border-color:#22c55e}\n.bt-ans.no{background:#fee2e2;border-color:#ef4444}\n.bt-ans[disabled]{cursor:default;transform:none}\n.bt-end{text-align:center}\n.bt-end .big{font-size:4rem;line-height:1.1}\n.bt-end h2{font-family:var(--display);font-weight:400;font-size:2.2rem;margin:4px 0 6px}\n.bt-end p{color:var(--ink-soft);font-weight:700;margin-bottom:12px}\n@media (max-width:380px){.bt-opts{grid-template-columns:1fr}.bt-door{height:170px}}\n@media (prefers-reduced-motion:reduce){.bt-door{transform:none}.opp .bt-door{transform:none}}\n.bt-spark{position:absolute;left:50%;top:48%;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;opacity:0;pointer-events:none;scale:.3;\n  background:radial-gradient(circle,#fff 0,#fde047 30%,#fb923c55 55%,transparent 70%)}\n.bt-spark.go{animation:btSpark .45s ease-out}\n@keyframes btSpark{0%{opacity:1;scale:.3}100%{opacity:0;scale:1.4}}\nbutton,a.btn{touch-action:manipulation}\n\n</style>\n<style>input,textarea,select{font-size:16px!important}html,body{overflow-x:hidden;-webkit-text-size-adjust:100%}</style>\n</head>\n<body>\n<main class=\"app\">\n\n  <header class=\"brand\"><i>🧪</i> منصة نحن المتميزون</header>\n\n  <!-- شاشة البداية -->\n  <section id=\"vHome\" class=\"view\">\n    <h1 class=\"hero\">تحدّي<br>المتميزين</h1>\n    <p class=\"lead\">اختر المادة وابعت الكود لزمايلك على الواتساب، وشوفوا مين الأسرع والأدق.</p>\n\n    <form id=\"fCreate\" class=\"card\" novalidate>\n      <h2>اصنع تحدّيك</h2>\n\n      <label class=\"f\" for=\"name\">اسمك</label>\n      <input id=\"name\" type=\"text\" maxlength=\"20\" autocomplete=\"nickname\" placeholder=\"اكتب اسمك هنا\" enterkeyhint=\"done\">\n\n      <label class=\"f\" id=\"lSubj\">المادة</label>\n      <div class=\"chips\" role=\"radiogroup\" aria-labelledby=\"lSubj\" id=\"subjects\"></div>\n\n      <label class=\"f\" id=\"lLec\">المحاضرة</label>\n      <div class=\"seg\" role=\"radiogroup\" aria-labelledby=\"lLec\" id=\"lecs\"></div>\n\n      <label class=\"f\" id=\"lCnt\">عدد الأسئلة</label>\n      <div class=\"seg\" role=\"radiogroup\" aria-labelledby=\"lCnt\" id=\"counts\"></div>\n\n      <label class=\"f\" id=\"lTim\">وقت السؤال بالثواني</label>\n      <div class=\"seg\" role=\"radiogroup\" aria-labelledby=\"lTim\" id=\"times\"></div>\n\n      <p class=\"err\" id=\"eCreate\" role=\"alert\"></p>\n      <button class=\"btn\" type=\"submit\">أنشئ كود التحدّي</button>\n    </form>\n\n    <form id=\"fJoin\" class=\"card\" novalidate>\n      <h2>معاك كود تحدّي؟</h2>\n      <div class=\"join\">\n        <div>\n          <label class=\"f\" for=\"joinCode\" style=\"margin-top:0\">الكود</label>\n          <input id=\"joinCode\" type=\"text\" maxlength=\"9\" inputmode=\"text\" autocapitalize=\"characters\" autocomplete=\"off\" spellcheck=\"false\" placeholder=\"XXX-XXXX\">\n        </div>\n        <button class=\"btn ink\" type=\"submit\">ادخل</button>\n      </div>\n      <p class=\"err\" id=\"eJoin\" role=\"alert\"></p>\n    </form>\n  </section>\n\n  <!-- تذكرة التحدّي -->\n  <section id=\"vTicket\" class=\"view\" hidden>\n    <div class=\"ticket pop\" id=\"ticket\">\n      <div class=\"t-top\">\n        <p class=\"who\" id=\"tWho\"></p>\n        <h2 class=\"subj\" id=\"tSubj\"></h2>\n        <div class=\"facts\"><b id=\"tCnt\"></b><b id=\"tTim\"></b></div>\n      </div>\n      <div class=\"tear\"></div>\n      <div class=\"t-bot\">\n        <small>كود التحدّي</small>\n        <div class=\"code\" id=\"tCode\"></div>\n      </div>\n    </div>\n    <a class=\"btn wa\" id=\"waBtn\" target=\"_blank\" rel=\"noopener\">💬 شارك على الواتساب</a>\n    <div class=\"row\">\n      <button class=\"btn ghost\" id=\"copyBtn\" type=\"button\">نسخ الكود</button>\n      <button class=\"btn ghost\" id=\"copyLink\" type=\"button\">نسخ الرابط</button>\n    </div>\n    <button class=\"btn\" id=\"startBtn\" type=\"button\" style=\"margin-top:14px\">ابدأ التحدّي</button>\n    <button class=\"btn ghost\" id=\"backBtn\" type=\"button\" style=\"margin-top:10px\">رجوع</button>\n  </section>\n\n  <!-- الاستعداد -->\n  <section id=\"vReady\" class=\"view ready\" hidden aria-live=\"polite\">\n    <div class=\"n\" id=\"rN\">3</div>\n    <p id=\"rMsg\">استعد…</p>\n  </section>\n\n\n  <!-- شاشة المعركة -->\n  <section id=\"vBattle\" class=\"view\" hidden>\n    <div class=\"bt-top\"><span class=\"bt-rnd\" id=\"bRnd\"></span><span class=\"bt-time\" id=\"bTime\"></span></div>\n    <div class=\"bt-bar\"><i id=\"bTb\"></i></div>\n    <div class=\"bt-arena\" id=\"bArena\">\n    <div class=\"bt-side me\">\n      <div class=\"bt-name\"><span id=\"bmN\"></span><span id=\"bmP\">100%</span></div>\n      <div class=\"bt-track\"><i class=\"bt-ghost\" id=\"bmG\"></i><i class=\"bt-fill\" id=\"bmF\"></i></div>\n      <div class=\"bt-door\" id=\"bmD\">\n        <div class=\"bt-frame\"></div>\n        <div class=\"bt-room\"><span class=\"bt-av\">🧑‍🔬</span></div>\n        <div class=\"bt-leaf bt-l1\"></div><div class=\"bt-leaf bt-l2\"></div>\n        <i class=\"bt-spark\" id=\"bmS\"></i><div class=\"bt-dmg\" id=\"bmX\"></div>\n      </div>\n    </div>\n      <div class=\"bt-vs\">VS</div>\n    <div class=\"bt-side opp\">\n      <div class=\"bt-name\"><span id=\"boN\"></span><span id=\"boP\">100%</span></div>\n      <div class=\"bt-track\"><i class=\"bt-ghost\" id=\"boG\"></i><i class=\"bt-fill\" id=\"boF\"></i></div>\n      <div class=\"bt-door\" id=\"boD\">\n        <div class=\"bt-frame\"></div>\n        <div class=\"bt-room\"><span class=\"bt-av\">🦹</span></div>\n        <div class=\"bt-leaf bt-l1\"></div><div class=\"bt-leaf bt-l2\"></div>\n        <i class=\"bt-spark\" id=\"boS\"></i><div class=\"bt-dmg\" id=\"boX\"></div>\n      </div>\n    </div>\n      <i class=\"bt-orb\" id=\"bOrb\"></i>\n    </div>\n    <p class=\"bt-msg\" id=\"bMsg\" aria-live=\"polite\"></p>\n    <div class=\"bt-q\" id=\"bQ\"><h3 id=\"bQt\"></h3><div class=\"bt-opts\" id=\"bOpts\"></div></div>\n    <div class=\"bt-end card\" id=\"bEnd\" hidden>\n      <div class=\"big\" id=\"eIcon\"></div><h2 id=\"eTitle\"></h2><p id=\"eSub\"></p>\n      <a class=\"btn wa\" id=\"eWa\" target=\"_blank\" rel=\"noopener\">💬 شارك نتيجتك على الواتساب</a>\n      <div class=\"row\"><button class=\"btn\" id=\"eAgain\" type=\"button\">العب تاني</button>\n      <button class=\"btn ghost\" id=\"eHome\" type=\"button\">الرئيسية</button></div>\n    </div>\n  </section>\n\n</main>\n<div class=\"toast\" id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n\n<script>\n(()=>{\n\"use strict\";\n/* ===== الإعدادات (عدّلها حسب مواد المنصة) ===== */\nconst SUBJECTS=(()=>{const a=(window.CH_INIT&&CH_INIT.subjects&&CH_INIT.subjects.length?CH_INIT.subjects:[{n:\"نبات\",e:\"🌿\"},{n:\"حيوان زراعي\",e:\"🐄\"},{n:\"كيمياء\",e:\"🧪\"}]).slice(0,7);a.push({n:\"منوّع\",e:\"🎲\"});return a})();\nconst COUNTS=[5,10,15,20];      // 4 اختيارات بالظبط\nconst TIMES=[15,20,30,45];      // 4 اختيارات بالظبط\n\n/* ===== ترميز الكود: مادة(3بت) + عدد(2) + وقت(2) + seed(20) + checksum(5) → 7 خانات ===== */\nconst AL=\"0123456789ABCDEFGHJKMNPQRSTVWXYZ\", SEED_MAX=1048576;\nconst chk=v=>{let s=0;while(v>0){s+=v%32;v=Math.floor(v/32)}return(s*7+3)%32};\nconst randSeed=()=>{try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%SEED_MAX}catch(e){return Math.floor(Math.random()*SEED_MAX)}};\nfunction encode(c){\n  const val=((c.s*4+c.c)*4+c.t)*SEED_MAX+c.seed;\n  let full=val*32+chk(val),out=\"\";\n  for(let i=0;i<7;i++){out=AL[full%32]+out;full=Math.floor(full/32)}\n  return out;\n}\nfunction clean(t){return String(t||\"\").toUpperCase().replace(/O/g,\"0\").replace(/[IL]/g,\"1\").replace(/[^0-9A-Z]/g,\"\")}\nfunction decode(raw){\n  const code=clean(raw);\n  if(code.length!==7)return null;\n  let full=0;\n  for(const ch of code){const i=AL.indexOf(ch);if(i<0)return null;full=full*32+i}\n  const val=Math.floor(full/32);\n  if(chk(val)!==full%32)return null;\n  const seed=val%SEED_MAX;let r=Math.floor(val/SEED_MAX);\n  const t=r%4;r=Math.floor(r/4);const c=r%4,s=Math.floor(r/4);\n  if(s>=SUBJECTS.length)return null;\n  return{s,c,t,seed,code};\n}\nconst fmt=c=>c.slice(0,3)+\"-\"+c.slice(3);\nconst toCfg=d=>({code:d.code,subject:SUBJECTS[d.s].n,subjectIndex:d.s,count:COUNTS[d.c],seconds:TIMES[d.t],seed:d.seed});\n\n/* مولّد أرقام عشوائي ثابت بالـ seed: الكل يطلع له نفس ترتيب الأسئلة (للجزء 2) */\nfunction rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}\n\n/* ===== واجهة ===== */\nconst $=id=>document.getElementById(id);\nconst post=(ch,x)=>{try{parent.postMessage(Object.assign({ch},x||{}),\"*\")}catch(e){}};\nconst views={home:$(\"vHome\"),ticket:$(\"vTicket\"),ready:$(\"vReady\")};\nconst show=k=>{if(k===\"home\"&&window.CH_INIT&&CH_INIT.auto&&CH_INIT.auto.s!==undefined){post(\"close\");return}for(const x in views)views[x].hidden=x!==k;window.scrollTo(0,0)};\nlet toastT;const toast=m=>{const t=$(\"toast\");t.textContent=m;t.classList.add(\"on\");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove(\"on\"),2200)};\n\nfunction radios(box,name,items,label,sel){\n  box.innerHTML=items.map((it,i)=>`<label class=\"opt\"><input type=\"radio\" name=\"${name}\" value=\"${i}\" ${i===sel?\"checked\":\"\"}><span>${label(it)}</span></label>`).join(\"\");\n}\nradios($(\"subjects\"),\"subj\",SUBJECTS,s=>`${s.e} ${s.n}`,(window.CH_INIT&&CH_INIT.preset&&SUBJECTS.findIndex(s=>s.n===CH_INIT.preset)>=0)?SUBJECTS.findIndex(s=>s.n===CH_INIT.preset):0);\nradios($(\"counts\"),\"cnt\",COUNTS,c=>c,1);\nradios($(\"times\"),\"tim\",TIMES,t=>t,1);\nconst val=n=>+document.querySelector(`input[name=${n}]:checked`).value;\n/* أسئلة المحاضرة: كل محاضرة ليها بنكها من المنصة */\nconst lecsOf=s=>((window.CH_INIT&&CH_INIT.lectures&&CH_INIT.lectures[s])||[]);\nfunction renderLecs(){const sj=SUBJECTS[val(\"subj\")];const L=sj?lecsOf(sj.n):[];radios($(\"lecs\"),\"lec\",[{t:\"كل المحاضرات\"}].concat(L),x=>x.t,0)}\n$(\"subjects\").addEventListener(\"change\",renderLecs);renderLecs();\n\ntry{$(\"name\").value=localStorage.getItem(\"ch_name\")||\"\"}catch(e){}\nif(window.CH_INIT&&CH_INIT.name)$(\"name\").value=CH_INIT.name;\nconst myName=()=>{const n=$(\"name\").value.trim().slice(0,20);try{localStorage.setItem(\"ch_name\",n)}catch(e){}return n};\n\nlet cur=null; // التحدّي الحالي\nconst BASE=(window.CH_INIT&&CH_INIT.base)||(location.origin+location.pathname);\nconst link=code=>BASE+\"?c=\"+code;\n\nfunction openTicket(d,host){\n  cur=toCfg(d);cur.host=host;\n  $(\"tWho\").textContent=host?`${host} بيتحداك في`:\"تحدّي جديد في\";\n  $(\"tSubj\").textContent=`${SUBJECTS[d.s].e} ${cur.subject}`;\n  $(\"tCnt\").textContent=`${cur.count} أسئلة`;\n  $(\"tTim\").textContent=`${cur.seconds} ثانية للسؤال`;\n  $(\"tCode\").textContent=fmt(cur.code);\n  const msg=`⚔️ ${host||\"زميلك\"} بيتحداك في «${cur.subject}» على منصة نحن المتميزون!\\n`+\n    `${cur.count} أسئلة، و${cur.seconds} ثانية للسؤال.\\n\\nكود التحدّي: ${fmt(cur.code)}\\nادخل من هنا 👇\\n${link(cur.code)}`;\n  cur.shareText=msg;\n  $(\"waBtn\").href=\"https://wa.me/?text=\"+encodeURIComponent(msg);\n  const tk=$(\"ticket\");tk.classList.remove(\"pop\");void tk.offsetWidth;tk.classList.add(\"pop\");\n  show(\"ticket\");\n}\n\n$(\"fCreate\").addEventListener(\"submit\",e=>{\n  e.preventDefault();\n  const name=myName();\n  if(name.length<2){$(\"eCreate\").textContent=\"اكتب اسمك الأول (حرفين على الأقل).\";$(\"name\").focus();return}\n  $(\"eCreate\").textContent=\"\";\n  const d={s:val(\"subj\"),c:val(\"cnt\"),t:val(\"tim\"),seed:randSeed()};\n  d.code=encode(d);\n  const pre=toCfg(d);pre.lec=val(\"lec\");pre.qs=window.buildQs(pre);pre.count=pre.qs.length;\n  openTicket(d,name);\n  cur.lec=pre.lec;cur.qs=pre.qs;cur.count=pre.count;$(\"tCnt\").textContent=`${cur.count} أسئلة`;\n  post(\"created\",{code:cur.code,subject:cur.subject,count:cur.count,seconds:cur.seconds,qs:cur.qs});\n});\n\n$(\"fJoin\").addEventListener(\"submit\",e=>{\n  e.preventDefault();\n  const d=decode($(\"joinCode\").value);\n  if(!d){$(\"eJoin\").textContent=\"الكود غير صحيح. راجعه وجرّب تاني.\";return}\n  $(\"eJoin\").textContent=\"\";\n  openTicket(d,\"\");\n});\n$(\"joinCode\").addEventListener(\"input\",e=>{\n  const c=clean(e.target.value).slice(0,7);\n  e.target.value=c.length>3?c.slice(0,3)+\"-\"+c.slice(3):c;\n});\n\nasync function copy(text,ok){\n  try{await navigator.clipboard.writeText(text)}\n  catch(e){const t=document.createElement(\"textarea\");t.value=text;t.style.cssText=\"position:fixed;opacity:0\";document.body.appendChild(t);t.select();try{document.execCommand(\"copy\")}catch(_){}t.remove()}\n  toast(ok);\n}\n$(\"copyBtn\").onclick=()=>copy(fmt(cur.code),\"تم نسخ الكود\");\n$(\"copyLink\").onclick=()=>copy(link(cur.code),\"تم نسخ الرابط\");\n$(\"backBtn\").onclick=()=>show(\"home\");\n\n/* بدء التحدّي: عدّ تنازلي ثم حدث challenge:start (الجزء 2 يستقبله) */\nlet going=false;\n/* الانتظار: الزرار بيبعت \"جاهز\" للأب، والأب بيقولك امتى تنطلق (بعد ما الاتنين يبقوا جاهزين) */\n$(\"startBtn\").onclick=()=>{\n  const name=myName()||cur.host;\n  if(!name||name.length<2){show(\"home\");$(\"eCreate\").textContent=\"اكتب اسمك قبل ما تبدأ.\";$(\"name\").focus();return}\n  cur.player=name;show(\"ready\");going=false;\n  $(\"rN\").textContent=\"⏳\";$(\"rMsg\").textContent=\"في انتظار صاحبك…\";\n  post(\"ready\",{code:cur.code});\n};\n/* الأب بيبعت وقت الانطلاق المشترك: عدّ تنازلي لحد الوقت ده ثم challenge:start */\nfunction goAt(at){\n  if(going)return;going=true;\n  const tick=()=>{const ms=at-Date.now();\n    if(ms>0){$(\"rN\").textContent=Math.ceil(ms/1000);$(\"rMsg\").textContent=\"استعد…\";setTimeout(tick,100);return}\n    $(\"rN\").textContent=\"🚀\";$(\"rMsg\").textContent=\"انطلق!\";\n    document.dispatchEvent(new CustomEvent(\"challenge:start\",{detail:cur}))};\n  tick()}\nwindow.addEventListener(\"message\",e=>{const d=e.data;if(!d||e.source!==parent)return;\n  if(d.ch===\"go\")goAt(+d.at);\n});\n\n/* رابط فيه ?c=الكود: افتح التحدّي تلقائيًا */\nconst p=(window.CH_INIT&&CH_INIT.code)||new URLSearchParams(location.search).get(\"c\");\nif(p){const d=decode(p);if(d){$(\"joinCode\").value=fmt(d.code);openTicket(d,\"\");toast(\"وصلك تحدّي! اكتب اسمك وابدأ\")}else{$(\"eJoin\").textContent=\"رابط التحدّي غير صحيح.\"}}\n\nif(window.CH_INIT&&CH_INIT.auto&&CH_INIT.auto.s!==undefined){const A=CH_INIT.auto;const set=(n,k)=>{const r=document.querySelectorAll(\"input[name=\"+n+\"]\")[k];if(r)r.checked=true};set(\"subj\",A.s);renderLecs();set(\"lec\",A.l||0);set(\"cnt\",A.c);set(\"tim\",A.t);setTimeout(()=>{$(\"fCreate\").dispatchEvent(new Event(\"submit\",{cancelable:true,bubbles:true}))},250)}\nwindow.Challenge={encode,decode,rng,get current(){return cur},SUBJECTS,COUNTS,TIMES};\n})();\n\n/* ===== الجزء الثاني: شاشة المعركة ومنطق اللعبة ===== */\n(()=>{\n\"use strict\";\n\n/* ===== أضف أسئلتك هنا =====\n   السطر الواحد = سؤال:  السؤال | الإجابة الصحيحة | خطأ1 | خطأ2 | خطأ3\n   العنوان ## بيحدد المادة (لازم يطابق اسم المادة في SUBJECTS). المادة «منوّع» بتجمع كل الباقي تلقائيًا. */\nconst BANKS={};\nconst QTEXT=`\n## نبات\nالجذور الموجودة في نبات البصل من النوع | العرضي | الابتدائي | الثانوي | الجنيني\nتحيط بالقمة النامية للجذر | القلنسوة | أوراق خضرية | أوراق قنابية | شعيرات جذرية\nأول الأوراق في الإنبات الهوائي هي | الأوراق الفلقية | الأوراق الأولية | الأوراق الخضرية المركبة | الأوراق الحرشفية\nالتعريق المتوازي يميز نباتات | ذوات الفلقة الواحدة | ذوات الفلقتين | عاريات البذور | الطحالب\nالريزومات من السيقان | الأرضية | الهوائية | المائية | الشوكية\nالشعيرة الجذرية امتداد لخلايا | البشرة | البريسيكل | القشرة | الأوعية\nأشواك التين الشوكي عبارة عن | أوراق شوكية | ساق شوكية | شعيرات شوكية | جذور شوكية\nالأوراق الملونة في الجهنمية من النوع | القنابية | الحرشفية | الخضرية | المركبة\nتتكاثر الفراولة بواسطة ساق | مدادة | زاحفة | متسلقة | درنية\nدرنة البطاطس عبارة عن | ساق | جذر | ورقة | ثمرة\nدرنة البطاطا عبارة عن | جذر عرضي مخزن | ساق مخزنة | ورقة مخزنة | ثمرة\nالجذور التنفسية تنمو | عكس الجاذبية الأرضية | في اتجاه الجاذبية | أفقيًا فقط | في الصحراء فقط\n## حيوان زراعي\nالحيوان الذي يُعد من المجترات | الجاموس | الدجاج | الأرنب | الحصان\nعدد أجزاء معدة المجترات الرئيسية | 4 | 2 | 3 | 5\nالأنثى البالغة من الأغنام تسمى | النعجة | الكبش | الحمل | الجدي\nمن الأعلاف الخشنة | الدريس (البرسيم المجفف) | الذرة المجروشة | كسب القطن | الشعير المجروش\nأكبر أجزاء معدة المجترات سعة | الكرش | الشبكية | الورقية | المنفحة\nالمعدة الحقيقية في المجترات هي | المنفحة | الكرش | الشبكية | الورقية\nمدة الحمل في الأبقار تقريبًا | تسعة أشهر | خمسة أشهر | ستة أشهر | اثنا عشر شهرًا\nالمصدر الأساسي للصوف | الأغنام | الأبقار | الدواجن | الخيول\nمصدر بروتين مهم في علائق الدواجن | كسب فول الصويا | قش الأرز | التبن | الذرة الشامية\nذكر الماعز يسمى | التيس | الكبش | الجدي | الفحل\n## كيمياء\nالأيون الذي يعطي راسبًا أبيض جبنيًا مع نترات الفضة | الكلوريد | الكبريتات | النترات | الصوديوم\nالأيون الذي يعطي راسبًا أبيض مع كلوريد الباريوم | الكبريتات | الكلوريد | النترات | النحاس\nكبريتات النحاس مع هيدروكسيد الصوديوم تعطي راسبًا | أزرق | أبيض | أخضر | بني محمر\nالغاز الناتج من كربونات الكالسيوم مع حمض الهيدروكلوريك | ثاني أكسيد الكربون | الأكسجين | الهيدروجين | النيتروجين\nكلوريد الحديد III مع هيدروكسيد الصوديوم يعطي راسبًا | بني محمر | أزرق | أبيض | أسود\nكبريتيد الهيدروجين مع أيونات النحاس II يعطي راسبًا | أسود | أبيض | أصفر | أزرق\nالأس الهيدروجيني للمحلول المتعادل | 7 | 1 | 10 | 14\nورقة عباد الشمس الزرقاء تتحول للأحمر في | الحمض | القلوي | الماء النقي | محلول ملح الطعام\nرمز عنصر الصوديوم | Na | K | S | N\nالصيغة الكيميائية لكربونات الكالسيوم | CaCO₃ | CaSO₄ | CaCl₂ | Ca(OH)₂\nالأمونيا بوفرة مع كبريتات النحاس تعطي محلولًا لونه | أزرق داكن | أخضر | عديم اللون | أصفر\nهيدروكسيد الصوديوم مادة | قلوية | حمضية | متعادلة | غازية\n`;\nfunction addText(txt){let s=\"\";txt.split(\"\\n\").forEach(l=>{l=l.trim();if(!l)return;\n  if(l.startsWith(\"##\")){s=l.slice(2).trim();BANKS[s]=BANKS[s]||[];return}\n  const p=l.split(\"|\").map(x=>x.trim());if(s&&p.length===5&&p.every(Boolean))BANKS[s].push(p)})}\naddText(QTEXT);\nif(window.CH_INIT&&CH_INIT.banks){for(const k in CH_INIT.banks)if(CH_INIT.banks[k]&&CH_INIT.banks[k].length)BANKS[k]=CH_INIT.banks[k]}\nif(!(BANKS[\"الكيمياء\"]&&BANKS[\"الكيمياء\"].length)&&BANKS[\"كيمياء\"])BANKS[\"الكيمياء\"]=BANKS[\"كيمياء\"];\ndelete BANKS[\"كيمياء\"];\nconst NAMES=[\"سيف\",\"ليلى\",\"كريم\",\"مريم\",\"يوسف\",\"نور\",\"هدى\",\"عمر\"];\n\nconst $=id=>document.getElementById(id);\nconst sleep=ms=>new Promise(r=>setTimeout(r,ms));\nconst BASE=(window.CH_INIT&&CH_INIT.base)||(location.origin+location.pathname);\nconst RM=matchMedia(\"(prefers-reduced-motion:reduce)\").matches;\nconst side=s=>s===\"me\"?\"bm\":\"bo\";\nconst LIVE=!!(window.CH_INIT&&CH_INIT.friend);   // لو فيه صاحب حقيقي: مفيش بوت\nlet OPP={},OPPW={};\nlet S=null,hp={me:100,opp:100};\n\nfunction shuffle(a,rnd){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}\nfunction bankFor(subject,lec){\n  if(lec>0){const L=(window.CH_INIT&&CH_INIT.lectures&&CH_INIT.lectures[subject])||[];if(L[lec-1]&&L[lec-1].rows.length)return L[lec-1].rows}\n  if(BANKS[subject]&&BANKS[subject].length)return BANKS[subject];\n  return Object.values(BANKS).flat(); // «منوّع»\n}\n/* يحوّل صفوف MCQ إلى أسئلة جاهزة بترتيب ثابت حسب الـ seed (نفس الكود = نفس الأسئلة عند الجميع) */\nfunction build(cfg){\n  const rnd=Challenge.rng(cfg.seed);\n  let rows=shuffle(bankFor(cfg.subject,cfg.lec),rnd).slice(0,cfg.count);\n  return rows.map(r=>{const opts=shuffle(r.slice(1),rnd);return{q:r[0],a:opts,c:opts.indexOf(r[1])}});\n}\n\nwindow.buildQs=build;   // نسخة متاحة للجزء الأول (إنشاء التحدّي)\n/* ----- الصحة ----- */\nfunction setHP(who,v){\n  v=Math.max(0,Math.min(100,Math.round(v)));hp[who]=v;const p=side(who);\n  $(p+\"F\").style.width=$(p+\"G\").style.width=v+\"%\";\n  $(p+\"F\").className=\"bt-fill\"+(v<=30?\" low\":v<=60?\" mid\":\"\");\n  $(p+\"P\").textContent=v+\"%\";\n  if(v===0)$(p+\"D\").classList.add(\"ko\");\n}\nconst reset=()=>{hp={me:100,opp:100};for(const w of[\"me\",\"opp\"]){setHP(w,100);$(side(w)+\"D\").classList.remove(\"ko\",\"win\",\"open\",\"shake\")}};\n\n/* ----- أنيميشن: فتح الباب، الضربة، الاهتزاز، خصم الصحة ----- */\nconst openDoor=(who,on=true)=>$(side(who)+\"D\").classList.toggle(\"open\",on);\nfunction showDmg(who,n){const e=$(side(who)+\"X\");e.textContent=\"−\"+n;e.classList.remove(\"go\");void e.offsetWidth;e.classList.add(\"go\")}\nconst spark=w=>{const e=$(side(w)+\"S\");e.classList.remove(\"go\");void e.offsetWidth;e.classList.add(\"go\")};\nasync function attack(from,to,dmg){\n  openDoor(from,true);await sleep(RM?60:480);\n  const ar=$(\"bArena\").getBoundingClientRect(),a=$(side(from)+\"D\").getBoundingClientRect(),t=$(side(to)+\"D\").getBoundingClientRect();\n  const dir=from===\"me\"?1:-1,x0=a.left+a.width/2-ar.left-19,x1=t.left+t.width/2-ar.left-19,orb=$(\"bOrb\");\n  orb.style.cssText=`display:block;top:${a.top-ar.top+a.height*.5-5}px;--oc:${from===\"me\"?\"#38bdf8\":\"#fb923c\"}`;\n  spark(from);\n  if(orb.animate&&!RM)await orb.animate([{transform:`translateX(${x0}px) scaleX(${dir})`},{transform:`translateX(${x1}px) scaleX(${dir})`}],{duration:340,easing:\"cubic-bezier(.4,0,1,1)\"}).finished;\n  orb.style.display=\"none\";\n  const T=$(side(to)+\"D\"),A=$(\"bArena\");\n  A.classList.add(\"hit\");T.classList.remove(\"shake\");void T.offsetWidth;T.classList.add(\"shake\");\n  spark(to);showDmg(to,dmg);setHP(to,hp[to]-dmg);\n  if(to===\"me\"&&navigator.vibrate)navigator.vibrate(120);\n  await sleep(RM?120:650);A.classList.remove(\"hit\");openDoor(from,false);\n}\n\nconst post=(ch,x)=>{try{parent.postMessage(Object.assign({ch},x||{}),\"*\")}catch(e){}};   // نسخة للجزء ده (الـpost اللي فوق في نطاق تاني)\n/* ----- إجابات الصاحب الحقيقي ----- */\nfunction oppTurn(d){if(d.idx==null)return;OPP[d.idx]={ok:!!d.ok,t:+d.t||0};if(OPPW[d.idx]){OPPW[d.idx](OPP[d.idx]);delete OPPW[d.idx]}}\nwindow.addEventListener(\"message\",e=>{const d=e.data;if(!d||d.ch!==\"opTurn\"||e.source!==parent)return;\n  if(S&&d.code===S.cfg.code)oppTurn(d)});\nfunction waitOpp(i){\n  if(OPP[i])return Promise.resolve(OPP[i]);\n  return new Promise(r=>{OPPW[i]=r;setTimeout(()=>{if(OPPW[i]){delete OPPW[i];r({ok:false,t:S.cfg.seconds*1000})}},S.cfg.seconds*1000+8000)});\n}\n\n/* ----- سير المعركة ----- */\nconst dmgOf=f=>Math.max(8,Math.round(165/S.cfg.count*(1+.5*Math.max(0,Math.min(1,f)))));\nfunction round(){\n  if(S.i>=S.qs.length||hp.me<=0||hp.opp<=0)return finish();\n  const q=S.qs[S.i];S.locked=false;S.t0=performance.now();\n  if(!LIVE){S.botOk=S.rb()<S.acc;S.botT=(.25+S.rb()*.55)*S.ms}\n  $(\"bRnd\").textContent=`السؤال ${S.i+1} من ${S.qs.length}`;$(\"bMsg\").textContent=\"\";\n  $(\"bQt\").textContent=q.q;\n  $(\"bOpts\").innerHTML=q.a.map((t,i)=>`<button type=\"button\" class=\"bt-ans\" data-i=\"${i}\">${t}</button>`).join(\"\");\n  clearInterval(S.iv);S.iv=setInterval(tick,100);tick();\n}\nfunction tick(){\n  const left=S.ms-(performance.now()-S.t0);\n  $(\"bTime\").textContent=Math.max(0,Math.ceil(left/1000));\n  $(\"bTb\").style.transform=`scaleX(${Math.max(0,left/S.ms)})`;\n  if(left<=0)answer(-1);\n}\nasync function answer(i){\n  if(S.locked)return;S.locked=true;clearInterval(S.iv);\n  const q=S.qs[S.i],pT=Math.min(performance.now()-S.t0,S.ms),pOk=i===q.c;\n  document.querySelectorAll(\".bt-ans\").forEach((b,k)=>{b.disabled=true;if(k===q.c)b.classList.add(\"ok\");else if(k===i)b.classList.add(\"no\")});\n  if(pOk)S.right++;\n  const turnIdx=S.i;\n  post(\"turn\",{code:S.cfg.code,idx:turnIdx,ok:pOk,t:pT});\n  if(LIVE){$(\"bMsg\").textContent=\"في انتظار إجابة صاحبك…\";const o=await waitOpp(turnIdx);S.botOk=o.ok;S.botT=o.t}\n  let from=null,dmg=0,msg;\n  if(pOk&&!S.botOk){from=\"me\";dmg=dmgOf(1-pT/S.ms);msg=\"إجابة صح! ضربتك وصلت 💥\"}\n  else if(!pOk&&S.botOk){from=\"opp\";dmg=dmgOf(1-S.botT/S.ms);msg=i<0?\"انتهى الوقت! الخصم ضربك\":\"إجابة غلط! الخصم ضربك\"}\n  else if(pOk&&S.botOk){from=pT<=S.botT?\"me\":\"opp\";dmg=dmgOf(1-Math.min(pT,S.botT)/S.ms);msg=from===\"me\"?\"الاتنين صح، بس إنت أسرع!\":\"الاتنين صح، بس الخصم أسرع!\"}\n  else msg=i<0?\"انتهى الوقت! محدش ضرب\":\"الاتنين غلط، محدش ضرب\";\n  $(\"bMsg\").textContent=msg;\n  await sleep(RM?200:700);\n  if(from)await attack(from,from===\"me\"?\"opp\":\"me\",dmg);\n  S.i++;await sleep(RM?100:350);round();\n}\nfunction finish(){\n  clearInterval(S.iv);$(\"bRnd\").textContent=\"انتهى التحدّي\";$(\"bTime\").textContent=\"\";$(\"bTb\").style.transform=\"scaleX(0)\";\n  const me=hp.me,op=hp.opp,res=me>op?\"win\":me<op?\"lose\":\"draw\";\n  if(res===\"win\"){$(\"bmD\").classList.add(\"win\");openDoor(\"me\")}else if(res===\"lose\"){$(\"boD\").classList.add(\"win\");openDoor(\"opp\")}\n  const T={win:[\"🏆\",\"فزت بالتحدّي!\"],lose:[\"😤\",\"الخصم كسب المرة دي\"],draw:[\"🤝\",\"تعادل!\"]}[res];\n  $(\"eIcon\").textContent=T[0];$(\"eTitle\").textContent=T[1];\n  $(\"eSub\").textContent=`إجاباتك الصح ${S.right} من ${S.qs.length} · صحتك ${me}% وصحة الخصم ${op}%`;\n  const txt=`${T[0]} ${T[1]}\\nفي تحدّي «${S.cfg.subject}» على منصة نحن المتميزون\\nإجاباتي الصح: ${S.right} من ${S.qs.length}\\nجرّب تغلبني! الكود: ${S.cfg.code.slice(0,3)}-${S.cfg.code.slice(3)}\\n${BASE}?c=${S.cfg.code}`;\n  $(\"eWa\").href=\"https://wa.me/?text=\"+encodeURIComponent(txt);\n  try{parent.postMessage({ch:\"done\",res:{code:S.cfg.code,subject:S.cfg.subject,right:S.right,total:S.qs.length,hp:me,opHp:op,result:res}},\"*\")}catch(e){}\n  $(\"bQ\").hidden=true;$(\"bEnd\").hidden=false;$(\"bMsg\").textContent=\"\";\n}\n\nfunction start(cfg){\n  const SENT=(window.CH_INIT&&CH_INIT.qs&&CH_INIT.qs.length&&CH_INIT.code===cfg.code)?CH_INIT.qs:(cfg.qs&&cfg.qs.length?cfg.qs:build(cfg));\n  const qs=SENT;\n  cfg.count=qs.length;\n  if(!qs.length){alert(\"مفيش أسئلة للمادة دي. استخدم Battle.setBank\");return}\n  document.querySelectorAll(\".view\").forEach(v=>v.hidden=true);\n  $(\"vBattle\").hidden=false;window.scrollTo(0,0);\n  const rnd=Challenge.rng(cfg.seed^0x9e3779b1);\n  S={cfg,qs,i:0,right:0,rb:rnd,ms:cfg.seconds*1000,acc:.55+(cfg.seed%25)/100,iv:0,locked:true};\n  OPP={};OPPW={};\n  reset();\n  $(\"bmN\").textContent=cfg.player||\"أنت\";\n  $(\"eAgain\").hidden=LIVE;\n  $(\"boN\").textContent=LIVE?CH_INIT.friend.name:NAMES[cfg.seed%NAMES.length]+\" (خصم)\";\n  $(\"bQ\").hidden=false;$(\"bEnd\").hidden=true;\n  round();\n}\n\n/* ----- تهيئة ----- */\n$(\"bOpts\").addEventListener(\"click\",e=>{const b=e.target.closest(\".bt-ans\");if(b&&S)answer(+b.dataset.i)});\n$(\"eAgain\").onclick=()=>start(S.cfg);\n$(\"eHome\").onclick=()=>{try{parent.postMessage({ch:\"close\"},\"*\")}catch(e){location.reload()}};\ndocument.addEventListener(\"challenge:start\",e=>start(e.detail));\n\n/* واجهة للتحكم من برّه (للربط مع Firebase أو أسئلتك) */\nwindow.Battle={start,setHP,openDoor,attack,addText,\n  setBank(subject,rows){BANKS[subject]=rows},   // rows بصيغة [السؤال, الصح, غلط1, غلط2, غلط3]\n  addText,                                       // Battle.addText(\"## كيمياء\\nسؤال | صح | خطأ | خطأ | خطأ\")\n  get state(){return{hp,S}}};\n})();\n</script>\n</body>\n</html>\n";
const AL="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const U=()=>typeof UID!=="undefined"?UID:null;
const D=()=>typeof db!=="undefined"?db:null;
const NAME=()=>typeof user!=="undefined"?user:"";
const ok=()=>!!(D()&&U());
const ts=()=>firebase.firestore.FieldValue.serverTimestamp();
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=c=>c.slice(0,3)+"-"+c.slice(3);
const clean=t=>String(t||"").toUpperCase().replace(/O/g,"0").replace(/[IL]/g,"1").replace(/[^0-9A-Z]/g,"");
const rcode=()=>{let o="";try{const a=new Uint8Array(7);crypto.getRandomValues(a);for(const x of a)o+=AL[x%32]}catch(e){for(let i=0;i<7;i++)o+=AL[Math.floor(Math.random()*32)]}return o};
const say=m=>{typeof toast==="function"?toast(m):alert(m)};
const base=()=>location.origin+location.pathname;
const backFn=()=>typeof subjects==="function"?subjects:null;
const PERM="ميزة الأصحاب لسه مش مفعّلة على قاعدة البيانات (صلاحيات Firestore). تواصل مع المشرف.";

/* ---------- الأنماط ---------- */
const st=document.createElement("style");
st.textContent=`
.fr-card{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:14px;margin:12px 0}
.fr-card>b{display:block;margin-bottom:8px}
.fr-card small{color:var(--mut)}
.fr-code{direction:ltr;text-align:center;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:2rem;letter-spacing:.14em;color:var(--pri);margin:4px 0;user-select:all;-webkit-user-select:all}
.fr-row{display:flex;gap:8px;margin-top:10px;align-items:center}.fr-row>*{flex:1;min-width:0}
.fr-in{width:100%;min-height:46px;border:2px solid var(--line);border-radius:12px;padding:6px 12px;font:inherit;font-size:1rem;background:var(--card);color:var(--ink);direction:ltr;text-align:center;letter-spacing:.12em;text-transform:uppercase;box-sizing:border-box}
.fr-b{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:6px 12px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;touch-action:manipulation;box-sizing:border-box}
.fr-b.pri{background:linear-gradient(135deg,var(--pri2),var(--pri));border-color:transparent;color:#fff}
.fr-b.wa{background:#25d366;border-color:transparent;color:#fff}
.fr-b.x{flex:0 0 44px;color:var(--bad)}
.fr-b.big{width:100%;min-height:52px;font-size:1.05rem;margin-top:6px}
.fr-f,.fr-n{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px dashed var(--line)}
.fr-f:first-of-type,.fr-n:first-of-type{border-top:0}
.fr-f>span,.fr-n>span{flex:1;font-weight:700;min-width:0;overflow-wrap:anywhere}
.fr-f .fr-b,.fr-n .fr-b{flex:0 0 auto;min-height:40px}
.fr-m{min-height:1.3em;margin-top:6px;font-weight:700;font-size:.92rem}
.fr-f{flex-wrap:wrap}
.fr-f>span{flex:1 1 100%;min-width:0;white-space:normal;word-break:break-word}
.fr-f .fr-b{flex:1 1 auto;min-width:0;white-space:normal;text-align:center;font-size:.9rem;padding:6px 8px}
.fr-f .fr-b.x{flex:0 0 44px}
.fr-card{min-width:0;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}
.fr-row>*{min-width:0}
.fr-badge{margin-inline-start:auto;font-weight:800;color:#d97706}
.fr-ov{position:fixed;inset:0;height:100%;height:100dvh;z-index:2000;background:#e4f3fa;overflow:hidden;overscroll-behavior:none}
.fr-fr{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;touch-action:manipulation}
.fr-chips{display:flex;flex-wrap:wrap;gap:8px}
.fr-chip{padding:9px 13px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:700;cursor:pointer}
.fr-chip.on{background:linear-gradient(135deg,var(--pri2),var(--pri));border-color:transparent;color:#fff}
.fr-sel{width:100%;min-height:46px;border:2px solid var(--line);border-radius:12px;padding:6px 10px;font:inherit;background:var(--card);color:var(--ink)}
.fr-st{display:flex;align-items:center;gap:8px;margin-bottom:8px}.fr-st i{flex:0 0 26px;height:26px;border-radius:50%;background:var(--pri);color:#fff;font-style:normal;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:14px}
.fr-x{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:8px;z-index:2;width:42px;height:42px;border:0;border-radius:12px;background:#10305acc;color:#fff;font-size:18px;cursor:pointer}
`;
document.head.appendChild(st);

/* ---------- Firestore ---------- */
let MY="",MYU=null,FR=[],CTX=null,GW=null,lastPing=0;
let INBOX_UNSUB=null,SEEN=null;
const whoami=()=>{if(MYU!==U()){MYU=U();MY="";FR=[];lastPing=0;if(INBOX_UNSUB){try{INBOX_UNSUB()}catch(e){}INBOX_UNSUB=null}}};
/* مراقبة صندوق الوارد لحظيًا: التحدّي يوصل لصاحبك من غير ما يعمل refresh */
function watchInbox(){
  if(INBOX_UNSUB||!MY)return;
  SEEN=null;
  INBOX_UNSUB=D().collection("codes/"+MY+"/inbox").onSnapshot(async snap=>{
    const fresh=[];
    snap.forEach(x=>{const d=x.data()||{};if(d.kind==="challenge")fresh.push({id:x.id,name:d.name})});
    const firstTime=SEEN===null;const seen=SEEN||new Set();
    const news=firstTime?[]:fresh.filter(f=>!seen.has(f.id));
    SEEN=new Set(fresh.map(f=>f.id));
    const list=await inbox();
    const b=document.getElementById("ch"),sp=b&&b.querySelector(".fr-badge");if(sp)sp.textContent=list.length?"🔔 "+list.length:"";
    if(news.length)say("⚔️ "+(news[0].name||"صاحبك")+" تحدّاك! افتح «تحدّي الأصحاب» واقبل");
  },()=>{});
}
async function ensureCode(){
  const uid=U(),ref=D().doc("users/"+uid),snap=await ref.get(),d=snap.data()||{};
  if(d.friendCode){
    try{const c=await D().doc("codes/"+d.friendCode).get();if(!c.exists)await D().doc("codes/"+d.friendCode).set({uid,name:NAME(),at:ts()})}catch(e){}
    return d.friendCode}
  for(let k=0;k<8;k++){
    const code=rcode(),cref=D().doc("codes/"+code);
    try{await D().runTransaction(async tx=>{const c=await tx.get(cref);if(c.exists)throw"taken";tx.set(cref,{uid,name:NAME(),at:ts()});tx.set(ref,{friendCode:code},{merge:true})});return code}
    catch(e){if(e!=="taken")throw e}}
  throw new Error("no-code")}
async function loadFriends(){
  const s=await D().collection("users/"+U()+"/friends").get();FR=[];
  s.forEach(x=>{const d=x.data()||{};FR.push({uid:x.id,name:d.name||"صديق",code:d.code||""})});
  FR.sort((a,b)=>a.name.localeCompare(b.name,"ar"))}
/* يقبل طلبات الصداقة تلقائيًا ويرجّع التحدّيات والنتائج كإشعارات */
async function inbox(){
  const out=[];if(!MY)return out;
  const s=await D().collection("codes/"+MY+"/inbox").get(),jobs=[];
  s.forEach(x=>{const d=x.data()||{},ref=x.ref;if(d.kind==="ready"||d.kind==="turn")return;
    if(d.kind==="friend"&&d.fromUid)jobs.push(D().doc("users/"+U()+"/friends/"+d.fromUid).set({name:d.name||"صديق",code:d.code||"",at:ts()}).then(()=>ref.delete()).catch(()=>{}));
    else if(d.kind==="challenge"||d.kind==="result")out.push(Object.assign({id:x.id,ref},d));
    else jobs.push(ref.delete().catch(()=>{}))});
  await Promise.all(jobs);return out}
function sendInbox(f,data,id){
  if(!f||!f.code){say("ما لقيتش كود صاحبك، ضيفه تاني من القائمة");return Promise.resolve(false)}
  return D().doc("codes/"+f.code+"/inbox/"+id).set(Object.assign({fromUid:U(),name:NAME(),code:MY,at:ts()},data))
    .then(()=>true).catch(e=>{console.warn("inbox send failed",e);say(e&&e.code==="permission-denied"?PERM:"تعذّر إرسال الرسالة ("+((e&&e.code)||"خطأ")+")");return false})
}
async function addFriend(raw){
  const c=clean(raw);if(c.length!==7)return["bad","الكود لازم يبقى 7 خانات (مثال: ABC-1234)."];
  const s=await D().doc("codes/"+c).get();if(!s.exists)return["bad","الكود ده مش موجود. اتأكد منه مع صاحبك."];
  const f=s.data()||{};if(f.uid===U())return["bad","ده كودك أنت 😄 ابعته لصاحبك."];
  if(FR.some(x=>x.uid===f.uid))return["ok","هو صاحبك بالفعل ✅"];
  await D().doc("users/"+U()+"/friends/"+f.uid).set({name:f.name||"صديق",code:c,at:ts()});
  await sendInbox({code:c},{kind:"friend"},"f_"+U());
  return["ok","تمت إضافة "+(f.name||"صديق")+" ✅"]}

/* ---------- صفحة التحدّي ---------- */
async function openChallenge(){
  whoami();
  if(!ok()){
    page('<h2>⚔️ تحدّي الأصحاب</h2><div class="empty">سجّل الدخول بحسابك عشان يبقى ليك كود وأصحاب. تقدر تجرّب التحدّي السريع دلوقتي.</div><button class="fr-b pri big" id="frQ">🚪 ابدأ تحدّي سريع</button>',backFn());
    document.getElementById("frQ").onclick=()=>setupPage(null);return}
  page('<h2>⚔️ تحدّي الأصحاب</h2><div class="empty">جاري التحميل…</div>',backFn());
  try{MY=await ensureCode();LS("agri_fcode",U()+":"+MY);const notes=await inbox();await loadFriends();draw(notes)}
  catch(e){
    const perm=e&&e.code==="permission-denied";
    page('<h2>⚔️ تحدّي الأصحاب</h2><div class="empty">'+(perm?PERM:"تعذّر تحميل بيانات الأصحاب. تأكد من الإنترنت وجرّب تاني.")+'</div><button class="fr-b pri big" id="frQ">🚪 ابدأ تحدّي سريع</button>',backFn());
    document.getElementById("frQ").onclick=()=>setupPage(null)}}
/* ---------- شاشة إعداد التحدّي جوه إطار المنصة ---------- */
function setupPage(friend){
  const S=subj().concat([{n:"منوّع",e:"🎲"}]),LEC=buildLectures(),CN=[5,10,15,20],TM=[15,20,30,45];
  const st={s:0,l:0,c:1,t:1,f:friend||null};
  const chips=(arr,k,lab)=>arr.map((x,i)=>`<button type="button" class="fr-chip${st[k]===i?" on":""}" data-k="${k}" data-i="${i}">${lab(x)}</button>`).join("");
  const lecOpts=()=>{const L=LEC[S[st.s].n]||[];return `<option value="0">كل المحاضرات</option>`+L.map((l,i)=>`<option value="${i+1}">${E(l.t)}</option>`).join("")};
  const opp=()=>`<button type="button" class="fr-chip${!st.f?" on":""}" data-o="">🤖 الكمبيوتر</button>`+FR.map(f=>`<button type="button" class="fr-chip${st.f&&st.f.uid===f.uid?" on":""}" data-o="${E(f.uid)}">👤 ${E(f.name)}</button>`).join("");
  const draw2=()=>{
    page(`<h2>⚔️ تحدّي جديد</h2>
    <div class="fr-card"><div class="fr-st"><i>١</i><b style="margin:0">هتتحدّى مين؟</b></div><div class="fr-chips">${opp()}</div>${ok()&&!FR.length?`<small style="display:block;margin-top:8px">لسه ماعندكش أصحاب مضافين. ضيف صاحبك بكوده من صفحة التحدّي.</small>`:""}</div>
    <div class="fr-card"><div class="fr-st"><i>٢</i><b style="margin:0">اختار المادة</b></div><div class="fr-chips">${chips(S,"s",x=>x.e+" "+E(x.n))}</div>
     <div style="margin-top:10px"><select class="fr-sel" id="frLec">${lecOpts()}</select></div></div>
    <div class="fr-card"><div class="fr-st"><i>٣</i><b style="margin:0">عدد الأسئلة</b></div><div class="fr-chips">${chips(CN,"c",x=>x)}</div>
     <div class="fr-st" style="margin-top:12px"><i>٤</i><b style="margin:0">وقت السؤال (ثانية)</b></div><div class="fr-chips">${chips(TM,"t",x=>x)}</div></div>
    <button class="fr-b pri big" id="frGo">⚔️ ابدأ التحدّي</button>
    <p class="fr-m" style="text-align:center;color:var(--mut)">${st.f?"هيوصل تحدّي لصاحبك وتبدأوا مع بعض.":"هتلعب ضد الكمبيوتر بنفس القواعد."}</p>`,()=>openChallenge());
    app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;st[k]=+b.dataset.i;if(k==="s")st.l=0;draw2()});
    const ls=document.getElementById("frLec");ls.value=String(st.l);ls.onchange=()=>{st.l=+ls.value};
    app.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{st.f=FR.find(f=>f.uid===b.dataset.o)||null;draw2()});
    document.getElementById("frGo").onclick=()=>openGame({friend:st.f||undefined,auto:{s:st.s,l:st.l,c:st.c,t:st.t}});
  };
  draw2();
}

function draw(notes){
  const note=n=>n.kind==="challenge"
    ?`<div class="fr-n"><span>⚔️ ${E(n.name)} تحدّاك في «${E(n.subject)}» (${+n.count||""} أسئلة)</span><button class="fr-b pri" data-acc="${E(n.id)}">قبول</button><button class="fr-b x" data-ig="${E(n.id)}" aria-label="تجاهل">✕</button></div>`
    :`<div class="fr-n"><span>🏁 ${E(n.name)} خلّص تحدّيك في «${E(n.subject)}»: جاوب ${+n.right||0} من ${+n.total||0} وصحته ${+n.hp||0}%</span><button class="fr-b" data-ig="${E(n.id)}">حسنًا</button></div>`;
  page(`<h2>⚔️ تحدّي الأصحاب</h2>
  <button class="fr-b pri big" id="frQ" style="margin:0 0 4px">⚔️ ابدأ تحدّي جديد</button>
  <button class="fr-b big" id="frRm" style="margin:0 0 4px">🏟️ غرف المعركة — باتل رويال بالأسئلة</button>
  <button class="fr-b big" id="frHall" style="margin:0 0 4px">🚪 قاعة المذاكرة — طاولة لـ٦ طلاب</button>
  <div class="fr-card"><small>كودك الشخصي — ابعته لأصحابك عشان يضيفوك</small><div class="fr-code">${fmt(MY)}</div>
   <div class="fr-row"><button class="fr-b" id="frCp">📋 نسخ الكود</button><button class="fr-b wa" id="frWa">💬 واتساب</button></div></div>
  ${notes.length?`<div class="fr-card"><b>🔔 إشعارات</b>${notes.map(note).join("")}</div>`:""}
  <div class="fr-card"><b>➕ أضف صديق بكوده</b><div class="fr-row"><input class="fr-in" id="frIn" maxlength="9" placeholder="XXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="fr-b pri" id="frAdd" style="flex:0 0 96px">إضافة</button></div><div class="fr-m" id="frM"></div></div>
  <div class="fr-card"><b>👥 أصحابي (${FR.length})</b>${FR.length?FR.map(f=>`<div class="fr-f"><span>${E(f.name)}</span><button class="fr-b pri" data-ch="${E(f.uid)}">⚔️ تحدّى صاحبي</button><button class="fr-b" data-cpu="1">🤖 العب مع الكمبيوتر</button><button class="fr-b x" data-rm="${E(f.uid)}" aria-label="حذف">🗑</button></div>`).join(""):'<div class="empty">لسه ماضفتش أصحاب. اكتب كود صاحبك أو ابعت له كودك.</div>'}</div>
  <div class="fr-card"><b>🔑 معاك كود تحدّي؟</b><div class="fr-row"><input class="fr-in" id="frJc" maxlength="9" placeholder="XXX-XXXX" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="fr-b" id="frJg" style="flex:0 0 96px">ادخل</button></div></div>`,backFn());
  const $=id=>document.getElementById(id),msg=(t,c)=>{const m=$("frM");m.textContent=t;m.style.color=c==="ok"?"var(--pri)":"var(--bad)"};
  $("frCp").onclick=async()=>{try{await navigator.clipboard.writeText(fmt(MY));say("تم نسخ كودك")}catch(e){say("كودك: "+fmt(MY))}};
  $("frWa").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent("أضفني على منصة نحن المتميزين 🌱\nكودي: "+fmt(MY)+"\nادخل من هنا 👇\n"+base()+"?f="+MY),"_blank");
  $("frIn").oninput=e=>{const c=clean(e.target.value).slice(0,7);e.target.value=c.length>3?c.slice(0,3)+"-"+c.slice(3):c};
  $("frAdd").onclick=async()=>{msg("جاري البحث…","ok");try{const r=await addFriend($("frIn").value);msg(r[1],r[0]);if(r[0]==="ok"&&/تمت/.test(r[1])){say(r[1]);await loadFriends();draw(notes)}}catch(e){msg(e&&e.code==="permission-denied"?PERM:"حصلت مشكلة، جرّب تاني.","bad")}};
  $("frQ").onclick=()=>setupPage(null);
  $("frRm").onclick=()=>openRooms();
  $("frHall").onclick=()=>{if(window.openHall)window.openHall();else say("قاعة المذاكرة لسه بتتحمّل، جرّب تاني.")};
  $("frJc").oninput=e=>{const c=clean(e.target.value).slice(0,7);e.target.value=c.length>3?c.slice(0,3)+"-"+c.slice(3):c};
  $("frJg").onclick=()=>{const c=clean($("frJc").value);if(c.length!==7){say("الكود لازم 7 خانات");return}openGame({code:c})};
  app.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>setupPage(FR.find(f=>f.uid===b.dataset.ch)));
  app.querySelectorAll("[data-cpu]").forEach(b=>b.onclick=()=>setupPage(null));
  app.querySelectorAll("[data-rm]").forEach(b=>b.onclick=async()=>{const f=FR.find(x=>x.uid===b.dataset.rm);if(!f||!confirm("حذف "+f.name+" من أصحابك؟"))return;try{await D().doc("users/"+U()+"/friends/"+f.uid).delete();await loadFriends();draw(notes)}catch(e){say("تعذّر الحذف")}});
  app.querySelectorAll("[data-ig]").forEach(b=>b.onclick=async()=>{const n=notes.find(x=>x.id===b.dataset.ig);try{n&&await n.ref.delete()}catch(e){}draw(notes.filter(x=>x!==n))});
  app.querySelectorAll("[data-acc]").forEach(b=>b.onclick=async()=>{const n=notes.find(x=>x.id===b.dataset.acc);if(!n)return;try{await n.ref.delete()}catch(e){}
    openGame({code:n.ch,qs:n.qs||null,friend:{uid:n.fromUid,name:n.name,code:n.code}})})}

/* ---------- لعبة التحدّي (داخل iframe معزول) ---------- */
/* بنك أسئلة مقرر الحاسب الآلي وتكنولوجيا المعلومات مقسّم على 4 محاضرات */
const csName=()=>{const s=(typeof SUBJECTS!=="undefined"?SUBJECTS:[]).find(x=>String(x[0]).indexOf("حاسب")>=0);return s?s[0]:"حاسب آلي"};
const CS_LECTURES=[{"t": "المحاضرة 1", "rows": [["ما المقصود بالبيانات في سياق معالجة الحاسب الآلي؟", "الحقائق والرموز الأولية التي يمكن معالجتها", "النتائج التي جرى تفسيرها فقط", "الأجهزة المستخدمة لعرض النتائج", "البرامج المسؤولة عن تشغيل الجهاز"], ["أي العبارات الآتية أدق بشأن العلاقة بين العتاد والبرمجيات؟", "البرمجيات توجّه العتاد لتنفيذ المهام", "العتاد والبرمجيات مصطلحان للشيء نفسه", "البرمجيات أجزاء مادية يمكن لمسها", "العتاد يقتصر على البرامج التطبيقية"], ["أي مكوّن يختص بإجراء العمليات الحسابية والمقارنات المنطقية؟", "وحدة الحساب والمنطق ALU", "وحدة التحكم", "مزوّد الطاقة", "بطاقة الشبكة"], ["ما الاستخدام الأساسي لذاكرة RAM؟", "توفير مساحة عمل مؤقتة للبرامج والبيانات أثناء التشغيل", "حفظ الملفات الورقية", "حماية الجهاز من انقطاع الكهرباء", "تخزين البيانات بشكل دائم"], ["أي العبارات الآتية تصف ذاكرة ROM وصفاً صحيحاً؟", "ذاكرة غير متطايرة يمكن أن تحتفظ بتعليمات أساسية", "جهاز إدخال للنصوص", "مساحة مؤقتة تفقد محتواها بانقطاع الطاقة", "نوع من وحدات الإدخال"], ["ما الرمزان المستخدمان في النظام الثنائي؟", "1 و 0", "2 و 1", "9 و 0", "8 و 2"], ["ما نوع البرنامج الأنسب لكتابة تقرير وتنسيق فقراته؟", "برنامج معالجة النصوص", "برنامج تشغيل الطابعة", "نظام إدارة الطاقة", "أداة تقسيم الأقراص"], ["ما المقصود بتعدد المهام في نظام التشغيل؟", "إدارة تشغيل أكثر من برنامج أو مهمة خلال الفترة نفسها", "استخدام لوحة مفاتيح بلغات مختلفة", "إمكانية تحميل أنواع مختلفة من البرمجيات", "تشغيل الحاسب على مهام مختلفة لكن ليس في نفس الوقت"], ["مثال يعبّر عن شبكة محلية LAN؟", "مجموعة حواسيب مترابطة داخل معمل جامعي", "جميع الشبكات الموجودة حول العالم", "اتصال الحاسب الآلي بشبكة الإنترنت", "لا شيء مما سبق"], ["يمكن للحاسب الآلي تخزين البيانات واسترجاعها ومعالجتها.", "صح", "خطأ"], ["البيانات والمعلومات مصطلحان متطابقان تماماً في سياق معالجة البيانات.", "خطأ", "صح"], ["يمكن أن تنتج المعلومات عن تنظيم البيانات ومعالجتها.", "صح", "خطأ"], ["تقتصر مخرجات الحاسب الآلي على المستندات المطبوعة.", "خطأ", "صح"], ["لا يشترط الاتصال بالإنترنت لتنفيذ جميع المهام على الحاسب الآلي.", "صح", "خطأ"], ["يتطلب تنفيذ المهام المعتادة للحاسب الآلي تكامل المكونات المادية مع البرمجيات.", "صح", "خطأ"]]}, {"t": "المحاضرة 2", "rows": [["ما الوصف الأدق للإنترنت؟", "شبكة عالمية تربط شبكات وأجهزة متعددة", "مجموعة المواقع والملفات التي يتم تبادلها", "مجموعة حواسيب مترابطة داخل معمل جامعي", "اسم آخر للشبكة المحلية LAN"], ["ما الذي يميز التخزين السحابي عن التخزين المحلي؟", "يحفظ البيانات على خوادم يمكن الوصول إليها عبر الإنترنت", "يعتمد على مستندات ورقية فقط", "لا يحتاج إلى أي وسيط لتخزين البيانات", "يحفظ البيانات بحيث لا يمكن مشاركتها"], ["تتميز الذاكرة المخبأية (Memory Cache) بأنها:", "صغيرة وسريعة جداً، وتوجد عادةً داخل المعالج أو بالقرب منه، وتقلل زمن الوصول", "أبطأ من RAM وأكبر سعة", "ذاكرة غير متطايرة تحتفظ بالبيانات بعد إيقاف التشغيل", "وحدة تخزين ثانوية مثل القرص الصلب"], ["تُقاس سرعة المعالج في الحاسبات الحديثة بوحدة:", "الجيجاهرتز (GHz)", "البايت (Byte)", "الجيجابايت (GB)", "البت (Bit)"], ["صنّف برامج مثل Google Docs و Microsoft Word ضمن:", "البرمجيات التطبيقية (Application Software)", "برمجيات النظام (System Software)", "برامج تشغيل الأجهزة (Device Drivers)", "البرامج الخدمية (Utility Software)"], ["البرامج التي تترجم أوامر نظام التشغيل إلى تعليمات تفهمها أجهزة مثل الطابعة أو بطاقة الصوت هي:", "برامج تشغيل الأجهزة (Device Drivers)", "متصفحات الويب (Web Browsers)", "قواعد البيانات (Databases)", "برامج العروض التقديمية (PowerPoint)"], ["تتميز التطبيقات السحابية (Cloud Applications) عن البرامج المحلية بأنها:", "تعمل عبر الإنترنت على خوادم بعيدة ويمكن الوصول إليها من أي مكان", "تُثبَّت وتعمل كلياً على الجهاز المحلي دون حاجة إلى إنترنت", "تعتمد كلياً على المكونات المادية للجهاز فقط", "لا يمكن التعديل عليها أو مشاركتها"], ["ما الجسر الذي يربط بين لغة التطبيقات ولغة الآلة (المكونات المادية)؟", "برمجيات النظام (System Software)", "وحدات التخزين الثانوية (Storage Units)", "أجهزة الإدخال (Input Devices)", "شبكات الاتصال السلكية"], ["أي نوع من الحاسبات يُستخدم للتصميم الهندسي المعقد (CAD) والمحاكاة وتطوير نماذج الذكاء الاصطناعي محلياً لفرد واحد؟", "محطات العمل (Workstations)", "الحاسب الشخصي المكتبي (Desktop)", "الحاسبات المركزية (Mainframes)", "الحاسبات المدمجة (Embedded Computers)"], ["تقوم وحدة التحكم بإجراء العمليات الحسابية والمقارنات المنطقية.", "خطأ", "صح"], ["الوظيفة الأساسية للمعالج هي حفظ ملفات المستخدم دائماً.", "خطأ", "صح"], ["يمكن استخدام شاشة اللمس للإدخال والإخراج معاً.", "صح", "خطأ"], ["يُستخدم الميكروفون لإخراج الصوت من الحاسب الآلي.", "خطأ", "صح"], ["يؤدي القلم الضوئي وظيفة الفأرة نفسها في التحكم بالمؤشر.", "صح", "خطأ"], ["تساعد وحدة التحكم في تنسيق تنفيذ التعليمات.", "صح", "خطأ"]]}, {"t": "المحاضرة 3", "rows": [["تقنية معالجة البيانات بالقرب من مكان إنتاجها لتقليل زمن الاستجابة تُعرف بـ:", "الحوسبة الطرفية (Edge Computing)", "الحوسبة السحابية (Cloud Computing)", "الآلات الافتراضية (Virtual Machines)", "الشبكة المحلية (LAN)"], ["المفهوم الشامل الذي يعبّر عن منظومة متكاملة لجمع ومعالجة وحماية واسترجاع البيانات لدعم اتخاذ القرار هو:", "تكنولوجيا المعلومات (Information Technology)", "أجهزة الحاسب المادية (Hardware)", "البرمجيات الميكانيكية", "العنونة الفيزيائية (MAC Address)"], ["شهدت المرحلة الثانية من تطور العتاد (1945 - 1980) الانتقال التقني التالي:", "من الأنابيب المفرغة إلى الترانزستور ثم الدوائر المتكاملة للمعالج الدقيق", "من الذكاء الاصطناعي إلى البطاقات المثقبة", "من الهواتف الذكية إلى الأنابيب المفرغة", "من الحوسبة السحابية إلى الترانزستور"], ["أي مرحلة تاريخية شهدت التسارع الواضح والنمو الكبير للتقنيات بسبب تحديات جائحة كوفيد-19؟", "الخامسة (2020 - الآن)", "الأولى (1837 - 1945)", "الثالثة (1980 - 2000)", "الثانية (1945 - 1980)"], ["في هرم المعرفة (DIKW) تُعرَّف البيانات (Data) بأنها:", "المادة الخام من حقائق أولية مجردة لا تحمل بمفردها معنى مستقلاً", "معلومات تم تطبيقها لحل المشكلات", "الفهم الناتج عن الخبرة والتجربة", "قرارات نهائية تتخذها الإدارة العليا"], ["السؤال الجوهري الذي تجيب عنه المعرفة (Knowledge) في هرم المعرفة هو:", "كيف يمكن استخدام هذه المعلومات؟", "ما هي الأرقام المجردة؟", "أين يوجد الخادم؟", "كم حجم الذاكرة المخبأية؟"], ["يتكون نظام تكنولوجيا المعلومات (IT System) من كم مكوّن أساسي يعمل معاً؟", "6 مكونات", "3 مكونات", "4 مكونات", "10 مكونات"], ["أي من التقنيات التالية تُستخدم لربط الأجهزة الذكية والأدوات اليومية بالشبكة لجمع البيانات وتبادلها؟", "إنترنت الأشياء (IoT)", "بروتوكول POP3", "بطاقة NIC", "الأنابيب المفرغة"], ["استخدام أنظمة التصميم والتصنيع بمساعدة الحاسب في القطاع الهندسي يرمز له بـ:", "CAD / CAM", "HTTP / HTTPS", "IPsec / BGP", "CRM / ERP"], ["تُستخدم ذاكرة ROM كمساحة مؤقتة للبيانات والبرامج أثناء تشغيلها.", "خطأ", "صح"], ["تحتفظ ذاكرة RAM التقليدية بمحتواها بعد انقطاع الطاقة عنها.", "خطأ", "صح"], ["القرص الصلب HDD وحدة تخزين مؤقتة للبرامج أثناء تشغيلها.", "خطأ", "صح"], ["يستخدم النظام الثنائي الأرقام من صفر إلى تسعة.", "خطأ", "صح"], ["يُعد Bit أصغر وحدة لتمثيل البيانات الثنائية.", "صح", "خطأ"], ["ذاكرة ROM من أنواع الذاكرة غير المتطايرة.", "صح", "خطأ"]]}, {"t": "المحاضرة 4", "rows": [["أي من المهارات التالية تُعد من المهارات الرقمية المتقدمة في سوق العمل الحديث؟", "تحليل البيانات والإحصاءات ومهارات البرمجة وإدارة المشاريع الرقمية (Agile)", "استخدام البريد الإلكتروني", "تشغيل الحاسب الآلي وإغلاقه", "كتابة نص بسيط على الوورد"], ["الجهاز المسؤول عن ربط شبكات مختلفة وتحديد أفضل مسار (Best Path) لنقل البيانات بناءً على عناوين IP هو:", "جهاز التوجيه (Router)", "المكرر (Repeater)", "المقسم (Splitter)", "بطاقة واجهة الشبكة (NIC)"], ["يقوم جهاز المودم (Modem) بـ:", "تحويل الإشارات (من رقمية إلى تناظرية والعكس) لتتناسب مع وسيلة الاتصال", "طباعة التقارير الرقمية", "توزيع عناوين IP تلقائياً", "حماية الشبكة من الفيروسات"], ["وظيفة جهاز مقسم DSL (DSL Splitter) هي:", "فصل إشارة خط الهاتف إلى إشارتين (صوت وبيانات) لتقليل التداخل واستخدامهما معاً", "تحويل عنوان IP إلى عنوان MAC", "تقوية الإشارة اللاسلكية في المسافات الشاسعة", "تخزين صفحات الويب مؤقتاً"], ["كم يبلغ حجم العنوان في الإصدار السادس (IPv6)؟", "128 بت", "32 بت", "64 بت", "256 بت"], ["الطبقة المسؤولة عن عنونة الأجهزة وتوجيه حزم البيانات في نموذج (IP/TCP) هي:", "طبقة الإنترنت (Internet Layer)", "طبقة التطبيق (Application Layer)", "طبقة النقل (Transport Layer)", "طبقة ربط الشبكة (Link Layer)"], ["البروتوكول المسؤول عن تعيين عناوين IP وإعدادات الشبكة للأجهزة بصورة تلقائية هو:", "DHCP", "SNMP", "ICMP", "RIP"], ["يوفر بروتوكول UDP للبيانات ميزة:", "السرعة العالية بدون اتصال مستمر، ومناسب للبث المباشر", "البطء الشديد والتحقق التكراري من كل بايت", "التشفير العالي للرسائل النصية فقط", "ربط العناوين الفيزيائية بالعناوين المنطقية"], ["يُعد برنامج جداول البيانات من برمجيات النظام.", "خطأ", "صح"], ["تُصنف برامج معالجة النصوص ضمن البرمجيات التطبيقية.", "صح", "خطأ"], ["تساعد البرمجيات التطبيقية نظام التشغيل على التواصل مع المكونات المادية.", "خطأ", "صح"], ["يمكن استخدام برامج العروض التقديمية لإعداد شرائح تعليمية.", "صح", "خطأ"], ["يدير نظام التشغيل الموارد مثل المعالج والذاكرة والتخزين.", "صح", "خطأ"], ["تتيح شبكات الحاسب الآلي مشاركة بعض الموارد، مثل الملفات والطابعات.", "صح", "خطأ"], ["يمكن الوصول إلى خدمات التخزين السحابي بدون الاتصال بالإنترنت.", "خطأ", "صح"]]}];
  const mtLects=(src)=>(src&&src.topics)?src.topics.map((t,i)=>({t,rows:src.qs.filter(q=>q.t===i).map(q=>[q.q,q.o[q.a]].concat(q.o.filter((_,k)=>k!==q.a)))})).filter(l=>l.rows.length):[];
  const mtAll=(src)=>(src&&src.qs)?src.qs.map(q=>[q.q,q.o[q.a]].concat(q.o.filter((_,k)=>k!==q.a))):[];
function buildLectures(){
  const out={};
  try{const Q=typeof QUIZZES!=="undefined"?QUIZZES:{},M=typeof MCQ!=="undefined"?MCQ:[];
    for(const s of Object.keys(Q)){const lecs=[];
      for(const e of Q[s]||[]){
        if(!e||!Array.isArray(e[1])||String(e[0]).indexOf("شامل")>=0)continue;
        const b=e[2]||M,seen=new Set(),rows=[];
        for(const i of e[1]){const r=b[i];
          if(!Array.isArray(r)||r.length<3||r.length>5||r.some(x=>typeof x!=="string"||!x)||r[0].indexOf("[[img:")===0||seen.has(r[0]))continue;
          seen.add(r[0]);rows.push(r)}
        if(rows.length)lecs.push({t:String(e[0]),rows})}
      if(lecs.length)out[s]=lecs}}catch(e){}
  out[csName()]=CS_LECTURES;
  if(window.MT_DATA){out["حيوان زراعي"]=mtLects(window.MT_DATA.animal);out["نبات"]=mtLects(window.MT_DATA.plant)}
  return out}
function buildBanks(){
  const out={};
  try{const Q=typeof QUIZZES!=="undefined"?QUIZZES:{},M=typeof MCQ!=="undefined"?MCQ:[];
    for(const s of Object.keys(Q)){const seen=new Set(),rows=[];
      for(const e of Q[s]||[]){const b=e[2]||M;
        for(const i of e[1]||[]){const r=b[i];
          if(!Array.isArray(r)||r.length<3||r.length>5||r.some(x=>typeof x!=="string"||!x)||r[0].indexOf("[[img:")===0||seen.has(r[0]))continue;
          seen.add(r[0]);rows.push(r)}}
      if(rows.length)out[s]=rows}}catch(e){}
  out[csName()]=CS_LECTURES.reduce((a,l)=>a.concat(l.rows),[]);
  if(window.MT_DATA){out["حيوان زراعي"]=mtAll(window.MT_DATA.animal);out["نبات"]=mtAll(window.MT_DATA.plant)}
  return out}
const subj=()=>typeof SUBJECTS!=="undefined"?SUBJECTS.slice(0,7).map(s=>({n:s[0],e:s[1]})):[];
let SYNC={mine:{},peer:{},done:{}},SYNC_UNSUB=null;
function goFrame(at){const f=GW&&GW.querySelector("iframe");if(f&&f.contentWindow)f.contentWindow.postMessage({ch:"go",at:at},"*")}
/* بيبدأ لما الاتنين يكونوا جاهزين: وقت مشترك = أبطأ واحد + 3 ثواني */
function tryGo(code){const a=SYNC.mine[code],b=SYNC.peer[code];if(a&&b&&!SYNC.done[code]){SYNC.done[code]=1;goFrame(Math.max(a,b)+3000)}}
function onReady(code){
  if(!code)return;
  if(!CTX||!CTX.friend){goFrame(Date.now()+3000);return}   // لعب سريع لوحدك
  const now=Date.now();SYNC.mine[code]=now;
  sendInbox(CTX.friend,{kind:"ready",ch:code,sentAt:now},"rd_"+U()+"_"+now);
  tryGo(code)}
async function listenPeer(){
  try{
    const my=MY||(await ensureCode());if(!my||!GW)return;
    SYNC_UNSUB=D().collection("codes/"+my+"/inbox").onSnapshot(s=>{
      s.forEach(x=>{const d=x.data()||{};if(d.kind!=="ready"&&d.kind!=="turn")return;
        x.ref.delete().catch(()=>{});if(d.fromUid===U())return;
        if(d.kind==="turn"){const f=GW&&GW.querySelector("iframe");if(f&&f.contentWindow)f.contentWindow.postMessage({ch:"opTurn",code:d.ch,idx:+d.idx,ok:!!d.ok,t:+d.t||0},"*");return}
        if(d.ch){SYNC.peer[d.ch]=+d.sentAt||Date.now();tryGo(d.ch)}})},()=>{});
  }catch(e){}}

function openGame(o){
  closeGame(true);CTX=o||{};SYNC={mine:{},peer:{},done:{}};
  const init={auto:CTX.auto||{},name:NAME()||"لاعب",subjects:subj(),banks:buildBanks(),lectures:buildLectures(),qs:CTX.qs||null,friend:CTX.friend?{name:CTX.friend.name}:null,preset:CTX.preset||null,code:CTX.code||"",base:base()};
  const ov=document.createElement("div");ov.className="fr-ov";
  ov.innerHTML='<button class="fr-x" aria-label="إغلاق">✕</button><iframe class="fr-fr" title="تحدّي المتميزين" allow="clipboard-write"></iframe>';
  document.body.appendChild(ov);document.body.style.overflow="hidden";GW=ov;
  if(CTX&&CTX.friend&&ok())listenPeer();
  ov.querySelector(".fr-x").onclick=()=>closeGame();
  ov.querySelector("iframe").srcdoc=GAME.replace("</head>","<script>window.CH_INIT="+JSON.stringify(init).replace(/</g,"\\u003c")+"</scr"+"ipt></head>")}
function closeGame(){if(SYNC_UNSUB){try{SYNC_UNSUB()}catch(e){}SYNC_UNSUB=null}if(GW){GW.remove();GW=null;document.body.style.overflow=""}CTX=null}
addEventListener("message",e=>{
  const d=e.data;if(!d||!d.ch||!GW||e.source!==GW.querySelector("iframe").contentWindow)return;
  if(d.ch==="done"&&d.res&&ok()&&typeof cloudAttempt==="function"){
    // نقاط التحدي بتتسجل في لوحة الأوائل (الإجابات الصح من إجمالي الأسئلة)
    try{window.__bonus=0;cloudAttempt(d.res.subject||"حيوان زراعي","تحدّي الأصحاب"+(CTX&&CTX.friend?" - "+CTX.friend.name:""),+d.res.right||0,+d.res.total||0)}catch(err){}
  }
  if(d.ch==="close")closeGame();
  else if(d.ch==="created"&&CTX&&CTX.friend&&ok()){const f=CTX.friend;
    sendInbox(f,{kind:"challenge",ch:d.code,subject:d.subject,count:d.count,seconds:d.seconds,qs:d.qs||null},"c_"+U()+"_"+Date.now()).then(ok2=>{if(ok2)say("تم إرسال التحدّي إلى "+f.name+" 🔔")})}
  else if(d.ch==="ready")onReady(d.code);
  else if(d.ch==="turn"&&CTX&&CTX.friend&&ok())sendInbox(CTX.friend,{kind:"turn",ch:d.code,idx:d.idx,ok:!!d.ok,t:Math.round(d.t||0)},"t_"+U()+"_"+Date.now()+"_"+d.idx);
  else if(d.ch==="done"&&CTX&&CTX.friend&&ok()&&d.res)
    sendInbox(CTX.friend,{kind:"result",ch:d.res.code,subject:d.res.subject,right:d.res.right,total:d.res.total,hp:d.res.hp,opHp:d.res.opHp},"r_"+U()+"_"+d.res.code)});

/* ---------- روابط الدعوة ?f=كود الصديق  و ?c=كود التحدّي ---------- */
const P=new URLSearchParams(location.search);let DL={f:clean(P.get("f")),c:clean(P.get("c")),r:String(P.get("rm")||"").toUpperCase().replace(/[^0-9A-Z]/g,"")};
function deepLink(){
  if(!DL.f&&!DL.c&&!DL.r)return;const d=DL;DL={f:"",c:"",r:""};
  try{history.replaceState(null,"",location.pathname)}catch(e){}
  if(d.r)setTimeout(()=>rmJoin(d.r),400);
  else if(d.c)setTimeout(()=>openGame({code:d.c}),400);
  else setTimeout(async()=>{await openChallenge();const i=document.getElementById("frIn"),a=document.getElementById("frAdd");if(i&&a){i.value=fmt(d.f);a.click()}},400)}
/* تُستدعى من الشاشة الرئيسية: تعالج الروابط وتعرض عدد الإشعارات على الزر */
async function chPing(){
  deepLink();whoami();
  try{const b=document.getElementById("ch");if(!b||!ok())return;
    const now=Date.now();if(now-lastPing<90000)return;lastPing=now;
    if(!MY){const v=LS("agri_fcode")||"";if(v.indexOf(U()+":")===0)MY=v.slice(String(U()).length+1)}
    if(!MY){const d=(await D().doc("users/"+U()).get()).data()||{};MY=d.friendCode||"";if(MY)LS("agri_fcode",U()+":"+MY)}
    if(!MY)return;
    watchInbox();
    const n=(await inbox()).length,s=b.querySelector(".fr-badge");if(s)s.textContent=n?"🔔 "+n:""}catch(e){}}

/* ================= 🏟️ غرف المعركة: باتل رويال بالأسئلة ================= */
const RM_MAX=6, RM_WRONG=20, RM_HIT=15, RM_CAP=30, RM_PTS_WIN=15, RM_PTS_RUN=8;
const RM_CSS=`
.rm-head{display:flex;align-items:center;gap:8px;margin:0 0 8px;flex-wrap:wrap}
.rm-code{direction:ltr;font-family:ui-monospace,Menlo,Consolas,monospace;font-weight:800;font-size:1.5rem;letter-spacing:.2em;color:var(--pri);user-select:all;-webkit-user-select:all}
.rm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.rm-p{border:2px solid var(--line);border-radius:14px;padding:8px;background:var(--card);position:relative;min-width:0}
.rm-p.me{border-color:var(--pri)}
.rm-p.dead{opacity:.45}
.rm-nm{font-weight:800;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-left:22px}
.rm-tag{position:absolute;top:7px;left:7px;font-size:.72rem;font-weight:800;color:var(--mut)}
.rm-hp{height:8px;border-radius:6px;background:var(--line);margin-top:7px;overflow:hidden}
.rm-hp>i{display:block;height:100%;background:linear-gradient(90deg,#16a34a,#65a30d);transition:width .35s}
.rm-p.low .rm-hp>i{background:linear-gradient(90deg,#dc2626,#f59e0b)}
.rm-hpn{font-size:.72rem;font-weight:800;color:var(--mut);margin-top:3px}
.rm-q{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}
.rm-qt{font-weight:800;font-size:1.02rem;line-height:1.65;margin:0 0 10px}
.rm-a{display:block;width:100%;text-align:right;min-height:46px;margin:6px 0;padding:8px 12px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-weight:700;cursor:pointer;line-height:1.5}
.rm-a.ok{border-color:#16a34a;background:#dcfce7;color:#14532d}
.rm-a.bad{border-color:#dc2626;background:#fee2e2;color:#7f1d1d}
.rm-a:disabled{cursor:default;opacity:.9}
.rm-bar{height:10px;border-radius:8px;background:var(--line);overflow:hidden;margin:8px 0}
.rm-bar>i{display:block;height:100%;background:linear-gradient(90deg,var(--pri2),var(--pri));width:100%}
.rm-zone{font-weight:800;color:#d97706;font-size:.85rem}
.rm-win{text-align:center;font-weight:800;font-size:1.25rem;color:var(--pri);margin:6px 0 10px}
`;
(function(){const s=document.createElement("style");s.textContent=RM_CSS;document.head.appendChild(s)})();

let RM={code:"",room:null,members:{},ans:{},sig:"",unsub:null,memUnsub:null,ansUnsub:null,tick:null,finishing:null,beat:0,awarded:0};

function rmCode(){let o="";try{const a=new Uint8Array(4);crypto.getRandomValues(a);for(const x of a)o+=AL[x%32]}catch(e){for(let i=0;i<4;i++)o+=AL[Math.floor(Math.random()*32)]}return o}
function rmShuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));const t=a[i];a[i]=a[j];a[j]=t}return a}
function rmQs(subject,lec,count){
  let pool=[];
  const L=buildLectures(),B=buildBanks();
  if(subject==="منوّع"){Object.keys(B).forEach(k=>{pool=pool.concat(B[k]||[])})}
  else if(lec>0&&L[subject]&&L[subject][lec-1]){pool=(L[subject][lec-1].rows||[]).slice()}
  else{pool=(B[subject]||[]).slice()}
  rmShuffle(pool);
  const seen=new Set(),out=[];
  for(const r of pool){
    if(!r||!r[0]||seen.has(r[0]))continue;seen.add(r[0]);
    const opts=[r[1]].concat(r.slice(2).filter(x=>x&&x!==r[1])).slice(0,4);
    if(opts.length<2)continue;
    rmShuffle(opts);
    out.push({q:r[0],o:opts,a:opts.indexOf(r[1])});
    if(out.length>=count)break;
  }
  return out;
}

/* ---------- إنشاء غرفة ---------- */
async function rmCreate(subject,lec,count,secs){
  const qs=rmQs(subject,lec,count);
  if(qs.length<5){say("القسم ده مفيهوش أسئلة كفاية، اختار قسم تاني.");return}
  const name=NAME()||"لاعب";
  for(let k=0;k<6;k++){
    const code=rmCode(),ref=D().collection("rooms").doc(code);
    try{
      await D().runTransaction(async tx=>{
        const s=await tx.get(ref);if(s.exists)throw"taken";
        tx.set(ref,{host:U(),hostName:name,subject:subject,lec:lec,count:qs.length,secs:secs,qs:qs,state:"lobby",qIdx:-1,qStartAt:0,hp:{},alive:{},createdAt:ts()});
      });
      await ref.collection("members").doc(U()).set({name:name,at:ts()});
      rmOpen(code);return;
    }catch(e){if(e!=="taken"){say(e&&e.code==="permission-denied"?PERM:"تعذّر إنشاء الغرفة، جرّب تاني.");return}}
  }
  say("تعذّر إنشاء الغرفة، جرّب تاني.")
}
async function rmJoin(code){
  const c=String(code||"").toUpperCase().replace(/[^0-9A-Z]/g,"");
  if(c.length!==4){say("كود الغرفة 4 خانات");return}
  try{
    const ref=D().collection("rooms").doc(c),s=await ref.get();
    if(!s.exists){say("الغرفة مش موجودة، اتأكد من الكود.");return}
    const d=s.data()||{};
    if(d.state==="end"){say("المعركة دي خلصت.");return}
    const mem=await ref.collection("members").get();
    const isIn=mem.docs.some(x=>x.id===U());
    if(!isIn){
      if(d.state==="play"){say("المعركة بدأت، استنى الجولة الجاية.");return}
      if(mem.size>=RM_MAX){say("الغرفة كاملة ("+RM_MAX+" لاعبين).");return}
      await ref.collection("members").doc(U()).set({name:NAME()||"لاعب",at:ts()});
    }
    rmOpen(c);
  }catch(e){say(e&&e.code==="permission-denied"?PERM:"تعذّر الدخول على الغرفة، جرّب تاني.")}
}

/* ---------- فتح الغرفة ومتابعتها ---------- */
function rmStop(){
  if(RM.unsub){try{RM.unsub()}catch(e){}RM.unsub=null}
  if(RM.memUnsub){try{RM.memUnsub()}catch(e){}RM.memUnsub=null}
  if(RM.ansUnsub){try{RM.ansUnsub()}catch(e){}RM.ansUnsub=null}
  if(RM.tick){clearInterval(RM.tick);RM.tick=null}
}
function rmCloseRoom(){rmStop();RM={code:"",room:null,members:{},ans:{},sig:"",unsub:null,memUnsub:null,ansUnsub:null,tick:null,finishing:null,beat:0,awarded:0}}
function rmOpen(code){
  rmStop();
  RM.code=code;RM.room=null;RM.members={};RM.ans={};RM.sig="";RM.finishing=null;RM.beat=0;RM.awarded=0;
  page('<h2>🏟️ غرفة المعركة</h2><div id="rmWrap"><div class="empty">جاري الدخول…</div></div>',()=>rmLeave());
  const ref=D().collection("rooms").doc(code);
  RM.unsub=ref.onSnapshot(snap=>{
    if(!snap.exists){say("الغرفة اتقفلت.");rmCloseRoom();openRooms();return}
    RM.room=snap.data()||{};rmPaint();
  },e=>{say(e&&e.code==="permission-denied"?PERM:"مشكلة في الاتصال بالغرفة.")});
  RM.memUnsub=ref.collection("members").onSnapshot(s=>{
    RM.members={};s.forEach(x=>{RM.members[x.id]=x.data()||{}});rmPaint();
  },()=>{});
  RM.ansUnsub=ref.collection("ans").onSnapshot(s=>{
    RM.ans={};s.forEach(x=>{RM.ans[x.id]=x.data()||{}});rmPaint();rmMaybeFinish();
  },()=>{});
  RM.tick=setInterval(()=>{rmTick();rmBeat()},500);
}
function rmBeat(){
  const R=RM.room;if(!R||!RM.code)return;
  const now=Date.now();if(now-RM.beat<60000)return;RM.beat=now;
  try{D().collection("rooms").doc(RM.code).collection("members").doc(U()).set({name:NAME()||"لاعب",at:ts()},{merge:true}).catch(()=>{})}catch(e){}
}

/* ---------- الرسم ---------- */
function rmHostGone(R){
  const m=(RM.members||{})[R.host];
  if(!m)return true;
  try{const at=m.at&&m.at.toMillis?m.at.toMillis():0;return at?Date.now()-at>120000:false}catch(e){return false}
}
function rmCards(R,ids,mem,hp,alive){
  return `<div class="rm-grid">`+ids.map(k=>{
    const h=Math.max(0,Math.min(100,+((hp||{})[k])||0));
    const live=(alive||{})[k]!==false;
    const cls="rm-p"+(k===U()?" me":"")+(live?"":" dead")+(h<=30&&live?" low":"");
    return `<div class="${cls}"><span class="rm-tag">${k===R.host?"👑":(live?"":"💀")}</span>`
      +`<div class="rm-nm">${E((mem[k]||{}).name||"لاعب")}${k===U()?" (أنت)":""}</div>`
      +`<div class="rm-hp"><i style="width:${h}%"></i></div><div class="rm-hpn">${live?h+"%":"خرج"}</div></div>`;
  }).join("")+`</div>`;
}
async function rmAward(R,ranked){
  if(RM.awarded)return;RM.awarded=1;
  const pos=ranked.indexOf(U())+1;
  if(pos<1||pos>2)return;
  const pts=pos===1?RM_PTS_WIN:RM_PTS_RUN;
  try{
    await D().collection("rooms/"+RM.code+"/award").doc(U()).set({points:pts,at:ts()});
    const ref=D().doc("leaderboard/"+U()),snap=await ref.get(),d=snap.data()||{};
    await ref.set({name:String(NAME()||d.name||"طالب").slice(0,40),
      points:Math.min(20000,(+d.points||0)+pts),quizzes:+d.quizzes||0,
      studySecs:Math.round(+d.studySecs||0),updatedAt:ts()});
    if(typeof cloudAttempt==="function")cloudAttempt(R.subject||"منوّع","غرفة المعركة · "+RM.code,pts,pts);
    say(pos===1?"🏆 كسبت الغرفة: +"+pts+" نقطة":"🥈 وصيف الغرفة: +"+pts+" نقطة");
  }catch(e){}
}
function rmPaint(){
  const w=document.getElementById("rmWrap");if(!w)return;
  const R=RM.room;if(!R)return;
  const mem=RM.members||{},ids=Object.keys(mem).sort((a,b)=>String(mem[a].name||"").localeCompare(String(mem[b].name||""),"ar"));
  const hp=R.hp||{},alive=R.alive||{},q=(R.qs&&R.qIdx>=0)?R.qs[R.qIdx]:null;
  const mine=RM.ans[U()+"_"+R.qIdx];
  const sig=[R.state,R.qIdx,ids.join(","),JSON.stringify(hp),JSON.stringify(alive),mine?"1":"0",R.host].join("|");
  if(RM.sig===sig){rmTick();return}
  RM.sig=sig;
  const isHost=R.host===U(),live=alive[U()]!==false;
  let h="";
  if(R.state==="lobby"||!R.state){
    h+=`<div class="fr-card"><div class="rm-head"><b style="margin:0">كود الغرفة</b></div>
      <div class="rm-code">${E(RM.code)}</div>
      <div class="fr-row"><button class="fr-b" id="rmCp">📋 نسخ الكود</button><button class="fr-b wa" id="rmWa">💬 واتساب</button></div>
      <div style="margin-top:10px"><b style="display:block;margin-bottom:6px">اللاعبين (${ids.length}/${RM_MAX})</b>${rmCards(R,ids,mem,hp,alive)}</div>
      <div class="fr-m" style="color:var(--mut)">${E(R.subject||"")}${+R.lec>0?" · محاضرة "+R.lec:""} · ${+R.count||0} سؤال · ${+R.secs||20} ثانية للسؤال</div>
      ${(!isHost&&rmHostGone(R))?`<div class="fr-m" style="color:var(--bad);text-align:center">المضيف مش موجود، استنى شوية أو اخرج.</div>`:""}
      ${isHost?`<button class="fr-b pri big" id="rmGo" style="margin-top:10px">🚀 ابدأ المعركة</button><div class="fr-m" style="color:var(--mut);text-align:center">محتاج لاعبين اتنين على الأقل</div>`
        :`<div class="fr-m" style="text-align:center;color:var(--mut)">مستنيين المضيف يبدأ…</div>`}</div>`;
  }else if(R.state==="play"&&q){
    const answered=!!mine;
    h+=`<div class="fr-card">${(!isHost&&rmHostGone(R))?`<div class="fr-m" style="color:var(--bad);text-align:center">المضيف خرج من الغرفة.</div>`:""}<div class="rm-head"><span class="rm-zone">🌫️ المنطقة بتقفل: ${R.qIdx+1} / ${R.count}</span><span class="rm-zone" id="rmLeft" style="margin-inline-start:auto"></span></div>
      <div class="rm-bar"><i id="rmBar"></i></div>${rmCards(R,ids,mem,hp,alive)}</div>`;
    h+=`<div class="rm-q"><p class="rm-qt">${E(q.q)}</p>`+q.o.map((o,i)=>{
      const cls=(answered&&i===q.a)?"rm-a ok":((answered&&mine.ok===false&&i===+mine.i)?"rm-a bad":"rm-a");
      return `<button class="${cls}" data-a="${i}" ${answered?"disabled":""}>${E(o)}</button>`;
    }).join("")+`<div class="fr-m" id="rmMsg" style="text-align:center;color:var(--mut)">${answered?(mine.ok?"✅ إجابة صح، وضربتك نزلت على الأضعف":"❌ إجابة غلط، نزلت صحتك "+RM_WRONG):(live?"اختار إجابتك قبل ما الوقت يخلص":"خرجت من المعركة — بتتفرج")}</div></div>`;
  }else if(R.state==="end"){
    const ranked=ids.slice().sort((a,b)=>((alive[b]!==false?1:0)-(alive[a]!==false?1:0))||((+hp[b]||0)-(+hp[a]||0))||(String(a)<String(b)?-1:1));
    const win=ranked[0];
    rmAward(R,ranked);
    h+=`<div class="fr-card"><div class="rm-win">🏆 الفايز: ${E((mem[win]||{}).name||"لاعب")}</div>${rmCards(R,ranked,mem,hp,alive)}
      <button class="fr-b pri big" id="rmExit" style="margin-top:12px">خروج من الغرفة</button></div>`;
  }else{
    h+=`<div class="fr-card"><div class="empty">الغرفة لسه بتجهز…</div></div>`;
  }
  w.innerHTML=h;
  const $=id=>document.getElementById(id);
  if($("rmCp"))$("rmCp").onclick=async()=>{try{await navigator.clipboard.writeText(RM.code);say("تم نسخ كود الغرفة")}catch(e){say("كود الغرفة: "+RM.code)}};
  if($("rmWa"))$("rmWa").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent("تعالى نلعب معركة الأسئلة على منصة نحن المتميزين 🏟️\nكود الغرفة: "+RM.code+"\n"+(base()+"?rm="+RM.code)),"_blank");
  if($("rmGo"))$("rmGo").onclick=()=>rmStart();
  if($("rmExit"))$("rmExit").onclick=()=>rmLeave();
  w.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>rmAnswer(+b.dataset.a));
  rmTick();
}
function rmTick(){
  const R=RM.room;if(!R||R.state!=="play")return;
  const bar=document.getElementById("rmBar"),left=document.getElementById("rmLeft");
  if(!bar||!left)return;
  const total=(+R.secs||20)*1000,el=Date.now()-(+R.qStartAt||0);
  const p=Math.max(0,Math.min(1,1-el/total));
  bar.style.width=(p*100).toFixed(1)+"%";
  left.textContent=el<0?"استعد…":(Math.ceil(Math.max(0,total-el)/1000)+" ث");
  if(el>=total)left.textContent="انتهى الوقت";
  if(R.host===U())rmMaybeFinish();
}

/* ---------- اللعب ---------- */
async function rmAnswer(i){
  const R=RM.room;if(!R||R.state!=="play")return;
  const key=U()+"_"+R.qIdx;
  if(RM.ans[key])return;
  const q=R.qs[R.qIdx],t=Math.max(0,Date.now()-(+R.qStartAt||Date.now())),ok=(i===q.a);
  RM.ans[key]={qIdx:R.qIdx,ok:ok,t:t,i:i};
  rmPaint();rmMaybeFinish();
  try{await D().collection("rooms").doc(RM.code).collection("ans").doc(key).set({qIdx:R.qIdx,ok:ok,t:t})}
  catch(e){say("مش قادر أبعت إجابتك، اتأكد من النت.")}
}
async function rmStart(){
  const R=RM.room;if(!R||R.host!==U())return;
  const ids=Object.keys(RM.members||{});
  if(ids.length<2){say("محتاج لاعبين اتنين على الأقل");return}
  const hp={},alive={};ids.forEach(k=>{hp[k]=100;alive[k]=true});
  try{await D().collection("rooms").doc(RM.code).update({hp:hp,alive:alive,state:"play",qIdx:0,qStartAt:Date.now()+4000})}
  catch(e){say("تعذّر بدء المعركة")}
}
function rmMaybeFinish(){
  const R=RM.room;if(!R||R.state!=="play"||R.host!==U())return;
  if(RM.finishing===R.qIdx)return;
  const alive=Object.keys(R.alive||{}).filter(k=>R.alive[k]);
  if(!alive.length)return;
  const done=alive.every(k=>RM.ans[k+"_"+R.qIdx]);
  const timeUp=Date.now()>=(+R.qStartAt||0)+(+R.secs||20)*1000+300;
  if(!done&&!timeUp)return;
  RM.finishing=R.qIdx;
  rmFinishQ().catch(()=>{RM.finishing=null});
}
async function rmFinishQ(){
  const R=RM.room,q=R.qs[R.qIdx];
  const hp=Object.assign({},R.hp||{}),alive=Object.assign({},R.alive||{});
  const ids=Object.keys(alive).filter(k=>alive[k]);
  const res={};
  ids.forEach(k=>{
    const a=RM.ans[k+"_"+R.qIdx],ok=!!(a&&a.ok);
    res[k]={ok:ok,t:a?+a.t:null};
    if(!ok)hp[k]=Math.max(0,(+hp[k]||0)-RM_WRONG);
  });
  const dmg={};
  ids.filter(k=>res[k].ok).forEach(k=>{
    const cand=ids.filter(x=>x!==k).sort((x,y)=>((+hp[x]||0)-(+hp[y]||0))||(String(x)<String(y)?-1:1));
    if(cand[0])dmg[cand[0]]=(dmg[cand[0]]||0)+RM_HIT;
  });
  Object.keys(dmg).forEach(v=>{hp[v]=Math.max(0,(+hp[v]||0)-Math.min(RM_CAP,dmg[v]))});
  Object.keys(hp).forEach(k=>{if(hp[k]<=0)alive[k]=false});
  const left=Object.keys(alive).filter(k=>alive[k]);
  let state="play",qIdx=R.qIdx+1,qStartAt=Date.now()+3500;
  if(left.length<=1){state="end"}
  else if(qIdx>=R.count){state="end"}
  await D().collection("rooms").doc(RM.code).update({hp:hp,alive:alive,state:state,qIdx:qIdx,qStartAt:qStartAt});
}
async function rmLeave(){
  const code=RM.code;
  rmStop();
  if(code&&ok()){try{await D().collection("rooms").doc(code).collection("members").doc(U()).delete()}catch(e){}}
  rmCloseRoom();openRooms();
}

/* ---------- صفحة الغرف ---------- */
function openRooms(){
  if(!ok()){page('<h2>🏟️ غرف المعركة</h2><div class="empty">سجّل الدخول عشان تعمل غرفة وتلعب مع أصحابك.</div>',backFn());return}
  const BK=buildBanks(),S=subj().filter(x=>BK[x.n]&&BK[x.n].length).concat([{n:"منوّع",e:"🎲"}]),LEC=buildLectures(),CN=[10,15,20],TM=[15,20,30];
  const st={s:0,l:0,c:1,t:1};
  const chips=(arr,k,lab)=>arr.map((x,i)=>`<button type="button" class="fr-chip${st[k]===i?" on":""}" data-k="${k}" data-i="${i}">${lab(x)}</button>`).join("");
  const lecOpts=()=>{const L=LEC[S[st.s].n]||[];return `<option value="0">كل المحاضرات</option>`+L.map((l,i)=>`<option value="${i+1}">${E(l.t)}</option>`).join("")};
  const drawR=()=>{
    page(`<h2>🏟️ غرف المعركة</h2>
    <div class="fr-card"><b style="display:block;margin-bottom:6px">اعمل غرفة جديدة</b>
      <div class="fr-st"><i>١</i><b style="margin:0">المادة</b></div><div class="fr-chips">${chips(S,"s",x=>x.e+" "+E(x.n))}</div>
      <div style="margin-top:10px"><select class="fr-sel" id="rmLec">${lecOpts()}</select></div>
      <div class="fr-st" style="margin-top:12px"><i>٢</i><b style="margin:0">عدد الأسئلة</b></div><div class="fr-chips">${chips(CN,"c",x=>x)}</div>
      <div class="fr-st" style="margin-top:12px"><i>٣</i><b style="margin:0">وقت السؤال (ثانية)</b></div><div class="fr-chips">${chips(TM,"t",x=>x)}</div>
      <button class="fr-b pri big" id="rmNew" style="margin-top:12px">🏟️ إنشاء الغرفة</button>
      <div class="fr-m" style="color:var(--mut);text-align:center">الغرفة بتشيل ${RM_MAX} لاعبين. آخر واحد صاحي يفوز.</div>
    </div>
    <div class="fr-card"><b style="display:block;margin-bottom:6px">معاك كود غرفة؟</b>
      <div class="fr-row"><input class="fr-in" id="rmIn" maxlength="6" placeholder="ABCD" autocapitalize="characters" autocomplete="off" spellcheck="false"><button class="fr-b pri" id="rmJg" style="flex:0 0 96px">دخول</button></div>
      <div class="fr-m" id="rmM"></div>
    </div>`,backFn());
    const $=id=>document.getElementById(id);
    app.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;st[k]=+b.dataset.i;if(k==="s")st.l=0;drawR()});
    const ls=$("rmLec");ls.value=String(st.l);ls.onchange=()=>{st.l=+ls.value};
    $("rmNew").onclick=()=>{const subjName=S[st.s].n;rmCreate(subjName,st.l,CN[st.c],TM[st.t])};
    $("rmIn").oninput=e=>{e.target.value=String(e.target.value).toUpperCase().replace(/[^0-9A-Z]/g,"").slice(0,4)};
    $("rmJg").onclick=()=>rmJoin($("rmIn").value);
  };
  drawR();
}
window.RMV=function(){return {code:RM.code,open:!!RM.room,me:(typeof UID!=="undefined"?UID:null),
 members:Object.keys(RM.members||{}).map(function(k){return {uid:k,name:(RM.members[k]||{}).name||"طالب"}})}};
window.openRooms=openRooms;

window.openChallenge=openChallenge;window.chPing=chPing;window.chMe=async()=>{try{return await ensureCode()}catch(e){return ""}};window.chAdd=async raw=>{try{await loadFriends()}catch(e){}return addFriend(raw)};
})();
