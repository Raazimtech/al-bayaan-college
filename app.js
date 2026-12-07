(() => {
"use strict";
let sb=null, supabasePromise=null;
const app=document.getElementById("app");
if(!document.querySelector('[aria-label="Contact Al-Bayaan admin on WhatsApp"]')){
 const whatsapp=document.createElement("a");
 whatsapp.href="https://wa.me/252636581295?text=Hello%20Al-Bayaan%20College%20admin%2C%20I%20need%20help%20with%20my%20account.";
 whatsapp.target="_blank";whatsapp.rel="noopener noreferrer";
 whatsapp.setAttribute("aria-label","Contact Al-Bayaan admin on WhatsApp");
 whatsapp.title="Contact Al-Bayaan admin on WhatsApp";
 whatsapp.style.cssText="position:fixed;right:22px;bottom:22px;z-index:1000;width:54px;height:54px;display:flex;align-items:center;justify-content:center;background:#25D366;color:#fff;border-radius:50%;box-shadow:0 3px 12px rgba(0,0,0,.22);text-decoration:none;";
 whatsapp.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M16 4.1A11.5 11.5 0 0 0 6.1 21.5L4.5 27.3l6-1.6A11.5 11.5 0 1 0 16 4.1Z"/><path fill="currentColor" d="M22.1 18.8c-.3-.2-1.8-.9-2.1-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a8.7 8.7 0 0 1-2.6-1.6 9.7 9.7 0 0 1-1.8-2.2c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6s0-.4 0-.6-.7-1.7-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.7 1.2 3.1 1.4 3.3c.2.2 2.3 3.5 5.6 4.9.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2.1-1.4.3-.7.3-1.3.2-1.4s-.3-.3-.6-.5Z"/></svg>';
 document.body.appendChild(whatsapp);
}
const footerBottom=document.querySelector(".footer-bottom");
if(footerBottom&&!footerBottom.querySelector('[aria-label="Made by Raazim Tech"]')){
 const credit=document.createElement("a");
 credit.href="https://raazimtech.github.io/Raazim-tech/";
 credit.target="_blank";credit.rel="noopener noreferrer";
 credit.textContent="Made by Raazim Tech";
 credit.setAttribute("aria-label","Made by Raazim Tech");
 credit.style.cssText="display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:7px 12px;border:1px solid rgba(255,255,255,.2);border-radius:999px;background:rgba(255,255,255,.08);color:inherit;font-size:12px;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap;transition:background .2s ease,border-color .2s ease;";
 credit.addEventListener("mouseenter",()=>{credit.style.background="rgba(255,255,255,.16)";credit.style.borderColor="rgba(255,255,255,.38)"});
 credit.addEventListener("mouseleave",()=>{credit.style.background="rgba(255,255,255,.08)";credit.style.borderColor="rgba(255,255,255,.2)"});
 footerBottom.appendChild(credit);
}
const catalog=window.ALBAYAAN_CATALOG||{};
let session=null, profile=null, studentCourseIds=new Set(), studentEntitlementsLoaded=true, courses=Array.isArray(catalog.courses)?catalog.courses:[], packages=Array.isArray(catalog.packages)?catalog.packages:[], methods=[], currentCourse=null, currentTab="overview", currentStudentPage=1, currentAccountRequestPage=1, currentStudentSearch="", currentAccountRequestSearch="", activeCourseId=null, courseEditorRequest=0, studentAnnouncementsCache=[], studentAnnouncementReadIds=new Set(), realtimeChannel=null, realtimeIdentity=null, realtimeRefreshTimer=null, lastResumeSync=0, syncResumeHandlersInstalled=false, lang=(localStorage.getItem("albayaan-language")||"en");
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>"$"+Number(n||0).toFixed(2), date=s=>s?new Date(s).toLocaleDateString():"—";

let feedbackHost=null,activeFeedbackDialog=null;
function ensureFeedbackHost(){
 if(feedbackHost&&document.body.contains(feedbackHost))return feedbackHost;
 feedbackHost=document.createElement("div");
 feedbackHost.id="appFeedbackHost";
 feedbackHost.innerHTML='<div class="app-toast-stack" id="appToastStack" aria-live="polite" aria-relevant="additions"></div>';
 document.body.appendChild(feedbackHost);
 return feedbackHost;
}
function notify(message,type="error",duration){
 const stack=ensureFeedbackHost().querySelector("#appToastStack");
 const kind=["success","error","warning","info"].includes(type)?type:"info";
 const titles={success:"Success",error:"Something went wrong",warning:"Please check",info:"Information"};
 const card=document.createElement("section");
 card.className="app-toast app-toast-"+kind;
 card.setAttribute("role",kind==="error"?"alert":"status");
 const mark=document.createElement("span");mark.className="app-toast-mark";mark.setAttribute("aria-hidden","true");mark.textContent={success:"✓",error:"!",warning:"!",info:"i"}[kind];
 const copy=document.createElement("div");copy.className="app-toast-copy";
 const heading=document.createElement("strong");heading.textContent=titles[kind];
 const body=document.createElement("p");body.textContent=String(message??"");
 const close=document.createElement("button");close.type="button";close.className="app-toast-close";close.setAttribute("aria-label","Dismiss notification");close.textContent="×";
 const remove=()=>{if(card.parentNode)card.remove()};
 close.addEventListener("click",remove);
 copy.append(heading,body);card.append(mark,copy,close);stack.appendChild(card);
 const ttl=Number.isFinite(duration)?duration:(kind==="error"?7500:kind==="warning"?6500:4200);
 const timer=setTimeout(remove,ttl);close.addEventListener("click",()=>clearTimeout(timer),{once:true});
 while(stack.children.length>5)stack.firstElementChild.remove();
 return card;
}
function openFeedbackDialog({title,message="",confirmText="Confirm",cancelText="Cancel",danger=false,field=null,copyText=null}={}){
 ensureFeedbackHost();
 if(activeFeedbackDialog)activeFeedbackDialog.finish(field?null:false);
 const previousFocus=document.activeElement;
 const backdrop=document.createElement("div");backdrop.className="app-dialog-backdrop";
 const panel=document.createElement("section");panel.className="app-dialog";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","appDialogTitle");panel.tabIndex=-1;
 const head=document.createElement("div");head.className="app-dialog-head";
 const heading=document.createElement("h2");heading.id="appDialogTitle";heading.textContent=title||"Confirm action";
 const close=document.createElement("button");close.type="button";close.className="app-dialog-x";close.setAttribute("aria-label","Close dialog");close.textContent="×";
 head.append(heading,close);
 const content=document.createElement("div");content.className="app-dialog-content";
 if(message){const paragraph=document.createElement("p");paragraph.textContent=message;content.appendChild(paragraph)}
 let input=null,fieldError=null;
 if(field){
  const label=document.createElement("label");label.className="app-dialog-label";label.textContent=field.label||"Value";
  input=document.createElement("input");input.className="app-dialog-input";input.type=field.type||"text";input.value=field.value??"";input.placeholder=field.placeholder||"";input.maxLength=field.maxLength||500;
  if(field.required)input.required=true;
  label.appendChild(input);content.appendChild(label);
  fieldError=document.createElement("div");fieldError.className="app-dialog-error";fieldError.setAttribute("aria-live","polite");content.appendChild(fieldError);
 }
 const footer=document.createElement("div");footer.className="app-dialog-actions";
 if(copyText!==null){
  const copy=document.createElement("button");copy.type="button";copy.className="btn light app-dialog-copy";copy.textContent="Copy";
  copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(String(copyText));notify("Copied to clipboard.","success")}catch{notify("Clipboard access is unavailable. Select and copy the text manually.","warning")}});
  footer.appendChild(copy);
 }
 const cancel=cancelText===null?null:document.createElement("button");
 if(cancel){cancel.type="button";cancel.className="btn light app-dialog-cancel";cancel.textContent=cancelText;}
 const submit=document.createElement("button");submit.type="button";submit.className="btn app-dialog-submit"+(danger?" danger":"");submit.textContent=confirmText;
 if(cancel)footer.appendChild(cancel);
 footer.appendChild(submit);panel.append(head,content,footer);backdrop.appendChild(panel);document.body.appendChild(backdrop);
 let finished=false,resolveResult=()=>{};
 const promise=new Promise(resolve=>{resolveResult=resolve});
 const finish=value=>{
  if(finished)return;finished=true;
  document.removeEventListener("keydown",onKeyDown);
  backdrop.remove();
  if(activeFeedbackDialog?.backdrop===backdrop)activeFeedbackDialog=null;
  if(previousFocus&&typeof previousFocus.focus==="function")previousFocus.focus();
  resolveResult(value);
 };
 const onKeyDown=event=>{
  if(event.key==="Escape"){event.preventDefault();finish(field?null:false);return}
  if(event.key!=="Tab")return;
  const focusable=[...panel.querySelectorAll("button:not(:disabled),input:not(:disabled)")];
  if(!focusable.length){event.preventDefault();panel.focus();return}
  const first=focusable[0],last=focusable[focusable.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 };
 activeFeedbackDialog={backdrop,finish};
 document.addEventListener("keydown",onKeyDown);
 if(cancel)cancel.addEventListener("click",()=>finish(field?null:false));
 close.addEventListener("click",()=>finish(field?null:false));
 backdrop.addEventListener("click",event=>{if(event.target===backdrop)finish(field?null:false)});
 submit.addEventListener("click",()=>{
  if(field){
   const value=input.value.trim();
   if(field.required&&!value){fieldError.textContent=field.requiredMessage||"This field is required.";input.focus();return}
   const error=field.validate?field.validate(value):"";
   if(error){fieldError.textContent=error;input.focus();return}
   finish(value);
  }else finish(true);
 });
 if(input){input.addEventListener("input",()=>{fieldError.textContent=""});input.focus();input.select()}else (cancel||submit).focus();
 return {promise,finish,backdrop,panel,submit,input,fieldError};
}
async function confirmDialog(message,options={}){
 const text=String(message||"").toLowerCase();
 const action=text.includes("delete")||text.includes("permanently")?"delete":text.includes("reject")?"reject":text.includes("revoke")?"revoke":text.includes("discard")?"discard":text.includes("unpublish")?"unpublish":text.includes("publish")?"publish":text.includes("suspend")?"suspend":text.includes("restore")?"restore":"confirm";
 const labels={delete:"Delete",reject:"Reject",revoke:"Revoke access",discard:"Discard changes",unpublish:"Unpublish",publish:"Publish",suspend:"Suspend",restore:"Restore",confirm:"Confirm"};
 const titles={delete:"Confirm deletion",reject:"Confirm rejection",revoke:"Confirm access change",discard:"Discard unsaved changes",unpublish:"Change course visibility",publish:"Publish content",suspend:"Suspend account",restore:"Restore account",confirm:"Confirm action"};
 const danger=options.danger??["delete","reject","revoke","discard","suspend"].includes(action);
 const dialog=openFeedbackDialog({title:options.title||titles[action],message,confirmText:options.confirmText||labels[action],cancelText:options.cancelText||"Cancel",danger});
 return dialog.promise;
}
async function inputDialog(title,value="",options={}){
 const dialog=openFeedbackDialog({title,message:options.message||"",confirmText:options.confirmText||"Save",cancelText:"Cancel",danger:!!options.danger,field:{label:options.label||"Value",value,placeholder:options.placeholder||"",required:options.required!==false,maxLength:options.maxLength||500,validate:options.validate,requiredMessage:options.requiredMessage}});
 return dialog.promise;
}
async function showMessageDialog(title,message,copyText=null){
 const dialog=openFeedbackDialog({title,message,confirmText:"Close",cancelText:null,copyText});
 return dialog.promise;
}

let activeStudentPanel=null,studentPanelRequest=0,studentNotificationDismissHandlersBound=false;
const params=()=>{let x=location.hash.slice(1).split("/");const initialRoute=document.querySelector('meta[name="albayaan-initial-route"]')?.content||window.ALBAYAAN_INITIAL_ROUTE||"home";return {page:x[0]||initialRoute,slug:x.slice(1).join("/")}};
const msg=(text,type="notice")=>'<div class="notice '+type+'">'+esc(text)+'</div>';
function shell(title,subtitle,body){return '<section class="page"><div class="shell"><div class="crumb"><a href="index.html">Home</a> / '+esc(title)+'</div><h1 class="page-title">'+title+'</h1>'+(subtitle?'<p class="sub" style="margin-bottom:25px">'+subtitle+'</p>':"")+body+'</div></section>'}
function aboutPage(){return '<div class="about-page"><div class="shell">'+
'<section class="about-hero"><div class="about-hero-copy"><p class="section-label" data-en="ABOUT AL-BAYAAN COLLEGE" data-so="KU SAABSAN AL-BAYAAN COLLEGE">ABOUT AL-BAYAAN COLLEGE</p><h1 data-en="A place to build knowledge with purpose." data-so="Meel aqoon loogu dhiso ujeeddo leh.">A place to build knowledge with purpose.</h1><p data-en="Al-Bayaan College brings structured learning programmes and a digital learning space together, giving students a clear way to explore subjects and continue their studies." data-so="Al-Bayaan College waxay isku keentaa barnaamijyo waxbarasho oo nidaamsan iyo goob waxbarasho oo dijitaal ah, si ardaydu si cad ugu sahmiyaan maaddooyinka una sii wataan waxbarashadooda.">Al-Bayaan College brings structured learning programmes and a digital learning space together, giving students a clear way to explore subjects and continue their studies.</p></div><figure class="about-hero-image"><img src="man%20with%20book.png" alt="A learner holding a book, representing the learning community at Al-Bayaan College" loading="eager" decoding="async"></figure></section>'+
'<section class="about-purpose"><div class="about-purpose-layout"><p class="section-label" data-en="OUR PURPOSE" data-so="UJEEDDADAYADA">OUR PURPOSE</p><div><h2 data-en="Make learning easier to approach and easier to continue." data-so="Ka dhig waxbarashada mid si fudud loo bilaabi karo, loona sii wadi karo.">Make learning easier to approach and easier to continue.</h2><p data-en="The college brings different programmes into one place. Students can review course information, understand the enrolment steps and, after approval, return to a dedicated space for their course materials." data-so="Kulliyaddu waxay barnaamijyo kala duwan ku ururisaa hal meel. Ardaydu waxay eegi karaan faahfaahinta koorsada, fahmi karaan tallaabooyinka isdiiwaangelinta, kadib marka la oggolaadana waxay ku noqon karaan goob u gaar ah agabka koorsadooda.">The college brings different programmes into one place. Students can review course information, understand the enrolment steps and, after approval, return to a dedicated space for their course materials.</p></div></div></section>'+
'<section class="about-approach"><div class="about-approach-layout"><div class="about-approach-heading"><p class="section-label" data-en="HOW LEARNING IS ORGANISED" data-so="SIDA WAXBARASHADA LOO HABEEYO">HOW LEARNING IS ORGANISED</p><h2 data-en="Clear information before you begin. A focused space when you do." data-so="Faahfaahin cad ka hor bilowga. Goob habaysan marka aad bilowdo.">Clear information before you begin. A focused space when you do.</h2></div><div class="about-approach-copy"><article><h3 data-en="Explore programmes" data-so="Baadh barnaamijyada">Explore programmes</h3><p data-en="Course pages present the subject, level, duration, lesson information and current price so students can review the programme before enrolling." data-so="Bogagga koorsooyinku waxay soo bandhigaan maaddada, heerka, muddada, xogta casharrada iyo qiimaha hadda si ardaydu u eegaan barnaamijka ka hor isdiiwaangelinta.">Course pages present the subject, level, duration, lesson information and current price so students can review the programme before enrolling.</p></article><article><h3 data-en="Understand enrolment" data-so="Faham isdiiwaangelinta">Understand enrolment</h3><p data-en="Students submit the required payment information for manual review. Course access is provided after the college approves the relevant request." data-so="Ardaydu waxay gudbiyaan xogta lacag-bixinta ee loo baahan yahay si gacanta loogu eego. Gelitaanka koorsada waxaa la bixiyaa kadib marka kulliyaddu ansixiso codsiga ku habboon.">Students submit the required payment information for manual review. Course access is provided after the college approves the relevant request.</p></article><article><h3 data-en="Continue in one learning space" data-so="Ku sii wad hal goob waxbarasho">Continue in one learning space</h3><p data-en="Approved students can sign in to find their granted courses, published lessons and attached learning materials." data-so="Ardayda la oggolaaday waxay soo geli karaan si ay u helaan koorsooyinka loo oggolaaday, casharrada la daabacay iyo agabka waxbarashada ee ku lifaaqan.">Approved students can sign in to find their granted courses, published lessons and attached learning materials.</p></article></div></div></section>'+
'<section class="about-commitment"><div class="about-commitment-layout"><p class="section-label" data-en="OUR COMMITMENT" data-so="BALLANQAADKAYAGA">OUR COMMITMENT</p><div><h2 data-en="Clear information. Considered learning. Access that follows approval." data-so="Faahfaahin cad. Waxbarasho habaysan. Gelitaan yimaada oggolaanshaha kadib.">Clear information. Considered learning. Access that follows approval.</h2><p data-en="The college experience is organised around clear course information, a defined enrolment process and access to published learning materials for approved students." data-so="Waayo-aragnimada kulliyadda waxaa lagu habeeyey faahfaahin koorso oo cad, hab isdiiwaangelin oo qeexan iyo helitaanka agabka waxbarasho ee la daabacay ee ardayda la oggolaaday.">The college experience is organised around clear course information, a defined enrolment process and access to published learning materials for approved students.</p></div></div></section>'+
'<section class="about-closing"><div class="about-closing-layout"><h2 data-en="Find a subject and take your next step." data-so="Hel maaddo oo qaad tallaabadaada xigta.">Find a subject and take your next step.</h2><a class="btn light" href="courses.html" data-en="Explore courses" data-so="Baadh koorsooyinka">Explore courses</a></div></section></div></div>';}

function courseArtwork(course,size="card"){
 const title=String(course?.title||"Course"),subject=String(course?.subject||title).toLowerCase(),slug=String(course?.slug||title).toLowerCase();
 const variant=[...slug].reduce((sum,char)=>sum+char.charCodeAt(0),0)%3;
 const safeLabel=esc(String(course?.subject||"LEARNING").toUpperCase().slice(0,22));
 let kind="general",drawing="";
 if(/arabic|qur.*an|higaad|xadiis|hadith|tafsiir|tafsir/.test(subject+" "+title.toLowerCase())){
  kind=/arabic/.test(subject+" "+title.toLowerCase())?"arabic":"heritage";
  if(kind==="arabic"){
   drawing=variant===0?'<path d="M104 92h430M104 126h290" stroke="var(--art-accent)" stroke-width="2"/><text x="108" y="258" font-size="152" font-family="Noto Naskh Arabic,serif" fill="var(--art-deep)">ع</text><path d="M380 90v180M410 90v180M440 90v180" stroke="var(--art-blue)" stroke-width="3"/><rect x="472" y="90" width="70" height="176" fill="none" stroke="var(--art-deep)" stroke-width="2"/>':variant===1?'<rect x="72" y="70" width="210" height="220" fill="var(--art-blue)"/><text x="105" y="220" font-size="124" font-family="Noto Naskh Arabic,serif" fill="var(--art-deep)">ا</text><path d="M328 84h210M328 118h175M328 152h193M328 186h150" stroke="var(--art-accent)" stroke-width="4" stroke-linecap="round"/>':'<path d="M92 278c80-185 180-185 260 0M190 278c48-115 110-115 158 0M330 278c48-115 110-115 158 0" fill="none" stroke="var(--art-deep)" stroke-width="5"/><text x="225" y="185" font-size="90" font-family="Noto Naskh Arabic,serif" fill="var(--art-deep)">ع</text><path d="M92 80h445" stroke="var(--art-accent)" stroke-width="2"/>';
  }else{
   drawing=variant===0?'<path d="M320 62 470 148 470 284 320 330 170 284 170 148Z" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M320 62v268M170 148l300 136M470 148 170 284" stroke="var(--art-accent)" stroke-width="2"/><rect x="275" y="128" width="90" height="128" fill="var(--art-blue)"/>':variant===1?'<path d="M110 94h420M110 132h320" stroke="var(--art-accent)" stroke-width="2"/><path d="M170 165h300v135H170z" fill="var(--art-blue)"/><path d="M320 165v135M170 165l150 135 150-135" fill="none" stroke="var(--art-deep)" stroke-width="3"/>':'<path d="M320 54 370 170 500 180 402 258 430 330 320 272 210 330 238 258 140 180 270 170Z" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M320 80v175M190 180h260" stroke="var(--art-accent)" stroke-width="3"/>';
  }
 }else if(/math|algebra|geometry|statistic/.test(subject+" "+title.toLowerCase())){
  kind="mathematics";
  drawing=variant===0?'<path d="M92 278 250 82 405 278Z" fill="none" stroke="var(--art-deep)" stroke-width="5"/><circle cx="405" cy="143" r="66" fill="none" stroke="var(--art-accent)" stroke-width="5"/><path d="M92 315h445" stroke="var(--art-blue)" stroke-width="4"/><text x="285" y="150" font-size="45" fill="var(--art-deep)">x²</text>':variant===1?'<path d="M105 80v230M105 310h430" stroke="var(--art-deep)" stroke-width="4"/><path d="M135 275 230 210 318 230 435 105" fill="none" stroke="var(--art-accent)" stroke-width="6"/><circle cx="230" cy="210" r="9" fill="var(--art-deep)"/><circle cx="435" cy="105" r="9" fill="var(--art-deep)"/><text x="450" y="315" font-size="31" fill="var(--art-deep)">+</text>':'<rect x="100" y="76" width="165" height="165" fill="none" stroke="var(--art-deep)" stroke-width="4"/><circle cx="414" cy="160" r="85" fill="none" stroke="var(--art-accent)" stroke-width="4"/><path d="M265 76 414 245M100 241 265 76M328 160h172M414 75v170" stroke="var(--art-blue)" stroke-width="3"/>';
 }else if(/computer|software|coding|programming|digital|ict/.test(subject+" "+title.toLowerCase())){
  kind="computing";
  drawing=variant===0?'<rect x="90" y="70" width="460" height="245" rx="7" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M90 118h460M126 94h16M160 94h16M194 94h16" stroke="var(--art-accent)" stroke-width="4" stroke-linecap="round"/><text x="145" y="220" font-size="78" font-family="monospace" fill="var(--art-deep)">{ }</text><path d="M145 258h280M145 282h190" stroke="var(--art-accent)" stroke-width="4"/>':variant===1?'<path d="M90 85h460M90 145h460M90 205h460M90 265h460M150 60v250M250 60v250M350 60v250M450 60v250" stroke="var(--art-blue)" stroke-width="2"/><circle cx="150" cy="145" r="22" fill="var(--art-deep)"/><circle cx="350" cy="205" r="22" fill="var(--art-accent)"/><path d="M150 145 350 205 450 85" fill="none" stroke="var(--art-deep)" stroke-width="4"/>':'<rect x="100" y="70" width="440" height="250" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M100 115h440" stroke="var(--art-deep)" stroke-width="3"/><text x="130" y="185" font-size="28" font-family="monospace" fill="var(--art-deep)">const</text><path d="M245 171h220M130 226h310M130 270h180" stroke="var(--art-accent)" stroke-width="5" stroke-linecap="round"/>';
 }else if(/science|physics|chemistry|biology/.test(subject+" "+title.toLowerCase())){
  kind="science";
  drawing=variant===0?'<path d="M320 74c-140 0-210 110 0 222 210-112 140-222 0-222Z" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M320 74c140 0 210 110 0 222-210-112-140-222 0-222Z" fill="none" stroke="var(--art-accent)" stroke-width="4"/><circle cx="320" cy="185" r="18" fill="var(--art-deep)"/><circle cx="160" cy="185" r="10" fill="var(--art-accent)"/>':variant===1?'<path d="M270 72h100M292 72v75l-92 150h240l-92-150V72" fill="none" stroke="var(--art-deep)" stroke-width="5" stroke-linecap="round"/><path d="M232 250h176M250 218h140" stroke="var(--art-accent)" stroke-width="5"/><circle cx="300" cy="232" r="8" fill="var(--art-deep)"/><circle cx="355" cy="205" r="8" fill="var(--art-deep)"/>':'<path d="M90 278c75-125 150-125 225 0s150 125 235 0" fill="none" stroke="var(--art-deep)" stroke-width="5"/><path d="M90 205c75-125 150-125 225 0s150 125 235 0" fill="none" stroke="var(--art-accent)" stroke-width="4"/><circle cx="315" cy="242" r="13" fill="var(--art-deep)"/><path d="M100 82h440" stroke="var(--art-blue)" stroke-width="3"/>';
 }else if(/english|language|communication/.test(subject+" "+title.toLowerCase())){
  kind="language";
  drawing=variant===0?'<rect x="90" y="70" width="210" height="220" fill="var(--art-blue)"/><text x="112" y="226" font-size="130" font-weight="700" fill="var(--art-deep)">Aa</text><path d="M350 90h190M350 126h155M350 162h180M350 198h130M350 234h160" stroke="var(--art-accent)" stroke-width="5" stroke-linecap="round"/>':variant===1?'<text x="92" y="225" font-size="142" font-weight="800" fill="var(--art-deep)">A</text><text x="258" y="280" font-size="90" font-weight="500" fill="var(--art-accent)">b</text><text x="385" y="158" font-size="82" font-weight="800" fill="var(--art-deep)">?</text><path d="M92 294h440" stroke="var(--art-blue)" stroke-width="5"/>':'<rect x="95" y="82" width="450" height="220" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M125 125h145M125 160h220M125 195h165M125 230h250" stroke="var(--art-accent)" stroke-width="5"/><text x="390" y="245" font-size="86" font-weight="800" fill="var(--art-deep)">Aa</text>';
 }else{
  kind="general";
  drawing=variant===0?'<path d="M110 96h170v190H110zM280 96h250v190H280z" fill="var(--art-blue)"/><path d="M280 96v190M142 137h105M142 166h105M310 137h180M310 166h150M310 195h165" stroke="var(--art-deep)" stroke-width="4"/>':variant===1?'<path d="M110 95h420v190H110z" fill="none" stroke="var(--art-deep)" stroke-width="4"/><path d="M110 145h420M110 195h420M250 95v190M390 95v190" stroke="var(--art-accent)" stroke-width="3"/><path d="M250 145h140v50H250z" fill="var(--art-blue)"/>':'<path d="M120 85h165v215H120zM285 85h235v215H285z" fill="var(--art-blue)"/><path d="M285 85v215M320 130h155M320 170h120M320 210h145" stroke="var(--art-deep)" stroke-width="4"/>';
 }
 return '<div class="course-artwork art-'+kind+' art-'+size+'" role="img" aria-label="'+esc(title)+' course artwork"><svg viewBox="0 0 640 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="380" fill="var(--art-paper)"/>'+drawing+'<text class="art-title" x="34" y="352">'+safeLabel+'</text></svg></div>';
}
function courseCard(c){
 const enrolled=!!session&&profile?.role==="student"&&studentCourseIds.has(c.id);
 const checking=!!session&&profile?.role==="student"&&!studentEntitlementsLoaded;
 return '<article class="course course-card">'+courseArtwork(c)+'<div class="course-body"><div class="course-card-topline"><p class="course-kicker">'+esc(c.subject||"AL-BAYAAN COURSE")+'</p><span class="level">'+esc(c.level||"Course")+'</span></div><h3>'+esc(c.title)+'</h3>'+(enrolled?'<span class="pill active">Already enrolled</span>':checking?'<span class="pill">Checking access</span>':"")+'<p>'+esc(c.description||"Explore this course at Al-Bayaan College.")+'</p></div><div class="meta"><span>'+Number(c.lesson_count||0)+' lessons</span><span>'+Number(c.duration_value||0)+' '+esc(c.duration_unit||"weeks")+'</span></div><div class="price-row"><span class="price">'+money(c.price)+'</span><a class="btn small" href="course-details.html#course/'+encodeURIComponent(c.slug)+'">View Details</a></div></article>';
}
function renderHomeFeaturedCourses(){
 const target=$("#homeFeaturedCourses");
 if(!target)return;
 target.innerHTML=courses.slice(0,3).map(courseCard).join("");
}
async function ensureSupabase(){
 if(sb)return sb;
 const {SUPABASE_URL,SUPABASE_KEY}=window.ALBAYAAN_CONFIG||{};
 if(!SUPABASE_URL||!SUPABASE_KEY)throw new Error("The learning services are not configured.");
 if(!window.supabase?.createClient){
  if(!supabasePromise)supabasePromise=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";script.async=true;script.onload=resolve;script.onerror=()=>reject(new Error("Unable to load the secure learning service. Please check your connection and try again."));document.head.appendChild(script)});
  try{await supabasePromise}catch(error){supabasePromise=null;throw error}
 }
 if(!window.supabase?.createClient)throw new Error("The learning service could not be initialized.");
 sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
 sb.auth.onAuthStateChange((event)=>{if(event==="SIGNED_IN")return;Promise.resolve().then(async()=>{try{await identify();if(event==="PASSWORD_RECOVERY"&&params().page!=="reset")go("reset")}catch(error){console.error("Authentication state update failed",error)}})});
 return sb;
}
async function edgeFunctionErrorMessage(error,fallback){
 const response=error?.context;
 if(response&&typeof response.clone==="function"){
  try{const body=await response.clone().json();if(body?.error)return String(body.error);if(body?.message)return String(body.message)}catch{}
  try{const body=await response.clone().text();if(body)return body.slice(0,240)}catch{}
 }
 return error?.message||fallback;
}
async function loadPaymentMethods(){await ensureSupabase();const {data,error}=await sb.from("payment_methods").select("*").eq("is_enabled",true).order("display_order");if(error)throw error;methods=data||[];return methods}
async function identify(){
 await ensureSupabase();
 const {data,error}=await sb.auth.getSession();
 if(error)throw error;
 session=data.session;profile=null;
 if(session){
  // getSession reads the locally cached session. Verify it with Auth before
  // treating it as a live identity, so revoked sessions cannot leave the UI
  // appearing signed in while protected Edge Functions reject every action.
  const {data:verified,error:verifyError}=await sb.auth.getUser();
  if(verifyError){
   const invalidSession=[401,403].includes(Number(verifyError.status))||/session_not_found|session not found|invalid.*token|jwt expired/i.test(String(verifyError.code||"")+" "+String(verifyError.message||""));
   if(!invalidSession)throw verifyError;
   await sb.auth.signOut({scope:"local"});
   session=null;profile=null;
  }else if(!verified?.user||verified.user.id!==session.user.id){
   await sb.auth.signOut({scope:"local"});
   session=null;profile=null;
  }else{
   session={...session,user:verified.user};
  }
 }
 if(session){
  const {data:p,error:profileError}=await sb.from("profiles").select("*").eq("id",session.user.id).maybeSingle();
  if(profileError)throw profileError;
  profile=p;
  if(!profile||profile.account_status!=="approved"){await sb.auth.signOut({scope:"local"});session=null;profile=null;}
 }
 const account=$("#accountLink"),studentLinks=[$("#studentDashboardLink"),$("#studentDashboardFooterLink")].filter(Boolean),logout=$("#logoutBtn");
 const isAdmin=profile?.role==="admin";
 if(account){const label=account.querySelector(".nav-action-label");if(label)label.textContent=session?"My Account":"Sign in";account.classList.toggle("is-authenticated",!!session);account.setAttribute("aria-label",session?"My Account":"Sign in");account.title=session?"My Account":"Sign in";account.href=session?(isAdmin?"admin.html#admin/overview":"dashboard.html"):"login.html";}
 studentLinks.forEach(studentLink=>{studentLink.textContent="Student Dashboard";studentLink.href=session?(isAdmin?"admin.html#admin/students":"dashboard.html"):"login.html";});
 if(logout)logout.classList.toggle("hidden",!session);
 setupRealtimeSync();
}

function stopRealtimeSync(){if(realtimeRefreshTimer){clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=null}if(realtimeChannel&&sb)sb.removeChannel(realtimeChannel).catch(error=>console.warn("Realtime channel cleanup failed",error));realtimeChannel=null;realtimeIdentity=null}
function queueRealtimeRefresh(){if(realtimeRefreshTimer)clearTimeout(realtimeRefreshTimer);realtimeRefreshTimer=setTimeout(()=>{realtimeRefreshTimer=null;refreshRealtimeView().catch(error=>console.warn("Realtime refresh failed",error))},350)}
async function refreshRealtimeView(){if(document.hidden)return;const {page}=params();if(page==="admin"&&profile?.role==="admin"){await identify();if(currentTab==="course-content")await refreshPublicCourses();if(currentTab==="packages")await refreshPublicPackages();await loadAdmin();return}if(["dashboard","learn","courses","course","packages","package","home"].includes(page)){await refreshPublicCourses();if(["packages","package","home"].includes(page))await refreshPublicPackages();if(page==="home"){applyLanguage();await loadPublicSiteContent()}else await render()}}
function setupRealtimeSync(){if(!sb)return;const identity=session?.user?.id||"public",role=profile?.role==="admin"?"admin":session?"student":"anon",key=role+":"+identity;if(realtimeChannel&&realtimeIdentity===key)return;stopRealtimeSync();realtimeIdentity=key;const channel=sb.channel("albayaan-sync-"+role+"-"+identity);const watch=(table,filter=null)=>{for(const event of ["INSERT","UPDATE"]){const config={event,schema:"public",table};if(filter)config.filter=filter;channel.on("postgres_changes",config,queueRealtimeRefresh)}};if(role==="admin"){["profiles","payment_requests","course_entitlements","courses","course_sections","lessons","course_materials","announcements","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}else if(role==="student"){watch("profiles","id=eq."+identity);watch("course_entitlements","student_id=eq."+identity);watch("student_id=eq."+identity);["courses","course_sections","lessons","course_materials","announcements","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}else{["courses","packages","package_courses","payment_methods","site_content"].forEach(table=>watch(table))}realtimeChannel=channel;channel.subscribe((status,error)=>{if(status==="CHANNEL_ERROR"||status==="TIMED_OUT")console.warn("Al-Bayaan live updates unavailable; resume refresh remains active.",error||status)});if(!syncResumeHandlersInstalled){syncResumeHandlersInstalled=true;const resume=()=>{if(document.hidden||Date.now()-lastResumeSync<4000)return;lastResumeSync=Date.now();if(["admin","dashboard","learn","courses","course","packages","package","home"].includes(params().page))refreshRealtimeView().catch(error=>console.warn("Resume refresh failed",error))};document.addEventListener("visibilitychange",()=>{if(!document.hidden)resume()});window.addEventListener("focus",resume)}}

function applyLanguage(){const so=lang==="so";const languageLabel=$("#language")?.querySelector(".language-label");if(languageLabel)languageLabel.textContent=so?"EN":"SO";$("#language")?.setAttribute("aria-label",so?"Switch language to English":"Switch language to Somali");const links=$("#links")?.querySelectorAll("a")||[];const nav=so?["Hoyga","Koorsooyinka","Xirmooyinka","Nagu Saabsan","Dashboard-ka ardayga"]:["Home","Courses","Packages","About Us","Student Dashboard"];links.forEach((a,i)=>{if(nav[i])a.textContent=nav[i]});const account=$("#accountLink");if(account){const label=account.querySelector(".nav-action-label");if(label)label.textContent=session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in");account.classList.toggle("is-authenticated",!!session);account.setAttribute("aria-label",session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in"));account.title=session?(so?"Akoonkayga":"My Account"):(so?"Soo gal":"Sign in")}const logout=$("#logoutBtn");if(logout)logout.textContent=so?"Ka bax":"Sign out";document.querySelectorAll("[data-en][data-so]").forEach(el=>{const value=so?el.getAttribute("data-so"):el.getAttribute("data-en");if(value!==null)el.textContent=value});
if(!so)return;const dict={"Explore courses":"Baadh koorsooyinka","Create student account":"Samee akoon arday","View all courses":"Eeg dhammaan koorsooyinka","Start learning":"Bilow waxbarashada","Explore our courses":"Baadh koorsooyinkayaga","How learning works":"Sida waxbarashadu u shaqayso","Browse courses":"Eeg koorsooyinka","Knowledge that opens doors.":"Aqoontu waxay furtaa albaabada.","Choose a course":"Dooro koorso","Submit payment":"Gudbi lacag-bixinta","Get permanent access":"Hel gelitaan joogto ah","Course details":"Faahfaahinta koorsada","Enrolment":"Isdiiwaangelin","One-time payment":"Hal mar bixi","Student sign in":"Gelitaanka ardayga","Create your account":"Samee akoonkaaga","Student dashboard":"Dashboard-ka ardayga","Payment history":"Taariikhda lacag-bixinta","My courses":"Koorsooyinkayga","Payment submission":"Gudbinta lacag-bixinta","Payment method":"Habka lacag-bixinta","Transaction reference":"Tixraaca macaamilka","Payment screenshot":"Sawirka caddeynta lacag-bixinta","Submit payment request":"Gudbi codsiga lacag-bixinta","Admin dashboard":"Dashboard-ka maamulka","First administrator setup":"Dejinta maamulaha koowaad","Activate first administrator":"Hawl geli maamulaha koowaad","Overview":"Guudmar","Payments":"Lacag-bixinnada","Content":"Macluumaadka casharrada","Students":"Ardayda","Settings":"Dejinta","Save new password":"Kaydi furaha sirta cusub","Change my password":"Beddel furahayga sirta","Sign in":"Soo gal","Home":"Hoyga","Courses":"Koorsooyinka","Packages":"Xirmooyinka","Register":"Isdiiwaangeli","Forgot password?":"Ma illowday furaha sirta?","Back to courses":"Ku noqo koorsooyinka","Back to dashboard":"Ku noqo dashboard-ka","Certificate available":"Shahaado ayaa la heli karaa","No courses yet. Choose a course and submit a payment request to get started.":"Weli koorso ma lihid. Dooro koorso oo gudbi codsiga lacag-bixinta si aad u bilowdo.","No payment requests have been submitted.":"Weli codsi lacag-bixin lama gudbin.","Your password has been updated.":"Furahaaga sirta waa la cusboonaysiiyay.", "AL-BAYAAN COLLEGE · ONLINE LEARNING":"AL-BAYAAN COLLEGE · WAXBARASHO INTERNET AH","Build your skills with structured courses from Al-Bayaan College. Learn at your own pace and access your purchased learning materials from one place.":"Kobci xirfadahaaga adigoo adeegsanaya koorsooyinka Al-Bayaan College. Wax ku baro xawaarahaaga, kana gal agabka koorsooyinka aad iibsatay hal meel.","Choose a course and view its full details and enrolment instructions.":"Dooro koorso si aad u aragto faahfaahinteeda iyo tilmaamaha isdiiwaangelinta.","Browse the programmes currently offered by Al-Bayaan College.":"Eeg barnaamijyada waxbarasho ee hadda ay bixiso Al-Bayaan College.","View the available learning packages and contact the college to confirm current inclusions.":"Dooro xirmo si aad u aragto koorsooyinka ku jira ee la xaqiijiyay.","View details":"Eeg faahfaahinta","Enroll in this course":"Isku qor koorsadan","View package":"Eeg xirmada","Continue to payment":"U gudub lacag-bixinta","About this course":"Ku saabsan koorsadan","This programme is offered by Al-Bayaan College. Course materials are available to enrolled students after their payment is approved.":"Barnaamijkan waxaa bixisa Al-Bayaan College. Agabka koorsada waxaa heli kara ardayda la diiwaangeliyay marka lacag-bixintooda la ansixiyo.","Pay once and keep access permanently after approval.":"Hal mar bixi, kadibna hel gelitaan joogto ah marka la ansixiyo.","Complete the payment details. Access is granted after manual verification.":"Buuxi faahfaahinta lacag-bixinta. Gelitaanka waxaa la siinayaa marka gacanta lagu xaqiijiyo.","Send the amount using one of the payment methods. Upload the payment screenshot and enter your transaction reference.":"Ku dir lacagta mid ka mid ah hababka lacag-bixinta. Soo geli sawirka caddeynta lacag-bixinta oo geli tixraaca macaamilka.","Your course is not active until an administrator verifies your transaction.":"Koorsadaadu ma shaqaynayso ilaa maamule xaqiijiyo macaamilkaaga.","Student sign in":"Gelitaanka ardayga","Sign in to continue to your student dashboard.":"Soo gal si aad u gasho dashboard-ka ardayga.","Register using a username and password. Your account must be approved first.":"Isku diiwaangeli magac isticmaale iyo furaha sirta. Akoonkaaga waa in marka hore la ansixiyaa.","Full name":"Magaca oo buuxa","Email address":"Magaca isticmaalaha","Password":"Furaha sirta","Confirm password":"Xaqiiji furaha sirta","Forgot password?":"Ma illowday furaha sirta?","Already registered? Sign in":"Hore ma u diiwaangashan tahay? Soo gal","Create an account":"Samee akoon","Contact the college administrator to request a password reset.":"La xiriir maamulka kulliyadda si aad u codsato dib-u-dejinta furaha sirta.","Reset password":"Dib u deji furaha sirta","Send reset email":"La xiriir maamulka","Welcome back,":"Soo dhawoow,","Courses with access":"Koorsooyinka aad geli karto","Pending payments":"Lacag-bixinnada sugaya","Approved payments":"Lacag-bixinnada la ansixiyay","Payment requests":"Codsiyada lacag-bixinta","Approved course purchases remain available permanently unless the college revokes access.":"Koorsooyinka la ansixiyay waxay ahaanayaan kuwo si joogto ah loo heli karo ilaa kulliyaddu ka noqoto gelitaanka.","Permanent access":"Gelitaan joogto ah","Open learning page":"Fur bogga waxbarashada","Course / package":"Koorso / xirmo","Amount":"Lacagta","Method":"Habka","Reference":"Tixraac","Status":"Xaalad","Date":"Taariikh","Account settings":"Dejinta akoonka","New password":"Furaha sirta cusub","Learning page":"Bogga waxbarashada","Your learning materials are protected by course access.":"Agabka waxbarashada waxaa ilaaliya oggolaanshaha koorsada.","No matching courses.":"Lama helin koorsooyin ku habboon.","No course access records.":"Ma jiraan diiwaanno gelitaan koorso.","Only administrators can manage students and course material.":"Maamulayaasha oo keliya ayaa maamuli kara ardayda iyo agabka koorsooyinka.","Manage access":"Maamul gelitaanka","Grant course":"Sii koorso","View":"Eeg","Approve":"Ansixi","Reject":"Diid","Edit":"Wax ka beddel","Save course":"Kaydi koorsada","Add level":"Ku dar qayb","Create lesson":"Samee cashar","Upload PDF":"Soo geli PDF","Save package":"Kaydi xirmada","Save payment methods":"Kaydi hababka lacag-bixinta","Change my password":"Beddel furahayga sirta","Update password":"Cusboonaysii furaha sirta","Pending":"Sugaya","Approved":"La ansixiyay","Rejected":"La diiday","Active":"Firfircoon","Suspended":"La hakiyay","Restore":"Soo celi","View details":"Eeg faahfaahinta","Search courses or subjects":"Raadi koorso ama maaddo","All levels":"Dhammaan heerarka","Beginner":"Bilow","Intermediate":"Dhexdhexaad","Advanced":"Sare","School":"Dugsi","Secondary":"Dugsi sare","University":"Jaamacad","Search":"Raadi"};document.documentElement.lang=so?'so':'en';const walker=document.createTreeWalker(app,NodeFilter.SHOW_TEXT);let node;while((node=walker.nextNode())){const key=node.nodeValue.trim();if(dict[key])node.nodeValue=node.nodeValue.replace(key,dict[key]);}}
async function refreshPublicPackages(){try{await ensureSupabase();const {data,error}=await sb.from("packages").select("*").eq("is_active",true).order("display_order");if(error||!data?.length)return;const previous=[...packages];packages.splice(0,packages.length,...data.map(row=>({...previous.find(p=>p.id===row.id),...row})));const grid=$("#packagesGrid");if(grid)grid.innerHTML=packages.map(p=>'<article class="package"><span class="eyebrow">Al-Bayaan package</span><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price)+'</div><p>'+esc(p.description||"One-time learning package.")+'</p><ul><li>One-time payment</li><li>Manual payment verification</li><li>Access after approval</li></ul><a class="btn" href="package-details.html#package/'+encodeURIComponent(p.slug)+'">View package</a></article>').join("");const {page,slug}=params();if(page==="package"){const p=packages.find(x=>x.slug===decodeURIComponent(slug));if(p){const price=$("#packagePrice"),description=$("#packageDescription");if(price)price.textContent=money(p.price);if(description)description.textContent=p.description||"One-time learning package.";const heading=$(".page-title");if(heading)heading.textContent=p.name+" package"}}}catch(error){console.warn("Public package refresh failed",error)}}
async function refreshPublicCourses(){try{await ensureSupabase();const {data,error}=await sb.from("courses").select("*").eq("is_published",true).order("display_order");if(error)throw error;const previous=[...courses];const mapped=(data||[]).map(row=>{const old=previous.find(c=>c.id===row.id||c.slug===row.slug)||{};const subject=String(row.subject||"").toLowerCase();const fallback=previous.find(c=>String(c.subject||"").toLowerCase()===subject&&c.image)||previous[0]||{};return {...old,...row,image:old.image||fallback.image||"",image_alt:old.image_alt||fallback.image_alt||("Course materials for "+row.title)}});courses.splice(0,courses.length,...mapped);studentCourseIds.clear();studentEntitlementsLoaded=true;if(session&&profile?.role==="student"){studentEntitlementsLoaded=false;const {data:entitlements,error:entitlementError}=await sb.from("course_entitlements").select("course_id,expires_at").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+new Date().toISOString());if(entitlementError)throw entitlementError;(entitlements||[]).forEach(row=>{if(row.course_id)studentCourseIds.add(row.course_id)});studentEntitlementsLoaded=true}const grid=$("#courseGrid");if(grid)grid.innerHTML=courses.map(courseCard).join("");const {page,slug}=params();if(page==="course"){const item=courses.find(c=>c.slug===decodeURIComponent(slug));if(item){app.innerHTML=await courseDetail(item.slug);bindPage("course");applyLanguage()}}}catch(error){studentEntitlementsLoaded=false;studentCourseIds.clear();console.warn("Public course catalogue or enrollment refresh failed",error)}}
async function loadPublicSiteContent(){try{await ensureSupabase();const {data,error}=await sb.from("site_content").select("*").eq("id",true).maybeSingle();if(error||!data)return;const suffix=lang==="so"?"so":"en";const fields=[["homeHeroTitle","hero_title"],["homeHeroSubtitle","hero_subtitle"],["homeHeroDescription","hero_description"],["homeIntroTitle","intro_title"],["homeIntroDescription","intro_description"]];for(const [id,key] of fields){const el=$("#"+id);if(el)el.textContent=data[key+"_"+suffix]||el.textContent}}catch(error){console.warn("Homepage content could not be refreshed",error)}}
function go(page){
 const route=String(page).split("/")[0];
 const files={home:"index.html",courses:"courses.html",course:"course-details.html",packages:"packages.html",package:"package-details.html",about:"about.html",checkout:"checkout.html",login:"login.html",register:"register.html",dashboard:"dashboard.html",learn:"learning.html",admin:"admin.html",reset:"reset-password.html",bootstrap:"bootstrap.html"};
 const target=(files[route]||"index.html")+(route==="home"?"":"#"+page);
 location.assign(target);
}
async function home(){return '<section class="hero"><div class="shell hero-grid"><div><div class="eyebrow">AL-BAYAAN COLLEGE · ONLINE LEARNING</div><h1>Knowledge that opens doors.</h1><p>Build your skills with structured courses from Al-Bayaan College. Learn at your own pace and access your purchased learning materials from one place.</p><div class="actions" style="margin-top:24px;justify-content:center;display:none"></div><div class="actions" style="margin-top:24px"><a class="btn" href="courses.html">Explore courses</a><a class="btn light" href="register.html">Create student account</a></div></div><div class="hero-crest"><img src="al%20bayaan%20logo.png" alt="Al-Bayaan College crest"></div></div></section><section class="section"><div class="shell"><div class="section-head"><div><div class="eyebrow">Start learning</div><h2>Explore our courses</h2><p class="sub">Choose a course and view its full details and enrolment instructions.</p></div><a class="btn light" href="#courses">View all courses</a></div><div class="grid">'+courses.slice(0,3).map(courseCard).join("")+'</div></div></section><section class="section tint"><div class="shell"><div class="section-head"><div><div class="eyebrow">Simple enrolment</div><h2>How learning works</h2></div></div><div class="grid"><div class="panel"><h3>01. Choose a course</h3><p class="muted">Compare the course details and one-time price.</p></div><div class="panel"><h3>02. Submit payment</h3><p class="muted">Pay using Zaad or Waafi and submit your transaction reference and screenshot.</p></div><div class="panel"><h3>03. Get permanent access</h3><p class="muted">After the college verifies your payment, your course remains available in your dashboard.</p></div></div></div></section><section class="section"><div class="shell banner"><div><h2>Take the next step in your education.</h2><p>Explore courses and find the right place to begin.</p></div><a class="btn" style="background:white;color:var(--navy)" href="courses.html">Browse courses</a></div></section>'}
async function coursesPage(){return shell("Courses","Browse the programmes currently offered by Al-Bayaan College.",'<div class="toolbar"><div class="field" style="max-width:330px"><input id="courseSearch" placeholder="Search courses or subjects"></div><select id="courseFilter" style="max-width:190px;padding:11px;border:1px solid var(--border);border-radius:7px"><option value="">All levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div><div class="grid" id="courseGrid">'+courses.map(courseCard).join("")+'</div>')}
function packagesPage(){return shell("Packages","Browse the available learning packages and check the current included courses before enrolling.",'<div class="grid" id="packagesGrid">'+packages.map(p=>'<article class="package"><span class="eyebrow">Al-Bayaan package</span><h3>'+esc(p.name)+'</h3><div class="price">'+money(p.price)+'</div><p>'+esc(p.description||"Package inclusions are configured by the college.")+'</p><ul><li>One-time payment</li><li>Manual payment verification</li><li>Access after approval</li></ul><a class="btn" href="package-details.html#package/'+encodeURIComponent(p.slug)+'">View package</a></article>').join("")+'</div>')}

async function courseDetail(slug){const c=courses.find(x=>x.slug===slug);if(!c)return shell("Course not found","",'<a class="btn" href="courses.html">Back to courses</a>');currentCourse=c;const enrolled=!!session&&profile?.role==="student"&&studentCourseIds.has(c.id);const checking=!!session&&profile?.role==="student"&&!studentEntitlementsLoaded;const enrolment=enrolled?'<div class="eyebrow">Already Enrolled</div><p class="muted">You already have access to this course.</p><a class="btn" style="width:100%;margin:14px 0" href="learning.html#learn/'+encodeURIComponent(c.slug)+'">View Course</a>':checking?'<div class="eyebrow">Checking access</div><p class="muted">Your course access is being checked.</p><button class="btn" style="width:100%;margin:14px 0" type="button" disabled>Checking access…</button>':'<div class="eyebrow">Enrolment</div><h2 style="font-size:31px;margin:8px 0">'+money(c.price)+'</h2><p class="muted">Pay once and keep access permanently after approval.</p><a class="btn" style="width:100%;margin:14px 0" href="checkout.html#checkout/course/'+c.id+'">Enroll in this course</a>';return shell("Course details",esc(c.subject||"Course")+' · '+esc(c.level||""),'<div class="cols"><div><div class="course-hero"><div><span class="level">'+esc(c.level||"Course")+'</span><h2>'+esc(c.title)+'</h2><p>'+esc(c.description)+'</p><div class="meta"><span>'+c.lesson_count+' lessons</span><span>'+c.duration_value+' '+esc(c.duration_unit)+'</span><span>One-time access</span></div></div><div class="course-detail-art">'+courseArtwork(c,"detail")+'</div></div><div class="panel" style="margin-top:20px"><h3>About this course</h3><p class="muted">This programme is offered by Al-Bayaan College. Course materials are available to enrolled students after their payment is approved.</p><p><b>Access type:</b> One-time payment. No monthly renewal.</p></div></div><aside class="panel">'+enrolment+'<p class="muted" style="font-size:12px">Payments are manually verified by the college using Zaad or Waafi.</p></aside></div>')}
function packageDetail(slug){const p=packages.find(x=>x.slug===slug);if(!p)return shell("Package not found","",'<a class="btn" href="packages.html">Back to packages</a>');return shell(p.name+" package","One-time package payment.",'<div class="cols"><div class="panel"><h3>Package contents</h3><div id="packageInclusions" aria-live="polite"><p class="muted">Package name, price and details are ready. Checking the current included courses…</p></div></div><aside class="panel"><div class="price" id="packagePrice">'+money(p.price)+'</div><p class="muted" id="packageDescription">'+esc(p.description||"One-time learning package.")+'</p><a class="btn" id="packageEnroll" style="width:100%;margin-top:12px;pointer-events:none;opacity:.55" aria-disabled="true">Enrolment unavailable</a></aside></div>')}

async function loadPackageInclusions(slug){const p=packages.find(x=>x.slug===slug);if(!p)return;const panel=$("#packageInclusions"),button=$("#packageEnroll");if(!panel||!button)return;try{await ensureSupabase();const [{data,error},{data:dbCourses,error:courseError}]=await Promise.all([sb.from("package_courses").select("course_id").eq("package_id",p.id),sb.from("courses").select("id,title,slug").eq("is_published",true)]);if(error)throw error;if(courseError)throw courseError;const ids=new Set((data||[]).map(x=>x.course_id));const included=[...ids].map(id=>dbCourses.find(c=>c.id===id)||courses.find(c=>c.id===id)).filter(Boolean);if(!included.length){panel.innerHTML='<p class="muted">The college has not confirmed the courses included in this package yet. Please contact the college for current package contents.</p>';button.textContent="Enrolment unavailable";return}panel.innerHTML='<ul class="package-inclusions">'+included.map(c=>'<li>'+esc(c.title)+'</li>').join("")+'</ul>';button.href="checkout.html#checkout/package/"+encodeURIComponent(p.id);button.textContent="Continue to enrolment";button.style.pointerEvents="auto";button.style.opacity="1";button.removeAttribute("aria-disabled")}catch(error){panel.innerHTML='<p class="muted">Package details are available, but the current inclusions could not be loaded. Please contact the college for confirmation.</p>';button.textContent="Enrolment unavailable"}}

function authForm(register=false){return shell(register?"Create your account":"Student sign in",register?"Create a student account using a username and password. Your account will be reviewed by the college before you can sign in.":"Sign in using your approved username and password.",'<div style="max-width:480px;margin:0 auto" class="panel"><form id="authForm" class="stack">'+(register?'<div class="field"><label>Full name</label><input name="name" required minlength="2" maxlength="100" autocomplete="name"></div>':'')+'<div class="field"><label>Username</label><input name="username" required minlength="3" maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocomplete="username" autocapitalize="none" spellcheck="false"></div><div class="field"><label>Password</label><input type="password" name="password" required minlength="8" maxlength="128" autocomplete="'+(register?'new-password':'current-password')+'"></div>'+(register?'<div class="field"><label>Confirm password</label><input type="password" name="confirm" required minlength="8" maxlength="128" autocomplete="new-password"></div>':'')+'<button class="btn" type="submit">'+(register?"Submit registration":"Sign in")+'</button><div id="authMessage" aria-live="polite"></div></form><div class="actions" style="margin-top:18px"><a class="muted" href="'+(register?"login.html":"register.html")+'">'+(register?"Already have an account? Sign in":"Create a student account")+'</a></div>'+(register?'<p class="muted" style="font-size:13px;margin-top:14px">After registration, the college must approve your account. You can sign in once it is approved.</p>':'<p class="muted" style="font-size:13px;margin-top:14px">If you have forgotten your password, contact the college administrator.</p>')+'</div>')}

async function checkout(type,id){if(!session){go("login");return}let offering=type==="course"?courses.find(x=>x.id===id):packages.find(x=>x.id===id);if(!offering)return;try{await loadPaymentMethods()}catch(error){return shell("Payment methods unavailable","",msg(error.message,"error"))}if(!methods.length)return shell("Payment unavailable","",msg("The college has not enabled a payment method yet. Please contact the college.","error"));const title=offering.title||offering.name;return shell("Payment submission","Complete the payment details. Access is granted after manual verification.",'<div class="cols"><div class="panel"><h3>'+esc(title)+'</h3><div class="price">'+money(offering.price)+'</div><p class="muted">One-time payment · USD</p><div class="notice">Send the amount using one of the payment methods. Upload the payment screenshot and enter your transaction reference.</div><form id="payForm" class="stack" style="margin-top:18px"><div class="field"><label>Payment method</label><select name="method" required>'+methods.map(m=>'<option value="'+m.id+'">'+esc(m.display_name)+' — '+esc(m.account_reference)+'</option>').join("")+'</select></div><div class="field"><label>Transaction reference</label><input name="reference" required minlength="4" maxlength="120"></div><div class="field"><label>Payment screenshot (JPG, PNG or WebP, max 5 MB)</label><input type="file" name="proof" required accept="image/jpeg,image/png,image/webp"></div><button class="btn" type="submit">Submit payment request</button><div id="payMessage"></div></form></div><aside class="panel"><h3>Payment instructions</h3>'+methods.map(m=>'<div class="lesson"><b>'+esc(m.display_name)+'</b><h2>'+esc(m.account_reference)+'</h2><small class="muted">'+esc(m.instructions||"Send the payment to this number.")+'</small></div>').join("")+'<p class="muted" style="font-size:12px">Your course is not active until an administrator verifies your transaction.</p></aside></div>')}
async function dashboard(){
 try{
  if(!session){go("login");return ""}
  const now=new Date().toISOString();
  const {data:access,error:accessError}=await sb.from("course_entitlements").select("course_id,status,expires_at,created_at").eq("student_id",session.user.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+now).order("created_at",{ascending:false});
  if(accessError)throw accessError;
  const courseIds=[...new Set((access||[]).map(x=>x.course_id).filter(Boolean))];
  let paymentHistory=[],paymentHistoryError=null;
  try{
   const {data:payments,error:paymentError}=await sb.from("payment_requests")
    .select("id,course_id,package_id,amount,currency,status,transaction_reference,submitted_at,reviewed_at,internal_review_note")
    .eq("student_id",session.user.id).order("submitted_at",{ascending:false}).limit(30);
   if(paymentError)throw paymentError;
   paymentHistory=payments||[];
  }catch(error){paymentHistoryError=error;console.error("Student payment history could not be loaded",error)}

  let grantedCourses=[];
  if(courseIds.length){
   const {data:dbCourses,error:courseError}=await sb.from("courses").select("id,slug,title,description,subject,level,lesson_count,display_order").in("id",courseIds).order("display_order");
   if(courseError)throw courseError;
   const local=new Map(courses.map(c=>[c.id,c])),remote=new Map((dbCourses||[]).map(c=>[c.id,c]));
   grantedCourses=courseIds.map(id=>({...local.get(id),...remote.get(id)})).filter(c=>c.id&&c.slug);
  }
  studentAnnouncementsCache=[];
  studentAnnouncementReadIds=new Set();
  try{
   const [{data:announcements,error:announcementError},{data:reads,error:readError}]=await Promise.all([
    sb.from("announcements").select("id,title,body,published_at,created_at").eq("is_published",true).order("published_at",{ascending:false}).limit(30),
    sb.from("announcement_reads").select("announcement_id").eq("student_id",session.user.id)
   ]);
   if(announcementError)throw announcementError;
   if(readError)throw readError;
   studentAnnouncementsCache=announcements||[];
   studentAnnouncementReadIds=new Set((reads||[]).map(item=>item.announcement_id));
  }catch(notificationError){console.warn("Student announcements could not be loaded",notificationError)}
  const paymentRowsHtml=paymentHistory.map(payment=>{
   const offering=courses.find(course=>course.id===payment.course_id)?.title||packages.find(item=>item.id===payment.package_id)?.name||"Course or package";
   const status=String(payment.status||"pending").toLowerCase();
   const reason=status==="rejected"&&payment.internal_review_note?'<small class="student-payment-reason">Reason: '+esc(payment.internal_review_note)+'</small>':"";
   return '<tr><td><strong>'+esc(offering)+'</strong><small>'+esc(date(payment.submitted_at))+'</small></td><td>'+money(payment.amount)+' '+esc(payment.currency||"USD")+'</td><td><span class="pill '+esc(status)+'">'+esc(status)+'</span>'+reason+'</td></tr>';
  }).join("");
  const paymentHistoryHtml='<section class="student-payment-history"><div class="student-payment-history-head"><div><h2>Payment history</h2><p class="muted">Your submitted payment requests and their review status.</p></div></div>'+
   (paymentHistoryError?'<p class="muted">Payment history is temporarily unavailable. Your course access is unaffected.</p>':paymentHistory.length?'<div class="tablewrap"><table class="table"><thead><tr><th>Course / package</th><th>Amount</th><th>Status</th></tr></thead><tbody>'+paymentRowsHtml+'</tbody></table></div>':'<div class="empty">You have not submitted a payment request yet.</div>')+'</section>';
  const unreadCount=studentAnnouncementsCache.filter(item=>!studentAnnouncementReadIds.has(item.id)).length;
  return shell("My learning","Welcome back, "+esc(profile?.full_name||profile?.username||"Student")+".",
   '<div class="student-dashboard-notification-anchor"><div class="student-notification-wrap" id="studentNotifications"><button type="button" class="student-notification-bell" id="studentNotificationBell" aria-label="Open notifications" aria-haspopup="dialog" aria-controls="studentNotificationPanel" aria-expanded="false" title="Notifications"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="student-notification-count" id="studentNotificationCount" '+(unreadCount?"":'hidden')+'>'+unreadCount+'</span></button><div class="student-notification-panel" id="studentNotificationPanel" role="dialog" aria-label="Notifications" hidden><div class="student-notification-panel-head"><strong>Notifications</strong><div class="student-notification-panel-head-actions"><span>'+studentAnnouncementsCache.length+'</span><button type="button" class="student-notification-close" id="studentNotificationClose" aria-label="Close notifications">×</button></div></div><div class="student-notification-panel-body" id="studentNotificationPanelBody"></div></div></div></div>'+
   '<div class="student-learning-summary"><div><span class="eyebrow">YOUR LEARNING LIBRARY</span><h2>Courses you own</h2><p class="muted">Your granted courses and their learning materials are collected here.</p></div><div class="student-summary-actions"><div class="student-course-count"><strong>'+courseIds.length+'</strong><span>Paid courses</span></div></div></div>' +
   (grantedCourses.length?'<div class="student-learning-grid">'+grantedCourses.map(c=>'<article class="student-course-card"><div class="student-course-art">'+courseArtwork(c,"student")+'</div><div class="student-course-card-top"><span class="eyebrow">'+esc(c.subject||"AL-BAYAAN COURSE")+'</span><span class="pill paid">Paid</span></div><h3>'+esc(c.title)+'</h3><p class="muted">'+esc(c.description||"Your course materials are ready.")+'</p><div class="student-course-meta"><span>'+esc(c.level||"Course")+'</span><span>'+Number(c.lesson_count||0)+' lessons</span></div><a class="btn" href="learning.html#learn/'+encodeURIComponent(c.slug)+'">Open course</a></article>').join("")+'</div>':'<div class="panel student-empty"><h3>Your courses will appear here</h3><p class="muted">There are no active course grants on your account yet. Once the college grants a course, it will appear here with a Paid label.</p></div>')
   +paymentHistoryHtml
  );
 }catch(error){console.error("Student dashboard load failed",error);return shell("Student dashboard unavailable","Your sign-in is still active.",msg(error?.message||"Your granted courses could not be loaded. Please retry.","error")+'<a class="btn small" href="dashboard.html" style="margin-top:14px">Try again</a>')}
}
function bindStudentNotifications(){
 const wrap=$("#studentNotifications"),bell=$("#studentNotificationBell"),panel=$("#studentNotificationPanel"),body=$("#studentNotificationPanelBody"),count=$("#studentNotificationCount"),close=$("#studentNotificationClose");
 if(!wrap||!bell||!panel||!body)return;
 const unread=()=>studentAnnouncementsCache.filter(a=>!studentAnnouncementReadIds.has(a.id)).length;
 const updateCount=()=>{const value=unread();if(count){count.textContent=String(value);count.hidden=value===0}bell.setAttribute("aria-label",value?value+" unread notifications":"Open notifications");bell.title=value?value+" unread notifications":"Notifications"};
 const closePanel=()=>{panel.hidden=true;bell.setAttribute("aria-expanded","false")};
 const showList=()=>{
  panel.querySelector(".student-notification-panel-head strong").textContent="Notifications";
  body.innerHTML=studentAnnouncementsCache.length?'<div class="student-notification-list">'+studentAnnouncementsCache.map(a=>'<button type="button" class="student-announcement-open '+(studentAnnouncementReadIds.has(a.id)?"is-read":"is-unread")+'" data-id="'+a.id+'"><span class="student-announcement-dot" aria-hidden="true"></span><span><strong>'+esc(a.title)+'</strong><small>'+esc(new Date(a.published_at||a.created_at).toLocaleDateString())+'</small></span><span class="student-announcement-chevron" aria-hidden="true">›</span></button>').join("")+'</div>':'<div class="student-notification-empty">You’re all caught up. New college updates will appear here.</div>';
  body.querySelectorAll(".student-announcement-open").forEach(button=>button.onclick=()=>openAnnouncement(button.dataset.id));
 };
 const openAnnouncement=async id=>{
  const announcement=studentAnnouncementsCache.find(a=>a.id===id);if(!announcement)return;
  body.innerHTML='<div class="student-notification-detail"><button type="button" class="student-notification-back">‹ All notifications</button><h3>'+esc(announcement.title)+'</h3><small>'+esc(new Date(announcement.published_at||announcement.created_at).toLocaleString())+'</small><p>'+esc(announcement.body).replace(/\\n/g,"<br>")+'</p></div>';
  const back=body.querySelector(".student-notification-back");if(back)back.onclick=showList;
  if(!studentAnnouncementReadIds.has(id)){
   const {error}=await sb.from("announcement_reads").insert({announcement_id:id,student_id:session.user.id});
   if(error&&error.code!=="23505"){body.querySelector(".student-notification-detail")?.insertAdjacentHTML("beforeend",msg("This notification could not be marked as read. "+error.message,"error"))}
   else{studentAnnouncementReadIds.add(id);updateCount()}
  }
 };
 bell.onclick=()=>{panel.hidden=!panel.hidden;bell.setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)showList()};
 if(close)close.onclick=closePanel;
 if(!studentNotificationDismissHandlersBound){
  document.addEventListener("pointerdown",event=>{
   const activeWrap=$("#studentNotifications"),activePanel=$("#studentNotificationPanel"),activeBell=$("#studentNotificationBell");
   if(activeWrap&&activePanel&&!activePanel.hidden&&!activeWrap.contains(event.target)){activePanel.hidden=true;activeBell?.setAttribute("aria-expanded","false")}
  });
  document.addEventListener("keydown",event=>{
   if(event.key!=="Escape")return;
   const activePanel=$("#studentNotificationPanel"),activeBell=$("#studentNotificationBell");
   if(activePanel&&!activePanel.hidden){activePanel.hidden=true;activeBell?.setAttribute("aria-expanded","false");activeBell?.focus()}
  });
  studentNotificationDismissHandlersBound=true;
 }
 updateCount();
}

async function learn(slug){
 if(!session){go("login");return ""}
 let course=courses.find(x=>x.slug===slug);
 const {data:dbCourse,error:courseError}=await sb.from("courses").select("*").eq("slug",slug).maybeSingle();
 if(courseError)throw courseError;
 if(dbCourse)course={...(course||{}),...dbCourse};
 if(!course)return shell("Course not found","",'<a class="btn" href="dashboard.html">Dashboard</a>');
 const {data:access,error:accessError}=await sb.from("course_entitlements").select("id").eq("student_id",session.user.id).eq("course_id",course.id).eq("status","active").or("expires_at.is.null,expires_at.gt."+new Date().toISOString()).limit(1);
 if(accessError)throw accessError;
 if(profile?.role!=="admin"&&!access?.length)return shell("Course access required","You do not currently have approved access to this course.",'<a class="btn" href="dashboard.html">Back to dashboard</a>');
 const [{data:levels,error:levelError},{data:lessons,error:lessonError}]=await Promise.all([
  sb.from("course_sections").select("id,title,display_order,is_published").eq("course_id",course.id).eq("is_published",true).order("display_order"),
  sb.from("lessons").select("id,title,section_id,description,video_url,display_order,is_published,course_materials!course_materials_lesson_id_fkey(id,title,file_path,file_type,material_url)").eq("course_id",course.id).eq("is_published",true).order("display_order")
 ]);
 if(levelError||lessonError)throw levelError||lessonError;
 const lessonCard=lesson=>'<article class="student-lesson"><div class="student-lesson-heading"><span class="student-lesson-number">LESSON</span><h3>'+esc(lesson.title)+'</h3></div>'+(lesson.description?'<p class="muted lesson-copy">'+esc(lesson.description)+'</p>':"")+(lesson.video_url?'<iframe class="video" src="'+esc(youtubeEmbed(lesson.video_url))+'" title="'+esc(lesson.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>':"")+
  ((lesson.course_materials||[]).length?'<div class="student-lesson-materials">'+lesson.course_materials.map(courseMaterialMarkup).join("")+'</div>':'<p class="muted student-no-material">No attachment for this lesson.</p>')+'</article>';
 const lessonRows=lessons||[],levelRows=levels||[];
 const grouped=levelRows.map((level,index)=>{
  const rows=lessonRows.filter(lesson=>lesson.section_id===level.id);
  return '<section class="student-course-level"><div class="student-course-level-heading"><span>LEVEL '+String(index+1).padStart(2,"0")+'</span><div><h3>'+esc(level.title)+'</h3><p class="muted">'+rows.length+' published lessons</p></div></div>'+
   (rows.length?rows.map(lessonCard).join(""):'<div class="empty student-level-empty">Lessons for this level have not been published yet.</div>')+'</section>';
 }).join("");
 const unassigned=lessonRows.filter(lesson=>!lesson.section_id);
 const lessonHtml=grouped+(unassigned.length?'<section class="student-course-level student-course-other"><div class="student-course-level-heading"><span>OTHER</span><div><h3>Other lessons</h3><p class="muted">'+unassigned.length+' published lessons</p></div></div>'+unassigned.map(lessonCard).join("")+'</section>':"");
 return shell("Learning page",esc(course.title),
  '<div class="course-hero"><div class="course-hero-copy"><span class="pill paid">Paid access</span><h2>'+esc(course.title)+'</h2><p class="muted">Your course levels, lessons and attached learning materials are available below.</p><a class="btn light" href="dashboard.html">Back to my courses</a></div>'+courseArtwork(course,"detail")+'</div>'+
  '<div id="learnContent" class="student-lesson-list">'+(lessonHtml||'<div class="empty">The college has not published lessons for this course yet.</div>')+'</div>');
}

function youtubeEmbed(url){try{const u=new URL(url);let id=u.hostname.includes("youtu.be")?u.pathname.slice(1):u.searchParams.get("v");if(!id&&u.pathname.includes("/embed/"))id=u.pathname.split("/embed/")[1];return id?"https://www.youtube-nocookie.com/embed/"+encodeURIComponent(id):""}catch{return""}}
async function resetPage(){return shell("Password assistance","For account security, password resets are handled by the college administrator.",'<div class="panel" style="max-width:480px;margin:auto"><p class="muted">Please contact the college administrator and provide your username. The administrator can issue a temporary password after verifying your identity.</p><a class="btn" href="login.html">Back to sign in</a></div>')}

async function bootstrapPage(){if(!session){go("login");return}const {data:ready,error}=await sb.rpc("admin_bootstrap_available");if(error)return shell("Administrator setup","",msg("Bootstrap is currently unavailable: "+error.message,"error"));if(!ready)return shell("Administrator setup","The one-time bootstrap is closed. An administrator already exists or the bootstrap was used.",'<a class="btn" href="login.html">Return to sign in</a>');return shell("First administrator setup","Create the first and only administrator account. Sign in with the account you want to own the academy platform.",'<div class="panel" style="max-width:530px;margin:auto"><div class="notice">This is a one-time setup. After a successful activation, this code cannot be used again.</div><p class="muted">Signed in as <b>'+esc(profile?.username||"Administrator")+'</b></p><form id="bootstrapForm" class="stack"><div class="field"><label>Private one-time bootstrap code</label><input type="password" name="code" autocomplete="off" required minlength="30"></div><button class="btn">Activate first administrator</button><div id="bootstrapMsg"></div></form></div>')}
function adminPageMeta(tab){
 const pages={
  overview:["Overview","Your college administration at a glance."],
  "course-content":["Course Content","Create courses and manage each course’s lessons and learning links or PDFs."],
  packages:["Packages","Manage packages and the courses included in each offer."],
  students:["Students","Search and manage approved student accounts."],
  "account-requests":["Account Requests","Review new student registrations before approving their accounts."],
  payments:["Payments","Review submitted payments and manage payment decisions."],
  announcements:["Announcements","Publish short updates students can open from their notification bell."],
  website:["Website","Update the public college homepage in English and Somali."],
  settings:["Settings","Manage payment account details and your administrator password."],
  "activity-history":["Activity History","Review recorded administrator actions across the LMS."]
 };
 return pages[tab]||pages.overview;
}
function hasUnsavedCourseChanges(){
 const panel=$("#courseEditorPanel"),create=$("#newCourseForm");
 return !!((panel&&panel.querySelector('form[data-dirty="true"]'))||(create&&create.dataset.dirty==="true"));
}
function clearCourseEditor(){
 activeCourseId=null;
 courseEditorRequest++;
 const panel=$("#courseEditorPanel");
 if(panel){panel.hidden=true;panel.innerHTML="";}
 $$(".open-course-content").forEach(b=>b.classList.remove("active"));
}
async function adminPage(){
 if(!session){go("login");return ""}
 if(profile?.role!=="admin")return shell("Admin dashboard","Administrator access is required.",msg("This account does not have administrator permissions.","error"));
 const groups=[
  {label:"",items:[["overview","Overview"]]},
  {label:"Learning",items:[["course-content","Course Content"],["packages","Packages"]]},
  {label:"Students",items:[["students","Students"],["account-requests","Account Requests"]]},
  {label:"Finance",items:[["payments","Payments"]]},
  {label:"Communication",items:[["announcements","Announcements"]]},
  {label:"Website",items:[["website","Website"]]},
  {label:"System",items:[["settings","Settings"],["activity-history","Activity History"]]}
 ];
 const meta=adminPageMeta(currentTab);
 const nav=groups.map(group=>'<div class="admin-nav-group">'+(group.label?'<div class="admin-nav-caption">'+group.label+'</div>':"")+
  group.items.map(([key,label])=>'<button type="button" class="admin-nav-btn '+(currentTab===key?"active":"")+'" data-tab="'+key+'" '+(currentTab===key?'aria-current="page"':"")+'><span>'+label+'</span></button>').join("")+'</div>').join("");
 return '<section class="admin-page"><div class="admin-layout"><aside class="admin-sidebar"><div class="admin-sidebar-top"><span class="admin-workspace-mark" aria-hidden="true">AB</span><div><span class="admin-sidebar-kicker">AL-BAYAAN COLLEGE</span><strong>Administration</strong><small>College workspace</small></div></div><nav class="admin-nav" aria-label="Administrator sections">'+nav+'</nav><div class="admin-sidebar-foot"><span class="admin-role-mark">A</span><span><b>Administrator</b><small>Full access</small></span></div></aside><section class="admin-main"><header class="admin-main-head"><div><h1 id="adminPageTitle">'+meta[0]+'</h1><p id="adminPageDescription">'+meta[1]+'</p></div><a class="admin-site-link" href="index.html" target="_blank" rel="noopener noreferrer">View college site <span aria-hidden="true">↗</span></a></header><div id="adminArea"><div class="loader" role="status">Loading '+esc(meta[0])+'…</div></div></section></div></section>';
}

async function loadAdmin(){const area=$("#adminArea");if(!area)return;area.innerHTML='<div class="loader" role="status">Loading '+esc(currentTab)+'…</div>';try{if(currentTab==="overview"){
 const [{count:courseCount,error:courseError},{count:studentCount,error:studentError},{count:pendingPaymentCount,error:paymentError},{count:activeEntitlementCount,error:entitlementError}]=await Promise.all([
  sb.from("courses").select("id",{count:"exact",head:true}).eq("is_published",true),
  sb.from("profiles").select("id",{count:"exact",head:true}).eq("role","student"),
  sb.from("payment_requests").select("id",{count:"exact",head:true}).eq("status","pending"),
  sb.from("course_entitlements").select("id",{count:"exact",head:true}).eq("status","active")
 ]);
 const queryError=courseError||studentError||paymentError||entitlementError;
 if(queryError)throw queryError;
 area.innerHTML='<div class="admin-overview"><div class="admin-overview-heading"><div><h2>College at a glance</h2><p>Live totals from your learning platform.</p></div><span class="admin-live-label"><i aria-hidden="true"></i>Live data</span></div><div class="statgrid admin-statgrid"><article class="stat admin-stat"><span class="admin-stat-label">Published courses</span><b>'+(courseCount||0)+'</b><small>Available in the course catalogue</small></article><article class="stat admin-stat"><span class="admin-stat-label">Student accounts</span><b>'+(studentCount||0)+'</b><small>Registered student profiles</small></article><article class="stat admin-stat admin-stat-pending"><span class="admin-stat-label">Pending payments</span><b>'+(pendingPaymentCount||0)+'</b><small>Requests awaiting review</small></article><article class="stat admin-stat"><span class="admin-stat-label">Active enrollments</span><b>'+(activeEntitlementCount||0)+'</b><small>Approved course entitlements</small></article></div><div class="admin-overview-grid"><section class="admin-overview-panel admin-payment-panel"><div class="admin-overview-panel-head"><div><span class="admin-panel-kicker">PAYMENTS</span><h3>Payment review</h3></div><span class="admin-queue-count">'+(pendingPaymentCount||0)+' pending</span></div><div class="admin-payment-summary"><strong>'+(pendingPaymentCount||0)+'</strong><div><h4>'+(pendingPaymentCount?"Requests need your attention":"You are all caught up")+'</h4><p>'+(pendingPaymentCount?"Review each payment reference and proof before approving a student’s course access.":"There are no payment requests waiting for review right now.")+'</p></div></div><button type="button" class="btn admin-primary-action admin-quick-link" data-tab="payments" data-label="Payments">Open payment requests <span aria-hidden="true">→</span></button></section><section class="admin-overview-panel admin-workflow-panel"><span class="admin-panel-kicker">IMPORTANT WORKFLOW</span><h3>Approval is not enrollment</h3><p>Approving a student account does not grant access to every course. Review the student’s course request and payment separately, then approve the relevant enrollment.</p><div class="admin-workflow-rule"><span aria-hidden="true">01</span><span>Approve the student account</span></div><div class="admin-workflow-rule"><span aria-hidden="true">02</span><span>Review payment and course request</span></div><div class="admin-workflow-rule"><span aria-hidden="true">03</span><span>Approve the course entitlement</span></div></section></div><section class="admin-quick-access"><div><h3>Quick access</h3><p>Jump straight to a common task.</p></div><div class="admin-quick-links"><button type="button" class="admin-quick-link" data-tab="students" data-label="Students"><span><b>Manage students</b><small>Review accounts and course access</small></span><span aria-hidden="true">→</span></button><button type="button" class="admin-quick-link" data-tab="course-content" data-label="Course Content"><span><b>Course Content</b><small>Manage courses and lessons</small></span><span aria-hidden="true">→</span></button><button type="button" class="admin-quick-link" data-tab="website" data-label="Website"><span><b>Update website</b><small>Edit the public college homepage</small></span><span aria-hidden="true">→</span></button></div></section></div>'
}
if(currentTab==="payments"){
 const {data,error}=await sb.from("payment_requests").select("*,student:profiles!payment_requests_student_id_fkey(full_name,username),reviewer:profiles!payment_requests_reviewed_by_fkey(full_name,username),payment_methods(display_name)").order("submitted_at",{ascending:false});
 if(error)throw error;
 area.innerHTML='<div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Offering</th><th>Amount</th><th>Method</th><th>Reference</th><th>Proof</th><th>Status</th><th>Review</th></tr></thead><tbody>'+
 (data||[]).map(p=>{const proof=p.proof_file_path?'<div class="actions"><button class="btn light small proof" data-path="'+esc(p.proof_file_path)+'">View</button>'+(["approved","rejected"].includes(String(p.status||"").trim().toLowerCase())?'<button class="btn danger small delete-proof" data-id="'+p.id+'" data-path="'+esc(p.proof_file_path)+'">Delete photo</button>':"")+'</div>':'<span class="muted">Photo removed</span>';return '<tr><td>'+esc(p.student?.full_name||p.student?.username||p.student_id)+'</td><td>'+esc(courses.find(c=>c.id===p.course_id)?.title||packages.find(x=>x.id===p.package_id)?.name||"")+'</td><td>'+money(p.amount)+'</td><td>'+esc(p.payment_methods?.display_name||"")+'</td><td>'+esc(p.transaction_reference)+'</td><td>'+proof+'</td><td><span class="pill '+esc(p.status)+'">'+esc(p.status)+'</span>'+(p.internal_review_note?'<small class="payment-review-note">Reason: '+esc(p.internal_review_note)+'</small>':"")+'</td><td>'+(p.status==="pending"?'<div class="actions"><button class="btn small approve" data-id="'+p.id+'">Approve</button><button class="btn danger small reject" data-id="'+p.id+'">Reject</button></div>':'—')+'</td></tr>'}).join("")+'</tbody></table></div><p class="muted" style="margin-top:12px">Payment records remain in the system after a reviewed screenshot is deleted.</p>';
}
if(currentTab==="course-content"){await renderCourseContentAdmin(area)}


if(currentTab==="students")await loadStudentAdminPage(area,false);
if(currentTab==="account-requests")await loadStudentAdminPage(area,true);
if(currentTab==="packages"){const [{data:dbPackages,error:packageError},{data:pcs,error:mapError}]=await Promise.all([sb.from("packages").select("*").order("display_order"),sb.from("package_courses").select("package_id,course_id")]);if(packageError||mapError)throw packageError||mapError;area.innerHTML='<div class="grid">'+(dbPackages||[]).map(p=>'<div class="package"><h3>'+esc(p.name)+'</h3><div class="field"><label>Package name</label><input class="package-name" data-id="'+p.id+'" value="'+esc(p.name)+'"></div><div class="field"><label>Price (USD)</label><input class="package-price" data-id="'+p.id+'" type="number" min="0.01" step="0.01" value="'+p.price+'"></div><div class="field"><label>Description</label><textarea class="package-description" data-id="'+p.id+'" rows="2">'+esc(p.description||"")+'</textarea></div><div class="field"><label>Included courses</label><select class="package-courses" multiple size="6" data-id="'+p.id+'">'+courses.map(c=>'<option value="'+c.id+'" '+((pcs||[]).some(x=>x.package_id===p.id&&x.course_id===c.id)?"selected":"")+'>'+esc(c.title)+'</option>').join("")+'</select></div><button class="btn save-package" data-id="'+p.id+'">Save package</button></div>').join("")+'</div><p class="muted" style="margin-top:12px">Package names, prices, descriptions and included courses are managed here. Public package pages render immediately and refresh these values in the background.</p>'}

if(currentTab==="announcements")await renderAnnouncementsAdmin(area);
if(currentTab==="activity-history")await renderActivityHistory(area);
if(currentTab==="website"){const {data,error}=await sb.from("site_content").select("*").eq("id",true).maybeSingle();if(error)throw error;if(!data)throw new Error("Homepage content is unavailable.");area.innerHTML='<div class="panel"><h3>Homepage content</h3><p class="muted">Edit the public homepage copy in English and Somali. The live page keeps its static content visible and refreshes these fields in the background.</p><form id="siteContentForm" class="stack"><div class="two"><div class="field"><label>Hero title · English</label><input name="hero_title_en" value="'+esc(data.hero_title_en)+'" required></div><div class="field"><label>Hero title · Somali</label><input name="hero_title_so" value="'+esc(data.hero_title_so)+'" required></div><div class="field"><label>Hero subtitle · English</label><input name="hero_subtitle_en" value="'+esc(data.hero_subtitle_en)+'" required></div><div class="field"><label>Hero subtitle · Somali</label><input name="hero_subtitle_so" value="'+esc(data.hero_subtitle_so)+'" required></div></div><div class="field"><label>Hero description · English</label><textarea name="hero_description_en" rows="3" required>'+esc(data.hero_description_en)+'</textarea></div><div class="field"><label>Hero description · Somali</label><textarea name="hero_description_so" rows="3" required>'+esc(data.hero_description_so)+'</textarea></div><div class="two"><div class="field"><label>Introduction heading · English</label><input name="intro_title_en" value="'+esc(data.intro_title_en)+'" required></div><div class="field"><label>Introduction heading · Somali</label><input name="intro_title_so" value="'+esc(data.intro_title_so)+'" required></div></div><div class="field"><label>Introduction description · English</label><textarea name="intro_description_en" rows="4" required>'+esc(data.intro_description_en)+'</textarea></div><div class="field"><label>Introduction description · Somali</label><textarea name="intro_description_so" rows="4" required>'+esc(data.intro_description_so)+'</textarea></div><button class="btn">Save homepage content</button><div id="siteContentMsg" aria-live="polite"></div></form></div>'}if(currentTab==="settings"){await loadPaymentMethods();area.innerHTML='<div class="grid"><div class="panel"><h3>Payment methods</h3>'+methods.map(m=>'<div class="lesson"><b>'+esc(m.display_name)+'</b><div class="field"><label>Account number</label><input class="method-number" data-id="'+m.id+'" value="'+esc(m.account_reference)+'"></div></div>').join("")+'<button class="btn" id="saveMethods">Save payment methods</button><div id="settingsMsg"></div></div><div class="panel"><h3>Administrator password</h3><form id="adminPassword" class="stack"><div class="field"><label>New password</label><input type="password" name="password" minlength="8" required></div><div class="field"><label>Confirm password</label><input type="password" name="confirm" minlength="8" required></div><button class="btn">Update password</button><div id="adminPassMsg"></div></form><p class="muted">Update your own login password from this section.</p></div></div>'}
bindAdmin();}catch(error){console.error("Admin dashboard load failed",error);area.innerHTML=msg("Dashboard section could not be loaded. "+(error?.message||"Please retry."),"error") + '<button class="btn small" id="retryAdminLoad" type="button">Try again</button>';const retry=$("#retryAdminLoad");if(retry)retry.onclick=()=>loadAdmin();}}
function safeCourseUrl(value){try{const u=new URL(String(value||"").trim());if(u.protocol!=="https:"&&u.protocol!=="http:")return "";return u.href}catch{return""}}
function isYouTubeCourseUrl(value){try{const host=new URL(value).hostname.toLowerCase();return ["youtube.com","www.youtube.com","m.youtube.com","youtu.be","www.youtu.be","youtube-nocookie.com","www.youtube-nocookie.com"].includes(host)}catch{return false}}
function courseMaterialMarkup(m){
 const url=safeCourseUrl(m.material_url||""),embed=url&&isYouTubeCourseUrl(url)?youtubeEmbed(url):"";
 let html='<article class="course-resource"><h4>'+esc(m.title||"Course material")+'</h4>';
 if(embed)html+='<iframe class="video" src="'+esc(embed)+'" title="'+esc(m.title||"Course video")+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
 if(url&&!embed)html+='<a class="btn light small" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open link</a>';
 if(m.file_path)html+='<button type="button" class="btn light small material" data-path="'+esc(m.file_path)+'">'+(String(m.file_type||"").includes("pdf")?"Open PDF":"Open file")+'</button>';
 return html+'</article>';
}
function courseMaterialMime(file){
 const supported=["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.oasis.opendocument.text","application/vnd.oasis.opendocument.presentation","application/vnd.oasis.opendocument.spreadsheet","application/rtf","text/plain","text/csv","image/jpeg","image/png","image/webp","audio/mpeg","audio/mp4","audio/wav","audio/ogg","video/mp4","video/webm","video/quicktime"];
 const byExt={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",odt:"application/vnd.oasis.opendocument.text",odp:"application/vnd.oasis.opendocument.presentation",ods:"application/vnd.oasis.opendocument.spreadsheet",rtf:"application/rtf",txt:"text/plain",csv:"text/csv",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
 const ext=(file.name||"").split(".").pop().toLowerCase(),mime=supported.includes(file.type)?file.type:(byExt[ext]||file.type);
 if(!supported.includes(mime))throw new Error("Unsupported file type. Use a PDF, Office document, image, audio or video file.");
 if(file.size>50*1024*1024)throw new Error("Files must be 50 MB or smaller.");return mime;
}
async function uploadCourseMaterialFile(courseId,file,lessonId){
 const mime=courseMaterialMime(file),safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-120),folder=lessonId||"course",path=courseId+"/"+folder+"/"+crypto.randomUUID()+"-"+safeName;
 const {error}=await sb.storage.from("course-materials").upload(path,file,{contentType:mime,upsert:false});if(error)throw error;return {path,mime};
}
async function renderCourseContentAdmin(area){
 const {data:dbCourses,error}=await sb.from("courses").select("*").order("display_order");
 if(error)throw error;
 if(activeCourseId&&!dbCourses.some(c=>c.id===activeCourseId))activeCourseId=null;
 area.innerHTML='<div class="course-content-toolbar"><div><h2>Manage your courses</h2><p class="muted">Create a course or open one to edit its details and lessons.</p></div><button type="button" class="btn" id="toggleNewCourse">+ Add course</button></div>'+
 '<form id="newCourseForm" class="panel course-create-panel" hidden><div class="admin-card-heading"><div><h3>Create a course</h3><p class="muted">Add the course details. Lessons can be added after the course is created.</p></div><button type="button" class="btn light small" id="cancelNewCourse">Close</button></div><input type="hidden" name="lesson_count" value="0"><input type="hidden" name="display_order" value="'+dbCourses.length+'"><div class="two"><div class="field"><label>Course title</label><input name="title" required maxlength="120"></div><div class="field"><label>URL slug</label><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="course-name"></div><div class="field"><label>Subject</label><input name="subject" required></div><div class="field"><label>Category</label><input name="category" required></div><div class="field"><label>Level</label><select name="level" required><option value="Beginner">Beginner</option><option value="Intermediate">Intermediate</option><option value="Advanced">Advanced</option></select><small class="muted">School, Secondary and University belong in the Category field.</small></div><div class="field"><label>Price (USD)</label><input name="price" type="number" min="0.01" step="0.01" required></div><div class="field"><label>Duration</label><input name="duration_value" type="number" min="1" required></div><div class="field"><label>Duration unit</label><select name="duration_unit"><option value="weeks">Weeks</option><option value="months">Months</option></select></div></div><div class="field"><label>Course description</label><textarea name="description" rows="3" required></textarea></div><button class="btn" type="submit">Create course</button><div id="courseCreateMsg" aria-live="polite"></div></form>'+
 '<section class="admin-course-section course-catalogue-section"><div class="admin-card-heading"><div><h3>Courses</h3><p class="muted">'+dbCourses.length+' courses in the catalogue</p></div></div>'+
 (dbCourses.length?'<div class="admin-course-grid">'+dbCourses.map(c=>'<article class="admin-course-card '+(activeCourseId===c.id?"is-selected":"")+'"><div class="admin-course-title-row"><div><h4>'+esc(c.title)+'</h4><p class="muted">'+esc(c.subject||"Course")+' · '+esc(c.level||"")+' · '+money(c.price)+'</p></div><span class="pill '+(c.is_published?"active":"revoked")+'">'+(c.is_published?"Published":"Hidden")+'</span></div><p class="muted">'+esc(c.description||"")+'</p><div class="actions"><button type="button" class="btn small open-course-content '+(activeCourseId===c.id?"active":"")+'" data-id="'+c.id+'">'+(activeCourseId===c.id?"Close course":"Open course")+'</button><button type="button" class="btn light small toggle-course-publish" data-id="'+c.id+'" data-state="'+(c.is_published?"hide":"publish")+'">'+(c.is_published?"Unpublish":"Publish")+'</button></div></article>').join("")+'</div>':'<div class="empty">No courses have been created yet. Use Add course to create the first one.</div>')+
 '<p class="muted" style="margin-top:14px">Courses with payment records or student access should be unpublished rather than deleted.</p></section>'+
 '<div id="courseEditorPanel" class="course-editor-panel" '+(activeCourseId?"":"hidden")+'></div>';
 const createToggle=$("#toggleNewCourse"),createForm=$("#newCourseForm");
 if(createToggle&&createForm)createToggle.onclick=()=>{createForm.hidden=!createForm.hidden;if(!createForm.hidden)createForm.scrollIntoView({behavior:"smooth",block:"start"})};
 if($("#cancelNewCourse"))$("#cancelNewCourse").onclick=async()=>{if(createForm.dataset.dirty==="true"&&!await confirmDialog("Discard the unsaved course details?"))return;createForm.reset();createForm.dataset.dirty="false";createForm.hidden=true};
 if(createForm)createForm.addEventListener("input",()=>{createForm.dataset.dirty="true"});
 if(createForm)createForm.onsubmit=async event=>{
  event.preventDefault();
  const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const payload={title:String(f.get("title")||"").trim(),slug:String(f.get("slug")||"").trim().toLowerCase(),subject:String(f.get("subject")||"").trim(),category:String(f.get("category")||"").trim(),level:String(f.get("level")||"Beginner"),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")||"weeks"),lesson_count:0,display_order:Number(f.get("display_order")||0),description:String(f.get("description")||"").trim(),is_published:false};
  if(!payload.title||!payload.slug||!payload.subject||!payload.category||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1){setMessage("courseCreateMsg","Check the course title, slug, subject, category, price and duration.","error");return}
  button.disabled=true;
  try{
   const {data:created,error:createError}=await sb.from("courses").insert(payload).select("id").single();
   if(createError)throw createError;
   await logAdminActivity("course_created","course",created.id,{title:payload.title});
   activeCourseId=created.id;
   await refreshPublicCourses();
   await renderCourseContentAdmin(area);
   notify("Course created as a draft. Add levels and lessons, then publish it when ready.","success");
  }catch(error){setMessage("courseCreateMsg",error?.message||"Course creation failed.","error");button.disabled=false}
 };
 $$(".open-course-content").forEach(button=>button.onclick=()=>openCourseEditor(button.dataset.id));
 $$(".toggle-course-publish").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish";
  if(!await confirmDialog((publish?"Publish":"Unpublish")+" this course?"))return;
  button.disabled=true;
  try{
   const {error}=await sb.from("courses").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);
   if(error)throw error;
   await logAdminActivity(publish?"course_published":"course_unpublished","course",button.dataset.id,{});
   await refreshPublicCourses();await renderCourseContentAdmin(area);
  }catch(error){notify(error?.message||"The course status could not be updated.");button.disabled=false}
 });
 if(activeCourseId)await openCourseEditor(activeCourseId,true);
}
async function openCourseEditor(courseId,restore=false){
 const panel=$("#courseEditorPanel");if(!panel)return;
 if(panel.hidden===false&&activeCourseId===courseId&&!restore){
  if(hasUnsavedCourseChanges()&&!await confirmDialog("This course has unsaved changes. Discard them and close the editor?"))return;
  clearCourseEditor();return;
 }
 if(!restore&&hasUnsavedCourseChanges()){
  if(!await confirmDialog("There are unsaved course changes. Discard them and open this course?"))return;
  const newForm=$("#newCourseForm");if(newForm&&newForm.dataset.dirty==="true"){newForm.reset();newForm.dataset.dirty="false";newForm.hidden=true;}
 }
 activeCourseId=courseId;
 const request=++courseEditorRequest;
 panel.hidden=false;
 panel.innerHTML='<div class="panel"><div class="loader" role="status">Loading course details…</div></div>';
 $$(".open-course-content").forEach(b=>{const selected=b.dataset.id===courseId;b.classList.toggle("active",selected);b.textContent=selected?"Close course":"Open course";});
 panel.scrollIntoView({behavior:"smooth",block:"start"});
 const {data:course,error}=await sb.from("courses").select("*").eq("id",courseId).single();
 if(request!==courseEditorRequest||activeCourseId!==courseId)return;
 if(error){panel.innerHTML='<div class="panel">'+msg(error.message||"The course could not be loaded.","error")+'</div>';return}
 const levels=["Beginner","Intermediate","Advanced"];if(course.level&&!levels.includes(course.level))levels.push(course.level);
 panel.innerHTML='<div class="panel course-editor-card"><div class="admin-card-heading"><div><span class="course-editor-kicker">COURSE DETAILS</span><h3 id="courseEditorHeading">'+esc(course.title)+'</h3><p class="muted">Update the course information and manage its lessons below.</p></div><button type="button" class="btn light small" id="closeCourseEditor">Close course</button></div>'+
 '<form id="courseEditForm" class="stack" data-dirty="false"><div class="two"><div class="field"><label>Course title</label><input name="title" required maxlength="120" value="'+esc(course.title)+'"></div><div class="field"><label>URL slug</label><input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value="'+esc(course.slug)+'"></div><div class="field"><label>Subject</label><input name="subject" required value="'+esc(course.subject||"")+'"></div><div class="field"><label>Category</label><input name="category" required value="'+esc(course.category||"")+'"></div><div class="field"><label>Level</label><select name="level" required>'+levels.map(v=>'<option value="'+esc(v)+'" '+(course.level===v?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label>Price (USD)</label><input name="price" type="number" min="0.01" step="0.01" required value="'+esc(course.price)+'"></div><div class="field"><label>Duration</label><input name="duration_value" type="number" min="1" required value="'+esc(course.duration_value)+'"></div><div class="field"><label>Duration unit</label><select name="duration_unit"><option value="weeks" '+(course.duration_unit==="weeks"?"selected":"")+'>Weeks</option><option value="months" '+(course.duration_unit==="months"?"selected":"")+'>Months</option></select></div></div><div class="field"><label>Course description</label><textarea name="description" rows="3" required>'+esc(course.description||"")+'</textarea></div><div class="actions"><button class="btn" type="submit">Save course details</button></div><div id="courseEditorMessage" aria-live="polite"></div></form>'+
 '<div id="courseContentWorkspace" class="course-content-inline"><div class="loader" role="status">Loading lessons…</div></div></div>';
 panel.oninput=panel.onchange=event=>{const form=event.target.closest("form");if(form)form.dataset.dirty="true"};
 const close=async()=>{if(hasUnsavedCourseChanges()&&!await confirmDialog("Discard unsaved course or lesson changes?"))return;clearCourseEditor()};
 $("#closeCourseEditor").onclick=close;
 $("#courseEditForm").onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const payload={title:String(f.get("title")||"").trim(),slug:String(f.get("slug")||"").trim().toLowerCase(),subject:String(f.get("subject")||"").trim(),category:String(f.get("category")||"").trim(),level:String(f.get("level")||""),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")||"weeks"),description:String(f.get("description")||"").trim(),updated_at:new Date().toISOString()};
  if(!payload.title||!payload.slug||!payload.subject||!payload.category||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1){setMessage("courseEditorMessage","Check the course title, slug, subject, category, price and duration.","error");return}
  button.disabled=true;
  try{
   const {error}=await sb.from("courses").update(payload).eq("id",courseId);
   if(error)throw error;
   form.dataset.dirty="false";
   await logAdminActivity("course_updated","course",courseId,{title:payload.title});
   await refreshPublicCourses();
   const heading=$("#courseEditorHeading");if(heading)heading.textContent=payload.title;
   await loadCourseContentWorkspace(courseId);
   setMessage("courseEditorMessage","Course details saved.","success");
  }catch(error){setMessage("courseEditorMessage",error?.message||"The course could not be saved.","error");button.disabled=false}
 };
 await loadCourseContentWorkspace(courseId);
}
async function loadCourseContentWorkspace(courseId){
 const workspace=$("#courseContentWorkspace");if(!workspace||activeCourseId!==courseId)return;
 workspace.innerHTML='<div class="loader" role="status">Loading course levels and lessons…</div>';
 const [{data:course,error:courseError},{data:levels,error:levelError},{data:lessons,error:lessonError}]=await Promise.all([
  sb.from("courses").select("id,title").eq("id",courseId).single(),
  sb.from("course_sections").select("id,title,display_order,is_published").eq("course_id",courseId).order("display_order"),
  sb.from("lessons").select("id,title,section_id,description,video_provider,video_url,display_order,is_published,course_materials!course_materials_lesson_id_fkey(id,title,file_path,file_type,material_url)").eq("course_id",courseId).order("display_order")
 ]);
 if(activeCourseId!==courseId||!$("#courseContentWorkspace"))return;
 if(courseError||levelError||lessonError){workspace.innerHTML=msg((courseError||levelError||lessonError).message,"error");return}
 const levelRows=levels||[],lessonRows=lessons||[];
 const levelOptions=(selected,allowUnassigned=false)=>(
  (allowUnassigned?'<option value="" '+(!selected?"selected":"")+'>Unassigned</option>':'<option value="">Choose a level</option>')+
  levelRows.map(level=>'<option value="'+level.id+'" '+(selected===level.id?"selected":"")+'>'+esc(level.title)+'</option>').join("")
 );
 const renderLessonRows=(rows,groupId)=>rows.length?'<div class="admin-lesson-list">'+rows.map((lesson,index)=>{
  const materials=Array.isArray(lesson.course_materials)?lesson.course_materials:[];
  const material=materials[0]||null;
  const url=material?.material_url||lesson.video_url||"";
  const pdf=materials.find(item=>item.file_path)||null;
  const state=lesson.is_published?"Published":"Hidden";
  return '<article class="admin-lesson-item"><div class="admin-lesson-summary"><div class="admin-lesson-number">'+String(index+1).padStart(2,"0")+'</div><div class="admin-lesson-copy"><h4>'+esc(lesson.title)+'</h4><p>'+esc(url?"URL attached":(pdf?"PDF attached":"No attachment"))+' · '+state+'</p></div><div class="admin-lesson-actions"><button type="button" class="btn light small move-lesson" data-id="'+lesson.id+'" data-group="'+esc(groupId||"")+'" data-direction="-1" '+(index===0?"disabled":"")+' aria-label="Move lesson up">↑</button><button type="button" class="btn light small move-lesson" data-id="'+lesson.id+'" data-group="'+esc(groupId||"")+'" data-direction="1" '+(index===rows.length-1?"disabled":"")+' aria-label="Move lesson down">↓</button><button type="button" class="btn light small edit-lesson-toggle" data-id="'+lesson.id+'">Edit</button><button type="button" class="btn light small toggle-lesson-publish" data-id="'+lesson.id+'" data-state="'+(lesson.is_published?"hide":"publish")+'">'+(lesson.is_published?"Unpublish":"Publish")+'</button><button type="button" class="btn danger small delete-lesson" data-id="'+lesson.id+'">Delete</button></div></div>'+
  '<form class="lesson-edit-form stack" data-id="'+lesson.id+'" data-dirty="false" hidden><div class="field"><label>Lesson name</label><input name="title" required maxlength="160" value="'+esc(lesson.title)+'"></div><div class="two"><div class="field"><label>Level</label><select name="section_id">'+levelOptions(lesson.section_id,true)+'</select></div><div class="field"><label>URL link (optional)</label><input name="material_url" type="url" value="'+esc(url)+'" placeholder="https://..."></div><div class="field"><label>Replace PDF (optional)</label><input name="file" type="file" accept=".pdf,application/pdf"><small class="muted">'+(pdf?"A PDF is currently attached.":"No PDF attached.")+'</small></div></div>'+(pdf?'<label class="lesson-remove-pdf"><input type="checkbox" name="remove_pdf"> Remove current PDF</label>':"")+'<div class="actions"><button type="submit" class="btn small">Save lesson</button><button type="button" class="btn light small cancel-lesson-edit">Cancel</button>'+(pdf?'<button type="button" class="btn light small view-lesson-pdf" data-path="'+esc(pdf.file_path)+'">Open current PDF</button>':"")+'</div><div class="lesson-edit-message" aria-live="polite"></div></form></article>';
 }).join("")+'</div>':'<div class="empty">No lessons in this level yet.</div>';
 const levelHtml=levelRows.map((level,index)=>{
  const rows=lessonRows.filter(lesson=>lesson.section_id===level.id);
  return '<article class="admin-level-item"><div class="admin-level-heading"><div><span class="admin-level-number">LEVEL '+String(index+1).padStart(2,"0")+'</span><h4>'+esc(level.title)+'</h4><p class="muted">'+rows.length+' lessons · '+(level.is_published?"Published":"Hidden")+'</p></div><div class="admin-level-actions"><button type="button" class="btn light small move-level" data-id="'+level.id+'" data-direction="-1" '+(index===0?"disabled":"")+' aria-label="Move level up">↑</button><button type="button" class="btn light small move-level" data-id="'+level.id+'" data-direction="1" '+(index===levelRows.length-1?"disabled":"")+' aria-label="Move level down">↓</button><button type="button" class="btn light small edit-level-toggle" data-id="'+level.id+'">Edit</button><button type="button" class="btn light small toggle-level-publish" data-id="'+level.id+'" data-state="'+(level.is_published?"hide":"publish")+'">'+(level.is_published?"Unpublish":"Publish")+'</button><button type="button" class="btn danger small delete-level" data-id="'+level.id+'">Delete</button></div></div>'+
   '<form class="admin-level-edit-form" data-id="'+level.id+'" data-dirty="false" hidden><div class="field"><label>Level name</label><input name="title" required maxlength="120" value="'+esc(level.title)+'"></div><div class="actions"><button type="submit" class="btn small">Save level</button><button type="button" class="btn light small cancel-level-edit">Cancel</button></div><div class="level-edit-message" aria-live="polite"></div></form>'+
   '<div class="admin-level-lessons">'+renderLessonRows(rows,level.id)+'</div></article>';
 }).join("");
 const unassigned=lessonRows.filter(lesson=>!lesson.section_id);
 workspace.innerHTML='<section class="lesson-manager"><div class="lesson-manager-heading"><div><h3>Levels and lessons</h3><p class="muted">Organize this course into levels, then add lessons and their learning materials inside each level.</p></div><span class="lesson-count-label">'+levelRows.length+' levels · '+lessonRows.length+' lessons</span></div>'+
 '<div class="admin-level-toolbar"><strong>Course levels</strong><button type="button" class="btn light small" id="toggleNewLevel">+ Add level</button></div>'+
 '<form id="newLevelForm" class="level-create-form" data-dirty="false" hidden><div class="field"><label>Level name</label><input name="title" required maxlength="120" placeholder="e.g. Level 1"></div><div class="actions"><button type="submit" class="btn small">Create level</button><button type="button" class="btn light small" id="cancelNewLevel">Cancel</button></div><div id="newLevelMessage" aria-live="polite"></div></form>'+
 (levelRows.length?'<div class="admin-level-list">'+levelHtml+'</div>':'<div class="empty">No levels yet. Add a level before creating lessons.</div>')+
 (unassigned.length?'<section class="admin-unassigned-lessons"><div class="admin-level-toolbar"><strong>Unassigned lessons</strong><span class="muted">'+unassigned.length+' lessons · choose a level when editing each lesson</span></div>'+renderLessonRows(unassigned,"")+'</section>':"")+
 (levelRows.length?'<div class="lesson-create-divider"></div><div class="lesson-manager-heading"><div><h3>Add a lesson</h3><p class="muted">Every new lesson belongs to a level and may include one URL link or PDF.</p></div></div>'+
 '<form id="newLessonForm" class="lesson-create-form" data-dirty="false"><div class="two"><div class="field"><label>Level</label><select name="section_id" required>'+levelOptions(null,false)+'</select></div><div class="field"><label>Lesson name</label><input name="title" required maxlength="160" placeholder="Enter the lesson name"></div></div><div class="two"><div class="field"><label>URL link (optional)</label><input name="material_url" type="url" placeholder="https://..."></div><div class="field"><label>PDF document (optional)</label><input name="file" type="file" accept=".pdf,application/pdf"><small class="muted">PDF only · Maximum 50 MB</small></div></div><button type="submit" class="btn">Add lesson</button><div id="newLessonMessage" aria-live="polite"></div></form>':"")+'</section>';

 const newLevelForm=$("#newLevelForm");
 $("#toggleNewLevel").onclick=()=>{newLevelForm.hidden=!newLevelForm.hidden;if(!newLevelForm.hidden)newLevelForm.querySelector('input[name="title"]').focus()};
 newLevelForm.addEventListener("input",()=>{newLevelForm.dataset.dirty="true"});
 $("#cancelNewLevel").onclick=async()=>{if(newLevelForm.dataset.dirty==="true"&&!await confirmDialog("Discard the unsaved level details?"))return;newLevelForm.reset();newLevelForm.dataset.dirty="false";newLevelForm.hidden=true};
 newLevelForm.onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,title=String(new FormData(form).get("title")||"").trim(),button=form.querySelector('button[type="submit"]');
  if(!title)return setMessage("newLevelMessage","Enter a level name.","error");
  if(levelRows.some(level=>level.title.trim().toLowerCase()===title.toLowerCase()))return setMessage("newLevelMessage","A level with this name already exists in the course.","error");
  button.disabled=true;
  try{
   const {data:created,error}=await sb.from("course_sections").insert({course_id:courseId,title,display_order:levelRows.length,is_published:true}).select("id").single();
   if(error)throw error;
   await logAdminActivity("level_created","level",created.id,{course_id:courseId,title});
   await loadCourseContentWorkspace(courseId);
  }catch(error){setMessage("newLevelMessage",error?.message||"The level could not be created.","error");button.disabled=false}
 };
 $$(".edit-level-toggle").forEach(button=>button.onclick=()=>{
  const form=$$(".admin-level-edit-form").find(item=>item.dataset.id===button.dataset.id);
  if(form)form.hidden=!form.hidden;
 });
 $$(".cancel-level-edit").forEach(button=>button.onclick=async()=>{
  const form=button.closest("form");if(!form)return;
  if(form.dataset.dirty==="true"&&!await confirmDialog("Discard the unsaved level changes?"))return;
  await loadCourseContentWorkspace(courseId);
 });
 $$(".admin-level-edit-form").forEach(form=>form.addEventListener("input",()=>{form.dataset.dirty="true"}));
 $$(".admin-level-edit-form").forEach(form=>form.onsubmit=async event=>{
  event.preventDefault();const title=String(new FormData(form).get("title")||"").trim(),id=form.dataset.id,button=form.querySelector('button[type="submit"]');
  if(!title){form.querySelector(".level-edit-message").innerHTML=msg("Enter a level name.","error");return}
  if(levelRows.some(level=>level.id!==id&&level.title.trim().toLowerCase()===title.toLowerCase())){form.querySelector(".level-edit-message").innerHTML=msg("A level with this name already exists in the course.","error");return}
  button.disabled=true;
  const {error}=await sb.from("course_sections").update({title,updated_at:new Date().toISOString()}).eq("id",id).eq("course_id",courseId);
  if(error){form.querySelector(".level-edit-message").innerHTML=msg(error.message,"error");button.disabled=false;return}
  await logAdminActivity("level_updated","level",id,{course_id:courseId,title});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".move-level").forEach(button=>button.onclick=async()=>{
  const index=levelRows.findIndex(level=>level.id===button.dataset.id),next=index+Number(button.dataset.direction);
  if(index<0||next<0||next>=levelRows.length)return;
  const ordered=[...levelRows],moved=ordered.splice(index,1)[0];ordered.splice(next,0,moved);
  button.disabled=true;
  for(let i=0;i<ordered.length;i++){
   const {error}=await sb.from("course_sections").update({display_order:i,updated_at:new Date().toISOString()}).eq("id",ordered[i].id).eq("course_id",courseId);
   if(error){notify("Level order could not be fully updated: "+error.message);await loadCourseContentWorkspace(courseId);return}
  }
  await logAdminActivity("level_reordered","level",moved.id,{course_id:courseId,display_order:next});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".toggle-level-publish").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish",word=publish?"Publish":"Unpublish";
  if(!await confirmDialog(word+" this level? Its lessons will only appear to students while the level is published."))return;
  button.disabled=true;
  const {error}=await sb.from("course_sections").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id).eq("course_id",courseId);
  if(error){notify(error.message);button.disabled=false;return}
  await logAdminActivity(publish?"level_published":"level_unpublished","level",button.dataset.id,{course_id:courseId});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".delete-level").forEach(button=>button.onclick=async()=>{
  const id=button.dataset.id,level=levelRows.find(item=>item.id===id);if(!level)return;
  const {count,error:countError}=await sb.from("lessons").select("id",{count:"exact",head:true}).eq("section_id",id);
  if(countError){notify(countError.message);return}
  if(count){notify("Move or delete the "+count+" lesson(s) in this level before deleting it.","warning");return}
  if(!await confirmDialog("Delete the empty level "+level.title+"? This cannot be undone."))return;
  button.disabled=true;
  const {error}=await sb.from("course_sections").delete().eq("id",id).eq("course_id",courseId);
  if(error){notify(error.message);button.disabled=false;return}
  await logAdminActivity("level_deleted","level",id,{course_id:courseId,title:level.title});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".move-lesson").forEach(button=>button.onclick=async()=>{
  const groupId=button.dataset.group||"",rows=lessonRows.filter(lesson=>(lesson.section_id||"")===groupId).sort((a,b)=>a.display_order-b.display_order);
  const index=rows.findIndex(lesson=>lesson.id===button.dataset.id),next=index+Number(button.dataset.direction);
  if(index<0||next<0||next>=rows.length)return;
  const ordered=[...rows],moved=ordered.splice(index,1)[0];ordered.splice(next,0,moved);
  button.disabled=true;
  for(let i=0;i<ordered.length;i++){
   const {error}=await sb.from("lessons").update({display_order:i,updated_at:new Date().toISOString()}).eq("id",ordered[i].id).eq("course_id",courseId);
   if(error){notify("Lesson order could not be fully updated: "+error.message);await loadCourseContentWorkspace(courseId);return}
  }
  await logAdminActivity("lesson_reordered","lesson",moved.id,{course_id:courseId,section_id:groupId||null,display_order:next});
  await loadCourseContentWorkspace(courseId);
 });
 const newForm=$("#newLessonForm");
 if(newForm){
  newForm.addEventListener("input",()=>{newForm.dataset.dirty="true"});
  newForm.onsubmit=async event=>{
   event.preventDefault();const form=event.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
   const title=String(f.get("title")||"").trim(),sectionId=String(f.get("section_id")||""),rawUrl=String(f.get("material_url")||"").trim(),url=rawUrl?safeCourseUrl(rawUrl):null,file=f.get("file");
   if(!title)return setMessage("newLessonMessage","Enter a lesson name.","error");
   if(!sectionId||!levelRows.some(level=>level.id===sectionId))return setMessage("newLessonMessage","Choose a level for this lesson.","error");
   if(rawUrl&&!url)return setMessage("newLessonMessage","Enter a valid HTTP or HTTPS URL.","error");
   if(file&&file.size&&(!/\.pdf$/i.test(file.name)||(file.type&&file.type!=="application/pdf")||file.size>50*1024*1024))return setMessage("newLessonMessage","Choose a PDF document no larger than 50 MB.","error");
   button.disabled=true;let uploaded=null,newLessonId=null;
   try{
    const order=lessonRows.filter(lesson=>lesson.section_id===sectionId).length;
    const {data:created,error:createError}=await sb.from("lessons").insert({course_id:courseId,section_id:sectionId,title,description:null,video_provider:null,video_url:null,display_order:order,is_published:true}).select("id").single();
    if(createError)throw createError;
    newLessonId=created.id;
    let filePath=null,fileType=null;
    if(file&&file.size){uploaded=await uploadCourseMaterialFile(courseId,file,newLessonId);filePath=uploaded.path;fileType="application/pdf"}
    if(url||filePath){
     const {error:materialError}=await sb.from("course_materials").insert({course_id:courseId,lesson_id:newLessonId,title,material_url:url,file_path:filePath,file_type:fileType});
     if(materialError)throw materialError;
    }
    await logAdminActivity("lesson_created","lesson",newLessonId,{course_id:courseId,title,section_id:sectionId});
    notify("Lesson added to "+(levelRows.find(level=>level.id===sectionId)?.title||"the course")+".","success");
    await loadCourseContentWorkspace(courseId);
   }catch(error){
    if(uploaded?.path)await sb.storage.from("course-materials").remove([uploaded.path]);
    if(newLessonId)await sb.from("lessons").delete().eq("id",newLessonId);
    setMessage("newLessonMessage",error?.message||"The lesson could not be added.","error");
    button.disabled=false;
   }
  };
 }
 $$(".edit-lesson-toggle").forEach(button=>button.onclick=()=>{
  const form=$$('.lesson-edit-form').find(item=>item.dataset.id===button.dataset.id);
  if(form)form.hidden=!form.hidden;
 });
 $$(".cancel-lesson-edit").forEach(button=>button.onclick=async()=>{
  const form=button.closest("form");if(!form)return;
  if(form.dataset.dirty==="true"&&!await confirmDialog("Discard the unsaved lesson changes?"))return;
  await loadCourseContentWorkspace(courseId);
 });
 $$(".lesson-edit-form").forEach(form=>form.addEventListener("input",()=>{form.dataset.dirty="true"}));
 $$(".lesson-edit-form").forEach(form=>form.onsubmit=async event=>{
  event.preventDefault();const f=new FormData(form),button=form.querySelector('button[type="submit"]'),id=form.dataset.id;
  const lesson=lessonRows.find(item=>item.id===id);if(!lesson)return;
  const materials=Array.isArray(lesson.course_materials)?lesson.course_materials:[];
  const existing=materials[0]||null,oldPath=existing?.file_path||null;
  const title=String(f.get("title")||"").trim(),sectionId=String(f.get("section_id")||""),rawUrl=String(f.get("material_url")||"").trim(),url=rawUrl?safeCourseUrl(rawUrl):null,file=f.get("file"),removePdf=f.get("remove_pdf")==="on";
  if(!title){form.querySelector(".lesson-edit-message").innerHTML=msg("Enter a lesson name.","error");return}
  if(!sectionId||!levelRows.some(level=>level.id===sectionId)){form.querySelector(".lesson-edit-message").innerHTML=msg("Choose a level for this lesson.","error");return}
  if(rawUrl&&!url){form.querySelector(".lesson-edit-message").innerHTML=msg("Enter a valid HTTP or HTTPS URL.","error");return}
  if(file&&file.size&&(!/\.pdf$/i.test(file.name)||(file.type&&file.type!=="application/pdf")||file.size>50*1024*1024)){form.querySelector(".lesson-edit-message").innerHTML=msg("Choose a PDF document no larger than 50 MB.","error");return}
  if(removePdf&&!(file&&file.size)&&!await confirmDialog("Remove the attached PDF from this lesson? The lesson will keep its name and any URL link.",{danger:true,confirmText:"Remove PDF"}))return;
  button.disabled=true;let uploaded=null;
  try{
   const nextOrder=lesson.section_id===sectionId?lesson.display_order:lessonRows.filter(item=>item.section_id===sectionId).length;
   if(file&&file.size){uploaded=await uploadCourseMaterialFile(courseId,file,id)}
   const titleUpdate=await sb.from("lessons").update({title,section_id:sectionId,display_order:nextOrder,updated_at:new Date().toISOString()}).eq("id",id);
   if(titleUpdate.error)throw titleUpdate.error;
   const nextPath=uploaded?.path||(removePdf?null:oldPath);
   const nextUrl=url||null;
   if(nextUrl||nextPath){
    const materialPayload={course_id:courseId,lesson_id:id,title,material_url:nextUrl,file_path:nextPath,file_type:nextPath?"application/pdf":null};
    let materialResult;
    if(existing)materialResult=await sb.from("course_materials").update(materialPayload).eq("id",existing.id);
    else materialResult=await sb.from("course_materials").insert(materialPayload);
    if(materialResult.error)throw materialResult.error;
   }else if(existing){
    const {error:deleteError}=await sb.from("course_materials").delete().eq("id",existing.id);
    if(deleteError)throw deleteError;
   }
   if(oldPath&&(uploaded||removePdf)&&oldPath!==uploaded?.path){
    const removed=await sb.storage.from("course-materials").remove([oldPath]);
    if(removed.error){notify("Lesson updated, but the old PDF could not be removed: "+removed.error.message,"warning")}
   }
   form.dataset.dirty="false";
   await logAdminActivity("lesson_updated","lesson",id,{course_id:courseId,title,section_id:sectionId});
   await loadCourseContentWorkspace(courseId);
  }catch(error){
   if(uploaded?.path)await sb.storage.from("course-materials").remove([uploaded.path]);
   form.querySelector(".lesson-edit-message").innerHTML=msg(error?.message||"The lesson could not be saved.","error");
   button.disabled=false;
  }
 });
 $$(".view-lesson-pdf").forEach(button=>button.onclick=async()=>{
  const tab=window.open("about:blank","_blank");if(!tab)return notify("Please allow pop-ups to open course materials.");
  tab.opener=null;
  const {data,error}=await sb.storage.from("course-materials").createSignedUrl(button.dataset.path,600);
  if(error){tab.close();return notify(error.message)}
  tab.location.href=data.signedUrl;
 });
 $$(".toggle-lesson-publish").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish";
  if(!await confirmDialog((publish?"Publish":"Unpublish")+" this lesson?"))return;
  button.disabled=true;
  const {error}=await sb.from("lessons").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);
  if(error){notify(error.message);button.disabled=false;return}
  await logAdminActivity(publish?"lesson_published":"lesson_unpublished","lesson",button.dataset.id,{course_id:courseId});
  await loadCourseContentWorkspace(courseId);
 });
 $$(".delete-lesson").forEach(button=>button.onclick=async()=>{
  if(!await confirmDialog("Delete this lesson and its attached PDF or URL? This action cannot be undone."))return;
  const id=button.dataset.id;
  const {count,error:progressError}=await sb.from("lesson_progress").select("id",{count:"exact",head:true}).eq("lesson_id",id);
  if(progressError)return notify(progressError.message);
  if(count){notify("This lesson has existing learning records. Unpublish it instead so those records remain intact.");return}
  const {data:resources,error:resourceError}=await sb.from("course_materials").select("id,file_path").eq("lesson_id",id);
  if(resourceError)return notify(resourceError.message);
  const paths=(resources||[]).map(item=>item.file_path).filter(Boolean);
  if(paths.length){
   const removed=await sb.storage.from("course-materials").remove(paths);
   if(removed.error)return notify("The attached PDF could not be removed: "+removed.error.message);
  }
  const {error:materialDeleteError}=await sb.from("course_materials").delete().eq("lesson_id",id);
  if(materialDeleteError)return notify(materialDeleteError.message);
  const {error}=await sb.from("lessons").delete().eq("id",id);
  if(error)return notify(error.message);
  await logAdminActivity("lesson_deleted","lesson",id,{course_id:courseId,title:lessonRows.find(item=>item.id===id)?.title||""});
  await loadCourseContentWorkspace(courseId);
 });
}
function activateStudentPanel(name,loadingText){
 const request=++studentPanelRequest;
 activeStudentPanel=name;
 const panel=name==="grant"?$("#studentActionPanel"):$("#studentAccess");
 const other=name==="grant"?$("#studentAccess"):$("#studentActionPanel");
 if(other){other.hidden=true;other.innerHTML="";}
 if(!panel)return {panel:null,request};
 panel.hidden=false;
 panel.innerHTML='<div class="panel"><div class="loader" role="status">'+esc(loadingText)+'</div></div>';
 panel.scrollIntoView({behavior:"smooth",block:"nearest"});
 return {panel,request};
}
function isStudentPanelCurrent(name,request){return activeStudentPanel===name&&studentPanelRequest===request}
function closeStudentPanels(){
 studentPanelRequest++;
 activeStudentPanel=null;
 ["#studentActionPanel","#studentAccess"].forEach(selector=>{const panel=$(selector);if(panel){panel.hidden=true;panel.innerHTML="";}});
}
async function adminAction(action,extra={}){
 try{
  const {data:{session:s},error:sessionError}=await sb.auth.getSession();
  if(sessionError)throw sessionError;
  if(!s?.access_token)return {error:"Your session has expired. Sign in again."};
  const {data,error}=await sb.functions.invoke("admin-users",{body:{action,...extra},headers:{Authorization:"Bearer "+s.access_token}});
  if(error){
   const detail=await edgeFunctionErrorMessage(error,"Administrator request failed.");
   const status=Number(error?.context?.status||0);
   if(status===401){
    await sb.auth.signOut({scope:"local"});
    session=null;profile=null;stopRealtimeSync();
    location.replace("login.html");
    return {error:"Your administrator session is no longer valid. Please sign in again."};
   }
   return {error:detail};
  }
  return data||{error:"The administrator service returned an empty response."};
 }catch(error){
  console.error("Administrator action failed",error);
  return {error:error?.message||"Administrator request failed. Please retry."};
 }
}

async function logAdminActivity(action,entityType,entityId,details={}){
 const result=await adminAction("log_activity",{log_action:action,entity_type:entityType,entity_id:entityId,details});
 if(result.error)console.warn("Admin activity could not be recorded:",result.error);
 return result;
}
function renderStudentSearchPage(area,isRequests){
 const page=isRequests?currentAccountRequestPage:currentStudentPage;
 const search=isRequests?currentAccountRequestSearch:currentStudentSearch;
 return adminAction("list_users",{page,per_page:50,status:isRequests?"pending":"approved",search});
}
async function loadStudentAdminPage(area,isRequests){
 const page=isRequests?currentAccountRequestPage:currentStudentPage;
 const result=await renderStudentSearchPage(area,isRequests);
 if(result.error){area.innerHTML=msg(result.error,"error")+'<button class="btn small" id="retryStudents" type="button">Try again</button>';const retry=$("#retryStudents");if(retry)retry.onclick=()=>loadAdmin();return}
 const rows=(result.users||[]).filter(u=>u.role==="student");
 const searchValue=isRequests?currentAccountRequestSearch:currentStudentSearch;
 const total=Number(result.total??rows.length);
 const heading=isRequests?"Account Requests":"Students";
 const intro=isRequests?"Review new student registrations before approving their accounts.":"Search approved student accounts and manage their access.";
 const searchForm='<form id="studentSearchForm" class="student-search-form"><div class="field"><label for="studentSearchInput">'+(isRequests?"Search account requests":"Search students")+'</label><input id="studentSearchInput" name="search" type="search" maxlength="80" placeholder="Search by full name or username" value="'+esc(searchValue)+'"></div><button type="submit" class="btn">Search</button>'+(searchValue?'<button type="button" class="btn light" id="clearStudentSearch">Clear</button>':"")+'</form>';
 let table="";
 if(isRequests){
  table=rows.length?'<div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Username</th><th>Registered</th><th>Request</th></tr></thead><tbody>'+rows.map(u=>'<tr><td><strong>'+esc(u.full_name||"—")+'</strong></td><td>'+esc(u.username||"—")+'</td><td>'+date(u.created_at)+'</td><td><div class="actions"><button type="button" class="btn small approve-student" data-id="'+u.id+'">Approve</button><button type="button" class="btn danger small reject-student" data-id="'+u.id+'">Reject</button></div></td></tr>').join("")+'</tbody></table></div>':'<div class="empty">'+(searchValue?"No pending requests match that search.":"There are no account requests waiting for review.")+'</div>';
 }else{
  table=rows.length?'<div class="student-list-only"><div class="tablewrap"><table class="table"><thead><tr><th>Student</th><th>Username</th><th>Login</th><th>Registered</th><th>Actions</th></tr></thead><tbody>'+rows.map(u=>'<tr><td><strong>'+esc(u.full_name||"—")+'</strong></td><td>'+esc(u.username||"—")+'</td><td><span class="pill '+(u.banned?"revoked":"active")+'">'+(u.banned?"Suspended":"Enabled")+'</span></td><td>'+date(u.created_at)+'</td><td><div class="actions"><button class="btn light small access-user" data-id="'+u.id+'">Grant course</button><button class="btn light small view-access" data-id="'+u.id+'">Manage access</button><button class="btn light small edit-user" data-id="'+u.id+'" data-name="'+esc(u.full_name)+'" data-username="'+esc(u.username)+'">Edit</button><button class="btn light small reset-user" data-id="'+u.id+'">Reset password</button><button class="btn '+(u.banned?"small":"danger small")+' suspend-user" data-id="'+u.id+'" data-state="'+(u.banned?"restore":"suspend")+'">'+(u.banned?"Restore":"Suspend")+'</button><button class="btn danger small delete-user" data-id="'+u.id+'">Delete</button></div></td></tr>').join("")+'</tbody></table></div></div>':'<div class="empty">'+(searchValue?"No approved students match that search.":"No approved student accounts yet.")+'</div>';
 }
 const previousId=isRequests?"accountRequestsPrev":"studentsPrev",nextId=isRequests?"accountRequestsNext":"studentsNext";
 const previousHandler=isRequests?"accountRequests":"students";
 area.innerHTML='<div class="student-directory-heading"><div><h2>'+heading+'</h2><p class="muted">'+intro+'</p></div><span class="student-total">'+total+' '+(isRequests?"requests":"students")+'</span></div>'+searchForm+table+
 '<div class="student-pagination"><button type="button" class="btn light small" id="'+previousId+'" '+(page<=1?"disabled":"")+'>Previous</button><span>Page '+page+(total? " of "+Math.max(1,Math.ceil(total/50)):"")+'</span><button type="button" class="btn light small" id="'+nextId+'" '+(result.has_more?"":"disabled")+'>Next</button></div>'+
 '<div id="studentMsg" aria-live="polite"></div><div id="studentActionPanel" class="student-action-panel" hidden></div><div id="studentAccess" class="student-action-panel" hidden></div>';
 const form=$("#studentSearchForm");
 if(form)form.onsubmit=e=>{e.preventDefault();const value=String(new FormData(form).get("search")||"").trim();if(isRequests){currentAccountRequestSearch=value;currentAccountRequestPage=1}else{currentStudentSearch=value;currentStudentPage=1}loadAdmin()};
 const clear=$("#clearStudentSearch");
 if(clear)clear.onclick=()=>{if(isRequests){currentAccountRequestSearch="";currentAccountRequestPage=1}else{currentStudentSearch="";currentStudentPage=1}loadAdmin()};
 const prev=$("#"+previousId),next=$("#"+nextId);
 if(prev)prev.onclick=()=>{if(page>1){if(isRequests)currentAccountRequestPage--;else currentStudentPage--;loadAdmin()}};
 if(next)next.onclick=()=>{if(result.has_more){if(isRequests)currentAccountRequestPage++;else currentStudentPage++;loadAdmin()}};
}
async function renderAnnouncementsAdmin(area){
 const {data,error}=await sb.from("announcements").select("*").order("updated_at",{ascending:false});
 if(error)throw error;
 area.innerHTML='<div class="admin-section-intro"><h2>Student announcements</h2><p class="muted">Create short updates. Published announcements appear in the student notification bell.</p></div>'+
 '<form id="announcementCreateForm" class="panel announcement-compose"><h3>New announcement</h3><div class="field"><label>Title</label><input name="title" required maxlength="160" placeholder="Announcement title"></div><div class="field"><label>Message</label><textarea name="body" rows="4" maxlength="6000" required placeholder="Write a short message for students"></textarea></div><button type="submit" class="btn">Save draft</button><div id="announcementCreateMessage" aria-live="polite"></div></form>'+
 '<section class="announcement-list"><div class="admin-card-heading"><div><h3>Announcements</h3><p class="muted">'+data.length+' saved announcements</p></div></div>'+
 (data.length?data.map(a=>'<article class="announcement-admin-item"><div class="announcement-admin-top"><div><span class="pill '+(a.is_published?"active":"revoked")+'">'+(a.is_published?"Published":"Draft")+'</span><small class="muted">'+date(a.updated_at)+'</small></div><div class="actions"><button type="button" class="btn light small announcement-toggle" data-id="'+a.id+'" data-state="'+(a.is_published?"hide":"publish")+'">'+(a.is_published?"Unpublish":"Publish")+'</button><button type="button" class="btn danger small announcement-delete" data-id="'+a.id+'">Delete</button></div></div><form class="announcement-edit-form stack" data-id="'+a.id+'"><div class="field"><label>Title</label><input name="title" required maxlength="160" value="'+esc(a.title)+'"></div><div class="field"><label>Message</label><textarea name="body" rows="3" maxlength="6000" required>'+esc(a.body)+'</textarea></div><button type="submit" class="btn light small">Save changes</button><div class="announcement-edit-message" aria-live="polite"></div></form></article>').join(""):'<div class="empty">No announcements yet. Save a draft, then publish it when ready.</div>')+'</section>';
 const create=$("#announcementCreateForm");
 if(create)create.onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,f=new FormData(form),button=form.querySelector('button[type="submit"]');
  const title=String(f.get("title")||"").trim(),body=String(f.get("body")||"").trim();
  if(!title||!body)return setMessage("announcementCreateMessage","Enter both a title and a message.","error");
  button.disabled=true;
  try{
   const {data:created,error:createError}=await sb.from("announcements").insert({title,body,is_published:false,created_by:session.user.id}).select("id").single();
   if(createError)throw createError;
   await logAdminActivity("announcement_created","announcement",created.id,{title});
   await renderAnnouncementsAdmin(area);
   const message=$("#adminArea");if(message)message.insertAdjacentHTML("afterbegin",msg("Announcement draft saved.","success"));
  }catch(error){setMessage("announcementCreateMessage",error?.message||"The announcement could not be saved.","error");button.disabled=false}
 };
 $$(".announcement-edit-form").forEach(form=>form.onsubmit=async e=>{
  e.preventDefault();const f=new FormData(form),button=form.querySelector('button[type="submit"]'),id=form.dataset.id;
  const title=String(f.get("title")||"").trim(),body=String(f.get("body")||"").trim();
  if(!title||!body){form.querySelector(".announcement-edit-message").innerHTML=msg("Enter both a title and a message.","error");return}
  button.disabled=true;
  try{
   const {error:updateError}=await sb.from("announcements").update({title,body,updated_at:new Date().toISOString()}).eq("id",id);
   if(updateError)throw updateError;
   await logAdminActivity("announcement_updated","announcement",id,{title});
   await renderAnnouncementsAdmin(area);
   area.insertAdjacentHTML("afterbegin",msg("Announcement updated.","success"));
  }catch(error){form.querySelector(".announcement-edit-message").innerHTML=msg(error?.message||"The announcement could not be updated.","error");button.disabled=false}
 });
 $$(".announcement-toggle").forEach(button=>button.onclick=async()=>{
  const publish=button.dataset.state==="publish",id=button.dataset.id;
  if(!await confirmDialog((publish?"Publish":"Unpublish")+" this announcement?"))return;
  button.disabled=true;
  try{
   const announcement=data.find(item=>item.id===id);
   const payload={is_published:publish,updated_at:new Date().toISOString()};
   if(publish)payload.published_at=new Date().toISOString();
   const {error:updateError}=await sb.from("announcements").update(payload).eq("id",id);
   if(updateError)throw updateError;
   await logAdminActivity(publish?"announcement_published":"announcement_unpublished","announcement",id,{title:announcement?.title||""});
   await renderAnnouncementsAdmin(area);
  }catch(error){notify(error?.message||"The announcement status could not be changed.");button.disabled=false}
 });
 $$(".announcement-delete").forEach(button=>button.onclick=async()=>{
  if(!await confirmDialog("Delete this announcement? Students will no longer see it."))return;
  const id=button.dataset.id,title=data.find(item=>item.id===id)?.title||"";
  button.disabled=true;
  try{
   const {error:deleteError}=await sb.from("announcements").delete().eq("id",id);
   if(deleteError)throw deleteError;
   await logAdminActivity("announcement_deleted","announcement",id,{title});
   await renderAnnouncementsAdmin(area);
  }catch(error){notify(error?.message||"The announcement could not be deleted.");button.disabled=false}
 });
}
async function renderActivityHistory(area){
 const {data,error}=await sb.from("audit_logs").select("id,actor_id,action,entity_type,entity_id,details,created_at,actor:profiles!audit_logs_actor_id_fkey(full_name,username)").order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 area.innerHTML='<div class="admin-section-intro"><h2>Activity history</h2><p class="muted">The latest 100 recorded administrator actions.</p></div>'+
 (data?.length?'<div class="tablewrap"><table class="table admin-activity-table"><thead><tr><th>Administrator</th><th>Action</th><th>Record</th><th>Details</th><th>Date</th></tr></thead><tbody>'+data.map(row=>'<tr><td><strong>'+esc(row.actor?.full_name||row.actor?.username||"Administrator")+'</strong></td><td><span class="activity-action">'+esc(String(row.action||"").replaceAll("_"," "))+'</span></td><td>'+esc(row.entity_type||"—")+(row.entity_id?'<small class="muted activity-entity-id">'+esc(row.entity_id)+'</small>':"")+'</td><td>'+esc(JSON.stringify(row.details||{}))+'</td><td>'+esc(new Date(row.created_at).toLocaleString())+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No administrator activity has been recorded yet.</div>');
}
async function fillContentSelects(){const [{data:secs,error:sectionError},{data:lessons,error:lessonError}]=await Promise.all([sb.from("course_sections").select("id,title,course_id").order("display_order"),sb.from("lessons").select("id,title,section_id").order("display_order")]);if(sectionError)throw sectionError;if(lessonError)throw lessonError;const a=$("#lessonSection"),b=$("#materialLesson");if(a)a.innerHTML=(secs||[]).map(s=>'<option value="'+s.id+'">'+esc(s.title)+'</option>').join("");if(b)b.innerHTML=(lessons||[]).map(l=>'<option value="'+l.id+'">'+esc(l.title)+'</option>').join("")}
function setMessage(id,text,type="notice"){const e=$("#"+id);if(e)e.innerHTML=msg(text,type)}
function scrollAdminToTop(){if(params().page!=="admin")return;const main=$(".admin-main");if(main)main.scrollTo({top:0,behavior:"auto"})}
async function render(){const {page,slug}=params();document.body.classList.toggle("admin-workspace-active",page==="admin");const adminTabs=["overview","payments","course-content","students","account-requests","packages","announcements","website","settings","activity-history"];if(page==="admin"&&slug){currentTab=slug==="courses"?"course-content":(adminTabs.includes(slug)?slug:"overview")}const backendPages=["reset","checkout","dashboard","learn","bootstrap","admin","login"];if(backendPages.includes(page)){try{await ensureSupabase();await identify();if(page==="login"&&session){location.replace(profile?.role==="admin"?"admin.html#admin/overview":"dashboard.html");return}if(page==="dashboard"&&profile?.role==="admin"){location.replace("admin.html#admin/overview");return}}catch(error){console.error("Dashboard authentication or profile lookup failed",error);app.innerHTML=shell("Learning service unavailable","",msg(error.message||"The learning service could not be reached. Please retry.","error")+'<button class="btn small" id="retryPageRender" type="button">Try again</button>');$("#retryPageRender").onclick=()=>render().catch(showRenderError);applyLanguage();return}}else if(page==="courses"||page==="course"){try{await ensureSupabase();await identify();await refreshPublicCourses()}catch(error){console.warn("Optional public course access lookup unavailable",error)}}else{ensureSupabase().then(()=>identify()).catch(error=>console.warn("Optional account navigation state unavailable",error))}let view="";if(page==="home")view=app.querySelector(".hero")?null:await home();else if(page==="courses")view=await coursesPage();else if(page==="packages")view=packagesPage();else if(page==="about")view=aboutPage();else if(page==="course")view=await courseDetail(decodeURIComponent(slug));else if(page==="package")view=await packageDetail(decodeURIComponent(slug));else if(page==="login")view=authForm(false);else if(page==="register")view=authForm(true);else if(page==="reset")view=await resetPage();else if(page==="checkout"){const a=slug.split("/");view=await checkout(a[0],a[1])}else if(page==="dashboard")view=await dashboard();else if(page==="learn")view=await learn(decodeURIComponent(slug));else if(page==="bootstrap")view=await bootstrapPage();else if(page==="admin")view=await adminPage();else view=await home();if(view!==null)app.innerHTML=view;if(page==="home")renderHomeFeaturedCourses();if(page==="package")refreshPublicPackages().then(()=>loadPackageInclusions(decodeURIComponent(slug))).catch(error=>console.error("Package inclusion lookup failed",error));bindPage(page);if(page==="admin"&&profile?.role==="admin"){await refreshPublicCourses();await refreshPublicPackages();await loadAdmin()}applyLanguage();if(page==="home")loadPublicSiteContent();if(page==="packages")refreshPublicPackages();$("#links").classList.remove("open");if(page==="admin")scrollAdminToTop();}
function bindPage(page){
if(page==="courses"){$("#courseSearch").oninput=filterCourses;$("#courseFilter").onchange=filterCourses}
if(page==="login"||page==="register")$("#authForm").onsubmit=async e=>{
 e.preventDefault();
 const form=e.currentTarget,f=new FormData(form),username=String(f.get("username")||"").trim().toLowerCase(),password=String(f.get("password")||"");
 const submit=form.querySelector('button[type="submit"]');
 if(page==="register"&&password!==f.get("confirm"))return setMessage("authMessage","Passwords do not match.","error");
 if(submit)submit.disabled=true;
 try{
  await ensureSupabase();
  const {data,error}=await sb.functions.invoke("username-auth",{body:page==="register"?{action:"register",username,full_name:f.get("name"),password}:{action:"login",username,password}});
  if(error)throw new Error(await edgeFunctionErrorMessage(error,page==="register"?"Registration could not be completed.":"Sign-in could not be completed."));
  if(!data)throw new Error("The authentication service returned an empty response. Please retry.");
  if(page==="register"){
   setMessage("authMessage",data?.message||"Registration submitted. Await college approval before signing in.","success");
   form.reset();
  }else{
   if(!data.access_token||!data.refresh_token)throw new Error(data?.error||"The authentication service did not return a valid sign-in session.");
   const {error:sessionError}=await sb.auth.setSession({access_token:data.access_token,refresh_token:data.refresh_token});
   if(sessionError)throw sessionError;
   await identify();
   if(profile?.account_status!=="approved"){
    await sb.auth.signOut();session=null;profile=null;
    throw new Error("Your account is not approved yet. Please contact the college.");
   }
   if(profile?.role==="admin"){currentTab="overview";location.replace("admin.html#admin/overview")}
   else location.replace("dashboard.html");
   return;
  }
 }catch(error){setMessage("authMessage",error.message||"Unable to complete the request.","error")}
 finally{if(submit)submit.disabled=false}
};

if(page==="reset"&&$("#newPasswordForm"))$("#newPasswordForm").onsubmit=async e=>{e.preventDefault();try{await ensureSupabase();const f=new FormData(e.currentTarget),password=f.get("password");if(password!==f.get("confirm"))return setMessage("newPasswordMsg","Passwords do not match.","error");const {error}=await sb.auth.updateUser({password});if(error)return setMessage("newPasswordMsg",error.message,"error");setMessage("newPasswordMsg","Password updated. You can now sign in with your new password.","success");setTimeout(()=>go("dashboard"),1200)}catch(error){setMessage("newPasswordMsg",error.message,"error")}};
if(page==="checkout")$("#payForm").onsubmit=submitPayment;
if(page==="dashboard")bindStudentNotifications();
if(page==="learn"){$$(".material").forEach(b=>b.onclick=async()=>{const tab=window.open("about:blank","_blank");if(!tab)return notify("Please allow pop-ups to open course materials.");tab.opener=null;const {data,error}=await sb.storage.from("course-materials").createSignedUrl(b.dataset.path,600);if(error){tab.close();return notify(error.message)}tab.location.href=data.signedUrl})}
if(page==="bootstrap")$("#bootstrapForm").onsubmit=async e=>{e.preventDefault();const code=new FormData(e.currentTarget).get("code");const {error}=await sb.rpc("bootstrap_first_admin",{p_code:code});if(error)setMessage("bootstrapMsg",error.message,"error");else{await identify();setMessage("bootstrapMsg","First administrator activated. Bootstrap is permanently locked.","success");setTimeout(()=>go("admin"),900)}};
if(page==="admin"){$$(".admin-nav-btn, .admin-quick-link").forEach(b=>b.onclick=async()=>{
 const nextTab=b.dataset.tab;
 if(!nextTab||nextTab===currentTab)return;
 if(currentTab==="course-content"&&hasUnsavedCourseChanges()&&!await confirmDialog("The open course has unsaved changes. Discard them and leave Course Content?"))return;
 if(currentTab==="course-content")clearCourseEditor();
 currentTab=nextTab;
 if(nextTab==="students"){currentStudentPage=1}
 if(nextTab==="account-requests"){currentAccountRequestPage=1}
 history.replaceState(null,"",location.pathname+"#admin/"+nextTab);
 $$(".admin-nav-btn").forEach(x=>{x.classList.toggle("active",x.dataset.tab===nextTab);if(x.dataset.tab===nextTab)x.setAttribute("aria-current","page");else x.removeAttribute("aria-current")});
 const meta=adminPageMeta(nextTab),heading=$("#adminPageTitle"),description=$("#adminPageDescription");
 if(heading)heading.textContent=meta[0];
 if(description)description.textContent=meta[1];
 scrollAdminToTop();
 loadAdmin().then(scrollAdminToTop)
})}
}
function $$(s){return [...document.querySelectorAll(s)]}
function filterCourses(){const q=$("#courseSearch").value.toLowerCase(),l=$("#courseFilter").value;const filtered=courses.filter(c=>(!l||c.level===l)&&[c.title,c.subject,c.description].join(" ").toLowerCase().includes(q));$("#courseGrid").innerHTML=filtered.length?filtered.map(courseCard).join(""):'<div class="empty">No matching courses.</div>'}
let paymentSubmitting=false;
async function submitPayment(e){
 e.preventDefault();
 if(paymentSubmitting)return;
 const form=e.currentTarget,fields=new FormData(form),file=fields.get("proof"),button=form.querySelector('button[type="submit"]');
 if(!file||!file.size)return setMessage("payMessage","Choose a payment image smaller than 5 MB.","error");
 if(file.size>5*1024*1024)return setMessage("payMessage","Choose a payment image smaller than 5 MB.","error");
 if(!["image/jpeg","image/png","image/webp"].includes(file.type))return setMessage("payMessage","Upload a JPG, PNG or WebP image.","error");
 const {slug}=params(),[type,id]=slug.split("/");
 if(type!=="course"&&type!=="package")return setMessage("payMessage","The selected offering is invalid. Return to the course page and try again.","error");
 const originalLabel=button?.textContent||"Submit payment request";
 const path=session.user.id+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
 let uploaded=false;
 paymentSubmitting=true;
 if(button){button.disabled=true;button.setAttribute("aria-busy","true");button.innerHTML='<span class="inline-spinner" aria-hidden="true"></span>Submitting…'}
 form.setAttribute("aria-busy","true");
 const message=$("#payMessage");
 if(message)message.innerHTML='<div class="notice payment-progress" role="status" aria-live="polite"><span class="inline-spinner" aria-hidden="true"></span><span>Submitting your payment request securely. Please wait…</span></div>';
 try{
  const {error:uploadError}=await sb.storage.from("payment-proofs").upload(path,file,{contentType:file.type,upsert:false});
  if(uploadError)throw uploadError;
  uploaded=true;
  const args={p_course_id:type==="course"?id:null,p_package_id:type==="package"?id:null,p_payment_method_id:fields.get("method"),p_transaction_reference:fields.get("reference"),p_proof_file_path:path};
  const {error}=await sb.rpc("submit_payment_request",args);
  if(error)throw error;
  uploaded=false;
  form.reset();
  setMessage("payMessage","Payment request submitted successfully. The college will verify your transaction before granting access.","success");
 }catch(error){
  if(uploaded){
   const status=Number(error?.status||error?.context?.status||0);
   if(status>=400&&status<500)await sb.storage.from("payment-proofs").remove([path]).catch(()=>{});
  }
  setMessage("payMessage",error?.message||"Your payment request could not be submitted. Please check your connection and try again.","error");
 }finally{
  paymentSubmitting=false;
  form.removeAttribute("aria-busy");
  if(button){button.disabled=false;button.removeAttribute("aria-busy");button.textContent=originalLabel}
 }
}
async function changePassword(e){e.preventDefault();const p=new FormData(e.currentTarget).get("password");const {error}=await sb.auth.updateUser({password:p});setMessage("passwordMsg",error?.message||"Your password has been updated.","success")}
function bindAdmin(){
$$(".proof").forEach(b=>b.onclick=async()=>{const {data,error}=await sb.storage.from("payment-proofs").createSignedUrl(b.dataset.path,600);if(error)return notify(error.message);window.open(data.signedUrl,"_blank","noopener")});
$$(".delete-proof").forEach(b=>b.onclick=async()=>{if(!await confirmDialog("Permanently delete this payment screenshot? The payment record and review history will remain."))return;const label=b.textContent;b.disabled=true;b.setAttribute("aria-busy","true");b.innerHTML='<span class="inline-spinner" aria-hidden="true"></span>Deleting…';try{const result=await adminAction("delete_payment_proof",{payment_request_id:b.dataset.id});if(result.error)throw new Error(result.error);await loadAdmin()}catch(error){notify(error.message||"The payment screenshot could not be deleted.");b.disabled=false;b.removeAttribute("aria-busy");b.textContent=label}});

$$(".approve").forEach(b=>b.onclick=async()=>{if(!await confirmDialog("Confirm the payment against the transaction record?"))return;const {error}=await sb.rpc("approve_payment_request",{p_request_id:b.dataset.id,p_note:null});if(error)notify(error.message);else await render()});
$$(".reject").forEach(b=>b.onclick=async()=>{const note=await inputDialog("Reject payment","",{label:"Reason for rejection",message:"The student will see this explanation in their payment history.",placeholder:"Explain why the payment was rejected.",required:true,maxLength:500,confirmText:"Reject payment",danger:true});if(note===null)return;const {error}=await sb.rpc("reject_payment_request",{p_request_id:b.dataset.id,p_note:note});if(error)notify(error.message);else await render()});
if($("#sectionForm"))$("#sectionForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {error}=await sb.from("course_sections").insert({course_id:f.get("course_id"),title:f.get("title"),display_order:0,is_published:true});setMessage("sectionMsg",error?.message||"Section created.","success");await fillContentSelects()};
if($("#lessonForm"))$("#lessonForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const {data:section}=await sb.from("course_sections").select("course_id").eq("id",f.get("section_id")).single();const {error}=await sb.from("lessons").insert({course_id:section.course_id,section_id:f.get("section_id"),title:f.get("title"),description:f.get("description"),video_provider:f.get("video_url")?"youtube":null,video_url:f.get("video_url")||null,is_published:true});setMessage("lessonMsg",error?.message||"Lesson created.","success");await fillContentSelects()};
if($("#materialForm"))$("#materialForm").onsubmit=async e=>{
 e.preventDefault();
 const form=e.currentTarget,f=new FormData(form),lessonId=String(f.get("lesson_id")||""),file=f.get("file");
 const submit=form.querySelector("button");
 const supported=["application/pdf","application/msword","application/vnd.openxmlformats-officedocument.wordprocessingml.document","application/vnd.ms-powerpoint","application/vnd.openxmlformats-officedocument.presentationml.presentation","application/vnd.ms-excel","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","application/vnd.oasis.opendocument.text","application/vnd.oasis.opendocument.presentation","application/vnd.oasis.opendocument.spreadsheet","application/rtf","text/plain","text/csv","image/jpeg","image/png","image/webp","audio/mpeg","audio/mp4","audio/wav","audio/ogg","video/mp4","video/webm","video/quicktime"];
 const extension=(file?.name||"").split(".").pop().toLowerCase();
 const mimeFallback={pdf:"application/pdf",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",odt:"application/vnd.oasis.opendocument.text",odp:"application/vnd.oasis.opendocument.presentation",ods:"application/vnd.oasis.opendocument.spreadsheet",rtf:"application/rtf",txt:"text/plain",csv:"text/csv",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime"};
 const detectedMime=file?.type||"";const mime=supported.includes(detectedMime)?detectedMime:(mimeFallback[extension]||detectedMime);
 if(!file||!file.size)return setMessage("materialMsg","Choose a course material file first.","error");
 if(file.size>50*1024*1024)return setMessage("materialMsg","This file exceeds the 50 MB upload limit.","error");
 if(!supported.includes(mime))return setMessage("materialMsg","This file type is not supported. Choose a PDF, Office document, image, audio or video file.","error");
 if(submit)submit.disabled=true;
 let uploadedPath=null;
 try{
  const {data:l,error:lessonError}=await sb.from("lessons").select("course_id").eq("id",lessonId).single();
  if(lessonError)throw lessonError;
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-120);
  const path=l.course_id+"/"+lessonId+"/"+crypto.randomUUID()+"-"+safeName;
  const upload=await sb.storage.from("course-materials").upload(path,file,{contentType:mime,upsert:false});
  if(upload.error)throw upload.error;
  uploadedPath=path;
  const {error:insertError}=await sb.from("course_materials").insert({course_id:l.course_id,lesson_id:lessonId,title:String(f.get("title")||"").trim(),file_path:path,file_type:mime});
  if(insertError)throw insertError;
  setMessage("materialMsg","Course material uploaded successfully.","success");
  form.reset();
 }catch(error){
  if(uploadedPath)await sb.storage.from("course-materials").remove([uploadedPath]);
  setMessage("materialMsg",error?.message||"The material could not be uploaded. Please retry.","error");
 }finally{if(submit)submit.disabled=false;}
};
$$(".approve-student").forEach(b=>b.onclick=async()=>{if(!await confirmDialog("Approve this student account?"))return;const r=await adminAction("approve_student",{user_id:b.dataset.id});if(r.error)notify(r.error);else await loadAdmin()});
$$(".reject-student").forEach(b=>b.onclick=async()=>{const reason=await inputDialog("Reject student registration","",{label:"Reason for rejection",message:"The student will see this reason when they sign in.",placeholder:"Explain why this registration was not approved.",required:true,maxLength:1000,confirmText:"Reject registration",danger:true,validate:value=>value.length<3?"Please provide a little more detail.":""});if(reason===null)return;const r=await adminAction("reject_student",{user_id:b.dataset.id,reason});if(r.error)notify(r.error);else{notify("Student registration rejected.","success");await loadAdmin()}});
$$(".edit-user").forEach(b=>b.onclick=async()=>{const name=await inputDialog("Edit student name",b.dataset.name||"",{label:"Full name",required:true,maxLength:100,validate:value=>value.length<2?"Enter at least 2 characters.":""});if(name===null)return;const username=await inputDialog("Edit student username",b.dataset.username||"",{label:"Username",required:true,maxLength:24,validate:value=>/^[a-z0-9_]{3,24}$/i.test(value)?"":"Use 3–24 letters, numbers or underscores."});if(username===null)return;const r=await adminAction("update_student",{user_id:b.dataset.id,full_name:name,username});if(r.error)notify(r.error);else{setMessage("studentMsg","Student details updated.","success");await loadAdmin()}});
$$(".reset-user").forEach(b=>b.onclick=async()=>{if(!await confirmDialog("Generate a temporary password for this student?"))return;const r=await adminAction("reset_student_password",{user_id:b.dataset.id});if(r.error)return notify(r.error);await showMessageDialog("Temporary student password","Copy this temporary password and share it securely. The student should change it after signing in.\n\n"+r.temporary_password,r.temporary_password)});
$$(".delete-user").forEach(b=>b.onclick=async()=>{if(!await confirmDialog("Permanently delete this student account? This is only possible when the student has no payment or course records. Otherwise suspend the account."))return;const r=await adminAction("delete_student",{user_id:b.dataset.id});if(r.error)notify(r.error);else await loadAdmin()});
$$(".suspend-user").forEach(b=>b.onclick=async()=>{if(!await confirmDialog((b.dataset.state==="suspend"?"Suspend":"Restore")+" this student account?"))return;const r=await adminAction(b.dataset.state+"_user",{user_id:b.dataset.id});if(r.error)notify(r.error);else await loadAdmin()});
$$(".access-user").forEach(button=>button.onclick=async()=>{
 const {panel,request}=activateStudentPanel("grant","Loading available courses…");if(!panel)return;
 const [{data:existing,error:existingError},{data:allCourses,error:courseError}]=await Promise.all([sb.from("course_entitlements").select("course_id,status,expires_at").eq("student_id",button.dataset.id),sb.from("courses").select("id,title,subject,level,price,is_published").order("display_order")]);
 if(!isStudentPanelCurrent("grant",request))return;
 if(existingError||courseError){panel.innerHTML='<div class="panel">'+msg((existingError||courseError).message,"error")+'</div>';return}
 const now=Date.now(),alreadyPaid=new Set((existing||[]).filter(x=>x.status==="active"&&(!x.expires_at||new Date(x.expires_at).getTime()>now)).map(x=>x.course_id)),available=allCourses||[];
 panel.innerHTML='<div class="panel grant-course-panel"><div class="admin-card-heading"><div><span class="eyebrow">STUDENT ENROLMENT</span><h3>Grant course access</h3><p class="muted">Select one or more courses. Every successful grant appears as Paid in the student dashboard.</p></div><button class="btn light small" type="button" id="closeGrantPanel">Close</button></div><form id="grantAccessForm"><div class="grant-course-grid">'+(available.length?available.map(c=>'<label class="grant-course-option '+(alreadyPaid.has(c.id)?"is-paid":"")+'"><input type="checkbox" class="grant-course-choice" value="'+c.id+'" '+(alreadyPaid.has(c.id)?"checked disabled":"")+'><span class="grant-course-copy"><strong>'+esc(c.title)+'</strong><small>'+esc(c.subject||"Course")+' · '+esc(c.level||"")+' · '+money(c.price)+'</small><span class="grant-course-state">'+(alreadyPaid.has(c.id)?'<span class="pill paid">Already paid</span>':'Available to grant')+'</span></span></label>').join(""):'<div class="empty">No courses are available to grant.</div>')+'</div><div class="grant-course-footer"><span class="muted">Select as many courses as needed.</span><button class="btn" type="submit" '+(available.length?"":"disabled")+'>Grant selected courses</button></div><div id="grantAccessMessage" aria-live="polite"></div></form></div>';
 $("#closeGrantPanel").onclick=closeStudentPanels;
 $("#grantAccessForm").onsubmit=async event=>{
  event.preventDefault();const form=event.currentTarget,submit=form.querySelector('button[type="submit"]'),selected=[...form.querySelectorAll(".grant-course-choice:checked:not(:disabled)")];
  if(!selected.length)return setMessage("grantAccessMessage","Choose at least one course that is not already granted.","error");
  submit.disabled=true;let granted=0,failures=[];
  for(const choice of selected){const {error:grantError}=await sb.rpc("admin_grant_course_access",{p_student_id:button.dataset.id,p_course_id:choice.value});if(grantError)failures.push(grantError.message||"A course could not be granted.");else{granted++;choice.disabled=true;const state=choice.closest(".grant-course-option")?.querySelector(".grant-course-state");if(state)state.innerHTML='<span class="pill paid">Paid · Granted</span>';choice.closest(".grant-course-option")?.classList.add("is-paid")}}
  setMessage("grantAccessMessage",granted+" course"+(granted===1?"":"s")+" granted successfully."+(failures.length?" "+failures.join(" "):""),failures.length?"error":"success");submit.disabled=false;
 };
});
$$(".view-access").forEach(b=>b.onclick=async()=>{
 const {panel,request}=activateStudentPanel("access","Loading course access…");if(!panel)return;
 const {data,error}=await sb.from("course_entitlements").select("id,status,expires_at,starts_at,course_id").eq("student_id",b.dataset.id).order("created_at",{ascending:false});
 if(!isStudentPanelCurrent("access",request))return;
 if(error){panel.innerHTML='<div class="panel">'+msg(error.message,"error")+'</div>';return}
 panel.innerHTML='<div class="panel"><div class="admin-card-heading"><div><span class="eyebrow">STUDENT ACCESS</span><h3>Manage course access</h3><p class="muted">Review and revoke this student’s existing course permissions.</p></div><button type="button" class="btn light small" id="closeAccessPanel">Close</button></div>'+(data?.length?'<div class="tablewrap"><table class="table"><thead><tr><th>Course</th><th>Status</th><th>Access</th><th>Action</th></tr></thead><tbody>'+data.map(e=>'<tr><td>'+esc(courses.find(c=>c.id===e.course_id)?.title||"Course")+'</td><td><span class="pill '+(e.status==="active"?"active":"revoked")+'">'+esc(e.status)+'</span></td><td>Permanent</td><td>'+(e.status==="active"?'<button class="btn danger small revoke-access" data-id="'+e.id+'">Revoke</button>':'—')+'</td></tr>').join("")+'</tbody></table></div>':'<div class="empty">No course access records.</div>')+'</div>';
 $("#closeAccessPanel").onclick=closeStudentPanels;
 $$(".revoke-access").forEach(rb=>rb.onclick=async()=>{
  if(!await confirmDialog("Revoke this student's access to this course?"))return;
  const {error:revokeError}=await sb.from("course_entitlements").update({status:"revoked",revoked_at:new Date().toISOString()}).eq("id",rb.dataset.id);
  if(revokeError)setMessage("studentMsg",revokeError.message,"error");
  else if(isStudentPanelCurrent("access",request))b.click();
 });
});

$$(".save-package").forEach(button=>button.onclick=async()=>{
 const id=button.dataset.id;
 const select=$('.package-courses[data-id="'+id+'"]');
 const chosen=[...select.selectedOptions].map(option=>option.value);
 const name=$('.package-name[data-id="'+id+'"]').value.trim();
 const price=Number($('.package-price[data-id="'+id+'"]').value);
 const description=$('.package-description[data-id="'+id+'"]').value.trim();
 if(!name||!Number.isFinite(price)||price<=0){notify("Enter a valid package name and price.","warning");return}
 if(!chosen.length){notify("Choose at least one course for this package.","warning");return}
 button.disabled=true;
 const originalLabel=button.textContent;
 button.textContent="Saving…";
 let addedIds=[],removedIds=[],saved=false;
 try{
  const {data:existing,error:existingError}=await sb.from("package_courses").select("course_id").eq("package_id",id);
  if(existingError)throw existingError;
  const existingIds=(existing||[]).map(row=>row.course_id);
  const existingSet=new Set(existingIds),chosenSet=new Set(chosen);
  addedIds=chosen.filter(courseId=>!existingSet.has(courseId));
  removedIds=existingIds.filter(courseId=>!chosenSet.has(courseId));
  if(addedIds.length){
   const {error:insertError}=await sb.from("package_courses").insert(addedIds.map(course_id=>({package_id:id,course_id})));
   if(insertError)throw insertError;
  }
  if(removedIds.length){
   const {error:deleteError}=await sb.from("package_courses").delete().eq("package_id",id).in("course_id",removedIds);
   if(deleteError)throw deleteError;
  }
  const {error:updateError}=await sb.from("packages").update({name,price,description,updated_at:new Date().toISOString()}).eq("id",id);
  if(updateError)throw updateError;
  saved=true;
 }catch(error){
  const rollbackErrors=[];
  if(addedIds.length){
   const rollback=await sb.from("package_courses").delete().eq("package_id",id).in("course_id",addedIds);
   if(rollback.error)rollbackErrors.push("New course links could not be rolled back: "+rollback.error.message);
  }
  if(removedIds.length){
   const rollback=await sb.from("package_courses").insert(removedIds.map(course_id=>({package_id:id,course_id})));
   if(rollback.error)rollbackErrors.push("Removed course links could not be restored: "+rollback.error.message);
  }
  notify((error?.message||"The package could not be saved.")+(rollbackErrors.length?" "+rollbackErrors.join(" "):""),"error");
 }finally{
  button.disabled=false;
  button.textContent=originalLabel;
 }
 if(!saved)return;
 await logAdminActivity("package_updated","package",id,{name,price,course_count:chosen.length});
 await refreshPublicPackages();
 notify("Package updated successfully.","success");
 try{await loadAdmin()}catch(refreshError){console.error("Package saved but the package list could not refresh",refreshError);notify("Package saved. The list could not refresh; reload this section to see the latest values.","warning")}
});
if($("#saveMethods"))$("#saveMethods").onclick=async()=>{let error=null;for(const input of $$(".method-number")){const r=await sb.from("payment_methods").update({account_reference:input.value}).eq("id",input.dataset.id);if(r.error)error=r.error}if(!error)await logAdminActivity("payment_methods_updated","payment_method",null,{updated_count:$(".method-number").length});setMessage("settingsMsg",error?.message||"Payment methods updated.","success");await loadPaymentMethods()};

if($("#courseCreateForm"))$("#courseCreateForm").onsubmit=async event=>{event.preventDefault();const form=event.currentTarget,f=new FormData(form),payload={title:String(f.get("title")).trim(),slug:String(f.get("slug")).trim().toLowerCase(),subject:String(f.get("subject")).trim(),category:String(f.get("category")).trim(),level:String(f.get("level")),price:Number(f.get("price")),duration_value:Number(f.get("duration_value")),duration_unit:String(f.get("duration_unit")),lesson_count:Number(f.get("lesson_count")||0),display_order:Number(f.get("display_order")||0),description:String(f.get("description")).trim(),is_published:false};if(!payload.title||!payload.slug||!Number.isFinite(payload.price)||payload.price<=0||!Number.isFinite(payload.duration_value)||payload.duration_value<1)return setMessage("courseCreateMsg","Check the course title, slug, price and duration.","error");const button=form.querySelector('button[type="submit"]');button.disabled=true;try{const {error}=await sb.from("courses").insert(payload);if(error)throw error;await refreshPublicCourses();await loadAdmin();const a=$("#adminArea");if(a)a.insertAdjacentHTML("afterbegin",msg("Course created and published. Open it to add levels and lessons.","success"))}catch(error){setMessage("courseCreateMsg",error?.message||"Course creation failed.","error");button.disabled=false}};
$$(".edit-course").forEach(button=>button.onclick=()=>openCourseEditor(button.dataset.id));


$$(".toggle-course").forEach(button=>button.onclick=async()=>{const publish=button.dataset.state==="publish";if(!await confirmDialog((publish?"Publish":"Unpublish")+" this course?"))return;const {error}=await sb.from("courses").update({is_published:publish,updated_at:new Date().toISOString()}).eq("id",button.dataset.id);if(error)notify(error.message);else{await refreshPublicCourses();await loadAdmin()}});
if($("#siteContentForm"))$("#siteContentForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),payload={};for(const key of ["hero_title_en","hero_title_so","hero_subtitle_en","hero_subtitle_so","hero_description_en","hero_description_so","intro_title_en","intro_title_so","intro_description_en","intro_description_so"])payload[key]=String(f.get(key)||"").trim();payload.updated_at=new Date().toISOString();const {error}=await sb.from("site_content").update(payload).eq("id",true);if(!error)await logAdminActivity("homepage_content_updated","site_content",null,{});setMessage("siteContentMsg",error?.message||"Homepage content updated.",error?"error":"success")};
if($("#adminPassword"))$("#adminPassword").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.currentTarget),p=f.get("password");if(p!==f.get("confirm"))return setMessage("adminPassMsg","Passwords do not match.","error");const {error}=await sb.auth.updateUser({password:p});setMessage("adminPassMsg",error?.message||"Administrator password updated.","success")};
}
$("#year").textContent=new Date().getFullYear();const menuButton=$("#menu"),mainLinks=$("#links");menuButton.onclick=()=>{const open=!mainLinks.classList.contains("open");mainLinks.classList.toggle("open",open);menuButton.setAttribute("aria-expanded",String(open))};$("#logoutBtn").onclick=async()=>{try{await ensureSupabase();const {error}=await sb.auth.signOut();if(error)return notify(error.message);session=null;profile=null;location.assign("index.html");}catch(error){notify(error.message)}};$("#language").onclick=()=>{lang=lang==="en"?"so":"en";localStorage.setItem("albayaan-language",lang);render()};
mainLinks.addEventListener("click",event=>{const link=event.target.closest("a[href]");if(!link)return;event.preventDefault();mainLinks.classList.remove("open");menuButton.setAttribute("aria-expanded","false");location.assign(link.href)});
function showRenderError(error){console.error("Page render failed",error);app.innerHTML=shell("Unable to load","",msg(error?.message||"The page could not be loaded. Please retry.","error")+'<button class="btn small" id="retryPageRender" type="button">Try again</button>');const retry=$("#retryPageRender");if(retry)retry.onclick=()=>render().catch(showRenderError)}window.addEventListener("hashchange",()=>render().catch(showRenderError));window.addEventListener("pageshow",()=>{if(params().page==="admin")scrollAdminToTop()});render().catch(showRenderError);
})();
