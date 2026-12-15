/* ---------- build 0.57: four additions to the home visit ----------
   They come from comparing the Register with a 12-month home visit form (The Meaningful App), rated by what each item does for survival.
   1. "Is the mother pregnant again?" at each child visit from the 14-week stage (c_preg: 0 yes, 1 no, 2 not sure). Yes puts a task
      on the child's record until her pregnancy is registered. The new pregnancy is a new woman record that points to her earlier
      one (w.prev), so that the Register knows it is the same woman.
   2. How to test for swelling of both feet (bilateral oedema), under the child danger signs.
   3. Signs of dehydration (c_dehy: sunken eyes, slow skin pinch), asked only when diarrhoea is ticked under "ill today".
      Either sign counts as a danger sign, so the visit makes a referral. IMCI classifies dehydration on two signs; DEHYMIN sets the rule.
   4. Food groups the child ate yesterday are ticked one by one (c_fg), and the Register counts them into c_mdd, the figure that the
      indicators have always used.
   Nothing changes on the server: these are new answers inside the visit record, and one new field on a woman's record. */
const DEHYMIN=1;   // how many of the two signs of dehydration make a danger sign (1, as on the form this came from; 2 would follow IMCI). DEHY and FG, the lists, are beside the question list.
const PREGGAP=25,PREGKEEP=120;   // days: the question is not repeated for the same mother within PREGGAP; a "yes" keeps its task for PREGKEEP days
/* the same woman across her pregnancies */
function wRoot(id){let w=by("w",id),n=0;while(w&&w.prev&&n++<6){const x=by("w",w.prev);if(!x)break;w=x;}return w?w.id:id;}
const sameW=(a,b)=>!!a&&!!b&&(a===b||wRoot(a)===wRoot(b));
const wNorm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
/* a record in the same household for a woman of this name who is not pregnant now: the earlier record of the woman being registered */
const wEarlier=(hhId,name)=>{const n=wNorm(name);if(!n)return null;const x=grp("w","hhId",hhId).filter(w=>!w.preg&&active(w)&&wNorm(w.name)===n).sort((a,b)=>(a.reg||"")<(b.reg||"")?1:-1)[0];return x?x.id:null;};
/* is this mother pregnant now, on her own record or on a later one */
function momPreg(m){if(!m)return false;if(m.preg&&active(m))return true;return grp("w","hhId",m.hhId).some(x=>x.id!==m.id&&x.preg&&active(x)&&(sameW(x.id,m.id)||wNorm(x.name)===wNorm(m.name)));}
const momKids=c=>S.c.filter(x=>x.hhId===c.hhId&&sameW(x.mId,c.mId));
/* the latest answer to the question for this child's mother, from any of her children: {d,ans} */
function pregLast(c){let d=null,ans;for(const s of momKids(c))for(const v of visitsOf(s.id))if(v.a&&v.a.c_preg!==undefined&&(!d||v.date>=d)){d=v.date;ans=v.a.c_preg;}return d?{d,ans}:null;}
/* ask today? Not when she is already known to be pregnant, and not twice in a month (two of her children visited the same week) */
function pregAsk(c){if(!c||!c.mId)return false;const m=by("w",c.mId);if(!m||!active(m)||momPreg(m))return false;const l=pregLast(c);return !(l&&diff(TODAY,l.d)<PREGGAP);}
/* she said yes, and her pregnancy is not yet registered */
function pregSaid(c){if(!c||!c.mId||c.dob===undefined)return false;const m=by("w",c.mId);if(!m||!active(m))return false;const l=pregLast(c);return !!l&&l.ans===0&&diff(TODAY,l.d)<=PREGKEEP&&!momPreg(m);}
const pregBtn=c=>'<button class="pri" data-act="addp" data-kind="w" data-hh="'+c.hhId+'" data-prev="'+c.mId+'">'+esc(t("Register her pregnancy"))+"</button>";
const pregCard=(kind,p)=>kind==="c"&&pregSaid(p)&&["chv","chw"].includes(S.sess.role)?'<div class="note warn" id="pregcard"><b>'+esc(t("The mother said she is pregnant again."))+"</b> "+
  esc(t("Registering the pregnancy starts her pregnancy visits and the count of antenatal contacts."))+'<div class="row" style="margin-top:8px">'+pregBtn(p)+"</div></div>":"";
/* a line of instruction under a question */
const QHINT={c_danger:"Swelling of both feet: press a thumb on the top of each foot for three seconds. Tick it if a dent stays on both feet.",
  c_dehy:"Sunken eyes: ask the mother whether the eyes look different from usual. Skin pinch: pinch the skin of the belly between thumb and finger, let go, and watch whether it goes back at once or slowly.",
  c_preg:"Ask her in private."};
function qHint(q,F){const h=QHINT[q.id];return h&&!(q.id==="c_preg"&&F.self)?'<p class="small muted">'+esc(t(h))+"</p>":"";}
/* what the Register says under a question once it is answered */
function qNote(q,F){
  if(q.id==="c_preg"&&F.a.c_preg===0)return '<p class="note" style="margin:6px 0 0">'+esc(t(F.self?"After you save, register your pregnancy: the Register shows the button on this child's record.":"After you save, register her pregnancy: the Register shows the button on this child's record."))+"</p>";
  if(q.id==="c_preg"&&F.a.c_preg===2)return '<p class="note" style="margin:6px 0 0">'+esc(t(F.self?"Not sure: go for a pregnancy test at the health facility. The Register asks again at your next check.":"Not sure: advise a pregnancy test at the health facility. The Register asks again at the next visit."))+"</p>";
  if(q.ty==="fg"&&Array.isArray(F.a.c_fg)){const n=F.a.c_fg.length;return '<p><span class="chip '+(n>=5?"good":"warn")+'">'+esc(tf("{0} of 8 food groups",n))+" · "+esc(t(n>=5?"Five or more: enough variety":"Fewer than five: counsel on variety"))+"</span></p>";}
  return "";}
/* the food groups: buttons that keep their ticks in c_fg; the count is kept in c_mdd */
const fgHtml=(q,F)=>'<div class="seg multi neutral">'+q.opts.map((o,i)=>'<button data-multi="c_fg" data-v="'+i+'" class="'+((F.a.c_fg||[]).includes(i)?"on":"")+'">'+esc(t(o))+"</button>").join("")+
  '<button data-none="c_fg" class="none'+(Array.isArray(F.a.c_fg)&&!F.a.c_fg.length?" on":"")+'">'+esc(t("None of the above"))+"</button></div>";
function fgSync(F,id){if(id!=="c_fg"||!F||!F.a)return;if(Array.isArray(F.a.c_fg))F.a.c_mdd=F.a.c_fg.length;else delete F.a.c_mdd;}
const dehyDz=a=>(a.c_dehy||[]).length>=DEHYMIN;
Object.assign(SW,{
 "The other questions are not needed today. Touch Save now, and help the family to leave for the health facility.":"Maswali mengine hayahitajiki leo. Gusa Hifadhi sasa, na uisaidie familia kuondoka kwenda kituo cha afya.","Swelling of both feet: press a thumb on the top of each foot for three seconds. Tick it if a dent stays on both feet.":"Kuvimba miguu yote miwili: bonyeza kwa kidole gumba juu ya kila mguu kwa sekunde tatu. Weka alama ikiwa shimo linabaki kwenye miguu yote miwili.",
 "Signs of dehydration (tick any present)":"Dalili za kupungukiwa maji mwilini (chagua zilizopo)","Signs of dehydration":"Dalili za kupungukiwa maji mwilini","Sunken eyes":"Macho yaliyoingia ndani","Skin pinch goes back slowly":"Ngozi ikibanwa inarudi polepole",
 "Sunken eyes: ask the mother whether the eyes look different from usual. Skin pinch: pinch the skin of the belly between thumb and finger, let go, and watch whether it goes back at once or slowly.":"Macho yaliyoingia ndani: muulize mama kama macho yanaonekana tofauti na kawaida. Kubana ngozi: bana ngozi ya tumbo kati ya kidole gumba na kidole kingine, achilia, kisha angalia kama inarudi mara moja au polepole.",
 "Signs of dehydration: give ORS in small sips now and on the way to the health facility.":"Dalili za kupungukiwa maji mwilini: mpe ORS kidogo kidogo sasa na njiani kuelekea kituo cha afya.",
 "Is the mother pregnant again?":"Je, mama ana ujauzito tena?","Am I pregnant again?":"Je, nina ujauzito tena?","Not sure":"Hana uhakika","I am not sure":"Sina uhakika","Ask her in private.":"Muulize faraghani.",
 "After you save, register her pregnancy: the Register shows the button on this child's record.":"Baada ya kuhifadhi, sajili ujauzito wake: Rejista itaonyesha kitufe kwenye rekodi ya mtoto huyu.",
 "After you save, register your pregnancy: the Register shows the button on this child's record.":"Baada ya kuhifadhi, sajili ujauzito wako: Rejista itaonyesha kitufe kwenye rekodi ya mtoto huyu.",
 "Not sure: advise a pregnancy test at the health facility. The Register asks again at the next visit.":"Hana uhakika: mshauri apime ujauzito kwenye kituo cha afya. Rejista itauliza tena katika ziara ijayo.",
 "Not sure: go for a pregnancy test at the health facility. The Register asks again at your next check.":"Huna uhakika: nenda ukapime ujauzito kwenye kituo cha afya. Rejista itauliza tena katika ukaguzi wako ujao.",
 "Mother says she is pregnant: register the pregnancy":"Mama anasema ana ujauzito: sajili ujauzito","Mother says she is pregnant again":"Mama anasema ana ujauzito tena","Register her pregnancy":"Sajili ujauzito wake",
 "The mother said she is pregnant again.":"Mama alisema ana ujauzito tena.","Registering the pregnancy starts her pregnancy visits and the count of antenatal contacts.":"Kusajili ujauzito kunaanzisha ziara zake za ujauzito na hesabu ya mahudhurio ya kliniki ya wajawazito.",
 "A new pregnancy for a woman who already has a record. Check her name and age.":"Ujauzito mpya kwa mwanamke ambaye tayari ana rekodi. Hakiki jina na umri wake.",
 "Food groups the child ate yesterday (tick each one)":"Makundi ya vyakula ambayo mtoto alikula jana (weka alama kwa kila kundi)","Breast milk":"Maziwa ya mama",
 "Grains, roots, tubers or plantain (maize, rice, bread, potato, cassava)":"Nafaka, mizizi au ndizi za kupika (mahindi, mchele, mkate, viazi, muhogo)","Beans, peas, lentils, groundnuts or seeds":"Maharagwe, njegere, dengu, karanga au mbegu",
 "Milk, yoghurt or cheese":"Maziwa, mtindi au jibini","Meat, fish, chicken or liver":"Nyama, samaki, kuku au maini","Eggs":"Mayai",
 "Orange fruits and vegetables, or dark green leaves (mango, pawpaw, carrot, pumpkin, green leaves)":"Matunda na mboga za rangi ya machungwa, au majani ya kijani kibichi (embe, papai, karoti, malenge, mboga za majani)",
 "Other fruits and vegetables (banana, tomato, onion, cabbage, avocado)":"Matunda na mboga nyingine (ndizi mbivu, nyanya, kitunguu, kabichi, parachichi)",
 "{0} of 8 food groups":"Makundi {0} kati ya 8 ya vyakula","Five or more: enough variety":"Matano au zaidi: mchanganyiko wa kutosha","Fewer than five: counsel on variety":"Chini ya matano: toa ushauri kuhusu mchanganyiko wa vyakula"});
