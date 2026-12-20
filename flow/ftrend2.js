// Urgent care flow app: trend kit wiring, part 2. Runs after the app has started.
(function(){
'use strict';
const TK=window.TK; if(!TK) return;
const nav=document.querySelector('.ap-tabs');
TK.bar(nav,{forecast:true,note:TK.fNote,defaultKey:'ae4',defaultOrg:TK.opts.defaultOrg});
// tooltip source lines
try{if(TK.fmode==='actual'&&window.apSrc){const lab=TK.labL(TK.asat);const map={ae:'ae_4h',corr_ed:'corridor_ed',corr_ward:'corridor_ward',nctr:'nctr',beds:'ga_beds'};
  for(const k in map){const v=window.apSrc[k];if(Array.isArray(v)&&TK.usedF&&TK.usedF[map[k]])v[1]=TK.periodText(k==='beds'?'occ':k==='ae'?'ae4':k==='nctr'?'nctr':'ccED',TK.usedF[map[k]])+' (chosen with the time bar; published figures are for October 2026)';}}}catch(e){}
// restore the view after a month change
const x=TK.extra();
if(x){TK.saveExtra(null);try{if(x.icb)window.apIcbSel=x.icb;if(x.trust)window.apTrust=x.trust;if(x.lvl&&window.apSetLvl)window.apSetLvl(x.lvl);if(x.tab&&window.apShow)window.apShow(x.tab);}catch(e){}
  if(x.y)setTimeout(()=>window.scrollTo({top:x.y}),60);}
// projection month: point the scenario model at it
if(TK.fmode==='forecast'){const off=['2026-10','2026-11','2026-12','2027-01','2027-02','2027-03'].indexOf(TK.asat);
  if(off>0)setTimeout(()=>{document.querySelectorAll("select.ap-u-in[data-k=mon],select.ap-pcs-in[data-s=mon]").forEach(s=>{if([...s.options].some(o=>o.value===String(off))){s.value=String(off);s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));}});},50);}
// trend buttons beside headline figures and measure headings
const SRC={ae:'ae4',corr_ed:'ccED',corr_ward:'ccWard',nctr:'nctr',beds:'occ'};
const org=()=>{try{return window.apLvlCode?window.apLvlCode():'SE';}catch(e){return 'SE';}};
const TXT=[[/within 4 hours|4-hour/i,'ae4'],[/over 12 hours|12 hours or more in A&E/i,'ae12'],[/decision to admit/i,'dta12'],[/^ED corridor|corridor care in (the )?ED|emergency department corridor/i,'ccED'],[/^Ward corridor|corridor care on wards/i,'ccWard'],[/^bed occupancy|^occupancy/i,'occ'],[/ready to leave|criteria to reside/i,'nctr']];
let busy=false;
const decorate=()=>{busy=true;try{document.querySelectorAll('.ap [data-src]').forEach(el=>{const k=SRC[el.getAttribute('data-src')];if(!k||el.closest('.tk-md,.tk-bar,svg,select,option'))return;
    const tag=el.tagName;if(!(tag==='B'||tag==='TH'||tag==='SPAN'&&el.classList.contains('ap-kpi-l')||tag==='DIV'&&/kpi|lbl|label/.test(el.className)))return;
    const n=el.nextElementSibling;if(n&&n.classList&&n.classList.contains('tk-b'))return;el.insertAdjacentHTML('afterend',TK.btn(k,org()));});
  document.querySelectorAll('.ap-tj-tile>.ap-note:first-child,th,td:first-child').forEach(el=>{if(el.querySelector('.tk-b')||el.closest('.tk-md,.tk-bar'))return;const tx=el.textContent.trim();if(tx.length>80)return;let k=null;
    for(const [re,kk] of TXT)if(re.test(tx)){k=kk;break;}if(k)el.insertAdjacentHTML('beforeend',TK.btn(k,org()));});}catch(e){}busy=false;};
let t=null;const mo=new MutationObserver(()=>{if(busy)return;clearTimeout(t);t=setTimeout(decorate,120);});
const root=document.querySelector('.ap')||document.body;mo.observe(root,{childList:true,subtree:true});decorate();
})();
