/* تنبيه الامتحان: عدّل القيم هنا فقط. اترك time/duration فاضيين لو لسه مش محددين */
window.EXAM_ALERT=window.EXAM_ALERT||{
 on:true,
 title:"فيه امتحان مسابقة محاصيل",
 date:"السبت 5 ديسمبر",
 time:"من 7:00 مساءً إلى 12:00 منتصف الليل",
 duration:"مدة الامتحان 60 دقيقة",
 until:"2026-12-05T23:59:00+02:00" /* يختفي تلقائيا بعد هذا الوقت */
};
(function(){
 var C=window.EXAM_ALERT;if(!C||!C.on)return;
 try{if(C.until&&Date.now()>new Date(C.until).getTime())return}catch(e){}
 function examOn(){try{return !!window.__examOpen||!!document.getElementById("cp-sub")||!!document.querySelector(".cp-wm")}catch(e){return false}}
 function go(){
  if(examOn())return;
  if(document.getElementById("exa-ov"))return;
  var st=document.createElement("style");
  st.textContent="#exa-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:inherit}"+
  "#exa-ov .b{background:var(--card,#fff);color:var(--ink,#14231b);border:2px solid #dc2626;border-radius:22px;max-width:360px;width:100%;padding:22px 18px 18px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4);animation:exaIn .35s ease}"+
  "#exa-ov .ic{width:76px;height:76px;margin:-52px auto 10px;border-radius:50%;background:#dc2626;display:flex;align-items:center;justify-content:center;border:4px solid var(--card,#fff);animation:exaP 1.4s infinite}"+
  "#exa-ov h2{margin:6px 0;font-size:21px;line-height:1.5}#exa-ov p{margin:4px 0;color:var(--mut,#5b6b62);font-size:15px;font-weight:bold}"+
  "#exa-ov button.cl{background:transparent;color:var(--mut,#5b6b62);border:1px solid var(--line,#d5e2d9);margin-top:8px}#exa-ov button{margin-top:14px;width:100%;padding:12px;border:0;border-radius:12px;background:#dc2626;color:#fff;font-size:16px;font-weight:bold}"+
  "@keyframes exaIn{from{transform:scale(.88);opacity:0}to{transform:none;opacity:1}}@keyframes exaP{0%,100%{box-shadow:0 0 0 0 rgba(220,38,38,.55)}50%{box-shadow:0 0 0 14px rgba(220,38,38,0)}}";
  document.head.appendChild(st);
  var o=document.createElement("div");o.id="exa-ov";
  var lines=[C.date,C.time,C.duration].filter(Boolean).map(function(t){return"<p></p>"});
  o.innerHTML='<div class="b" role="alertdialog" aria-modal="true"><div class="ic"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></div><h2></h2>'+lines.join("")+'<button type="button" class="go">افتح المسابقات</button><button type="button" class="cl">إغلاق</button></div>';
  var h=o.querySelector("h2");h.textContent=C.title;
  var ps=o.querySelectorAll("p");[C.date,C.time,C.duration].filter(Boolean).forEach(function(t,i){ps[i].textContent=t});
  function close(){o.remove()}
  o.querySelector(".cl").onclick=close;o.querySelector(".go").onclick=function(){close();try{if(window.__comp&&window.__comp.open)window.__comp.open()}catch(e){}};o.addEventListener("click",function(e){if(e.target===o)close()});
  document.body.appendChild(o);
  var gt=setInterval(function(){if(examOn()){clearInterval(gt);close()}},1500);
 }
 if(document.body)setTimeout(go,600);else document.addEventListener("DOMContentLoaded",function(){setTimeout(go,600)})
})();
