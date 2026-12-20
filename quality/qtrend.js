// Quality dashboard: wires the trend kit in. Loaded after data.js, x2.js, series.js and trendkit.js,
// before the main script, so a chosen "as at" month is applied before any comparison or signal is worked out.
(function(){
'use strict';
const Q=window.QD, TK=window.TK; if(!Q||!TK) return;
// SHMI history (rolling 12 months, published twice a year here) becomes a series too
(function(){const MO={JAN:'01',FEB:'02',MAR:'03',APR:'04',MAY:'05',JUN:'06',JUL:'07',AUG:'08',SEP:'09',OCT:'10',NOV:'11',DEC:'12'};
  const v={ENG:TK.months.slice(0,TK.nActual).map(()=>1)};
  for(const h of Q.hist||[]){const e=h.p.split('_')[1];const k='20'+e.slice(3)+'-'+MO[e.slice(0,3)];const i=TK.months.indexOf(k);if(i<0||i>=TK.nActual)continue;(v[h.t]=v[h.t]||TK.months.slice(0,TK.nActual).map(()=>null))[i]=h.v;}
  TK.data.s.shmi={name:'Summary Hospital-level Mortality Indicator (SHMI), rolling 12 months',short:'SHMI (mortality)',unit:'rate',dp:3,worse:'hi',src:'NHS England (NHS Digital), SHMI; each point covers the 12 months to that month. England is 1 by definition.',basis:'r12',connect:1,v,q:null,note:'Published every six months in this view.'};})();

const MAP={OF0003:'rtt52',OF0008:'dm6',OF0010:'fds',OF0011:'c62',OF0013:'ae4',OF0014:'ae12',
  X_CDI:'h_CDI',X_MRSA:'h_MRSA',X_MSSA:'h_MSSA',X_ECOLI:'h_ECOLI',X_KLEB:'h_KLEB',X_PSA:'h_PSA',
  X_OCC:'occ',X_CORR_ED:'ccED',X_CORR_WARD:'ccWard',X_PPH:'m_pph',X_TEARS:'m_tears',X_APGAR:'m_apgar',X_BF:'m_bf',X_SMOK:'m_smok',X_PRETERM:'m_pre'};
const AMAP={X_PND:'a_pnd',X_SB:'a_sb',X_NND:'a_nnd',X_IP_OV:'a_ipov',X_IP_W:'a_ipw',X_MS_W:'a_msw',X_BOW90:'a_bowm90',X_BOWRTT:'a_bowrtt',X_BOWREA:'a_bowrea'};
TK.qmap=Object.assign({},MAP,AMAP);
const saveApp=()=>{const g=window.__QA?window.__QA.st():{};g.y=window.scrollY||0;return g;};
TK.init('quality',{onChange:()=>{TK.saveExtra(saveApp());location.reload();},
  defaultOrg:()=>{const q=window.__QA&&window.__QA.st();if(q){if(q.tab==='trust'&&q.trMode==='one'&&q.selT)return q.selT;if(q.area&&q.area!=='SE')return q.area;}return 'SE';}});

const asat=TK.asat; TK.rebased=[];
if(asat){
  const all=(Q.nof.metrics||[]).concat(Q.x2?Q.x2.metrics:[]);
  for(const m of all){const key=MAP[m.id];if(!key||!TK.has(key))continue;
    const used={};let any=false;
    const nv={};for(const t of Object.keys(m.v)){const [v,mo]=TK.at(key,t,asat);if(v==null)continue;nv[t]=v;any=true;used[mo]=(used[mo]||0)+1;}
    if(!any){m.period+=' (latest: no monthly figures for '+TK.labL(asat)+')';continue;}m.v=nv;
    const mo=Object.entries(used).sort((a,b)=>b[1]-a[1])[0][0];
    if(m.eng!==undefined){const [e]=TK.at(key,'ENG',mo);if(e!=null)m.eng=e;}
    const q=TK.q(key,mo);if(q&&q[1]!=null){m.lq=q[0];m.med=q[1];m.uq=q[2];}
    if(key.startsWith('h_')){m.n=null;}
    if(key==='occ'&&m.n){for(const t of Object.keys(m.n)){const [b]=TK.at('beds',t,mo);if(b!=null)m.n[t]=b;}}
    if(key.startsWith('m_')){m.minN=null;}
    m.period=TK.periodText(key,mo)+' (monthly series)';m.asat=mo;TK.rebased.push(m.id);}
  // yearly measures: the latest year published by the chosen month
  for(const m of (Q.x2?Q.x2.metrics:[])){const key=AMAP[m.id];if(!key||!TK.has(key))continue;const S=TK.data.s[key];
    const last=S.labels.length-1;let idx=-1;S.pm.forEach((p,i)=>{if(p<=asat)idx=i;});if(idx>=last)continue;
    const nv={};for(const t of Object.keys(S.v)){if(t==='ENG')continue;const [v,lab,i]=TK.at(key,t,asat);if(v!=null)nv[t]=v;}
    if(idx<0){m.v={};m.period='Not yet published by '+TK.labL(asat);TK.rebased.push(m.id);continue;}
    const lab=S.labels[idx];m.v=nv;m.period=lab+' (earlier year, chosen with the time bar)';m.asat=lab;
    if(S.v.ENG){const e=S.v.ENG[idx];m.eng=e==null?null:e;if(m.med!=null&&!S.q)m.med=e;}
    if(S.q&&S.q[idx]){[m.lq,m.med,m.uq]=S.q[idx];}
    if(S.cat){m.cat={};const fl={};for(const t in nv){const c=(S.cat[t]||[])[idx];m.cat[t]=c;if(c===5)fl[t]='bad';else if(c===2)fl[t]='good';}m.flag=Object.keys(fl).length?fl:{'_':0};m.grpAvg={};}
    if(S.better){const lim=key==='a_msw'?3:5;m.better={};const fl={};for(const t in nv){const b=(S.better[t]||[])[idx];m.better[t]=b;if(nv[t]>=lim)fl[t]='bad';else if(b>=5)fl[t]='good';}m.flag=Object.keys(fl).length?fl:{'_':0};}
    if(key==='a_ipov'){m.flag={'_':0};m.n=null;}
    if(key.startsWith('a_bow'))m.n=null;
    TK.rebased.push(m.id);}
  // SHMI: use the latest 12-month period ending on or before the chosen month
  const MO={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
  const endK=p=>{const e=p.split('_')[1];return '20'+e.slice(3)+'-'+String(MO[e.slice(0,3)]).padStart(2,'0');};
  const per=[...new Set((Q.hist||[]).map(h=>h.p))].filter(p=>endK(p)<=asat).sort((a,b)=>endK(a)<endK(b)?-1:1).pop();
  if(per&&endK(per)<'2026-07'){for(const h of Q.hist.filter(h=>h.p===per)){if(Q.shmi[h.t])Object.assign(Q.shmi[h.t],{v:h.v,band:h.band,o:h.o,e:h.e});}
    const [a,b]=per.split('_');Q.meta.shmi='NHS England (NHS Digital), SHMI '+a.slice(0,3).charAt(0)+a.slice(1,3).toLowerCase()+' 20'+a.slice(3)+' – '+b.slice(0,3).charAt(0)+b.slice(1,3).toLowerCase()+' 20'+b.slice(3)+' (earlier period, chosen with the time bar)';TK.rebased.push('SHMI');}
}
TK.qNote=(k,isF,latest)=>latest?'Latest published figures. Step back to see any month since November 2024. Tap <b style="color:#2a6fdb">↗</b> beside a measure, or <b>Trends</b>, for its two-year line.'
  :`<b>Showing ${TK.labL(k)}.</b> ${TK.rebased.length} measures with monthly history (A&amp;E, waits, cancer, infections, beds, corridor care, maternity, SHMI) show that month, with England and the middle half of trusts for the same month; concerns are recalculated. Maternity deaths (MBRRACE), the inpatient and maternity surveys and bowel cancer surgery show the latest year published by then; other yearly measures stay at their latest period, as dated beside each one.`;
})();
