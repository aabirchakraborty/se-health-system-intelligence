/* Executive summary: acute inpatient provider plan for flow and elective recovery, costs, workforce and quality. */
(function(){
'use strict';
let O={},st={who:''};
try{Object.assign(st,JSON.parse(sessionStorage.getItem('ex_hub')||'{}'));}catch(e){}
const save=()=>{try{sessionStorage.setItem('ex_hub',JSON.stringify(st));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const QN={RTK:'Ashford and St Peter’s',RXQ:'Buckinghamshire',RN7:'Dartford and Gravesham',RVV:'East Kent',RXC:'East Sussex',RDU:'Frimley',RN5:'Hampshire Hospitals',R1F:'Isle of Wight',RWF:'Maidstone and Tunbridge Wells',RPA:'Medway',RTH:'Oxford',RHU:'Portsmouth',RHW:'Royal Berkshire',RA2:'Royal Surrey',RTP:'Surrey and Sussex',RHM:'University Hospital Southampton',RYR:'UH Sussex'};
const css=`<style>.ex h2{font:700 18px system-ui,sans-serif;color:#0f2d52;margin:18px 0 6px}.ex h3{font:700 15px system-ui,sans-serif;color:#0f2d52;margin:14px 0 6px}
.ex-aims{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin:8px 0}.ex-aim{background:#0f2d52;color:#fff;border-radius:12px;padding:10px 14px}.ex-aim b{display:block;font-size:15px;margin-bottom:2px}.ex-aim span{font-size:13px;color:#dbe5f2}
.ex-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ex-t{background:#fff;border:1px solid #dfe6ef;border-radius:12px;padding:8px 10px;text-align:left;font:inherit;color:inherit;cursor:pointer;width:100%}.ex-t:hover{border-color:#0f4c9c;box-shadow:0 1px 6px rgba(15,76,156,.15)}.ex-t h4{margin:0;font:600 12.5px system-ui,sans-serif;color:#3c4757}.ex-t .v{font:700 20px/1.2 system-ui,sans-serif;color:#0f2d52}.ex-t .s{font-size:12px;color:#5f6b7a}
.ex-g{color:#1f6b3f}.ex-b{color:#a3242a}.ex-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px}.ex-p{background:#fff;border:1px solid #dfe6ef;border-radius:12px;padding:10px 12px}
.ex-tw{overflow-x:auto;border:1px solid #dfe6ef;border-radius:12px;background:#fff}.ex-tw table{border-collapse:collapse;width:100%;font:13px system-ui,sans-serif}.ex-tw th,.ex-tw td{padding:7px 9px;border-bottom:1px solid #edf1f6;text-align:right;white-space:nowrap}.ex-tw th{background:#f4f7fb;color:#0f2d52;font-weight:600}.ex-tw td:first-child,.ex-tw th:first-child{text-align:left;white-space:normal;min-width:180px}.ex-tw tr.sub td{font-weight:700;background:#fafcfe}.ex-tw tr.hd td{font-weight:700;color:#0f2d52;background:#eef3f9}
.ex-note{font-size:12.5px;color:#5f6b7a;max-width:900px;line-height:1.45}.ex-key{background:#f4f7fb;border:1px solid #dfe6ef;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.5}.ex-key ul{margin:4px 0 0;padding-left:20px}.ex-bad{background:#fbe3e4;color:#a3242a;font-weight:600}.ex-up{color:#1f6b3f;font-weight:700}.ex-dn{color:#a3242a;font-weight:700}.ex-same,.ex-na{color:#8a94a3}.ex-sel{font:14px system-ui,sans-serif;padding:6px 8px;border:1px solid #c9d6e8;border-radius:8px;margin-left:6px;max-width:100%}</style>`;
function spark(vals,c){const v=vals.map((x,i)=>[i,x]).filter(p=>p[1]!=null&&!isNaN(p[1]));if(v.length<2)return '';const W=150,H=34,xs=v.map(p=>p[0]),ys=v.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys)||1;
  const X=x=>2+(x-x0)/(x1-x0||1)*(W-4),Y=y=>H-3-(y-y0)/((y1-y0)||1)*(H-6);return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" aria-hidden="true"><path d="${v.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${c||'#0f4c9c'}" stroke-width="2"/></svg>`;}

function build(codes){const F=window.FCV.api,A=F.st().a,T=F.T,MS=F.MS,L=MS.length-1;const TK=window.TKS&&window.TKS.s;
  const R={};for(const c of codes)R[c]=F.planFor(c);
  // flow + elective forecast aggregates
  const agg={ed:MS.map(()=>0),ward:MS.map(()=>0),wl:MS.map(()=>0),in18:MS.map(()=>0),nctr:MS.map(()=>0)};
  const fyS=()=>({prov:{up:0,upF:0,staff:0,varc:0,inc:0,beds:0,corr:0,eff:0,unpaidN:0},icb:{up:0,comm:0,pay:0,within:0,above:0}});const Y={};F.FYS.forEach(f=>Y[f]=fyS());
  const wf={doc:0,nur:0,oth:0,p1:0,p2:0,p3beds:0,up:0};let u2627=0,dsf=0,turn=0,beds0=0,need=0,freed=0;
  for(const c of codes){const {t,p,r}=R[c];MS.forEach((m,i)=>{agg.ed[i]+=r.ed[i];agg.ward[i]+=r.ward[i];agg.wl[i]+=r.wl[i];agg.in18[i]+=r.wl[i]*r.p18[i];agg.nctr[i]+=t.nctr-Math.min(1,(i+1)/Math.max(1,F.idx(F.st().ctgt)+1))*p.cut*t.nctr;});
    const mix=F.mixOf(c);const cap=r.capFte;wf.doc+=cap*mix.doc;wf.nur+=cap*mix.nur;wf.oth+=cap*mix.oth;
    const fl=F.flowCost(c,p);const comm=fl.reduce((a,x)=>a+x.cost,0);const p1=fl[1].cost,p2=fl[2].cost,p3=fl[3].cost;
    const p1F=p1*1e6*A.payShare/100/A.cP1,p2F=p2*1e6*A.payShare/100/A.cP2;wf.p1+=p1F;wf.p2+=p2F;wf.p3beds+=fl[3].beds*A.addl/100;
    const provUp=A.prog+cap*A.recruit/1e6,icbUp=comm*A.mob/100+(p1F+p2F)*A.recruit/1e6;wf.up+=provUp+icbUp;wf.upF=(wf.upF||0)+A.prog+icbUp;
    // ramp of community capacity follows the bed ramp to the target date
    const ramp=f=>{const ms=MS.filter(m=>F.fy(m)===f);return ms.reduce((a,m)=>a+Math.min(1,(F.idx(m)+1)/Math.max(1,F.idx(F.st().ctgt)+1)),0)/12;};
    F.FYS.forEach((f,k)=>{const y=Y[f],d=r.fin[f];y.prov.staff+=d.staff;y.prov.varc+=d.cost-d.staff;y.prov.inc+=d.inc;y.prov.beds+=d.beds;y.prov.corr+=d.corr;y.prov.eff+=d.eff;y.icb.comm+=comm*ramp(f);y.icb.pay+=d.inc;y.icb.within+=d.within;y.icb.above+=d.above;y.prov.unpaidN+=d.unpaidN;
      if(k<2){y.prov.up+=provUp/2;y.prov.upF+=A.prog/2;y.icb.up+=icbUp/2;}});
    u2627+=r.b.u2627;dsf+=t.dsf;turn+=t.turnover;beds0+=t.beds;need+=r.need;freed+=p.cut*t.nctr+p.other*t.beds;}
  return {R,agg,Y,wf,u2627,dsf,turn,beds0,need,freed};}

function view(){const F=window.FCV&&window.FCV.api;if(!F)return '<p>Forecast not loaded.</p>';const T=F.T,MS=F.MS,L=MS.length-1,A=F.st().a,money=F.money,n0=F.n0,n1=F.n1,pc=F.pc;
  const tl=F.trusts();const who=st.who&&tl.includes(st.who)?st.who:'';const codes=who?[who]:tl;const area=O.area?O.area():'SE';const nm=who?T[who].name:F.ICBN[area];
  const B=build(codes);const TK=window.TKS&&window.TKS.s;const QD=window.QD;
  // ---- now tiles with trends
  const sumSeries=(key)=>{if(!TK||!TK[key])return [];const n=TK[key].v[codes[0]]?TK[key].v[codes[0]].length:0;return Array.from({length:n},(_,i)=>{let s=0,ok=false;for(const c of codes){const v=TK[key].v[c]&&TK[key].v[c][i];if(v!=null){s+=v;ok=true;}}return ok?s:null;});};
  const last=a=>{for(let i=a.length-1;i>=0;i--)if(a[i]!=null)return a[i];return null;};
  const cc=FCV_ccHist(codes,T);const nctr=FCV_hist(codes,T,'nctr');
  const p18=window.FC.rttMonths.map((m,j)=>{let x=0,y=0;for(const c of codes){x+=T[c].p18Hist[j]*T[c].wlHist[j];y+=T[c].wlHist[j];}return y?x/y*100:null;});const n52=sumSeries('r_52');const staff=sumSeries('r_wall');const fv=sumSeries('r_fvar');
  const lp=last(p18);const TM=window.TKS&&window.TKS.months||[];
  TILES={nm,cc:{t:'Corridor care, patients a day',m:window.FC.months.slice(window.FC.months.indexOf('2026-05'),window.FC.months.indexOf('2026-10')+1),v:cc,f:x=>n0(x),c:'#a3242a',src:'NHS England corridor care collection (emergency department over 45 minutes plus ward patients outside a bed space), daily average by month.'},
   nctr:{t:'Patients ready to leave but still in hospital, a day',m:window.FC.months,v:nctr,f:x=>n0(x),src:'NHS England acute discharge situation report, daily average by month.'},
   p18:{t:'Waiting under 18 weeks',m:window.FC.rttMonths,v:p18,f:x=>x.toFixed(1)+'%',ref:[{v:70,l:'70% target, March 2027'},{v:92,l:'92% target, March 2029'}],src:'Referral to treatment waiting times, incomplete pathways, month end.'},
   n52:{t:'Waiting over 52 weeks',m:TM,v:n52,f:x=>n0(x),src:'Referral to treatment waiting times, incomplete pathways over 52 weeks, month end.'},
   fv:{t:'Finance: variance to plan, year to date',m:TM,v:fv,f:x=>money(x),zero:1,src:'NHS England provider finance returns, quarterly year to date (restarts each April).'},
   staff:{t:'Staff in post (full-time equivalent)',m:TM,v:staff,f:x=>n0(x),src:'NHS Workforce Statistics, monthly.'}};
  const tile=(h,v,s,sp,cls,k)=>`<button type="button" class="ex-t" data-ex-tile="${k}" data-tip="${esc(h)}||${esc(TILES[k]&&TILES[k].src||'')}" aria-label="${esc(h)}: open larger chart"><h4>${h}</h4><div class="v ${cls||''}">${v}</div>${sp||''}<div class="s">${s}</div></button>`;
  const tilesF=`<div class="ex-tiles">
   ${tile('Corridor care, patients a day',n0(last(cc)),'May to October 2026',spark(cc,'#a3242a'),last(cc)>0?'ex-b':'ex-g','cc')}
   ${tile('Patients ready to leave, still in hospital',n0(last(nctr)),'a day, last 24 months',spark(nctr),'','nctr')}</div>`;
  const tilesE=`<div class="ex-tiles">
   ${tile('Waiting under 18 weeks',lp==null?'–':lp.toFixed(1)+'%','October 2026; target 92% by March 2029',spark(p18),lp>=92?'ex-g':'ex-b','p18')}
   ${tile('Waiting over 52 weeks',n0(last(n52)),'October 2026',spark(n52),'','n52')}</div>`;
  const tilesC=`<div class="ex-tiles">
   ${tile('Finance: variance to plan',money(last(fv)),'April to September 2026, year to date',spark(fv),last(fv)<-0.05?'ex-b':'','fv')}
   ${tile('Staff in post',n0(last(staff))+' FTE','September 2026',spark(staff),'','staff')}</div>`;
  // ---- forecast charts
  const hm=window.FC.months,hi0=hm.indexOf('2026-05'),hiE=hm.indexOf('2026-10');const hmm=hm.slice(hi0,hiE+1);
  const hT=hmm.map((m,k)=>{let s=0;for(const c of codes){const t=T[c];s+=((t.ccHist.ed||[])[hi0+k]||0)+((t.ccHist.ward||[])[hi0+k]||0);}return s;});
  const fT=B.agg.ed.map((x,i)=>x+B.agg.ward[i]);
  const ch1=F.chart({months:hmm.concat(MS),series:[{v:hT.concat(MS.map(()=>null)),c:'#0f4c9c'},{v:hmm.map((m,k)=>k===hmm.length-1?hT[k]:null).concat(fT),c:'#0f4c9c',dash:1}],targets:[{m:F.st().ctgt,v:0,label:'No corridor care',text:'target'}],split:hmm.length-1,fmt:v=>n0(v),aria:'Corridor care plan',lo:0});
  const rm=window.FC.rttMonths;const rh=rm.map((m,j)=>{let a=0,b=0;for(const c of codes){a+=T[c].p18Hist[j]*T[c].wlHist[j];b+=T[c].wlHist[j];}return b?a/b*100:null;});
  const fp=B.agg.in18.map((x,i)=>B.agg.wl[i]?x/B.agg.wl[i]*100:null);
  const ch2=F.chart({months:rm.concat(MS),series:[{v:rh.concat(MS.map(()=>null)),c:'#0f4c9c'},{v:rh.map((x,j)=>j===rh.length-1?x:null).concat(fp),c:'#0f4c9c',dash:1}],targets:[{m:'2027-03',v:70,label:'70% by March 2027',text:'70%'},{m:'2029-03',v:92,label:'92% by March 2029',text:'92%'}],split:rh.length-1,fmt:v=>v+'%',aria:'18-week plan',lo:40,hiCap:100,hiMin:95,step:10});
  const zi=(()=>{let z=-1;for(let i=L;i>=0;i--){if(fT[i]>0.5)break;z=i;}return z>=0?MS[z]:null;})();
  const Q=['2027-03','2027-06','2027-09','2027-12','2028-03','2028-09','2029-03'];
  const msT=rows=>`<div class="ex-tw"><table><thead><tr><th scope="col">Milestone</th>${Q.map(m=>`<th>${F.lab(m)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const msF=msT(`<tr><td>Patients ready to leave, a day</td>${Q.map(m=>`<td>${n0(B.agg.nctr[F.idx(m)])}</td>`).join('')}</tr>
   <tr><td>Corridor care, patients a day</td>${Q.map(m=>`<td>${n0(fT[F.idx(m)])}</td>`).join('')}</tr>`);
  const msE=msT(`<tr><td>Waiting list</td>${Q.map(m=>`<td>${n0(B.agg.wl[F.idx(m)])}</td>`).join('')}</tr>
   <tr><td>Waiting under 18 weeks</td>${Q.map(m=>`<td>${fp[F.idx(m)].toFixed(0)}%</td>`).join('')}</tr>`);
  // ---- costs and savings
  const FYS=F.FYS,Y=B.Y;const row=(l,f,cls)=>`<tr class="${cls||''}"><td>${l}</td>${FYS.map(y=>`<td>${money(f(Y[y]))}</td>`).join('')}</tr>`;
  const provNet=y=>-y.prov.upF+y.prov.beds+y.prov.corr;const icbNet=y=>-y.icb.up-y.icb.comm;
  const costs=`<div class="ex-tw"><table><thead><tr><th scope="col">£m (− cost, + saving)</th>${FYS.map(y=>`<th>${y}</th>`).join('')}</tr></thead><tbody>
   <tr class="hd"><td colspan="4">Provider${codes.length>1?'s':''}</td></tr>
   ${row('Up-front: flow improvement programme',y=>-y.prov.upF)}
   ${row('Saving: beds closed once flow improves',y=>y.prov.beds)}
   ${row('Saving: extra staffing for corridor care no longer needed',y=>y.prov.corr)}
   ${row('Provider net effect',provNet,'sub')}
   <tr class="hd"><td colspan="4">ICB${codes.length>1||!who?'s':''}</td></tr>
   ${row('Up-front: mobilising community capacity and recruitment',y=>-y.icb.up)}
   ${row('Community capacity for discharge (home support, rehab beds, care homes)',y=>-y.icb.comm)}
   ${row('ICB net effect',icbNet,'sub')}
   ${row('System net effect (provider + ICB)',y=>provNet(y)+icbNet(y),'sub')}</tbody></table></div>`;
  // ---- workforce
  const W=B.wf;const cP=(f,c)=>f*c*(1+A.nonpay/100)/1e6;
  const wrow=(l,f,cost,who2)=>`<tr><td>${l}</td><td>${who2}</td><td>${n0(f)}</td><td>${money(-cost).replace('−','')}</td><td>${money(-f*A.recruit/1e6).replace('−','')}</td></tr>`;
  const wft=`<div class="ex-tw"><table><thead><tr><th scope="col">Staff group</th><th>Employer</th><th>Added FTE by March 2029</th><th>Cost a year at March 2029</th><th>One-off recruitment</th></tr></thead><tbody>
   ${wrow('Home support and reablement workers (P1)',W.p1,W.p1*A.cP1/(A.payShare/100)/1e6,'Council or community provider')}${wrow('Community rehab staff (P2 beds)',W.p2,W.p2*A.cP2/(A.payShare/100)/1e6,'Community provider')}
   <tr><td>Care home placements (P3)</td><td>Purchased by council and ICB</td><td>${n0(W.p3beds)} beds</td><td colspan="2">in the community capacity cost above</td></tr>
   <tr class="sub"><td>All added community staff</td><td></td><td>${n0(W.p1+W.p2)}</td><td></td><td></td></tr></tbody></table></div>`;
  // ---- quality
  const QP=window.QPREV;const shmiPrev=c=>{const h=(QD.hist||[]).filter(x=>x.t===c);return h.length>1?h[h.length-2].v:null;};
  // arrow against the previous assessment: green if better, red if worse; hi=true when higher is better
  const arr=(now,prev,hi)=>{if(now==null||prev==null)return '<span class="ex-na" title="No earlier figure held">·</span>';const d=now-prev;if(Math.abs(d)<1e-9)return '<span class="ex-same" title="No change from previous">→</span>';const up=d>0,good=hi?up:!up;return `<span class="${good?'ex-up':'ex-dn'}" title="${good?'Better':'Worse'} than previous (${typeof prev==='number'?(Math.abs(prev)<5?prev.toFixed(2):prev.toFixed(1)):prev})">${up?'▲':'▼'}</span>`;};
  const cell=(txt,bad,a)=>`<td class="${bad?'ex-bad':''}">${txt} ${a||''}</td>`;
  const eF=QP&&QP.fds.ENG&&QP.fds.ENG[1],e6=QP&&QP.c62.ENG&&QP.c62.ENG[1],eFFT=(QD.fft||[]).find(x=>x.id==='inpatient');
  const qrow=c=>{if(!QD)return '';const s=QD.shmi&&QD.shmi[c],cq=(QD.cqc||[]).find(x=>x.code===c);
    const ff=eFFT&&eFFT.v[c];const ss=(QD.ssnap||[]).filter(x=>x.t===c);const hf=(QD.nhfd||[]).filter(x=>x.t===c);
    const soft=(QD.soft||[]).filter(x=>x.t===c);const band=s?['','higher than expected','as expected','lower than expected'][s.band]||'':'';
    const fd=QP&&QP.fds[c],c6=QP&&QP.c62[c];const ssS=ss.length?ss.reduce((a,x)=>a+x.score,0)/ss.length:null;const hfE=hf.length?hf.reduce((a,x)=>a+x.early*x.n,0)/hf.reduce((a,x)=>a+x.n,0):null;
    const cqBad=cq&&/requires|inadequate/i.test(cq.overall);
    return `<tr><td>${esc(QN[c]||c)}</td>${cell(s?s.v.toFixed(2)+' ('+band+')':'–',s&&s.v>1,s?arr(s.v,shmiPrev(c),false):'')}${cell(cq?esc(cq.overall||'Not rated overall')+' ('+esc(cq.published.replace(/^\d+ /,''))+')':'–',cqBad,cq?arr(null,null):'')}${cell(fd&&fd[1]!=null?fd[1].toFixed(0)+'%':'–',fd&&eF!=null&&fd[1]<eF,fd?arr(fd[1],fd[0],true):'')}${cell(c6&&c6[1]!=null?c6[1].toFixed(0)+'%':'–',c6&&e6!=null&&c6[1]<e6,c6?arr(c6[1],c6[0],true):'')}${cell(ff?ff.pos+'%':'–',ff&&eFFT&&ff.pos<eFFT.eng,ff?arr(null,null):'')}${cell(ss.length?ss.map(x=>x.lvl).join(', ')+' ('+Math.round(ssS)+')':'–',ssS!=null&&ssS<45.1,ss.length?arr(null,null):'')}${cell(hfE!=null?Math.round(hfE)+'%':'–',hfE!=null&&hfE<58,hfE!=null?arr(null,null):'')}<td>${soft.length}</td></tr>`;};
  const qual=QD?`<div class="ex-tw"><table><thead><tr><th scope="col">Trust</th><th>Mortality (SHMI)</th><th>CQC overall (inspected)</th><th>Cancer: diagnosis within 28 days</th><th>Cancer: treated within 62 days</th><th>Inpatients who would recommend</th><th>Stroke (SSNAP level, score)</th><th>Hip fracture surgery on day of or after admission</th><th>Concerns logged</th></tr></thead><tbody>${codes.map(qrow).join('')}
   <tr class="sub"><td>England</td><td>1.00</td><td>Good or better</td><td>${eF!=null?eF.toFixed(0)+'%':'–'}</td><td>${e6!=null?e6.toFixed(0)+'%':'–'}</td><td>${eFFT?eFFT.eng+'%':'–'}</td><td>median score 45</td><td>58%</td><td></td></tr></tbody></table></div>
   <p class="ex-note"><span class="ex-bad" style="padding:1px 5px;border-radius:4px">Red</span> = worse than England (SHMI above 1.00; CQC requires improvement or inadequate; stroke score below the national median of 45.1; hip fracture surgery below the national 58%). Arrows compare with the previous assessment: <span class="ex-up">▲▼</span> better, <span class="ex-dn">▲▼</span> worse, → no change, · no earlier figure held. Previous figures are held for SHMI (previous 12-month period, to January 2026) and cancer (September 2026, against October 2026). CQC, Friends and Family Test, SSNAP and hip fracture figures have no earlier assessment in the app yet.</p>`:'';
  const qReds=c=>{if(!QD)return null;let r=0,n=0;const s=QD.shmi&&QD.shmi[c];if(s){n++;if(s.v>1)r++;}const cq=(QD.cqc||[]).find(x=>x.code===c);if(cq&&cq.overall){n++;if(/requires|inadequate/i.test(cq.overall))r++;}
    const fd=QP&&QP.fds[c],c6=QP&&QP.c62[c];if(fd&&fd[1]!=null&&eF!=null){n++;if(fd[1]<eF)r++;}if(c6&&c6[1]!=null&&e6!=null){n++;if(c6[1]<e6)r++;}const ff=eFFT&&eFFT.v[c];if(ff){n++;if(ff.pos<eFFT.eng)r++;}
    const ss=(QD.ssnap||[]).filter(x=>x.t===c);if(ss.length){n++;if(ss.reduce((a,x)=>a+x.score,0)/ss.length<45.1)r++;}const hf=(QD.nhfd||[]).filter(x=>x.t===c);if(hf.length){n++;if(hf.reduce((a,x)=>a+x.early*x.n,0)/hf.reduce((a,x)=>a+x.n,0)<58)r++;}return {r,n,shmi:s?s.v:null};};
  // ---- the plan to fix flow (90% occupancy, no corridor care)
  const PL=window.PLAN90||{};const pcode=who||(area==='SE'?'SE':area);const P=PL[pcode];const G=v=>v==null||isNaN(v)?'–':(v<0?'−':'')+'£'+(Math.abs(v)/1e6).toFixed(1)+'m';
  const planT=P?`<div class="ex-tw"><table><thead><tr><th scope="col">Action</th><th>Beds a day</th><th>Cost a year</th><th>Net for the system a year</th><th>Feasibility</th><th>Owner</th></tr></thead><tbody>
   ${P.rows.slice().sort((a,b)=>(a.k==='esc')-(b.k==='esc')||b.beds-a.beds).map(r=>`<tr><td style="white-space:normal;min-width:16em">${esc(r.label)}</td><td>${n0(r.beds)}</td><td>${G(r.cost)}</td><td class="${r.net<0?'ex-b':'ex-g'}">${G(r.net)}</td><td style="white-space:normal">${r.feas?esc(r.feas[0]+' · '+r.feas[1]):''}</td><td style="white-space:normal">${esc(r.owner)}</td></tr>`).join('')}
   <tr class="sub"><td>Plan total</td><td>${n0(P.rows.reduce((a,r)=>a+r.beds,0))}</td><td>${G(P.cost)}</td><td>${G(P.net)}</td><td></td><td></td></tr>
   <tr><td style="white-space:normal">Operating rule: every freed bed takes a patient out of the ED (protected admission beds; a ward within an hour of the decision to admit)</td><td>–</td><td>£0.0m</td><td>–</td><td>High · 1 to 3 months</td><td>Acute trust</td></tr></tbody></table></div>`:'<p class="ex-note">Plan not available.</p>';
  const val=P?P.cost+P.net:0;
  const moneyT=P?`<div class="ex-tw"><table><thead><tr><th scope="col">£m a year, at full effect</th><th>Plan</th></tr></thead><tbody>
   <tr><td>Cost of the actions (care packages, rehab beds, community response, virtual wards, staff time, extra beds)</td><td>${G(-P.cost)}</td></tr>
   <tr><td>Value of the bed days freed (at £562 a bed day)</td><td>${G(val)}</td></tr>
   <tr><td>of which cash-releasing if beds are closed or not opened (30% assumption)</td><td>${G(val*0.3)}</td></tr>
   <tr class="sub"><td>Net for the system (value less cost)</td><td>${G(P.net)}</td></tr>
   <tr class="sub"><td>Net cash (cash-releasing value less cost)</td><td class="${val*0.3-P.cost<0?'ex-b':'ex-g'}">${G(val*0.3-P.cost)}</td></tr></tbody></table></div>`:'';
  const icbPlans=(!who&&area==='SE')?`<h3>The same aim, ICB by ICB</h3><div class="ex-tw"><table><thead><tr><th scope="col">ICB</th><th>Busiest month occupancy, all patients needing a bed</th><th>Beds to free or find</th><th>Actions</th><th>Extra beds</th><th>Cost a year</th><th>Net a year</th></tr></thead><tbody>${['QRL','QKS','S9B9J','S0E4D'].map(k=>{const q=PL[k];return q?`<tr><td>${esc(q.name)}</td><td>${pc(q.occ0,1)}</td><td>${n0(q.gap)}</td><td>${q.rows.filter(r=>r.k!=='esc').length}</td><td>${n0(q.esc)}</td><td>${G(q.cost)}</td><td>${G(q.net)}</td></tr>`:'';}).join('')}</tbody></table></div>`:'';
  // ---- top and bottom three
  const tN=tl.length,kk=Math.min(3,Math.floor(tN/2));const WA=window.WFC&&window.WFC.api;
  const fr0=tl.map(c=>({c,v:PL[c]?PL[c].occ0:null,cc:PL[c]&&PL[c].gaBeds?(PL[c].ccED+(PL[c].ccWard||0))/PL[c].gaBeds*100:null,nc:PL[c]&&PL[c].gaBeds?PL[c].nctr/PL[c].gaBeds:null})).filter(x=>x.v!=null&&x.cc!=null&&x.nc!=null);
  const rk=k=>{const o=fr0.slice().sort((a,b)=>a[k]-b[k]);o.forEach((x,i)=>x['r_'+k]=i);};rk('v');rk('cc');rk('nc');fr0.forEach(x=>x.score=(x.r_v+x.r_cc+x.r_nc)/3);const flowRank=fr0.sort((a,b)=>a.score-b.score);
  const qRank=tl.map(c=>({c,q:qReds(c)})).filter(x=>x.q&&x.q.n).sort((a,b)=>a.q.r-b.q.r||(a.q.shmi||1)-(b.q.shmi||1));
  let wRank=[];if(WA){const TA=WA.tertAvg();const dgh=WA.SE17.filter(o=>!WA.FOCUS.includes(o)).map(WA.trow);const med=WA.median(dgh.map(r=>r.perFce));wRank=tl.map(c=>{const r=WA.trow(c);const ref=WA.FOCUS.includes(c)?TA.perFce:med;return {c,v:r.perFce&&ref?r.perFce/ref-1:null,p:r.perFce,ref:WA.FOCUS.includes(c)?'tertiary average':'South East median'};}).filter(x=>x.v!=null).sort((a,b)=>a.v-b.v);}
  const nmT=c=>esc(QN[c]||c);
  const box=(t,best,worst,fmt,note)=>`<div class="ex-p"><h3 style="margin-top:0">${t}</h3><div style="font-size:13px;line-height:1.5"><b class="ex-g">Top ${best.length}</b><ol style="margin:2px 0 6px;padding-left:20px">${best.map(x=>`<li>${nmT(x.c)}: ${fmt(x)}</li>`).join('')}</ol><b class="ex-b">Bottom ${worst.length}</b><ol style="margin:2px 0 0;padding-left:20px">${worst.map(x=>`<li>${nmT(x.c)}: ${fmt(x)}</li>`).join('')}</ol></div><p class="ex-note" style="margin:6px 0 0">${note}</p></div>`;
  const tb=kk>0?`<div class="ex-row">${box('Flow',flowRank.slice(0,kk),flowRank.slice(-kk).reverse(),x=>`${x.cc.toFixed(1)} corridor patients per 100 beds; ${pc(x.nc,0)} of beds held by patients ready to leave; ${pc(x.v,0)} of beds needed in the busiest month`,'Ranked on three measures equally: corridor care per 100 beds (October 2026), share of beds held by patients ready to leave, and patients needing a bed in the busiest month of a bad flu winter as a share of beds open.')}
   ${box('Quality',qRank.slice(0,kk),qRank.slice(-kk).reverse(),x=>`${x.q.r} of ${x.q.n} measures worse than England${x.q.shmi!=null?'; SHMI '+x.q.shmi.toFixed(2):''}`,'Ranked by the number of measures in the quality table worse than England, then by SHMI.')}
   ${wRank.length?box('Workforce against activity',wRank.slice(0,kk),wRank.slice(-kk).reverse(),x=>`£${Math.round(x.p).toLocaleString('en-GB')} pay cost an episode (${x.v>=0?'+':'−'}${Math.abs(Math.round(x.v*100))}% against the ${x.ref})`,'Estimated pay cost per admitted episode against the South East median for district hospitals, and against other English tertiary centres for Oxford and Southampton.'):''}</div>
   <p class="ex-note">Rankings use published data and simple rules; they are prompts for questions, not league tables. Small differences are not meaningful.</p>`:'';
  // ---- workforce against activity tables
  let wfT='',tertT='';if(WA){const ICBS=[['QRL','Hampshire and Isle of Wight'],['QKS','Kent and Medway'],['S9B9J','Surrey and Sussex'],['S0E4D','Thames Valley']].filter(([k])=>area==='SE'||k===area);const TA=WA.tertAvg();const dgh=WA.SE17.filter(o=>!WA.FOCUS.includes(o)).map(WA.trow);const med=WA.median(dgh.map(r=>r.perFce));
    const ICBOF=window.TKS&&window.TKS.icb||{};const icbOf=c=>(window.RESX&&window.RESX.x[c]&&window.RESX.x[c].icb)||ICBOF[c];
    const row=(r,lab,cls,ref,refL)=>`<tr class="${cls||''}"><td>${lab}</td><td>${WA.n0(r.all)}</td><td>${WA.n0(r.doc)}</td><td>${WA.n0(r.nur)}</td><td>${WA.m1(r.cost)}</td><td>${WA.n0(r.fce)}</td><td>${WA.n1(r.staffK)}</td><td>${WA.gbp(r.perFce)}</td><td class="${ref&&r.perFce>ref*1.1?'ex-b':ref&&r.perFce<ref*0.9?'ex-g':''}">${ref?WA.pct(r.perFce,ref)+' <span class="ex-note">'+refL+'</span>':''}</td></tr>`;
    let body='';const tot={all:0,doc:0,nur:0,cost:0,fce:0};
    for(const [k,lab] of ICBS){const R=WA.SE17.filter(c=>icbOf(c)===k).map(WA.trow);const s={all:0,doc:0,nur:0,cost:0,fce:0};R.forEach(r=>{for(const x in s)s[x]+=r[x]||0;});for(const x in tot)tot[x]+=s[x];s.staffK=s.all/s.fce*1000;s.perFce=s.cost/s.fce;
      body+=row(s,'<b>'+esc(lab)+' ICB</b>','sub',null,'')+R.map(r=>WA.FOCUS.includes(r.o)?row(r,'&nbsp;&nbsp;'+nmT(r.o)+' (tertiary)','',TA.perFce,'v tertiary avg'):row(r,'&nbsp;&nbsp;'+nmT(r.o),'',med,'v SE median')).join('');}
    tot.staffK=tot.all/tot.fce*1000;tot.perFce=tot.cost/tot.fce;
    wfT=`<div class="ex-tw"><table><thead><tr><th scope="col">ICB and acute trust</th><th>Staff in post (FTE)</th><th>Doctors</th><th>Nurses</th><th>Estimated pay cost a year</th><th>Episodes 2025-26</th><th>Staff per 1,000 episodes</th><th>Pay cost per episode</th><th>Against comparator</th></tr></thead><tbody>${body}${area==='SE'?row(tot,'<b>South East, 17 acute trusts</b>','sub',null,''):''}</tbody></table></div>`;
    const tv=WA&&window.WFC.tertTable?window.WFC.tertTable():'';tertT=tv.replace(/<h3>[^<]*<\/h3>/,'');}
  const softList=who&&QD?(QD.soft||[]).filter(x=>x.t===who).sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,3):[];
  // ---- key points
  const pts=[];
  if(P){const top=P.rows.filter(r=>r.k!=='esc').sort((a,b)=>b.beds-a.beds).slice(0,3);
    pts.push(`Corridor care: ${n0(last(cc))} patients a day in October 2026. To reach 90% occupancy with no corridor care in the busiest month (${esc(P.month)}, bad flu winter), about ${n0(P.gap)} beds must be freed or found: ${pc(P.occ0,1)} of beds are needed then, against a 90% aim.`);
    pts.push(`The plan: ${P.rows.filter(r=>r.k!=='esc').length} actions${P.esc?` and ${n0(P.esc)} extra beds`:''}, led by: ${top.map(r=>esc(r.label.replace(/ \(.*\)$/,''))+' ('+n0(r.beds)+' beds)').join('; ')}.`);
    pts.push(`Money: the actions cost about ${G(P.cost)} a year; the bed days freed are worth about ${G(val)} a year (${G(P.net)} net for the system). Only part of that value is cash: if 30% is released, the net cash position is ${G(val*0.3-P.cost)}.`);}
  pts.push(`These are model plans from published data. Each ICB and provider will need a bespoke plan built with local data: who owns each action, when, and at what cost.`);
  if(qRank.length){const hi=qRank.filter(x=>x.q.shmi!=null&&QD.shmi[x.c]&&QD.shmi[x.c].band===1);pts.push(`Quality: ${hi.length?hi.map(x=>nmT(x.c)).join(', ')+' '+(hi.length>1?'have':'has')+' higher-than-expected mortality (SHMI). ':''}See the quality table and the top and bottom three below.`);}
  const tsel=`<label style="font-size:13px;color:#3c4757">Provider<select class="ex-sel" data-ex-who aria-label="Provider"><option value="">${esc(F.ICBN[area])}: all acute trusts${area==='SE'?'':' (ICB view)'}</option>${tl.map(c=>`<option value="${c}" ${c===who?'selected':''}>${esc(T[c].name)}</option>`).join('')}</select></label>`;
  return css+`<div class="ex">${tsel}
  <h2>${esc(nm)}: plan for acute inpatient care</h2>
  <div class="ex-aims"><div class="ex-aim"><b>Right place, right care, on time</b><span>No corridor care and occupancy at 90% or below by December 2027, with ambulance handovers and 4- and 12-hour waits no longer held up by a lack of beds.</span></div></div>
  <div class="ex-key"><b>Key points</b><ul>${pts.map(p=>`<li>${p}</li>`).join('')}</ul></div>
  <h2>Flow: where things stand</h2>${tilesF}
  <h3>Corridor care: history and trajectory</h3><div class="ex-row"><div class="ex-p">${ch1}</div></div>${msF}
  <h2>The plan to reach zero corridor care and 90% occupancy</h2>
  <div class="ex-key" style="border-color:#e2c27a;background:#fdf8ec">${P?`<b>${esc(P.name)}, busiest month ${esc(P.month)}:</b> about ${n0(P.need)} patients need a bed against ${n0(P.beds)} open (${pc(P.occ0,1)}). Freeing or finding ${n0(P.gap)} beds brings this to 90%.`:''} The actions below are chosen by the model from published data, highest feasibility first and then largest effect. <b>Plans will be bespoke for each ICB and provider</b>: these show the scale and mix of change needed, not an agreed plan. Each trust’s and ICB’s own version is in Flow, Current position, Where to focus the improvement plan.</div>
  ${planT}${icbPlans}
  <h3>What the plan costs and saves</h3>${moneyT}
  <p class="ex-note">Costs and values are a year at full effect, from the Flow tab’s finance assumptions: home care and care homes at DHSC adult social care unit costs, rehab beds at £400 a day, staff time at £60 a bed day freed, urgent community response and virtual wards at their unit costs, extra beds at the escalation rate. A bed day freed is valued at £562; it becomes cash only if beds are closed or not opened. Ambulance handovers and 4- and 12-hour waits are expected to improve as exit block goes; where they do not, the cause is in the ED (processes, staffing, layout).</p>
  <h2>Top and bottom three</h2>${tb}
  <h2>Workforce against activity</h2>${wfT}
  <p class="ex-note">Estimated pay cost (doctors at each trust’s grade mix on 2026/27 scales; nurses £56,000; other staff £40,000, all with employer costs) against admitted episodes (HES 2025-26). District hospitals are compared with the South East median; Oxford and Southampton with the other English tertiary centres. Staff in post leaves out bank and agency staff, and admitted episodes leave out outpatients, A&E and community work: read with the caveats on the Workforce tab.</p>
  <h3>English tertiary centres</h3>${tertT}
  <h2>Trust context</h2>${tilesC}
  <h2>Quality</h2>${qual}${softList.length?`<div class="ex-key" style="margin-top:8px"><b>Latest concerns logged</b><ul>${softList.map(x=>`<li>${esc(x.date)}: ${esc(x.title)}</li>`).join('')}</ul></div>`:''}
  <p class="ex-note">Quality figures as in the Quality tab: SHMI August 2025 to July 2026; CQC ratings as last inspected; cancer waiting times October 2026; inpatient Friends and Family Test; SSNAP; National Hip Fracture Database. Concerns logged are regulator, inquest and media items held in the Quality tab.</p></div>`;}
// history helpers from the forecast data
function FCV_ccHist(codes,T){const m=window.FC.months,a=m.indexOf('2026-05'),b=m.indexOf('2026-10');const out=[];for(let i=a;i<=b;i++){let s=0;for(const c of codes){const t=T[c];s+=((t.ccHist.ed||[])[i]||0)+((t.ccHist.ward||[])[i]||0);}out.push(s);}return out;}
function FCV_hist(codes,T,k){const n=window.FC.months.length;const out=[];for(let i=0;i<n;i++){let s=0,ok=false;for(const c of codes){const v=(T[c].ccHist[k]||[])[i];if(v!=null){s+=v;ok=true;}}out.push(ok?s:null);}return out;}

let TILES=null;
const MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function big(d){const pts=d.m.map((m,i)=>[m,d.v[i]]).filter(p=>p[1]!=null&&!isNaN(p[1]));if(pts.length<2)return '<p>Not enough data to draw.</p>';
  const W=680,H=320,l=70,r=24,t=20,b=46;const vals=pts.map(p=>p[1]).concat((d.ref||[]).map(x=>x.v)).concat(d.zero?[0]:[]);let lo=Math.min(...vals),hi=Math.max(...vals);const pad=(hi-lo)*0.08||1;lo-=pad;hi+=pad;
  const step=(()=>{const x=(hi-lo)/5,p=Math.pow(10,Math.floor(Math.log10(x))),f=x/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p;})();lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const n=d.m.length,X=i=>l+i*(W-l-r)/Math.max(1,n-1),Y=v=>t+(hi-v)/(hi-lo)*(H-t-b);let g='';
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<1e-9&&d.zero?'#9aa7b8':'#edf1f6'}"/><text x="${l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="#5f6b7a">${d.f(v)}</text>`;
  const every=n>18?3:1;d.m.forEach((m,i)=>{if(i%every===0||i===n-1)g+=`<line x1="${X(i)}" x2="${X(i)}" y1="${H-b}" y2="${H-b+4}" stroke="#9aa7b8"/><text x="${X(i)}" y="${H-b+18}" text-anchor="middle" font-size="11.5" fill="#5f6b7a">${MN[+m.slice(5)-1]}</text>${(i===0||m.endsWith('-01'))?`<text x="${X(i)}" y="${H-b+33}" text-anchor="middle" font-size="11.5" fill="#5f6b7a">${m.slice(0,4)}</text>`:''}`;});
  (d.ref||[]).forEach(x=>{if(x.v>=lo&&x.v<=hi)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(x.v)}" y2="${Y(x.v)}" stroke="#b4232a" stroke-dasharray="5 4"/><text x="${W-r}" y="${Y(x.v)-5}" text-anchor="end" font-size="11.5" fill="#b4232a">${esc(x.l)}</text>`;});
  const idx=m=>d.m.indexOf(m);let path='';pts.forEach((p,k)=>{path+=(k?'L':'M')+X(idx(p[0])).toFixed(1)+' '+Y(p[1]).toFixed(1);});
  g+=`<path d="${path}" fill="none" stroke="${d.c||'#0f4c9c'}" stroke-width="2.5"/>`;
  pts.forEach(p=>{g+=`<circle cx="${X(idx(p[0]))}" cy="${Y(p[1])}" r="3.5" fill="${d.c||'#0f4c9c'}"><title>${MN[+p[0].slice(5)-1]} ${p[0].slice(0,4)}: ${d.f(p[1])}</title></circle>`;});
  const lp=pts[pts.length-1],fp=pts[0],mx=pts.reduce((a,p)=>p[1]>a[1]?p:a),mn=pts.reduce((a,p)=>p[1]<a[1]?p:a);
  g+=`<text x="${X(idx(lp[0]))-6}" y="${Y(lp[1])-10}" text-anchor="end" font-size="13" font-weight="700" fill="#0f2d52">${d.f(lp[1])}</text>`;
  const lab=p=>MN[+p[0].slice(5)-1]+' '+p[0].slice(0,4);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(d.t)}">${g}</svg>
   <p style="font-size:13px;color:#3c4757;margin:6px 0">${lab(fp)}: <b>${d.f(fp[1])}</b> · latest ${lab(lp)}: <b>${d.f(lp[1])}</b> · highest ${lab(mx)}: ${d.f(mx[1])} · lowest ${lab(mn)}: ${d.f(mn[1])}. Hover or tap a point for its value.</p>
   <p style="font-size:12px;color:#5f6b7a;margin:0">${esc(d.src)}</p>`;}
function openTile(k){const d=TILES&&TILES[k];if(!d)return;closeTile();const o=document.createElement('div');o.id='ex-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',d.t);
  o.style.cssText='position:fixed;inset:0;background:rgba(15,45,82,.35);display:flex;align-items:center;justify-content:center;z-index:50;padding:12px';
  o.innerHTML=`<div style="background:#fff;border-radius:14px;max-width:760px;width:100%;max-height:92vh;overflow:auto;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.2)"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px"><div><div style="font:700 16px system-ui,sans-serif;color:#0f2d52">${esc(d.t)}</div><div style="font-size:13px;color:#5f6b7a">${esc(TILES.nm)}</div></div><button type="button" data-ex-close style="border:1px solid #c9d6e8;background:#fff;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:34px">Close</button></div>${big(d)}</div>`;
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-ex-close]'))closeTile();});document.body.appendChild(o);o.querySelector('[data-ex-close]').focus();}
function closeTile(){const o=document.getElementById('ex-ov');if(o)o.remove();}
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeTile();});
function click(e){if(e.target.closest('[data-ex-planclear]')){window.FCV.api.setPP({});setTimeout(O.rerender,0);return true;}const b=e.target.closest('[data-ex-tile]');if(!b)return false;openTile(b.dataset.exTile);return true;}

function change(e){const t=e.target;if(t.matches('[data-ex-plan]')){const f=t.files&&t.files[0];if(!f)return true;f.text().then(txt=>{const L=txt.trim().split(/\r?\n/);const h=L[0].toLowerCase().split(',').map(x=>x.trim());const io=h.indexOf('org_code'),ip=h.indexOf('activity_vs_plan_pct');const o={};L.slice(1).forEach(l=>{const v=l.split(',');const c=(v[io]||'').trim().toUpperCase(),n=parseFloat(v[ip]);if(c&&n>0)o[c]=n;});window.FCV.api.setPP(o);setTimeout(O.rerender,0);});return true;}
  if(!t.matches('[data-ex-who]'))return false;st.who=t.value;save();setTimeout(O.rerender,0);return true;}
window.EXV={init(o){O=o;},view,change,click};
})();
