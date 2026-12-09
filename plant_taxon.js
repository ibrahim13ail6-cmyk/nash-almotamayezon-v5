/* قسم «تصنيف النبات» — الشجرة + الكروت + الأسئلة + المراجعة المتباعدة + نطق الأسماء العلمية
   كل المحتوى من plant_taxon_data.js (مذكرة موفولوجى وتقسيم نبات عملى فقط). */
(function () {
  var T = window.PLANT, F = T.fields, L = T.labels, LE = T.labelsEn, NOT = T.notStated;
  var FAM = T.families, famById = {};
  FAM.forEach(function (f) { famById[f.id] = f; });

  /* كل نبات اقتصادي في المذكرة = ورقة في الشجرة، وبياخد مسار فصيلته + جنسه ونوعه */
  var P = [], pById = {};
  FAM.forEach(function (f) {
    f.plants.forEach(function (pl, i) {
      var p = {
        id: f.id + "-" + i, ar: pl.ar, sn: pl.sn, printed: pl.printed || pl.sn,
        page: pl.page || f.plantsPage, note: pl.note || null, famId: f.id,
        kingdom: f.kingdom, division: f.division, cls: f.cls, order: f.order, family: f.family,
        genus: pl.genus || null, species: pl.species || null
      };
      P.push(p); pById[p.id] = p;
    });
  });

  var DAY = 86400000, STEP = { 1: 1 * DAY, 2: 3 * DAY, 3: 7 * DAY };
  var KEY = "plant_taxon_progress_v1";
  var S = { lv: {}, srs: {}, last: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) { var pr = JSON.parse(raw); S.lv = pr.lv || {}; S.srs = pr.srs || {}; S.last = pr.last || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var app = document.getElementById("txapp");
  var view = "tree", currentCard = null, focusPlant = null;
  function fromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (h.indexOf("card=") === 0) {
      var parts = h.slice(5).split("&");
      currentCard = parts[0]; focusPlant = null;
      parts.forEach(function (x) { if (x.indexOf("p=") === 0) focusPlant = x.slice(2); });
      view = "cards"; return;
    }
    if (h === "cards" || h === "quiz" || h === "tree") { view = h; currentCard = null; focusPlant = null; }
  }

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (x && !s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function lvlChip(i) { return '<span class="lvl lvl-' + i + '">' + L[i] + '</span>'; }
  function pgSpan(s) { return /[–\-]/.test(String(s)) ? '<span dir="ltr">' + esc(s) + '</span>' : esc(s); }
  function pgTxt(s) { return String(s).replace(/\s*[–-]\s*/, ' و'); }
  function val(o, i) { var v = o[F[i]]; return v ? esc(v) : '<span class="ns">' + NOT + '</span>'; }

  /* ---------- النطق ---------- */
  var AUD = window.PLANT_AUDIO || { dir: "aud/", files: {}, say: {}, sayAr: {} };
  var PRON = AUD.sayAr || {};
  function pron(name) {
    if (!name) return "";
    var k = String(name).trim();
    return PRON[k] || PRON[k.replace(/\.$/, "")] || "";
  }
  function pronHTML(name) {
    var a = pron(name);
    return a ? '<span class="pron">' + esc(a) + '</span>' : "";
  }
  function pronBlock(name) {
    var a = pron(name);
    return a ? '<span class="pron pron-block">' + esc(a) + '</span>' : "";
  }
  function pronLine(name) {
    var a = pron(name);
    if (!a) return "";
    return '<p class="pronline"><span dir="ltr" class="lat">' + esc(name) + '</span><span>' + esc(a) + '</span></p>';
  }
  var lastVoices = [];
  function refreshVoices() {
    try { lastVoices = window.speechSynthesis ? (window.speechSynthesis.getVoices() || []) : []; } catch (e) { lastVoices = []; }
    return lastVoices;
  }
  if (window.speechSynthesis) { window.speechSynthesis.onvoiceschanged = refreshVoices; refreshVoices(); }
  function langOf(v) { return (v.lang || "").toLowerCase(); }
  function pickVoice() {
    var vs = refreshVoices();
    if (!vs.length) return { err: "novoices" };
    var en = vs.filter(function (v) { return /^en/.test(langOf(v)); });
    if (en.length) {
      var best = en.filter(function (v) { return /natural|google (us|uk) english|samantha|daniel|karen|zira|david|aria|jenny|guy|moira|tessa|serena/i.test(v.name || ""); })[0] || en[0];
      return { voice: best };
    }
    var lat = vs.filter(function (v) { return /^(it|es|pt|fr|ro|ca|gl|la|nl|de|da|sv|no)/.test(langOf(v)); });
    if (lat.length) return { voice: lat[0], latinish: true };
    return { err: "noenglish" };
  }
  function toast(msg) {
    var d = document.getElementById("txtoast");
    if (!d) { d = document.createElement("div"); d.id = "txtoast"; document.body.appendChild(d); }
    d.textContent = msg; d.className = "show";
    clearTimeout(d._t); d._t = setTimeout(function () { d.className = ""; }, 8000);
  }
  var player = null, curBtn = null;
  function audioSrc(txt) { return (AUD.files && AUD.files[txt]) ? AUD.dir + AUD.files[txt] : null; }
  function playerEl() {
    if (!player) {
      player = new Audio();
      player.preload = "auto";
      player.setAttribute("playsinline", "");
      player.addEventListener("ended", function () { if (curBtn) curBtn.classList.remove("spk-on"); });
    }
    return player;
  }
  function playFile(src, txt, btn) {
    var el = playerEl();
    try { el.pause(); el.currentTime = 0; } catch (e) {}
    el.onerror = function () { deviceSpeak(txt, btn); };
    el.src = src;
    if (btn) { if (curBtn && curBtn !== btn) curBtn.classList.remove("spk-on"); curBtn = btn; btn.classList.add("spk-on"); }
    var p = el.play();
    if (p && p.catch) p.catch(function () { deviceSpeak(txt, btn); });
  }
  function speak(txt, btn) {
    var src = audioSrc(txt);
    if (src) { playFile(src, txt, btn); return; }
    deviceSpeak(txt, btn);
  }
  function deviceSpeak(txt, btn) {
    if (!window.speechSynthesis) { toast("المتصفح ده مش بيدعم النطق بالصوت."); return; }
    var attempt = function () {
      var p = pickVoice();
      if (p.err) {
        if (p.err === "novoices") toast("مفيش أصوات نطق متاحة على الجهاز ده.");
        else toast("جهازك مفيهوش صوت إنجليزي أو لاتيني. النطق بالصوت العربي للأسماء العلمية بيطلع غلط، فنزّل صوت إنجليزي من إعدادات الجهاز الأول.");
        return;
      }
      try {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(txt);
        u.voice = p.voice;
        u.lang = p.voice.lang || "en-US";
        u.rate = 0.78; u.pitch = 1;
        if (btn) { btn.classList.add("spk-on"); u.onend = function () { btn.classList.remove("spk-on"); }; }
        u.onerror = function (ev) {
          if (btn) btn.classList.remove("spk-on");
          toast("النطق ما اشتغلش على الجهاز ده" + (ev && ev.error ? " (" + ev.error + ")" : "") + ".");
        };
        window.speechSynthesis.speak(u);
      } catch (e) { toast("حصلت مشكلة في تشغيل الصوت على الجهاز ده."); }
    };
    if (refreshVoices().length) attempt();
    else setTimeout(function () { if (refreshVoices().length) attempt(); else toast("مفيش أصوات نطق متاحة على الجهاز ده."); }, 500);
  }
  function spkBtn(txt, small, label) {
    if (!txt) return "";
    return '<button class="spk' + (small ? " spk-sm" : "") + '" data-say="' + esc(txt) + '" title="اسمع النطق" aria-label="اسمع نطق ' + esc(label || txt) + '">🔊</button>';
  }

  /* ---------- تفاصيل الاسم (معنى + أصل) ---------- */
  var G = window.PLANT_GLOSS || { terms: {}, species: {} };
  function gBlock(title, g, speakText, sayAr) {
    if (!g) return "";
    var h = '<div class="gblock">' + (title ? '<h4>' + esc(title) + '</h4>' : '');
    if (g.memo) h += '<div class="gmemo"><b>من المذكرة ص' + g.mp + ':</b> ' + esc(g.memo) + '</div>';
    h += '<p><b>معنى الاسم:</b> ' + esc(g.ar) + '</p>';
    if (g.origin) h += '<p><b>أصل الكلمة:</b> ' + esc(g.origin) + '</p>';
    if (g.parts) h += '<p><b>المقاطع:</b> <span dir="ltr" class="lat">' + esc(g.parts) + '</span></p>';
    if (g.syl) h += '<p><b>التقطيع:</b> <span dir="ltr" class="lat">' + esc(g.syl) + '</span>' + (sayAr ? ' — <b>النطق:</b> ' + esc(sayAr) : (g.say ? ' — <b>النطق:</b> ' + esc(g.say) : '')) + '</p>';
    if (g.note) h += '<p class="gnote">' + esc(g.note) + '</p>';
    if (!g.memo) h += '<p class="gwarn">' + esc(G.warn || "") + '</p>';
    if (speakText) h += '<button class="btn alt small" data-say="' + esc(speakText) + '">🔊 اسمع النطق</button>';
    return h + '</div>';
  }
  function wireSheet() {
    var sheet = document.getElementById("txsheet");
    if (!sheet || sheet._wired) return;
    sheet._wired = true;
    sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
    var sx = document.getElementById("sx");
    if (sx) sx.addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  }
  function openSheet(kind, id) {
    var box = document.getElementById("sbody"), sheet = document.getElementById("txsheet");
    if (!box || !sheet) return;
    wireSheet();
    var h = "";
    if (kind === "plant") {
      var p = pById[id];
      if (!p) return;
      h += '<h3>' + esc(p.ar) + '</h3>';
      h += pronLine(p.sn);
      h += gBlock("الجنس: " + p.genus, G.terms[p.genus], p.genus, pron(p.genus));
      if (p.species) h += gBlock("النوع: " + p.species, G.species[p.species], p.sn, pron(p.sn));
      else h += '<div class="gblock"><h4>النوع</h4><p class="gwarn">' + esc(NOT) + ' — المذكرة كتبت النبات باسم جنس وبـ sp. بس.</p></div>';
      h += '<p class="gsmall">الفصيلة: ' + esc(famById[p.famId].ar) + ' — ' + esc(famById[p.famId].lat) + '، ص' + p.page + '</p>';
      if (p.note) h += '<p class="gnote">' + esc(p.note) + '</p>';
    } else if (kind === "fam") {
      var f = famById[id];
      if (!f) return;
      h += '<h3>' + esc(f.ar) + '</h3>';
      h += pronLine(f.lat);
      h += gBlock("", G.terms[f.lat], f.lat, pron(f.lat));
      h += '<p class="gsmall">الفصيلة كاملة في المذكرة ص' + pgSpan(f.page) + '</p>';
    } else {
      var name = id;
      h += '<h3 dir="auto">' + esc(name) + '</h3>';
      h += pronLine(name);
      var g = G.terms[name];
      h += g ? gBlock("", g, name, pron(name)) : '<p class="gwarn">مفيش تفاصيل متاحة للاسم ده.</p>';
    }
    box.innerHTML = h;
    sheet.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeSheet() {
    var sheet = document.getElementById("txsheet");
    if (sheet) sheet.hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- الشجرة ---------- */
  var nodeSeq = 0;
  function buildTree() {
    var root = { name: "", level: -1, children: [], map: {}, items: [] };
    P.forEach(function (p) {
      var node = root;
      for (var i = 0; i < F.length - 1; i++) {
        var v = p[F[i]];
        if (!v) break;
        if (!node.map[v]) { var n = { name: v, level: i, children: [], map: {}, items: [] }; node.map[v] = n; node.children.push(n); }
        node = node.map[v];
      }
      node.items.push(p);
    });
    return root;
  }
  function countIn(n) {
    var c = { fam: n.level === 4 ? 1 : 0, plant: n.items.length };
    n.children.forEach(function (k) { var s = countIn(k); c.plant += s.plant; c.fam += s.fam; });
    return c;
  }
  function plural(n, one, few, many) { return n === 1 ? one : (n >= 2 && n <= 10 ? few : many); }
  function nodeNote(n) {
    var c = countIn(n);
    if (n.level < 4) return c.fam + " " + plural(c.fam, "فصيلة", "فصائل", "فصيلة");
    if (n.level === 4) return c.plant + " " + plural(c.plant, "نبات", "نباتات", "نبات");
    return c.plant + " " + plural(c.plant, "نوع", "أنواع", "نوع");
  }
  /* كل مستوى تصنيف ليه لون واحد ثابت (--rk في الستايل)، فالصف بياخد لون مستواه
     عن طريق data-lv، والنبات في آخر الشجرة بياخد لون «النوع». */
  var OPEN_TO = 2; /* المستويات اللي بتفتح لوحدها أول ما الصفحة تحمّل */
  function treeHTML(node) {
    var h = "";
    node.children.slice().forEach(function (k) {
      var id = "n" + (++nodeSeq);
      var open = k.level <= OPEN_TO;
      h += '<div class="tnode">' +
        '<div class="trow' + (open ? ' open' : '') + '" data-lv="' + k.level + '" data-toggle="' + id + '" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        lvlChip(k.level) + '<b dir="ltr">' + esc(k.name) + '</b><small>' + nodeNote(k) + '</small>' +
        spkBtn(k.name, true, L[k.level]) +
        '<button class="dtl" data-dtl="' + esc(k.name) + '">تفاصيل</button>' +
        '<i class="car">▾</i>' + pronBlock(k.name) +
        '</div><div class="tkids" data-lv="' + k.level + '" id="' + id + '"' + (open ? '' : ' hidden') + '>' + treeHTML(k) + '</div></div>';
    });
    node.items.forEach(function (p) {
      h += '<div class="aleaf" data-plant="' + p.id + '" data-fam="' + p.famId + '" role="button" tabindex="0">' +
        '<span class="aname">' + esc(p.ar) + '</span>' +
        '<span class="asn" dir="ltr">' + esc(p.printed) + '</span>' + pronHTML(p.sn) +
        (p.species ? '' : '<span class="ns">النوع: ' + NOT + '</span>') +
        '<span class="ameta"><span class="apg">ص' + p.page + '</span>' +
        '<button class="dtl" data-dtl-plant="' + p.id + '">تفاصيل</button></span></div>';
    });
    return h;
  }
  function ranksBox() {
    return '<details class="rbox"><summary>الفئات التصنيفية من المملكة للنوع (ص 98)</summary>' +
      '<div class="rlist">' + T.ranks.map(function (r, i) {
        return '<div class="rrow">' + lvlChip(i) + '<span class="len">' + esc(r.en) + '</span><b>' + esc(r.def) + '</b>' + pronHTML(r.en) + spkBtn(r.en, true, r.en) + '</div>';
      }).join("") + '</div>' +
      '<p class="rnote">' + esc(T.ranksNote) + '</p></details>';
  }
  function renderTree() {
    nodeSeq = 0;
    var root = buildTree();
    return '<div class="txhead"><h2>شجرة التصنيف</h2>' +
      '<p class="hint">لكل مستوى تصنيف لون واحد ثابت: المملكة بلون، والشعبة بلون، والطائفة بلون، وهكذا لحد النوع. اضغط على أي مستوى يفتح اللي تحته، واضغط على أي نبات يفتح كارت فصيلته. المستويات اللي المذكرة ما كتبتهاش مالهاش عقدة في الشجرة، وتلاقيها مكتوبة «' + NOT + '» في الكارت.</p></div>' +
      '<div class="lvlsay"><span class="lbl">ألوان المستويات — دوس على أي مستوى تسمع الاسم اللاتيني:</span>' + L.map(function (n, i) {
        return '<button class="lvlbtn lvl lvl-' + i + '" data-say="' + esc(LE[i]) + '" title="اسمع النطق">' + n + '<i>' + LE[i] + '</i>🔊</button>';
      }).join("") + '</div>' +
      ranksBox() +
      '<div class="tree">' + treeHTML(root) + '</div>';
  }

  /* ---------- كارت الفصيلة ---------- */
  function cardHTML(f, focusId) {
    var rows = F.map(function (field, i) {
      var v = f[field];
      return '<div class="prow' + (v ? "" : " miss") + '">' + lvlChip(i) +
        '<span class="len">' + LE[i] + '</span><b>' + val(f, i) + ' ' + pronHTML(v) + '</b>' +
        spkBtn(v || "", true, L[i] + " " + LE[i]) + '</div>';
    }).join("");
    var extra = (f.extra || []).map(function (e) {
      return '<span class="xtag">' + esc(e.ar) + ' <i dir="ltr">' + esc(e.en) + '</i> <b dir="ltr">' + esc(e.v) + '</b>' + pronHTML(e.v) + '</span>';
    }).join("");
    var tr = f.traits.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var frm = (f.formulas || []).map(function (x) {
      return '<div class="frow">' + (x.label ? '<span class="flbl">' + esc(x.label) + ':</span>' : '') +
        '<span class="fsym">' + esc(x.sym) + '</span><span class="fbody" dir="rtl">' + esc(x.body) + '</span></div>';
    }).join("");
    var pls = f.plants.map(function (pl, i) {
      var pid = f.id + "-" + i, p = pById[pid];
      return '<div class="plantrow' + (focusId === pid ? " on" : "") + '" data-plant="' + pid + '">' +
        '<span class="pn">' + esc(pl.ar) + '</span>' +
        '<span class="psn" dir="ltr">' + esc(pl.printed || pl.sn) + '</span>' + pronHTML(pl.sn) +
        (pl.species ? '' : '<span class="ns">النوع: ' + NOT + '</span>') +
        spkBtn(pl.sn, true, pl.ar) + '</div>';
    }).join("");
    var fp = focusId ? pById[focusId] : null;
    return '<div class="acard" id="card-' + f.id + '">' +
      '<div class="ahead"><div><h3>' + esc(f.ar) + '</h3>' +
      '<div class="snline"><b dir="ltr">' + esc(f.lat) + '</b>' + pronHTML(f.lat) + spkBtn(f.lat) + '</div></div>' +
      '<span class="apg big">ص' + pgSpan(f.page) + '</span></div>' +
      (fp ? '<p class="focusline">جيت من شجرة النبات: <b>' + esc(fp.ar) + '</b> — <span dir="ltr">' + esc(fp.printed) + '</span></p>' : '') +
      '<div class="path">' + rows + '</div>' +
      '<p class="pathnote">الجنس والنوع في المذكرة مكتوبين جوه قايمة النباتات الاقتصادية لكل فصيلة (تحت)، مش مستوى واحد للفصيلة كلها.</p>' +
      (extra ? '<div class="xtags">' + extra + '</div>' : "") +
      '<h4>الصفات العامة في المذكرة (ص' + pgSpan(f.page) + ')</h4><ul class="traits">' + tr + '</ul>' +
      (f.traitsNote ? '<p class="pathnote">' + esc(f.traitsNote) + '</p>' : "") +
      (frm ? '<div class="fbox"><h4>القانون الزهري (ص' + f.formulaPage + ')</h4>' + frm +
        '<p class="flegend">الرموز زي ما المذكرة كتبتها: ك = الكأس، ت = التويج، ط = الطلع، م = المتاع، غل = الغلاف الزهرى، ∞ = عدد كبير، x = زي ما المذكرة كتبتها، تح ك = تحت الكأس.</p></div>' : "") +
      '<h4>أهم النباتات الاقتصادية (ص' + f.plantsPage + ')</h4><div class="plist">' + pls + '</div>' +
      '<div class="arow"><button class="btn small" data-quiz="' + f.id + '">اختبر نفسك في ' + esc(f.ar) + '</button>' +
      '<button class="btn alt small" data-cards="1">رجوع للكروت</button></div>' +
      '</div>';
  }
  function renderCards() {
    return '<div class="txhead"><h2>كروت الفصائل</h2><p class="hint">' + FAM.length + ' ' + plural(FAM.length, "فصيلة", "فصائل", "فصيلة") + ' من الباب الحادى عشر: التصنيف كامل زي المذكرة + الصفات + القانون الزهري + أهم النباتات الاقتصادية، وكل واحدة برقم صفحتها.</p></div>' +
      FAM.map(function (f) { return cardHTML(f, focusPlant); }).join("");
  }

  /* ---------- الأسئلة ---------- */
  var LVL_NAME = { 1: "المستوى الأول", 2: "المستوى التاني", 3: "المستوى التالت", 4: "المستوى الرابع" };
  var FAMS = FAM.map(function (f) { return f.ar; });
  var ORDERS = uniq(FAM.map(function (f) { return f.order; }));
  var CLASSES = uniq(FAM.map(function (f) { return f.cls; }));
  function famOf(id) { return famById[id]; }
  function optsOf(right, pool, n) {
    var others = shuffle(pool.filter(function (x) { return x !== right; })).slice(0, n || 3);
    return shuffle([{ t: right, ok: 1 }].concat(others.map(function (t) { return { t: t }; })));
  }
  function qPlantFam(p) {
    var f = famOf(p.famId);
    return { famId: f.id, type: "plantfam", level: 1, q: 'نبات «' + p.ar + '» (' + p.printed + ') من أنهي فصيلة في المذكرة؟', opts: optsOf(f.ar, FAMS), why: "المذكرة ص" + pgTxt(f.plantsPage) };
  }
  function qOrder(f) {
    return { famId: f.id, type: "order", level: 2, q: 'رتبة ' + f.ar + ' (Order) إيه في المذكرة؟', opts: optsOf(f.order, ORDERS), why: "المذكرة ص" + pgTxt(f.page) };
  }
  function qMono(f) {
    var mono = f.cls === "Monocotyledoneae";
    var right = f.ar;
    var pool = FAM.filter(function (x) { return (x.cls === "Monocotyledoneae") === mono; }).map(function (x) { return x.ar; });
    var other = FAM.filter(function (x) { return (x.cls === "Monocotyledoneae") !== mono; }).map(function (x) { return x.ar; });
    var wrong = shuffle(other).slice(0, 3);
    return {
      famId: f.id, type: "mono", level: 2,
      q: 'أي الفصائل دي من ' + (mono ? 'ذوات الفلقة الواحدة (Monocotyledoneae)' : 'ذوات الفلقتين (Dicotyledoneae)') + '؟',
      opts: shuffle([{ t: right, ok: 1 }].concat(wrong.map(function (t) { return { t: t }; }))),
      why: "المذكرة ص" + pgTxt(f.page) + " — الطائفة: " + f.cls
    };
  }
  function qTrait(f) {
    var t = f.traits[Math.floor(Math.random() * f.traits.length)];
    return { famId: f.id, type: "trait", level: 3, q: 'المذكرة قالت: «' + t + '» — الوصف ده لأنهي فصيلة؟', opts: optsOf(f.ar, FAMS), why: "المذكرة ص" + pgTxt(f.page) };
  }
  function qPlants(f) {
    var right = f.plants[Math.floor(Math.random() * f.plants.length)].ar;
    var others = [];
    FAM.forEach(function (x) { if (x.id !== f.id) x.plants.forEach(function (p) { others.push(p.ar); }); });
    return { famId: f.id, type: "plants", level: 2, q: 'أي النباتات دي من ' + f.ar + '؟', opts: optsOf(right, others), why: "المذكرة ص" + pgTxt(f.plantsPage) };
  }
  function pathStr(f) {
    var out = [];
    for (var i = 0; i < 5; i++) { var v = f[F[i]]; if (v) out.push(v); }
    return out.join(" › ");
  }
  function qPath(f) {
    var right = pathStr(f), others = uniq(FAM.map(pathStr).filter(function (p) { return p && p !== right; }));
    return { famId: f.id, type: "path", level: 4, q: 'إيه تصنيف ' + f.ar + ' من المملكة لحد الفصيلة زي المذكرة؟', opts: optsOf(right, others), why: "المذكرة ص" + pgTxt(f.page) };
  }
  function qFormula(f) {
    var right = f.formulas[0].body;
    var others = uniq(FAM.filter(function (x) { return x.formulas.length === 1; }).map(function (x) { return x.formulas[0].body; }).filter(function (b) { return b !== right; }));
    if (others.length < 3) return null;
    return { famId: f.id, type: "formula", level: 4, q: 'إيه القانون الزهري بتاع ' + f.ar + '؟', opts: optsOf(right, others), why: "المذكرة ص" + pgTxt(f.formulaPage) };
  }
  function qChain() {
    var right = L.join(" › ");
    var all = L.slice();
    var wrongs = [];
    var w1 = all.slice(); var t = w1[2]; w1[2] = w1[3]; w1[3] = t; wrongs.push(w1.join(" › "));
    var w2 = all.slice().reverse(); wrongs.push(w2.join(" › "));
    var w3 = all.slice(); var u = w3[4]; w3[4] = w3[5]; w3[5] = u; wrongs.push(w3.join(" › "));
    var f = FAM[Math.floor(Math.random() * FAM.length)];
    return { famId: f.id, type: "chain", level: 1, page: "98", q: 'إيه ترتيب الفئات التصنيفية من الأعلى للأدنى زي المذكرة ص98؟', opts: shuffle([{ t: right, ok: 1 }].concat(wrongs.map(function (x) { return { t: x }; }))), why: "المذكرة ص98 — الفئات التصنيفية Taxa" };
  }
  function makeQ(f, level, type) {
    var list = [];
    if (type) {
      var map = { plantfam: null, order: qOrder, mono: qMono, trait: qTrait, plants: qPlants, path: qPath, formula: qFormula, chain: null };
      if (type === "plantfam") { var mine = P.filter(function (p) { return p.famId === f.id; }); return qPlantFam(mine[Math.floor(Math.random() * mine.length)]); }
      if (type === "chain") return qChain();
      if (map[type]) { var one = map[type](f); if (one) return one; }
    }
    if (level <= 1) { list.push(qChain()); var mine2 = P.filter(function (p) { return p.famId === f.id; }); list.push(qPlantFam(mine2[Math.floor(Math.random() * mine2.length)])); list.push(qOrder(f)); }
    else if (level === 2) { list.push(qOrder(f)); list.push(qMono(f)); list.push(qPlants(f)); }
    else if (level === 3) { list.push(qTrait(f)); list.push(qPlants(f)); }
    else { list.push(qPath(f)); var fm = qFormula(f); if (fm) list.push(fm); list.push(qTrait(f)); }
    list = list.filter(Boolean);
    return list[Math.floor(Math.random() * list.length)];
  }
  function levelOf(f) { return S.lv[f.id] || 1; }
  function dueList() {
    var now = Date.now(), out = [];
    Object.keys(S.srs).forEach(function (k) { if (S.srs[k].due <= now) out.push(k); });
    return out.sort(function (x, y) { return S.srs[x].due - S.srs[y].due; });
  }
  var cur = null, curKey = null, curReview = false, answered = false, picked = -1, wasOk = false;

  function nextQ(prefFam) {
    var due = dueList();
    if (due.length) {
      curKey = due[0];
      var it = S.srs[curKey];
      var f0 = famById[it.famId];
      if (f0) { var q0 = makeQ(f0, it.level || 1, it.type); if (q0) { cur = q0; curReview = true; return; } }
      delete S.srs[curKey];
    }
    curReview = false; curKey = null;
    var f = prefFam && famById[prefFam];
    if (!f) {
      var pool = FAM.slice().sort(function (x, y) { return (S.last[x.id] || 0) - (S.last[y.id] || 0); });
      var low = pool.filter(function (x) { return levelOf(x) <= levelOf(pool[0]); });
      f = low[Math.floor(Math.random() * low.length)];
    }
    cur = makeQ(f, levelOf(f));
    S.last[f.id] = Date.now();
  }
  function renderQuiz() {
    var due = dueList().length;
    var inSrs = Object.keys(S.srs).length;
    var head = '<div class="txhead"><h2>الأسئلة</h2>' +
      '<p class="hint">الأسئلة بتطلع على مستوى كل فصيلة لوحدها: نباتات الفصيلة، ورتبتها، وطائفتها، وصفاتها، وقانونها الزهري، ومسارها كامل. اللي بتغلط فيه بيرجع تاني بعد يوم، وبعد ٣ أيام، وبعد أسبوع.</p>' +
      '<div class="qbar"><span class="pill">مستحق للمراجعة: ' + due + '</span><span class="pill">في جدول المراجعة: ' + inSrs + '</span></div></div>';
    if (!cur) nextQ();
    var f = famById[cur.famId];
    var lv = levelOf(f);
    var body = '<div class="qcard">' +
      '<div class="qtop"><span class="pill">' + LVL_NAME[lv] + '</span>' + (curReview ? '<span class="pill rev">مراجعة متباعدة</span>' : "") + '<span class="pill">ص' + pgSpan(cur.page || f.page) + '</span></div>' +
      '<p class="qq">' + esc(cur.q) + '</p>' +
      '<div class="opts">' + cur.opts.map(function (o, i) {
        var cls = "obtn";
        if (answered) { if (o.ok) cls += " ok"; else if (i === picked) cls += " bad"; }
        return '<button class="' + cls + '" dir="auto" data-i="' + i + '"' + (answered ? " disabled" : "") + '>' + esc(o.t) + '</button>';
      }).join("") + '</div>' +
      (answered ? '<div class="fb ' + (wasOk ? "good" : "bad") + '">' + (wasOk ? "صح ✔" : "غلط ✘") + ' — ' + esc(cur.why) + '. ' + (wasOk ? (curReview ? "تتحرك للمراجعة اللي بعدها." : "طلعت مستوى.") : "السؤال ده هيرجع بعد يوم.") + '</div>' +
        '<button class="btn" data-next="1">السؤال اللي بعده</button>' : "") +
      '</div>' +
      '<div class="proglist"><h4>مستوى كل فصيلة</h4>' + FAM.map(function (x) {
        var dueTxt = "";
        var items = Object.keys(S.srs).filter(function (k) { return S.srs[k].famId === x.id; });
        if (items.length) {
          var soon = Math.min.apply(null, items.map(function (k) { return S.srs[k].due; }));
          var d = Math.ceil((soon - Date.now()) / DAY);
          dueTxt = d <= 0 ? "مراجعة مستحقة" : "مراجعة بعد " + d + " يوم";
        }
        return '<div class="prow2"><button class="linkish" data-card="' + x.id + '">' + esc(x.ar) + '</button>' +
          '<span class="pill sm">' + LVL_NAME[levelOf(x)] + '</span>' + (dueTxt ? '<span class="pill sm warn">' + dueTxt + '</span>' : "") + '</div>';
      }).join("") + '</div>' +
      '<button class="btn alt small" id="resetP">تصفير التقدم</button>';
    return head + body;
  }

  /* ---------- الرسم ---------- */
  function render() {
    var html = "";
    if (view === "tree") html = renderTree();
    else if (view === "cards") html = currentCard ? cardHTML(famById[currentCard], focusPlant) : renderCards();
    else html = renderQuiz();
    app.innerHTML = html;
    document.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("on", b.dataset.v === view); });
    if (focusPlant) {
      var el = document.querySelector('.plantrow.on');
      if (el && el.scrollIntoView) { try { el.scrollIntoView({ block: "center" }); } catch (e) { el.scrollIntoView(); } }
    } else window.scrollTo(0, 0);
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button,[data-toggle],[data-plant],[data-card]") : null;
    if (!t) return;
    if (t.dataset.say) { speak(t.dataset.say, t); return; }
    if (t.dataset.dtlPlant) { openSheet("plant", t.dataset.dtlPlant); return; }
    if (t.dataset.dtl) { var nm = t.dataset.dtl; var isFam = FAM.filter(function (f) { return f.lat === nm; })[0]; if (isFam) openSheet("fam", isFam.id); else openSheet("term", nm); return; }
    if (t.dataset.v) { view = t.dataset.v; currentCard = null; focusPlant = null; cur = null; answered = false; try { location.hash = view; } catch (e) {} render(); return; }
    if (t.dataset.toggle) {
      var box = document.getElementById(t.dataset.toggle);
      if (box) { box.hidden = !box.hidden; t.setAttribute("aria-expanded", box.hidden ? "false" : "true"); t.classList.toggle("open", !box.hidden); }
      return;
    }
    if (t.dataset.plant && t.dataset.fam) { currentCard = t.dataset.fam; focusPlant = t.dataset.plant; view = "cards"; try { location.hash = "card=" + currentCard + "&p=" + focusPlant; } catch (e) {} render(); return; }
    if (t.dataset.plant) { openSheet("plant", t.dataset.plant); return; }
    if (t.dataset.card) { currentCard = t.dataset.card; focusPlant = null; view = "cards"; try { location.hash = "card=" + currentCard; } catch (e) {} render(); return; }
    if (t.dataset.cards) { currentCard = null; focusPlant = null; render(); return; }
    if (t.dataset.quiz) { view = "quiz"; cur = null; answered = false; nextQ(t.dataset.quiz); render(); return; }
    if (t.dataset.i !== undefined && !answered) {
      picked = +t.dataset.i; wasOk = !!cur.opts[picked].ok;
      var f = famById[cur.famId], key = cur.famId + "|" + cur.type + "|" + cur.level;
      if (wasOk) {
        if (curReview && S.srs[key]) {
          var it = S.srs[key]; it.stage = (it.stage || 1) + 1;
          if (it.stage > 3) delete S.srs[key]; else it.due = Date.now() + STEP[it.stage];
        } else { S.lv[f.id] = Math.min(4, levelOf(f) + 1); }
      } else {
        S.lv[f.id] = Math.max(1, levelOf(f) - 1);
        S.srs[key] = { famId: f.id, level: cur.level, type: cur.type, stage: 1, due: Date.now() + STEP[1] };
      }
      save(); answered = true; render(); return;
    }
    if (t.dataset.next) { answered = false; picked = -1; cur = null; nextQ(); render(); return; }
    if (t.id === "resetP") { if (confirm("هتمسح تقدمك في الأسئلة والمراجعة؟")) { S = { lv: {}, srs: {}, last: {} }; save(); cur = null; answered = false; render(); } return; }
  });

  fromHash();
  window.addEventListener("hashchange", function () {
    var pv = view, pc = currentCard;
    fromHash();
    if (view !== pv || currentCard !== pc) { cur = null; answered = false; }
    render();
  });
  render();
})();
