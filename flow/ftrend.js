// Urgent care flow app: trend kit wiring, part 1. Runs after data.js and before the app starts,
// so a chosen month is applied to the headline figures before anything is drawn.
(function(){
'use strict';
const TK=window.TK,C=window.apCSV; if(!TK||!C) return;
const saveApp=()=>{const g={y:window.scrollY||0};try{const t=document.querySelector(".ap-tabs [role=tab][aria-selected=true]");g.tab=t?t.getAttribute('data-tab'):null;g.lvl=window.apLvl;g.icb=window.apIcbSel;g.trust=window.apTrust;}catch(e){}return g;};
TK.init('flow',{base:'2026-10',onChange:()=>{TK.saveExtra(saveApp());location.reload();},
  defaultOrg:()=>{try{return window.apLvlCode?window.apLvlCode():'SE';}catch(e){return 'SE';}}});
const asat=TK.asat; TK.fmode=asat&&TK.isF(asat)?'forecast':asat?'actual':null; TK.rebasedF=[];
if(TK.fmode==='actual'){
  // rewrite the headline table (flow) for the chosen month, field by field, where a monthly series exists
  const L=C.flow.split('\n');const H=L[0].split(',');const ix=k=>H.indexOf(k);
  const F=[['ae_4h','ae4',0.01,4],['ae_12h','ae12',0.01,4],['corridor_ed','ccED',1,1],['corridor_ward','ccWard',1,1],['nctr','nctr',1,1]];
  const used={};
  for(let r=1;r<L.length;r++){if(!L[r])continue;const c=L[r].split(',');const code=c[1];
    for(const [f,key,sc,dp] of F){const i=ix(f);if(i<0)continue;const [v,mo]=TK.at(key,code,asat);if(v==null){if(key.startsWith('cc')&&asat<'2026-05')c[i]='';continue;}c[i]=String(+(v*sc).toFixed(dp));used[f]=mo;}
    const [b,mb]=TK.at('beds',code,asat),[o]=TK.at('occ',code,asat);
    if(b!=null&&o!=null&&ix('ga_beds')>=0){c[ix('ga_beds')]=String(b);c[ix('ga_occupied')]=String(Math.round(b*o/100));used.ga_beds=mb;}
    L[r]=c.join(',');}
  C.flow=L.join('\n');TK.rebasedF=Object.keys(used);TK.usedF=used;
  // the source lines shown in tooltips
  try{if(window.apSrc){const lab=TK.labL(asat);for(const k in window.apSrc){const v=window.apSrc[k];if(Array.isArray(v)&&/October 2026/.test(v[1]||''))v[1]=v[1].replace('October 2026',lab+' where a monthly series exists (time bar)');}}}catch(e){}
}
TK.fNote=(k,isF,isBase)=>{
  if(isBase)return 'Published figures: October 2026 (beds July–September 2026). Step back to any month since November 2024, forward to November 2026, or on to projections for December 2026 to March 2027. <b>Trends</b> shows any measure over time.';
  if(isF)return `<b>${TK.labL(k)} is a projection.</b> Published figures stay at October 2026. The scenario model's forecast month is set to ${TK.labL(k)}, and trend charts show projected lines, dashed on a shaded background. Projections are estimates built from last winter and recent change, not published data.`;
  return `<b>Showing ${TK.labL(k)}.</b> A&amp;E 4-hour and 12-hour waits, patients ready to leave, corridor care (published from May 2026) and bed occupancy (quarterly) show that month. Handovers, delay reasons, pathways, councils and the England comparison tables stay at October 2026.`;};
})();
