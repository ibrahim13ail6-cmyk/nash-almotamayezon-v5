/* ===== محاصيل ← الصور: صور الآلات والري من ملفات المادة (دروس عملية ومحاضرات القسم) منظمة حسب النوع — لا يعدّل أي محتوى موجود ===== */
(function(){
"use strict";
var G=[
{id:"till",name:"🚜 آلات الحرث وتجهيز الأرض",imgs:[["cr_till_01.jpg",290,207],["cr_till_03.jpg",489,243],["cr_till_04.jpg",420,322],["cr_till_05.jpg",760,570],["cr_till_06.jpg",760,570],["cr_till_07.jpg",484,310],["cr_till_08.jpg",460,307],["cr_till_09.jpg",640,480],["cr_till_10.jpg",720,508],["cr_till_11.jpg",400,401],["cr_till_12.jpg",760,427],["cr_till_13.jpg",640,432],["cr_till_14.jpg",351,352],["cr_till_15.jpg",562,342]]},
{id:"plant",name:"🌱 آلات الزراعة والتسميد",imgs:[["cr_plant_01.jpg",340,379],["cr_plant_02.jpg",300,188],["cr_plant_03.jpg",760,375],["cr_plant_04.jpg",458,253],["cr_plant_05.jpg",480,360],["cr_plant_06.jpg",480,360],["cr_plant_07.jpg",760,408],["cr_plant_08.jpg",275,193],["cr_plant_09.jpg",533,400]]},
{id:"irr",name:"💧 الري وأنظمته",imgs:[["cr_irr_01.jpg",445,337],["cr_irr_02.jpg",760,374],["cr_irr_03.jpg",760,572],["cr_irr_04.jpg",760,570],["cr_irr_05.jpg",760,561],["cr_irr_06.jpg",610,445]]},
{id:"diag",name:"✏️ رسوم توضيحية",imgs:[["cr_diag_01.jpg",437,415],["cr_diag_02.jpg",760,460],["cr_diag_03.jpg",643,458],["cr_diag_04.jpg",760,320],["cr_diag_05.jpg",387,354],["cr_diag_06.jpg",760,347],["cr_diag_07.jpg",615,216],["cr_diag_08.jpg",667,301],["cr_diag_09.jpg",760,230],["cr_diag_10.jpg",760,302],["cr_diag_11.jpg",760,321],["cr_diag_12.jpg",760,246],["cr_diag_13.jpg",760,339],["cr_diag_14.jpg",760,393],["cr_diag_15.jpg",309,262],["cr_diag_16.jpg",266,279],["cr_diag_17.jpg",760,252],["cr_diag_18.jpg",760,396],["cr_diag_19.jpg",736,285],["cr_diag_20.jpg",760,408],["cr_diag_21.jpg",760,387],["cr_diag_22.jpg",760,379],["cr_diag_23.jpg",760,403],["cr_diag_24.jpg",436,180],["cr_diag_25.jpg",739,263],["cr_diag_26.jpg",760,344],["cr_diag_27.jpg",760,445]]},
];
function partsOf(g){return g.imgs.map(function(x){return{u:x[0],W:x[1],H:x[2],y:0,h:x[2]}})}
function gal(s,g){
 const L=partsOf(g);
 page(`<h2>${g.name} – ${esc(s)}</h2><p class="msg" style="margin:0">اضغط على الصورة لتكبيرها.</p><div class="msg" id="ms"></div><div class="gal">${L.map((x,i)=>`<div class="t"><div class="part" style="padding-bottom:${(x.h/x.W*100).toFixed(3)}%"><img loading="lazy" alt="" src="${x.u}" style="transform:translateY(-${(x.y/x.H*100).toFixed(4)}%)"></div><div class="cp"><span>صورة ${i+1}</span><button data-i="${i}">⬇️ تحميل</button></div></div>`).join("")}</div>`,()=>imgNums(s));
 app.querySelectorAll(".t .part").forEach(e=>e.onclick=()=>e.parentNode.classList.toggle("big"));
 app.querySelectorAll(".t button").forEach(b=>b.onclick=()=>dl(document.getElementById("ms"),"محاصيل_"+g.id+"_صورة"+(+b.dataset.i+1)+".jpg",async()=>{
  const x=L[+b.dataset.i],bm=await createImageBitmap(await (await fetch(x.u)).blob()),cv=document.createElement("canvas");cv.width=x.W;cv.height=x.h;
  cv.getContext("2d").drawImage(bm,0,x.y,x.W,x.h,0,0,x.W,x.h);return await new Promise(r=>cv.toBlob(r,"image/jpeg",.92))}));
}
function nums(s){
 page(`<h2>🖼️ الصور – ${esc(s)}</h2><p style="color:var(--mut);margin:0">صور الآلات الزراعية والري من ملفات المادة، مرتبة حسب النوع — اضغط أي مجموعة ثم أي صورة لتكبيرها أو تحميلها.</p><div class="list">${G.map(g=>`<button class="opt">${g.name}<small>${g.imgs.length} صورة ✓</small></button>`).join("")}</div>`,()=>subject(s));
 btns(G,"opt",g=>gal(s,g));
}
const _imgNums=window.imgNums;
window.imgNums=function(s){if(s==="محاصيل")return nums(s);return _imgNums(s)};
})();