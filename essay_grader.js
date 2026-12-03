/* ===== essay_grader.js: امتحان مقالي مؤقت + رفع صور الإجابات + تصحيح بالذكاء الاصطناعي (داخل إطار المنصة) ===== */
(function () {
  const ENDPOINT = "/api/grade";
  const SEC_PER_Q = 6 * 60;
  const SUBJ = [
    { n: "الكيمياء", label: "الكيمياء غير العضوية", on: true },
    { n: "محاصيل", label: "محاصيل", on: true },
    { n: "الاقتصاد", label: "الاقتصاد", on: false },
    { n: "حيوان زراعي", label: "حيوان زراعي", on: false },
    { n: "نبات", label: "نبات", on: false }
  ];
  let timer = null;
  const $ = s => document.querySelector(s);
  const E = t => (typeof esc === "function" ? esc(t) : String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])));
  const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
  const bestKey = (s, ex) => s + "|امتحان مقالي: " + ex;
  function best(s, ex) {
    try { const b = JSON.parse(localStorage.getItem("agri_best") || "{}"); const v = b[bestKey(s, ex.t)] || b[s + "|" + "امتحان مقالي: " + ex.t]; return v == null ? null : (typeof v === "object" ? v.score : v); } catch (e) { return null; }
  }
  const bank = s => (window.ESSAY_BANK || {})[s];
  function pg(html, back) { stop(); if (typeof page === "function") page(html, back); window.scrollTo(0, 0); }

  function open() {
    pg(`<h2>🤖 امتحان مقالي</h2><p class="msg">اقرأ كل سؤال، اكتب إجابتك على ورقة، صوّرها وارفعها، ويتم تصحيحها بالذكاء الاصطناعي على المقرر.</p>
      <div class="list">${SUBJ.map((s, i) => `<button class="opt es-s" ${s.on ? "" : "disabled style='opacity:.55'"}>${E(s.label)}${s.on ? "" : " (قريبًا)"}</button>`).join("")}</div>`,
      () => { stop(); if (typeof subjects === "function") subjects(); });
    document.querySelectorAll(".es-s").forEach((b, i) => { if (SUBJ[i].on) b.onclick = () => list(SUBJ[i].n); });
  }

  function list(s) {
    const B = bank(s);
    if (!B) { toast && toast("أسئلة المقالي غير متاحة"); return; }
    pg(`<h2>امتحانات المقالي: ${E(s)}</h2><div class="list">${B.exams.map(ex => {
      const b = best(s, ex); const n = B.qs.filter(q => q.ex === ex.n).length;
      return `<button class="opt es-e">${E(ex.t)}<br><small>${n} أسئلة • ${n * 6} دقيقة${b != null ? " • أفضل نتيجة: " + b + " من 10" : ""}</small></button>`;
    }).join("")}</div>`, open);
    document.querySelectorAll(".es-e").forEach((b, i) => b.onclick = () => intro(s, B.exams[i]));
  }

  function intro(s, ex) {
    const qs = bank(s).qs.filter(q => q.ex === ex.n);
    pg(`<h2>${E(ex.t)}</h2>
      <p class="msg">عدد الأسئلة: ${qs.length} • الوقت: ${qs.length * 6} دقيقة • الدرجة: 10 لكل سؤال، ونقاطك = المجموع ÷ ${qs.length}.</p>
      <ul style="line-height:2;padding-inline-start:20px"><li>اكتب كل إجابة على ورقة وصوّرها بوضوح.</li><li>ارفع صورة لكل سؤال (لازم تجاوب على كل الأسئلة).</li><li>لو الوقت خلص يتسلّم الامتحان تلقائيًا، والسؤال بدون صورة درجته صفر.</li><li>تُحتسب أفضل محاولة في لوحة الشرف.</li></ul>
      <button class="btn" id="es-go">ابدأ الامتحان</button>`, () => list(s));
    $("#es-go").onclick = () => run(s, ex, qs);
  }

  function shrink(file) {
    return new Promise((ok, no) => {
      const fr = new FileReader();
      fr.onerror = () => no(new Error("read"));
      fr.onload = () => {
        const im = new Image();
        im.onerror = () => { const d = fr.result; ok({ b64: String(d).split(",")[1], mime: file.type || "image/jpeg" }); };
        im.onload = () => {
          const M = 1600, k = Math.min(1, M / Math.max(im.width, im.height));
          const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          ok({ b64: c.toDataURL("image/jpeg", 0.82).split(",")[1], mime: "image/jpeg" });
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  function run(s, ex, qs) {
    const files = {}; let left = qs.length * SEC_PER_Q, done = false;
    pg(`<div class="bar" style="position:sticky;top:0;z-index:5;display:flex;justify-content:space-between;align-items:center;background:var(--card);padding:8px 4px"><b>${E(ex.t)}</b><span class="tb" id="es-t">--:--</span></div>
      ${qs.map((q, i) => `<div class="q"><h3>سؤال ${i + 1}</h3><p>${E(q.q)}</p>
        <label class="btn alt" style="display:block;text-align:center;cursor:pointer">📷 صوّر أو ارفع إجابتك<input type="file" accept="image/*" class="es-f" data-i="${i}" style="display:none"></label>
        <div class="es-p" id="es-p${i}"></div></div>`).join("")}
      <button class="btn" id="es-sub">تسليم وتصحيح</button><p class="msg" id="es-m"></p>`, null);
    document.querySelectorAll(".es-f").forEach(inp => inp.onchange = () => {
      const i = +inp.dataset.i, f = inp.files && inp.files[0]; if (!f) return;
      files[i] = f; const u = URL.createObjectURL(f);
      $("#es-p" + i).innerHTML = `<img src="${u}" alt="إجابة سؤال ${i + 1}" style="max-width:100%;max-height:220px;border-radius:10px;margin-top:8px;border:1px solid var(--line)"><div class="msg">تم رفع الصورة ✓</div>`;
    });
    const tick = () => { const m = Math.floor(left / 60), sc = left % 60; const el = $("#es-t"); if (el) { el.textContent = m + ":" + String(sc).padStart(2, "0"); if (left <= 60) el.style.color = "#dc2626"; } };
    const finish = force => {
      if (done) return;
      const miss = qs.filter((_, i) => !files[i]).length;
      if (!force && miss && !confirm("لسه " + miss + " سؤال بدون إجابة وهياخدوا صفر. تسلّم؟")) return;
      done = true; window.__examUntil = 0; stop(); grade(s, ex, qs, files);
    };
    tick();
    window.__examUntil = Date.now() + left * 1000;
    timer = setInterval(() => { left--; tick(); if (left <= 0) { finish(true); } }, 1000);
    $("#es-sub").onclick = () => finish(false);
  }

  async function callGrade(img, q) {
    if (window.__ESSAY_MOCK) { await new Promise(r => setTimeout(r, 50)); return window.__ESSAY_MOCK(q); }
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: img.b64, mime: img.mime, question: q.q, modelAnswer: q.m, maxScore: 10 }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || ("HTTP " + r.status));
    return j;
  }

  async function grade(s, ex, qs, files) {
    pg(`<h2>جاري التصحيح...</h2><p class="msg" id="es-pr">0 / ${qs.length}</p><div class="empty">من فضلك لا تغلق الصفحة</div>`, null);
    const res = [];
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i]; let g = null;
      if (files[i]) {
        for (let a = 0; a < 2 && !g; a++) {
          try { const img = await shrink(files[i]); g = await callGrade(img, q); } catch (e) { g = null; }
        }
        if (!g) g = { score: 0, max: 10, failed: true, strengths: [], missing: [], feedback: "تعذّر تصحيح هذه الإجابة (مشكلة اتصال أو صورة غير مقروءة). أعد المحاولة." };
      } else g = { score: 0, max: 10, strengths: [], missing: [], feedback: "لم يتم رفع إجابة لهذا السؤال." };
      g.score = Math.max(0, Math.min(10, Number(g.score) || 0));
      res.push(g);
      const p = $("#es-pr"); if (p) p.textContent = (i + 1) + " / " + qs.length;
    }
    result(s, ex, qs, res);
  }

  const L = a => (Array.isArray(a) ? a : a ? [a] : []).filter(Boolean);
  function result(s, ex, qs, res) {
    const sum = res.reduce((a, g) => a + g.score, 0), pts = Math.round(sum / qs.length * 10) / 10;
    const failed = res.some(g => g.failed);
    if (!failed) { try { if (typeof cloudAttempt === "function") cloudAttempt(s, "امتحان مقالي: " + ex.t, pts, 10); } catch (e) {} }
    pg(`<h2>نتيجتك: ${E(ex.t)}</h2>
      <div class="q" style="text-align:center"><div style="font-size:34px;font-weight:800;color:var(--pri)"><span dir="ltr">${pts} / 10</span></div>
      <div class="msg">مجموع الدرجات ${sum} من ${qs.length * 10} • النقاط المضافة للوحة الشرف: ${pts}${failed ? "<br>⚠️ بعض الإجابات لم تُصحَّح، لم تُسجَّل النقاط. أعد المحاولة." : ""}</div></div>
      ${qs.map((q, i) => { const g = res[i]; return `<div class="q"><h3>سؤال ${i + 1} • الدرجة ${g.score} من 10</h3><p>${E(q.q)}</p>
        ${L(g.strengths).length ? `<p><b>✅ نقاط القوة:</b></p><ul>${L(g.strengths).map(x => `<li>${E(x)}</li>`).join("")}</ul>` : ""}
        ${L(g.missing).length ? `<p><b>❌ ناقص:</b></p><ul>${L(g.missing).map(x => `<li>${E(x)}</li>`).join("")}</ul>` : ""}
        ${g.feedback ? `<p>${E(g.feedback)}</p>` : ""}
        <details><summary>الإجابة النموذجية</summary><p>${E(q.m)}</p><small>المصدر: ${E(q.src)}</small></details></div>`; }).join("")}
      <p class="msg">ملحوظة: التصحيح بالذكاء الاصطناعي تقريبي، والمدرس هو المرجع النهائي.</p>
      <button class="btn" id="es-re">إعادة المحاولة</button><button class="btn alt" id="es-bk">كل الامتحانات</button>`, null);
    $("#es-re").onclick = () => intro(s, ex); $("#es-bk").onclick = () => list(s);
  }

  function injectTile() {
    const g = [...document.querySelectorAll(".grid")].find(x => x.querySelector("button.sub") && x.textContent.indexOf("حيوان") >= 0);
    if (!g || g.querySelector(".essay-tile")) return;
    const t = document.createElement("button");
    t.className = "sub essay-tile"; t.innerHTML = "<span>🤖</span>تصحيح مقالي"; t.onclick = open; g.appendChild(t);
  }
  function tryInject() { try { injectTile(); } catch (e) {} }
  if (typeof MutationObserver !== "undefined" && document.body) new MutationObserver(tryInject).observe(document.body, { childList: true, subtree: true });
  tryInject();
  window.openEssayGrader = open;
})();
