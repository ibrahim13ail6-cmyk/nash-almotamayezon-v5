/* ===== جولة التعرف على المنصة (tour.js): تظليل وسهم على كل جزء مع شرح مختصر وتفصيلي ===== */
(function(){
"use strict";
const KEY=()=>"tour_"+(typeof user!=="undefined"&&user?user:"guest");
const isDone=()=>{try{return localStorage.getItem(KEY())==="1"}catch(e){return false}};
function setDone(){try{localStorage.setItem(KEY(),"1")}catch(e){}
 try{if(typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID)db.doc("users/"+UID+"/roadmap/tour").set({done:true,at:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{})}catch(e){}}
const $=s=>document.querySelector(s);
const byText=(sel,t)=>Array.from(document.querySelectorAll(sel)).find(e=>e.textContent.indexOf(t)>-1);
const P=t=>`<p style="margin:0 0 8px">${t}</p>`;
const L=a=>`<ul style="margin:6px 0 0;padding:0 18px 0 0;line-height:1.9">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const SUBJ="نبات";
const CH=["","الصفحة الرئيسية","شريط المنصة العلوي","جوه كل مادة","الامتحانات العملية","الختام"];
const mi=t=>()=>byText(".mxdr .mxit",t);
const lst=t=>()=>byText("#app .list .opt",t);
/* انتقالات الحالة: كل خطوة تقول هي في أنهي شاشة */
const closeMenu=()=>{const c=document.getElementById("mxCl");if(c&&document.querySelector(".mxdr.on"))c.click();const b=document.getElementById("mxBk");if(b&&document.querySelector(".mxsv.on"))b.click()};
const TR={
 H:()=>{closeMenu();subjects()},
 M:()=>{if(!document.getElementById("rmOpen"))subjects();if(typeof openMenu==="function")openMenu()},
 S:()=>{closeMenu();subject(SUBJ)},
 SC:()=>{closeMenu();cats(SUBJ,"sec")},
 LN:()=>{closeMenu();numbers(SUBJ,"lec","pdf")},
 V:()=>{closeMenu();viewer(FILES[SUBJ+"|lec|pdf|2"][0],()=>{})},
 IM:()=>{closeMenu();subject(SUBJ);setTimeout(()=>{const b=byText("#app .list .opt","الصور");if(b)b.click()},250)},
 AC:()=>{closeMenu();actNums(SUBJ)},
 AH:()=>{closeMenu();actHome(SUBJ,1)},
 QL:()=>{closeMenu();quizList(SUBJ)},
 QZ:()=>{closeMenu();quiz(SUBJ,(QUIZZES[SUBJ].find(q=>q[4])||QUIZZES[SUBJ][0]))},
 QC:()=>{closeMenu();quizList("الكيمياء")},
 QA:()=>{closeMenu();quizList("حيوان زراعي")},
 QR:()=>{closeMenu();quizList("محاصيل")},
 QB:()=>{closeMenu();quizList(SUBJ)},
 LAB:()=>{closeMenu();if(typeof openLab==="function")openLab()}
};
const STEPS=[
 /* ---------- ١) الصفحة الرئيسية ---------- */
 {ch:1,at:"H",sel:()=>{const e=document.getElementById("cdD");return e&&e.parentElement.parentElement.parentElement},t:"العد التنازلي",s:"ده الوقت اللي فاضل على أول امتحان نظري يوم ٢٩ ديسمبر الساعة ٩:٣٠ الصبح.",d:P("بيعد بالأيام والساعات والدقايق والثواني لحد بداية الامتحانات النظرية.")+L(["بيتحدّث لوحده، مش محتاج تدوس على حاجة.","استخدمه تحس بالوقت وتظبط مذاكرتك على اللي فاضل."])},
 {ch:1,at:"H",sel:()=>$("#rmOpen"),t:"ابدأ خطتك",s:"خريطة ١٠ أيام بتمشّيك خطوة خطوة لحد ما تخلّص المنهج كله.",d:P("الخريطة بتقسّم المحتوى اللي على المنصة على أيام، والعملي بيخلص قبل النظري.")+L(["دوس الزر وجاوب ٤ أسئلة (ساعات المذاكرة، تبدأ إمتى، أضعف المواد، وقتك المفضل).","كارت «خطوتك الجاية» فيه زر «ابدأ» بيفتح الشرح أو الاختبار أو السكشن مباشرة.","لما تخلّص خطوة دوس «خلصت الخطوة» تاخد نقاط: شرح أو سكشن ١٠، اختبار ١٥، يوم كامل +٢٥، والمنهج كله +١٠٠.","تقدر تعدّل إجاباتك من «تعديل الخطة» في أي وقت."])},
 {ch:1,at:"H",sel:()=>$("#waCard+div"),t:"نهاية الطريق",s:"الشريط بيقل كل يوم لحد نهاية الطريق، يفكّرك إن الوقت بيجري.",d:P("بيعرض الأيام المتبقية ونسبتها لحد نهاية الطريق يوم ٢٠ يناير.")+L(["كل ما الشريط يقصر، الوقت اللي فاضل بيقل.","ده تنبيه بصري يشجعك تمشي على خطتك."])},
 {ch:1,at:"H",sel:()=>$(".card>.grid"),t:"المواد",s:"دوس على أي مادة تلاقي كل محتواها جواها، وهنفتح واحدة بعد شوية.",d:P("المواد: اقتصاد، حاسب آلي، حيوان زراعي، رياضة عامة، نبات، الكيمياء، محاصيل.")+L(["جوه كل مادة نفس الأقسام الخمسة: السكاشن، المحاضرات، الصور، المحتوى التفاعلي، الاختبارات.","هنمشي على كل قسم منهم في الفصل التالت."]),block:"start"},
 {ch:1,at:"H",sel:()=>byText(".grid .sub","ميد ترم"),t:"بنك أسئلة ميد ترم",s:"أسئلة على نمط الميد ترم، وبتختار المادة اللي عايزها.",d:P("بتفتح قايمة فيها: حيوان زراعي (نظري)، نبات (نظري)، الكيمياء غير العضوية، الرياضة، تصنيف الحيوان (لعبة)، المحاصيل، و«نقاط ضعفي».")+L(["بتحل الأسئلة وفي الآخر بتشوف أخطاءك.","تقدر تفتح كل الأسئلة مع الإجابات والتفسير.","«نقاط ضعفي» بتجمعلك الأسئلة اللي غلطت فيها عشان تراجعها."])},
 {ch:1,at:"H",sel:()=>byText(".grid .sub","المساعد"),t:"المساعد الذكي",s:"اكتب سؤالك أو صوّره وهيتحل ويتشرح بالعربي المبسط.",d:P("شات جوه المنصة.")+L(["اكتب سؤالك (لحد ١٠٠٠ حرف) أو دوس 📷 وصوّر السؤال.","استنى ٣ ثواني بين كل سؤال والتاني.","زر 📄 تحميل PDF بيطلعلك المحادثة كملف.","بيتوقف وانت في امتحان.","الحل بالذكاء الاصطناعي وممكن يغلط، فراجع مع المدرس."])},
 {ch:1,at:"H",sel:()=>byText(".grid .sub","تصحيح"),t:"تصحيح مقالي",s:"امتحان مقالي بتكتب إجابته على ورقة وتصوّرها، وبيتصحح لك بالذكاء الاصطناعي.",d:P("بتختار المادة: الكيمياء غير العضوية ومحاصيل شغالين دلوقتي، والاقتصاد وحيوان ونبات «قريبًا».")+L(["اقرأ السؤال واكتب إجابتك على ورقة وصوّرها وارفعها.","كل سؤال ٦ دقايق ودرجته ١٠.","بعد التسليم بتشوف درجة كل سؤال، وملاحظات، ومصدر الإجابة.","التصحيح تقريبي والمدرس هو المرجع. وبيتحفظ لك أفضل نتيجة."])},
 {ch:1,at:"H",sel:()=>$("#ch"),t:"تحدّي الأصحاب",s:"اتحدّى صحابك في أسئلة المنهج وشوف مين الأسرع والأدق.",d:P("من الدليل جوه المنصة:")+L(["افتح التحدّي هتلاقي كودك الشخصي، ابعته لصاحبك وهو يبعتلك كوده، واكتبوا الأكواد في خانة الإضافة.","من «أصحابي» دوس ⚔️ تحدّى صاحبي، واختار المادة والمحاضرة وعدد الأسئلة ووقت السؤال.","صاحبك يقبل من عنده، وتبدأوا بعد عدّ تنازلي ٣-٢-١.","نفس الأسئلة عند الاتنين: اللي يجاوب صح وأسرع يضرب صاحبه، واللي صحته تخلص الأول يخسر.","لو صاحبك مش متاح العب مع الكمبيوتر 🤖، أو ابدأ «تحدّي سريع».","محتاج تسجّل دخول بحسابك عشان يبقى ليك كود وأصحاب."])},
 {ch:1,at:"H",sel:()=>$("#oralOpen"),t:"امتحان شفوي بالصوت",s:"ممتحن بيسألك بالصوت وانت تجاوب بصوتك.",d:P("الشفوي شغال دلوقتي للمحاصيل، والباقي (حيوان، كيمياء، اقتصاد) «قريبًا».")+L(["الممتحن بيسأل ١٠ أسئلة فهم (ليه؟ إزاي؟ لو حصل كده إيه؟) واحد ورا واحد.","كل سؤال ليه ٦٠ ثانية، ودوس الميكروفون وجاوب بصوتك.","بيرد عليك بالصوت ويكمّل معاك نقاش، وبيقولك الإجابة النموذجية.","لو المتصفح مش بيدعم التعرف على الكلام هتكتب إجابتك."])},
 {ch:1,at:"H",sel:()=>$("#guideOpen"),t:"دليل الاستخدام",s:"شرح مكتوب لأجزاء المنصة.",d:P("الدليل بيشرح:")+L(["التسجيل والدخول وتغيير الاسم.","الصفحة الرئيسية.","تحدّي الأصحاب خطوة خطوة.","الميكروسكوب (قريبًا).","الميكروسكوب: رسم بأجزاء متسمية بتدوس على أي جزء يظهر لك وظيفته (قريبًا على المنصة)."])},
 {ch:1,at:"H",sel:()=>$("#supOpen"),t:"الدعم الفني",s:"لو عندك مشكلة أو اقتراح، اكتبه وابعته لنا.",d:P("اكتب مشكلتك وابعتها للفريق.")+L(["اوصف المشكلة بوضوح واذكر المادة أو الصفحة.","بعد ما تسجّل دخول بحسابك، لو الدعم رد عليك بيظهر على الزر شارة بالردود الجديدة."])},
 {ch:1,at:"H",sel:()=>$("#lbb"),t:"لوحة الأوائل ونقاطي",s:"نقاطك وترتيبك بين الطلبة.",d:P("بتحسب مجموع أفضل نتيجة ليك في كل اختبار، ودي في شريط المنصة العلوي كمان.")},
 {ch:1,at:"H",sel:()=>$("#waCard"),t:"جروب الواتساب",s:"انضم عشان توصلك كل تحديثات المنصة.",d:P("أي إضافة جديدة أو تعديل بيتنزل في الجروب.")+L(["دوس «انضمام».","هيفتح لك الواتساب وانت تدخل الجروب."])},
 /* ---------- ٢) شريط المنصة العلوي ---------- */
 {ch:2,at:"M",sel:()=>$(".mxdr"),t:"شريط المنصة العلوي",s:"ده الشريط الثابت اللي فوق، فيه كل الصفحات اللي مش موجودة في الرئيسية. هنعدّي عليها واحدة واحدة.",d:P("اسحب الشريط يمين وشمال عشان تشوف باقي الصفحات، ودوس على أي واحدة تفتحها على طول.")+L(["أول زر (🌙/☀️) بيقلّب الوضع الليلي والنهاري.","الرئيسية، تغيير الاسم، تنظيم الوقت، مؤقت المذاكرة.","لوحة الأوائل، إحصائياتي، خطة الأيام السبعة.","جروب الواتساب، امتحانات في المعمل، خدماتنا، وتسجيل الخروج."]),noArrow:true},
 {ch:2,at:"M",sel:mi("الرئيسية"),t:"الرئيسية",s:"بترجّعك لشاشة المواد من أي مكان.",d:P("لو دخلت أي صفحة وعايز تروح للمواد، دوس «الرئيسية».")},
 {ch:2,at:"M",sel:mi("تغيير الاسم"),t:"تغيير الاسم",s:"بتغيّر الاسم اللي بيظهر في المنصة.",d:P("بتفتح شاشة «اكتب اسمك للدخول».")+L(["اكتب الاسم الجديد ودوس «دخول».","الاسم ده اللي بيظهر لأصحابك في التحدّي وفي لوحة الأوائل، فاكتب اسمك الحقيقي."])},
 {ch:2,at:"M",sel:mi("تنظيم الوقت"),t:"تنظيم الوقت",s:"اعمل جدول مذاكرة أسبوعي وحمّله PDF.",d:P("جدول بتبنيه بنفسك:")+L(["اختار اليوم والمادة ووقت البداية والنهاية (لازم البداية قبل النهاية) ودوس «إضافة للجدول».","الجدول بيترتب بالأيام، وتقدر تمسح أي موعد بـ🗑️.","«تحميل الجدول (PDF)» أو «طباعة الجدول»، وبيتحفظ على جهازك."])},
 {ch:2,at:"M",sel:mi("مؤقت المذاكرة"),t:"مؤقت المذاكرة",s:"ابدأ جلسة مذاكرة بمؤقت وخد نقاط.",d:P("اختار المادة والمدة (الافتراضي ٢٥ دقيقة) وابدأ.")+L(["كل دقيقة مذاكرة = نقطة، وإكمال الجلسة = ١٠ نقاط إضافية.","المستوى بيتغير بالنقاط: 🌱 مبتدئ، 🥉 برونزي من ١٠٠، 🥈 فضي من ٣٠٠، 🥇 ذهبي من ٦٠٠.","بيعرض آخر ٥ جلسات، وفيه تقرير إنجازات PDF وطباعة."])},
 {ch:2,at:"M",sel:mi("لوحة الأوائل"),t:"لوحة الأوائل",s:"ترتيب الطلبة حسب النقاط، ولوحة خاصة بيك.",d:P("فيها تبويبين: «الأوائل» و«لوحتي».")+L(["النقاط = مجموع أفضل نتيجة ليك في كل اختبار، وإعادة الاختبار ما بتضاعفش النقاط إلا لو نتيجتك اتحسّنت.","الاختبارات الموقوتة فيها مكافأة سرعة.","«لوحتي»: ترتيبك، ودرجاتك حسب المادة، وآخر محاولاتك.","محتاج تسجّل دخول بحسابك عشان تظهر."])},
 {ch:2,at:"M",sel:mi("إحصائياتي"),t:"إحصائياتي وتقريري",s:"تقرير شامل بمستواك ونقاط ضعفك.",d:P("بعد ما تحل اختبارات بتشوف:")+L(["عدد المحاولات وتغطية الاختبارات ودقايق المذاكرة ونقاط المؤقت.","«أولوياتك الآن» بتقولك تبدأ بإيه.","تقرير لكل مادة: الأقوى والأضعف، أفضل وآخر نتيجة، واتجاه مستواك، و«على ماذا تركّز؟».","«تدريب نقاط ضعفي»: أسئلة غلطت فيها قبل كده.","حفظ التقرير PDF أو طباعته. تفاصيل الأسئلة اللي غلطت فيها بتتحفظ على الجهاز."])},
 {ch:2,at:"M",sel:mi("خطة الأيام السبعة"),t:"خطة الأيام السبعة",s:"«خطة السبع أيام: لُمّ المنهج!»، يوم لكل مادة، وبتتفتح يوم ورا يوم.",d:P("غير خريطة الـ١٠ أيام اللي في الرئيسية.")+L(["دوس «ابدأ الخطة الآن»، والأيام بتتفتح واحد ورا التاني من تاريخ البداية (اليوم المقفول بيقولك إمتى يتفتح).","كل يوم: راجع المحاضرات والملفات، واختبر نفسك، وجرّب المحتوى التفاعلي، وبعدين «تم إنجاز اليوم».","فيه تقرير نقاط الضعف الأسبوعي للمهام اللي لسه ما اتعملتش.","فيه «لوحة الأوائل» الخاصة بالخطة وزر إعادة ضبط الخطة."])},
 {ch:2,at:"M",sel:mi("جروب التحديثات"),t:"جروب التحديثات (واتساب)",s:"بيفتحلك جروب الواتساب بتاع المنصة.",d:P("نفس كارت الواتساب اللي في الرئيسية. أي إضافة أو تعديل جديد بيتنزل في الجروب.")},
 {ch:2,at:"M",sel:mi("امتحانات في المعمل"),t:"امتحانات في المعمل 🧪",s:"معمل افتراضي: ملح مجهول تكشف عنه بالتجارب وتكتب اسمه. هنفتحه بعد شوية.",d:P("ده الامتحان العملي للكيمياء. هنفتحه ونشوف شكله في الفصل الرابع.")},
 {ch:2,at:"M",sel:mi("خدماتنا"),t:"خدماتنا",s:"بطاقات تعريفية بخدمات المنصة.",d:P("بتفتح صفحة فيها ٦ بطاقات: تعليم رقمي بلا حدود، محاضرات وملخصات PDF، اختبارات بتصحيح فوري، برمجة وذكاء اصطناعي، تابع تقدّمك وإنجازاتك، وزراعة بتقنية حديثة.")},
 {ch:2,at:"M",cond:()=>typeof UID!=="undefined"&&UID,sel:mi("تسجيل الخروج"),t:"تسجيل الخروج",s:"بتخرج من حسابك.",d:P("بيظهر لما تكون داخل بحساب. تقدر تدخل تاني بالإيميل وكلمة السر وكل بياناتك محفوظة في حسابك.")},
 /* ---------- ٣) جوه كل مادة (نبات كمثال) ---------- */
 {ch:3,at:"S",sel:()=>$("#app .list"),t:"صفحة المادة",s:"هنفتح «نبات» كمثال، وكل المواد بنفس الأقسام الخمسة.",d:P("كل قسم بيفتح صفحة، وهنعدّي عليهم واحد واحد."),noArrow:true},
 {ch:3,at:"S",sel:lst("السكاشن"),t:"السكاشن",s:"ملفات ومراجعات السكاشن.",d:P("بتفتح اختيار من ٣:")+L(["📄 PDF: ملفات السكاشن بالأرقام.","🎬 فيديوهات.","🔗 مصادر خارجية معتمدة.","الأرقام اللي عليها «متاح ✓» فيها محتوى."])},
 {ch:3,at:"SC",sel:()=>$("#app .list"),t:"PDF وفيديوهات ومصادر",s:"نفس التقسيم في السكاشن والمحاضرات.",d:P("ادخل على PDF تلاقي أرقام (السكشن أو المحاضرة).")+L(["اللي عليه «متاح ✓» فيه محتوى.","فيديوهات: الرقم بيفتح فيديو الشرح على يوتيوب (لما يكون متوفر).","مصادر: روابط خارجية معتمدة للقراءة الإضافية."])},
 {ch:3,at:"LN",sel:()=>$("#app .list"),t:"المحاضرات",s:"أرقام المحاضرات، واللي عليه «متاح ✓» فيه شرح.",d:P("اختار رقم المحاضرة تفتح ملف أو أكتر.")+L(["ممكن يبقى للمحاضرة شرايح وملخص مكتوب وشرح مفصل.","الكيمياء محاضراتها ١ إلى ١٥."])},
 {ch:3,at:"V",sel:()=>$("#app .bar"),t:"قارئ الملفات",s:"أدوات فوق أي ملف PDF بتفتحه.",d:P("لما تفتح ملف شرح بتلاقي:")+L(["✏️ قلم: ارسم وعلّم على الصفحة بإصبعك، وبيتحفظ.","لون: غيّر لون القلم.","↩️ تراجع: امسح آخر خط.","📖 قراءة: وضع قراءة مريح.","⬇️ PDF: نزّل الملف."])},
 {ch:3,at:"IM",sel:()=>$("#app .list"),t:"الصور",s:"صور شرائح كل محاضرة.",d:P("اختار المحاضرة وهتشوف صورها.")+L(["دوس على أي صورة تكبّرها.","في كل صورة زر ⬇️ تحميل.","اللي عليه عدد الصور «✓» فيه صور."])},
 {ch:3,at:"AC",sel:()=>$("#app .list"),t:"المحتوى التفاعلي",s:"اختار المحاضرة، وبعدها تدريب بطرق مختلفة.",d:P("لكل محاضرة عدد أسئلة بيظهر قدامها.")},
 {ch:3,at:"AH",sel:()=>$("#app .list"),t:"بطاقات الحفظ والتدريب الفوري",s:"🃏 بطاقات للحفظ و⚡ تدريب فوري مع تصحيح.",d:P("جوه كل محاضرة:")+L(["🃏 بطاقات الحفظ: تحفظ بيها المعلومة.","⚡ تدريب فوري مع تصحيح: بتجاوب وتشوف صح وغلط على طول."])},
 {ch:3,at:"QL",sel:()=>$("#app .list"),t:"الاختبارات",s:"قدام كل اختبار عدد أسئلته ومدته لو موقوت.",d:P("اختار اختبار وابدأ.")+L(["⏱ لو الاختبار موقوت بيظهر وقته جنب عدد الأسئلة.","في بعض المواد كل سؤال ليه ٢ دقيقة.","كل مادة فيها اختبارات لكل محاضرة واختبار شامل."])},
 {ch:3,at:"QZ",sel:()=>$("#qt")||$("#st"),t:"شاشة الاختبار",s:"المؤقت بيعد، وبيتسلّم لوحده لما الوقت يخلص.",d:P("فوق المؤقت ⏱ ولما يقرب من النهاية بيحمّر.")+L(["لما الوقت يخلص بيتسلّم الاختبار تلقائي.","في الاختبارات الموقوتة فيه مكافأة سرعة تتضاف على نقاطك."])},
 {ch:3,at:"QZ",sel:()=>$("#app .q"),t:"السؤال والإجابة",s:"اختار الإجابة بالضغط عليها.",d:P("كل سؤال بـ٤ اختيارات (أ، ب، ج، د) وبتبدّل ترتيبها كل مرة.")},
 {ch:3,at:"QZ",sel:()=>$("#fg"),t:"تعليم للمراجعة",s:"علّم السؤال اللي مش متأكد منه وارجع له.",d:P("زر «تعليم للمراجعة لاحقًا» بيحط 🚩 على السؤال، ولما تسلّم بيقولك كام سؤال معلّم.")},
 {ch:3,at:"QZ",sel:()=>$("#app .nv"),t:"شريط الأسئلة",s:"قفّز لأي سؤال بالرقم.",d:P("الأرقام بتتلوّن: اللي جاوبت عليه، واللي معلّم 🚩، والحالي. وتقدر تروح لأي سؤال في أي وقت.")},
 {ch:3,at:"QZ",sel:()=>$("#sb"),t:"التسليم والنتيجة",s:"بعد التسليم بتشوف درجتك وشرح كل سؤال.",d:L(["بتشوف درجتك ومكافأة السرعة ومجموع نقاطك.","كل سؤال بإجابته الصح وإجابتك، وتحتها 💡 شرح الإجابة.","بتحفظ نتيجتك PDF أو تطبعها، و«إعادة الاختبار» تعيده."])},
 /* ---------- ٤) الامتحانات العملية ---------- */
 {ch:4,at:"LAB",sel:()=>$('.lbsec[data-s="1"]'),t:"امتحانات المعمل",s:"٦ سكاشن، كل سكشن بيديك ملح مجهول.",d:P("ده الامتحان العملي للكيمياء بالمعمل الافتراضي:")+L(["اختار السكشن، وبيدّيك ملح مجهول.","ضيف الكاشف على الأنبوبتين وشوف النتيجة. التجربة الأساسية بتنوّر لك، والباقي تأكيدية، و🔥 تسخين و🗑️ إفراغ.","بعدين تكتب اسم الملح وبيتصحح.","السكاشن: ١ الكربونات والبيكربونات، ٢ الكلوريد والبروميد، ٣ كاتيونات الرصاص والنحاس والحديد، ٤ المنجنيز والكالسيوم والباريوم + اللهب، ٥ (إضافي) كشف أملاح عامة، ٦ المعايرة بالسحاحة.","«نتيجتك» بتتحفظ، وفيه «نتائجي المحفوظة»."])},
 {ch:4,at:"LAB",sel:()=>$('.lbsec[data-s="6"]'),t:"السكشن السادس: المعايرة",s:"معايرة بالسحاحة، وبعدها تسجّل بياناتك.",d:P("بتتابع الخطوات والتنقيط بيقف لوحده أول ما اللون يتغيّر.")+L(["بعدها تكتب حجم HCl عند نقطة النهاية وعيارية HCl.","بيطلع تركيز HCl (جم/لتر = N × 36.5) والنسبة المئوية (وزن/حجم %)."])},
 {ch:4,at:"QC",sel:lst("امتحان عملي – السكشن 1"),t:"كيمياء: امتحانات عملية",s:"اختبارات على ملخصات السكاشن العملية، كل سؤال ٢ دقيقة.",d:P("في اختبارات الكيمياء: امتحان عملي لكل سكشن (١ الكلوريد والبروميد، ٢ الرصاص والنحاس والحديد، ٣ الكربونات والبيكربونات، ٤ المنجنيز والكالسيوم والباريوم واللهب) واختبار عملي شامل ٢٠ سؤال عشوائي.")},
 {ch:4,at:"QB",sel:lst("اختبار عملي: التعرف على العينات"),t:"نبات: التعرف على العينات",s:"اختبار على نمط الامتحان العملي للنبات.",d:P("اختبار ٢٦ واختبار ٢٧ في قايمة اختبارات النبات: «اختبار عملي: التعرف على العينات»، على نمط الامتحان العملي.")},
 {ch:4,at:"QA",sel:lst("السكشن الأول – الميكروسكوب"),t:"حيوان: اختبارات السكاشن",s:"اختبارات موقوتة على مذكرة العملي، سكشن سكشن.",d:P("في حيوان زراعي اختبارات موقوتة لكل سكشن من الأول للثامن: الميكروسكوب والخلية والأنسجة، التصنيف والأوليات، الإسفنجيات والجوفمعويات، الديدان المفلطحة، الديدان الأسطوانية والحلقية، مفصليات الأرجل، الأسماك والبرمائيات، الطيور والثدييات. وفيه اختبار شامل على المذكرة كلها (٤٠ سؤال عشوائي).")},
 {ch:4,at:"QR",sel:lst("السكشن الأول – مقدمة"),t:"محاصيل: عملي خدمة الأرض",s:"اختبارات السكاشن بتغطي خدمة الأرض قبل الزراعة.",d:P("لكل سكشن (من الأول للرابع) اختبارات موقوتة واختبار شامل ٢٥ سؤال عشوائي: مقدمة وتقسيم عمليات الخدمة والحرث، المحاريث والتزحيف، التسوية والتمشيط، التخطيط وتقسيم الأرض. وفيه كمان اختبارات «الدروس العملية».")+L(["الامتحان الشفوي بالصوت متاح للمحاصيل من الصفحة الرئيسية."])},
 /* ---------- ٥) الختام ---------- */
 {ch:5,at:"H",sel:()=>$("#tourOpen"),t:"خلصنا الجولة 🎉",s:"تقدر تعيدها في أي وقت من الزر ده.",d:P("لو في أي جزء مش واضح، دوس «التعرف على المنصة» وابدأ من جديد، أو افتح «دليل الاستخدام».")}
];
let run=null;
function css(){if(document.getElementById("tourcss"))return;const s=document.createElement("style");s.id="tourcss";s.textContent=`
#tourBk{position:fixed;inset:0;z-index:99998;background:transparent}
#tourSp{position:fixed;z-index:99999;border-radius:16px;box-shadow:0 0 0 9999px rgba(6,22,16,.74),0 0 0 3px #fbbf24,0 0 22px 6px rgba(251,191,36,.55);transition:all .38s cubic-bezier(.4,0,.2,1);pointer-events:none}
#tourTip{position:fixed;z-index:100001;left:12px;right:12px;max-width:440px;margin:0 auto;background:var(--card,#fff);color:var(--ink,#14231b);border:2px solid var(--pri,#1b7f5c);border-radius:18px;padding:14px;box-shadow:0 12px 34px rgba(0,0,0,.4);transition:top .38s cubic-bezier(.4,0,.2,1),opacity .2s;direction:rtl}
#tourTip .ar{position:absolute;width:16px;height:16px;background:var(--card,#fff);border:2px solid var(--pri,#1b7f5c);transform:rotate(45deg)}
#tourTip h3{margin:0 0 6px;font-size:17px;color:var(--pri2,#0f5a41)}
#tourTip .tx{font-size:14px;line-height:1.8}
#tourTip .dots{display:flex;gap:4px;justify-content:center;margin:10px 0 2px;flex-wrap:wrap}
#tourTip .dots i{height:6px;width:6px;border-radius:99px;background:var(--line,#d5e2d9);transition:all .3s}
#tourTip .dots i.on{width:18px;background:var(--pri,#1b7f5c)}
#tourTip .dots i.pa{background:var(--pri,#1b7f5c);opacity:.5}
#tourTip .bt{display:flex;gap:8px;margin-top:10px}
#tourTip .bt button{flex:1;border-radius:12px;padding:11px 6px;font-size:15px;font-weight:bold;border:2px solid var(--pri,#1b7f5c);font-family:inherit}
#tourTip .ok{background:var(--pri,#1b7f5c);color:#fff}
#tourTip .no{background:none;color:var(--pri2,#0f5a41)}
#tourTip .sk{display:block;margin:8px auto 0;background:none;border:0;color:var(--mut,#5b6b62);font-size:12.5px;text-decoration:underline;font-family:inherit}
#tourDet{position:fixed;inset:0;z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,22,16,.6);direction:rtl}
#tourDet>div{background:var(--card,#fff);color:var(--ink,#14231b);border-radius:20px;padding:18px;max-width:440px;width:100%;max-height:80vh;overflow:auto;border-top:5px solid var(--pri,#1b7f5c);box-shadow:0 12px 34px rgba(0,0,0,.4);font-size:14.5px;line-height:1.8}
#tourDet h3{margin:0 0 8px;color:var(--pri2,#0f5a41);font-size:18px}
#tourDet button{width:100%;margin-top:14px;background:var(--pri,#1b7f5c);color:#fff;border:0;border-radius:12px;padding:12px;font-size:16px;font-weight:bold;font-family:inherit}
#tourOpen{order:3}
`;document.head.appendChild(s)}
function vis(e){if(!e)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4}
function start(){if(run)return;css();
 const steps=STEPS.filter(s=>(!s.cond||s.cond())&&(s.at&&s.at!=="H"||s.at==="H"&&vis(s.sel())));
 if(!steps.length)return;
 run={i:0,steps,at:""};
 const bk=document.createElement("div");bk.id="tourBk";const sp=document.createElement("div");sp.id="tourSp";const tip=document.createElement("div");tip.id="tourTip";
 document.body.append(bk,sp,tip);run.bk=bk;run.sp=sp;run.tip=tip;
 run.ph=()=>place();window.addEventListener("resize",run.ph);window.addEventListener("scroll",run.ph,true);
 show(0)}
function stop(done){if(!run)return;window.removeEventListener("resize",run.ph);window.removeEventListener("scroll",run.ph,true);
 ["tourBk","tourSp","tourTip","tourDet"].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()});
 run=null;if(done){setDone()}
 try{closeMenu()}catch(e){}
 try{const home=!!document.getElementById("rmOpen");if(!home&&typeof subjects==="function")subjects()}catch(e){}
 try{const b=document.getElementById("tourOpen");if(b)b.outerHTML=btn()}catch(e){}
 try{if(done)window.scrollTo({top:0,behavior:"smooth"})}catch(e){}}
async function show(i){if(!run)return;const st=run.steps[i];run.i=i;
 if(st.at&&st.at!==run.at){run.at=st.at;try{TR[st.at]()}catch(e){}await new Promise(r=>setTimeout(r,st.at==="M"?650:st.at==="IM"?800:420))}
 if(st.go){st.go();await new Promise(r=>setTimeout(r,350))}
 /* لو الهدف اختفى نتخطاه */
 let el=st.sel();if(!vis(el)&&!st.go){await new Promise(r=>setTimeout(r,500));el=st.sel();if(!vis(el)){if(i<run.steps.length-1)return show(i+1);return stop(true)}}
 el=st.sel();if(!el)return;
 const tall=el.getBoundingClientRect().height>innerHeight*.5;
 if(!el.classList.contains("mxdr"))el.scrollIntoView({block:st.block||(tall?"start":"center"),behavior:"smooth"});
 const n=run.steps.length;
 run.tip.style.opacity="0";
 run.tip.innerHTML=`<div class="ar"></div><h3>${st.t} <span style="font-size:12px;color:var(--mut)">(${i+1}/${n})</span></h3><div style="font-size:11.5px;color:var(--mut);margin:-2px 0 4px">الفصل ${st.ch} من 5: ${CH[st.ch]}</div><div class="tx">${st.s}</div><div class="dots">${run.steps.map((x,k)=>x.ch===st.ch?`<i class="${k===i?"on":k<i?"pa":""}"></i>`:"").join("")}</div><div class="bt"><button class="ok" id="tOk">${i===n-1?"خلصنا 🎉":"فهمت"}</button><button class="no" id="tNo">مش فاهم</button></div><button class="sk" id="tSk">تخطي الجولة</button>`;
 document.getElementById("tOk").onclick=()=>{i===n-1?stop(true):show(i+1)};
 document.getElementById("tNo").onclick=()=>detail(st);
 document.getElementById("tSk").onclick=()=>stop(false);
 setTimeout(()=>{place();run&&(run.tip.style.opacity="1")},520)}
function place(){if(!run)return;const st=run.steps[run.i],el=st.sel();if(!el)return;const r=el.getBoundingClientRect(),pad=6;
 const sp=run.sp;const t=Math.max(4,r.top-pad),l=Math.max(4,r.left-pad),w=Math.min(innerWidth-8,r.width+pad*2),h=Math.min(innerHeight-8,r.height+pad*2);
 sp.style.top=t+"px";sp.style.left=l+"px";sp.style.width=w+"px";sp.style.height=h+"px";
 const tip=run.tip,th=tip.offsetHeight,ar=tip.querySelector(".ar"),below=innerHeight-(t+h),above=t;
 let top,pos;
 if(below>=th+26){top=t+h+16;pos="up"}else if(above>=th+26){top=t-th-16;pos="down"}else{top=innerHeight-th-12;pos="none"}
 tip.style.top=top+"px";
 if(pos==="none"||st.noArrow){ar.style.display="none"}else{ar.style.display="block";const tl=tip.getBoundingClientRect().left,cx=Math.max(24,Math.min(tip.offsetWidth-24,l+w/2-tl));ar.style.left=(cx-8)+"px";if(pos==="up"){ar.style.top="-10px";ar.style.bottom="auto";ar.style.borderRight="0";ar.style.borderBottom="0";ar.style.borderLeft="2px solid var(--pri)";ar.style.borderTop="2px solid var(--pri)"}else{ar.style.bottom="-10px";ar.style.top="auto";ar.style.borderLeft="0";ar.style.borderTop="0";ar.style.borderRight="2px solid var(--pri)";ar.style.borderBottom="2px solid var(--pri)"}}}
function detail(st){const d=document.createElement("div");d.id="tourDet";d.innerHTML=`<div><h3>${st.t}</h3>${st.d}<button id="tBack">فهمت، كمّل</button></div>`;document.body.appendChild(d);
 document.getElementById("tBack").onclick=()=>{d.remove();place()}}
function btn(){return `<button id="tourOpen" onclick="typeof startTour==='function'&&startTour()" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;border:2px solid var(--pri,#1b7f5c);border-radius:16px;background:var(--card,#fff);color:var(--pri2,#0f5a41);font-size:16px;font-weight:bold"><span style="font-size:20px">🎓</span>التعرف على المنصة${isDone()?' <small style="color:var(--mut);font-weight:normal">· ✓ تمت</small>':""}</button>`}
function syncCloud(){try{if(!isDone()&&typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID)db.doc("users/"+UID+"/roadmap/tour").get().then(r=>{if(r.exists){try{localStorage.setItem(KEY(),"1")}catch(e){}const b=document.getElementById("tourOpen");if(b)b.outerHTML=btn()}}).catch(()=>{})}catch(e){}}
window.startTour=start;window.tourBtn=()=>{css();setTimeout(syncCloud,0);return btn()};window.TOUR_LOADED=true;
})();
