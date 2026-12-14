/* ---------- Pulse surveys (build 0.33) ----------
   One question with two to four answers, written by the Administrator in Settings. During the dates chosen, the CHW or the
   Care Group Volunteer asks it of the mother or caregiver at a home visit, once for each household, right after the danger signs.
   With a danger sign the question is put aside like every other unanswered question: nothing slows a referral.
   OFF unless the Administrator turns on "Pulse surveys enabled". The questions travel with the programme's other settings
   (S.cfg.pulse); the answer is kept on the visit as v.pz = {id, a}, where a is the number of the answer or "na". */
const PZNA="Not asked, or declined to answer";
const pzCfg=()=>S.cfg.pulse||(S.cfg.pulse={on:false,list:[]});
const pzOn=()=>!!(S.cfg.pulse&&S.cfg.pulse.on);
const pzList=()=>(S.cfg.pulse&&S.cfg.pulse.list)||[];
const pzState=z=>z.from>TODAY?"wait":z.to<TODAY?"done":"run";
const pzNow=()=>pzOn()?pzList().filter(z=>pzState(z)==="run").sort((a,b)=>a.from<b.from?1:-1)[0]||null:null;
const pzPick=(hhId,z)=>!z.n||(kHash(hhId+"|"+z.id)%10000)/10000<(z.frac||0);
const pzAnswers=z=>S.v.filter(v=>v.pz&&v.pz.id===z.id);
const pzAsked=(hhId,z)=>(vix().h[hhId]||[]).some(v=>v.pz&&v.pz.id===z.id);
/* The question for a visit to this woman or child, or null. */
function pzFor(p){if(!p||!["chw","chv"].includes(S.sess.role)||selfSubj(p))return null;   /* build 0.56: not at a volunteer's own check */const z=pzNow();return z&&pzPick(p.hhId,z)&&!pzAsked(p.hhId,z)?z:null;}
/* The visit's questions, with the pulse question placed after the danger signs. */
function pzQs(slot,role,a,p){const qs=questions(slot,role,a,p),z=slot==="SK"||slot[0]==="F"?null:pzFor(p);if(!z)return qs;   // build 0.50: no pulse question at a sick child check
  let i=-1;qs.forEach((q,k)=>{if(/_danger$/.test(q.id))i=k;});
  const out=qs.slice();out.splice(i+1,0,{id:"pz",ty:"pick",label:z.q,opts:z.opts.concat([PZNA]),pz:z});return out;}
/* Moves the answer out of the visit's ordinary answers. */
function pzTake(a,p){if(a.pz===undefined)return null;const z=pzFor(p),v=a.pz;delete a.pz;return z?{id:z.id,a:v>=z.opts.length?"na":v}:null;}

/* A small round "i" that opens an explanation in place. */
const inf=(title,...ps)=>'<details class="inf"><summary aria-label="About: '+esc(title)+'" title="What is this?">i</summary><div class="infbox"><h4>'+esc(title)+"</h4>"+ps.map(x=>"<p>"+x+"</p>").join("")+"</div></details>";

/* ---------- Settings (Administrator) ---------- */
function pzDraft(){if(!UI.pz){const f=addD(TODAY,21);UI.pz={q:"",o:["","","",""],from:f,to:addD(f,29),who:"all",n:"",err:""};}return UI.pz;}
function pzSaved(){if(curProg())curProg().cfg=S.cfg;if(live())S.planUnsent=true;save();pushCfg();const y=window.scrollY;render();window.scrollTo(0,y);}
function pzTablets(z){const L=S.staff.filter(w=>w.role==="chw"||w.role==="chv");return [L.filter(w=>w.sync&&String(w.sync)>=String(z.set)).length,L.length];}
function pzSettings(){if(S.sess.role!=="admin")return "";const on=pzOn();
  let o='<div class="card"><h3>Pulse surveys ('+esc(S.cfg.country)+')</h3><div class="q"><label class="t">Pulse surveys enabled '+inf("Pulse surveys","A pulse survey is one question with two to four answers, which you write here. During the dates you choose, the CHW or the Care Group Volunteer asks it of the mother or caregiver at a home visit, once for each household. It comes after the danger signs, and is put aside when a danger sign is found.","Use it for a quick reading on one matter: whether the health facility had the vaccine, how the family was received there, whether the last group meeting was useful.","On: this card shows the place to write a question, and the Reports page shows the answers. Off: no question is asked on any tablet and the results are hidden; the answers already given are kept.","Because the worker asks the question herself, answers about her own work tend to be favourable. For those, rely on the KPC survey.")+'</label><p class="small muted">One question with two to four answers, asked at home visits during the dates you choose.</p>'+
    '<div class="seg"><button data-pzon="1" class="'+(on?"on":"")+'">On</button><button data-pzon="0" class="'+(on?"":"on")+'">Off</button></div></div>';
  if(!on)return o+"</div>";
  for(const z of pzList().slice().sort((a,b)=>a.from<b.from?1:-1)){const s=pzState(z),n=pzAnswers(z).length;
    o+='<div class="note'+(s==="run"?" good":"")+'"><p><span class="chip '+(s==="run"?"good":s==="wait"?"warn":"")+'">'+(s==="run"?"Being asked until "+z.to:s==="wait"?"Starts on "+z.from+", until "+z.to:"Ended on "+z.to)+"</span></p><p><b>"+esc(z.q)+"</b></p><p class='small'>"+z.opts.map(esc).join(" · ")+"</p>"+
      "<p class='small muted'>"+(z.n?"Asked in a sample of about "+z.n+" households.":"Asked in every household that is visited.")+" "+n+" answer"+(n===1?"":"s")+" on this tablet so far."+(s!=="done"?(([a,b])=>b?" "+a+" of "+b+" CHWs' and volunteers' tablets have connected since you sent it out, and so have the question.":"")(pzTablets(z)):"")+"</p>"+
      (s==="run"?'<div class="row"><button data-pzend="'+z.id+'">End it today</button></div>':s==="wait"?'<div class="row"><button data-pzdel="'+z.id+'">Remove it</button></div>':"")+"</div>";}
  const D=pzDraft(),soon=D.from&&D.from<addD(TODAY,14);
  o+="<h3 style='margin-top:14px'>A new question</h3>"+(D.err?'<div class="note bad">'+esc(D.err)+"</div>":"")+
    '<div class="q"><label class="t">The question, as the worker will read it aloud</label><input data-pzf="q" value="'+esc(D.q)+'" maxlength="200" placeholder="For example: At your last visit to the health facility, were you treated with respect?" style="width:100%"></div>'+
    '<div class="q"><label class="t">The answers (two to four)</label>'+[0,1,2,3].map(i=>'<input data-pzf="o'+i+'" value="'+esc(D.o[i])+'" maxlength="60" placeholder="Answer '+(i+1)+(i>1?" (optional)":"")+'" style="width:100%;margin-bottom:6px">').join("")+'<p class="small muted">The Register adds a last choice by itself: "'+PZNA+'".</p></div>'+
    '<div class="row"><label>First day <input type="date" data-pzf="from" value="'+esc(D.from)+'"></label><label>Last day <input type="date" data-pzf="to" value="'+esc(D.to)+'"></label>'+inf("First day and last day","The question is asked at home visits from the first day to the last day, both included. A month is usual: in that time the Care Group Volunteers visit each of their households about twice.","A tablet shows the question only after it has connected and received it. Send the question out two to three weeks before the first day.")+"</div>"+
    '<p class="small '+(soon?"":"muted")+'">'+(soon?"<b>The first day is less than 14 days away.</b> ":"")+"A tablet receives the question at its next sync. Where tablets connect only now and then, send a question out two to three weeks before its first day.</p>"+
    '<div class="q"><label class="t">Who is asked '+inf("Who is asked","<b>Every household that is visited:</b> the mother or caregiver in each household that has a home visit during the dates is asked once. Best for most questions.","<b>A sample:</b> the Register chooses about the number of households you write, by chance, across all workers, and only they are asked. Use it to take less time in visits. About 100 answers is enough for a rough figure for the whole programme; comparing Care Groups needs far more.")+'</label><div class="seg"><button data-pzwho="all" class="'+(D.who==="all"?"on":"")+'">Every household that is visited</button><button data-pzwho="n" class="'+(D.who==="n"?"on":"")+'">A sample</button></div>'+
      (D.who==="n"?'<div class="row" style="margin-top:8px"><label>About how many households? <input type="number" data-pzf="n" value="'+esc(D.n)+'" style="width:100px"></label><span class="small muted">'+S.hh.length+" households are on the register today. The Register chooses by chance, and the number answered will be lower, because not every household is visited or at home.</span></div>":"")+"</div>"+
    '<div class="row"><button class="pri" data-pzadd="1">Send the question out</button></div><p class="small muted">Once a question has been sent out, its words and answers cannot be changed, so that every family hears the same question. One question is asked at a time. To have it in another language, the Translator writes it on the Translations tab, under Pulse survey questions.</p>';
  return o+"</div>";}
function pzAdd(){const D=pzDraft(),q=D.q.trim(),o=D.o.map(x=>x.trim()).filter(Boolean),n=Math.floor(+D.n||0);
  D.err=!q?"Write the question.":o.length<2?"Write at least two answers.":new Set(o.map(x=>x.toLowerCase())).size<o.length?"Two answers are the same.":!D.from||!D.to?"Choose the first and the last day.":D.to<D.from?"The last day is before the first day.":D.to<TODAY?"The last day has already passed.":
    pzList().some(z=>!(z.to<D.from||z.from>D.to))?"Another question is asked during these dates. One question is asked at a time: choose dates after it ends, or end it first.":D.who==="n"&&n<1?"Write how many households to ask.":"";
  if(D.err)return;
  pzCfg().list=pzList().concat([{id:uid("pz"),q,opts:o,from:D.from,to:D.to,n:D.who==="n"?n:0,frac:D.who==="n"?Math.min(1,n/Math.max(1,S.hh.length)):1,set:new Date().toISOString(),by:S.sess.id||"admin"}]);UI.pz=null;}
document.addEventListener("click",e=>{const el=e.target.closest("[data-pzon],[data-pzwho],[data-pzadd],[data-pzend],[data-pzdel]");if(!el||!S.sess||S.sess.role!=="admin")return;const d=el.dataset;
  if("pzon" in d)pzCfg().on=d.pzon==="1";
  else if("pzwho" in d){pzDraft().who=d.pzwho;const y=window.scrollY;render();return window.scrollTo(0,y);}
  else if("pzadd" in d){pzAdd();if(pzDraft().err){const y=window.scrollY;render();return window.scrollTo(0,y);}}
  else if("pzend" in d){const z=pzList().find(x=>x.id===d.pzend);if(!z||!confirm("End this question today? The workers stop asking it after their tablets next connect. The answers already given are kept."))return;const y1=addD(TODAY,-1);pzCfg().list=pzList().map(x=>x.id===z.id?Object.assign({},x,{to:y1<x.from?x.from:y1,ended:true}):x);}
  else if("pzdel" in d){if(!confirm("Remove this question? It has not started yet."))return;pzCfg().list=pzList().filter(x=>x.id!==d.pzdel);}
  pzSaved();});
document.addEventListener("input",e=>{const k=e.target.dataset&&e.target.dataset.pzf;if(!k)return;const D=pzDraft(),v=e.target.value;if(/^o\d$/.test(k))D.o[+k[1]]=v;else D[k]=v;});

/* ---------- Reports ---------- */
function pzCg(hhId){const h=by("hh",hhId),s=(h&&by("staff",h.chvId))||{},w=s.role==="chw"?s:by("staff",s.chwId)||{};return w.cg;}
function pzReport(H){if(!pzOn())return "";const L=pzList().filter(z=>pzState(z)!=="wait").sort((a,b)=>a.from<b.from?1:-1);if(!L.length)return "";const ids=new Set(H.map(h=>h.id));
  let o='<h2 class="rep">Pulse survey</h2>';
  for(const z of L){const V=pzAnswers(z).filter(v=>ids.has(v.hhId)),A=V.filter(v=>v.pz.a!=="na"),na=V.length-A.length,cnt=(X,i)=>X.filter(v=>v.pz.a===i).length;
    o+='<div class="card"><h3>'+esc(z.q)+'</h3><p class="small muted">'+(pzState(z)==="run"?"Being asked":"Asked")+" from "+z.from+" to "+z.to+", at home visits"+(z.n?", in a sample of about "+z.n+" households":"")+".</p>";
    if(!V.length){o+='<p class="muted">No answer has arrived yet.</p></div>';continue;}
    o+='<div class="tblwrap"><table><tr><th>Answer</th><th class="n">Number</th><th class="n">%</th><th></th></tr>'+z.opts.map((t,i)=>{const p=pct(cnt(A,i),A.length)||0;return "<tr><td>"+esc(t)+'</td><td class="n">'+cnt(A,i)+'</td><td class="n"><b>'+p+'%</b></td><td><div class="meter"><i style="width:'+p+'%"></i></div></td></tr>';}).join("")+"</table></div>"+
      '<p class="small muted">'+A.length+" households answered."+(na?" In "+na+" more the question was not asked, or the person declined to answer.":"")+(A.length<30?" With fewer than about 30 answers, a percentage can change a great deal with a few more answers.":"")+"</p>";
    const cgs=[...new Set(A.map(v=>pzCg(v.hhId)).filter(x=>x!=null))].sort((a,b)=>a-b);
    if(cgs.length>1)o+='<div class="tblwrap"><table><tr><th>Care Group</th>'+z.opts.map(t=>'<th class="n">'+esc(t)+"</th>").join("")+'<th class="n">Answers</th></tr>'+cgs.map(g=>{const G=A.filter(v=>pzCg(v.hhId)===g);return "<tr><td>Care Group "+g+"</td>"+z.opts.map((t,i)=>'<td class="n">'+(pct(cnt(G,i),G.length)||0)+"%</td>").join("")+'<td class="n">'+G.length+"</td></tr>";}).join("")+"</table></div>";
    o+='<p class="small muted">The CHW or the Care Group Volunteer asks the question herself. Answers about her own work may be more favourable than what families think; the KPC survey gives an independent figure.</p></div>';}
  return o;}

/* ---------- example data: one question for each example programme, asked during the last three weeks and the next one ---------- */
function pzExample(){for(const p of S.progs||[]){if(!PGD[p.id])continue;withProg(p.id,()=>{
    if(!S.cfg.pulse)S.cfg.pulse={on:true,list:[{id:"pz_ex",ex:true,q:"At your last visit to the health facility, were you treated with respect?",opts:["Yes, fully","Partly","No","I have not been in the last 3 months"],from:addD(TODAY,-21),to:addD(TODAY,8),n:0,frac:1,set:addD(TODAY,-40)+"T09:00:00Z",by:"admin"}]};
    const z=pzList().find(x=>x.ex);if(!z)return;if(!z.ended){z.from=addD(TODAY,-21);z.to=addD(TODAY,8);}   // the example question follows the calendar unless it was ended by hand
    const R=rng(((PROGS.find(x=>x.id===p.id)||{}).seed||0)+909),seen=new Set(),leave=new Set(S.hh.filter((h,i)=>i%9===4).map(h=>h.id));   // a few households left unasked, so that the question can be tried
    for(const v of S.v){if(v.date<z.from||v.date>TODAY||seen.has(v.hhId)||leave.has(v.hhId)||!["chw","chv"].includes(v.role))continue;seen.add(v.hhId);
      const r=R(),g=pzCg(v.hhId)===2?.15:0;v.pz={id:z.id,a:R()<.04?"na":r<.66-g?0:r<.86-g/2?1:r<.93?2:3};}});}}
