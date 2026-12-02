/* ===== neon_login.js: شكل شاشة الدخول/إنشاء الحساب (مصباح نيون) =====
   بيغيّر الشكل فقط. نفس عناصر core.js (authScreen) ونفس الـIDs والدوال شغالة زي ما هي.
   الألوان بتتغير تلقائيًا بس (مفيش اختيار لون). الصفحة مقفولة لحد ما المستخدم يسحب الحبل. */
(function () {
  var COLORS = [["#ffc45c", "255,196,92"], ["#52e6a5", "82,230,165"], ["#ff5b91", "255,91,145"], ["#51cfff", "81,207,255"], ["#b78cff", "183,140,255"]];
  var css = `
body.neon-login{--glow:#ffc45c;--glow-rgb:255,196,92;--bg:#080d16;--card:#111c2b;--ink:#edf4ff;--mut:#91a2b9;--line:#33445b;--pri:var(--glow);--bad:#ff7a8a;--ok:#52e6a5;--nls:1;--nlh:300px;color-scheme:dark;overflow-x:hidden;
 background:radial-gradient(ellipse at 75% 55%,rgba(var(--glow-rgb),.10),transparent 34%),linear-gradient(135deg,#080d16,#0b1422 60%,#080d16);min-height:100vh}
body.neon-login>header{display:none}
body.neon-login main#app{max-width:none;position:relative;z-index:2;display:flex;min-height:100vh}
body.neon-login.nl-side main#app{width:50%;margin:0 auto 0 0;padding:34px 3vw;align-items:center;justify-content:center}
body.neon-login.nl-stack main#app{width:100%;margin:0;padding:calc(var(--nlh) + 16px) 14px 60px;align-items:flex-start;justify-content:center}
body.neon-login #app .card{position:relative;isolation:isolate;width:min(100%,410px);box-sizing:border-box;padding:30px 30px 26px;border:1px solid rgba(var(--glow-rgb),.4);border-radius:20px;background:linear-gradient(145deg,rgba(20,33,50,.94),rgba(9,17,29,.92));box-shadow:0 25px 70px #0008,0 0 35px rgba(var(--glow-rgb),.13);color:var(--ink);transition:border-color .8s,box-shadow .8s,opacity .75s,transform .75s;animation:none}
body.neon-login:not(.nl-open) #app .card{opacity:0;transform:translateY(25px) scale(.97);pointer-events:none;visibility:hidden}
body.neon-login #app .card:after{content:"";position:absolute;inset:-1px;border-radius:20px;padding:1.5px;background:conic-gradient(from 0deg,transparent 0deg 300deg,rgba(87,218,255,.08) 315deg,rgba(87,218,255,.95) 335deg,rgba(190,135,255,.9) 348deg,transparent 360deg);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:nlEdge 4.8s linear infinite;pointer-events:none}
@keyframes nlEdge{to{transform:rotate(360deg)}}
body.neon-login #app .card h2{text-align:center;font-size:27px;margin:4px 0 6px;color:var(--ink)}
body.neon-login #app .card .welcome{text-align:center;color:var(--mut);font-size:13px;margin:0 0 14px}
body.neon-login #app .card label{display:block;font-size:13px;color:#cbd7e6;margin:14px 0 7px}
body.neon-login #app .card input{width:100%;box-sizing:border-box;padding:13px 15px;border-radius:10px;border:1px solid #33445b;background:#091321;color:#fff;outline:none;font-size:15px;transition:border-color .25s,box-shadow .25s}
body.neon-login #app .card input:focus{border-color:var(--glow);box-shadow:0 0 0 3px rgba(var(--glow-rgb),.14)}
body.neon-login #app .card .btn{border:0;border-radius:10px;background:linear-gradient(100deg,#b77b2e,var(--glow));color:#1a160e;box-shadow:0 8px 25px rgba(var(--glow-rgb),.2);transition:transform .25s,filter .25s;margin-top:18px}
body.neon-login #app .card .btn:hover{transform:translateY(-2px);filter:brightness(1.08)}
body.neon-login #app .card .btn.alt{background:rgba(255,255,255,.04);color:var(--ink);border:1px solid #3b4d66;box-shadow:none;margin-top:9px!important}
body.neon-login #app .card .back{background:none;border:0;color:var(--glow);box-shadow:none}
body.neon-login #app .card .msg{text-align:center;min-height:18px;font-size:13px}
.nl-brand{text-align:center;margin-bottom:4px}.nl-brand img{width:64px;height:auto;border-radius:12px;display:block;margin:0 auto 6px}.nl-brand div{font-size:12px;letter-spacing:3px;color:var(--glow)}
.nl-layer{display:none}
body.neon-login .nl-layer{display:block}
.nl-ambient{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:0}
.nl-ambient:before{content:"";position:absolute;inset:-30%;background:linear-gradient(rgba(100,170,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(100,170,255,.035) 1px,transparent 1px);background-size:42px 42px;-webkit-mask-image:radial-gradient(ellipse at center,#000 10%,transparent 72%);mask-image:radial-gradient(ellipse at center,#000 10%,transparent 72%);animation:nlGrid 28s linear infinite}
@keyframes nlGrid{from{transform:translate3d(0,0,0)}to{transform:translate3d(42px,42px,0)}}
.nl-fs{position:absolute;display:block;border:1px solid var(--c);background:color-mix(in srgb,var(--c) 12%,transparent);box-shadow:0 0 18px color-mix(in srgb,var(--c) 35%,transparent);animation:nlFloat var(--dur,12s) ease-in-out infinite;animation-delay:var(--delay,0s)}
.nl-fs.square{width:var(--sz,24px);height:var(--sz,24px);border-radius:6px;transform:rotate(25deg)}.nl-fs.diamond{width:var(--sz,30px);height:var(--sz,30px);border-radius:5px;transform:rotate(45deg)}.nl-fs.circle{width:var(--sz,16px);height:var(--sz,16px);border-radius:50%}.nl-fs.line{width:64px;height:3px;border:0;border-radius:9px}
@keyframes nlFloat{0%,100%{translate:0 0;rotate:0deg;opacity:.25}25%{translate:18px -28px;rotate:65deg;opacity:.85}50%{translate:-9px -52px;rotate:130deg;opacity:.45}75%{translate:-24px -18px;rotate:210deg;opacity:.9}}
.nl-lamp-side{direction:ltr;z-index:1;display:flex}
body.neon-login.nl-side .nl-lamp-side{position:fixed;top:0;bottom:0;right:0;width:50%;align-items:center;justify-content:center}
body.neon-login.nl-stack .nl-lamp-side{position:absolute;top:0;left:0;right:0;height:var(--nlh);align-items:flex-start;justify-content:center}
.nl-lamp-scale{transform:scale(var(--nls));transform-origin:50% 50%}
body.neon-login.nl-stack .nl-lamp-scale{transform-origin:50% 0}
.nl-lamp-wrap{width:300px;height:430px;position:relative;transform-origin:50% 12%;animation:nlIdle 4.8s ease-in-out infinite;transition:filter .8s}
.nl-on .nl-lamp-wrap{filter:drop-shadow(0 0 28px rgba(var(--glow-rgb),.55))}
.nl-lamp-wrap.nl-rel{animation:nlRel .75s cubic-bezier(.2,.8,.25,1)}
@keyframes nlIdle{0%,100%{transform:rotate(-.7deg)}50%{transform:rotate(.7deg)}}
@keyframes nlRel{0%{transform:rotate(2.5deg)}25%{transform:rotate(-2deg)}48%{transform:rotate(1.2deg)}70%{transform:rotate(-.6deg)}100%{transform:rotate(0)}}
.nl-head{position:absolute;top:90px;left:50%;transform:translateX(-50%);width:190px;height:130px;z-index:3}
.nl-shade{position:absolute;inset:0;background:linear-gradient(145deg,#354254,#101a28 55%,#050a12);clip-path:polygon(20% 0,80% 0,100% 100%,0 100%);border:1px solid #586477;border-radius:12px 12px 5px 5px;box-shadow:inset 0 5px 15px #ffffff18;transition:all .7s}
.nl-bulb{position:absolute;bottom:-12px;left:50%;transform:translateX(-50%);width:48px;height:30px;border-radius:50%;background:#202b38;filter:blur(1px);transition:.6s}
.nl-neck{position:absolute;top:218px;left:50%;width:12px;height:130px;transform:translateX(-50%);background:linear-gradient(90deg,#536174,#172334,#718096);border-radius:8px}
.nl-joint{position:absolute;top:335px;left:50%;transform:translateX(-50%);width:42px;height:28px;border-radius:50%;background:linear-gradient(#718096,#172334)}
.nl-base{position:absolute;bottom:35px;left:50%;transform:translateX(-50%);width:155px;height:35px;background:linear-gradient(#526176,#172334 55%,#080e18);border-radius:50%;box-shadow:0 10px 20px #0009}
.nl-cord{position:absolute;z-index:5;top:190px;left:calc(50% + 62px);width:2px;height:100px;background:#d5bd8c;transform-origin:top;cursor:ns-resize;touch-action:none;transition:height .18s}
.nl-cord:before{content:"";position:absolute;top:0;bottom:-40px;left:-30px;right:-30px}
.nl-cord:after{content:"";position:absolute;bottom:-13px;left:-7px;width:16px;height:23px;border-radius:8px 8px 5px 5px;background:linear-gradient(90deg,#8a7045,#f4d69a,#8a7045);box-shadow:0 2px 5px #0008;animation:nlKnob 2.8s ease-in-out infinite;transform-origin:50% 0}
@keyframes nlKnob{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.nl-hint{position:absolute;left:0;right:0;text-align:center;direction:rtl;pointer-events:none;z-index:6}
body.neon-login.nl-side .nl-hint{top:calc(50% + var(--nls) * 215px + 12px)}
body.neon-login.nl-stack .nl-hint{top:calc(var(--nlh) - 32px)}
.nl-hint span{display:inline-block;font-size:15px;font-weight:bold;color:var(--glow);white-space:nowrap;background:#0b1422cc;border:1px solid rgba(var(--glow-rgb),.45);border-radius:20px;padding:6px 14px;animation:nlHint 1.6s ease-in-out infinite;text-shadow:0 0 12px rgba(var(--glow-rgb),.6)}
@keyframes nlHint{0%,100%{opacity:.6;transform:translateY(0)}50%{opacity:1;transform:translateY(5px)}}
.nl-beam{position:absolute;top:190px;left:50%;width:380px;height:390px;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 0%,rgba(var(--glow-rgb),.33),rgba(var(--glow-rgb),.08) 42%,transparent 72%);clip-path:polygon(34% 0,66% 0,100% 100%,0 100%);opacity:0;transition:opacity .8s;pointer-events:none}
.nl-on .nl-shade{background:linear-gradient(145deg,#fff0bd,var(--glow) 55%,#6c461c);box-shadow:0 0 32px rgba(var(--glow-rgb),.7),inset 0 0 20px #fff9}
.nl-on .nl-bulb{background:#fff4c8;box-shadow:0 0 20px 12px rgba(var(--glow-rgb),.8)}
.nl-on .nl-beam{opacity:1}
@media(prefers-reduced-motion:reduce){.nl-fs,.nl-ambient:before,.nl-lamp-wrap,.nl-cord:after,.nl-hint span,body.neon-login #app .card:after{animation:none!important}}
@media(max-height:520px){
 body.neon-login.nl-side main#app{padding:14px 3vw}
 body.neon-login #app .card{padding:18px 22px 16px}
 body.neon-login #app .card h2{font-size:22px}
 body.neon-login #app .card label{margin:8px 0 5px}
 body.neon-login #app .card input{padding:9px 12px}
 body.neon-login #app .card .btn{margin-top:12px}
 .nl-brand img{width:44px}
}`;
  var st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var layer = null, on = false, ci = 0, timer = null;
  function setColor(i) {
    ci = i; var c = COLORS[i];
    document.body.style.setProperty("--glow", c[0]); document.body.style.setProperty("--glow-rgb", c[1]);
  }
  function lamp(v, rel) {
    on = v; document.body.classList.toggle("nl-on", v); if (v) document.body.classList.add("nl-open");
    var w = layer && layer.querySelector(".nl-lamp-wrap");
    if (w && rel) { w.classList.remove("nl-rel"); void w.offsetWidth; w.classList.add("nl-rel"); }
    var h = layer && layer.querySelector(".nl-hint span"); if (h) h.textContent = v ? "اسحب للإطفاء" : "⬇ اسحب الحبل لتسجيل الدخول";
  }
  function fit() {
    if (!document.body.classList.contains("neon-login")) return;
    var vw = window.innerWidth, vh = window.innerHeight;
    var side = (vw >= 900 && vh >= 500) || (vw > vh && vw >= 640 && vh >= 330);
    document.body.classList.toggle("nl-side", side);
    document.body.classList.toggle("nl-stack", !side);
    var s;
    if (side) { s = Math.min((vh - 70) / 470, (vw * 0.5 - 50) / 330); s = Math.max(0.4, Math.min(1.05, s)); }
    else { s = Math.min((vw - 30) / 330, (vh * 0.42) / 470); s = Math.max(0.42, Math.min(0.95, s)); document.body.style.setProperty("--nlh", Math.round(430 * s + 16) + "px"); }
    document.body.style.setProperty("--nls", s.toFixed(3));
  }
  function build() {
    layer = document.createElement("div"); layer.className = "nl-layer";
    var shapes = [["square", "#55d9ff", 30, 13, 0, 8, 19], ["diamond", "#b78cff", 22, 16, -4, 18, 72], ["circle", "#52e6a5", 13, 10, -2, 31, 15], ["square", "#ff5b91", 17, 14, -7, 43, 83], ["diamond", "#ffc45c", 34, 18, -5, 56, 12], ["circle", "#51cfff", 20, 12, -8, 72, 24], ["square", "#52e6a5", 25, 15, -3, 88, 68], ["diamond", "#ff5b91", 18, 11, -6, 78, 86], ["circle", "#ffc45c", 10, 9, -1, 5, 52], ["line", "#51cfff", 0, 17, -9, 62, 62], ["square", "#b78cff", 14, 12, -5, 94, 35], ["circle", "#ff5b91", 8, 8, -3, 38, 47]];
    layer.innerHTML = '<div class="nl-ambient" aria-hidden="true">' + shapes.map(function (s) { return '<i class="nl-fs ' + s[0] + '" style="--c:' + s[1] + ';--sz:' + s[2] + 'px;--dur:' + s[3] + 's;--delay:' + s[4] + 's;left:' + s[5] + '%;top:' + s[6] + '%"></i>'; }).join("") + '</div>' +
      '<div class="nl-lamp-side" aria-label="مصباح تفاعلي"><div class="nl-lamp-scale"><div class="nl-lamp-wrap"><div class="nl-beam"></div><div class="nl-head"><div class="nl-shade"></div><div class="nl-bulb"></div></div><div class="nl-neck"></div><div class="nl-joint"></div><div class="nl-base"></div><div class="nl-cord" title="اسحب الحبل لأسفل"></div></div></div><div class="nl-hint"><span>⬇ اسحب الحبل لتسجيل الدخول</span></div></div>';
    document.body.appendChild(layer);
    var cord = layer.querySelector(".nl-cord"), drag = false, sy = 0, pulled = 0, last = 0;
    function tog() { if (Date.now() - last < 350) return; last = Date.now(); lamp(!on, true); }
    cord.addEventListener("pointerdown", function (e) { drag = true; sy = e.clientY; pulled = 0; try { cord.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    window.addEventListener("pointermove", function (e) { if (!drag) return; pulled = Math.max(0, Math.min(95, e.clientY - sy)); cord.style.height = (100 + pulled) + "px"; if (pulled > 55) { drag = false; cord.style.height = ""; pulled = 0; tog(); } });
    window.addEventListener("pointerup", function () { if (!drag) return; drag = false; var p = pulled; cord.style.height = ""; pulled = 0; if (p > 28) tog(); });
    cord.addEventListener("click", tog);
    timer = setInterval(function () { if (!(window.NL && window.NL.frozen)) setColor((ci + 1) % COLORS.length); }, 3500);
    window.NL = { frozen: false, color: setColor };
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", function () { setTimeout(fit, 120); });
  }
  function brand(card) {
    if (card.querySelector(".nl-brand")) return;
    var d = document.createElement("div"); d.className = "nl-brand"; d.innerHTML = '<img src="logo.jpg" alt="نحن المتميزون"><div>NAHNU AL-MUTAMAYIZUN</div>';
    card.insertBefore(d, card.firstChild);
  }
  function enter() {
    var card = document.querySelector("#app .card"); if (!card) return;
    if (!document.body.classList.contains("neon-login")) {
      document.body.classList.add("neon-login");
      if (!layer) build(); else document.body.appendChild(layer);
      setColor(0); lamp(false);
      fit();
    }
    brand(card);
  }
  function leave() {
    if (!document.body.classList.contains("neon-login")) return;
    document.body.classList.remove("neon-login", "nl-on", "nl-open", "nl-side", "nl-stack"); on = false;
    document.body.style.removeProperty("--glow"); document.body.style.removeProperty("--glow-rgb");
    document.body.style.removeProperty("--nls"); document.body.style.removeProperty("--nlh");
    if (layer && layer.parentNode) layer.parentNode.removeChild(layer);
    if (timer) { clearInterval(timer); timer = null; layer = null; }
  }
  function check() {
    try { if (document.getElementById("ag") && document.getElementById("ap") && document.getElementById("ae")) enter(); else leave(); } catch (e) {}
  }
  function start() {
    var app = document.getElementById("app"); if (!app) return;
    new MutationObserver(check).observe(app, { childList: true, subtree: false });
    check();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
