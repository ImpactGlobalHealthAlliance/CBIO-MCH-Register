/* ---------- Meetings (build 0.35) ----------
   Two kinds of record, both of type "gm":
   kind "cg": a Care Group meeting, recorded by the CHW, with the volunteers who were present;
   kind "ng": a volunteer's monthly group session with the women of her households, with the households that came.
   Each record: {id, kind, by, date, att:[ids], n (how many could have come), topic, cp}.
   Build 0.46: the lesson is chosen from a list of the counselling pages (cp = the page's id, topic = its English title),
   or "Another topic", typed (cp = "other"). Records made before this build have a typed topic only. */
const GMEXP=2;   // Care Group meetings expected of a CHW each month (as in the CMD Register)
const GM=()=>S.gm||(S.gm=[]);
const gmMonth=d=>String(d).slice(0,7);
const GMOTHER="other";
/* the lesson list: the counselling pages, by group, in the order of the Counselling pages tab (malaria pages only where the country has malaria) */
function gmTopicQ(kind,k){const v=k.f_gmcp||"",G=["Pregnancy","Newborn","Child","Household"],miss=(UI.f.miss||[]);
  return '<div class="q'+(miss.includes("cp")?" miss":"")+'"><label class="t" for="f_gmcp">'+esc(t(kind==="cg"?"Lesson or topic covered":"Lesson or topic taught"))+'</label>'+
    '<select id="f_gmcp" data-gmcp="1"><option value="">'+esc(t("Select here"))+"</option>"+
    G.map(g=>'<optgroup label="'+esc(pT1(g))+'">'+CPAGES.filter(c=>c.grp===g&&cpMal(c.id)).map(c=>'<option value="'+c.id+'"'+(v===c.id?" selected":"")+">"+esc(pT1(c.title))+"</option>").join("")+"</optgroup>").join("")+
    '<option value="'+GMOTHER+'"'+(v===GMOTHER?" selected":"")+">"+esc(t("Another topic (type it below)"))+"</option></select>"+
    (v===GMOTHER?'<input id="f_gmtopic" type="text" maxlength="120" placeholder="'+esc(t("Type the topic"))+'" value="'+esc(k.f_gmtopic||"")+'" style="margin-top:8px"'+(miss.includes("tp")?' class="miss"':"")+">":"")+
    '<p class="small muted">'+esc(t('The lessons are the counselling pages. Choose the one you taught; "Another topic" is for anything else.'))+"</p></div>";}
/* the topic as shown in a table: the page's title in the language in use, or the typed text */
const gmTopic=g=>g.cp&&g.cp!==GMOTHER&&cpGet(g.cp)?pT1(cpGet(g.cp).title):g.topic||"";
const gmMine=(kind,by)=>GM().filter(g=>g.kind===kind&&g.by===by).sort((a,b)=>a.date<b.date?1:-1);
const gmVols=chw=>S.staff.filter(x=>x.role==="chv"&&x.chwId===chw);
const gmHH=cgv=>S.hh.filter(h=>h.chvId===cgv&&conGrp(h)&&(h.wh?!!(h.cs&&h.cs.m):hhElig(h)));   // build 0.37: a household that stopped home visits only stays on the group session list
const gmWho=h=>{const P=people([h]),n=P.W.filter(w=>w.preg&&active(w)).map(w=>w.name).concat(P.C.filter(c=>active(c)&&ageD(c)<730).map(c=>c.name+" ("+ageTxt(c)+")"));return h.head+(n.length?": "+n.join(", "):"");};
function gmNote(){const s=S.sess,m=gmMonth(TODAY);if(!s||(s.role!=="chw"&&s.role!=="chv"))return "";
  if(s.role==="chv"){if(!gmHH(s.id).length||gmMine("ng",s.id).some(g=>gmMonth(g.date)===m))return "";
    return '<div class="note warn">'+esc(t("This month's group session is not recorded yet."))+' <button class="link" data-go="meet">'+esc(t("Group session"))+"</button></div>";}
  const n=gmMine("cg",s.id).filter(g=>gmMonth(g.date)===m).length;if(!gmVols(s.id).length||n>=GMEXP||+TODAY.slice(8)<15&&n>=1)return "";
  return '<div class="note warn">'+esc(tf("Care Group meetings recorded this month: {0} of {1}",n,GMEXP))+'. <button class="link" data-go="meet">'+esc(t("Meetings"))+"</button></div>";}
function gmForm(kind){const F=UI.f,s=S.sess,own=kind==="cg"?null:selfHh(s.id),list=kind==="cg"?gmVols(s.id).map(v=>[v.id,v.name]):gmHH(s.id).map(h=>[h.id,gmWho(h)+(h.id===own?" "+t("(my own household)"):"")]),k=F.keep||{};   // build 0.56: her own household is named as such
  return '<div class="row"><button data-gm="cancel">‹ '+esc(t("Back"))+"</button></div><h1>"+esc(t(kind==="cg"?"Record a Care Group meeting":"Record a group session"))+'</h1><div class="card">'+
    '<div class="q"><label class="t" for="f_gmdate">'+esc(t("Date"))+'</label><input id="f_gmdate" type="date" max="'+TODAY+'" value="'+esc(k.f_gmdate||TODAY)+'"></div>'+
    gmTopicQ(kind,k)+
    '<div class="q"><label class="t">'+esc(t(kind==="cg"?"Which volunteers were present?":"Which households came? Touch each one."))+'</label><p class="small muted">'+esc(tf("{0} of {1} ticked",F.att.length,list.length))+'</p><div style="display:flex;flex-direction:column;gap:6px">'+
    list.map(x=>'<button data-gm="t" data-id="'+x[0]+'" class="'+(F.att.includes(x[0])?"on":"")+'" style="text-align:left">'+(F.att.includes(x[0])?"✓ ":"")+esc(x[1])+"</button>").join("")+"</div></div>"+
    (F.err?'<div class="note bad">'+esc(t(F.err))+"</div>":"")+'<div class="row"><button class="pri" data-gm="save">'+esc(t(kind==="cg"?"Save the meeting":"Save the group session"))+"</button></div></div>";}
function vMeet(){const s=S.sess,F=UI.f||{},m=gmMonth(TODAY);if(s.role!=="chw"&&s.role!=="chv")return "";
  if(F.form)return gmForm(s.role==="chw"?"cg":"ng");
  const pc=(n,d)=>d?Math.round(100*n/d)+"%":"–",from=addD(TODAY,-182);
  if(s.role==="chv"){const L=gmMine("ng",s.id),hh=gmHH(s.id),done=L.some(g=>gmMonth(g.date)===m);
    return "<h1>"+esc(t("Group session"))+"</h1><p class='muted'>"+esc(t("Each month you hold one group session with the women of your households and visit each household once at home. Record the session here, with the households that came."))+"</p>"+
      '<div class="card"><p><span class="chip '+(done?"good":"warn")+'">'+esc(t(done?"This month's session is recorded":"This month's session is not recorded yet"))+'</span></p><div class="row"><button class="pri" data-gm="new">'+esc(t("Record a group session"))+"</button></div></div>"+
      '<div class="card"><h3>'+esc(t("Sessions recorded"))+"</h3>"+(L.length?'<div class="tblwrap"><table><tr><th>'+esc(t("Date"))+"</th><th>"+esc(t("Topic"))+'</th><th class="n">'+esc(t("Households that came"))+"</th></tr>"+L.slice(0,12).map(g=>"<tr><td>"+esc(g.date)+"</td><td>"+esc(gmTopic(g))+'</td><td class="n">'+g.att.length+" of "+g.n+"</td></tr>").join("")+"</table></div>":'<p class="muted">'+esc(t("None yet."))+"</p>")+
      '<p class="small muted">'+esc(tf("Households of yours with a pregnant woman or a child under 24 months: {0}.",hh.length))+"</p></div>";}
  const V=gmVols(s.id),L=gmMine("cg",s.id),n=L.filter(g=>gmMonth(g.date)===m).length,L6=L.filter(g=>g.date>=from);
  const rows=V.map(v=>{const ss=gmMine("ng",v.id),cur=ss.find(g=>gmMonth(g.date)===m),s6=ss.filter(g=>g.date>=from),inv=L6.filter(g=>g.n&&(g.inv||[]).length?g.inv.includes(v.id):true);
    return [v.name,inv.filter(g=>g.att.includes(v.id)).length+" of "+inv.length,cur?cur.date+" ("+cur.att.length+" of "+cur.n+" "+t("households")+")":t("Not recorded"),new Set(s6.map(g=>gmMonth(g.date))).size+" of 6",s6.length?pc(s6.reduce((a,g)=>a+g.att.length,0),s6.reduce((a,g)=>a+g.n,0)):"–"];});
  return "<h1>"+esc(t("Meetings"))+"</h1><p class='muted'>"+esc(tf("Record each Care Group meeting with the volunteers who were present ({0} are expected each month). The table also shows the group session each volunteer holds every month with the women of her households.",GMEXP))+"</p>"+
    '<div class="card"><p><span class="chip '+(n>=GMEXP?"good":"warn")+'">'+esc(tf("Care Group meetings recorded this month: {0} of {1}",n,GMEXP))+'</span></p><div class="row"><button class="pri" data-gm="new">'+esc(t("Record a Care Group meeting"))+"</button></div></div>"+
    '<div class="card"><h3>'+esc(t("My volunteers"))+'</h3><div class="tblwrap"><table><tr><th>'+esc(t("Volunteer"))+'</th><th class="n">'+esc(t("Care Group meetings attended, last 6 months"))+"</th><th>"+esc(t("Group session this month"))+'</th><th class="n">'+esc(t("Months with a session, last 6"))+'</th><th class="n">'+esc(t("Households attending"))+"</th></tr>"+
      rows.map(r=>"<tr><td>"+esc(r[0])+'</td><td class="n">'+esc(r[1])+"</td><td>"+esc(r[2])+'</td><td class="n">'+esc(r[3])+'</td><td class="n">'+esc(r[4])+"</td></tr>").join("")+"</table></div></div>"+
    '<div class="card"><h3>'+esc(t("Care Group meetings recorded"))+"</h3>"+(L.length?'<div class="tblwrap"><table><tr><th>'+esc(t("Date"))+"</th><th>"+esc(t("Topic"))+'</th><th class="n">'+esc(t("Volunteers present"))+"</th></tr>"+L.slice(0,12).map(g=>"<tr><td>"+esc(g.date)+"</td><td>"+esc(gmTopic(g))+'</td><td class="n">'+g.att.length+" of "+g.n+"</td></tr>").join("")+"</table></div>":'<p class="muted">'+esc(t("None yet."))+"</p>")+"</div>";}
document.addEventListener("change",e=>{if(e.target.id==="f_gmcp"&&UI.view==="meet"&&UI.f&&UI.f.form){UI.f.miss=[];UI.f.err="";keep();}});   // shows or hides the box for another topic
document.addEventListener("click",e=>{const b=e.target.closest("[data-gm]");if(!b||!S.sess||(S.sess.role!=="chw"&&S.sess.role!=="chv")||UI.view!=="meet")return;
  const A=b.dataset.gm,F=UI.f||{},kind=S.sess.role==="chw"?"cg":"ng";
  if(A==="new")return go("meet",{form:1,att:[]});
  if(A==="cancel")return go("meet");
  if(!F.form)return;
  if(A==="t"){const i=F.att.indexOf(b.dataset.id);if(i<0)F.att.push(b.dataset.id);else F.att.splice(i,1);F.err="";return keep();}
  if(A==="save"){stash();const d=(document.getElementById("f_gmdate")||{}).value||"",cp=(document.getElementById("f_gmcp")||{}).value||"",typed=((document.getElementById("f_gmtopic")||{}).value||"").trim(),
      tp=cp===GMOTHER?typed:cp&&cpGet(cp)?cpGet(cp).title:"";
    const list=kind==="cg"?gmVols(S.sess.id).map(v=>v.id):gmHH(S.sess.id).map(h=>h.id);
    if(!d||d>TODAY){F.err="Enter the date of the meeting. It cannot be after today.";return keep();}
    if(!cp||(cp===GMOTHER&&!typed)){F.miss=[cp?"tp":"cp"];F.err=cp?"Type the topic.":"Choose the lesson or topic from the list.";return keep();}
    F.miss=[];
    if(!F.att.length){F.err=kind==="cg"?"Touch each volunteer who was present.":"Touch each household that came.";return keep();}
    put("gm",{id:uid("gm"),kind,by:S.sess.id,date:d,att:F.att.filter(x=>list.includes(x)),n:list.length,topic:tp,cp});return go("meet");}
});
/* example data: the month's lesson, taking the pages in turn (so a Care Group meeting and the volunteers' sessions of the same month share a lesson) */
function gmExLesson(dt){const P=CPAGES.filter(c=>cpMal(c.id)),m=+dt.slice(0,4)*12+ +dt.slice(5,7);return P[m%P.length];}
/* Reports: meetings held and attendance, for the period and the area chosen */
function gmRep(R,chws,IG){const months=Math.max(1,Math.round((diff(R.b,R.a)+1)/30.4)),pc=(n,d)=>d?Math.round(100*n/d)+"%":"–",inP=g=>g.date>=R.a&&g.date<=R.b;
  const row=c=>{const V=gmVols(c.id),ids=new Set(V.map(v=>v.id)),cg=GM().filter(g=>g.kind==="cg"&&g.by===c.id&&inP(g)),ng=GM().filter(g=>g.kind==="ng"&&ids.has(g.by)&&inP(g));
    return {c,cg:cg.length,cgE:GMEXP*months,a:[cg.reduce((a,g)=>a+g.att.length,0),cg.reduce((a,g)=>a+g.n,0)],ng:new Set(ng.map(g=>g.by+gmMonth(g.date))).size,ngE:V.length*months,h:[ng.reduce((a,g)=>a+g.att.length,0),ng.reduce((a,g)=>a+g.n,0)]};};
  const X=chws.map(row),T=X.reduce((t,x)=>({cg:t.cg+x.cg,cgE:t.cgE+x.cgE,a:[t.a[0]+x.a[0],t.a[1]+x.a[1]],ng:t.ng+x.ng,ngE:t.ngE+x.ngE,h:[t.h[0]+x.h[0],t.h[1]+x.h[1]]}),{cg:0,cgE:0,a:[0,0],ng:0,ngE:0,h:[0,0]});
  const line=(name,x)=>[name,x.cg+" of "+x.cgE,pc(x.a[0],x.a[1]),x.ng+" of "+x.ngE+" ("+pc(x.ng,x.ngE)+")",pc(x.h[0],x.h[1])];
  const rows=(X.length>1?X.map(x=>line("Care Group "+x.c.cg+(IG?"":" · "+x.c.name),x)):[]).concat([line(X.length>1?"All":X[0]?"Care Group "+X[0].c.cg:"All",T)]);
  return '<h2 class="rep">Meetings and group sessions</h2><div class="card">'+tbl("gm","Meetings and group sessions",["Area","Care Group meetings held, of those expected","Volunteers present at Care Group meetings","Volunteer group sessions held, of those expected","Households attending the group sessions"],rows,{num:[1,2,3,4]})+
    '<p class="small muted">Expected: '+GMEXP+" Care Group meetings for each CHW and one group session for each volunteer in each month of the period ("+months+" month"+(months===1?"":"s")+"). Attendance counts households with a pregnant woman or a child under 24 months.</p></div>";}
/* example records: eight months of meetings and sessions for the Care Groups that are already working */
function gmExample(sp){const R=rng(sp.seed+808),X=sp.x,busy=new Set(S.v.map(v=>v.by));let k=0;
  for(const c of S.staff.filter(w=>w.role==="chw")){const V=gmVols(c.id);if(!V.some(v=>busy.has(v.id)))continue;
    for(let b=16;b>=0;b--){const dt=addD(TODAY,-3-14*b);const L=gmExLesson(dt);GM().push({id:"gm_c"+(k++)+X,kind:"cg",by:c.id,date:dt,att:V.filter(()=>R()<.88).map(v=>v.id),n:V.length,topic:L.title,cp:L.id,demo:true,u:1});}
    for(const v of V)for(let b=7;b>=0;b--){const dt=addD(TODAY,-2-30*b-Math.floor(R()*12)),hh=gmHH(v.id);if(!hh.length||R()>.9)continue;const L=gmExLesson(dt);GM().push({id:"gm_n"+(k++)+X,kind:"ng",by:v.id,date:dt,att:hh.filter(()=>R()<.74).map(h=>h.id),n:hh.length,topic:L.title,cp:L.id,demo:true,u:1});}}}
