// Where to focus the improvement plan: the fewest achievable actions that fix flow in the busiest month of a bad flu winter,
// for the region, each ICB and each acute trust. Fixed flow = every patient who needs a bed has one (no ward or ED corridor care)
// with general and acute occupancy at or below 90%. Ambulance handover and 4- and 12-hour waits are expected to follow once exit block goes.
(function(){
'use strict';
const TGT=0.90;
const memo={};
const withEnt=(code,fn)=>{const keep=[window.apLvl,window.apIcbSel,window.apTrust,window.apU];const fl=dash.data('flow');const f=fl.status==='ok'?fl.data.find(r=>r.code===code):null;if(!f)return null;
  window.apLvl=f.level==='Region'?'region':f.level==='ICB'?'icb':'trust';if(f.level==='ICB')window.apIcbSel=code;if(f.level==='Trust'){window.apTrust=code;window.apIcbSel=f.icb;}window.apU=Object.assign({},window.apU0);
  try{return fn(f);}finally{window.apLvl=keep[0];window.apIcbSel=keep[1];window.apTrust=keep[2];window.apU=keep[3];}};
const need=s=>s.netOcc+(s.wd||0)+0.7*Math.max(0,(s.ed||0)+(s.edAtt||0));
const gapOf=s=>s?Math.max(0,need(s)-TGT*s.tBeds):0;
window.apPlan90=(code)=>{if(memo[code])return memo[code];const out=withEnt(code,(f)=>{const all=window.apUSuggAll();const keys=new Set(['esc']);for(const s of all)for(const k in s[3])keys.add(k);
  const reset={};for(const k of keys)reset[k]=window.apU0[k]===undefined?0:window.apU0[k];
  const worst=(vals)=>{let W=null,g=-Infinity;for(let m=1;m<=14;m++){const s=window.apUWith(Object.assign({},reset,vals,{mon:m,flu:3}),()=>window.apUCalc(code));if(!s)continue;const gg=need(s)-TGT*s.tBeds;if(gg>g){g=gg;W=s;}}return W;};
  const pull=all.find(s=>s[0]==='edp');let vals=Object.assign({},pull?pull[3]:{});let W=worst(vals);if(!W)return null;const W0=W,gap0=gapOf(W0);
  const feas=k=>(window.apUFeas[k]||['Medium'])[0];const T={High:0,Medium:1,Low:2};
  const cand=all.filter(s=>s[0]!=='edp'&&feas(s[0])!=='Low').map(s=>{const w=worst(Object.assign({},vals,s[3]));return {s,gain:gapOf(W)-gapOf(w)};}).filter(c=>c.gain>=0.5).sort((a,b)=>T[feas(a.s[0])]-T[feas(b.s[0])]||b.gain-a.gain);
  const chosen=[];for(const c of cand){if(gapOf(W)<0.5)break;chosen.push(c.s);Object.assign(vals,c.s[3]);W=worst(vals);}
  let esc=0;let g=gapOf(W);for(let i=0;i<8&&g>=0.5;i++){esc+=Math.ceil(g/TGT);W=worst(Object.assign({},vals,{esc}));g=gapOf(W);}
  const fin=window.apUWith(Object.assign({},reset,vals,{esc,mon:W.off,flu:3}),()=>window.apUFin(W));const A=window.apFin;
  const rows=chosen.map(s=>{const fr=fin.find(r=>r.k===s[0]);return {k:s[0],label:s[1],owner:s[2],beds:-(W.E[s[0]]||0),cost:fr?fr.cost:0,net:fr?fr.net:0,feas:window.apUFeas[s[0]]||null};});
  if(esc>0)rows.push({k:'esc',label:'Open '+esc+' more general and acute beds (or find the same through further length of stay and discharge improvement)',owner:'Acute trust and ICB',beds:esc,cost:esc*365*A.esc,net:-esc*365*A.esc+esc*0,feas:['Medium','6 to 12 months','Staffed beds; the cost is at the escalation bed rate.','']});
  const n=window.apNum;const amb={mean:n(f.handover_mean_min),o60:(n(f.handovers)?n(f.handovers_over60)/n(f.handovers):null)},ae={h4:n(f.ae_4h),h12:n(f.ae_12h)};
  return {code,name:f.trust||code,level:f.level,icb:f.icb,W0,W,gap0,rows,esc,occ0:W0.tBeds?need(W0)/W0.tBeds:null,occ1:W.tBeds?need(W)/W.tBeds:null,month:window.apMS.mon[W0.off],amb,ae,
    cost:rows.reduce((a,r)=>a+r.cost,0),net:rows.reduce((a,r)=>a+r.net,0),beds:rows.reduce((a,r)=>a+r.beds,0)};});memo[code]=out;return out;};
const F=(v,f)=>window.apFmt(v,f),G=v=>window.apF.gbpm(v);
const el=(t,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;};
const SHORT={p0:'P0',p1:'P1',p2:'P2',p3:'P3',noon:'Before noon',vw:'Virtual wards',ucr:'Urgent community response',sdec:'Same-day care',nbh:'Neighbourhood teams',los:'Length of stay',esc:'Extra beds'};
dash.draw('ap-plan90',box=>{box.replaceChildren();const code=window.apLvlCode();const fl=dash.data('flow');if(fl.status!=='ok'){box.textContent='—';return;}let P=null;try{P=window.apPlan90(code);}catch(e){}
  const h=el('h3','ap-h2','Where to focus the improvement plan: fixing flow');h.style.marginTop='0';box.append(h);
  if(!P){box.append(el('p','ap-note','Not enough published data to build a plan here.'));return;}
  box.append(el('p','ap-note','The aim: by December 2027, every patient who needs a general and acute bed has one, with occupancy at 90% or below, so there is no corridor care in the ED or on wards, and ambulance handovers and 4- and 12-hour waits are no longer held up by a lack of beds. Tested in the busiest month of the next 14 with a bad flu winter. Actions are chosen highest feasibility first, then largest effect, until the aim is met; any gap left is sized as extra beds.'));
  const lead=el('p','');lead.style.fontWeight='600';lead.textContent=P.name+', '+P.month.replace(' (as now)','')+': about '+F(need(P.W0),'n')+' patients need a bed against '+F(P.W0.tBeds,'n')+' open ('+F(P.occ0,'p1')+'). Reaching 90% means freeing or finding about '+F(P.gap0,'n')+' beds. '+(P.rows.length?'The plan below does it with '+P.rows.filter(r=>r.k!=='esc').length+' actions'+(P.esc?' and '+F(P.esc,'n')+' extra beds':'')+', costing '+G(P.cost)+' a year.':'No action is needed: occupancy stays at or below 90% with no corridor care.');box.append(lead);
  if(P.rows.length){const tw=el('div','ap-tw');const tb=el('table','ap-table');tb.innerHTML="<thead><tr><th class='l'>Action</th><th>Beds a day</th><th>Cost a year</th><th>Net for the system a year</th><th class='l2'>Feasibility</th><th class='l2'>Owner</th></tr></thead>";const bd=el('tbody');
    for(const r of P.rows){const tr=el('tr');const l=window.apTd(r.label,'l',null);l.style.whiteSpace='normal';l.style.minWidth='14em';tr.append(l,window.apTd(F(r.beds,'n'),'',null),window.apTd(G(r.cost),'',null),window.apTd(G(r.net),r.net<0?'ap-bad':'ap-ok',null));const fe=window.apTd(r.feas?r.feas[0]+' · '+r.feas[1]:'','l2',null);fe.style.whiteSpace='normal';const o=window.apTd(r.owner,'l2',null);o.style.whiteSpace='normal';tr.append(fe,o);bd.append(tr);}
    const t=el('tr','hl');t.append(window.apTd('Plan total','l',null),window.apTd(F(P.beds,'n'),'',null),window.apTd(G(P.cost),'',null),window.apTd(G(P.net),P.net<0?'ap-bad':'ap-ok',null),window.apTd('','l2',null),window.apTd('','l2',null));bd.append(t);
    const pr=el('tr');pr.append(window.apTd('Plus the operating rule: every freed bed takes a patient out of the ED (protected admission beds, move to a ward within an hour of the decision to admit)','l',null),window.apTd('—','',null),window.apTd(G(0),'',null),window.apTd('—','',null),window.apTd('High · 1 to 3 months','l2',null),window.apTd('Acute trust','l2',null));pr.firstChild.style.whiteSpace='normal';bd.append(pr);tb.append(bd);tw.append(tb);box.append(tw);}
  const res=el('p','');res.textContent='Result in '+P.month.replace(' (as now)','')+': occupancy '+F(P.occ0,'p1')+' → '+F(P.occ1,'p1')+', counting every patient who needs a bed, so ward and ED corridors are clear.';box.append(res);
  // front door now
  const fd=el('div','ap-tw');const ft=el('table','ap-table');const okC=(v,good)=>v===null?'':good?'ap-ok':'ap-bad';
  ft.innerHTML="<thead><tr><th class='l'>Front door, October 2026</th><th>Now</th><th>Aim</th></tr></thead>";const fb=el('tbody');const fr=(a,v,f,aim,good)=>{const tr=el('tr');tr.append(window.apTd(a,'l',null),window.apTd(v===null?'—':F(v,f),okC(v,good),null),window.apTd(aim,'l2',null));fb.append(tr);};
  fr('Mean ambulance handover, minutes',P.amb.mean,'d1','30 or less',P.amb.mean!==null&&P.amb.mean<=30);fr('Handovers over 60 minutes',P.amb.o60,'p1','None',P.amb.o60!==null&&P.amb.o60<0.005);fr('Seen in A&E within 4 hours',P.ae.h4,'p1','82% (planning framework)',P.ae.h4!==null&&P.ae.h4>=0.82);fr('In A&E over 12 hours',P.ae.h12,'p1','Under 10%',P.ae.h12!==null&&P.ae.h12<0.10);ft.append(fb);fd.append(ft);box.append(fd);
  const lowOcc=P.occ0!==null&&P.occ0<=0.9;box.append(el('p','ap-note','These follow from the bed plan: with beds free, patients leave the ED for a ward on time and crews hand over without queueing. '+(lowOcc?'Here occupancy is already at or below 90% in the busiest month, so any shortfall above points to ED processes, staffing or site layout rather than beds.':'Where a figure stays red after beds are freed, look at ED processes, staffing and the time of day patients arrive and leave.')));
  // every ICB and trust
  if(P.level!=='Trust'){const list=fl.data.filter(r=>(P.level==='Region'?(r.level==='ICB'||r.level==='Trust'):(r.level==='Trust'&&r.icb===code))&&r.code!=='ENG');
    const h2=el('h4','',P.level==='Region'?'Every ICB and acute trust':'Every acute trust in this ICB');h2.style.margin='14px 0 4px';box.append(h2);
    const tw=el('div','ap-tw');const tb=el('table','ap-table');tb.innerHTML="<thead><tr><th class='l'>Area</th><th>Occupancy, busiest month</th><th>Beds to free or find</th><th class='l2'>Actions</th><th>Extra beds</th><th>Cost a year</th><th>Net a year</th></tr></thead>";const bd=el('tbody');
    const ord=list.sort((a,b)=>(a.level===b.level?0:a.level==='ICB'?-1:1)||(a.level==='Trust'&&b.level==='Trust'?(a.icb||'').localeCompare(b.icb||''):0));
    for(const r of ord){let Q=null;try{Q=window.apPlan90(r.code);}catch(e){}const tr=el('tr');if(r.level==='ICB')tr.className='hl';const nm=window.apTd((r.level==='Trust'?'  ':'')+r.trust,'l',null);nm.style.whiteSpace='normal';tr.append(nm);
      if(!Q){tr.append(window.apTd('—','',null),window.apTd('—','',null),window.apTd('','l2',null),window.apTd('—','',null),window.apTd('—','',null),window.apTd('—','',null));bd.append(tr);continue;}
      const acts=Q.rows.filter(x=>x.k!=='esc').map(x=>SHORT[x.k]||x.k).join(', ')||'None needed';const a=window.apTd(acts,'l2',null);a.style.whiteSpace='normal';a.style.minWidth='12em';
      tr.append(window.apTd(F(Q.occ0,'p1'),Q.occ0>0.9?'ap-bad':'ap-ok',null),window.apTd(F(Q.gap0,'n'),'',null),a,window.apTd(Q.esc?F(Q.esc,'n'):'0',Q.esc?'ap-bad':'',null),window.apTd(G(Q.cost),'',null),window.apTd(G(Q.net),Q.net<0?'ap-bad':'ap-ok',null));bd.append(tr);}
    tb.append(bd);tw.append(tb);box.append(tw);box.append(el('p','ap-note','Each line is planned on its own figures. Trust plans do not add up exactly to the ICB plan, because ICB-wide community actions are shared across trusts. Costs are a year at full effect, from the Finance assumptions in Scenario modelling; net = value of bed days freed less cost. Extra beds are costed at the escalation bed rate (£'+window.apFin.esc+' a bed day).'));}
});
window.apLvlRedraw=(old=>()=>{if(old)old();dash.draw('ap-plan90');})(window.apLvlRedraw);
})();
