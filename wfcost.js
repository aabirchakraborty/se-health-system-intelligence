// Workforce cost and activity: estimated workforce cost by provider and by specialty, compared with published activity,
// with English tertiary centres as the comparator for Oxford and Southampton.
(function(){
'use strict';
let O={area:()=>'SE',rerender:()=>{}};const st={open:{}};try{Object.assign(st,JSON.parse(sessionStorage.getItem('wfc')||'{}'));}catch(e){}
const save=()=>{try{sessionStorage.setItem('wfc',JSON.stringify(st));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n0=v=>v==null||isNaN(v)?'–':Math.round(v).toLocaleString('en-GB'),n1=v=>v==null||isNaN(v)?'–':(Math.round(v*10)/10).toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const m1=v=>v==null||isNaN(v)?'–':'£'+(v/1e6).toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1})+'m';
const gbp=v=>v==null||isNaN(v)||!isFinite(v)?'–':'£'+Math.round(v).toLocaleString('en-GB');
const NURSE=56000,OTHER=40000;// a year with employer costs, as in the forecast assumptions
const D=()=>window.TERT;const SPA=()=>window.SP&&window.SP.api;
const SE17=['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR'];
const FOCUS=['RTH','RHM'];
const nm=o=>(window.TKS&&window.TKS.names[o])||(D().W[o]&&D().W[o][3])||o;
const at=(k,o)=>{try{return window.TK.at(k,o,'2026-10')[0];}catch(e){return null;}};
const sumStops=o=>{const s=window.TKS.s.r_stops;const v=s&&s.v[o];if(!v)return null;const x=v.filter(z=>z!=null).slice(-12);return x.length===12?x.reduce((a,b)=>a+b,0):null;};
const medOf=o=>{const T=D();if(T.M[o])return T.M[o];const S=window.SPEC;return S&&S.med[o]?Object.fromEntries(Object.entries(S.med[o]).map(([k,v])=>[k,v[0]])):null;};
const gradeCost=g=>{const A=SPA();return A?A.cost(g):0;};const tot=g=>g.reduce((a,b)=>a+b,0);
const eps=(o,k)=>{const T=D();const x=T.X[o];const c=T.codes[k];if(!x||!c)return null;let s=0;c.forEach(z=>{s+=x[z]||0;});return s;};
// whole-trust row
function trow(o){const T=D();let all,doc,nur;if(T.W[o]&&!SE17.includes(o)){[all,doc,nur]=T.W[o];}else{all=at('r_wall',o);doc=at('r_wdoc',o);nur=at('r_wnur',o);if(all==null&&T.W[o])[all,doc,nur]=T.W[o];}
  const m=medOf(o)||{};const g=Object.values(m).reduce((a,v)=>a.map((x,i)=>x+v[i]),[0,0,0,0,0]);const perDoc=tot(g)?gradeCost(g)/tot(g):115000;
  const oth=all!=null&&doc!=null&&nur!=null?all-doc-nur:null;const docC=doc!=null?doc*perDoc:null,cost=docC!=null&&nur!=null&&oth!=null?docC+nur*NURSE+oth*OTHER:null;
  const fce=T.X[o]?T.X[o].FCE_SUM:null;const turn=window.RESX&&window.RESX.x[o]?window.RESX.x[o].turnover:null;
  return {o,all,doc,nur,oth,cost,docC,perDoc,fce,stops:SE17.includes(o)?sumStops(o):null,share:cost&&turn?cost/(turn*1e6):null,perFce:cost&&fce?cost/fce:null,staffK:all&&fce?all/fce*1000:null,docK:doc&&fce?doc/fce*1000:null};}
const mean=a=>{const v=a.filter(x=>x!=null&&isFinite(x));return v.length?v.reduce((s,x)=>s+x,0)/v.length:null;};
const median=a=>{const v=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);return v.length?v[Math.floor(v.length/2)]:null;};
function tertAvg(){const T=D();const R=T.tert.filter(o=>!FOCUS.includes(o)).map(trow);return {n:R.length,staffK:mean(R.map(r=>r.staffK)),docK:mean(R.map(r=>r.docK)),perFce:mean(R.map(r=>r.perFce)),perDoc:mean(R.map(r=>r.perDoc)),mPer:median(R.map(r=>r.perFce)),R};}
const vs=(v,ref)=>v==null||ref==null?'':v>ref*1.1?'rs-bad':v<ref*0.9?'rs-good':'';
const pct=(v,ref)=>{if(v==null||ref==null)return '–';const d=Math.round((v/ref-1)*100);return d===0?'0%':(d>0?'+':'−')+Math.abs(d)+'%';};
const NOTE_COST=`Pay cost is estimated: doctors at each trust’s own grade mix (2026/27 pay scales with additional pay, employer pension and National Insurance, as set on Doctors by specialty and grade), nurses at £${NURSE.toLocaleString('en-GB')} and other staff at £${OTHER.toLocaleString('en-GB')} a year with employer costs. Staff in post: NHS Workforce Statistics, September 2026. Episodes: HES 2025-26, all finished consultant episodes (elective, day case and emergency).`;
const head=(cols)=>`<thead><tr>${cols.map((c,i)=>`<th${i?'':' scope="col"'}>${c}</th>`).join('')}</tr></thead>`;
// ---- view 1: South East trusts, with tertiary average
function seView(){const A=SPA();const tl=A?A.aggT():SE17;const R=tl.map(trow);const TA=tertAvg();const all17=SE17.map(trow);const mPer=median(all17.map(r=>r.perFce)),mStaff=median(all17.map(r=>r.staffK));
  const sum=k=>R.reduce((s,r)=>s+(r[k]||0),0);
  return `<h3>Estimated workforce cost and activity, South East acute trusts</h3>
  <div class="rs-tw"><table>${head(['Trust','Staff in post (FTE)','Doctors','Nurses','Other staff','Estimated pay cost a year','Share of turnover','Episodes 2025-26 (HES)','Elective clock stops, 12 months','Staff per 1,000 episodes','Pay cost per episode','Against tertiary average'])}<tbody>
  ${R.map(r=>`<tr${FOCUS.includes(r.o)?' style="background:#f5f8fc"':''}><td>${esc(nm(r.o))}${FOCUS.includes(r.o)?' <span class="rs-note" style="margin:0">tertiary</span>':''}</td><td>${n0(r.all)}</td><td>${n0(r.doc)}</td><td>${n0(r.nur)}</td><td>${n0(r.oth)}</td><td>${m1(r.cost)}</td><td>${r.share==null?'–':Math.round(r.share*100)+'%'}</td><td>${n0(r.fce)}</td><td>${n0(r.stops)}</td><td class="${vs(r.staffK,mStaff)}">${n1(r.staffK)}</td><td class="${vs(r.perFce,FOCUS.includes(r.o)?TA.perFce:mPer)}">${gbp(r.perFce)}</td><td>${FOCUS.includes(r.o)?`<span class="${vs(r.perFce,TA.perFce)}">${pct(r.perFce,TA.perFce)}</span>`:''}</td></tr>`).join('')}
  <tr class="rs-sum"><td><b>Total</b></td><td><b>${n0(sum('all'))}</b></td><td><b>${n0(sum('doc'))}</b></td><td><b>${n0(sum('nur'))}</b></td><td><b>${n0(sum('oth'))}</b></td><td><b>${m1(sum('cost'))}</b></td><td></td><td><b>${n0(sum('fce'))}</b></td><td><b>${n0(sum('stops'))}</b></td><td>SE median ${n1(mStaff)}</td><td>SE median ${gbp(mPer)}</td><td></td></tr>
  <tr class="rs-sum"><td><b>English tertiary centres, average of ${TA.n}</b></td><td colspan="8" class="rs-note" style="text-align:left">Oxford and Southampton excluded from the average they are compared with</td><td>${n1(TA.staffK)}</td><td>${gbp(TA.perFce)}</td><td></td></tr></tbody></table></div>
  <p class="rs-note">${NOTE_COST} Red: more than 10% above the comparator (the South East median for district general hospitals; the English tertiary average for Oxford and Southampton). Tertiary centres carry specialised services, teaching, research and complex case mix, so they are compared with other tertiaries, not with district hospitals. Services outside admitted care (outpatients, A&E, community) also raise these figures. Share of turnover covers staff in post only, without bank, agency and other pay.</p>`;}
// ---- view 2: English tertiary centres
function tertView(){const T=D();const R=T.tert.map(trow).sort((a,b)=>(b.perFce||0)-(a.perFce||0));const TA=tertAvg();
  return `<h3>English tertiary centres: workforce cost and activity</h3>
  <div class="rs-tw"><table>${head(['Trust','Staff in post (FTE)','Doctors','Nurses','Estimated pay cost a year','Episodes 2025-26 (HES)','Staff per 1,000 episodes','Doctors per 1,000 episodes','Pay cost per episode','Against average'])}<tbody>
  ${R.map(r=>`<tr${FOCUS.includes(r.o)?' style="background:#fff6e5;font-weight:600"':''}><td>${esc(nm(r.o))}</td><td>${n0(r.all)}</td><td>${n0(r.doc)}</td><td>${n0(r.nur)}</td><td>${m1(r.cost)}</td><td>${n0(r.fce)}</td><td class="${vs(r.staffK,TA.staffK)}">${n1(r.staffK)}</td><td class="${vs(r.docK,TA.docK)}">${n1(r.docK)}</td><td class="${vs(r.perFce,TA.perFce)}">${gbp(r.perFce)}</td><td>${pct(r.perFce,TA.perFce)}</td></tr>`).join('')}
  <tr class="rs-sum"><td><b>Average, ${TA.n} tertiary centres (excluding Oxford and Southampton)</b></td><td></td><td></td><td></td><td></td><td></td><td><b>${n1(TA.staffK)}</b></td><td><b>${n1(TA.docK)}</b></td><td><b>${gbp(TA.perFce)}</b></td><td>median ${gbp(TA.mPer)}</td></tr></tbody></table></div>
  <p class="rs-note">${NOTE_COST} The ${T.tert.length} trusts are the English acute trusts with major specialised services used as tertiary comparators elsewhere in this app. Sorted by pay cost per episode; Oxford and Southampton highlighted. Red: more than 10% above the average of the other tertiaries; green: more than 10% below. Differences reflect case mix (transplant, major trauma, cancer, paediatric and neonatal services), research and teaching, outpatient and day work, and how activity is recorded, as well as productivity.</p>`;}
// ---- specialty helpers
const LENS=()=>{const A=SPA();return A?A.lens():[];};
function specRow(o,k){const m=medOf(o)||{};const g=m[k]||[0,0,0,0,0];const f=tot(g);const c=gradeCost(g);const e=eps(o,k);return {o,f,con:g[0],c,e,per:e?f/e*1000:null,cpe:e?c/e:null,conK:e?g[0]/e*1000:null};}
const has=r=>r.f>=2&&r.e!=null&&r.e>=200;
function specAvg(k){const T=D();const R=T.tert.filter(o=>!FOCUS.includes(o)).map(o=>specRow(o,k)).filter(has);if(!R.length)return null;const f=R.reduce((s,r)=>s+r.f,0),e=R.reduce((s,r)=>s+r.e,0),c=R.reduce((s,r)=>s+r.c,0),con=R.reduce((s,r)=>s+r.con,0);return {n:R.length,per:f/e*1000,cpe:c/e,conK:con/e*1000};}
function engRow(k){const S=window.SPEC;const g=S&&S.med.ENG&&S.med.ENG[k]?S.med.ENG[k][0]:null;if(!g)return null;const e=eps('ENG',k);const f=tot(g),c=gradeCost(g);return {f,con:g[0],c,e,per:e?f/e*1000:null,cpe:e?c/e:null,conK:e?g[0]/e*1000:null};}
// ---- view 3: all specialties
function allView(){const A=SPA();const tl=A?A.aggT():SE17;const lens=LENS().filter(l=>D().codes[l.k]);
  const rows=lens.map(l=>{const R=tl.map(o=>specRow(o,l.k)).filter(has);const f=R.reduce((s,r)=>s+r.f,0),e=R.reduce((s,r)=>s+r.e,0),c=R.reduce((s,r)=>s+r.c,0);const ta=specAvg(l.k),E=engRow(l.k);
    const fo=FOCUS.filter(o=>tl.includes(o)).map(o=>{const r=specRow(o,l.k);return has(r)?r:null;});
    return {l,n:R.length,f,e,c,per:e?f/e*1000:null,cpe:e?c/e:null,ta,E,fo};});
  const fx=tl.filter(o=>FOCUS.includes(o));
  return `<h3>All specialties: medical workforce cost per episode</h3>
  <div class="rs-tw"><table>${head(['Specialty','Trusts with the service','Doctors (FTE)','Estimated medical pay a year','Episodes 2025-26','Doctors per 1,000 episodes','Medical pay per episode'].concat(fx.map(o=>esc(nm(o))+': pay per episode')).concat(['Tertiary average','England']))}<tbody>
  ${rows.map(r=>`<tr><td><a href="#" class="rs-t" data-wfc-go="${r.l.k}">${esc(r.l.n)}</a></td><td>${r.n}</td><td>${n1(r.f)}</td><td>${m1(r.c)}</td><td>${n0(r.e)}</td><td class="${vs(r.per,r.E&&r.E.per)}">${n1(r.per)}</td><td class="${vs(r.cpe,r.E&&r.E.cpe)}">${gbp(r.cpe)}</td>${fx.map((o,i)=>{const q=r.fo[i];return `<td class="${q?vs(q.cpe,r.ta&&r.ta.cpe):''}">${q?gbp(q.cpe):'–'}</td>`;}).join('')}<td>${r.ta?gbp(r.ta.cpe):'–'}</td><td>${r.E?gbp(r.E.cpe):'–'}</td></tr>`).join('')}</tbody></table></div>
  <p class="rs-note">Doctors by the specialty of their post, September 2026, costed at each grade’s pay. Episodes: HES 2025-26 by main specialty of the consultant (obstetrics and gynaecology combined; general medicine includes acute internal medicine; oncology combines medical and clinical oncology). Only trusts with at least 2 doctors and 200 episodes in a specialty are counted, so services a trust does not run are left out. Area columns are coloured against England; ${fx.length?esc(fx.map(nm).join(' and '))+' against the tertiary average (other English tertiary centres with the service, pooled). ':''}Anaesthetics, intensive care, emergency medicine, radiology and pathology are left out: their work is not counted as episodes of their own. Nursing and other staff are not published by specialty, so these costs are medical only. Select a specialty for its providers.</p>`;}
// ---- view 4: each specialty, providers that run it
function eachView(){const A=SPA();const tl=A?A.aggT():SE17;const lens=LENS().filter(l=>D().codes[l.k]);
  const sec=l=>{const R=tl.map(o=>specRow(o,l.k)).filter(has).sort((a,b)=>(b.cpe||0)-(a.cpe||0));const ta=specAvg(l.k),E=engRow(l.k);
    if(!R.length)return `<details class="wfc-d" data-wfc-k="${l.k}"${st.open[l.k]?' open':''}><summary><b>${esc(l.n)}</b>: no trust in this area runs it at scale</summary></details>`;
    const ref=r=>FOCUS.includes(r.o)&&ta?ta:E;
    return `<details class="wfc-d" data-wfc-k="${l.k}"${st.open[l.k]?' open':''} id="wfc-${l.k}"><summary><b>${esc(l.n)}</b>: ${R.length} trust${R.length>1?'s':''} · ${R.map(r=>esc(nm(r.o))).join(', ')}</summary>
    <div class="rs-tw"><table>${head(['Trust','Doctors (FTE)','Consultants','Estimated medical pay a year','Episodes 2025-26','Doctors per 1,000 episodes','Consultants per 1,000 episodes','Medical pay per episode','Comparator','Against comparator'])}<tbody>
    ${R.map(r=>{const c=ref(r);return `<tr${FOCUS.includes(r.o)?' style="background:#f5f8fc"':''}><td>${esc(nm(r.o))}</td><td>${n1(r.f)}</td><td>${n1(r.con)}</td><td>${m1(r.c)}</td><td>${n0(r.e)}</td><td class="${vs(r.per,c&&c.per)}">${n1(r.per)}</td><td class="${vs(r.conK,c&&c.conK)}">${n1(r.conK)}</td><td class="${vs(r.cpe,c&&c.cpe)}">${gbp(r.cpe)}</td><td class="rs-note" style="margin:0">${FOCUS.includes(r.o)&&ta?'Tertiary average':'England'}</td><td>${pct(r.cpe,c&&c.cpe)}</td></tr>`;}).join('')}
    ${ta?`<tr class="rs-sum"><td>Tertiary average (${ta.n} centres)</td><td></td><td></td><td></td><td></td><td>${n1(ta.per)}</td><td>${n1(ta.conK)}</td><td>${gbp(ta.cpe)}</td><td></td><td></td></tr>`:''}
    ${E?`<tr class="rs-sum"><td>England</td><td>${n0(E.f)}</td><td>${n0(E.con)}</td><td>${m1(E.c)}</td><td>${n0(E.e)}</td><td>${n1(E.per)}</td><td>${n1(E.conK)}</td><td>${gbp(E.cpe)}</td><td></td><td></td></tr>`:''}</tbody></table></div></details>`;};
  return `<h3>Each specialty: the trusts that run it</h3><p class="rs-note" style="margin-top:0"><button type="button" class="rs-t" data-wfc-all="1" style="border:0;background:none;padding:0;cursor:pointer">Open all</button> · <button type="button" class="rs-t" data-wfc-all="0" style="border:0;background:none;padding:0;cursor:pointer">Close all</button></p>
  <style>.wfc-d{border:1px solid #dfe6ef;border-radius:12px;background:#fff;margin:6px 0;padding:6px 10px}.wfc-d summary{cursor:pointer;font-size:14px;line-height:1.5}.wfc-d .rs-tw{margin-top:6px}</style>
  ${lens.map(sec).join('')}
  <p class="rs-note">Only trusts with at least 2 doctors and 200 episodes in the specialty are listed (vascular surgery episodes are mostly recorded under general surgery, so it rarely qualifies), so a service shows only where it is run (cardiac and thoracic surgery: Southampton, Oxford and UH Sussex). Oxford and Southampton are compared with the average of the other English tertiary centres that run the service; other trusts with England. Red: more than 10% above the comparator. Doctors per episode is higher where a service does more outpatient, emergency, tertiary or training work, or records activity under another specialty: use it to ask questions, not as a productivity verdict. Sources: NHS Workforce Statistics, September 2026; HES 2025-26 provider level analysis.</p>`;}

// ---- highlights for the Workforce overview
function highlights(){const T=D(),A=SPA();if(!T||!A)return '';const area=O.area();const ag=area==='SE'?'SE':area;const tl=A.aggT();
  const v=(k,o,m)=>{try{return window.TK.at(k,o,m)[0];}catch(e){return null;}};
  const now=v('r_wall',ag,'2026-10'),yr=v('r_wall',ag,'2025-09'),dn=v('r_wdoc',ag,'2026-10'),dy=v('r_wdoc',ag,'2025-09'),nn=v('r_wnur',ag,'2026-10'),ny=v('r_wnur',ag,'2025-09'),cn=v('r_winfra',ag,'2026-10'),cy=v('r_winfra',ag,'2025-09');
  const sk=v('r_sick',ag,'2026-10'),ske=v('r_sick','ENG','2026-10');const ch=(a,b)=>a!=null&&b?((a/b-1)*100):null;const sg=x=>{if(x==null)return '–';const r=Math.round(x*10)/10;return r===0?'0.0%':(r>0?'+':'−')+Math.abs(r).toFixed(1)+'%';};
  const st12=tl.map(o=>{const s=window.TKS.s.r_stops.v[o];if(!s)return null;const x=s.filter(z=>z!=null);if(x.length<24)return null;const a=x.slice(-12).reduce((p,q)=>p+q,0),b=x.slice(-24,-12).reduce((p,q)=>p+q,0);return [a,b];}).filter(Boolean);
  const aN=tl.reduce((p,o)=>p+(v('r_wall',o,'2026-10')||0),0),aY=tl.reduce((p,o)=>p+(v('r_wall',o,'2025-09')||0),0),aC=ch(aN,aY);
  const stC=st12.length?ch(st12.reduce((p,q)=>p+q[0],0),st12.reduce((p,q)=>p+q[1],0)):null;
  const pts=[];const name=area==='SE'?'South East':(window.TKS.names[area]||area);
  pts.push(`Staff in post across ${esc(name)}: ${n0(now)} FTE, ${sg(ch(now,yr))} on a year earlier (doctors ${sg(ch(dn,dy))}, nurses ${sg(ch(nn,ny))}, corporate and infrastructure ${sg(ch(cn,cy))}).${stC!=null?` Elective activity (clock stops) at the acute trusts changed ${sg(stC)} over the same 12 months, while staff at those trusts changed ${sg(aC)}${aC!=null?(stC>aC?': activity grew faster than staff':': staff grew faster than activity'):''}.`:''}`);
  if(sk!=null)pts.push(`Sickness absence ${sk.toFixed(1)}% (August 2026) against ${ske!=null?ske.toFixed(1)+'% for England':'England'}${sk>ske?', above the national rate':''}.`);
  const R=tl.filter(o=>!FOCUS.includes(o)).map(trow).filter(r=>r.perFce);const m=median(SE17.filter(o=>!FOCUS.includes(o)).map(trow).map(r=>r.perFce));
  if(R.length>1){const hi=R.slice().sort((a,b)=>b.perFce-a.perFce).slice(0,3),lo=R.slice().sort((a,b)=>a.perFce-b.perFce)[0];pts.push(`Estimated pay cost per admitted episode, district hospitals: highest ${hi.map(r=>`${esc(nm(r.o))} ${gbp(r.perFce)}`).join(', ')}; lowest ${esc(nm(lo.o))} ${gbp(lo.perFce)}; South East median ${gbp(m)}.`);}
  const TA=tertAvg();const F=FOCUS.filter(o=>tl.includes(o)).map(trow);if(F.length)pts.push(`Tertiary centres against the average of ${TA.n} other English tertiaries (${gbp(TA.perFce)} an episode): ${F.map(r=>`${esc(nm(r.o))} ${gbp(r.perFce)} (${pct(r.perFce,TA.perFce)})`).join('; ')}.`);
  const sp=LENS().filter(l=>T.codes[l.k]).map(l=>{const X=tl.map(o=>specRow(o,l.k)).filter(has);const f=X.reduce((a,r)=>a+r.f,0),e=X.reduce((a,r)=>a+r.e,0);const E=engRow(l.k);return e&&E&&E.per&&X.length>=2?{l,r:(f/e*1000)/E.per}:null;}).filter(Boolean);
  const up=sp.filter(x=>x.r>1.15).sort((a,b)=>b.r-a.r).slice(0,4),dw=sp.filter(x=>x.r<0.85).sort((a,b)=>a.r-b.r).slice(0,3);
  if(up.length)pts.push(`Specialties with more doctors per 1,000 episodes than England: ${up.map(x=>`${esc(x.l.n)} (${pct(x.r,1)})`).join(', ')}.${dw.length?` Fewer: ${dw.map(x=>`${esc(x.l.n)} (${pct(x.r,1)})`).join(', ')}.`:''}`);
  const cav=['Staff in post counts substantive staff only. Bank, agency and locum staff are not in it, so trusts that rely on temporary staff look leaner than they are.',
   'Pay cost is estimated from staff numbers and national pay scales, not taken from trust accounts. It leaves out clinical excellence awards, overtime above standard additional pay, and bank and agency spend.',
   'Admitted episodes are only part of the work. Outpatients, A&E, diagnostics, community services, teaching and research all use staff but are not counted, so trusts with large outpatient, emergency or community services look more costly per episode.',
   'Case mix differs. Tertiary centres treat more complex patients (transplant, major trauma, specialised cancer, children’s services), so compare them with other tertiaries, not with district hospitals.',
   'Specialty figures are medical staff only, and doctors are counted by the specialty of their post while episodes are counted by the consultant’s main specialty. Work recorded under another specialty (for example, endocrinology under general medicine) makes a specialty look expensive.',
   'Trainee doctors rotate and support several specialties, so a specialty with many trainees can look over-staffed.',
   'Use these figures to ask questions of a trust or service, not as a verdict on productivity. Confirm with local data (Model Hospital, job plans, the trust’s own cost and activity) before acting.'];
  return `<h3>Highlights</h3><div class="rs-card" style="margin:6px 0 10px"><ul style="margin:0;padding-left:18px;line-height:1.5">${pts.map(p=>`<li>${p}</li>`).join('')}</ul></div>
  <details class="rs-card" style="margin:0 0 12px;background:#fdf8ec;border-color:#e2c27a" open><summary style="cursor:pointer;font-weight:600;color:#0f2d52">How to read these workforce figures</summary><ul style="margin:6px 0 0;padding-left:18px;line-height:1.5;font-size:13.5px">${cav.map(c=>`<li>${c}</li>`).join('')}</ul></details>`;}
function view(sub){if(!D()||!SPA())return '<p>Not available.</p>';return `<div class="rs">${sub==='tert'?tertView():sub==='spall'?allView():sub==='speach'?eachView():seView()}</div>`;}
function click(e){const g=e.target.closest('[data-wfc-go]');if(g){e.preventDefault();st.open[g.dataset.wfcGo]=true;save();O.goSub&&O.goSub('speach');setTimeout(()=>{const el=document.getElementById('wfc-'+g.dataset.wfcGo);if(el)el.scrollIntoView({block:'start'});},120);return true;}
  const a=e.target.closest('[data-wfc-all]');if(a){const on=a.dataset.wfcAll==='1';LENS().forEach(l=>st.open[l.k]=on);save();setTimeout(O.rerender,0);return true;}
  return false;}
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('details.wfc-d')){st.open[d.dataset.wfcK]=d.open;save();}},true);
function change(){return false;}
window.WFC={init(o){O=o;},view,click,change,highlights,api:{trow,tertAvg,median,mean,SE17,FOCUS,nm,pct,gbp,m1,n0,n1},tertTable:tertView};
})();
