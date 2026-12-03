/* ===== جولة التعرف على المنصة (tour.js): تظليل وسهم على كل جزء مع شرح مختصر وتفصيلي ===== */
(function(){
"use strict";
const KEY=()=>"tour_"+(typeof user!=="undefined"&&user?user:"guest");
const isDone=()=>{try{return localStorage.getItem(KEY())==="1"}catch(e){return false}};
function setDone(){try{localStorage.setItem(KEY(),"1")}catch(e){}
 try{if(typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID)db.doc("users/"+UID+"/roadmap/tour").set({done:true,at:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{})}catch(e){}}
const $=s=>document.querySelector(s);
const byText=(sel,t)=>Array.from(document.querySelectorAll(sel)).find(e=>e.textContent.indexOf(t)>-1);
const P=(t,d)=>`<p style="margin:0 0 8px">${t}</p>`;
const L=a=>`<ul style="margin:6px 0 0;padding:0 18px 0 0;line-height:1.9">${a.map(x=>`<li>${x}</li>`).join("")}</ul>`;
const SUBJ="نبات";
const STEPS=[
 {sel:()=>{const e=document.getElementById("cdD");return e&&e.parentElement.parentElement.parentElement},t:"العد التنازلي",s:"ده الوقت اللي فاضل على أول امتحان نظري يوم ٢٩ ديسمبر الساعة ٩:٣٠ الصبح.",d:P("بيعد بالأيام والساعات والدقايق والثواني لحد بداية الامتحانات النظرية.")+L(["بيتحدّث لوحده، مش محتاج تدوس على حاجة.","استخدمه تحس بالوقت وتظبط مذاكرتك على اللي فاضل."])},
 {sel:()=>$("#rmOpen"),t:"ابدأ خطتك",s:"خريطة ١٠ أيام بتمشّيك خطوة خطوة لحد ما تخلّص المنهج كله.",d:P("الخريطة بتقسّم المنهج على أيام وبترتبه بحيث العملي يخلص قبل النظري.")+L(["دوس الزر وجاوب ٤ أسئلة بسيطة (ساعات المذاكرة، تبدأ إمتى، أضعف المواد، وقتك المفضل).","هتلاقي خطوتك الجاية وزر «ابدأ» بيفتحها مباشرة.","لما تخلّص خطوة دوس «خلصت الخطوة» وخد نقاط.","تقدر تعدّل الخطة في أي وقت."])},
 {sel:()=>$("#waCard+div"),t:"نهاية الطريق",s:"الشريط ده بيقل كل يوم لحد نهاية الطريق، يفكّرك إن الوقت بيجري.",d:P("بيعرض الأيام المتبقية ونسبتها لحد نهاية الطريق يوم ٢٠ يناير.")+L(["كل ما الشريط يقصر، الوقت اللي فاضل بيقل.","ده تنبيه بصري يشجعك تمشي على خطتك."])},
 {sel:()=>$(".card>.grid"),t:"المواد",s:"دوس على أي مادة تلاقي كل محتواها جواها.",d:P("جوه كل مادة هتلاقي:")+L(["السكاشن: ملفات ومراجعات السكاشن.","المحاضرات: شرح وملخصات كل محاضرة.","الصور: صور وأشكال المادة.","المحتوى التفاعلي: أنشطة تتدرب بيها.","الاختبارات: اختبارات بتصحيح فوري وتفسير للإجابات."]),block:"start"},
 {sel:()=>byText(".grid .sub","ميد ترم"),t:"بنك أسئلة ميد ترم",s:"أسئلة على نمط الميد ترم تتدرب عليها.",d:P("بنك فيه أسئلة للمواد على نمط امتحان الميد ترم.")+L(["افتحه واختار المادة.","حل الأسئلة وشوف الإجابة والتفسير.","كرر على اللي غلطت فيه لحد ما يثبت."])},
 {sel:()=>byText(".grid .sub","المساعد"),t:"المساعد الذكي",s:"اسأله عن أي حاجة مش فاهمها في المنهج.",d:P("مساعد بيرد على أسئلتك في المواد.")+L(["اكتب سؤالك بالعربي.","اطلب منه يبسّط لك نقطة أو يديك مثال.","راجع إجابته مع ملفات المادة."])},
 {sel:()=>byText(".grid .sub","تصحيح"),t:"تصحيح مقالي",s:"اكتب إجابتك المقالية وخد تقييم عليها.",d:P("بتتدرب على الأسئلة المقالية.")+L(["اختار السؤال.","اكتب إجابتك.","هتشوف تقييم وملاحظات تحسّن بيها إجابتك."])},
 {sel:()=>$("#ch"),t:"تحدّي الأصحاب",s:"اتحدّى صحابك وشوف مين الأعلى.",d:P("بتتنافس مع أصحابك في أسئلة المنهج.")+L(["ضيف صاحبك بالكود.","ابدأوا تحدي وقارنوا النتايج.","ده بيخليك تذاكر وانت مستمتع."])},
 {sel:()=>$("#oralOpen"),t:"امتحان شفوي بالصوت",s:"اتدرب على الامتحان الشفوي بصوتك.",d:P("بتتدرب على الشفوي زي الامتحان الحقيقي.")+L(["اسمح للميكروفون لما المتصفح يطلب.","اسمع السؤال وجاوب بصوتك.","راجع أدائك واتدرب تاني."])},
 {sel:()=>$("#guideOpen"),t:"دليل الاستخدام",s:"شرح مكتوب لكل أجزاء المنصة.",d:P("لو عايز تقرأ إزاي تستخدم أي جزء، افتح الدليل.")},
 {sel:()=>$("#supOpen"),t:"الدعم الفني",s:"لو في مشكلة أو عندك اقتراح ابعتلنا من هنا.",d:P("بتبعت مشكلتك أو اقتراحك والفريق بيتابعه.")+L(["اكتب المشكلة بوضوح.","اذكر المادة أو الصفحة اللي فيها المشكلة."])},
 {sel:()=>$("#lbb"),t:"لوحة الأوائل ونقاطي",s:"ترتيبك ونقاطك بين الطلبة.",d:P("بتشوف نقاطك وترتيب الأوائل وبتحفّز نفسك.")},
 {sel:()=>$("#waCard"),t:"جروب الواتساب",s:"انضم عشان توصلك كل تحديثات المنصة.",d:P("أي إضافة جديدة أو تعديل بيتنزل في الجروب.")+L(["دوس «انضمام».","هيفتح لك الواتساب وانت تدخل الجروب."])},
 {go:()=>{try{subject(SUBJ)}catch(e){}},sel:()=>$(".list"),t:"جوه أي مادة",s:"تعالى نشوف شكل صفحة المادة، هنفتح «نبات» كمثال.",d:P("كل مادة بنفس التقسيم. دوس على أي بند يفتحلك محتواه."),noArrow:true},
 {sub:1,sel:()=>$(".list .opt:nth-child(1)"),t:"السكاشن",s:"ملفات السكاشن ومراجعاتها.",d:P("هنا ملفات كل سكشن، بملخصاتها، مرتبة بالأرقام.")},
 {sub:1,sel:()=>$(".list .opt:nth-child(2)"),t:"المحاضرات",s:"شرح وملخصات كل محاضرة.",d:P("اختار رقم المحاضرة وافتح الشرح.")+L(["ممكن تلاقي أكتر من ملف للمحاضرة.","ابدأ بالشرح وبعدين اختبر نفسك."])},
 {sub:1,sel:()=>$(".list .opt:nth-child(3)"),t:"الصور",s:"صور وأشكال المادة.",d:P("صور توضيحية تساعدك في الحفظ والمراجعة.")},
 {sub:1,sel:()=>$(".list .opt:nth-child(4)"),t:"المحتوى التفاعلي",s:"أنشطة تتدرب بيها بنفسك.",d:P("محتوى بتتفاعل معاه بدل ما تقرا بس.")},
 {sub:1,sel:()=>$(".list .opt:nth-child(5)"),t:"الاختبارات",s:"اختبارات بتصحيح فوري وتفسير.",d:P("حل الاختبار وشوف نتيجتك والتفسير.")+L(["بعد ما تخلّص تقدر تراجع الغلط.","علّم على السؤال للمراجعة لاحقًا."])}
];
let run=null;
function css(){if(document.getElementById("tourcss"))return;const s=document.createElement("style");s.id="tourcss";s.textContent=`
#tourBk{position:fixed;inset:0;z-index:99998;background:transparent}
#tourSp{position:fixed;z-index:99999;border-radius:16px;box-shadow:0 0 0 9999px rgba(6,22,16,.74),0 0 0 3px #fbbf24,0 0 22px 6px rgba(251,191,36,.55);transition:all .38s cubic-bezier(.4,0,.2,1);pointer-events:none}
#tourTip{position:fixed;z-index:100001;left:12px;right:12px;max-width:440px;margin:0 auto;background:var(--card,#fff);color:var(--ink,#14231b);border:2px solid var(--pri,#1b7f5c);border-radius:18px;padding:14px;box-shadow:0 12px 34px rgba(0,0,0,.4);transition:top .38s cubic-bezier(.4,0,.2,1),opacity .2s;direction:rtl}
#tourTip .ar{position:absolute;width:16px;height:16px;background:var(--card,#fff);border:2px solid var(--pri,#1b7f5c);transform:rotate(45deg)}
#tourTip h3{margin:0 0 6px;font-size:17px;color:var(--pri2,#0f5a41)}
#tourTip .tx{font-size:14px;line-height:1.8}
#tourTip .dots{display:flex;gap:4px;justify-content:center;margin:10px 0 2px;flex-wrap:wrap}
#tourTip .dots i{height:6px;width:6px;border-radius:99px;background:var(--line,#d5e2d9);transition:all .3s}
#tourTip .dots i.on{width:18px;background:var(--pri,#1b7f5c)}
#tourTip .dots i.pa{background:var(--pri,#1b7f5c);opacity:.5}
#tourTip .bt{display:flex;gap:8px;margin-top:10px}
#tourTip .bt button{flex:1;border-radius:12px;padding:11px 6px;font-size:15px;font-weight:bold;border:2px solid var(--pri,#1b7f5c);font-family:inherit}
#tourTip .ok{background:var(--pri,#1b7f5c);color:#fff}
#tourTip .no{background:none;color:var(--pri2,#0f5a41)}
#tourTip .sk{display:block;margin:8px auto 0;background:none;border:0;color:var(--mut,#5b6b62);font-size:12.5px;text-decoration:underline;font-family:inherit}
#tourDet{position:fixed;inset:0;z-index:100002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(6,22,16,.6);direction:rtl}
#tourDet>div{background:var(--card,#fff);color:var(--ink,#14231b);border-radius:20px;padding:18px;max-width:440px;width:100%;max-height:80vh;overflow:auto;border-top:5px solid var(--pri,#1b7f5c);box-shadow:0 12px 34px rgba(0,0,0,.4);font-size:14.5px;line-height:1.8}
#tourDet h3{margin:0 0 8px;color:var(--pri2,#0f5a41);font-size:18px}
#tourDet button{width:100%;margin-top:14px;background:var(--pri,#1b7f5c);color:#fff;border:0;border-radius:12px;padding:12px;font-size:16px;font-weight:bold;font-family:inherit}
#tourOpen{order:3}
`;document.head.appendChild(s)}
function vis(e){if(!e)return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4}
function start(){if(run)return;css();
 const steps=STEPS.filter(s=>s.go||s.sub||vis(s.sel()));
 if(!steps.length)return;
 run={i:0,steps};
 const bk=document.createElement("div");bk.id="tourBk";const sp=document.createElement("div");sp.id="tourSp";const tip=document.createElement("div");tip.id="tourTip";
 document.body.append(bk,sp,tip);run.bk=bk;run.sp=sp;run.tip=tip;
 run.ph=()=>place();window.addEventListener("resize",run.ph);window.addEventListener("scroll",run.ph,true);
 show(0)}
function stop(done){if(!run)return;window.removeEventListener("resize",run.ph);window.removeEventListener("scroll",run.ph,true);
 ["tourBk","tourSp","tourTip","tourDet"].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()});
 run=null;if(done){setDone()}
 try{const home=!!document.getElementById("rmOpen");if(!home&&typeof subjects==="function")subjects()}catch(e){}
 try{const b=document.getElementById("tourOpen");if(b)b.outerHTML=btn()}catch(e){}
 try{if(done)window.scrollTo({top:0,behavior:"smooth"})}catch(e){}}
async function show(i){if(!run)return;const st=run.steps[i];run.i=i;
 if(st.go){st.go();await new Promise(r=>setTimeout(r,350))}
 /* لو الهدف اختفى نتخطاه */
 let el=st.sel();if(!vis(el)&&!st.go){if(i<run.steps.length-1)return show(i+1);return stop(true)}
 el=st.sel();if(!el)return;
 const tall=el.getBoundingClientRect().height>innerHeight*.5;
 el.scrollIntoView({block:tall?"start":"center",behavior:"smooth"});
 const n=run.steps.length;
 run.tip.style.opacity="0";
 run.tip.innerHTML=`<div class="ar"></div><h3>${st.t} <span style="font-size:12px;color:var(--mut)">(${i+1}/${n})</span></h3><div class="tx">${st.s}</div><div class="dots">${run.steps.map((_,k)=>`<i class="${k===i?"on":k<i?"pa":""}"></i>`).join("")}</div><div class="bt"><button class="ok" id="tOk">${i===n-1?"خلصنا 🎉":"فهمت"}</button><button class="no" id="tNo">مش فاهم</button></div><button class="sk" id="tSk">تخطي الجولة</button>`;
 document.getElementById("tOk").onclick=()=>{i===n-1?stop(true):show(i+1)};
 document.getElementById("tNo").onclick=()=>detail(st);
 document.getElementById("tSk").onclick=()=>stop(false);
 setTimeout(()=>{place();run&&(run.tip.style.opacity="1")},520)}
function place(){if(!run)return;const st=run.steps[run.i],el=st.sel();if(!el)return;const r=el.getBoundingClientRect(),pad=6;
 const sp=run.sp;const t=Math.max(4,r.top-pad),l=Math.max(4,r.left-pad),w=Math.min(innerWidth-8,r.width+pad*2),h=Math.min(innerHeight-8,r.height+pad*2);
 sp.style.top=t+"px";sp.style.left=l+"px";sp.style.width=w+"px";sp.style.height=h+"px";
 const tip=run.tip,th=tip.offsetHeight,ar=tip.querySelector(".ar"),below=innerHeight-(t+h),above=t;
 let top,pos;
 if(below>=th+26){top=t+h+16;pos="up"}else if(above>=th+26){top=t-th-16;pos="down"}else{top=innerHeight-th-12;pos="none"}
 tip.style.top=top+"px";
 if(pos==="none"||st.noArrow){ar.style.display="none"}else{ar.style.display="block";const tl=tip.getBoundingClientRect().left,cx=Math.max(24,Math.min(tip.offsetWidth-24,l+w/2-tl));ar.style.left=(cx-8)+"px";if(pos==="up"){ar.style.top="-10px";ar.style.bottom="auto";ar.style.borderRight="0";ar.style.borderBottom="0";ar.style.borderLeft="2px solid var(--pri)";ar.style.borderTop="2px solid var(--pri)"}else{ar.style.bottom="-10px";ar.style.top="auto";ar.style.borderLeft="0";ar.style.borderTop="0";ar.style.borderRight="2px solid var(--pri)";ar.style.borderBottom="2px solid var(--pri)"}}}
function detail(st){const d=document.createElement("div");d.id="tourDet";d.innerHTML=`<div><h3>${st.t}</h3>${st.d}<button id="tBack">فهمت، كمّل</button></div>`;document.body.appendChild(d);
 document.getElementById("tBack").onclick=()=>{d.remove();place()}}
function btn(){return `<button id="tourOpen" onclick="typeof startTour==='function'&&startTour()" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px;border:2px solid var(--pri,#1b7f5c);border-radius:16px;background:var(--card,#fff);color:var(--pri2,#0f5a41);font-size:16px;font-weight:bold"><span style="font-size:20px">🎓</span>التعرف على المنصة${isDone()?' <small style="color:var(--mut);font-weight:normal">· ✓ تمت</small>':""}</button>`}
function syncCloud(){try{if(!isDone()&&typeof db!=="undefined"&&db&&typeof UID!=="undefined"&&UID)db.doc("users/"+UID+"/roadmap/tour").get().then(r=>{if(r.exists){try{localStorage.setItem(KEY(),"1")}catch(e){}const b=document.getElementById("tourOpen");if(b)b.outerHTML=btn()}}).catch(()=>{})}catch(e){}}
window.startTour=start;window.tourBtn=()=>{css();setTimeout(syncCloud,0);return btn()};window.TOUR_LOADED=true;
})();
