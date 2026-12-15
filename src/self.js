/* ---------- build 0.56: a volunteer's own check ----------
   A Care Group Volunteer is one of the women of her Neighbor Group, and her own household is one of those she visits.
   The Register already knows which woman she is: PLAN.g[].pid, set when the volunteer is recorded (ngSetCgv).
   For her own record while she is pregnant, and for her own children under 24 months (c.mId), the monthly home visit
   becomes "My own check": the same questions, worded in the first person, saved as an ordinary visit marked self:1.
   Left out of an own check: the consent card, the messages question, the location question and stamp, the project
   survey question and the counselling pages. One optional line ("One thing I will do this month") is kept as v.commit
   and shown back at her next check. A danger sign makes a referral and asks for the CHW, as at any visit.
   The CHW is the second pair of eyes: her ten scheduled visits go on as before, and a card lists her volunteers' own checks.
   Nothing changes on the server: an own check is a visit record in a household the volunteer already owns. */
const selfGroup=id=>PLAN.g.find(g=>g.ln===id&&g.pid)||null;
/* the volunteer whose own record this is (herself, or a child of hers), when the household is still one she visits */
function selfOwner(kind,p){if(!p)return null;const wid=kind==="w"?p.id:p.mId;if(!wid)return null;const g=PLAN.g.find(g=>g.ln&&g.pid&&sameW(g.pid,wid));if(!g)return null;   /* build 0.57: sameW() follows a later pregnancy record back to her first one */const h=by("hh",p.hhId);return h&&h.chvId===g.ln?g.ln:null;}
const selfMine=(kind,p)=>!!S.sess&&S.sess.role==="chv"&&selfOwner(kind,p)===S.sess.id;
const selfSubj=p=>!!p&&selfMine(p.dob?"c":"w",p);
/* the questions of the visit form, in the first person; the answers are stored under the same question as at any visit */
const SELFQ={"Danger signs in pregnancy (tick any present)":"My danger signs in pregnancy (tick any present)",
 "Her husband or partner went with her to at least one antenatal contact in this pregnancy":"My husband or partner went with me to at least one antenatal contact in this pregnancy",
 "She has no partner":"I have no partner","Took iron-folic acid yesterday":"I took iron-folic acid yesterday","Slept under a treated net last night":"I slept under a treated net last night",
 "Ate an extra meal or snack yesterday":"I ate an extra meal or snack yesterday","Food groups she ate yesterday (0-10)":"Food groups I ate yesterday (0-10)","Birth plan (tick what is ready)":"My birth plan (tick what is ready)",
 "Woman can name 3 danger signs":"I can name 3 danger signs","Woman's MUAC (cm)":"My MUAC (cm)","Mother danger signs (tick any present)":"My own danger signs after the birth (tick any present)",
 "Mother and baby checked by a health worker within 48 hours of birth":"My baby and I were checked by a health worker within 48 hours of birth",
 "The child's father or the mother's partner went with them to at least one vaccination visit":"The child's father or my partner went with us to at least one vaccination visit",
 "Mother uses a modern family planning method":"I use a modern family planning method","Is the mother pregnant again?":"Am I pregnant again?","Not sure":"I am not sure","Is any other child under five in this household ill today?":"Is any other child under five in my household ill today?",
 "For the diarrhoea: a CHW or volunteer counselled the family on ORS and zinc during the illness":"For the diarrhoea: the CHW or another volunteer counselled me on ORS and zinc during the illness"};
const selfLab=(F,s)=>F&&F.self&&SELFQ[s]||s;
const selfChip=(kind,p)=>selfMine(kind,p)?' <span class="chip info">'+esc(t(kind==="w"?"My own record":"My own child"))+"</span>":"";
/* on the record itself: her own label for the volunteer, and for anyone else a note that this is a volunteer's own record */
const selfTag=(kind,p)=>selfMine(kind,p)?selfChip(kind,p):selfOwner(kind,p)&&S.sess&&S.sess.role!=="chv"?' <span class="chip info">'+esc(t("A volunteer's own record"))+"</span>":"";
const selfHh=id=>{const g=selfGroup(id),m=g&&by("w",g.pid);return m?m.hhId:null;};
/* what she wrote at her last own check */
function selfLast(p){const v=visitsOf(p.id).filter(v=>v.self&&v.commit).slice(-1)[0];return v?{d:v.date,txt:v.commit}:null;}
function selfIntro(F,p){const l=selfLast(p);
  return '<div class="note">'+esc(t(F.kind==="w"?"Answer for yourself. This check takes the place of a home visit. Your CHW sees what you record.":"Answer for your own child. This check takes the place of a home visit. Your CHW sees what you record."))+"</div>"+
    (l?'<div class="note good">'+esc(t("At my last own check I wrote"))+" ("+l.d+"): <b>"+esc(l.txt)+"</b></div>":"");}
const selfActQ=F=>'<div class="q"><label class="t" for="f_selfact">'+esc(t("One thing I will do this month (optional)"))+'</label><input id="f_selfact" type="text" maxlength="120" value="'+esc((F.keep||{}).f_selfact||"")+'"></div>';
const selfActVal=()=>{const e=document.getElementById("f_selfact");return String((e&&e.value)||((UI.f&&UI.f.keep)||{}).f_selfact||"").trim().slice(0,120);};
/* ----- the CHW's view: one row for each of her volunteers ----- */
function selfRows(chwId){return S.staff.filter(w=>w.role==="chv"&&w.chwId===chwId).map(w=>{const g=selfGroup(w.id),m=g&&by("w",g.pid);if(!m)return {w,none:1};
    const h=by("hh",m.hhId);if(!h||h.chvId!==w.id||!conVis(h.id))return {w,recs:[]};
    const L=[];grp("w","hhId",m.hhId).filter(x=>x.preg&&active(x)&&sameW(x.id,m.id)).forEach(x=>L.push(["w",x]));S.c.filter(c=>c.hhId===m.hhId&&sameW(c.mId,m.id)&&active(c)&&ageD(c)<730).forEach(c=>L.push(["c",c]));   /* build 0.57: also a pregnancy registered as a later record of hers */
    const recs=L.map(([k,p])=>{const vs=visitsOf(p.id).filter(v=>v.role==="chv"&&v.slot!=="SK"),lv=vs[vs.length-1],own=vs.filter(v=>v.self),lo=own[own.length-1],ns=nextSlot(k,p,"fort"),late=ns?diff(TODAY,ns.due):0,fl=[];
      if(late>SELFLATE)fl.push(["bad","Own check late"]);
      if(lo&&lo===lv){if(danger({a:lo.a||{}},p).length)fl.push(["bad","Danger sign at her own check"]);if(lo.support&&!lo.supportDone)fl.push(["warn","She asked for a visit"]);
        if(k==="c"&&lo.a&&lo.a.c_muac&&lo.a.c_muac<12.5&&!visitsOf(p.id).some(v=>v.role==="chw"&&v.date>=lo.date&&v.a&&v.a.c_muac))fl.push(["warn","Low MUAC, measured by herself: measure again"]);}
      if(S.r.some(r=>r.subj===p.id&&r.st==="open"))fl.push(["bad","Referral not yet completed"]);
      return {k,p,last:lv&&lv.date,own:!!(lo&&lo===lv),fl};});
    return {w,m,recs};});}
const SELFLATE=14;   // days past the due date before an own check is flagged to the CHW
function selfChwCard(chwId,flagged){const R=selfRows(chwId),none=R.filter(r=>r.none).length,has=R.filter(r=>r.recs&&r.recs.length),show=flagged?has.filter(r=>r.recs.some(x=>x.fl.length)):has;
  if(flagged&&!show.length)return "";
  const row=r=>'<div style="border-top:1px solid var(--line);padding:10px 0"><b>'+esc(r.w.name)+"</b>"+r.recs.filter(x=>!flagged||x.fl.length).map(x=>'<div class="row" style="margin-top:6px"><div class="grow"><span class="small">'+nameOf(x.k,x.p)+'</span><div class="small muted">'+esc(x.last?t(x.own?"Last own check":"Last home visit")+": "+x.last:t("No own check yet"))+"</div></div>"+
      '<button data-act="person" data-kind="'+x.k+'" data-id="'+x.p.id+'">'+esc(t("See record"))+"</button></div>"+(x.fl.length?'<div class="row">'+x.fl.map(f=>'<span class="chip '+f[0]+'">'+esc(t(f[1]))+"</span>").join("")+"</div>":"")).join("")+"</div>";
  return '<div class="card" id="selfcard"><h2>'+esc(t("Volunteers' own checks"))+" "+inf(t("Volunteers' own checks"),esc(t("A volunteer is one of the women of her group. For her own pregnancy and her own children under two she does an own check each month in place of a home visit: the same questions, answered for herself.")),esc(t("You are the second pair of eyes. Your scheduled visits to her go on as before. At them, look at what she recorded, and measure her child's arm yourself when her own reading was low.")),esc(tf("An own check is marked late when it is more than {0} days past its date.",SELFLATE)))+"</h2>"+
    (flagged?'<p class="small muted">'+esc(t("Own checks that are late, or that raised something to follow up."))+"</p>":"")+
    (show.length?show.map(row).join(""):'<p class="muted">'+esc(t("No volunteer has a pregnancy or a child under two of her own on record."))+"</p>")+
    (!flagged&&none?'<p class="small muted" style="margin-top:10px">'+esc(tf("Volunteers with no own record chosen: {0}. The Administrator chooses it when recording the volunteer on the map of Neighbor Groups.",none))+"</p>":"")+"</div>";}
/* ----- Reports: one small card ----- */
function selfRep(V,chws){const ids=new Set((chws||[]).map(c=>c.id)),vols=S.staff.filter(w=>w.role==="chv"&&ids.has(w.chwId)),own=V.filter(v=>v.self&&v.slot!=="SK");let has=0,late=0,linked=0;
  for(const c of chws||[])for(const r of selfRows(c.id)){if(!r.none)linked++;if(r.recs&&r.recs.length){has++;if(r.recs.some(x=>x.fl.some(f=>f[1]==="Own check late")))late++;}}
  return '<div class="card"><h3>Volunteers\' own checks</h3>'+tbl("selfchk","Volunteers' own checks",["Measure","Number"],[["Volunteers",vols.length],["Volunteers whose own record is chosen",linked],["of these, with a pregnancy or a child under two of their own today",has],["Own checks saved in the period",own.length],["Arm measurements (MUAC) in own checks, measured by the mother herself",own.filter(v=>v.a&&v.a.c_muac).length],["Volunteers with an own check more than "+SELFLATE+" days late today",late]],{num:[1]})+
    '<p class="small muted">A volunteer is one of the women of her group. For her own pregnancy and her own children under two she answers the questions of the monthly visit for herself. An own check counts as a volunteer home visit, and its answers are counted in the practices above. It carries no location record, so it is left out of "Where visits were recorded".</p></div>';}
/* example data: each example volunteer is one of the women of her own households. The woman takes the volunteer's name, so that the example workers keep theirs. */
function exSelf(){for(const g of PLAN.g){if(!g.ln)continue;const hs=new Set(S.hh.filter(h=>h.chvId===g.ln&&!exDemo(h)).map(h=>h.id)),W=S.w.filter(w=>hs.has(w.hhId)&&active(w)).sort((a,b)=>a.id<b.id?-1:1);if(!W.length)continue;
    const w=W[W.length-1],s=by("staff",g.ln);g.pid=w.id;if(s){w.name=s.name;}}
  const own=new Map();for(const g of PLAN.g)if(g.pid){own.set(g.pid,g.ln);for(const c of S.c)if(c.mId===g.pid)own.set(c.id,g.ln);}
  for(const v of S.v)if(v.role==="chv"&&own.get(v.subj)===v.by)v.self=1;}   // her past monthly visits to herself and her own children are own checks
/* an own check carries no location record: called after the example location records are made, so that their random sequence is unchanged */
function exSelfLoc(){for(const v of S.v)if(v.self){delete v.gl;delete v.gps;}}
Object.assign(SW,{"My own check":"Ukaguzi wangu mwenyewe","A volunteer's own record":"Rekodi ya mjitolea mwenyewe","My next own check":"Ukaguzi wangu ujao","My own record":"Rekodi yangu mwenyewe","My own child":"Mtoto wangu mwenyewe",
 "Answer for yourself. This check takes the place of a home visit. Your CHW sees what you record.":"Jijibu mwenyewe. Ukaguzi huu unachukua nafasi ya ziara ya nyumbani. CHW wako ataona unachorekodi.",
 "Answer for your own child. This check takes the place of a home visit. Your CHW sees what you record.":"Jibu kuhusu mtoto wako mwenyewe. Ukaguzi huu unachukua nafasi ya ziara ya nyumbani. CHW wako ataona unachorekodi.",
 "At my last own check I wrote":"Katika ukaguzi wangu uliopita niliandika","One thing I will do this month (optional)":"Jambo moja nitakalofanya mwezi huu (si lazima)",
 "Danger signs. Go to the health facility now.":"Dalili za hatari. Nenda kituo cha afya sasa.","Touch Save now. Tell your CHW by phone if you can. The other questions are not needed today.":"Gusa Hifadhi sasa. Mwambie CHW wako kwa simu ukiweza. Maswali mengine hayahitajiki leo.",
 "Ask my CHW to visit me":"Mwombe CHW wangu anitembelee","Save my check":"Hifadhi ukaguzi wangu","My own check is saved.":"Ukaguzi wangu umehifadhiwa.",
 "My own check is saved. Danger sign: go to the health facility now.":"Ukaguzi wangu umehifadhiwa. Dalili ya hatari: nenda kituo cha afya sasa.",
 "A referral is on record, and your CHW is asked to visit. Do not wait for her: go now, and tell her by phone if you can.":"Rufaa imerekodiwa, na CHW wako ameombwa akutembelee. Usimsubiri: nenda sasa, na umwambie kwa simu ukiweza.",
 "own check":"ukaguzi wa mwenyewe","(my own household)":"(kaya yangu mwenyewe)","Your own checks are counted here too: {0} so far.":"Ukaguzi wako mwenyewe umehesabiwa hapa pia: {0} hadi sasa.",
 "My danger signs in pregnancy (tick any present)":"Dalili zangu za hatari wakati wa ujauzito (chagua zilizopo)",
 "My husband or partner went with me to at least one antenatal contact in this pregnancy":"Mume au mwenzi wangu aliandamana nami kliniki ya wajawazito angalau mara moja katika ujauzito huu",
 "I have no partner":"Sina mwenzi","I took iron-folic acid yesterday":"Nilimeza madini ya chuma na foliki jana","I slept under a treated net last night":"Nililala ndani ya chandarua chenye dawa jana usiku",
 "I ate an extra meal or snack yesterday":"Nilikula mlo wa ziada au kitafunwa jana","Food groups I ate yesterday (0-10)":"Makundi ya vyakula niliyokula jana (0-10)","My birth plan (tick what is ready)":"Mpango wangu wa kujifungua (chagua vilivyo tayari)",
 "I can name 3 danger signs":"Ninaweza kutaja dalili 3 za hatari","My MUAC (cm)":"MUAC yangu (sm)","My own danger signs after the birth (tick any present)":"Dalili zangu za hatari baada ya kujifungua (chagua zilizopo)",
 "My baby and I were checked by a health worker within 48 hours of birth":"Mimi na mtoto wangu tulikaguliwa na mhudumu wa afya ndani ya saa 48 baada ya kuzaliwa",
 "The child's father or my partner went with us to at least one vaccination visit":"Baba wa mtoto au mwenzi wangu aliandamana nasi kwenda kupata chanjo angalau mara moja",
 "I use a modern family planning method":"Ninatumia njia ya kisasa ya uzazi wa mpango","Is any other child under five in my household ill today?":"Je, kuna mtoto mwingine chini ya miaka mitano katika kaya yangu aliye mgonjwa leo?",
 "For the diarrhoea: the CHW or another volunteer counselled me on ORS and zinc during the illness":"Kwa kuharisha: CHW au mjitolea mwingine alinishauri kuhusu ORS na zinki wakati wa ugonjwa",
 "Volunteers' own checks":"Ukaguzi wa wajitolea wenyewe","Last own check":"Ukaguzi wake wa mwisho","Last home visit":"Ziara ya nyumbani ya mwisho","No own check yet":"Bado hakuna ukaguzi wake",
 "Own check late":"Ukaguzi wake umechelewa","Danger sign at her own check":"Dalili ya hatari katika ukaguzi wake mwenyewe","She asked for a visit":"Ameomba kutembelewa","Low MUAC, measured by herself: measure again":"MUAC ya chini, amepima mwenyewe: pima tena",
 "A volunteer is one of the women of her group. For her own pregnancy and her own children under two she does an own check each month in place of a home visit: the same questions, answered for herself.":"Mjitolea ni mmoja wa wanawake wa kikundi chake. Kwa ujauzito wake mwenyewe na watoto wake walio chini ya miaka miwili, hufanya ukaguzi wake mwenyewe kila mwezi badala ya ziara ya nyumbani: maswali yaleyale, akijijibu mwenyewe.",
 "You are the second pair of eyes. Your scheduled visits to her go on as before. At them, look at what she recorded, and measure her child's arm yourself when her own reading was low.":"Wewe ni jicho la pili. Ziara zako zilizopangwa kwake zinaendelea kama kawaida. Katika ziara hizo, angalia alichorekodi, na upime mkono wa mtoto wake wewe mwenyewe pale kipimo chake kilipokuwa cha chini.",
 "An own check is marked late when it is more than {0} days past its date.":"Ukaguzi wa mwenyewe huwekwa alama ya kuchelewa unapopita tarehe yake kwa zaidi ya siku {0}.",
 "Own checks that are late, or that raised something to follow up.":"Ukaguzi uliochelewa, au ulioibua jambo la kufuatilia.","No volunteer has a pregnancy or a child under two of her own on record.":"Hakuna mjitolea mwenye ujauzito au mtoto wake chini ya miaka miwili aliyerekodiwa.",
 "Volunteers with no own record chosen: {0}. The Administrator chooses it when recording the volunteer on the map of Neighbor Groups.":"Wajitolea ambao rekodi yao wenyewe haijachaguliwa: {0}. Msimamizi huichagua anapomrekodi mjitolea kwenye ramani ya Vikundi vya Majirani."});
