/* ===== sources_sec.js: مكوّن مصادر السكاشن (عملي) لباقي المواد. البيانات: window.SRCSEC[مادة] = [[عنوان المجموعة, [[العنوان, الجهة, "ar"|"en", سطر عربي, الرابط, pdf(0|1)], ...]], ...] ===== */
(function(){
if(window.__srcSec||typeof numbers!=="function"||typeof page!=="function")return;window.__srcSec=1;
window.SRCSEC=window.SRCSEC||{};window.SRCLEC=window.SRCLEC||{};
var PAGES={"botany":"نبات","animal":"حيوان زراعي","chemistry":"الكيمياء","economics":"اقتصاد"};
var n0=numbers;
var chip=function(t,bg){return '<span style="display:inline-block;font-size:11px;padding:1px 8px;border-radius:99px;background:'+bg+';color:var(--ink);margin-inline-start:6px;font-weight:normal">'+t+'</span>'};
function render(title,G,back,extra){
 var h='<h2>\ud83d\udd17 '+title+'</h2><p class="msg" style="margin:0 0 6px">\u0645\u0635\u0627\u062f\u0631 \u062e\u0627\u0631\u062c\u064a\u0629 \u0644\u0644\u0642\u0631\u0627\u0621\u0629 \u0627\u0644\u0625\u0636\u0627\u0641\u064a\u0629 \u0641\u0642\u0637\u060c \u0645\u0634 \u062c\u0632\u0621 \u0645\u0646 \u0645\u0646\u0647\u062c \u0627\u0644\u0643\u0644\u064a\u0629. \u0627\u0644\u0631\u0648\u0627\u0628\u0637 \u0628\u062a\u0641\u062a\u062d \u0641\u064a \u062a\u0627\u0628 \u062c\u062f\u064a\u062f \u0639\u0644\u0649 \u0645\u0648\u0627\u0642\u0639\u0647\u0627 \u0627\u0644\u0623\u0635\u0644\u064a\u0629.</p>'+(extra||"");
 G.forEach(function(g){
  h+='<h3 style="margin:16px 0 6px;color:var(--pri)">'+esc(g[0])+'</h3><div class="list">';
  g[1].forEach(function(x){
   h+='<a class="opt" href="'+x[4]+'" target="_blank" rel="noopener" style="display:block;text-decoration:none;color:var(--ink)"><span style="display:block;font-weight:bold;line-height:1.5" dir="auto">'+esc(x[0])+'</span><span style="display:block;font-size:13px;color:var(--mut);margin-top:3px" dir="auto">'+esc(x[1])+' \u00b7 '+esc(x[3])+'</span><span style="display:block;margin-top:5px">'+chip(x[2]==="ar"?"\u0639\u0631\u0628\u064a":"\u0625\u0646\u062c\u0644\u064a\u0632\u064a","rgba(0,0,0,.07)")+(x[5]?chip("PDF","rgba(220,38,38,.15)"):"")+'</span></a>'});
  h+='</div>'});
 page(h,back)}
numbers=function(s,k,c){
 var a=arguments;
 if(c==="src"&&k==="sec"&&window.SRCSEC[s]&&window.SRCSEC[s].length)return render('\u0642\u0633\u0645 \u0645\u0635\u0627\u062f\u0631 \u0627\u0644\u0633\u0643\u0627\u0634\u0646 \u2013 '+esc(s),window.SRCSEC[s],function(){cats(s,k)});
 if(c==="src"&&k==="lec"&&window.SRCLEC[s]&&window.SRCLEC[s].length)return render('\u0642\u0633\u0645 \u0645\u0635\u0627\u062f\u0631 \u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0627\u062a \u2013 '+esc(s),window.SRCLEC[s],function(){cats(s,k)},'<button class="opt" id="srcPerLec" style="margin:0 0 4px"><span>\ud83d\udcda</span>\u0645\u0635\u0627\u062f\u0631 \u0643\u0644 \u0645\u062d\u0627\u0636\u0631\u0629 \u0639\u0644\u0649 \u062d\u062f\u0629</button>'),(function(){var b=document.getElementById("srcPerLec");if(b)b.onclick=function(){n0.apply(null,a)}})();
 return n0.apply(this,arguments)};
var subj=function(){var f=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");return PAGES[f]||null};
var want=function(){var m=/^#sources(-sec)?$/i.exec(location.hash||"");return m?(m[1]?"sec":"lec"):null};
var go=function(){var s=subj(),k=want();if(!s||!k)return false;var has=k==="sec"?window.SRCSEC[s]:window.SRCLEC[s];if(!has)return false;try{numbers(s,k,"src")}catch(e){}return true};
if(typeof subjects==="function"){var s0=subjects,jumped=false;
 subjects=function(){var r=s0.apply(this,arguments);if(!jumped&&go())jumped=true;return r};
 window.addEventListener("hashchange",go)}
})();
