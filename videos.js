/* ===== فيديوهات الشرح (قناة يوتيوب) داخل المحاضرات ← فيديوهات الموجودة: الرقم يفتح الفيديو على يوتيوب مباشرة ===== */
(function(){
if(window.__vids||typeof FILES==="undefined"||typeof viewer!=="function")return;window.__vids=1;
var V={
"الكيمياء":[
["مقدمة في الكيمياء التحليلية (الجزء الأول) | التحليل الوصفي والتحليل الكمي وأهم الأدوات","blP2I2tFba8"],
["الكيمياء التحليلية (الجزء الثاني) | التركيزات والمولارية والعيارية وحل المسائل","EqpLpG6Ga6g"],
["الكيمياء التحليلية (الجزء الثالث) | النسب المئوية والمولالية والعيارية بالتفصيل","7p0KhozORkk"],
["التحليل الحجمي والأدلة (Indicators) من الصفر | كيمياء غير عضوية ج1","J95sGjfpk1k"],
["التحليل الحجمي والأدلة (Indicators) من الصفر | كيمياء غير عضوية ج2","67tKi6Jap74"],
["التحليل الحجمي والأدلة (Indicators) من الصفر | كيمياء غير عضوية ج3","R8iaCphwZmE"],
["التحليل الحجمي والأدلة (Indicators) من الصفر | كيمياء غير عضوية ج4","8L6fl6jWhYc"]],
"اقتصاد":[
["مفهوم الإنتاج وعناصره ودالة الإنتاج في الاقتصاد | شرح مبسط بالتفصيل","Ikp9m-ESyP4"],
["الإنتاج في الاقتصاد (الجزء الثاني) | قانون تناقص الغلة ومراحل الإنتاج الثلاثة بالتفصيل","LrOQWP448rg"],
["التكاليف في الاقتصاد (الجزء الثالث) | التكاليف الثابتة والمتغيرة والحدية بالتفصيل","OiqYYHakLVw"],
["استكمال التكاليف في الاقتصاد (الجزء 4) | العلاقة بين الإنتاج والتكاليف وحل المسائل","ncEqh0UTELU"]],
"حيوان زراعي":[
["دورة حياة الدودة الشريطية بالتفصيل | العائل الأساسي والوسيط وطرق العدوى","FogFPPZ2uXI"],
["رحلة الدودة الكبدية","ePhmfqoRWf4"],
["دودة الأرض: صديق الفلاح الخفي | التشريح ودورة الحياة والأهمية الزراعية","M3BmUyu7Mdg"],
["دودة الأرض ج1","l663ibaL4Ts"],
["دودة الأرض ج2","smMI-_XfnEo"],
["دودة الأرض ج3","u2GRMi-crrg"]]};

Object.keys(V).forEach(function(s){V[s].forEach(function(v,i){
 var n=6+i,k=s+"|lec|vid|"+n;
 if(FILES[k])return;
 FILES[k]=[{id:"yt-"+v[1],name:v[0],yt:"https://www.youtube.com/watch?v="+v[1]}]})});
var v0=viewer;
viewer=function(f,back){
 if(f&&f.yt){
  var w=null;try{w=window.open(f.yt,"_blank","noopener")}catch(e){}
  if(w)return;
  page('<h2>▶️ '+esc(f.name)+'</h2><a class="opt" href="'+f.yt+'" target="_blank" rel="noopener" style="text-decoration:none;color:var(--ink)"><span>▶️</span><span style="flex:1">فتح الفيديو على يوتيوب</span></a>',back);return}
 return v0.apply(this,arguments)};
})();
