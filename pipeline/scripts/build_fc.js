const fs=require('fs');global.window={};
eval(fs.readFileSync('/home/claude/hub/flow/data.js','utf8'));
const C=window.apCSV;
const rows=t=>{const L=t.trim().split('\n');const h=L[0].split(',');return L.slice(1).map(l=>{const v=l.split(',');const o={};h.forEach((k,i)=>o[k]=v[i]);return o;});};
const flow=rows(C.flow), et=rows(C.england_trusts);
// national slope as in flow app
const pts=et.map(r=>({b:+r.ga_avail,x:+r.nctr,y:+r.cc_ed})).filter(p=>p.b>0&&p.x>0&&!isNaN(p.y)).map(p=>({x:p.x/p.b,y:p.y/p.b}));
const m=pts.length,mx=pts.reduce((a,p)=>a+p.x,0)/m,my=pts.reduce((a,p)=>a+p.y,0)/m;let sxy=0,sxx=0,syy=0;for(const p of pts){sxy+=(p.x-mx)*(p.y-my);sxx+=(p.x-mx)**2;syy+=(p.y-my)**2;}
const slope=sxy/sxx, r=sxy/Math.sqrt(sxx*syy);
// flow series
window.TKS=null;eval(fs.readFileSync('/home/claude/hub/flow/series.js','utf8'));const FT=window.TKS;
// res series
window.TKS=null;eval(fs.readFileSync('/home/claude/hub/series_base.js','utf8'));eval(fs.readFileSync('/home/claude/hub/series_res.js','utf8'));const RT=window.TKS,RX=window.RESX;
const last=a=>{if(!a)return null;for(let i=a.length-1;i>=0;i--)if(a[i]!=null)return a[i];return null;};
// rtt lines
const R={};for(const l of fs.readFileSync('/home/claude/res/raw/rtt_lines.txt','utf8').trim().split('\n')){const [o,k,v]=l.split('|');(R[o]=R[o]||{})[k]=v.split(',').map(x=>x===''?null:+x);}
const codes=['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR'];
const T={};
for(const c of codes){const f=flow.find(x=>x.code===c);const x=RX.x[c];
 const nc=FT.s.nctr.v[c]||[];const nL=last(nc);const nY=nc.length>=13?nc[nc.length-13]:null;
 // nctr yoy using 3-month means
 const mean=a=>{a=a.filter(v=>v!=null);return a.length?a.reduce((s,v)=>s+v,0)/a.length:null;};
 const n3=mean(nc.slice(-3)),n3y=mean(nc.slice(-15,-12));
 const rr=R[c];const n=rr.wl.length;
 const s12=mean(rr.stops.slice(-12)),p12=mean(rr.newp.slice(-12)),s12y=mean(rr.stops.slice(-24,-12)),p12y=mean(rr.newp.slice(-24,-12));
 const dwl=(rr.wl[n-1]-rr.wl[n-13])/12; const other=p12-s12-dwl; // other removals per month
 T[c]={name:RT.names[c]||f.trust,icb:f.icb,
  ccED:+f.corridor_ed,ccWard:+f.corridor_ward,beds:+f.ga_beds,occ:+f.ga_occupied,nctr:+f.nctr,ae12:+f.ae_12h,
  ccHist:{ed:FT.s.ccED.v[c],ward:FT.s.ccWard.v[c],nctr:nc},nctrYoY:(n3&&n3y)?n3/n3y-1:0,
  wl:rr.wl[n-1],in18:rr.in18[n-1],n52:rr.n52[n-1],stops:s12,newp:p12,other:Math.max(0,other),stopsYoY:s12/s12y-1,refYoY:p12/p12y-1,
  wlHist:rr.wl,p18Hist:rr.in18.map((v,i)=>v/rr.wl[i]),
  turnover:x.turnover,dsf:x.dsf||0,ytd:last(RT.s.r_fact.v[c]),effPlan:x.eff_plan,effPct:last(RT.s.r_feff.v[c]),out2526:x.out2526,
  fte:last(RT.s.r_wall.v[c]),
  dl:[+f.avg_delay_p0,+f.avg_delay_p1,+f.avg_delay_p2,+f.avg_delay_p3].map(v=>isNaN(v)?null:v),np:[+f.patients_p0,+f.patients_p1,+f.patients_p2,+f.patients_p3].map(v=>isNaN(v)?0:v),
  rs:{hosp:+f.r_hosp,hub:+f.r_hub,p1:+f.r_p1,p2:+f.r_p2,p3:+f.r_p3,other:+f.r_cap_other},ae4:+f.ae_4h,hand:f.handover_mean_min===''?null:+f.handover_mean_min,
  relcost:x.relcost,agency:x.agency,bank:x.bank,sick:last(RT.s.r_sick.v[c]),n52:rr.n52[n-1],effPlanM:x.eff_plan};
}
// logistic fit of p18 on ln(wl/stops)
let X=[],Y=[];for(const c of codes){const rr=R[c];for(let i=12;i<rr.wl.length;i++){const s=(rr.stops.slice(i-11,i+1).reduce((a,b)=>a+b,0)/12);const p=rr.in18[i]/rr.wl[i];X.push(Math.log(rr.wl[i]/s));Y.push(Math.log(p/(1-p)));}}
const n=X.length,xm=X.reduce((a,b)=>a+b)/n,ym=Y.reduce((a,b)=>a+b)/n;let a1=0,a2=0,a3=0;for(let i=0;i<n;i++){a1+=(X[i]-xm)*(Y[i]-ym);a2+=(X[i]-xm)**2;a3+=(Y[i]-ym)**2;}
const b=a1/a2,a=ym-b*xm,fr=a1/Math.sqrt(a2*a3);
const E=flow.find(x=>x.code==='ENG');const ENG={dl:[+E.avg_delay_p0,+E.avg_delay_p1,+E.avg_delay_p2,+E.avg_delay_p3],nctrPct:+E.nctr/+E.ga_beds,occ:+E.ga_occupied/+E.ga_beds,ae4:+E.ae_4h,ae12:+E.ae_12h,sick:last(RT.s.r_sick.v.ENG)};
const FC={ENG,asof:{flow:'October 2026',rtt:'October 2026',fin:'April to September 2026',wf:'September 2026'},months:FT.months,rttMonths:RT.months,slope,slopeR:r,slopeN:m,fit:{a,b,r:fr,n},T};
fs.writeFileSync('/home/claude/fc/series_fc.js','window.FC='+JSON.stringify(FC,(k,v)=>typeof v==='number'?Math.round(v*10000)/10000:v)+';');
console.log('slope',slope.toFixed(3),'r',r.toFixed(2),'n',m,'| fit a',a.toFixed(3),'b',b.toFixed(3),'r',fr.toFixed(2),'n',n);
for(const c of codes){const t=T[c];console.log(c,t.ccED,t.ccWard,t.nctr,'nYoY',(t.nctrYoY*100).toFixed(0),'wl',t.wl,'p18',(t.in18/t.wl*100).toFixed(1),'R',(t.wl/t.stops).toFixed(2),'st',Math.round(t.stops),'ref',Math.round(t.newp),'oth',Math.round(t.other),'sY',(t.stopsYoY*100).toFixed(1),'rY',(t.refYoY*100).toFixed(1),'fin',t.ytd,t.dsf,t.turnover,'fte',t.fte)}
