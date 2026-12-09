/* بيانات قسم «تصنيف النبات» — كل فصيلة وكل اسم مأخوذ من مذكرة موفولوجى وتقسيم نبات عملى (زراعة عام) بالحرف.
   أي مستوى المذكرة ما كتبتوش = null ويظهر في الواجهة: «غير مذكور في المذكرة».
   المصدر: الباب الحادى عشر — دراسة بعض العائلات الزهرية (ص 126 – 139)، والفئات التصنيفية (ص 98). */
window.PLANT = {
  source: "مذكرة موفولوجى وتقسيم نبات عملى — زراعة عام",
  chapter: "الباب الحادى عشر — دراسة بعض العائلات الزهرية",
  notStated: "غير مذكور في المذكرة",

  labels: ["المملكة", "الشعبة", "الطائفة", "الرتبة", "الفصيلة", "الجنس", "النوع"],
  labelsEn: ["Kingdom", "Division", "Class", "Order", "Family", "Genus", "Species"],
  fields: ["kingdom", "division", "cls", "order", "family", "genus", "species"],

  /* الفئات التصنيفية زي ما المذكرة كتبتها في ص 98 */
  ranks: [
    { ar: "المملكة", en: "Kingdom", def: "تضم كل الشعب." },
    { ar: "الشعبة", en: "Phylum", def: "تضم كل الطوائف المتشابهة." },
    { ar: "الطائفة", en: "Class", def: "تشمل كل الرتب المتقاربة فى صفاتها." },
    { ar: "الرتبة", en: "Order", def: "تشمل كل الفصائل المتشابهة." },
    { ar: "الفصيلة", en: "Family", def: "تشمل كل الأجناس المتشابهة." },
    { ar: "الجنس", en: "Genus", def: "يضم كل الأنواع المتشابهة." },
    { ar: "النوع", en: "Species", def: "يضم مجموعة من الكائنات الحية المتشابهة فى معظم صفاتها ويحدث التلقيح والأخصاب فيما بينها، ولا ينجح التلقيح مع الأنواع الأخرى." }
  ],
  ranksNote: "والمذكرة زادت: التحت نوع Subspecies (مرتبط بمنطقة جغرافية معينة والاسم العلمى بيكون ثلاثى المقطع)، والصنف النباتى Variety ويكتب Var.، والصنف الزراعى Cultivar ويكتب Cv.، والسلالة Strain. (ص 98)",

  families: [
    {
      id: "leguminosae",
      ar: "العائلة البقولية",
      lat: "Leguminosae",
      page: "126–127",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Dicotyledoneae",
      order: "Rosales",
      family: "Leguminosae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" },
        { ar: "تحت طائفة", en: "Sub class", v: "Archichlamydeae" },
        { ar: "تحت فصيلة", en: "Sub family", v: "Papilionoideae" }
      ],
      traits: [
        "الأوراق مركبة ريشية أو راحية، مؤذنة.",
        "الزهرة خنثى وحيدة التناظر وخماسية الأوراق الزهرية.",
        "الكأس خمس سبلات ملتحمة، والتويج خمس بتلات منفصلة متراكبة تراكب تنازلى، والبتلة الخلفية أكبر البتلات وتعرف بالعلم، والبتلتان الجانبيتان تعرفان بالجناحين، أما البتلتان الأماميتان ملتحمتان خفيفاً ويكونان الزورق الذى يوجد بداخله الطلع والمتاع.",
        "الطلع عشر أسدية فى محيطين، وتتبادل الأسدية الخارجية مع البتلات، قد تلتحم تسع أسدية معاً أما السداة العاشرة الخلفية سائبة كما فى البسلة والفول.",
        "المتاع مكون من كربلة واحدة ذات بويضات عديدة، والوضع المشيمى حافى، والقلم طويل والميسم أملس وقد يكون ريشى كما فى البسلة.",
        "الثمرة قرن والبذور عديمة الاندوسبرم، التلقيح حشرى."
      ],
      formulaPage: 127,
      formulas: [
        { label: "", sym: "وحيدة التناظر", body: "ك(5) · ت(1+2+2) · ط(9+1) · م 1 — الوضع المشيمى حافى" }
      ],
      plantsPage: 127,
      plants: [
        { ar: "الفول", sn: "Vicia faba", genus: "Vicia", species: "faba" },
        { ar: "اللوبيا", sn: "Vigna sinensis", genus: "Vigna", species: "sinensis" },
        { ar: "العدس", sn: "Lens esculenta", genus: "Lens", species: "esculenta" },
        { ar: "الترمس", sn: "Lupinus termis", genus: "Lupinus", species: "termis" },
        { ar: "فول الصويا", sn: "Glycine max", genus: "Glycine", species: "max" },
        { ar: "البسلة", sn: "Pisum sativum", genus: "Pisum", species: "sativum" },
        { ar: "بسلة الزهور", sn: "Lathyrus odoratus", genus: "Lathyrus", species: "odoratus" }
      ]
    },
    {
      id: "malvaceae",
      ar: "العائلة الخبازية",
      lat: "Malvaceae",
      page: "128",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Dicotyledoneae",
      order: "Malvales",
      family: "Malvaceae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" },
        { ar: "تحت طائفة", en: "Sub class", v: "Archichlamydeae" }
      ],
      traits: [
        "نباتاتها أعشاب أو شجيرات.",
        "تحتوى سيقان النباتات على ألياف غالباً، وأوراقها بسيطة ومؤذنة وراحية التعريق.",
        "الأزهار كبيرة عادة ومميزة ومنتظمة.",
        "يتكون التويج من خمس بتلات، والكأس من خمس سبلات ملتحمة عند القاعدة، الأسدية عديدة وملتحمة من خيوطها على شكل أنبوبة تحيط بالقلم، يتكون المتك من فص واحد، والمبيض علوى مكون من كربلتين ملتحمتين أو أكثر.",
        "الثمرة إما علبة أو منشقة، بكل ثميرة بذرة واحدة."
      ],
      formulaPage: 128,
      formulas: [
        { label: "", sym: "منتظمة", body: "تح ك 6-8 · ك(5) · ت 5 · ط(∞) · م(5) — الوضع المشيمى مركزى" }
      ],
      plantsPage: 128,
      plants: [
        { ar: "الهبسكس", sn: "Hibiscus rosa-sinensis", printed: "Hebiscus rosa-sinensis", genus: "Hibiscus", species: "rosa-sinensis", note: "المذكرة كتبتها Hebiscus، والشائع Hibiscus." },
        { ar: "البامية", sn: "Hibiscus esculentus", printed: "H. esculentus", genus: "Hibiscus", species: "esculentus", note: "المذكرة كتبت الجنس مختصر H. بعد سطر الهبسكس." },
        { ar: "القطن", sn: "Gossypium sp.", genus: "Gossypium", species: null }
      ]
    },
    {
      id: "solanaceae",
      ar: "العائلة الباذنجانية",
      lat: "Solanaceae",
      page: "130",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Dicotyledoneae",
      order: "Tubiflorae",
      family: "Solanaceae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" },
        { ar: "تحت طائفة", en: "Sub class", v: "Sympetalae" }
      ],
      traits: [
        "الزهرة خنثى منتظمة سفلية.",
        "الكأس خمس سبلات ملتحمة.",
        "التويج خمس بتلات ملتحمة مصراعية أو متراكبة.",
        "الطلع خمس أسدية متبادلة مع البتلات وهى فوق بتلية.",
        "يتكون المتاع من كربلتين ملتحمتين والمبيض علوى والوضع المشيمى محورى.",
        "الثمرة علبة كما فى الدخان والدتورا أو لبية كما فى الطماطم."
      ],
      formulaPage: 130,
      formulas: [
        { label: "", sym: "منتظمة", body: "ك(5) · ت(5) · ط 5 · م(5)" }
      ],
      plantsPage: 130,
      plants: [
        { ar: "البطاطس", sn: "Solanum tuberosum", genus: "Solanum", species: "tuberosum" },
        { ar: "الطماطم", sn: "Lycopersicun esculentum", genus: "Lycopersicun", species: "esculentum", note: "المذكرة كتبتها Lycopersicun، والشائع Lycopersicon." },
        { ar: "الدخان", sn: "Nicotiana tobacum", genus: "Nicotiana", species: "tobacum", note: "المذكرة كتبتها tobacum، والشائع tabacum." },
        { ar: "البيتونيا", sn: "Pitonia hybrida", genus: "Pitonia", species: "hybrida", note: "المذكرة كتبتها Pitonia، والشائع Petunia." }
      ]
    },
    {
      id: "compositae",
      ar: "العائلة المركبة",
      lat: "Compositae",
      page: "132–133",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Dicotyledoneae",
      order: "Campanulatae",
      family: "Compositae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" },
        { ar: "تحت طائفة", en: "Sub class", v: "Sympetalae" }
      ],
      traits: [
        "الأزهار منتظمة أو وحيدة التناظر خماسية الأوراق الزهرية، وأهم ميزة لهذه الرتبة هو التحام متوك الأسدية مكونة أنبوبة متكية.",
        "النورة هامة مغلفة بعدة قنابات تعرف بالقالفة، وقد توجد بالنورات نوعين من الأزهار: شعاعية خارجية وأزهار داخلية قرصية، وتخرج كل زهرة من إبط قنابة شفافة وقد لا توجد قنابات فى بعض الأزهار.",
        "الزهرة إما مذكرة أو مؤنثة أو خنثى، ويوجد نوعين من الأزهار: الزهرة الشعاعية Ray floret مؤنثة أو عقيمة ولا يوجد لها مبيض وقد يكون ضامر، ولذلك تكون الوظيفة الرئيسية لها جذب الحشرات، وهذه الزهرة غير منتظمة والكأس يمثله نتوءان صغيران، والتويج يتركب من 5 بتلات ملتحمة على هيئة شريط ينتهى بثلاثة أسنان تمثل ثلاث بتلات أما البتلتان الباقيتان فقد اختفتا.",
        "الزهرة القرصية Disc floret منتظمة ويتركب التويج من 5 بتلات ملتحمة، ويتكون الطلع من 5 أسدية ملتحمة المتوك مكونة أنبوبة متكية حول الميسم، وخيوط الأسدية منفصلة والأسدية فوق بتلية.",
        "المتاع يتكون من كربلتين ملتحمتين ذو مسكن واحد وبويضة واحدة على مشيمة قاعدية، والقلم طويل ينتهى بميسم متفرع إلى فرعين.",
        "تعتبر هذه الفصيلة أرقى الفصائل وأكبرها عدداً وأكثرها انتشاراً للأسباب الآتية: وجود النورات الهامة، والوضع المشيمى القاعدى، والتحام المتك وتكوين أنبوبة متكية، والأزهار علوية، واختزال الكأس، ووجود الأزهار الشعاعية والقرصية."
      ],
      traitsNote: "المذكرة رقمت أول نقطتين بس، والباقى مكتوب من غير ترقيم — الترقيم هنا للقراية بس.",
      formulaPage: 133,
      formulas: [
        { label: "الزهرة الشعاعية", sym: "وحيدة التناظر", body: "ك 3 · ت(5) · ط x · م عقيمة" },
        { label: "الزهرة القرصية", sym: "منتظمة", body: "ك 3 · ت(5) · ط(5) · م(2) — الوضع المشيمى قاعدى" }
      ],
      plantsPage: 133,
      plants: [
        { ar: "الخرشوف", sn: "Cynara scolymus", genus: "Cynara", species: "scolymus" },
        { ar: "الخس", sn: "Lactuca sativa", genus: "Lactuca", species: "sativa" },
        { ar: "عباد الشمس", sn: "Helianthus annus", genus: "Helianthus", species: "annus", note: "المذكرة كتبتها annus، والشائع annuus." },
        { ar: "القرطم", sn: "Carthamus tinctorius", genus: "Carthamus", species: "tinctorius" }
      ]
    },
    {
      id: "liliaceae",
      ar: "الفصيلة الزنبقية",
      lat: "Liliaceae",
      page: "135–136",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Monocotyledoneae",
      order: "Liliflorae",
      family: "Liliaceae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" }
      ],
      traits: [
        "معظمها أعشاب معمرة تتكاثر بالريزومات والأبصال والدرنات والكورمات، والقليل منها شجيرى أو شجرى كما فى الدراسينا.",
        "الأوراق بسيطة لها أغماد وذات تعريق متوازى، قد تكون لحمية سميكة كما فى الصبار أو أنبوبية كما فى البصل.",
        "النورة عنقودية محدودة وأحياناً تشبه الخيمية، تغلف بقنابتين كبيرتين كما فى البصل، ونورة البصل فى الحقيقة نورة محدودة بها العديد من النورات وحيدة الشعب متجمعة مع بعضها فى شكل خيمة.",
        "الزهرة منتظمة سفلية خنثى.",
        "الغلاف الزهرى يوجد فى محيطين يتكون كل محيط من ثلاث ورقات غالباً بتلية.",
        "الطلع يتكون من ست أسدية توجد فى محيطين وغالباً حبوب اللقاح مختلفة التركيب.",
        "المتاع ثلاث كرابل ملتحمة والبويضات عديدة فى وضع مشيمة محورى.",
        "الثمرة علبة أو حسلة."
      ],
      formulaPage: 136,
      formulas: [
        { label: "", sym: "منتظمة", body: "غل 3+3 · ط 3+3 · م(3) — الوضع المشيمى محورى" }
      ],
      plantsPage: 136,
      plants: [
        { ar: "البصل", sn: "Allium cepa", genus: "Allium", species: "cepa" },
        { ar: "الثوم", sn: "Allium sativum", printed: "A.sativum", genus: "Allium", species: "sativum", note: "المذكرة كتبت الجنس مختصر A. بعد سطر البصل." },
        { ar: "الكرات البلدى", sn: "Allium kurrat", printed: "A. kurrat", genus: "Allium", species: "kurrat", note: "المذكرة كتبت الجنس مختصر A. بعد سطر البصل." },
        { ar: "الكرات أبو شوشة", sn: "Allium porrum", printed: "A. porrum", genus: "Allium", species: "porrum", note: "المذكرة كتبت الجنس مختصر A. بعد سطر البصل." }
      ]
    },
    {
      id: "palmae",
      ar: "العائلة النخيلية",
      lat: "Palmae",
      page: "137",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Monocotyledoneae",
      order: "Principes",
      family: "Palmae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" }
      ],
      traits: [
        "معظم نباتات هذه العائلة أشجار.",
        "الأوراق مركبة كبيرة ريشية وقد تكون راحية، وللأوراق أغماد تحيط بالساق، والنباتات غالباً ثنائية المسكن.",
        "النورة عبارة عن أغريض مركب متفرع لعدة أفرع تحمل عليها الأزهار، ويغلف النورة غلاف يشبه القارب.",
        "الزهرة جالسة وحيدة الجنس منتظمة.",
        "الغلاف الزهرى يتكون من محيطين ويتكون كل محيط من ثلاث أوراق خضراء اللون أو صفراء جلدية سميكة، وقد يتميز الغلاف إلى كأس وتويج.",
        "الطلع 6 أسدية فى محيطين.",
        "يتكون المتاع من 3 كرابل سائبة، يوجد 3 مساكن لكل بويضة والوضع المشيمى قاعدى، وفى الغالب تنمو كربلة واحدة فقط والقلم قصير يحمل ميسم واحد.",
        "الثمرة لبية حسلية وبكل ثمرة بذرة واحدة أندوسبرمية.",
        "التلقيح يدوى أو بالرياح."
      ],
      formulaPage: 137,
      formulas: [
        { label: "زهرة مذكرة", sym: "منتظمة", body: "غل 3+3 · ط 3+3 · م x" },
        { label: "زهرة مؤنثة", sym: "منتظمة", body: "غل 3+3 · ط — · م 3" }
      ],
      plantsPage: 137,
      plants: [
        { ar: "نخيل البلح", sn: "Phoenix dactylifera", genus: "Phoenix", species: "dactylifera" },
        { ar: "جوز الهند", sn: "Cocos nucifera", genus: "Cocos", species: "nucifera" }
      ]
    },
    {
      id: "gramineae",
      ar: "الفصيلة النجيلية",
      lat: "Gramineae",
      page: "139",
      kingdom: "Plantae",
      division: "Embryophyta",
      cls: "Monocotyledoneae",
      order: "Glumiflorae",
      family: "Gramineae",
      genus: null,
      species: null,
      extra: [
        { ar: "تحت شعبة", en: "Subdiv.", v: "Phanerogams" }
      ],
      traits: [
        "معظمها أعشاب والسيقان غالباً جوفاء ولكثير منها سوق أرضية.",
        "النورة سنبلية تتركب من عدة سنيبلات، تتغلف السنيبلة من الخارج بزوج من القنبعتين الخارجتين تسمى Glumes لا يوجد فى إبطها أزهار، أما الأزهار تخرج من إبط قنابة صغيرة تسمى بالعصيفة السفلى Lemma ولكل عصيفة أخرى عليها تسمى Palea تكون متبادلة مع العصيفة السفلى وأعلى منها.",
        "الزهرة غالباً خنثى حيث يوجد داخل العصيفة العليا حرشفتين صغيرتين يطلق عليهما الفليستين يمكن اعتبارهما غلافاً زهرياً ضامراً، تنتفخ الفليسات وتتمدد وتسبب تفتح الزهرة.",
        "الطلع 3 أسدية ذات خيوط طولية ومتوك كبيرة متحركة.",
        "المتاع كربلتان أو كربلة واحدة بها بويضة واحدة ذات وضع مشيمى قمى، ويوجد قلمين ذو مياسم ريشية.",
        "التلقيح خلطى هوائى، والثمرة برة والبذرة اندوسبرمية."
      ],
      formulaPage: 139,
      formulas: [
        { label: "", sym: "وحيدة التناظر", body: "غل ضامر · ط 3 · م 1 — قمى" }
      ],
      plantsPage: 139,
      plants: [
        { ar: "القمح", sn: "Triticum vulgare", genus: "Triticum", species: "vulgare" },
        { ar: "الذرة الشامية", sn: "Zea mays", genus: "Zea", species: "mays" },
        { ar: "الأرز", sn: "Oryza sativa", genus: "Oryza", species: "sativa" },
        { ar: "قصب السكر", sn: "Saccharum officinarum", genus: "Saccharum", species: "officinarum" }
      ]
    }
  ]
};
