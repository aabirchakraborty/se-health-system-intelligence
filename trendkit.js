// Trend kit: time bar ("as at" month), trend buttons and a trend explorer chart.
// Shared by the South East quality dashboard and the urgent care flow app.
// Data: window.TKS (series built from published monthly NHS files). No patient-level data.
(function(){
'use strict';
const D=window.TKS; if(!D) return;
const TK=window.TK={};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const AX=D.months.concat(D.fmonths||[]);           // every month on the axis
const NA=D.months.length;                           // number of actual months
TK.months=AX; TK.nActual=NA; TK.data=D;
TK.lab=k=>MON[+k.slice(5)-1]+' '+k.slice(2,4);
TK.labL=k=>MONL[+k.slice(5)-1]+' '+k.slice(0,4);
TK.isF=k=>AX.indexOf(k)>=NA;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(s,v)=>{if(v==null||!isFinite(v))return '–';if(s.unit==='£m')return (v<0?'−':'')+'£'+Math.abs(v).toFixed(s.dp)+'m';if(s.unit==='%')return v.toFixed(s.dp)+'%';if(s.unit==='n')return Math.round(v).toLocaleString('en-GB');return v.toFixed(s.dp);};
TK.fmt=fmt;

// ---------- state ("as at" month) kept across reloads in this browser tab ----------
let APP='app', onChange=null;
const KEY=()=>'tk_'+APP;
const readState=()=>{let s=null;try{s=JSON.parse(sessionStorage.getItem(KEY())||'null');}catch(e){}
  if(!s){try{const m=(window.name||'').match(/^tk:(.*)$/);if(m){const o=JSON.parse(m[1]);s=o[APP]||null;}}catch(e){}}
  return s||{};};
const writeState=s=>{try{sessionStorage.setItem(KEY(),JSON.stringify(s));}catch(e){}
  try{let o={};const m=(window.name||'').match(/^tk:(.*)$/);if(m)o=JSON.parse(m[1]);o[APP]=s;window.name='tk:'+JSON.stringify(o);}catch(e){}};
TK.init=(app,opts)=>{APP=app;opts=opts||{};onChange=opts.onChange||null;const s=readState();TK.state=s;TK.base=opts.base&&AX.indexOf(opts.base)>=0?opts.base:D.months[NA-1];
  TK.asat=s.asat&&AX.indexOf(s.asat)>=0?s.asat:null;  // null = the app's own published figures
  if(TK.asat===TK.base)TK.asat=null;
  TK.opts=opts;return TK.asat;};
TK.saveExtra=extra=>{const s=readState();s.extra=extra;writeState(s);};
TK.extra=()=>(readState().extra||null);
TK.setAsat=(k,extra)=>{const s=readState();s.asat=(k&&k!==TK.base)?k:null;if(extra!==undefined)s.extra=extra;writeState(s);
  if(onChange)onChange(s.asat);};

// value of series key for org at (or before) month k; returns [value, monthUsed] or [null,null]
TK.at=(key,org,k)=>{const s=D.s[key];if(!s||!s.v[org])return [null,null];if(s.basis==='annual'){const kk=k||TK.base||D.months[NA-1];let r=[null,null];s.pm.forEach((p,i)=>{if(p<=kk&&s.v[org][i]!=null)r=[s.v[org][i],s.labels[i],i];});return r;}let i=AX.indexOf(k||D.months[NA-1]);if(i<0)i=NA-1;
  if(i>=NA){const f=s.f&&s.f[org];const j=i-NA;if(f&&f[j]!=null)return [f[j],AX[i]];i=NA-1;}
  for(let j=Math.min(i,NA-1);j>=0;j--){const v=s.v[org][j];if(v!=null)return [v,D.months[j]];}return [null,null];};
TK.q=(key,k)=>{const s=D.s[key];if(!s||!s.q)return null;if(s.basis==='annual'){const i=s.labels.indexOf(k);return i>=0?s.q[i]:null;}let i=Math.min(AX.indexOf(k||D.months[NA-1]),NA-1);for(let j=i;j>=0;j--){const q=s.q[j];if(q&&q[1]!=null)return q;}return null;};
TK.periodText=(key,k)=>{const s=D.s[key];if(!s)return '';if(s.basis==='annual')return k;const L=TK.labL(k);
  if(s.basis==='r12')return '12 months to '+L;if(s.basis==='r3')return '3 months to '+L;
  if(s.basis==='qtr'){const m=+k.slice(5),q0=m-((m-1)%3);return MON[q0-1]+'–'+MON[q0+1]+' '+k.slice(0,4);}return L;};
TK.has=(key,org)=>{const s=D.s[key];return !!(s&&(!org||s.v[org]));};

// ---------- styles ----------
const css=`
.tk-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;background:#fff;border:1px solid #dfe6ef;border-radius:14px;padding:8px 12px;margin:10px 0 12px;box-shadow:0 1px 3px rgba(15,45,82,.08);font:13px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1f1e1b}
.tk-bar .tk-l{font-weight:600;color:#0f2d52;white-space:nowrap}
.tk-bar .tk-m{font:600 15px system-ui,sans-serif;color:#0f2d52;min-width:7.5em;text-align:center;font-variant-numeric:tabular-nums}
.tk-bar .tk-m.f{color:#9a5b00}
.tk-bar button{border:1px solid #c9d6e8;background:#fff;color:#0f2d52;border-radius:999px;min-width:34px;height:32px;padding:0 10px;font:600 13px system-ui,sans-serif;cursor:pointer}
.tk-bar button:hover{background:#eef3fb}.tk-bar button:disabled{opacity:.4;cursor:default}
.tk-bar button.pri{background:#0f2d52;color:#fff;border-color:#0f2d52}
.tk-bar .tk-r{flex:1 1 220px;min-width:180px;position:relative;height:32px;display:flex;align-items:center}
.tk-bar input[type=range]{width:100%;margin:0;accent-color:#0f2d52;background:transparent}
.tk-bar .tk-fz{position:absolute;top:8px;bottom:8px;right:0;border-radius:6px;background:repeating-linear-gradient(135deg,#fde9b6 0 4px,#fff7e0 4px 8px);pointer-events:none;z-index:0}
.tk-bar input[type=range]{position:relative;z-index:1}
.tk-bar .tk-n{flex-basis:100%;color:#5f6b7a;font-size:12px}
.tk-bar .tk-n b{color:#9a5b00}
.tk-b{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;margin-left:4px;width:22px;height:18px;border:1px solid #c9d6e8;border-radius:6px;background:#fff;cursor:pointer;padding:0;color:#2a6fdb;flex:none}
.tk-b:hover,.tk-b:focus-visible{background:#eef3fb;border-color:#2a6fdb;outline:none}
.tk-b svg{width:14px;height:10px;display:block}
.tk-ov{position:fixed;inset:0;background:rgba(15,30,50,.45);z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 10px}
.tk-md{background:#fff;border-radius:16px;max-width:980px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3);padding:16px 18px 18px;font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1f1e1b}
.tk-md h2{margin:0 34px 4px 0;font:600 19px/1.3 system-ui,sans-serif;color:#0f2d52}
.tk-md .tk-x{float:right;border:0;background:#eef2f7;border-radius:999px;width:32px;height:32px;font-size:18px;cursor:pointer;color:#0f2d52}
.tk-md .tk-ctl{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;margin:10px 0 6px;font-size:13px}
.tk-md select{font:14px system-ui,sans-serif;padding:6px 8px;border:1px solid #c9d6e8;border-radius:8px;max-width:100%}
.tk-md label{display:inline-flex;align-items:center;gap:5px;color:#38485c;white-space:nowrap}
.tk-md .tk-key i{display:inline-block;width:18px;height:3px;border-radius:2px;margin-right:4px;vertical-align:middle}
.tk-md .tk-ro{min-height:2.9em;background:#f4f7fb;border-radius:10px;padding:6px 10px;font-size:13px;margin-top:6px;font-variant-numeric:tabular-nums}
.tk-md .tk-note{color:#5f6b7a;font-size:12.5px;margin-top:8px}
.tk-md table{border-collapse:collapse;font-size:12.5px;margin-top:8px;width:100%}
.tk-md th,.tk-md td{border-bottom:1px solid #e3e8ef;padding:3px 6px;text-align:right;white-space:nowrap}.tk-md th:first-child,.tk-md td:first-child{text-align:left}
.tk-md .tk-tw{overflow:auto;max-height:320px}
.tk-md svg text{font:11px system-ui,sans-serif;fill:#5f6b7a}
.tk-md .tk-sum{margin:2px 0 0;font-size:14px;color:#1f1e1b}
.tk-md .tk-sum .up{color:#b8322a}.tk-md .tk-sum .dn{color:#2f7d5b}
@media (max-width:600px){.tk-md{padding:12px}.tk-md h2{font-size:17px}.tk-bar .tk-m{min-width:6em}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

// ---------- time bar ----------
TK.bar=(host,opts)=>{opts=opts||{};const el=document.createElement('div');el.className='tk-bar';el.setAttribute('role','group');el.setAttribute('aria-label','Choose the month the figures show');
  const max=opts.forecast?AX.length-1:NA-1;const BI=AX.indexOf(TK.base||D.months[NA-1]);const cur=TK.asat?AX.indexOf(TK.asat):BI;
  const fzPct=opts.forecast&&max>NA-1?((max-(NA-1))/max*100):0;
  el.innerHTML=`<span class="tk-l">Figures as at</span><button type="button" data-a="prev" aria-label="Previous month">◀</button><span class="tk-m" aria-live="polite"></span><button type="button" data-a="next" aria-label="Next month">▶</button>
   <div class="tk-r">${fzPct?`<div class="tk-fz" style="width:${fzPct.toFixed(1)}%" title="Projection"></div>`:''}<input type="range" min="0" max="${max}" step="1" value="${cur}" aria-label="Month"></div>
   <button type="button" data-a="latest">Latest</button><button type="button" class="pri" data-a="explore">Trends</button><div class="tk-n"></div>`;
  const R=el.querySelector('input'),Mo=el.querySelector('.tk-m'),N=el.querySelector('.tk-n');
  const show=i=>{const k=AX[i];Mo.textContent=TK.lab(k).replace(' ',' 20');Mo.classList.toggle('f',i>=NA);
    el.querySelector('[data-a=prev]').disabled=i<=0;el.querySelector('[data-a=next]').disabled=i>=max;el.querySelector('[data-a=latest]').disabled=i===BI;
    N.innerHTML=opts.note?opts.note(k,i>=NA,i===BI):'';};
  show(cur);let tmr=null;
  const commit=i=>{clearTimeout(tmr);tmr=setTimeout(()=>{TK.setAsat(AX[i]);},350);};
  R.addEventListener('input',()=>{show(+R.value);commit(+R.value);});
  el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;let i=+R.value;
    if(a==='prev'&&i>0)i--;else if(a==='next'&&i<max)i++;else if(a==='latest')i=BI;else if(a==='explore'){TK.open(opts.defaultKey||Object.keys(D.s)[0],opts.defaultOrg&&opts.defaultOrg());return;}else return;
    R.value=i;show(i);commit(i);});
  if(host)host.insertAdjacentElement(opts.where||'afterend',el);return el;};

// ---------- trend buttons ----------
const ICON='<svg viewBox="0 0 14 10" aria-hidden="true"><polyline points="1,8 4.5,5 7.5,6.5 13,1.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
TK.btn=(key,org,label)=>TK.has(key)?`<button type="button" class="tk-b" data-tk="${esc(key)}"${org?` data-org="${esc(org)}"`:''} title="Trend over time${label?': '+esc(label):''}" aria-label="Show trend over time${label?' for '+esc(label):''}">${ICON}</button>`:'';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tk-b');if(!b)return;e.preventDefault();e.stopPropagation();TK.open(b.dataset.tk,b.dataset.org||(TK.opts&&TK.opts.defaultOrg&&TK.opts.defaultOrg()));},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&TK._ov)TK.close();});

// ---------- explorer ----------
const COL={org:'#0f2d52',icb:'#2a6fdb',SE:'#e8734a',ENG:'#5f6b7a',oth:'#c3cfdf',band:'rgba(95,107,122,.13)'};
const GROUPS=[['Finance',['r_fvar','r_fpct','r_fact','r_feff']],['Workforce',['r_wall','r_wdoc','r_wnur','r_winfra','r_wicb','r_sick']],['Elective recovery',['r_wl','r_18','r_52','r_52p','r_65','r_stops','r_newp']],['Urgent and emergency care',['ae4','ae4t1','ae12','dta12','dta12r','adm','ccED','ccWard']],['Flow and beds',['nctr','occ','beds']],['Planned care and cancer',['rtt18','rtt52','dm6','fds','c31','c62']],
  ['Infections',['h_CDI','h_MRSA','h_MSSA','h_ECOLI','h_KLEB','h_PSA']],['Maternity',['m_pph','m_tears','m_apgar','m_bf','m_smok','m_pre']],['Mortality',['shmi']],['Yearly: maternity deaths and surveys',['a_pnd','a_sb','a_nnd','a_msw']],['Yearly: patient experience',['a_ipov','a_ipw']],['Yearly: cancer audits',['a_bowm90','a_bowrtt','a_bowrea']]];
TK.close=()=>{if(TK._ov){TK._ov.remove();TK._ov=null;document.body.style.overflow='';if(TK._focus)try{TK._focus.focus();}catch(e){}}};
TK.open=(key,org)=>{if(!D.s[key])key=Object.keys(D.s)[0];TK.close();TK._focus=document.activeElement;
  const orgs=Object.keys(D.names);if(!org||!D.s[key].v[org])org=TK.opts&&TK.opts.defaultOrg&&TK.opts.defaultOrg();if(!org||!D.s[key].v[org])org=D.s[key].v.SE?'SE':Object.keys(D.s[key].v).find(o=>o!=='ENG')||'ENG';
  const ov=document.createElement('div');ov.className='tk-ov';ov.addEventListener('click',e=>{if(e.target===ov)TK.close();});
  const md=document.createElement('div');md.className='tk-md';md.setAttribute('role','dialog');md.setAttribute('aria-modal','true');ov.appendChild(md);
  const st={key,org,icb:true,se:true,eng:true,engAuto:true,band:true,oth:false,tab:false};
  const opt=()=>GROUPS.map(([g,ks])=>{const o=ks.filter(k=>D.s[k]).map(k=>`<option value="${k}"${k===st.key?' selected':''}>${esc(D.s[k].short)}</option>`).join('');return o?`<optgroup label="${esc(g)}">${o}</optgroup>`:'';}).join('')+
    (Object.keys(D.s).filter(k=>!GROUPS.some(g=>g[1].includes(k))).map(k=>`<option value="${k}"${k===st.key?' selected':''}>${esc(D.s[k].short)}</option>`).join(''));
  const orgOpt=()=>{const s=D.s[st.key];const tr=orgs.filter(o=>/^R/.test(o)&&s.v[o]),ar=['SE','QRL','QKS','S9B9J','S0E4D'].filter(o=>s.v[o]);
    return (ar.length?`<optgroup label="Areas">${ar.map(o=>`<option value="${o}"${o===st.org?' selected':''}>${esc(D.names[o])}</option>`).join('')}</optgroup>`:'')+
      `<optgroup label="Trusts">${tr.map(o=>`<option value="${o}"${o===st.org?' selected':''}>${esc(D.names[o])}</option>`).join('')}</optgroup>`+(s.v.ENG?`<option value="ENG"${st.org==='ENG'?' selected':''}>England</option>`:'');};
  const draw=()=>{const s=D.s[st.key];if(!s.v[st.org])st.org=s.v.SE?'SE':Object.keys(s.v).find(o=>o!=='ENG');
    const icbOf=D.icb[st.org];const ann=s.basis==='annual';const hasF=!ann&&!!(s.f&&D.fmonths.length);const ax=ann?s.labels:(hasF?AX:D.months);const NA=ann?ax.length:TK.nActual;const LB=k=>ann?String(k).replace(/^(Births|Surgery) /,'').replace(/ survey$/,''):TK.lab(k);const PT=(i)=>ann?ax[i]:TK.periodText(st.key,ax[i]);
    const series=[];const val=(o,i)=>i<NA?(s.v[o]||[])[i]:((s.f&&s.f[o])||[])[i-NA];
    const push=(o,c,w,dash,lab)=>{if(!s.v[o])return;series.push({o,c,w,dash,lab:lab||D.names[o]});};
    if(st.oth)Object.keys(s.v).filter(o=>/^R/.test(o)&&o!==st.org).forEach(o=>push(o,COL.oth,1,'',D.names[o]));
    const showEng=st.engAuto?s.unit!=='n':st.eng;if(showEng&&st.org!=='ENG')push('ENG',COL.ENG,1.6,'5 4');
    if(st.se&&st.org!=='SE')push('SE',COL.SE,1.8,'');
    if(st.icb&&icbOf)push(icbOf,COL.icb,1.8,'');
    push(st.org,COL.org,3,'');
    const W=Math.max(300,Math.min(940,(md.clientWidth||340)-36)),Hh=W<500?230:290,pl=48,pr=12,pt=14,pb=28;
    let vals=[];series.forEach(x=>ax.forEach((k,i)=>{const v=val(x.o,i);if(v!=null)vals.push(v);}));
    if(st.band&&s.q)s.q.forEach(q=>{if(q&&q[0]!=null)vals.push(q[0],q[2]);});
    if(!vals.length)vals=[0,1];let lo=Math.min(...vals),hi=Math.max(...vals);if(s.unit!=='%'&&s.unit!=='£m'&&lo>0&&lo<hi*0.35)lo=0;if(hi===lo){hi+=1;lo-=1;}const rough=(hi-lo)/5,p10=Math.pow(10,Math.floor(Math.log10(rough))),stp=[1,2,2.5,5,10].map(m=>m*p10).find(m=>m>=rough)||rough;lo=Math.floor(lo/stp)*stp;hi=Math.ceil(hi/stp)*stp;if(s.unit!=='rate'&&lo<0&&Math.min(...vals)>=0)lo=0;const ticks=Math.round((hi-lo)/stp);
    const X=i=>pl+(W-pl-pr)*(ax.length<2?0.5:i/(ax.length-1)),Y=v=>pt+(Hh-pt-pb)*(1-(v-lo)/(hi-lo));
    let g='';
    if(hasF){const x0=(X(NA-1)+X(NA))/2;g+=`<rect x="${x0}" y="${pt}" width="${W-pr-x0}" height="${Hh-pt-pb}" fill="#fff7e0"/><text x="${W-pr-3}" y="${Hh-pb-5}" text-anchor="end" style="fill:#9a5b00;font-weight:600">Projection</text>`;}
    for(let t=0;t<=ticks;t++){const v=lo+(hi-lo)*t/ticks;const y=Y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#eef2f7"/><text x="${pl-6}" y="${y+4}" text-anchor="end">${esc((s.unit==='n'?Math.round(v).toLocaleString('en-GB'):+v.toFixed(stp<1?(stp<0.1?2:1):0)+'')+(s.unit==='%'?'%':''))}</text>`;}
    const step=ann?1:ax.length>18?(W<500?6:3):(W<500?3:1);ax.forEach((k,i)=>{if(i%step===0||i===ax.length-1&&false){g+=`<text x="${X(i)}" y="${Hh-8}" text-anchor="${X(i)>W-30?'end':'middle'}">${LB(k)}</text>`;}});
    if(st.band&&s.q){let up='',dn='';s.q.forEach((q,i)=>{if(q&&q[0]!=null){up+=(up?'L':'M')+X(i)+','+Y(q[2]);}});const rev=s.q.map((q,i)=>[q,i]).filter(([q])=>q&&q[0]!=null).reverse();rev.forEach(([q,i])=>{dn+='L'+X(i)+','+Y(q[0]);});if(up)g+=`<path d="${up}${dn}Z" fill="${COL.band}"/>`;}
    const asat=TK.asat||TK.base||D.months[TK.nActual-1];let ai=ax.indexOf(asat);if(ann){ai=-1;s.pm.forEach((p,i)=>{if(p<=asat)ai=i;});}if(ai>=0)g+=`<line x1="${X(ai)}" x2="${X(ai)}" y1="${pt}" y2="${Hh-pb}" stroke="#0f2d52" stroke-dasharray="2 3"/><text x="${X(ai)}" y="${pt-3}" text-anchor="${X(ai)>W-40?'end':X(ai)<pl+30?'start':'middle'}" style="fill:#0f2d52;font-weight:600">${TK.asat?'as at':'latest'}</text>`;
    series.forEach(x=>{let d='',df='';let prev=null;ax.forEach((k,i)=>{const v=val(x.o,i);if(v==null){if(!s.connect)prev=null;return;}const p=X(i)+','+Y(v);if(i<NA){d+=(prev===null?'M':'L')+p;}else{if(df==='')df='M'+(prev!==null&&prev<NA?X(prev)+','+Y(val(x.o,prev))+'L':'')+p;else df+='L'+p;}prev=i;});
      if(d)g+=`<path d="${d}" fill="none" stroke="${x.c}" stroke-width="${x.w}" ${x.dash?`stroke-dasharray="${x.dash}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`;
      if(df)g+=`<path d="${df}" fill="none" stroke="${x.c}" stroke-width="${x.w}" stroke-dasharray="2 4" stroke-linecap="round"/>`;
      if(x.o===st.org){ax.forEach((k,i)=>{const v=val(x.o,i);if(v!=null&&(s.connect||ax.length<=14||i===ax.length-1||i===NA-1))g+=`<circle cx="${X(i)}" cy="${Y(v)}" r="${i>=NA?2.5:3}" fill="${i>=NA?'#fff':x.c}" stroke="${x.c}" stroke-width="1.5"/>`;});}});
    g+=`<line class="tk-hl" x1="0" x2="0" y1="${pt}" y2="${Hh-pb}" stroke="#2a6fdb" stroke-width="1" visibility="hidden"/><rect class="tk-hit" x="${pl}" y="${pt}" width="${W-pl-pr}" height="${Hh-pt-pb}" fill="transparent"/>`;
    const svg=`<svg style="width:100%;height:auto;display:block" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(s.short)} over time for ${esc(D.names[st.org])}">${g}</svg>`;
    // summary
    const a=s.v[st.org]||[];const li=(()=>{for(let i=NA-1;i>=0;i--)if(a[i]!=null)return i;return -1;})();const yi=ann?li-1:li-12;
    let sum='';if(li>=0){const L=a[li];sum=`<b>${esc(D.names[st.org])}</b>: ${fmt(s,L)} in ${ann?ax[li]:TK.periodText(st.key,D.months[li])}`;
      if(yi>=0&&a[yi]!=null){const dlt=L-a[yi];const worse=s.worse?(s.worse==='hi'?dlt>0:dlt<0):null;const cls=worse==null||Math.abs(dlt)<1e-9?'':worse?'up':'dn';
        sum+=`; <span class="${cls}">${dlt>=0?'up':'down'} ${s.unit==='%'?Math.abs(dlt).toFixed(1)+' points':fmt(s,Math.abs(dlt))} on ${ann?ax[yi]:'a year earlier'}</span>`;}
      const ev=s.v.ENG&&s.v.ENG[li];if(ev!=null&&st.org!=='ENG')sum+=`; England ${fmt(s,ev)}`;
      if(hasF&&s.f[st.org]){const fv=s.f[st.org].filter(x=>x!=null);if(fv.length)sum+=`. Projection for ${TK.lab(D.fmonths[D.fmonths.length-1])}: ${fmt(s,s.f[st.org][s.f[st.org].length-1])}`;}}
    const key=series.slice().reverse().filter(x=>x.c!==COL.oth).map(x=>`<span><i style="background:${x.c}"></i>${esc(x.o===st.org?D.names[x.o]:x.lab)}</span>`).join(' &nbsp; ')+(st.band&&s.q?` &nbsp; <span><i style="background:rgba(95,107,122,.3);height:8px"></i>Middle half of English trusts</span>`:'')+(st.oth?` &nbsp; <span><i style="background:${COL.oth}"></i>Other South East trusts</span>`:'');
    let tbl='';if(st.tab){const rows=series.filter(x=>x.c!==COL.oth||true);tbl=`<div class="tk-tw"><table><thead><tr><th>Month</th>${rows.map(x=>`<th>${esc(x.o===st.org?D.names[x.o]:x.lab)}</th>`).join('')}${s.q?'<th>English trusts: middle half</th>':''}</tr></thead><tbody>${ax.map((k,i)=>`<tr><td>${LB(k)}${i>=NA?' (projection)':''}</td>${rows.map(x=>`<td>${fmt(s,val(x.o,i))}</td>`).join('')}${s.q?`<td>${s.q[i]&&s.q[i][0]!=null?fmt(s,s.q[i][0])+' to '+fmt(s,s.q[i][2]):'–'}</td>`:''}</tr>`).reverse().join('')}</tbody></table></div>`;}
    md.innerHTML=`<button class="tk-x" type="button" aria-label="Close">×</button><h2>${esc(s.name)}</h2><p class="tk-sum">${sum}</p>
     <div class="tk-ctl"><select data-c="key" aria-label="Measure">${opt()}</select><select data-c="org" aria-label="Organisation">${orgOpt()}</select></div>
     <div class="tk-ctl">${icbOf&&s.v[icbOf]?`<label><input type="checkbox" data-c="icb"${st.icb?' checked':''}>ICB</label>`:''}${s.v.SE&&st.org!=='SE'?`<label><input type="checkbox" data-c="se"${st.se?' checked':''}>South East</label>`:''}${s.v.ENG&&st.org!=='ENG'?`<label><input type="checkbox" data-c="eng"${(st.engAuto?s.unit!=='n':st.eng)?' checked':''}>England</label>`:''}${s.q?`<label><input type="checkbox" data-c="band"${st.band?' checked':''}>Middle half of trusts</label>`:''}<label><input type="checkbox" data-c="oth"${st.oth?' checked':''}>All South East trusts</label><label><input type="checkbox" data-c="tab"${st.tab?' checked':''}>Numbers</label></div>
     <div class="tk-ch">${svg}</div><div class="tk-key note" style="font-size:12px;color:#5f6b7a;margin-top:2px">${key}</div><div class="tk-ro" aria-live="polite">Point at or tap the chart to read the figures${s.basis==='annual'?' for a year':' for a month'}.</div>${tbl}
     <div class="tk-note">${esc(s.src)}${s.note?' '+esc(s.note):''}${ann?' One point per published year; the dotted line marks the latest year published by the chosen month.':''}${s.basis==='r12'?' Each point covers the 12 months to that month.':s.basis==='r3'?' Each point pools the 3 months to that month, to steady small numbers.':s.basis==='qtr'?' Quarterly figures, drawn across the three months of each quarter.':''}${hasF&&s.fnote?' <b style="color:#9a5b00">'+esc(s.fnote)+' Projections are estimates, not published figures.</b>':''}${s.worse?(s.worse==='hi'?' Lower is better.':' Higher is better.'):''}</div>`;
    md.querySelector('.tk-x').onclick=TK.close;
    md.querySelectorAll('[data-c]').forEach(c=>c.addEventListener('change',()=>{const k=c.dataset.c;if(k==='key'){st.key=c.value;}else if(k==='org'){st.org=c.value;}else{st[k]=c.checked;if(k==='eng')st.engAuto=false;}draw();}));
    const sv=md.querySelector('svg'),hl=sv.querySelector('.tk-hl'),ro=md.querySelector('.tk-ro');
    const pick=ev=>{const r=sv.getBoundingClientRect();const cx=(ev.touches?ev.touches[0].clientX:ev.clientX)-r.left;const sc=W/r.width;let i=Math.round((cx*sc-pl)/((W-pl-pr)/(ax.length-1||1)));i=Math.max(0,Math.min(ax.length-1,i));
      hl.setAttribute('x1',X(i));hl.setAttribute('x2',X(i));hl.setAttribute('visibility','visible');
      const parts=series.filter(x=>x.c!==COL.oth||x.o===st.org).slice().reverse().map(x=>`<span style="color:${x.c===COL.oth?'#38485c':x.c}"><b>${esc(x.o===st.org?D.names[x.o]:x.lab)}</b> ${fmt(s,val(x.o,i))}</span>`);
      if(st.band&&s.q&&s.q[i]&&s.q[i][0]!=null)parts.push(`<span>middle half ${fmt(s,s.q[i][0])}–${fmt(s,s.q[i][2])}</span>`);
      ro.innerHTML=`<b>${PT(i)}${i>=NA?' (projection)':''}</b>: `+parts.join(' · ');};
    sv.addEventListener('mousemove',pick);sv.addEventListener('touchstart',pick,{passive:true});sv.addEventListener('touchmove',pick,{passive:true});sv.addEventListener('click',pick);
  };
  document.body.appendChild(ov);document.body.style.overflow='hidden';TK._ov=ov;draw();
  const rz=()=>{if(TK._ov===ov)draw();};window.addEventListener('resize',rz,{passive:true});
  setTimeout(()=>{const x=md.querySelector('.tk-x');if(x)x.focus();},0);};
})();
