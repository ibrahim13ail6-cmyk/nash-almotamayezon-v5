/* قسم «تصنيف الحيوان» — الشجرة + الكروت + الأسئلة + المراجعة المتباعدة + نطق الأسماء العلمية
   كل المحتوى من taxon_data.js (مذكرة عملي حيوان زراعي فقط). */
(function () {
  var T = window.TAXON, F = T.fields, L = T.labels, LE = T.labelsEn, NOT = T.notStated;
  var A = T.animals, byId = {};
  A.forEach(function (a) { byId[a.id] = a; });

  var DAY = 86400000, STEP = { 1: 1 * DAY, 2: 3 * DAY, 3: 7 * DAY };
  var KEY = "taxon_progress_v1";
  var S = { lv: {}, srs: {}, last: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) { var p = JSON.parse(raw); S.lv = p.lv || {}; S.srs = p.srs || {}; S.last = p.last || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var app = document.getElementById("txapp");
  var view = "tree", currentCard = null;
  function fromHash() {
    var h = (location.hash || "").replace(/^#/, "");
    if (h.indexOf("card=") === 0) { currentCard = h.slice(5); view = "cards"; return; }
    if (h === "cards" || h === "quiz" || h === "tree") { view = h; currentCard = null; }
  }

  /* ---------- أدوات ---------- */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (x && !s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function lvlChip(i) { return '<span class="lvl lvl-' + i + '">' + L[i] + '</span>'; }
  function val(a, i) { var v = a[F[i]]; return v ? esc(v) : '<span class="ns">' + NOT + '</span>'; }

  /* ---------- النطق ---------- */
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
  /* ---------- النطق: ملف صوت جاهز الأول، وصوت الجهاز احتياطي ---------- */
  var AUD = window.TAXON_AUDIO || { dir: "aud/", files: {}, say: {} };
  /* النطق بالحروف العربية — نفس القراءة اللي في الملفات الصوتية، مصدر واحد لكل الصفحة */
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
  function pronLine(name, onlyAr) {
    var a = pron(name);
    if (!a) return "";
    return '<p class="pronline">' + (onlyAr ? "" : '<span dir="ltr" class="lat">' + esc(name) + '</span>') +
      '<span>' + esc(a) + '</span></p>';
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
  document.addEventListener("pointerdown", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-say]") : null;
    if (!b) return;
    var s = audioSrc(b.getAttribute("data-say"));
    if (s) { var el = playerEl(); if (el.getAttribute("src") !== s) { el.src = s; } }
  }, true);
  function warmAudio() {
    ["Kingdom", "Subkingdom", "Phylum", "Class", "Order", "Family", "Genus", "Species"].forEach(function (n) {
      var s = audioSrc(n);
      if (!s) return;
      try { var a = new Audio(); a.preload = "auto"; a.src = s; } catch (e) {}
    });
  }
  if (window.requestIdleCallback) requestIdleCallback(warmAudio); else setTimeout(warmAudio, 1500);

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
  var G = window.TAXON_GLOSS || { terms: {}, animals: {} };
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
  function openSheet(term, lvlLatin, animalId) {
    var box = document.getElementById("sbody");
    var sheet = document.getElementById("txsheet");
    if (!box || !sheet) return;
    var h = "";
    if (animalId) {
      var a = byId[animalId], g = G.animals[animalId];
      h += '<h3>' + esc(a ? a.ar : animalId) + '</h3>';
      h += pronLine(a && a.sn ? a.sn : "");
      if (g) h += gBlock(g.name || "", g, a && a.sn ? a.sn : "", pron(a && a.sn ? a.sn : ""));
      else h += '<p class="gwarn">مفيش تفاصيل متاحة للاسم ده.</p>';
      if (a && a.sn) h += '<p class="gsmall">الاسم العلمي زي المذكرة: <span dir="ltr" class="lat">' + esc(a.sn) + '</span> — ص' + a.page + '</p>';
    } else {
      h += '<h3 dir="auto">' + esc(term) + '</h3>';
      h += pronLine(term, true);
      var g2 = G.terms[term];
      h += g2 ? gBlock("", g2, term, pron(term)) : '<p class="gwarn">مفيش تفاصيل متاحة للاسم ده.</p>';
      if (lvlLatin && lvlLatin !== term) {
        var gl = G.terms[lvlLatin];
        var li = LE.indexOf(lvlLatin);
        if (gl) h += gBlock("المستوى: " + (li >= 0 ? L[li] + " — " : "") + lvlLatin, gl, lvlLatin, pron(lvlLatin));
      }
    }
    box.innerHTML = h;
    if (!sheet._wired) {
      sheet._wired = true;
      sheet.addEventListener("click", function (e) { if (e.target === sheet) closeSheet(); });
      var sx = document.getElementById("sx");
      if (sx) sx.addEventListener("click", closeSheet);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
    }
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
    var root = { name: "", level: -1, children: [], map: {}, animals: [] };
    A.forEach(function (a) {
      var node = root;
      for (var i = 0; i < F.length - 1; i++) {
        var v = a[F[i]];
        if (!v) break;
        if (!node.map[v]) { var n = { name: v, level: i, children: [], map: {}, animals: [] }; node.map[v] = n; node.children.push(n); }
        node = node.map[v];
      }
      node.animals.push(a);
    });
    return root;
  }
  function countIn(n) { var c = n.animals.length; n.children.forEach(function (k) { c += countIn(k); }); return c; }
  /* كل مستوى تصنيف ليه لون واحد ثابت (--rk في الستايل)، فالصف بياخد لون مستواه
     عن طريق data-lv، والحيوان في آخر الشجرة بياخد لون «النوع». */
  var OPEN_TO = 1; /* المستويات اللي بتفتح لوحدها أول ما الصفحة تحمّل */
  function treeHTML(node) {
    var h = "";
    node.children.slice().forEach(function (k) {
      var id = "n" + (++nodeSeq);
      var open = k.level <= OPEN_TO;
      h += '<div class="tnode">' +
        '<div class="trow' + (open ? ' open' : '') + '" data-lv="' + k.level + '" data-toggle="' + id + '" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        lvlChip(k.level) + '<b>' + esc(k.name) + '</b><small>' + countIn(k) + ' حيوان</small>' +
        spkBtn(k.name, true, L[k.level]) +
        '<button class="dtl" data-dtl="' + esc(k.name) + '" data-dtl-lvl="' + esc(LE[k.level]) + '">تفاصيل</button>' +
        '<i class="car">▾</i>' + pronBlock(k.name) +
        '</div><div class="tkids" data-lv="' + k.level + '" id="' + id + '"' + (open ? '' : ' hidden') + '>' + treeHTML(k) + '</div></div>';
    });
    node.animals.forEach(function (a) {
      h += '<div class="aleaf" data-card="' + a.id + '" role="button" tabindex="0">' +
        '<span class="aname">' + esc(a.ar) + '</span>' +
        (a.sn ? '<span class="asn">' + esc(a.sn) + '</span>' + pronHTML(a.sn) : '<span class="asn ns">' + NOT + '</span>') +
        '<span class="ameta"><span class="apg">ص' + a.page + '</span>' +
        '<button class="dtl" data-dtl-animal="' + a.id + '">تفاصيل</button></span></div>';
    });
    return h;
  }
  function renderTree() {
    nodeSeq = 0;
    var root = buildTree();
    return '<div class="txhead"><h2>شجرة التصنيف</h2>' +
      '<p class="hint">لكل مستوى تصنيف لون واحد ثابت: المملكة بلون، والشعبة بلون، والطائفة بلون، وهكذا لحد النوع — والحيوانات في آخر الشجرة بلون «النوع». اضغط على أي مستوى يفتح اللي تحته. المستويات اللي المذكرة ما كتبتهاش مالهاش عقدة في الشجرة، وتلاقيها مكتوبة «' + NOT + '» في كارت الحيوان.</p></div>' +
      '<div class="lvlsay"><span class="lbl">ألوان المستويات — دوس على أي مستوى تسمع الاسم اللاتيني:</span>' + L.map(function (n, i) {
        return '<button class="lvlbtn lvl lvl-' + i + '" data-say="' + esc(LE[i]) + '" title="اسمع النطق">' + n + '<i>' + LE[i] + '</i>🔊</button>';
      }).join("") + '</div>' +
      '<a class="pmap" href="taxonomy_mindmap.jpg" target="_blank" rel="noopener">الخريطة الذهنية كاملة — نسخة للطباعة</a>' +

      '<div class="tree">' + treeHTML(root) + '</div>';
  }

  /* ---------- كارت الحيوان ---------- */
  function cardHTML(a) {
    var rows = F.map(function (f, i) {
      var v = a[f];
      var say = v || "";
      return '<div class="prow' + (v ? "" : " miss") + '">' + lvlChip(i) +
        '<span class="len">' + LE[i] + '</span><b>' + val(a, i) + ' ' + pronHTML(v) + '</b>' +
        spkBtn(say, true, L[i] + " " + LE[i]) + '</div>';
    }).join("");
    var tr = a.traits.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    return '<div class="acard">' +
      '<div class="ahead"><div><h3>' + esc(a.ar) + '</h3>' +
      '<div class="snline">' + (a.sn ? '<b dir="ltr">' + esc(a.sn) + '</b>' + pronHTML(a.sn) + spkBtn(a.sn) : '<span class="ns">' + NOT + '</span>') + '</div></div>' +
      '<span class="apg big">ص' + a.page + '</span></div>' +
      (a.snAlt ? '<p class="alt">المذكرة كتبته: ' + esc(a.snAlt) + '</p>' : '') +
      '<div class="path">' + rows + '</div>' +
      '<h4>الصفات الفارقة في المذكرة (ص' + a.page + ')</h4><ul class="traits">' + tr + '</ul>' +
      (a.note ? '<p class="note">' + esc(a.note) + '</p>' : '') +
      '<div class="arow"><button class="btn small" data-quiz="' + a.id + '">اختبر نفسك في ' + esc(a.ar) + '</button>' +
      '<button class="btn alt small" data-cards="1">رجوع للكروت</button></div>' +
      '</div>';
  }
  function renderCards() {
    return '<div class="txhead"><h2>كروت الحيوانات</h2><p class="hint">' + A.length + ' حيوان. كل كارت فيه التصنيف كامل زي المذكرة + رقم الصفحة + الصفات اللي المذكرة قالتهـا.</p></div>' +
      A.map(cardHTML).join("");
  }

  /* ---------- الأسئلة ---------- */
  var LVL_NAME = { 1: "المستوى الأول", 2: "المستوى التاني", 3: "المستوى التالت", 4: "المستوى الرابع" };
  var PHYLA = uniq(A.map(function (a) { return a.phylum; }));
  var CLASSES = uniq(A.map(function (a) { return a.cls; }));
  var ORDERS = uniq(A.map(function (a) { return a.order; }));

  function qSN(a) {
    var others = A.filter(function (x) { return x.sn && x.id !== a.id; }).map(function (x) { return x.sn; });
    var opts = shuffle([{ t: a.sn, ok: 1 }].concat(shuffle(others).slice(0, 3).map(function (t) { return { t: t }; })));
    return { aId: a.id, type: "sn", level: 1, q: 'إيه الاسم العلمي (S.N.) للحيوان «' + a.ar + '»؟', opts: opts, why: "المذكرة ص" + a.page };
  }
  function qPhylum(a) {
    var others = PHYLA.filter(function (p) { return p !== a.phylum; });
    var opts = shuffle([{ t: a.phylum, ok: 1 }].concat(shuffle(others).slice(0, 3).map(function (t) { return { t: t }; })));
    return { aId: a.id, type: "phylum", level: 2, q: '«' + a.ar + '» شعبتُه (Phylum) إيه في المذكرة؟', opts: opts, why: "المذكرة ص" + a.page };
  }
  function qClass(a) {
    var others = CLASSES.filter(function (p) { return p !== a.cls; });
    var opts = shuffle([{ t: a.cls, ok: 1 }].concat(shuffle(others).slice(0, 3).map(function (t) { return { t: t }; })));
    return { aId: a.id, type: "class", level: 2, q: '«' + a.ar + '» طائفتُه (Class) إيه في المذكرة؟', opts: opts, why: "المذكرة ص" + a.page };
  }
  function qTrait(a) {
    var t = a.traits[Math.floor(Math.random() * a.traits.length)];
    var others = A.filter(function (x) { return x.id !== a.id; }).map(function (x) { return x.ar; });
    var opts = shuffle([{ t: a.ar, ok: 1 }].concat(shuffle(others).slice(0, 3).map(function (x) { return { t: x }; })));
    return { aId: a.id, type: "trait", level: 3, q: 'المذكرة قالت: «' + t + '» — الوصف ده لأنهي حيوان؟', opts: opts, why: "المذكرة ص" + a.page };
  }
  function qStated(a) {
    var stated = [], missing = [];
    F.forEach(function (f, i) { (a[f] ? stated : missing).push(i); });
    if (missing.length < 3) return null;
    var pick = stated.filter(function (i) { return i >= 2 && i <= 4; });
    var right = pick.length ? pick[Math.floor(Math.random() * pick.length)] : stated[stated.length - 1];
    var wrong = shuffle(missing.slice()).slice(0, 3);
    var opts = shuffle([{ t: L[right], ok: 1 }].concat(wrong.map(function (i) { return { t: L[i] }; })));
    return { aId: a.id, type: "stated", level: 3, q: 'أي مستوى من دول المذكرة كتبتـه فعلاً لـ«' + a.ar + '»؟', opts: opts, why: "المذكرة ص" + a.page + " — الباقي «" + NOT + "»" };
  }
  function pathStr(a) {
    var out = [];
    for (var i = 0; i < 5; i++) { var v = a[F[i]]; if (v) out.push(v); }
    return out.join(" › ");
  }
  function qPath(a) {
    var right = pathStr(a), others = uniq(A.map(pathStr).filter(function (p) { return p && p !== right; }));
    var opts = shuffle([{ t: right, ok: 1 }].concat(shuffle(others).slice(0, 3).map(function (t) { return { t: t }; })));
    return { aId: a.id, type: "path", level: 4, q: 'إيه تصنيف «' + a.ar + '» من المملكة لحد أعمق مستوى المذكرة كتبته؟', opts: opts, why: "المذكرة ص" + a.page };
  }
  function makeQ(a, level, type) {
    var list = [];
    if (type) {
      var map = { sn: qSN, phylum: qPhylum, "class": qClass, trait: qTrait, stated: qStated, path: qPath };
      if (map[type]) { var one = map[type](a); if (one) return one; }
    }
    if (level <= 1) { if (a.sn) list.push(qSN(a)); list.push(qPhylum(a)); }
    else if (level === 2) { list.push(qPhylum(a)); if (a.cls) list.push(qClass(a)); }
    else if (level === 3) { list.push(qTrait(a)); var s = qStated(a); if (s) list.push(s); }
    else { list.push(qPath(a)); list.push(qTrait(a)); if (a.cls) list.push(qClass(a)); }
    list = list.filter(Boolean);
    return list[Math.floor(Math.random() * list.length)];
  }
  function levelOf(a) { return S.lv[a.id] || 1; }
  function dueList() {
    var now = Date.now(), out = [];
    Object.keys(S.srs).forEach(function (k) { if (S.srs[k].due <= now) out.push(k); });
    return out.sort(function (x, y) { return S.srs[x].due - S.srs[y].due; });
  }
  var cur = null, curKey = null, curReview = false, answered = false, lastMsg = "";

  function nextQ(prefAnimal) {
    var due = dueList();
    if (due.length) {
      curKey = due[0];
      var it = S.srs[curKey];
      var a = byId[it.aId];
      if (a) { cur = makeQ(a, it.level || 1, it.type); curReview = true; if (cur) return; }
      delete S.srs[curKey];
    }
    curReview = false; curKey = null;
    var a2 = prefAnimal && byId[prefAnimal];
    if (!a2) {
      var pool = A.slice().sort(function (x, y) { return (S.last[x.id] || 0) - (S.last[y.id] || 0); });
      var low = pool.filter(function (x) { return levelOf(x) <= levelOf(pool[0]); });
      a2 = low[Math.floor(Math.random() * low.length)];
    }
    cur = makeQ(a2, levelOf(a2));
    S.last[a2.id] = Date.now();
  }
  function renderQuiz() {
    var due = dueList().length;
    var mastered = Object.keys(S.srs).length;
    var head = '<div class="txhead"><h2>الأسئلة</h2>' +
      '<p class="hint">الأسئلة بتطلع على مستوى كل حيوان لوحده. اللي بتغلط فيه بيرجع تاني بعد يوم، وبعد ٣ أيام، وبعد أسبوع.</p>' +
      '<div class="qbar"><span class="pill">مستحق للمراجعة: ' + due + '</span><span class="pill">في جدول المراجعة: ' + mastered + '</span></div></div>';
    if (!cur) nextQ();
    var a = byId[cur.aId];
    var lv = levelOf(a);
    var body = '<div class="qcard">' +
      '<div class="qtop"><span class="pill">' + LVL_NAME[lv] + '</span>' + (curReview ? '<span class="pill rev">مراجعة متباعدة</span>' : "") + '<span class="pill">ص' + a.page + '</span></div>' +
      '<p class="qq">' + esc(cur.q) + '</p>' +
      '<div class="opts">' + cur.opts.map(function (o, i) {
        var cls = "obtn";
        if (answered) { if (o.ok) cls += " ok"; else if (i === picked) cls += " bad"; }
        return '<button class="' + cls + '" dir="auto" data-i="' + i + '"' + (answered ? " disabled" : "") + '>' + esc(o.t) + '</button>';
      }).join("") + '</div>' +
      (answered ? '<div class="fb ' + (wasOk ? "good" : "bad") + '">' + (wasOk ? "صح ✔" : "غلط ✘") + ' — ' + esc(cur.why) + '. ' + (wasOk ? (curReview ? "تتحرك للمراجعة اللي بعدها." : "طلعت مستوى.") : "السؤال ده هيرجع بعد يوم.") + '</div>' +
        '<button class="btn" data-next="1">السؤال اللي بعده</button>' : "") +
      '</div>' +
      '<div class="proglist"><h4>مستوى كل حيوان</h4>' + A.map(function (x) {
        var dueTxt = "";
        var items = Object.keys(S.srs).filter(function (k) { return S.srs[k].aId === x.id; });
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
  var picked = -1, wasOk = false;

  /* ---------- الرسم ---------- */
  function render() {
    var html = "";
    if (view === "tree") html = renderTree();
    else if (view === "cards") html = currentCard ? cardHTML(byId[currentCard]) : renderCards();
    else html = renderQuiz();
    app.innerHTML = html;
    document.querySelectorAll(".tab").forEach(function (b) { b.classList.toggle("on", b.dataset.v === view); });
    window.scrollTo(0, 0);
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("button,[data-toggle],[data-card]") : null;
    if (!t) return;
    if (t.dataset.say) { speak(t.dataset.say, t); return; }
    if (t.dataset.dtlAnimal) { openSheet(null, null, t.dataset.dtlAnimal); return; }
    if (t.dataset.dtl) { openSheet(t.dataset.dtl, t.dataset.dtlLvl, null); return; }
    if (t.dataset.v) { view = t.dataset.v; currentCard = null; cur = null; answered = false; try { location.hash = view; } catch (e) {} render(); return; }
    if (t.dataset.toggle) {
      var box = document.getElementById(t.dataset.toggle);
      if (box) { box.hidden = !box.hidden; t.setAttribute("aria-expanded", box.hidden ? "false" : "true"); t.classList.toggle("open", !box.hidden); }
      return;
    }
    if (t.dataset.card) { currentCard = t.dataset.card; view = "cards"; try { location.hash = "card=" + currentCard; } catch (e) {} render(); return; }
    if (t.dataset.cards) { currentCard = null; render(); return; }
    if (t.dataset.quiz) { view = "quiz"; cur = null; answered = false; nextQ(t.dataset.quiz); render(); return; }
    if (t.dataset.i !== undefined && !answered) {
      picked = +t.dataset.i; wasOk = !!cur.opts[picked].ok;
      var a = byId[cur.aId], key = cur.aId + "|" + cur.type + "|" + cur.level;
      if (wasOk) {
        if (curReview && S.srs[key]) {
          var it = S.srs[key]; it.stage = (it.stage || 1) + 1;
          if (it.stage > 3) delete S.srs[key]; else it.due = Date.now() + STEP[it.stage];
        } else { S.lv[a.id] = Math.min(4, levelOf(a) + 1); }
      } else {
        S.lv[a.id] = Math.max(1, levelOf(a) - 1);
        S.srs[key] = { aId: a.id, level: cur.level, type: cur.type, stage: 1, due: Date.now() + STEP[1] };
      }
      save(); answered = true; render(); return;
    }
    if (t.dataset.next) { answered = false; picked = -1; cur = null; nextQ(); render(); return; }
    if (t.id === "resetP") { if (confirm("هتمسح تقدمك في الأسئلة والمراجعة؟")) { S = { lv: {}, srs: {}, last: {} }; save(); cur = null; answered = false; render(); } return; }
  });

  var sheetEl = document.getElementById("txsheet");
  if (sheetEl) {
    sheetEl.addEventListener("click", function (e) { if (e.target === sheetEl) closeSheet(); });
    var sx = document.getElementById("sx");
    if (sx) sx.addEventListener("click", closeSheet);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  }
  fromHash();
  window.addEventListener("hashchange", function () { fromHash(); cur = null; answered = false; render(); });
  render();
})();
