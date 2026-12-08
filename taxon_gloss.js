/* معاني وأصول أسماء التصنيف — لزرار «تفاصيل» في الشجرة.
   قاعدة: معنى الاسم وترجمته وأصله مسموحين، وأي حاجة المذكرة شرحتها بتتكتب الأول مع رقم صفحتها.
   ممنوع منعًا باتًا: أي صفة أو مستوى تصنيف من بره المذكرة. */
window.TAXON_GLOSS = {
  warn: "أصل الاسم ومعناه معلومة لغوية، مش من المذكرة، ومش صفة ولا مستوى تصنيف.",
  terms: {
    "Kingdom": { ar: "مملكة — أعلى مرتبة في التصنيف", origin: "إنجليزي قديم", parts: "cyning (ملك) + dōm (حُكم/سلطان)", syl: "King·dom", say: "كينجدم" },
    "Subkingdom": { ar: "تحت مملكة — مرتبة تحت المملكة", origin: "لاتيني + إنجليزي", parts: "sub (تحت) + kingdom (مملكة)", syl: "Sub·king·dom", say: "سَب كينجدم" },
    "Phylum": { ar: "شعبة — فرع كبير في شجرة التصنيف", origin: "يوناني", parts: "phylon = قبيلة / سلالة", syl: "Phy·lum", say: "فايلَم" },
    "Class": { ar: "طائفة — جماعة أو صف", origin: "لاتيني", parts: "classis = صف / جماعة", syl: "Class", say: "كلاس" },
    "Order": { ar: "رتبة — ترتيب أو صف", origin: "لاتيني", parts: "ordo = ترتيب / صف", syl: "Or·der", say: "أوردر" },
    "Family": { ar: "فصيلة — أسرة", origin: "لاتيني", parts: "familia = أسرة / بيت", syl: "Fa·mi·ly", say: "فاميلي" },
    "Genus": { ar: "جنس — أصل أو سلالة", origin: "لاتيني", parts: "genus = أصل / سلالة / نسل", syl: "Ge·nus", say: "جينَس" },
    "Species": { ar: "نوع — شكل أو مظهر", origin: "لاتيني", parts: "species = شكل / مظهر / نوع", syl: "Spe·cies", say: "سبيشيز" },

    "Animalia": { ar: "الحيوانات — كائنات حية متحركة", memo: "المملكة الحيوانية Kingdom: Animalia", mp: 21, origin: "لاتيني", parts: "animalis = كائن حي / متنفس", syl: "A·ni·ma·li·a", say: "أنيماليا" },
    "Metazoa": { ar: "حيوانات متعددة الخلايا", origin: "يوناني", parts: "meta (بعد) + zoa (حيوانات)", syl: "Me·ta·zo·a", say: "ميتازوا" },
    "Parazoa": { ar: "أشباه الحيوانات / أشباه البدائيات", memo: "البرازوا (أشباه البدائيات Parazoa)", mp: 21, origin: "يوناني", parts: "para (بجانب / شبيه) + zoa (حيوانات)", syl: "Pa·ra·zo·a", say: "بارازوا" },
    "Protista": { ar: "الأوليات — أول ما ظهر من الكائنات وحيدة الخلية", memo: "مملكة الأوليات Kingdom: Protista", mp: 18, origin: "يوناني", parts: "protistos = الأول / الأسبق", syl: "Pro·tis·ta", say: "بروتيستا" },
    "Protozoa": { ar: "الحيوانات الأولية", origin: "يوناني", parts: "protos (أول) + zoa (حيوانات)", syl: "Pro·to·zo·a", say: "بروتوزوا" },
    "Sarcodina": { ar: "اللحميات — جسمها بروتوبلازم من غير جدار صلب", origin: "يوناني", parts: "sarx / sarkos = لحم", syl: "Sar·co·di·na", say: "ساركودينا" },
    "Rhizopoda": { ar: "الجذريات الأقدام — أقدامها الكاذبة زي الجذور", origin: "يوناني", parts: "rhiza (جذر) + poda (أقدام)", syl: "Rhi·zo·po·da", say: "ريزوبودا" },
    "Mastigophora": { ar: "حاملات الأسواط", origin: "يوناني", parts: "mastix (سوط) + phora (حاملة)", syl: "Mas·ti·go·pho·ra", say: "ماستيجوفورا" },
    "Phytomastigophora": { ar: "حاملات الأسواط النباتية — فيها بلاستيدات خضراء", origin: "يوناني", parts: "phyton (نبات) + mastix (سوط) + phora (حاملة)", syl: "Phy·to·mas·ti·go·pho·ra", say: "فيتوماستيجوفورا" },
    "Ciliophora": { ar: "حاملات الأهداب", origin: "لاتيني + يوناني", parts: "cilium (هدب) + phora (حاملة)", syl: "Ci·li·o·pho·ra", say: "سيليوفورا" },
    "Porifera": { ar: "المساميات — حاملة المسام", memo: "ومن ثم فقد سميت بالمساميات Porifera", mp: 21, origin: "لاتيني", parts: "porus (مسام / ثقب) + ferre (تحمل)", syl: "Po·ri·fe·ra", say: "بوريفيرا" },
    "Coelenterata": { ar: "الجوفمعويات — جوف الجسم هو نفسه المعي", memo: "شعبة الجوفمعويات Phylum: Coelenterata", mp: 22, origin: "يوناني", parts: "koilos (جوف) + enteron (معي)", syl: "Coe·len·te·ra·ta", say: "سيلنتيراتا" },
    "Hydrozoa": { ar: "حيوانات الماء — الهيدرا وأشباهها", origin: "يوناني", parts: "hydor (ماء) + zoa (حيوانات)", syl: "Hy·dro·zo·a", say: "هايدروزوا" },
    "Platyhelminthes": { ar: "الديدان المفلطحة", memo: "شعبة الديدان المفلطحة Phylum: Platyhelminthes", mp: 23, origin: "يوناني", parts: "platys (مفلطح) + helminth (دودة)", syl: "Pla·ty·hel·min·thes", say: "بلاتيهلمنتس" },
    "Trematoda": { ar: "التريماتودا — ذات الثقوب", memo: "طائفة التريماتودا Class Trematoda", mp: 23, origin: "يوناني", parts: "trema = ثقب (الفم والثقب البطني)", syl: "Tre·ma·to·da", say: "تريماتودا" },
    "Digenea": { ar: "ذات الأصلين / الجيلين — دورة حياتها بعائلين", origin: "يوناني", parts: "di (اثنان) + genea (أصل / توالد)", syl: "Di·ge·ne·a", say: "دايجينيا" },
    "Nematoda": { ar: "الديدان الخيطية / الأسطوانية", memo: "شعبة الديدان الاسطوانية Phylum: Nematoda", mp: 27, origin: "يوناني", parts: "nema = خيط", syl: "Ne·ma·to·da", say: "نيماتودا" },
    "Ascaridata": { ar: "الأسكاريدات — ديدان الأمعاء", origin: "يوناني", parts: "askaris = دودة أمعاء", syl: "As·ca·ri·da·ta", say: "أسكاريداتا" },
    "Arthropoda": { ar: "مفصلية الأقدام", origin: "يوناني", parts: "arthron (مفصل) + poda (أقدام)", syl: "Ar·thro·po·da", say: "أرثروبودا" },
    "Myriapoda": { ar: "كثيرة الأقدام", origin: "يوناني", parts: "myrias (كثير / عشرة آلاف) + poda (أقدام)", syl: "My·ri·a·po·da", say: "ميريابودا" },
    "Crustaceae": { ar: "القشريات — ذات القشرة", memo: "طائفة القشريات Class: Crustaceae", mp: 32, origin: "لاتيني", parts: "crusta = قشرة", syl: "Crus·ta·ce·ae", say: "كروستاسيا" },
    "Arachnida": { ar: "العنكبوتيات", memo: "طائفة العنكبوتيات Class: Arachnida", mp: 33, origin: "يوناني", parts: "arachne = عنكبوت (من أسطورة أراخني)", syl: "A·rach·ni·da", say: "أراكنيدا" },
    "Scorpionida": { ar: "رتبة العقارب", memo: "رتبة العقارب Order: Scorpionida", mp: 33, origin: "لاتيني", parts: "scorpio = عقرب", syl: "Scor·pi·o·ni·da", say: "سكوربيونيدا" },
    "Araneida": { ar: "رتبة العناكب", memo: "رتبة العناكب Order: Araneida", mp: 34, origin: "لاتيني", parts: "aranea = عنكبوت", syl: "A·ra·ne·i·da", say: "أرانييدا" },
    "Insecta": { ar: "الحشرات — الجسم مقطّع حلقات", memo: "طائفة الحشرات Class: Insecta", mp: 35, origin: "لاتيني", parts: "insecare = يقطع (الجسم مقطّع)", syl: "In·sec·ta", say: "إنسكتا" }
  },
  animals: {
    amoeba: { name: "Amoeba sp", ar: "المتغيرة — لأن شكلها بيتغير", origin: "يوناني", parts: "amoibe = تغيّر / تبدّل", syl: "A·moe·ba", say: "أميبا" },
    euglena: { name: "Euglena sp", ar: "حسنة العين — نسبة للبقعة العينية", origin: "يوناني", parts: "eu (حسن / جيد) + glene (مقلة العين)", syl: "Eu·gle·na", say: "يوجلينا" },
    paramecium: { name: "Paramecium sp", ar: "البيضاوية / المستطيلة", origin: "يوناني", parts: "paramekes = بيضاوي مستطيل", syl: "Pa·ra·me·ci·um", say: "باراميسيوم" },
    sponge: { name: "الإسفنج", ar: "إسفنج", origin: "يوناني", parts: "spongia = إسفنج", syl: "Spon·ge", say: "سبونج", note: "المذكرة ما كتبتش اسم علمي للحيوان، والكلمة نفسها من اليونانية." },
    hydra: { name: "Hydra sp.", ar: "المائية — نسبة للماء العذب", origin: "يوناني", parts: "hydor = ماء (ومنها أسطورة الهيدرا)", syl: "Hy·dra", say: "هايدرا" },
    fasciola: { name: "Fasciola gigantica", ar: "الشريطة الصغيرة — وgigantica معناها عملاقة", origin: "لاتيني", parts: "fascia (شريط) + gigantica (عملاقة)", syl: "Fas·ci·o·la gi·gan·ti·ca", say: "فاسيولا جيجانتيكا" },
    schistosoma: { name: "Schistosoma sp.", ar: "مشقوقة الجسم", origin: "يوناني", parts: "schistos (مشقوق) + soma (جسم)", syl: "Schis·to·so·ma", say: "شيستوسوما" },
    ascaris: { name: "Ascaris vitulorum", ar: "دودة الأمعاء — وvitulorum معناها «العجول»", origin: "يوناني + لاتيني", parts: "askaris (دودة أمعاء) + vitulorum (العجول)", syl: "As·ca·ris vi·tu·lo·rum", say: "أسكاريس فيتولورم" },
    scolopendra: { name: "Scolopendra sp", ar: "أم أربعة وأربعين — كثيرة الأرجل", origin: "يوناني", parts: "skolopendra = اسم قديم للحيوان", syl: "Sco·lo·pen·dra", say: "سكولوبندرا" },
    penaeus: { name: "Penaeus japonicus", ar: "japonicus معناها ياباني — أما Penaeus فاسم جنس لاتيني معناه الحرفي غير مؤكد", origin: "لاتيني", parts: "japonicus = ياباني (نسبة لليابان)", syl: "Pe·nae·us ja·po·ni·cus", say: "بينيوس جابونيكس" },
    buthus: { name: "Buthus sp", ar: "اسم قديم للعقرب — معناه الحرفي غير مؤكد", origin: "لاتيني / يوناني", parts: "buthus = اسم قديم بيتقال على العقرب", syl: "Bu·thus", say: "بوثوس" },
    lycosa: { name: "Lycosa sp", ar: "الذئبية — من الذئب", origin: "يوناني", parts: "lykos = ذئب", syl: "Ly·co·sa", say: "لايكوزا" },
    periplaneta: { name: "Periplaneta americana", ar: "الجائلة حول — من سرعة حركتها، وamericana معناها أمريكية", origin: "يوناني + لاتيني", parts: "peri (حول) + planeta (جائل / تائه) + americana (أمريكية)", syl: "Pe·ri·pla·ne·ta a·me·ri·ca·na", say: "بيريبلانيتا أمريكانا" }
  }
};
