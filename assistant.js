/* ===== assistant.js: المساعد الذكي (شات داخل إطار المنصة) ===== */
(function () {
  const ENDPOINT = "/api/ask";
  const MAXC = 1000, COOLDOWN = 3000;
  let hist = [], img = null, busy = false, last = 0;
  const $ = s => document.querySelector(s);
  const E = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // عرض ردود المساعد: ماركداون + معادلات. كل النص بيتعمله escape الأول، فمفيش HTML من النموذج بيتنفذ.
  const SYM = { times: "×", cdot: "·", pm: "±", mp: "∓", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠", approx: "≈", equiv: "≡", rightarrow: "→", to: "→", longrightarrow: "→", Rightarrow: "⇒", leftarrow: "←", leftrightarrow: "↔", rightleftharpoons: "⇌", infty: "∞", Delta: "Δ", delta: "δ", alpha: "α", beta: "β", gamma: "γ", Gamma: "Γ", theta: "θ", lambda: "λ", mu: "μ", pi: "π", sigma: "σ", Sigma: "Σ", omega: "ω", Omega: "Ω", epsilon: "ε", rho: "ρ", phi: "φ", sum: "∑", int: "∫", partial: "∂", degree: "°", circ: "°", ldots: "…", dots: "…", cdots: "⋯", in: "∈", subset: "⊂", cup: "∪", cap: "∩", forall: "∀", exists: "∃", neg: "¬", div: "÷", uparrow: "↑", downarrow: "↓", angle: "∠", propto: "∝", ll: "≪", gg: "≫" };
  function tex(raw, chem) {
    let s = E(raw);
    const grab = (name, f) => { const re = new RegExp("\\\\" + name + "\\s*\\{([^{}]*)\\}", "g"); for (let i = 0; i < 6; i++) s = s.replace(re, (m, a) => f(a)); };
    for (let i = 0; i < 6; i++) s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)");
    for (let i = 0; i < 6; i++) s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)");
    s = s.replace(/\\sqrt\s*([A-Za-z0-9])/g, "√$1");
    ["text", "mathrm", "mathbf", "textbf", "mathit", "operatorname", "boldsymbol", "mathbb", "mathcal"].forEach(n => grab(n, a => a));
    grab("ce", a => a); grab("underline", a => a); grab("overline", a => a); grab("bar", a => a); grab("vec", a => a + "⃗");
    s = s.replace(/\\(left|right|big|Big|bigg|Bigg)(?![A-Za-z])\s*([()\[\]|.]?)/g, (m, a, b) => b === "." ? "" : b);
    s = s.replace(/\\([A-Za-z]+)/g, (m, n) => SYM[n] !== undefined ? SYM[n] : (/^(quad|qquad)$/.test(n) ? "  " : /^(sin|cos|tan|log|ln|exp|lim|min|max|det)$/.test(n) ? n : n));
    s = s.replace(/\\[,;:! ]/g, " ").replace(/\\%/g, "%").replace(/\\([{}_&#$])/g, "$1");
    if (chem) { s = s.replace(/([A-Za-z\)\]])(\d+)/g, "$1<sub>$2</sub>").replace(/-&gt;/g, "→").replace(/&lt;-&gt;|&lt;=&gt;/g, "⇌"); }
    for (let i = 0; i < 6; i++) { s = s.replace(/\^\s*\{([^{}]*)\}/g, "<sup>$1</sup>").replace(/_\s*\{([^{}]*)\}/g, "<sub>$1</sub>"); }
    s = s.replace(/\^\s*([A-Za-z0-9+\-]+)/g, "<sup>$1</sup>").replace(/_\s*([0-9]+|[A-Za-z])/g, "<sub>$1</sub>");
    s = s.replace(/[{}]/g, "");
    return s;
  }
  function inl(h) {
    return h.replace(/`([^`\n]+)`/g, '<code style="background:rgba(127,127,127,.18);padding:1px 5px;border-radius:5px;direction:ltr;unicode-bidi:isolate">$1</code>')
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/__(.+?)__/g, "<b>$1</b>")
      .replace(/(^|[^*\w])\*([^*\s][^*\n]*?)\*(?!\*)/g, "$1<i>$2</i>");
  }
  const fmt = t => {
    const M = [], hold = h => "\u0001" + (M.push(h) - 1) + "\u0002";
    const dsp = x => hold('<div dir="ltr" style="text-align:center;margin:8px 0;font-size:1.05em;overflow-x:auto;unicode-bidi:isolate">' + x + "</div>");
    const isc = x => /\\ce\b|\\rightarrow|\\to\b|\\rightleftharpoons/.test(x) || /^[A-Za-z0-9()+\s.\-\\>^_{}]*[A-Z][a-z]?\d/.test(x);
    let s = String(t).replace(/\r/g, "")
      .replace(/\$\$([\s\S]+?)\$\$/g, (m, a) => dsp(tex(a, isc(a))))
      .replace(/\\\[([\s\S]+?)\\\]/g, (m, a) => dsp(tex(a, isc(a))))
      .replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => hold('<span dir="ltr" style="unicode-bidi:isolate">' + tex(a, isc(a)) + "</span>"))
      .replace(/\$([^$\n]+?)\$/g, (m, a) => hold('<span dir="ltr" style="unicode-bidi:isolate">' + tex(a, isc(a)) + "</span>"));
    const lines = E(s).split("\n"), out = []; let list = null, tb = null;
    const close = () => { if (list) { out.push("</" + list + ">"); list = null; } if (tb) { out.push("</table>"); tb = null; } };
    lines.forEach(L => {
      let m;
      if ((m = L.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/))) { close(); const sz = [1.3, 1.2, 1.12, 1.05, 1, 1][m[1].length - 1]; out.push('<div style="font-weight:bold;font-size:' + sz + 'em;margin:12px 0 4px;color:var(--pri)">' + inl(m[2]) + "</div>"); }
      else if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(L)) { close(); out.push('<hr style="border:0;border-top:1px solid var(--line);margin:10px 0">'); }
      else if ((m = L.match(/^\s*[-*•]\s+(.+)$/))) { if (list !== "ul") { close(); out.push('<ul style="margin:4px 0;padding-inline-start:22px">'); list = "ul"; } out.push("<li>" + inl(m[1]) + "</li>"); }
      else if ((m = L.match(/^\s*\d+[.)]\s+(.+)$/))) { if (list !== "ol") { close(); out.push('<ol style="margin:4px 0;padding-inline-start:22px">'); list = "ol"; } out.push("<li>" + inl(m[1]) + "</li>"); }
      else if (/^\s*\|.*\|\s*$/.test(L)) { if (/^\s*\|[\s:|\-]+\|\s*$/.test(L)) return; if (!tb) { close(); out.push('<table style="border-collapse:collapse;margin:6px 0;max-width:100%;display:block;overflow-x:auto">'); tb = 1; }
        out.push("<tr>" + L.trim().replace(/^\||\|$/g, "").split("|").map(c => '<td style="border:1px solid var(--line);padding:4px 8px">' + inl(c.trim()) + "</td>").join("") + "</tr>"); }
      else if (!L.trim()) { close(); out.push('<div style="height:6px"></div>'); }
      else { close(); out.push("<div>" + inl(L) + "</div>"); }
    });
    close();
    let h = out.join("");
    for (let i = 0; i < 3; i++) h = h.replace(/\u0001(\d+)\u0002/g, (m, n) => M[+n]);
    return h;
  };

  function shrink(file) {
    return new Promise((ok, no) => {
      const fr = new FileReader(); fr.onerror = no;
      fr.onload = () => { const im = new Image();
        im.onerror = () => no(new Error("img"));
        im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement("canvas");
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          const u = c.toDataURL("image/jpeg", 0.82); ok({ b64: u.split(",")[1], mime: "image/jpeg", url: u }); };
        im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  function bubble(role, html) {
    const d = document.createElement("div");
    d.style.cssText = "margin:8px 0;padding:10px 12px;border-radius:14px;line-height:1.9;max-width:92%;" + (role === "user" ? "background:var(--pri);color:#fff;margin-inline-start:auto" : "background:var(--card);border:1px solid var(--line)");
    d.innerHTML = html; $("#as-log").appendChild(d); d.scrollIntoView({ block: "end" }); return d;
  }
  async function send() {
    if (busy) return;
    const ta = $("#as-in"), text = ta.value.trim();
    if (!text && !img) return;
    if (Date.now() - last < COOLDOWN) { if (typeof toast === "function") toast("استنى ثواني قبل السؤال التالي"); return; }
    const q = text || "حل السؤال الموجود في الصورة واشرحه";
    busy = true; last = Date.now(); ta.value = ""; $("#as-cnt").textContent = "0/" + MAXC;
    const sent = img; img = null; $("#as-pv").innerHTML = "";
    bubble("user", fmt(q) + (sent ? `<br><img src="${sent.url}" alt="صورة السؤال" style="max-width:100%;max-height:160px;border-radius:8px;margin-top:6px">` : ""));
    hist.push({ role: "user", text: q });
    const w = bubble("ai", "جاري التفكير...");
    try {
      let j;
      if (window.__ASK_MOCK) { await new Promise(r => setTimeout(r, 50)); j = window.__ASK_MOCK(q); }
      else {
        const tok = (typeof auth !== "undefined" && auth && auth.currentUser) ? await auth.currentUser.getIdToken() : null;
        if (!tok) throw new Error("سجّل دخولك الأول");
        const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + tok },
          body: JSON.stringify({ messages: hist.slice(-8), image: sent && sent.b64, mime: sent && sent.mime }) });
        j = await r.json().catch(() => ({}));
        if (!r.ok || j.error) throw new Error(j.error || "خطأ");
      }
      w.innerHTML = fmt(j.reply); hist.push({ role: "model", text: j.reply });
    } catch (e) { w.innerHTML = "⚠️ " + E(e.message || "تعذّر الحصول على رد، حاول تاني."); hist.pop(); }
    busy = false;
  }
  function open() {
    if (window.__examUntil && Date.now() < window.__examUntil) { if (typeof toast === "function") toast("المساعد متوقف أثناء الامتحان"); return; }
    hist = []; img = null;
    if (typeof page !== "function") return;
    page(`<h2>🧠 المساعد الذكي</h2><p class="msg">اكتب سؤالك أو صوّره، وهيتحل ويتشرح بالعربي المبسط. الحل بالذكاء الاصطناعي وممكن يغلط، راجع مع المدرس.</p>
      <div id="as-log"></div><div id="as-pv"></div>
      <textarea id="as-in" rows="3" maxlength="${MAXC}" placeholder="اكتب سؤالك هنا..." style="width:100%;box-sizing:border-box"></textarea>
      <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><label class="btn alt" style="margin:0;cursor:pointer;flex:1;text-align:center">📷 صورة<input type="file" accept="image/*" id="as-f" style="display:none"></label>
      <button class="btn" id="as-go" style="margin:0;flex:1">إرسال</button></div><small id="as-cnt" class="msg">0/${MAXC}</small>`,
      () => { if (typeof subjects === "function") subjects(); });
    $("#as-in").oninput = () => { $("#as-cnt").textContent = $("#as-in").value.length + "/" + MAXC; };
    $("#as-go").onclick = send;
    $("#as-f").onchange = async e => { const f = e.target.files[0]; if (!f) return; try { img = await shrink(f); $("#as-pv").innerHTML = `<img src="${img.url}" alt="" style="max-height:100px;border-radius:8px;margin:6px 0"> <button class="btn alt" id="as-x" style="width:auto;display:inline-block">حذف</button>`; $("#as-x").onclick = () => { img = null; $("#as-pv").innerHTML = ""; }; } catch (x) { if (typeof toast === "function") toast("الصورة غير صالحة"); } };
  }
  function injectTile() {
    const g = [...document.querySelectorAll(".grid")].find(x => x.querySelector("button.sub") && x.textContent.indexOf("حيوان") >= 0);
    if (!g || g.querySelector(".ai-tile")) return;
    const t = document.createElement("button"); t.className = "sub ai-tile"; t.innerHTML = "<span>🧠</span>المساعد الذكي"; t.onclick = open; g.appendChild(t);
  }
  function tryInject() { try { injectTile(); } catch (e) {} }
  if (typeof MutationObserver !== "undefined" && document.body) new MutationObserver(tryInject).observe(document.body, { childList: true, subtree: true });
  tryInject(); window.openAssistant = open;
})();
