/* ===== الكيمياء ← الأسئلة المقالية والمسائل (AGR 103): قائمة أسئلة، وعند الضغط على السؤال تظهر الإجابة النموذجية ===== */
/* تكبير الصورة: اضغط على الصورة لتفتح بحجم كبير قابل للتحريك */
window.__zoomImg=window.__zoomImg||function(src){
 var o=document.createElement("div");o.style.cssText="position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.88);display:flex;flex-direction:column";
 var t=document.createElement("button");t.type="button";t.textContent="✖ إغلاق";t.style.cssText="margin:8px;padding:10px;border:0;border-radius:10px;background:#fff;font-size:16px;font-weight:bold";
 var w=document.createElement("div");w.style.cssText="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:6px";
 var i=new Image();i.src=src;i.style.cssText="display:block;width:1100px;max-width:none;height:auto;background:#fff;margin:0 auto";
 w.appendChild(i);o.appendChild(t);o.appendChild(w);t.onclick=function(){o.remove()};document.body.appendChild(o)};
(function(){
var S="الكيمياء",D="chem_essay__";
var CH=[
["الفصل 1: البنية الإلكترونية والجدول الدوري",["1.18","1.23"]],
["الفصل 2: الروابط الكيميائية",["2.19","2.20"]],
["الفصل 3: التحليل الكهربائي وقانون فاراداي",["3.31","3.32","3.33","3.34"]],
["الفصل 4: الخلايا الجلفانية",["4.10"]],
["الفصل 5: المول والصيغ والحسابات الكيميائية",["5.67","5.68","5.69","5.70","5.71","5.72","5.73","5.74","5.75","5.76","5.77","5.78","5.79","5.80","5.81"]],
["الفصل 6: التركيزات",["6.57","6.58","6.59","6.60","6.61","6.62"]],
["الفصل 7: المحاليل المائية والمعايرات",["7.35"]],
["الفصل 8: موازنة المعادلات والأكسدة والاختزال",["8.5","8.6","8.7"]]];
var N=CH.reduce(function(a,c){return a+c[1].length},0);
function essay(){
 var h="";
 CH.forEach(function(c){
  h+='<p style="margin:16px 0 6px;font-weight:bold;color:var(--ink)">'+c[0]+' <small style="color:var(--mut);font-weight:normal">· '+c[1].length+' سؤال</small></p>';
  c[1].forEach(function(id){
   h+='<div class="essq" data-id="'+id+'" style="margin:0 0 10px"><button type="button" class="essb" style="display:block;width:100%;padding:0;border:1px solid #d9e0dc;border-radius:12px;background:#fff;cursor:pointer;overflow:hidden"><img loading="lazy" alt="سؤال '+id+'" src="'+D+'q'+id+'.jpg" style="display:block;width:100%;height:auto"><span class="esst" style="display:block;padding:6px 10px;font-size:13px;color:#1f6b4f;background:#f2f8f5;text-align:center">👆 اضغط لإظهار الإجابة النموذجية</span></button><div class="essa" style="display:none;margin-top:6px;border:1px solid #cfe3d8;border-radius:12px;overflow:hidden;background:#fff"></div></div>'});
 });
 page('<h2>✍️ الأسئلة المقالية والمسائل – '+S+'</h2><p style="color:var(--mut);margin:0">'+N+' سؤالًا (مسائل ومقالي). اضغط على السؤال لتظهر إجابته النموذجية، واضغط مرة أخرى لإخفائها. اضغط على صورة الإجابة لتكبيرها.</p>'+h,function(){subject(S)});
 app.querySelectorAll(".essq").forEach(function(q){
  var b=q.querySelector(".essb"),a=q.querySelector(".essa"),t=q.querySelector(".esst");
  b.onclick=function(){
   if(a.style.display==="none"){
    if(!a.firstChild){var im=new Image();im.alt="إجابة "+q.dataset.id;im.style.cssText="display:block;width:100%;height:auto";im.src=D+"a"+q.dataset.id+".jpg";im.onclick=function(){window.__zoomImg(im.src)};a.appendChild(im)}
    a.style.display="block";t.textContent="🙈 اضغط لإخفاء الإجابة"}
   else{a.style.display="none";t.textContent="👆 اضغط لإظهار الإجابة النموذجية"}}});
}
var orig=window.subject;
if(typeof orig!=="function")return;
window.subject=function(s){
 orig.apply(this,arguments);
 if(s!==S)return;
 var l=app.querySelector(".list");if(!l)return;
 var b=document.createElement("button");b.className="bk2";b.type="button";b.style.marginTop="12px";
 b.innerHTML='<span>✍️</span>الأسئلة المقالية والمسائل<small style="margin-right:auto;font-weight:normal;color:var(--mut)">'+N+' سؤال</small>';
 b.onclick=essay;l.parentNode.insertBefore(b,l.nextSibling)};
})();
