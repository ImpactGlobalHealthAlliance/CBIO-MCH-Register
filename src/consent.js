/* ---------- Consent, and "no more visits" (build 0.37) ----------
   Consent is recorded for each household, as the answer of the mother or caregiver for herself and her children under two, in two steps.
   At the census: Yes / Census only (no later contact) / No. At the first home visit by a CHW or a volunteer:
   Yes, visits and group meetings / Group meetings only, no home visits / Not now / No.
   A volunteer, a CHW or anyone above may record that the family has asked for visits to stop, and later that they resume.
   Every answer is a line of hh.con: {k:"cz"|"cv"|"stop"|"res", a, d, t, by, why:[codes], txt, grp, how}; hh.cs={w,g,m} is the short status the server reads.
   Rules: no asking again for 12 months unless the family asks or a referral brings them back; a danger sign or an open referral is still acted on;
   and the volunteer and the CHW keep only the household's name, place and consent record (the server withholds the rest: server/update-0.37.sql).
   window.CONASK=false turns off the question at the first home visit (used by the training lessons written before this build). */
const CONCZ=["Yes","Census only (no later contact)","No"],CONCZK=["y","c","n"];
const CONCV={y:"Yes, visits and group meetings",g:"Group meetings only, no home visits",l:"Not now (ask again at the next scheduled contact)",n:"No"};
const CONWHY={priv:"Worried about who will see the information",time:"No time, or not at home at visiting hours",well:"Mother and child are well, and she sees no need",care:"Already receives care elsewhere",fam:"The husband or a family member does not agree",worker:"Would prefer a different visitor",belief:"Religious or personal beliefs",ns:"Gave no reason"};
const CONRES={ask:"The family asked",ref:"A referral or the facility brought them back",year:"Twelve months have passed and the family agreed"};
const CONYEAR=365;
function conState(h){let cz=null,cv=null,stop=null,since=null,last=null;
  for(const e of (h&&h.con)||[]){
    if(e.k==="cz"){cz=e.a;if(e.a!=="y"){since=e.d;last=e;}}
    else if(e.k==="cv"){cv=e.a;if(e.a==="g"||e.a==="n"){since=e.d;last=e;}}
    else if(e.k==="stop"){stop=e;since=e.d;last=e;}
    else if(e.k==="res"){stop=null;if(cz==="c"||cz==="n")cz="y";cv="y";since=null;last=null;}}
  const contact=cz!=="c"&&cz!=="n",vis=contact&&cv!=="g"&&cv!=="n"&&!stop,grp=contact&&cv!=="n"&&!(stop&&stop.grp);
  return{cz,cv,stop,since,last,contact,vis,grp};}
const conH=x=>typeof x==="string"?by("hh",x):x;
const conVis=x=>{const h=conH(x);return !h||(!h.con?!h.wh:conState(h).vis);},conGrp=x=>{const h=conH(x);return !h||(!h.con?!h.wh:conState(h).grp);},conContact=x=>{const h=conH(x);return !h||!h.con||conState(h).contact;};
const conRole=()=>["chv","chw"].includes(S.sess.role),conHide=x=>!conVis(x)&&conRole(),conMay=()=>["chv","chw","sup","admin"].includes(S.sess.role);
function conAsk(x){const h=conH(x);if(window.CONASK===false||!h||!conRole())return false;const s=conState(h);if(!s.vis)return false;if(s.cv==="l")return true;return s.cv==null&&!grp("v","hhId",h.id).some(v=>!v.self);}   /* build 0.56: a volunteer's own check is not a visit that the household agreed to */
function conReask(h){const s=conState(h);if(s.vis||!s.since)return null;
  if(grp("r","hhId",h.id).some(r=>r.date>s.since&&r.by!==S.sess.id&&["fac","sup","admin"].includes((by("staff",r.by)||{}).role)))return "A referral was made after the family's answer.";
  if(diff(TODAY,s.since)>=CONYEAR)return "Twelve months have passed since the family's answer.";return null;}
function conSet(h,e){const m=h.wh?!!(h.cs&&h.cs.m):hhElig(h);h.con=(h.con||[]).concat([Object.assign({d:TODAY,t:Date.now(),by:S.sess.id},e)]);const s=conState(h);h.cs={w:!s.vis,g:s.grp,m};put("hh",h);}
const conWhyTxt=e=>((e.why||[]).map(k=>CONWHY[k]||k).concat(e.txt?[e.txt]:[])).join("; ");
function conLabel(h){const s=conState(h);
  if(s.stop)return["Visits stopped on "+s.stop.d+(s.stop.grp?", group sessions too":", still invited to group sessions"),"warn"];
  if(s.cz==="n")return["Declined at the census on "+s.since,"warn"];if(s.cz==="c")return["Census only, no later contact ("+s.since+")","warn"];
  if(s.cv==="n")return["Declined visits and group sessions on "+s.since,"warn"];if(s.cv==="g")return["Group sessions only, no home visits ("+s.since+")","warn"];
  if(s.cv==="l")return["Not now: ask again at the next contact",""];if(s.cv==="y")return["Agreed to visits","good"];return null;}
function conChip(x){const h=conH(x),l=h&&h.con&&conLabel(h);return l?' <span class="chip '+l[1]+'">'+esc(l[0])+"</span>":"";}
function conHist(h){if(!(h.con||[]).length)return "";const K={cz:"Census",cv:"First home visit",stop:"Visits stopped",res:"Visits resumed",msg:"Messages"};
  return '<div class="card"><h3>Consent record</h3><div class="tblwrap"><table><tr><th>Date</th><th>Step</th><th>Answer</th><th>Reasons</th><th>By</th></tr>'+h.con.map(e=>"<tr><td>"+esc(e.d)+"</td><td>"+K[e.k]+"</td><td>"+esc(e.k==="cz"?CONCZ[CONCZK.indexOf(e.a)]:e.k==="cv"?CONCV[e.a]:e.k==="stop"?(e.grp?"Home visits and group sessions":"Home visits only"):e.k==="msg"?(e.a==="y"?"Agreed"+(e.hl==="g"?", general wording only":", may mention the pregnancy or the child's health"):"Declined"):CONRES[e.how]||"")+"</td><td>"+esc(conWhyTxt(e))+"</td><td>"+esc((by("staff",e.by)||{}).name||"")+"</td></tr>").join("")+"</table></div></div>";}
/* the line of buttons and the status on a person's page, for those who still see the record */
function conBar(h){if(!h)return "";const v=conVis(h);return (conChip(h)?"<p>"+conChip(h)+"</p>":"")+(conMay()?'<div class="row"><button data-con="'+(v?"stop":"res")+'" data-hh="'+h.id+'">'+(v?"Stop visits":"Resume visits")+"</button></div>":"");}
/* what a volunteer or a CHW sees for a household that declined or stopped: the name, the place and the consent record */
function conPage(h){const re=conReask(h),open=grp("r","hhId",h.id).filter(r=>r.st==="open");
  return '<button class="link" data-go="reg">← '+esc(t("Register"))+'</button><div class="card"><h1>'+esc(h.head)+'</h1><p class="muted">'+esc(h.village||"")+"</p><p>"+conChip(h)+"</p>"+
    "<p>The records of this household are not shown, because the family has asked not to be visited. Do not visit, weigh or measure. A danger sign is still acted on: if the family asks for help, help at once.</p>"+
    (re?'<div class="note">'+esc(re)+" You may ask once whether the family would now like visits.</div>":'<p class="small muted">Do not ask again for 12 months, unless the family asks or a referral brings them back.</p>')+
    (open.length?'<div class="note bad">An open referral is on record ('+esc(open.map(r=>r.reason).join("; "))+"). Follow it up from the Referrals tab.</div>":"")+
    (conMay()?'<div class="row"><button class="pri" data-con="res" data-hh="'+h.id+'">Resume visits</button></div>':"")+"</div>"+conHist(h);}
const conWhyBtns=(arr)=>'<div class="seg multi">'+Object.keys(CONWHY).map(k=>'<button data-conw="'+k+'" class="'+(arr.includes(k)?"on":"")+'">'+esc(CONWHY[k])+"</button>").join("")+"</div>";
/* the question at the first home visit */
function conVisitCard(){const F=UI.f,p=subj(F.kind,F.id),a=F.cva,vol=S.sess.role==="chv";F.cvwhy=F.cvwhy||[];
  return '<button class="link" data-go="reg">← '+esc(t("Register"))+'</button><div class="card"><h1>'+nameOf(F.kind,p)+"</h1><h3>Before the first visit: ask permission</h3>"+
    '<div class="say">I am a '+(vol?"Care Group Volunteer":"Community Health Worker")+" working with a community health project. I would like to visit you at home from time to time during your pregnancy and until your child is two years old, to talk about your health and your child's, and to invite you to a group session each month. It is free. What you tell me is kept private: only the health team sees it. You may say no, and you may stop at any time. Would you like this?</div>"+
    '<div class="q'+(F.cvtried&&!a?" miss":"")+'"><label class="t">The answer of the mother or caregiver</label><p class="small muted">Record the answer she gives. Do not press for a yes.</p><div class="seg">'+Object.entries(CONCV).map(o=>'<button data-conv="'+o[0]+'" class="'+(a===o[0]?"on":"")+'">'+esc(o[1])+"</button>").join("")+"</div></div>"+
    (a==="g"||a==="n"?'<div class="q"><label class="t">Reasons, if she gives any</label>'+conWhyBtns(F.cvwhy)+'</div><div class="q"><label class="t">Other reason, in her words</label><input id="con_txt" value="'+esc(F.cvtxt||"")+'" placeholder="Optional"></div><div class="do">Thank her. Say that she may change her mind at any time by telling you or the health facility. Do not ask again for 12 months unless she asks.</div>':"")+
    (a==="l"?'<div class="do">Thank her. You will be reminded to ask again at the next visit that falls due.</div>':"")+
    phVisit(F,by("hh",p.hhId))+(F.cvtried&&a&&phVisitNeed(F,by("hh",p.hhId))&&phMiss(Object.assign({},F,{phn:((F.keep||{}).f_phn??F.phn)}))?'<div class="note bad">Please complete the phone and message items marked.</div>':"")+
    '<div class="row"><button class="pri" data-con="cvsave">'+(a==="y"?"Continue to the visit":"Save")+"</button></div>"+
    '<p class="small muted">If the mother or the child has a danger sign now, do not wait for this question.</p><div class="row"><button data-con="cvskip">A danger sign needs attention now: go to the visit</button></div></div>';}
/* stop visits, and resume visits */
function vCon(){const F=UI.f,h=by("hh",F.hh),stop=F.kind==="stop";F.why=F.why||[];
  let o='<button class="link" data-go="reg">← '+esc(t("Register"))+'</button><div class="card"><h1>'+(stop?"Stop visits: ":"Resume visits: ")+esc(h.head)+"</h1>";
  if(stop)o+='<div class="do">Use this when the mother or caregiver tells you that the family no longer wants home visits. Thank her, and say that she may change her mind at any time.</div>'+
    '<div class="q"><label class="t">Date she asked</label><input type="date" id="con_d" value="'+(F.d||TODAY)+'" max="'+TODAY+'"></div>'+
    '<div class="q'+(F.tried&&!F.scope?" miss":"")+'"><label class="t">What does she want to stop?</label><div class="seg"><button data-cons="v" class="'+(F.scope==="v"?"on":"")+'">Home visits only (still invited to group sessions)</button><button data-cons="a" class="'+(F.scope==="a"?"on":"")+'">Home visits and group sessions</button></div></div>'+
    '<div class="q"><label class="t">Reasons, if she gives any</label>'+conWhyBtns(F.why)+'</div><div class="q"><label class="t">Other reason, in her words</label><input id="con_txt" value="'+esc(F.txt||"")+'" placeholder="Optional"></div>'+
    '<p class="small muted">After you save, this household leaves the list of visits. The volunteer and the CHW then see its name, place and this record only. An open referral is still followed up.</p>';
  else o+='<div class="do">Use this when the family asks to be visited again, or agrees after a referral or after 12 months.</div><div class="q"><label class="t">Date</label><input type="date" id="con_d" value="'+(F.d||TODAY)+'" max="'+TODAY+'"></div>'+
    '<div class="q'+(F.tried&&!F.how?" miss":"")+'"><label class="t">How did this come about?</label><div class="seg">'+Object.entries(CONRES).map(o2=>'<button data-conh="'+o2[0]+'" class="'+(F.how===o2[0]?"on":"")+'">'+esc(o2[1])+"</button>").join("")+'</div></div><div class="q"><label class="t">Note</label><input id="con_txt" value="'+esc(F.txt||"")+'" placeholder="Optional"></div>';
  return o+(F.tried?'<div class="note bad">Please complete the items marked.</div>':"")+'<div class="row"><button class="pri" data-con="save">Save</button></div></div>';}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,F=UI.f||{},gv=id=>{const el=document.getElementById(id);return el?el.value.trim():"";},hold=()=>{if(document.getElementById("con_txt")){F.txt=F.cvtxt=gv("con_txt");}if(document.getElementById("con_d"))F.d=gv("con_d");const y=window.scrollY;render();window.scrollTo(0,y);};
  if(d.conv){F.cva=F.cva===d.conv?null:d.conv;return hold();}
  if(d.cons){F.scope=d.cons;return hold();}
  if(d.conh){F.how=d.conh;return hold();}
  if(d.conw){const arr=UI.view==="visit"?(F.cvwhy=F.cvwhy||[]):(F.why=F.why||[]),i=arr.indexOf(d.conw);i<0?arr.push(d.conw):arr.splice(i,1);return hold();}
  const A=d.con;if(!A)return;
  if(A==="page")return go("conp",{hh:d.hh});
  if(A==="stop"||A==="res")return go("con",{hh:d.hh,kind:A,d:TODAY,scope:null,how:null,why:[],txt:""});
  if(A==="cvskip"){F.cvAsk=false;return render();}
  if(A==="cvsave"){if(document.getElementById("f_phn")){stash();F.phn=gv("f_phn");}if(!F.cva||(phVisitNeed(F,by("hh",subj(F.kind,F.id).hhId))&&phMiss(F))){F.cvtried=1;return hold();}const p=subj(F.kind,F.id),h=by("hh",p.hhId),txt=gv("con_txt");if(phVisitNeed(F,h))phSave(h,F);
    conSet(h,Object.assign({k:"cv",a:F.cva},F.cva==="g"||F.cva==="n"?{why:(F.cvwhy||[]).slice(),txt}:{}));
    if(F.cva==="y"){F.cvAsk=false;return render();}return go("reg");}
  if(A==="save"){const h=by("hh",F.hh),dt=gv("con_d")||TODAY,txt=gv("con_txt");F.d=dt;F.txt=txt;
    if(dt>TODAY||(F.kind==="stop"?!F.scope:!F.how)){F.tried=1;return hold();}
    if(F.kind==="stop")conSet(h,{k:"stop",d:dt,grp:F.scope==="a",why:F.why.slice(),txt});else{conSet(h,{k:"res",d:dt,how:F.how,txt});if(h.wh&&S.mode!=="live")delete h.wh;}
    return go("reg");}});
/* census: the household's answer becomes its first consent line */
function conCensus(hh,a){if(a.agree===undefined||(hh.con||[]).some(e=>e.k==="cz"))return;const k=a.agree===1?"y":a.agree===2?"c":"n";hh.con=[Object.assign({k:"cz",a:k,d:TODAY,t:Date.now(),by:S.sess.id})];const s=conState(hh);hh.cs={w:!s.vis,g:s.grp,m:true};}
/* after a sync: this tablet drops what it held about a household that the server now sends in reduced form (wh), except an open referral */
function conPurge(){const H=new Set(S.hh.filter(h=>h.wh).map(h=>h.id));if(!H.size)return;let n=0;
  for(const ty of ["w","c","v","r","d","cen"]){const a=S[ty].filter(r=>r.dirty||!H.has(r.hhId)||(ty==="r"&&r.st==="open"));n+=S[ty].length-a.length;S[ty]=a;}if(n)VIX=null;}
/* reports: the latest answer of each household, and the reasons given */
function conRep(chws){const ok=new Set(),ids=new Set((chws||[]).map(c=>c.id));for(const s of S.staff)if(ids.has(s.id)||ids.has(s.chwId))ok.add(s.id);
  const H=S.hh.filter(h=>(h.con||[]).some(e=>e.k!=="msg")&&(!ids.size||ok.has(h.chvId)));if(!H.length)return "";
  const c={},why={},add=(k,e)=>{c[k]=(c[k]||0)+1;for(const w of (e&&e.why)||[])why[w]=(why[w]||0)+1;if(e&&e.txt)why.other=(why.other||0)+1;};
  for(const h of H){const s=conState(h);if(s.stop)add(s.stop.grp?"Visits and group sessions stopped":"Home visits stopped, group sessions kept",s.stop);else if(s.cz==="n")add("Declined at the census",s.last);else if(s.cz==="c")add("Census only, no later contact",s.last);
    else if(s.cv==="n")add("Declined visits and group sessions at the first visit",s.last);else if(s.cv==="g")add("Group sessions only, no home visits",s.last);else if(s.cv==="l")add("Not now: to be asked again");else if(s.cv==="y")add("Agreed to visits and group sessions");else add("Agreed at the census, first visit not yet made");}
  const res=H.filter(h=>h.con.some(e=>e.k==="res")).length,rows=Object.entries(c).sort((x,y)=>y[1]-x[1]),W=Object.entries(why).sort((x,y)=>y[1]-x[1]);
  return '<h2>Consent, and visits stopped</h2><div class="card"><p class="small muted">Each household is counted once, by its latest answer.'+(res?" "+res+" resumed visits after stopping or declining.":"")+'</p><div class="tblwrap"><table><tr><th>Latest answer</th><th>Households</th></tr>'+rows.map(r=>"<tr><td>"+esc(r[0])+'</td><td class="n">'+r[1]+"</td></tr>").join("")+"</table></div>"+
    (W.length?'<h3>Reasons given by those who declined or stopped</h3><div class="tblwrap"><table><tr><th>Reason</th><th>Times given</th></tr>'+W.map(r=>"<tr><td>"+esc(r[0]==="other"?"Another reason, written in":CONWHY[r[0]]||r[0])+'</td><td class="n">'+r[1]+"</td></tr>").join("")+"</table></div>":"")+"</div>";}
/* example data: a few households that declined, stopped or resumed */
function conExample(){const W=Object.keys(CONWHY),H=S.hh.filter(h=>hhElig(h)),ln=h=>h.chvId,set=(h,con)=>{h.con=con.map((e,i)=>Object.assign({t:i+1},e));const s=conState(h);h.cs={w:!s.vis,g:s.grp,m:true};};
  H.forEach((h,i)=>{const d0=(h.cen&&h.cen.d)||addD(TODAY,-300);
    if(i%89===17)set(h,[{k:"cz",a:"y",d:d0,by:ln(h)},{k:"stop",d:addD(TODAY,-30-(i%7)*11),by:ln(h),grp:i%2===0,why:[W[i%W.length]],txt:""}]);
    else if(i%113===31)set(h,[{k:"cz",a:"y",d:d0,by:ln(h)},{k:"cv",a:i%2?"g":"n",d:addD(TODAY,-60-(i%5)*9),by:ln(h),why:[W[(i+3)%W.length]],txt:""}]);
    else if(i%151===43)set(h,[{k:"cz",a:"c",d:d0,by:ln(h)}]);
    else if(i%197===59)set(h,[{k:"cz",a:"y",d:d0,by:ln(h)},{k:"stop",d:addD(TODAY,-180),by:ln(h),grp:false,why:["time"],txt:""},{k:"res",d:addD(TODAY,-25),by:ln(h),how:"ask",txt:""}]);});}
/* Other languages: the consent screens are written in English above and put through the word list here, phrase by phrase, longest first,
   so that the built-in Kiswahili and a Translator's corrections apply to them as to every other screen. */
const CONTR=[" working with a community health project. I would like to visit you at home from time to time during your pregnancy and until your child is two years old, to talk about your health and your child's, and to invite you to a group session each month. It is free. What you tell me is kept private: only the health team sees it. You may say no, and you may stop at any time. Would you like this?", "The records of this household are not shown, because the family has asked not to be visited. Do not visit, weigh or measure. A danger sign is still acted on: if the family asks for help, help at once.", "After you save, this household leaves the list of visits. The volunteer and the CHW then see its name, place and this record only. An open referral is still followed up.", "Use this when the mother or caregiver tells you that the family no longer wants home visits. Thank her, and say that she may change her mind at any time.", "Thank her. Say that she may change her mind at any time by telling you or the health facility. Do not ask again for 12 months unless she asks.", "Use this when the family asks to be visited again, or agrees after a referral or after 12 months.", "Do not ask again for 12 months, unless the family asks or a referral brings them back.", "If the mother or the child has a danger sign now, do not wait for this question.", "Thank her. You will be reminded to ask again at the next visit that falls due.", " You may ask once whether the family would now like visits.", "Each household is counted once, by its latest answer.", "Record the answer she gives. Do not press for a yes.", "Twelve months have passed since the family's answer.", "A danger sign needs attention now: go to the visit", "Home visits only (still invited to group sessions)", "Not now (ask again at the next scheduled contact)", "Mother and child are well, and she sees no need", "Twelve months have passed and the family agreed", "A referral was made after the family's answer.", "Reasons given by those who declined or stopped", "The husband or a family member does not agree", "A referral or the facility brought them back", "Worried about who will see the information", "No time, or not at home at visiting hours", "). Follow it up from the Referrals tab.", "Before the first visit: ask permission", "Declined visits and group sessions on ", "Not now: ask again at the next contact", "The answer of the mother or caregiver", "Group sessions only, no home visits (", "Group meetings only, no home visits", "Please complete the items marked.", ", still invited to group sessions", "Would prefer a different visitor", "Already receives care elsewhere", "Census only, no later contact (", "An open referral is on record (", "Yes, visits and group meetings", "Home visits and group sessions", "Census only (no later contact)", "Religious or personal beliefs", "What does she want to stop?", "Consent, and visits stopped", "Other reason, in her words", "Declined at the census on ", "Reasons, if she gives any", "How did this come about?", "Community Health Worker", "Continue to the visit", "Care Group Volunteer", ", group sessions too", "Visits stopped on ", "Home visits only", "The family asked", "Agreed to visits", "First home visit", "Consent record", "Gave no reason", "Date she asked", "Visits stopped", "Visits resumed", "Resume visits", "Latest answer", "Stop visits", "Optional", "I am a "];
function conTr(html){if(typeof lang==="undefined"||lang==="en"||!html)return html;for(const e of CONTR){const w=t(e);if(w===e)continue;html=html.split(esc(e)).join(esc(w));if(esc(e)!==e)html=html.split(e).join(esc(w));}return html;}
for(const fn of ["conChip","conHist","conBar","conPage","conVisitCard","vCon","conRep"]){const f=window[fn];if(typeof f==="function")window[fn]=function(){return conTr(f.apply(this,arguments));};}
