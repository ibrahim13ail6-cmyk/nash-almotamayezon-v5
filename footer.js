/* من نحن والفريق: زرار في آخر الرئيسية يفتح صفحة داخل المنصة */
(function(){
if(typeof subjects!=="function"||typeof page!=="function")return;
var st=document.createElement("style");
st.textContent=".ft{text-align:right}.ft h3{margin:0 0 6px;font-size:17px;color:var(--ink)}.ft ul.fl{margin:0 0 10px;padding:0 18px 0 0;font-size:14px;line-height:1.9;color:var(--mut)}.ft ul.fl b{color:var(--ink)}.ft p{margin:0 0 10px;line-height:1.9;font-size:14px;color:var(--mut)}.ft .yt{display:flex;align-items:center;justify-content:center;gap:8px;margin:14px 0;padding:12px 14px;border-radius:12px;background:var(--pri);color:#fff;font-weight:700;font-size:15px;text-decoration:none}.ft .yt:active{background:var(--pri2)}.ft .tm{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin:10px 0 4px}.ft .mb{flex:0 1 280px}.ft .mb{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:12px 10px;text-align:center}.ft .mb.ph{border-style:dashed;opacity:.75}.ft .av{width:84px;height:84px;object-fit:cover;border-radius:50%;margin:0 auto 8px;display:block;border:3px solid var(--pri);background:var(--bg)}.ft .mb b{display:block;color:var(--ink);font-size:14px}.ft .mb small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.ft .cp{text-align:center;margin-top:14px;padding-top:10px;border-top:1px solid var(--line);font-size:13px}";
document.head.appendChild(st);
function about(){
 page('<div class="ft"><h3>من نحن والفريق</h3><p><b>نحن المتميزون</b> منصة تعليمية لطلاب كلية الزراعة، الفرقة الأولى. جمعنا في مكان واحد كل اللي محتاجه عشان تذاكر وتراجع وتختبر نفسك من موبايلك، بدل ما تدوّر على الملفات والروابط في أكتر من مكان.</p>'
+'<h3>إيه اللي هتلاقيه في المنصة؟</h3>'
+'<ul class="fl"><li><b>المواد:</b> اقتصاد، حاسب آلي، حيوان زراعي، رياضة عامة، نبات، الكيمياء، ومحاصيل.</li>'
+'<li><b>المحاضرات والسكاشن:</b> ملفات PDF وفيديوهات شرح ومصادر خارجية لكل محاضرة، مع صور المحاضرة.</li>'
+'<li><b>المحتوى التفاعلي:</b> بطاقات حفظ وتدريب سريع على كل محاضرة.</li>'
+'<li><b>الاختبارات:</b> اختبارات لكل محاضرة واختبارات شاملة، بتصحيح فوري.</li>'
+'<li><b>بنك أسئلة ميد ترم:</b> أسئلة للمراجعة قبل امتحان منتصف الترم.</li>'
+'<li><b>تصحيح المقالي:</b> تصحيح تقريبي للإجابات المقالية بالذكاء الاصطناعي.</li>'
+'<li><b>تحدّي الأصحاب:</b> اعمل تحدّي وشارك كوده مع زمايلك.</li>'
+'<li><b>تنظيم الوقت:</b> مخطط ومؤقت مذاكرة وخطة الأيام السبعة.</li>'
+'<li><b>تابع مستواك:</b> لوحة الأوائل وإحصائياتك وتقرير بنقاط الضعف.</li>'
+'<li><b>الدعم:</b> دليل استخدام ودعم فني وجروب واتساب لتحديثات المنصة.</li></ul>'
+'<h3>رسالتنا</h3>'
+'<p>نهدف إلى تبسيط المذاكرة على طالب الزراعة: محتوى منظم وتدريب مستمر ومتابعة لمستواك، وفي متناول إيدك. المنصة بتتطور باستمرار، وبنضيف محتوى جديد مع الوقت.</p>'
+'<h3>فريق المنصة</h3>'
+'<div class="tm"><div class="mb"><img class="av" src="owner.jpg" alt="إبراهيم علي السيد" width="84" height="84" loading="lazy"><b>إبراهيم علي السيد</b><small>صاحب المنصة، المسؤول عن تطويرها وتحديثها وعمل الفيديوهات</small></div><div class="mb"><img class="av" src="member2.jpg" alt="أحمد إبراهيم جمعة" width="84" height="84" loading="lazy"><b>أحمد إبراهيم جمعة</b><small>المسؤول عن عمل الفيديوهات والملخصات</small></div><div class="mb"><img class="av" src="member3c.jpg" alt="أحمد جاسر عبد الرحمن" width="84" height="84" loading="lazy"><b>أحمد جاسر عبد الرحمن</b><small>المسؤول عن عمل الفيديوهات والملخصات</small></div></div>'
+'<a class="yt" href="https://youtube.com/@ibrahimali-f2o5z" target="_blank" rel="noopener">▶ تابع قناتنا على يوتيوب</a>'
+'</div>',function(){subjects()});
}
var orig=subjects;
subjects=function(){
 orig.apply(this,arguments);
 var c=document.querySelector("#app .card");if(!c||document.getElementById("aboutOpen"))return;
 var w=document.createElement("div");w.style.cssText="margin-top:16px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--bg)";var t=document.createElement("div");t.textContent="تواصل معنا";t.style.cssText="text-align:center;font-weight:bold;font-size:15px;color:var(--ink);margin-bottom:2px";var r=document.createElement("div");r.style.cssText="display:flex;flex-wrap:wrap;gap:8px";r.id="contactRow";
 var b=document.createElement("button");b.className="bk2";b.id="aboutOpen";b.style.cssText="flex:1 1 140px;margin:10px 0 0;min-width:0;width:auto";
 b.innerHTML="<span>ℹ️</span>من نحن";b.onclick=about;
 var y=document.createElement("a");y.className="bk2";y.id="ytOpen";y.href="https://youtube.com/@ibrahimali-f2o5z";y.target="_blank";y.rel="noopener";y.style.cssText="flex:1 1 140px;margin:10px 0 0;min-width:0;width:auto;text-decoration:none;color:inherit;font:inherit;font-weight:700";
 y.innerHTML="<span>▶️</span>قناتنا يوتيوب";
 r.appendChild(b);r.appendChild(y);w.appendChild(t);w.appendChild(r);c.appendChild(w);
};
})();
