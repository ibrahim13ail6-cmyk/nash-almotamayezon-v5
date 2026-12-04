/* ===== crops_videos.js: فيديوهات شرح المحاصيل (نظري) من Google Drive، محاضرات 2 إلى 14 ===== */
(function(){
if(window.__cropsVid||typeof FILES==="undefined"||typeof viewer!=="function")return;window.__cropsVid=1;
var V=[
 [2, "1BVv3-PpQ_DcWVUcAdP0eM_0tlpK35-Hi", "محاضرة 2 - بيئة المحاصيل"],
 [2, "18DWM0sySL_H5ndE77XjjLnXn2jcc_l9B", "إضافة محاضرة 2 - الضوء والحرارة"],
 [3, "1IioqO_GRs8OmH_tNzS4emEp3jNcPbByH", "محاضرة 3 - الرطوبة والمطر والرياح"],
 [3, "1uDoBdnRi5jVwo3OOD1LhoWScYKcar2or", "إضافة محاضرة 3 - الرطوبة والأمطار"],
 [4, "1hDIR3uL0lT07COhZ3FbnOxOjQMtnWQ3N", "محاضرة 4 - التربة وعوامل البيئة الأرضية"],
 [5, "1frPaNWrsfywftwzXKwzEL6TLKJBs0CbM", "محاضرة 5 - الحموضة والقلوية والملوحة"],
 [6, "1EF30_oVKcWk2LCYlHL7XmyH_G3599g2L", "محاضرة 6 - الميّة والأرض والنبات"],
 [7, "1Tkalyo93MsAkf81xkXDHqFD65sUMw6fl", "محاضرة 7 - احتياج المحاصيل للميّة"],
 [8, "1UeTmw5TtOQ-nJFQmDA0ILLgrSfE8WmzP", "محاضرة 8 - العوامل الحيوية"],
 [9, "1Y-i24poLsjSq5JZ_EiDUI2I1kb-5GeG0", "محاضرة 9 جزء 1 - العناصر الغذائية"],
 [9, "1bfQ5g75RLYGtPz7Uhi3AZ_IKRlN_nnS4", "محاضرة 9 جزء 2 - النيتروجين"],
 [9, "1L80paJfAvUUmhm3u5bvbvY4sUq9T-IK4", "محاضرة 9 جزء 3 - الفوسفور والبوتاسيوم"],
 [10, "1YtIbdv2MAlA4j9WjHluGcZ0reRB45y2i", "محاضرة 10 جزء 1 - إزهار المحاصيل"],
 [10, "1vy-u3_Bz5GCyXXRHfjerwDWKv5QrF0Re", "محاضرة 10 جزء 2 - الكفاءة الإنتاجية"],
 [11, "1PVuxwGlfhhoTG_21QU2OCx28KDd7FHcW", "محاضرة 11 - منظمات النمو"],
 [12, "1CorbwkFiruKEVt96OkwVndNkURtcrxEI", "محاضرة 12 - التكاثر وتحسين المحاصيل"],
 [13, "1Jt0wp99b32dDJfIfVBi9p3ufuY9w7fYE", "محاضرة 13 - التقاوي"],
 [14, "18u6MEH9DxZiN53LgU4wM6dDB7kK4JWmk", "محاضرة 14 جزء 1 - الحشائش"],
 [14, "1kW6dhQH_q3NFx7OKotenMtiJ6Vg2uSih", "محاضرة 14 جزء 2 - التركيب المحصولي"]];
V.forEach(function(v){var k="محاصيل|lec|vid|"+v[0];(FILES[k]=FILES[k]||[]);
 if(!FILES[k].some(function(o){return o.id==="crv-"+v[1].slice(0,10)}))FILES[k].push({id:"crv-"+v[1].slice(0,10),name:v[2],cdrive:v[1]})});
var v0=viewer;
viewer=function(f,back){
 if(f&&f.cdrive){var u="https://drive.google.com/file/d/"+f.cdrive;
  page('<h2>\u25b6\ufe0f '+esc(f.name)+'</h2><iframe src="'+u+'/preview" allow="autoplay; fullscreen" allowfullscreen loading="lazy" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000"></iframe><a class="opt" href="'+u+'/view" target="_blank" rel="noopener" style="margin-top:10px">\u2197\ufe0f \u0641\u062a\u062d \u0641\u064a Google Drive<small>\u0644\u0648 \u0644\u0645 \u064a\u0638\u0647\u0631 \u0627\u0644\u0641\u064a\u062f\u064a\u0648</small></a>',back);return}
 return v0.apply(this,arguments)};
})();
