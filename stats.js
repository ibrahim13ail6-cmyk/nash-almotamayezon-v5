/* ===== stats.js — إحصائيات الطالب: تقرير شامل + نقاط الضعف + ما يركّز عليه في كل مادة ===== */
(function(){
"use strict";
const SK=()=>"agri_stats_"+((typeof UID!=="undefined"&&UID)||"guest");
const LV=/^\[(مبتدئ|متوسط|صعب)\]\s*/;
const AR=n=>Number(n).toLocaleString("ar-EG");
const E=s=>typeof esc==="function"?esc(s):String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function loadS(){try{return Object.assign({miss:{},hist:[],lv:{}},JSON.parse(localStorage.getItem(SK())||"{}"))}catch(e){return{miss:{},hist:[],lv:{}}}}
function saveS(o){try{localStorage.setItem(SK(),JSON.stringify(o))}catch(e){}}

/* ---------- تسجيل كل محاولة (تفاصيل كل سؤال) ---------- */
function record(s,qz,items,ans){
 try{const S=loadS(),t=Date.now(),title=String(qz[0]);let sc=0;
  const L=S.lv[s]=S.lv[s]||{},M=S.miss[s]=S.miss[s]||[];
  items.forEach((it,i)=>{const ok=ans[i]>=0&&!!it.o[ans[i]][1];if(ok)sc++;
   const m=LV.exec(it.q);if(m){const a=L[m[1]]=L[m[1]]||[0,0];a[ok?0:1]++}
   const ix=M.findIndex(x=>x.q===it.q);
   if(ok){if(ix>=0){M[ix].r++;M[ix].c=(M[ix].c||0)+1;if(M[ix].c>=2)M.splice(ix,1)}}
   else{const cor=it.o.find(o=>o[1])[0],wr=it.o.filter(o=>!o[1]).map(o=>o[0]);
    if(ix>=0){M[ix].w++;M[ix].c=0;M[ix].t=t}else M.push({q:it.q,o:[cor].concat(wr),w:1,r:0,c:0,u:title,t})}});
  M.sort((a,b)=>b.t-a.t);if(M.length>60)M.length=60;
  S.hist.push({s,u:title,sc,n:items.length,t});if(S.hist.length>400)S.hist=S.hist.slice(-400);
  saveS(S)}catch(e){}}
if(typeof result==="function"){const _r=result;result=function(s,qz,items,ans){record(s,qz,items,ans);return _r.apply(this,arguments)}}

/* ---------- جلب السجل السحابي (إن وُجد) ---------- */
async function cloudHist(){
 try{if(typeof db==="undefined"||!db||typeof UID==="undefined"||!UID)return null;
  const sn=await Promise.race([db.collection("users/"+UID+"/attempts").get(),new Promise((_,r)=>setTimeout(()=>r(0),6000))]);
  const a=[];sn.forEach(x=>{const d=x.data();a.push({s:d.subject,u:d.quiz,sc:+d.score||0,n:+d.total||0,t:d.at&&d.at.toMillis?d.at.toMillis():(+d.at||0)})});return a}catch(e){return null}}

/* ---------- التحليل ---------- */
const DR="🎯";
function analyze(hist,S){
 const subs=(typeof SUBJECTS!=="undefined"?SUBJECTS:[]);
 return subs.map(sb=>{const s=sb[0],H=hist.filter(h=>h.s===s&&h.n>0).sort((a,b)=>a.t-b.t);
  const real=H.filter(h=>String(h.u).indexOf(DR)!==0);
  const sc=H.reduce((a,h)=>a+h.sc,0),n=H.reduce((a,h)=>a+h.n,0),pct=n?sc/n:null;
  const rate=h=>h.sc/h.n,avg=a=>a.length?a.reduce((x,h)=>x+rate(h),0)/a.length:null;
  const last3=avg(H.slice(-3)),prev=avg(H.slice(-6,-3)),trend=(last3!=null&&prev!=null)?last3-prev:null;
  const U={};real.forEach(h=>{const u=U[h.u]=U[h.u]||{u:h.u,sc:0,n:0,k:0};u.sc+=h.sc;u.n+=h.n;u.k++});
  const units=Object.values(U).map(u=>({u:u.u,pct:u.sc/u.n,k:u.k})).sort((a,b)=>a.pct-b.pct);
  const weakUnits=units.filter(u=>u.pct<.7).slice(0,3);
  const titles=((typeof QUIZZES!=="undefined"&&QUIZZES[s])||[]).map(q=>String(q[0]));
  const untried=titles.filter(t=>!U[t]);
  const lv=S.lv[s]||{};let lvWeak=null;
  ["مبتدئ","متوسط","صعب"].forEach(k=>{const v=lv[k];if(v&&v[0]+v[1]>=4){const p=v[0]/(v[0]+v[1]);if(p<.7&&(!lvWeak||p<lvWeak.p))lvWeak={k,p}}});
  const miss=(S.miss[s]||[]).filter(m=>m.w>m.r||m.c<2).sort((a,b)=>(b.w-b.r)-(a.w-a.r)||b.t-a.t);
  return{s,ic:sb[1],cnt:H.length,pct,best:H.length?Math.max(...H.map(rate)):null,last:H.length?rate(H[H.length-1]):null,trend,units,weakUnits,untried,total:titles.length,done:titles.length-untried.length,lvWeak,lv,miss}})}
const band=p=>p==null?{c:"#94a3b8",t:"لم تبدأ",e:"⚪"}:p>=.8?{c:"#16a34a",t:"قوي",e:"🟢"}:p>=.6?{c:"#d97706",t:"متوسط",e:"🟡"}:{c:"#dc2626",t:"يحتاج تركيز",e:"🔴"};
const pc=p=>Math.round(p*100)+"٪";
function advise(a){const o=[];
 if(!a.cnt)return["لم تبدأ هذه المادة بعد — ابدأ بأول اختبار فيها ثم ارجع هنا لتحصل على تقريرك."];
 if(a.pct<.6)o.push("مستواك العام في المادة يحتاج دعمًا: راجع المحاضرات أولًا ثم أعد الاختبارات.");
 a.weakUnits.forEach(u=>o.push("ركّز على «"+u.u.replace(/\s*\(.*?\)\s*$/,"")+"» — نسبتك فيها "+pc(u.pct)));
 if(a.lvWeak)o.push("أخطاؤك أكثر في الأسئلة «"+a.lvWeak.k+"» (نسبة صوابك "+pc(a.lvWeak.p)+")"+(a.lvWeak.k==="مبتدئ"?" — ثبّت الأساسيات أولًا.":"."));
 if(a.miss.length)o.push("لديك "+AR(a.miss.length)+" سؤال تكرر فيه الخطأ — اضغط «تدريب نقاط ضعفي».");
 if(a.untried.length)o.push("لم تجرّب بعد: "+a.untried.slice(0,2).map(t=>"«"+t.replace(/\s*\(.*?\)\s*$/,"")+"»").join(" ، ")+(a.untried.length>2?" وغيرها ("+AR(a.untried.length)+")":""));
 if(a.trend!=null&&a.trend<-.05)o.push("تنبيه: أداؤك في آخر المحاولات أقل من السابق — خذ مراجعة سريعة.");
 if(!o.length)o.push("ممتاز! حافظ على مستواك وجرّب الاختبارات الأصعب.");return o}

/* ---------- الأنماط ---------- */
const css=`
.stp{--acc:#6d1f2c;--cream:#f7f2e7;--w:#fff;--ln:#e6dfd2;--ink:#1b1a17;--mut:#7c7568;--ok:#2f7d5b;--bad:#b03a3a;
 background:var(--cream);color:var(--ink);margin:-18px;padding:16px;border-radius:18px;animation:stIn .45s both}
@media(max-width:640px){.stp{margin:-14px;padding:12px}}
.stp *{box-sizing:border-box}
.stp .dhero{background:var(--acc);color:#fdf6ea;border-radius:22px;padding:18px;display:flex;gap:16px;align-items:center;justify-content:space-between;box-shadow:0 12px 28px rgba(109,31,44,.16)}
.stp .dpill{display:inline-block;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.24);color:#f7e9d7;border-radius:99px;padding:5px 10px;font-weight:800}
.stp .dhero h3{margin:10px 0 4px;font-size:22px;color:#fff;font-weight:800;line-height:1.25}
.stp .dhero p{margin:0;font-size:12.5px;color:rgba(255,255,255,.78);line-height:1.7}
.stp .dring{position:relative;flex:none;width:104px;height:104px}
.stp .dring svg{width:100%;height:100%;transform:rotate(-90deg)}
.stp .dring circle{fill:none;stroke-width:8;stroke-linecap:round}
.stp .dring .bg{stroke:rgba(255,255,255,.22)}
.stp .dring .fg{stroke:#f0d9a8;stroke-dasharray:264;stroke-dashoffset:264;transition:stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)}
.stp .dring b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:800;color:#fff}
.stp .dbtns{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.stp .dbtn{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;border-radius:99px;padding:9px 14px;font-size:13px;font-weight:800;cursor:pointer}
.stp .dbtn.solid{background:#f7f2e7;color:var(--acc);border-color:#f7f2e7}
@media(max-width:430px){.stp .dhero{padding:16px;gap:12px}.stp .dhero h3{font-size:19px}.stp .dhero p{font-size:12px}.stp .dring{width:86px;height:86px}.stp .dring b{font-size:18px}.stp .dbtn{font-size:12px;padding:8px 12px}.stp .dpill{font-size:11px}}
.stp .dstats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:14px 0}
@media(max-width:900px){.stp .dstats{grid-template-columns:1fr 1fr}}
.stp .dstat{background:var(--w);border:1px solid var(--ln);border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:6px;min-height:136px}
.stp .dstat .di{width:28px;height:28px;border-radius:9px;background:rgba(109,31,44,.08);display:flex;align-items:center;justify-content:center;color:var(--acc)}
.stp .dstat .di svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.stp .dlab{font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);font-weight:800}
.stp .dnum{font-size:27px;font-weight:800;line-height:1;letter-spacing:-.01em}
.stp .dchip{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;color:var(--ok);background:rgba(47,125,91,.1);border-radius:99px;padding:3px 8px;width:max-content}
.stp .dchip.neu{color:var(--mut);background:rgba(0,0,0,.05)}
.stp .dcap{font-size:11.5px;color:var(--mut);line-height:1.5}
.stp .dspark{margin-top:auto;width:100%;height:26px;display:block}
.stp .dspark polyline{fill:none;stroke:var(--acc);stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round;opacity:.7;vector-effect:non-scaling-stroke}
.stp .dchart{background:var(--w);border:1px solid var(--ln);border-radius:20px;padding:16px;margin:0 0 14px}
.stp .dchart h4{margin:0;font-size:15px;font-weight:800}
.stp .dchart .dsub{font-size:11.5px;color:var(--mut);margin:3px 0 14px}
.stp .dbars{display:flex;align-items:flex-end;gap:6px;height:112px;position:relative;border-bottom:1px solid var(--ln);padding-bottom:2px}
.stp .dbar{flex:1;height:100%;display:flex;align-items:flex-end}
.stp .dbar i{display:block;width:100%;background:rgba(109,31,44,.16);border-radius:6px 6px 0 0;height:var(--h);min-height:3px}
.stp .dbar.last i{background:var(--acc)}
.stp .dlegend{display:flex;justify-content:space-between;font-size:10.5px;color:var(--mut);margin-top:6px}
.stp .stsec{margin:16px 0 8px;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.stp .stpr{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;margin-bottom:8px;border-radius:16px;border:1px solid var(--ln);background:var(--w);font-size:13.5px;line-height:1.65}
.stp .stpr i{flex:none;font-style:normal;width:22px;height:22px;border-radius:50%;background:rgba(109,31,44,.08);display:flex;align-items:center;justify-content:center;font-size:11px}
.stp .sts{border:1px solid var(--ln);border-radius:18px;margin-bottom:10px;background:var(--w);overflow:hidden}
.stp .sth{display:flex;align-items:center;gap:10px;width:100%;padding:14px;border:0;background:none;text-align:right;font-size:15px;font-weight:800;color:var(--ink);cursor:pointer}
.stp .sth .ic{flex:none;width:30px;height:30px;border-radius:50%;background:rgba(109,31,44,.08);color:var(--acc);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800}
.stp .sth .chip{font-size:10.5px;font-weight:800;color:#fff;border-radius:99px;padding:3px 8px}
.stp .sth .pp{margin-right:auto;font-size:14px;font-weight:800}
.stp .sth .ar{color:var(--mut);font-size:14px}
.stp .sts.open .sth .ar{transform:rotate(-90deg)}
.stp .stbar{height:6px;background:rgba(0,0,0,.06);margin:0 14px}
.stp .stbar b{display:block;height:100%;width:0;border-radius:99px;transition:width 1.1s cubic-bezier(.2,.8,.2,1)}
.stp .stbd{display:none;padding:12px 14px 16px}
.stp .sts.open .stbd{display:block}
.stp .stbd h4{margin:10px 0 6px;font-size:12px;letter-spacing:.05em;text-transform:uppercase;color:var(--mut)}
.stp .stbd ul{margin:0;padding:0 18px 0 0;font-size:13.5px;line-height:1.85}
.stp .mq{background:#fdf6f6;border:1px solid #f0dcdc;border-radius:12px;padding:10px;margin:6px 0;font-size:13px;line-height:1.6}
.stp .bt{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;padding:11px 14px;border-radius:99px;border:1px solid var(--acc);background:var(--acc);color:#fff;font-size:13.5px;font-weight:800;cursor:pointer}
.stp .bt.alt{background:transparent;color:var(--acc)}
.stp .msg{font-size:13px;color:var(--mut);text-align:center}
.stp .dplan{display:flex;gap:10px;align-items:flex-start;background:var(--w);border:1px solid var(--ln);border-radius:16px;padding:12px 14px;margin-bottom:8px}
.stp .dplan>i{flex:none;font-style:normal;width:24px;height:24px;border-radius:50%;background:var(--acc);color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800}
.stp .dplan .dpbody{flex:1;min-width:0}
.stp .dplan span{display:block;font-size:13.5px;line-height:1.65}
.stp .dplbtn{margin-top:9px;border:0;background:var(--acc);color:#fff;border-radius:99px;padding:8px 16px;font-size:12.5px;font-weight:800;cursor:pointer}
.stp .dtodo{background:var(--w);border:1px solid var(--ln);border-radius:18px;padding:4px 14px;margin-bottom:8px}
.stp .dtrow{padding:12px 0;border-bottom:1px solid var(--ln)}
.stp .dtrow:last-child{border-bottom:0}
.stp .dth{display:flex;align-items:center;gap:8px;font-weight:800;font-size:14px;margin-bottom:4px}
.stp .dtchip{font-size:10.5px;font-weight:800;border-radius:99px;padding:2px 8px;background:rgba(109,31,44,.1);color:var(--acc)}
.stp .dtchip.none{background:rgba(0,0,0,.06);color:var(--mut)}
.stp .dtm{font-size:12.5px;color:var(--mut);line-height:1.7}
.stp .dtb{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.stp .dtb button{border:1px solid var(--acc);background:var(--acc);color:#fff;border-radius:99px;padding:7px 14px;font-size:12.5px;font-weight:800;cursor:pointer}
.stp .dtb button.ghost{background:transparent;color:var(--acc)}
@keyframes stIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes stUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
`;
function inject(){if(document.getElementById("stcss"))return;const s=document.createElement("style");s.id="stcss";s.textContent=css;document.head.appendChild(s)}

/* ---------- نص التقرير (PDF) ---------- */
function pdfLines(A,tot){
 const L=[["كلية الزراعة – نحن المتميزون",40,1,"#0f5a41"],["تقرير الأداء الشامل",34,1],["اسم الطالب: "+(typeof user!=="undefined"?user:""),30,1],["التاريخ: "+new Date().toLocaleDateString("ar-EG"),26,0,"#555"],["",12],
 ["المتوسط العام: "+(tot.pct==null?"—":pc(tot.pct))+"  ·  عدد المحاولات: "+AR(tot.cnt)+"  ·  تغطية الاختبارات: "+pc(tot.cov),30,1,"#c2410c"],["",14]];
 A.forEach(a=>{const b=band(a.pct);L.push([a.ic+" "+a.s+" — "+(a.pct==null?"لم تبدأ":pc(a.pct)+" ("+b.t+")"),32,1,a.pct==null?"#555":a.pct>=.8?"#15803d":a.pct>=.6?"#b45309":"#b91c1c"]);
  advise(a).forEach(t=>L.push(["• "+t,26,0,"#111",30]));
  a.miss.slice(0,3).forEach(m=>L.push(["سؤال للمراجعة: "+m.q,24,0,"#b91c1c",40],["الإجابة الصحيحة: "+m.o[0],24,1,"#15803d",60]));L.push(["",14])});
 return L}

/* ---------- الصفحة ---------- */
async function openStats(){
 inject();
 page('<div class="empty">جاري إعداد تقريرك…</div>',subjects);
 const S=loadS(),ch=await cloudHist(),hist=(ch&&ch.length?ch:S.hist);
 const A=analyze(hist,S),started=A.filter(a=>a.cnt),tot=hist.reduce((o,h)=>(o.sc+=h.sc,o.n+=h.n,o),{sc:0,n:0});
 const T={pct:tot.n?tot.sc/tot.n:null,cnt:hist.filter(h=>h.n>0).length,cov:(()=>{const d=A.reduce((x,a)=>x+a.done,0),t=A.reduce((x,a)=>x+a.total,0);return t?d/t:0})()};
 let mins=0,pts=0;try{const ss=ld("agri_sess","[]");mins=ss.reduce((x,y)=>x+(y.m||0),0);pts=ss.reduce((x,y)=>x+(y.p||0),0)}catch(e){}
 let std=null;try{if(typeof window.studyReport==="function")std=await window.studyReport()}catch(e){}
 const fmtT=window.studyFmt||(x=>Math.round(x/60)+" دقيقة");
 const studyRows=std?SUBJECTS.filter(sb=>std.per[sb[0]]).map(sb=>`<li>${sb[1]} ${E(sb[0])} — <b>${E(fmtT(std.per[sb[0]]))}</b></li>`):[];
 const todayTot=std?Object.keys(std.day).reduce((a,k)=>a+std.day[k],0):0;
 const studyHtml=std?`<div class="stsec">⏱️ وقت المذاكرة على المنصة (تلقائي)</div><div class="sts open"><div style="padding:12px">
  <ul style="margin:0;padding:0 18px 0 0;font-size:14.5px;line-height:1.9"><li><b>الإجمالي: ${E(fmtT(std.tot))}</b>${todayTot?" · النهارده: "+E(fmtT(todayTot)):""}</li>${studyRows.join("")}</ul>
  ${std.tot?"":'<p style="color:var(--mut);font-size:13px;margin:6px 0 0">ابدأ تصفح أي مادة وهتلاقي وقتك بيتجمع هنا لوحده.</p>'}
  <p style="color:var(--mut);font-size:12px;margin:8px 0 0">بيتحسب بس وانت داخل صفحة مادة والشاشة مفتوحة، وبياخد راحة لو سبتها. ${std.cloud?"محفوظ في حسابك.":"محفوظ على جهازك، ومع تسجيل الدخول بيتحفظ في حسابك."}</p></div></div>`:"";
 const weakest=started.slice().sort((a,b)=>a.pct-b.pct)[0],strongest=started.slice().sort((a,b)=>b.pct-a.pct)[0];
 const pri=[];
 started.filter(a=>a.pct<.8).sort((a,b)=>a.pct-b.pct).slice(0,3).forEach(a=>pri.push(["🔴",`<b>${E(a.s)}</b> — ${a.weakUnits.length?"ابدأ بـ «"+E(a.weakUnits[0].u.replace(/\s*\(.*?\)\s*$/,""))+"»":"راجع الأساسيات وأعد الاختبار"} (نسبتك ${pc(a.pct)})`]));
 const ns=A.filter(a=>!a.cnt&&a.total);if(ns.length)pri.push(["⚪",`لم تبدأ بعد: <b>${ns.map(a=>E(a.s)).join("، ")}</b>`]);
 if(!pri.length&&started.length)pri.push(["🌟","أداؤك ممتاز في كل المواد التي بدأتها — جرّب المستويات الأصعب."]);
 if(!started.length)pri.push(["🚀","لا توجد اختبارات بعد. أجرِ أي اختبار وسيظهر تقريرك الكامل هنا."]);
 const sess=(()=>{try{return ld("agri_sess","[]")||[]}catch(e){return []}})();
 const spark=(vals)=>{const v=(vals||[]).filter(x=>isFinite(x));if(v.length<2)return "";
  const mx=Math.max.apply(null,v),mn=Math.min.apply(null,v),rg=(mx-mn)||1;
  const pts=v.map((x,i)=>[(i*100/(v.length-1)).toFixed(1),(24-((x-mn)/rg)*20).toFixed(1)]);
  return '<svg class="dspark" viewBox="0 0 100 26" preserveAspectRatio="none"><polyline points="'+pts.map(p=>p[0]+','+p[1]).join(' ')+'"/></svg>'};
 const scoreSeries=hist.slice(-12).map(h=>h.n?h.sc/h.n:0);
 const covSeries=A.map(a=>a.total?a.done/a.total:0);
 const studySeries=(typeof SUBJECTS!=="undefined"?SUBJECTS:[]).map(sb=>(std&&std.per&&std.per[sb[0]])||0);
 const ptsSeries=sess.slice(-10).map(x=>+x.p||0);
 const WEEK=7*864e5,NOW=Date.now();
 const aNow=hist.filter(h=>+h.t>NOW-WEEK).length,aPrev=hist.filter(h=>+h.t>NOW-2*WEEK&&+h.t<=NOW-WEEK).length,dAtt=aNow-aPrev;
 const startedN=A.filter(a=>a.done).length,todayT=todayTot||0,sessN=sess.length;
 const avg5=(()=>{const r=hist.slice(-5).filter(h=>h.n).map(h=>h.sc/h.n);return r.length?r.reduce((x,y)=>x+y,0)/r.length:null})();
 const ic={chart:'<svg viewBox="0 0 24 24"><path d="M4 19V5m0 14h16M8 16V9m4 7V6m4 10v-4"/></svg>',target:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/></svg>',clock:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="M12 4l2.3 4.8 5.2.7-3.8 3.6.9 5.1L12 15.8 7.4 18.2l.9-5.1L4.5 9.5l5.2-.7z"/></svg>'};
 const chartBars=hist.slice(-12).map((h,i,arr)=>{const p=h.n?Math.round(h.sc/h.n*100):0;return '<div class="dbar'+(i===arr.length-1?' last':'')+'"><i style="--h:'+Math.max(3,p)+'%"></i></div>'}).join("");
const drill=a=>{const M=(a.miss||[]).slice(0,15);const bank=M.map(m=>[m.q].concat(m.o));quiz(a.s,["🎯 تدريب نقاط ضعفي – "+a.s,bank.map((_,i)=>i),bank,0,bank.length*60])};
 const shortU=t=>E(String(t).replace(/\s*\(.*?\)\s*$/,""));
 const plan=[];
 {const sorted=started.slice().sort((a,b)=>a.pct-b.pct);
  const wu=(()=>{for(const a of sorted){if(a.weakUnits&&a.weakUnits.length)return{a,u:a.weakUnits[0]}}return null})();
  const wm=sorted.filter(a=>a.miss&&a.miss.length)[0]||null;
  const zr=A.filter(a=>!a.cnt&&a.total)[0]||null;
  if(wu)plan.push({t:`ذاكر «${shortU(wu.u.u)}» من ${E(wu.a.s)} — نسبتك فيها ${pc(wu.u.pct)}`,b:"افتح اختبارات "+wu.a.s,k:"q",s:wu.a.s});
  if(wm)plan.push({t:`اعمل تدريب على نقاط ضعفك في ${E(wm.s)} (${AR(Math.min(wm.miss.length,15))} سؤال)`,b:"ابدأ التدريب",k:"d",s:wm.s});
  if(zr)plan.push({t:`${E(zr.s)} لسه ما بدأتش — اعمل أول اختبار فيها`,b:"افتح الاختبارات",k:"q",s:zr.s});
  if(plan.length<3&&mins<45){const t0=(sorted[0]||A[0]);if(t0)plan.push({t:`مذاكرتك على المنصة ${AR(Math.round(mins))} دقيقة — خصص ${AR(20)} دقيقة النهارده في ${E(t0.s)}`,b:"افتح المادة",k:"q",s:t0.s})}
  plan.splice(3)}
 const planHtml=`<div class="stsec">خطة النهارده</div>`+(plan.length?plan.map((p,i)=>`<div class="dplan"><i>${AR(i+1)}</i><div class="dpbody"><span>${p.t}</span><button class="dplbtn" data-plan="${i}">${p.b}</button></div></div>`).join(""):`<div class="stpr"><i>١</i><span>ابدأ أول اختبار وسيبني لك خطة هنا.</span></div>`);
 const todoHtml=`<div class="stsec">المفروض تذاكره</div><div class="dtodo">`+A.slice().sort((a,b)=>{const pa=a.pct==null?-1:a.pct,pb=b.pct==null?-1:b.pct;return pa-pb}).map(a=>{
  const cov=a.total?Math.round(a.done/a.total*100):0;
  const left=(a.untried||[]).slice(0,2).map(t=>"«"+shortU(t)+"»").join(" ، ");
  const weak=(a.weakUnits||[])[0];
  return `<div class="dtrow"><div class="dth">${E(a.s)}<span class="dtchip${a.pct==null?" none":""}">${a.pct==null?"لسه مبَدأتش":pc(a.pct)}</span></div><div class="dtm">غطيت ${AR(a.done)} من ${AR(a.total)} اختبار (${AR(cov)}٪)${weak?` · أضعف وحدة: «${shortU(weak.u)}» ${pc(weak.pct)}`:""}${left?` · فاضل: ${left}`:""}</div><div class="dtb"><button data-dt="${E(a.s)}">اختبارات ${E(a.s)}</button>${(a.miss&&a.miss.length)?`<button class="ghost" data-dtd="${E(a.s)}">تدريب نقاط ضعفي</button>`:""}</div></div>`}).join("")+`</div>`;
 const html=`<div class="stp">
  <div class="dhero">
    <div>
      <span class="dpill">تقرير الطالب</span>
      <h3>${T.pct==null?"ابدأ أول اختبار لترى تقريرك":(AR(Math.round(T.pct*100))+"٪ متوسطك العام")}</h3>
      <p>${E(typeof user!=="undefined"&&user?user:"طالب")}${strongest?" · الأقوى: "+E(strongest.s):""}${weakest&&weakest!==strongest?" · الأضعف: "+E(weakest.s):""}</p>
      <div class="dbtns"><button class="dbtn solid" id="dNew">اختبار جديد</button><button class="dbtn" id="dPdf">حفظ التقرير PDF</button></div>
    </div>
    <div class="dring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" id="stfg" cx="50" cy="50" r="42"/></svg><b><span class="cu" data-v="${T.pct==null?0:Math.round(T.pct*100)}">0</span>٪</b></div>
  </div>
  ${planHtml}
  <div class="dstats">
    <div class="dstat"><div class="di">${ic.chart}</div><span class="dlab">محاولات الاختبار</span><b class="dnum cu" data-v="${T.cnt}">0</b>${dAtt?`<span class="dchip">${dAtt>0?"+":""}${AR(dAtt)} آخر ٧ أيام</span>`:`<span class="dchip neu">لا تغيير هذا الأسبوع</span>`}<span class="dcap">آخر ${AR(Math.min(hist.length,12))} محاولة</span>${spark(scoreSeries)}</div>
    <div class="dstat"><div class="di">${ic.target}</div><span class="dlab">تغطية الاختبارات</span><b class="dnum"><span class="cu" data-v="${Math.round(T.cov*100)}">0</span>٪</b><span class="dchip neu">${AR(startedN)} من ${AR(A.length)} مواد</span><span class="dcap">الاختبارات المنجزة لكل مادة</span>${spark(covSeries)}</div>
    <div class="dstat"><div class="di">${ic.clock}</div><span class="dlab">دقيقة مذاكرة</span><b class="dnum cu" data-v="${mins}">0</b>${todayT?`<span class="dchip">${AR(todayT)} النهارده</span>`:`<span class="dchip neu">من تسجيل الجلسات</span>`}<span class="dcap">موزّعة على المواد</span>${spark(studySeries)}</div>
    <div class="dstat"><div class="di">${ic.star}</div><span class="dlab">نقاط المؤقت</span><b class="dnum cu" data-v="${pts}">0</b><span class="dchip neu">${AR(sessN)} جلسة</span><span class="dcap">آخر الجلسات</span>${spark(ptsSeries)}</div>
  </div>
  <div class="dchart">
    <h4>أداؤك في آخر المحاولات</h4>
    <div class="dsub">${avg5==null?"لا محاولات بعد":("متوسط آخر ٥ محاولات "+AR(Math.round(avg5*100))+"٪")}</div>
    <div class="dbars">${chartBars||'<div class="dsub" style="margin:auto">لا توجد محاولات بعد</div>'}</div>
    <div class="dlegend"><span>الأقدم</span><span>الأحدث</span></div>
  </div>
  ${studyHtml}
  ${todoHtml}
  <div class="stsec">أولوياتك الآن</div>
  ${pri.map((p,i)=>`<div class="stpr"><i>${i+1}</i><span>${p[1]}</span></div>`).join("")}
  <div class="stsec">تقرير كل مادة</div>
  ${A.map((a,i)=>{const b=band(a.pct);return `<div class="sts ${a===weakest?"open":""}" data-i="${i}"><button class="sth"><span class="ic">${E(a.s.charAt(0))}</span>${E(a.s)}<span class="chip" style="background:${b.c}">${b.t}</span><span class="pp" style="color:${b.c}">${a.pct==null?"—":pc(a.pct)}</span><span class="ar">‹</span></button>
   <div class="stbar"><b data-w="${a.pct==null?0:Math.round(a.pct*100)}" style="background:${b.c}"></b></div>
   <div class="stbd"><h4>على ماذا تركّز؟</h4><ul>${advise(a).map(t=>`<li>${E(t)}</li>`).join("")}</ul>
   ${a.cnt?`<h4>ملخص</h4><ul><li>عدد المحاولات: ${AR(a.cnt)} · أفضل نتيجة: ${pc(a.best)} · آخر نتيجة: ${pc(a.last)}${a.trend!=null?" · الاتجاه: "+(a.trend>=.03?"تحسّن":a.trend<=-.03?"تراجع":"ثابت"):""}</li><li>الاختبارات المنجزة: ${AR(a.done)} من ${AR(a.total)}</li></ul>`:""}
   ${a.units.length?`<h4>أداؤك حسب الاختبار/الوحدة</h4><ul>${a.units.slice(0,5).map(u=>`<li>${E(u.u)} — <b style="color:${band(u.pct).c}">${pc(u.pct)}</b></li>`).join("")}</ul>`:""}
   ${a.miss.length?`<h4>أسئلة تحتاج مراجعة</h4>${a.miss.slice(0,3).map(m=>`<div class="mq"><b>${E(m.q)}</b><br><span>✓ ${E(m.o[0])}</span></div>`).join("")}<button class="bt" data-d="${i}">تدريب على نقاط ضعفي (${AR(Math.min(a.miss.length,15))} سؤال)</button>`:""}
   <button class="bt alt" data-q="${i}">اختبارات ${E(a.s)}</button></div></div>`}).join("")}
  <button class="bt" id="stpdf">حفظ التقرير (PDF)</button><button class="bt alt" id="stprt">طباعة التقرير</button><div class="msg" id="stms" style="margin-top:8px"></div>
  <p style="color:var(--mut);font-size:11.5px;margin:10px 0 0">ملاحظة: تفاصيل الأسئلة التي أخطأت فيها تُحفظ على هذا الجهاز، أما نتائج الاختبارات السابقة فتُقرأ من حسابك.</p></div>`;
 page(html,subjects);
 const root=app.querySelector(".stp");
 /* أنيميشن الأرقام والحلقة والأشرطة */
 requestAnimationFrame(()=>setTimeout(()=>{
  const fg=document.getElementById("stfg");if(fg)fg.style.strokeDashoffset=264-264*(T.pct||0);
  root.querySelectorAll(".stbar b").forEach(b=>b.style.width=b.dataset.w+"%");
  root.querySelectorAll(".cu").forEach(el=>{const v=+el.dataset.v,t0=performance.now();const st=t=>{const k=Math.min(1,(t-t0)/1200);el.textContent=AR(Math.round(v*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)})},80));
 root.querySelectorAll(".sts").forEach(c=>c.querySelector(".sth").onclick=()=>c.classList.toggle("open"));
 root.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>quizList(A[+b.dataset.q].s));
 root.querySelectorAll("[data-plan]").forEach(b=>b.onclick=()=>{const p=plan[+b.dataset.plan];if(!p)return;if(p.k==="d"){const a=A.find(x=>x.s===p.s);if(a)drill(a)}else quizList(p.s)});
 root.querySelectorAll("[data-dt]").forEach(b=>b.onclick=()=>quizList(b.dataset.dt));
 root.querySelectorAll("[data-dtd]").forEach(b=>b.onclick=()=>{const a=A.find(x=>x.s===b.dataset.dtd);if(a)drill(a)});
 root.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{const a=A[+b.dataset.d],M=a.miss.slice(0,15);
  const bank=M.map(m=>[m.q].concat(m.o));quiz(a.s,["🎯 تدريب نقاط ضعفي – "+a.s,bank.map((_,i)=>i),bank,0,bank.length*60])});
 const ms=document.getElementById("stms"),mk=()=>textPDF(pdfLines(A,T));
 document.getElementById("stpdf").onclick=()=>dl(ms,"تقرير_"+String(typeof user!=="undefined"?user:"طالب").replace(/\s/g,"_")+".pdf",mk);
 document.getElementById("stprt").onclick=()=>prt(ms,mk);
 {const dN=document.getElementById("dNew");if(dN)dN.onclick=()=>subjects();
  const dP=document.getElementById("dPdf");if(dP)dP.onclick=()=>document.getElementById("stpdf").click();}
 window.scrollTo(0,0)}
window.openStats=openStats;window.__statsAnalyze=analyze;
})();
