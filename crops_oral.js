/* ===== امتحان شفوي بالصوت — يبدأ بالمحاصيل =====
   فكرة: الممتحن يسأل سؤال فهم (ليه/إزاي/لو) واحد واحد، الطالب يجاوب بصوته،
   والممتحن يرد صوتيًا بتقييم وسؤال متابعة. كل حاجة محلية جوه المتصفح:
   التعرف على الكلام (SpeechRecognition) + النطق (speechSynthesis) + بنك أسئلة ثابت من ملخصات إبراهيم.
   لا يعدّل أي محتوى موجود: زرار واحد فوق قائمة اختبارات المحاصيل + نافذة الممتحن. */
(function(){
"use strict";
if(window.__oralLoaded)return;window.__oralLoaded=true;

/* ---------- بنك أسئلة الفهم (من ملخصات المحاصيل: المحاضرات 1-4 و5-6 وخدمة الأرض) ---------- */
var QBANK={
"محاصيل":[
 {q:"ليه بنقول على المحاصيل الحقلية إنها نباتات عشبية؟ وإيه الفرق بينها وبين محاصيل الفاكهة والخضر من حيث المساحة؟",
  pts:["عشب","غير خشب","مساح","كبير"],
  fu:"طيب وإيه علاقة ده بإن مساحة المحاصيل الحقلية في مصر أكبر كتير من الفاكهة والخضر؟",
  model:"المحاصيل الحقلية نباتات عشبية (غير خشبية) بتتزرع في مساحات كبيرة نسبيًا، عشان كده مساحتها في مصر حوالي عشرة أمثال الفاكهة والخضر مجتمعة."},
 {q:"لو النبات اتعرض لضوء قليل فترة طويلة، إيه اللي بيحصله؟ وليه؟",
  pts:["استطال","اصفرار","ضعف","بناء ضوئي"],
  fu:"ومن كده، ليه التباعد المناسب بين النباتات مهم في موضوع الضوء؟",
  model:"قلة الضوء بتقلل البناء الضوئي، فالنبات بيستطيل وبيضعف وبيصفرّ. التباعد المناسب بيقلل التظليل بين النباتات."},
 {q:"إيه المقصود بصفر النمو؟ وإزاي المفهوم ده بيحدد ميعاد زراعة المحصول؟",
  pts:["حرارة","درجة","ينمو","توقف","ميعاد","زراعة"],
  fu:"لو زرعنا محصول قبل ما الحرارة توصل صفر نموه، إيه اللي تتوقع يحصل؟",
  model:"صفر النمو هو أقل درجة حرارة يبدأ عندها نمو المحصول. لازم نزرع بعد ما الحرارة تعدي صفر النمو وإلا البذور مش هتنبت والنمو هيقف."},
 {q:"ارتفاع الرطوبة الجوية ممكن يضر المحصول إزاي؟ اذكر مثال.",
  pts:["فطر","مرض","أمراض","عدوى"],
  fu:"وهل الرطوبة المنخفضة جدًا كمان ليها ضرر؟ فكر في عملية البخر.",
  model:"الرطوبة الجوية العالية بتشجع انتشار الأمراض الفطرية على المحصول. والرطوبة المنخفضة جدًا بتزود البخر وبتجهد النبات."},
 {q:"لو الرياح كانت شديدة وقت النمو، إيه الأضرار اللي ممكن تحصل للمحصول؟ وإيه الحل الزراعي المعروف؟",
  pts:["بخر","كسر","انطراح","مصدات"],
  fu:"في مناطق زي الصحراء المستصلحة، ليه مصدات الرياح بتكون أول حاجة بتتعمل؟",
  model:"الرياح الشديدة بتزود البخر وممكن تكسر النباتات أو تطرحها أرضًا. الحل هو زراعة مصدات رياح قبل المحصول."},
 {q:"ليه الحرث أول عملية في خدمة الأرض قبل الزراعة؟ اذكرلي فائدتين على الأقل.",
  pts:["تهوية","صرف","حشائش","دفن","تفكيك","إثارة"],
  fu:"وليه بنغير عمق الحرث من موسم للتاني؟",
  model:"الحرث بيفكك ويثير التربة، بيحسن التهوية والصرف، بيقضي على الحشائش، وبيدفن بقايا المحاصيل والأسمدة. تغيير العمق بيمنع تكوّن الطبقة الصماء."},
 {q:"إيه الفرق بين التزحيف والتسوية؟ كل واحدة هدفها إيه؟",
  pts:["كبس","تنعيم","منسوب","سطح","مستو"],
  fu:"طيب التلويط نوعه من التسوية بيتم إزاي؟",
  model:"التزحيف هدفها كبس وتنعيم سطح الأرض بعد الحرث، أما التسوية هدفها ضبط منسوب سطح الأرض عشان توزيع الماء بالتساوي، والتلويط تسوية في وجود الماء."},
 {q:"ليه بنمشط الأرض بعد الحرث؟ وإيه اللي ممكن يحصل لو مشطنا في نفس اتجاه الحرث؟",
  pts:["قلاقيل","حشائش","تنعيم","متعامد"],
  fu:"وليه المشط القرصي بالذات بيستخدم قبل الحرث أحيانًا؟",
  model:"التمشيط بيكسر القلاقيل ويقلع الحشائش وينعم السطح. لازم يكون متعامد على اتجاه آخر حرثة عشان التفتيت يبقى كامل. المشط القرصي بيقطع النباتات وبقايا المحاصيل قبل الحرث."},
 {q:"لو عندك أرض مالحة، تختار الزراعة على خطوط ولا في أحواض؟ وليه؟",
  pts:["خطوط","أملاح","بطن","ظهر","تزهير"],
  fu:"يعني إيه نزرع في بطن الخط في الأرض المالحة؟ إيه الحكمة؟",
  model:"في الأرض المالحة نفضل الزراعة على خطوط، لأن الأملاح بتتزهر على ظهر الخط، فنزرع في بطن الخط بعيد عن تجمع الأملاح."},
 {q:"إيه أهمية المادة العضوية في الأرض الزراعية؟ اربطها ببناء الأرض وتهويتها.",
  pts:["بناء","تهوية","خصوبة","ربط","جسيمات"],
  fu:"من كده، ليه دفن بقايا المحاصيل (سماد أخضر) بيفيد الأرض على المدى الطويل؟",
  model:"المادة العضوية بتحسن بناء الأرض وتهويتها وبتزود خصوبتها لأنها بتربط الجسيمات وبتغذي الكائنات الدقيقة. دفن بقايا المحاصيل بيتحلل ويزود المادة العضوية."}
]};
var SUBJECTS=["محاصيل","حيوان زراعي","الكيمياء","اقتصاد"];

/* ---------- أدوات صوت ---------- */
function normAr(s){return String(s||"").replace(/[ً-ْٰـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^\u0600-\u06FFa-zA-Z0-9 ]/g," ").replace(/\s+/g," ").trim()}
function tts(text,cb,gen){
 try{
  if(!("speechSynthesis"in window)){if(cb)cb();return}
  speechSynthesis.cancel();
  var u=new SpeechSynthesisUtterance(text);u.lang="ar-EG";u.rate=0.95;
  var vs=speechSynthesis.getVoices(),v=null;
  for(var i=0;i<vs.length;i++){if(/^ar/i.test(vs[i].lang)){v=vs[i];break}}
  if(v)u.voice=v;
  var done=false;
  var fin=function(){if(done)return;if(gen!==undefined&&gen!==playGen)return;done=true;if(cb)cb()};
  var to=setTimeout(fin,Math.max(4000,text.length*160));
  u.onend=function(){clearTimeout(to);fin()};u.onerror=function(){clearTimeout(to);fin()};
  speechSynthesis.speak(u);
 }catch(e){if(cb)cb()}
}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;

/* ---------- تشغيل المقاطع المسجلة أولًا ثم TTS كبديل ---------- */
var PRAISES=[["praise_01","برافو عليك! إجابتك غطّت الفكرة كاملة."],["praise_02","ممتاز! إجابة حلوة جدًا وواضحة."],["praise_03","عظيم! شكلك مذاكر كويس أوي."]];
var MID=["mid_01","إجابتك فيها الصح، بس ناقصها شوية نقاط. خليني أكمّل معاك:"];
var BAD=["bad_01","إجابتك لسه بعيدة عن المطلوب. ركّز معايا:"];
var INTRO="أهلًا بيك في الامتحان الشفوي! أنا هسألك عشر أسئلة فهم في مادة المحاصيل، سؤال ورا سؤال. جاوب بصوتك براحتك، وأنا هرد عليك وأكمل معاك في نقاش. يلا نبدأ!";
var TURN="دورك دلوقتي. دوس الميكروفون وجاوب بصوتك.";
var NOHEAR="ماسمعتش حاجة. جرّب تاني من فضلك.";
var MICERR="حصلت مشكلة في الميكروفون. جرّب تاني.";
var MLEAD="طيب، الإجابة النموذجية هي:";
function qid(i,k){return "q"+("0"+(i+1)).slice(-2)+"_"+k}
/* مشغل واحد + عدّاد جيل: أي كول باك قديم (ended/error/timeout) بيتجاهل تلقائي */
var curAudio=null,playGen=0,wdog=null;
function stopAudio(){
 playGen++;
 if(wdog){clearTimeout(wdog);wdog=null}
 if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}
 try{speechSynthesis.cancel()}catch(e){}
}
function speak(id,text,cb){
 var gen=++playGen;
 if(wdog){clearTimeout(wdog);wdog=null}
 if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}
 try{speechSynthesis.cancel()}catch(e){}
 var done=false,fb=false;
 function fin(){if(done||gen!==playGen)return;done=true;if(wdog){clearTimeout(wdog);wdog=null}curAudio=null;if(cb)cb()}
 function back(){if(fb||done||gen!==playGen)return;fb=true;if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}tts(text,fin,gen)}
 try{
  var a=new Audio("oral/"+id+".mp3");curAudio=a;
  a.onended=fin;a.onerror=back;
  var p=a.play();if(p&&p.catch)p.catch(back);
  wdog=setTimeout(function(){if(!done&&gen===playGen)back()},45000);
 }catch(e){back()}
}
/* نطق مباشر للنصوص المتغيرة (ردود تقييم الذكاء الاصطناعي) بدون ملف مسجل */
function speakText(text,cb){
 var gen=++playGen;
 if(wdog){clearTimeout(wdog);wdog=null}
 if(curAudio){try{curAudio.pause()}catch(e){}curAudio=null}
 try{speechSynthesis.cancel()}catch(e){}
 tts(text,cb,gen);
}
function speakSeq(items,cb){
 var i=0;
 function nx(){if(i>=items.length){if(cb)cb();return}var it=items[i++];if(it[0]===null)speakText(it[1],nx);else speak(it[0],it[1],nx)}
 nx();
}

/* ---------- واجهة ---------- */
var ov=null,S=null,QSEC=90;
function mk(t,p,pa){var e=document.createElement(t);for(var k in p)e[k]=p[k];if(pa)pa.appendChild(e);return e}
var CARD="display:block;width:100%;box-sizing:border-box;text-align:right;padding:12px 14px;margin:8px 0;border-radius:12px;border:2px solid #e3dcc3;background:#fff;color:#1d2b22;font:inherit;cursor:pointer";
var MAIN="display:block;width:100%;box-sizing:border-box;padding:13px;margin:10px 0;border-radius:12px;border:0;background:#0f4d36;color:#fff;font:inherit;font-weight:700;cursor:pointer";
var MIC="display:inline-block;padding:14px 22px;border-radius:50px;border:0;background:#c9a227;color:#1d2b22;font:inherit;font-weight:700;font-size:17px;cursor:pointer";
function bodyEl(){return document.getElementById("orBody")}
function say(t){var e=document.getElementById("orSay");if(e)e.textContent=t}
function closeOv(){clearTimers();stopRec();stopAudio();S=null;if(ov){ov.remove();ov=null}}

function open(){
 closeOv();
 ov=mk("div",{id:"orOv"},document.body);
 ov.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;z-index:99997;background:#f6f4ec;overflow-y:auto;font-family:system-ui,Tahoma,sans-serif;color:#1d2b22;font-size:16px;direction:rtl";
 var bar=mk("div",{},ov);bar.style.cssText="position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 14px;background:#0f4d36;color:#fff";
 mk("b",{textContent:"🎤 امتحان شفوي"},bar).style.cssText="font-size:15px";
 var x=mk("button",{textContent:"✕ إغلاق"},bar);x.style.cssText="padding:6px 12px;border-radius:8px;border:0;cursor:pointer;font:inherit;background:#fff;color:#0f4d36";x.onclick=closeOv;
 mk("div",{id:"orBody"},ov).style.cssText="max-width:760px;margin:0 auto;padding:14px";
 pickSubject();
}
function pickSubject(){
 var b=bodyEl();b.innerHTML="";
 mk("h2",{textContent:"اختار المادة:"},b).style.color="#0f4d36";
 SUBJECTS.forEach(function(s){
  var ready=!!QBANK[s];
  var bt=mk("button",{textContent:(ready?"🌾 ":"⏳ ")+s+(ready?"":" — قريبًا")},b);
  bt.style.cssText=CARD+(ready?"":";opacity:.5;cursor:default");
  if(ready)bt.onclick=function(){start(s)};
 });
 mk("p",{textContent:"الممتحن هيسألك أسئلة فهم (ليه؟ إزاي؟ لو حصل كده إيه؟) سؤال ورا سؤال. جاوب بصوتك، وهو هيرد عليك بالصوت ويكمل معاك في نقاش."},b).style.cssText="font-size:14px;line-height:1.9;color:#555";
 if(!SR)mk("p",{textContent:"⚠️ المتصفح ده مش بيدعم التعرف على الكلام — هتكتب إجابتك بدل ما تتكلم."},b).style.cssText="font-size:13px;color:#b3261e";
}
function start(sub){
 S={sub:sub,qs:QBANK[sub],i:0,res:[],rec:null,listening:false};
 var b=bodyEl();b.innerHTML="";
 mk("p",{id:"orSay",textContent:"🎧 الممتحن بيرحّب بيك…"},b).style.cssText="font-size:15px;color:#0f4d36;font-weight:700";
 speak("intro_01",INTRO,function(){askQ()});
}
function askQ(){
 var b=bodyEl(),q=S.qs[S.i];b.innerHTML="";S.answered=false;S.qLeft=undefined;S.lastTxt="";
 mk("small",{textContent:"سؤال "+(S.i+1)+" من "+S.qs.length+" — "+S.sub},b);
 var tm=mk("div",{id:"orTm",textContent:"⏱ "+QSEC},b);tm.style.cssText="font-size:26px;font-weight:800;color:#b3261e;text-align:center;margin:6px 0";
 var box=mk("div",{},b);box.style.cssText="background:#fff;border:2px solid #0f4d36;border-radius:12px;padding:14px;margin:10px 0";
 mk("h3",{textContent:q.q},box).style.cssText="margin:0;line-height:1.9";
 var st=mk("p",{id:"orSay",textContent:"الممتحن بيسأل… 🎧"},b);st.style.cssText="font-size:13px;color:#0f4d36;font-weight:700";
 speakSeq([[qid(S.i,"ask"),q.q],["turn_01",TURN]],function(){say("دورك — جاوب بصوتك 🎙️");startQTimer();if(SR&&S&&S.micOk)toggleRec()});
 var mic=mk("button",{textContent:"🎙️ ابدأ الكلام",id:"orMic"},b);mic.style.cssText=MAIN+";background:#c9a227;color:#1d2b22";
 mic.onclick=toggleRec;
 var ans=mk("div",{id:"orAns"},b);ans.style.cssText="min-height:40px;background:#fff;border:1px dashed #c9a227;border-radius:10px;padding:10px;margin-top:10px;font-size:15px;line-height:1.8";
 ans.textContent="إجابتك هتظهر هنا…";
 if(!SR){
  var ta=mk("textarea",{id:"orTa",placeholder:"اكتب إجابتك هنا…"},b);ta.style.cssText="width:100%;box-sizing:border-box;min-height:90px;border:2px solid #e3dcc3;border-radius:10px;padding:10px;font:inherit;margin-top:8px";
  var ok=mk("button",{textContent:"سلّم الإجابة ✓"},b);ok.style.cssText=MAIN;
  ok.onclick=function(){var v=ta.value.trim();if(v)evaluate(v)};
  mic.style.display="none";
 }
}
var rec=null,silT=null,qT=null,endG=null;
function clearTimers(){if(silT){clearTimeout(silT);silT=null}if(qT){clearInterval(qT);qT=null}if(endG){clearTimeout(endG);endG=null}}
function startQTimer(){
 if(!S)return;clearTimers();
 S.qLeft=QSEC;var tm=document.getElementById("orTm");
 if(tm)tm.textContent="⏱ "+S.qLeft;
 qT=setInterval(function(){
  if(!S){clearTimers();return}
  if(!S.listening)S.qLeft--;var el=document.getElementById("orTm");
  if(el){el.textContent="⏱ "+Math.max(0,S.qLeft);el.style.color=S.qLeft<=10?"#b3261e":"#c9a227"}
  if(S.qLeft<=0){
   clearTimers();
   if(S.listening){stopRec();setTimeout(function(){if(S&&!S.answered)evaluate(S.lastTxt||"")},1200)} /* rec.onend هيستلم، والسطر ده ضمان */
   else evaluate(S.lastTxt||"");
  }
 },1000);
}
function stopRec(){try{if(rec){var r=rec;rec=null;r.stop()}}catch(e){}rec=null;if(S)S.listening=false}
/* ضمان الرد: على موبايلات كتير rec.onend مش بتتنادى بعد stop() فيفضل الممتحن ساكت.
   لو مفيش رد خلال ثانية ونص من وقف التسجيل، نكمّل بالنص اللي اتسمع لحد دلوقتي */
function armEndGuard(){
 if(endG)clearTimeout(endG);
 endG=setTimeout(function(){
  if(!S||S.answered||S.listening)return;
  var t=(S.lastTxt||"").trim();
  if(t){evaluate(t)}
  else{var mic=document.getElementById("orMic");if(mic){mic.textContent="🎙️ ابدأ الكلام";mic.style.background="#c9a227";mic.style.color="#1d2b22"}}
 },1600);
}
function toggleRec(){
 if(S&&S.listening){stopRec();armEndGuard();return}
 if(!SR)return;
 /* قطع أي كلام للممتحن شغال عشان الرد يبدأ فورًا بعد الطالب */
 stopAudio();
 if(S&&S.qLeft===undefined)startQTimer(); /* لو قاطع السؤال بالميك، المؤقت يبدأ حالًا */
 var ans=document.getElementById("orAns"),mic=document.getElementById("orMic");
 rec=new SR();rec.lang="ar-EG";rec.interimResults=true;rec.continuous=true;rec.maxAlternatives=1;
 var finalTxt="";
 rec.onstart=function(){S.listening=true;S.micOk=true;mic.textContent="⏹ خلّصت كلامي";mic.style.background="#b3261e";mic.style.color="#fff";ans.textContent="";say("بسمعك… اتكلم براحتك، ولما تخلص اضغط ⏹ خلّصت كلامي 🎙️")};
 rec.onresult=function(ev){
  var interim="";
  for(var i=ev.resultIndex;i<ev.results.length;i++){if(ev.results[i].isFinal)finalTxt+=ev.results[i][0].transcript+" ";else interim+=ev.results[i][0].transcript}
  ans.textContent=finalTxt+interim;
  S.lastTxt=(finalTxt+interim).trim();
  /* كشف الصمت: مهلة 7 ثواني عشان الطالب ياخد وقت يفكر. اللي خلّص بيدوس "⏹ خلّصت كلامي" */
  if(silT)clearTimeout(silT);
  silT=setTimeout(function(){if(S&&S.listening){stopRec();armEndGuard()}},7000);
 };
 rec.onerror=function(ev){
  var code=ev&&ev.error,msg=MICERR;
  if(code==="no-speech")msg=NOHEAR;
  else if(code==="not-allowed"||code==="service-not-allowed")msg="الميكروفون محتاج إذن — اسمح باستخدام الميكروفون من المتصفح وجرّب تاني.";
  stopRec();say(msg);
  if(code==="no-speech")speak("nohear_01",NOHEAR);
  else if(msg!==MICERR)speakText(msg);
  else speak("micerr_01",MICERR);
  if(mic){mic.textContent="🎙️ ابدأ الكلام";mic.style.background="#c9a227";mic.style.color="#1d2b22"}
 };
 rec.onend=function(){
  S.listening=false;
  if(finalTxt.trim()){evaluate(finalTxt.trim())}
  else{speak("nohear_01",NOHEAR);say(NOHEAR);if(mic){mic.textContent="🎙️ ابدأ الكلام";mic.style.background="#c9a227";mic.style.color="#1d2b22"}}
 };
 try{rec.start()}catch(e){rec.onerror(e)}
}
function hitPoints(q,txt){
 var n=normAr(txt),hit=[],miss=[];
 q.pts.forEach(function(p){(n.indexOf(normAr(p))>=0?hit:miss).push(p)});
 return{hit:hit,miss:miss}
}
/* تقييم بالذكاء الاصطناعي عبر نفس مفتاح المساعد الذكي (api/oral-grade). لو مش متاح أو الطالب مش مسجل، يرجع null فنستخدم التقييم المحلي */
function aiGrade(q,txt,cb){
 if(typeof auth==="undefined"||!auth||!auth.currentUser){cb(null);return}
 var done=false;function fin(v){if(done)return;done=true;cb(v)}
 setTimeout(function(){fin(null)},7000);
 auth.currentUser.getIdToken().then(function(tok){
  return fetch("/api/oral-grade",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tok},body:JSON.stringify({question:q.q,modelAnswer:q.model,transcript:txt})});
 }).then(function(r){return r.ok?r.json():null}).then(function(j){fin(j&&typeof j.score==="number"?j:null)}).catch(function(){fin(null)});
}
function evaluate(txt){
 if(!S||S.answered)return;S.answered=true;
 clearTimers();stopRec();
 if(!txt||!txt.trim())txt="لم تُجب في الوقت المحدد";
 var q=S.qs[S.i];
 say("الممتحن بيراجع إجابتك… 🤔");
 aiGrade(q,txt,function(ai){renderVerdict(q,txt,ai)});
}
function renderVerdict(q,txt,ai){
 if(!S)return;
 var r=hitPoints(q,txt),ratio=r.hit.length/q.pts.length,seq=null,fb="",aiUsed=false;
 if(ai){
  var sc=Math.max(0,Math.min(10,ai.score));
  fb=String(ai.feedback||"");
  var fu=String(ai.followup||"");
  seq=[];
  if(fb.trim())seq.push([null,fb]);
  if(fu.trim())seq.push([null,fu]);
  if(seq.length){aiUsed=true;ratio=sc/10;if(fu.trim())fb=(fb?fb+" ":"")+fu}
 }
 if(!aiUsed){
  var pk=PRAISES[Math.floor(Math.random()*PRAISES.length)];
  if(ratio>=0.75){fb=pk[1];seq=[[pk[0],pk[1]]]}
  else if(ratio>=0.4){fb=MID[1]+" "+q.fu;seq=[[MID[0],MID[1]],[qid(S.i,"fu"),q.fu]]}
  else{fb=BAD[1]+" "+q.fu;seq=[[BAD[0],BAD[1]],[qid(S.i,"fu"),q.fu]]}
 }
 S.res.push({q:q.q,got:txt,ratio:ratio});
 var verdict=ratio>=0.75?"ممتاز 👏 إجابة شاملة!":ratio>=0.4?"كويس 👍 بس ناقصه حتة":"محتاج تركيز أكتر 🧐";
 var b=bodyEl();b.innerHTML="";
 mk("small",{textContent:"سؤال "+(S.i+1)+" من "+S.qs.length},b);
 mk("div",{textContent:"❓ "+q.q},b).style.cssText="background:#fff;border-radius:10px;padding:10px;margin:8px 0;font-weight:700;line-height:1.8";
 mk("div",{textContent:"🗣️ إجابتك: "+txt},b).style.cssText="background:#fff;border-right:6px solid #c9a227;border-radius:10px;padding:10px;margin:8px 0;line-height:1.8";
 var v=mk("div",{textContent:verdict},b);v.style.cssText="font-weight:800;font-size:18px;margin:10px 0;color:"+(ratio>=0.4?"#0f7a43":"#b3261e");
 mk("div",{textContent:"💬 الممتحن: "+fb},b).style.cssText="background:#fff6d6;border-radius:10px;padding:10px;margin:8px 0;line-height:1.9";
 if(aiUsed)mk("small",{textContent:"التقييم ده بالذكاء الاصطناعي 🤖"},b).style.cssText="color:#666;display:block;margin:2px 0 6px";
 mk("div",{textContent:"✅ الإجابة النموذجية: "+q.model},b).style.cssText="background:#eef7f0;border:1px solid #0f7a43;border-radius:10px;padding:10px;margin:8px 0;line-height:1.9";
 /* زرار التالي والإجابة النموذجية بيظهروا فورًا — الصوت بيكمل في الخلفية ومش بيعطّل الشاشة */
 var nx=mk("button",{textContent:S.i+1<S.qs.length?"السؤال التالي ⬅":"إنهاء الامتحان 🏁"},b);nx.style.cssText=MAIN;
 nx.onclick=function(){if(nx.disabled)return;nx.disabled=true;S.i++;if(S.i<S.qs.length)askQ();else finish()};
 say("الممتحن بيرد… 🎧");
 speakSeq(seq,function(){say("");speakSeq([["model_lead",MLEAD],[qid(S.i,"model"),q.model]])});
}
function finish(){
 var b=bodyEl();b.innerHTML="";
 var good=S.res.filter(function(r){return r.ratio>=0.4}).length;
 mk("h2",{textContent:"🏁 خلص الامتحان الشفوي"},b).style.color="#0f4d36";
 mk("p",{textContent:"أجبت كويس على "+good+" من "+S.qs.length+" أسئلة."},b).style.cssText="font-size:17px;font-weight:700";
 speakSeq([["outro_01","خلصنا الامتحان! نتيجتك وكل الإجابات النموذجية ظاهرة قدامك على الشاشة."],[good>=S.qs.length/2?"outro_good":"outro_bad",good>=S.qs.length/2?"مستواك كويس جدًا، كمّل على نفس المستوى!":"محتاج تراجع الملخصات وتجرب تاني. متقلقش، التكرار بيعلّم."]]);
 S.res.forEach(function(r,i){
  var d=mk("div",{},b);d.style.cssText="border:1px solid "+(r.ratio>=0.4?"#0f7a43":"#b3261e")+";border-right-width:6px;border-radius:10px;padding:10px;margin:8px 0;background:#fff";
  mk("div",{textContent:"س"+(i+1)+": "+r.q},d).style.cssText="font-weight:700;line-height:1.7;font-size:14px";
  mk("div",{textContent:"إجابتك: "+r.got},d).style.cssText="font-size:13px;margin-top:4px;line-height:1.7";
  mk("div",{textContent:"✅ النموذجية: "+S.qs[i].model},d).style.cssText="font-size:13px;margin-top:4px;color:#0f7a43;line-height:1.7";
 });
 var again=mk("button",{textContent:"🔁 امتحان جديد"},b);again.style.cssText=MAIN;again.onclick=pickSubject;
 var back=mk("button",{textContent:"رجوع"},b);back.style.cssText=CARD;back.onclick=closeOv;
}

window.__oral={open:open,_eval:evaluate,_state:function(){return S},_askQ:function(i){if(S){S.i=i;askQ()}}};
})();
