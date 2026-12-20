// Finance, workforce and elective recovery views, shared by the quality dashboard, the urgent care flow app
// and the Resources and Recovery app. Data: window.TKS series added by series_res.js, plus window.RESX context.
// Everything here is published, aggregate NHS data. No patient-level data.
(function(){
'use strict';
const D=window.TKS,X=window.RESX,TK=window.TK;if(!D||!X||!TK)return;
const T=['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR'];
const ICBS=['QRL','QKS','S9B9J','S0E4D'];
const ICBN={SE:'South East',QRL:'Hampshire and Isle of Wight',QKS:'Kent and Medway',S9B9J:'Surrey and Sussex',S0E4D:'Thames Valley'};
const ICBS_SHORT={QRL:'HIOW',QKS:'K&M',S9B9J:'S&S',S0E4D:'TV'};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nm=o=>(D.names&&D.names[o])||ICBN[o]||o;
const lab=k=>k?MON[+k.slice(5)-1]+' '+k.slice(2,4):'';
const ago=(k,n)=>{let y=+k.slice(0,4),m=+k.slice(5)-n;while(m<1){m+=12;y--;}return y+'-'+String(m).padStart(2,'0');};
const S=k=>D.s[k];
const SHORT={RTK:'Ashford and St Peter’s',RXQ:'Buckinghamshire',RN7:'Dartford',RVV:'East Kent',RXC:'East Sussex',RDU:'Frimley',RN5:'Hampshire Hosps',R1F:'Isle of Wight',RWF:'Maidstone and TW',RPA:'Medway',RTH:'Oxford UH',RHU:'Portsmouth',RHW:'Royal Berkshire',RA2:'Royal Surrey',RTP:'SaSH',RHM:'UH Southampton',RYR:'UHSx'};
const R={};window.RES=R;
let O={area:()=>'SE',hideUHS:()=>false,rerender:()=>{},app:'app',subs:['sum','fi','wf','el','sig']};
const st={sub:'sum',tr:null,sort:null,dir:1};
R.init=o=>{Object.assign(O,o||{});try{const s=JSON.parse(sessionStorage.getItem('res_'+O.app)||'null');if(s){st.sub=s.sub||'sum';st.tr=s.tr||null;}}catch(e){}};
const save=()=>{try{sessionStorage.setItem('res_'+O.app,JSON.stringify({sub:st.sub,tr:st.tr}));}catch(e){}};
R.state=()=>({sub:st.sub,tr:st.tr});
R.set=s=>{if(s){if(s.sub)st.sub=s.sub;st.tr=s.tr||null;save();}};

// ---------- values ----------
const month=()=>{let m=TK.asat||TK.base||D.months[D.months.length-1];if(TK.isF&&TK.isF(m))m=D.months[D.months.length-1];return m;};
const at=(k,o,m)=>TK.at(k,o,m||month());
const fmt=(k,v)=>TK.fmt(S(k),v);
const chg=(k,o,m)=>{const [v,mu]=at(k,o,m);if(v==null)return {v:null};const m0=ago(mu,12);const [v0,mu0]=at(k,o,m0);if(v0==null||mu0!==m0)return {v,mu};return {v,mu,v0,mu0,d:v-v0,pc:v0?(v/v0-1)*100:null};};
const roll=(k,o,n,m)=>{const s=S(k);if(!s||!s.v[o])return null;const [v,mu]=at(k,o,m);if(v==null)return null;const i=D.months.indexOf(mu);if(i-n+1-12<0)return null;let a=0,b=0;for(let j=i-n+1;j<=i;j++){const x=s.v[o][j],y=s.v[o][j-12];if(x==null||y==null)return null;a+=x;b+=y;}return {now:a,before:b,pc:(a/b-1)*100,mu,from:D.months[i-n+1]};};
const flag=(k,v,m)=>{const s=S(k);if(v==null||!s||!s.worse)return '';const q=TK.q(k,m||month());if(!q||q[0]==null)return '';const bad=s.worse==='hi'?v>q[2]:v<q[0],good=s.worse==='hi'?v<q[0]:v>q[2];return bad?'rs-bad':good?'rs-good':'';};
const sg=(v,dp,u)=>{if(v==null||!isFinite(v))return '–';const a=Math.abs(v).toFixed(dp);const z=+a===0;return (z?'':v>0?'+':'−')+a+(u||'');};
const money=v=>v==null?'–':(v<0?'−':'')+'£'+Math.abs(v).toFixed(1)+'m';
const pcls=(v,better)=>v==null||!better?'':(better==='up'?(v>0.05?'rs-up':v<-0.05?'rs-dn':''):(v>0.05?'rs-dn':v<-0.05?'rs-up':''));
const b=(k,o)=>TK.btn(k,o,S(k)&&S(k).short);
const trusts=()=>{const a=O.area();return T.filter(t=>(a==='SE'||X.x[t].icb===a)&&!(O.hideUHS()&&t==='RHM'));};

// ---------- styles ----------
const css=`.rs{font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;color:#1f1e1b}
.rs h2{font:700 20px/1.25 system-ui,sans-serif;color:#0f2d52;margin:4px 0 4px}.rs h3{font:700 16px/1.3 system-ui,sans-serif;color:#0f2d52;margin:18px 0 6px}
.rs .rs-lead{color:#3c4757;margin:0 0 10px;max-width:70em}.rs .rs-note{color:#5f6b7a;font-size:12.5px;margin:6px 0 0;max-width:70em}
.rs-subs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}.rs-subs button{border:1px solid #c9d6e8;background:#fff;color:#0f2d52;border-radius:999px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:34px}
.rs-subs button[aria-pressed=true]{background:#0f2d52;color:#fff;border-color:#0f2d52}
.rs-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:10px;margin:8px 0 6px}
.rs-card{background:#fff;border:1px solid #dfe6ef;border-radius:12px;padding:10px 12px;box-shadow:0 1px 2px rgba(15,45,82,.05)}
.rs-card .k{font-size:12px;color:#5f6b7a;font-weight:600;display:flex;justify-content:space-between;gap:6px;align-items:flex-start}
.rs-card .v{font:700 21px/1.2 system-ui,sans-serif;color:#0f2d52;font-variant-numeric:tabular-nums;margin-top:3px}.rs-card .s{font-size:12.5px;color:#3c4757;margin-top:2px}
.rs-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid #dfe6ef;border-radius:12px;background:#fff;margin:6px 0}
.rs table{border-collapse:collapse;width:100%;font-size:13px;font-variant-numeric:tabular-nums}
.rs th,.rs td{padding:7px 9px;border-bottom:1px solid #edf1f6;text-align:right;white-space:nowrap;vertical-align:middle}
.rs th{background:#f5f8fc;color:#0f2d52;font-weight:600;font-size:12px;position:sticky;top:0}.rs th:first-child,.rs td:first-child{text-align:left;position:sticky;left:0;background:#fff;z-index:1}
.rs th:first-child{background:#f5f8fc;z-index:2}.rs th button.rs-sort{all:unset;cursor:pointer;color:#0f2d52}.rs th button.rs-sort:focus-visible{outline:2px solid #0f2d52}
.rs td .tk-b{margin-left:4px}.rs a.rs-t{color:#0f4c9c;font-weight:600;text-decoration:none;cursor:pointer}.rs a.rs-t:hover{text-decoration:underline}
.rs .rs-bad{color:#a4161a;font-weight:600}.rs .rs-good{color:#1b6e3a;font-weight:600}.rs .rs-up{color:#1b6e3a}.rs .rs-dn{color:#a4161a}
.rs .rs-chip{display:inline-block;min-width:1.6em;text-align:center;border-radius:6px;padding:0 5px;font-weight:700;font-size:12px}
.rs .c1{background:#dff2e5;color:#14532d}.rs .c2{background:#eef5d8;color:#3f5212}.rs .c3{background:#fdf0cf;color:#7a4a00}.rs .c4{background:#fbdcdc;color:#8b1a1a}
.rs .rs-sig{border-left:4px solid #a4161a;background:#fff;border-radius:8px;padding:8px 12px;margin:6px 0;box-shadow:0 1px 2px rgba(15,45,82,.06)}.rs .rs-sig.amb{border-color:#c77700}.rs .rs-sig.grn{border-color:#1b6e3a}
.rs .rs-sig b{color:#0f2d52}.rs .rs-back{border:1px solid #c9d6e8;background:#fff;color:#0f2d52;border-radius:999px;padding:5px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
.rs-strip{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;background:#f5f8fc;border:1px solid #dfe6ef;border-radius:12px;padding:8px 12px;margin:8px 0 12px;font:13px/1.4 system-ui,sans-serif}
.rs-strip b{color:#0f2d52}.rs-strip .i{white-space:nowrap}.rs-strip a{color:#0f4c9c;font-weight:600;cursor:pointer}
.rs svg text{font:12px system-ui,sans-serif}
@media (max-width:600px){.rs th,.rs td{padding:6px 7px}.rs-card .v{font-size:19px}.rs-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media print{.rs-subs,.rs .tk-b{display:none}}`;
if(!document.getElementById('rs-css')){const e=document.createElement('style');e.id='rs-css';e.textContent=css;document.head.appendChild(e);}

// ---------- pieces ----------
const scoreChip=v=>v==null?'–':`<span class="rs-chip c${Math.round(v)}">${Math.round(v)}</span>`;
const card=(title,k,o,main,sub)=>`<div class="rs-card"><div class="k"><span>${esc(title)}</span>${k?b(k,o):''}</div><div class="v">${main}</div><div class="s">${sub||''}</div></div>`;
const finPer=mu=>{let y=+mu.slice(0,4),m=+mu.slice(5);m=Math.ceil(m/3)*3;const fy=m>=4?y:y-1;return m===3?'Apr '+fy+' to Mar '+y:'Apr to '+MON[m-1]+' '+y;};
const periodOf=(k,mu)=>!mu?'':/^r_f/.test(k)?finPer(mu)+' (year to date)':TK.periodText(k,mu);
const th=(c,l)=>`<th scope="col"><button type="button" class="rs-sort" data-rs="sort:${c}">${l}${st.sort===c?(st.dir>0?' ▲':' ▼'):''}</button></th>`;
const sortRows=(rows)=>{if(!st.sort)return rows;return rows.slice().sort((a,c)=>{const x=a.s[st.sort],y=c.s[st.sort];if(x==null&&y==null)return 0;if(x==null)return 1;if(y==null)return -1;return (x>y?1:x<y?-1:0)*st.dir;});};
const tname=t=>`<a class="rs-t" data-rs="tr:${t}" href="#">${esc(nm(t))}</a>`;
const table=(cols,rows)=>`<div class="rs-tw"><table><thead><tr><th scope="col">Trust</th>${cols.map(c=>th(c[0],c[1])).join('')}</tr></thead><tbody>${sortRows(rows).map(r=>`<tr><td>${tname(r.t)}${O.area()==='SE'?` <span class="rs-note" style="margin:0">${ICBS_SHORT[X.x[r.t].icb]}</span>`:''}</td>${cols.map(c=>`<td>${r.h[c[0]]||'–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const val=(k,o,dpOver)=>{const [v,mu]=at(k,o);return {v,mu,h:v==null?'–':`<span class="${flag(k,v)}">${fmt(k,v)}</span>${b(k,o)}`};};

// area summary cards
function areaCards(a){
  const c=[];const ag=a==='SE'?'SE':a;
  const fv=at('r_fvar',ag);c.push(card('Finance: variance to plan, acute trusts','r_fvar',ag,fmt('r_fvar',fv[0]),fv[1]?periodOf('r_fvar',fv[1]):''));
  const wl=chg('r_wl',ag);c.push(card('Elective waiting list','r_wl',ag,fmt('r_wl',wl.v),wl.pc!=null?`<span class="${pcls(wl.pc,'down')}">${sg(wl.pc,1,'%')}</span> on ${lab(wl.mu0)} · ${lab(wl.mu)}`:lab(wl.mu)));
  const r18=chg('r_18',ag);c.push(card('Waiting under 18 weeks','r_18',ag,fmt('r_18',r18.v),r18.d!=null?`<span class="${pcls(r18.d,'up')}">${sg(r18.d,1,' pts')}</span> on a year earlier`:''));
  const n52=chg('r_52',ag);c.push(card('Waiting over 52 weeks','r_52',ag,fmt('r_52',n52.v),n52.pc!=null?`<span class="${pcls(n52.pc,'down')}">${sg(n52.pc,0,'%')}</span> on a year earlier`:''));
  const n65=chg('r_65',ag);c.push(card('Waiting over 65 weeks','r_65',ag,fmt('r_65',n65.v),n65.v0!=null?`${fmt('r_65',n65.v0)} a year earlier`:''));
  const w=chg('r_wall',ag);c.push(card(a==='SE'?'Staff in post, all SE trusts':'Staff in post, ICS area','r_wall',ag,fmt('r_wall',w.v),w.pc!=null?`${sg(w.pc,1,'%')} on ${lab(w.mu0)} · ${lab(w.mu)}`:(w.mu?lab(w.mu)+' (area series starts Sep 25)':'')));
  const sk=at('r_sick',ag);c.push(card('Sickness absence','r_sick',ag,fmt('r_sick',sk[0]),sk[1]?lab(sk[1])+' · England '+fmt('r_sick',at('r_sick','ENG',sk[1])[0]):''));
  if(a!=='SE'){const ic=chg('r_wicb',a);c.push(card('ICB own staff','r_wicb',a,fmt('r_wicb',ic.v),ic.pc!=null?`${sg(ic.pc,0,'%')} on a year earlier`:lab(ic.mu)));}
  return `<div class="rs-cards">${c.join('')}</div>`;}


// elective cards with projection against the national RTT standards
const ser=(k,o)=>{const s=D.s[k];const v=s&&s.v[o];if(!v)return null;const ms=D.months.slice(0,v.length);const cut=ms.indexOf(month());const n=cut>=0?cut+1:ms.length;return {m:ms.slice(0,n),v:v.slice(0,n)};};
function projCard(title,k,o,main,sub,pk,clamp){const P=window.PROJ;const s=ser(pk,o);if(!P||!s)return card(title,k,o,main,sub);const f=P.fit(s.m,s.v,12);const J=P.judge(pk,f,clamp);const u=P.STD[pk].unit;
  const fm=v=>pk==='r_65'?Math.round(Math.max(0,v)).toLocaleString('en-GB'):(Math.round(v*10)/10).toFixed(1)+u;
  const slope=f?`Last 12 months: ${f.slope>=0?'+':'−'}${pk==='r_65'?Math.round(Math.abs(f.slope*12)).toLocaleString('en-GB'):(Math.abs(f.slope*12)).toFixed(1)+(u==='%'?' pts':'')} a year`:'';
  const lines=(J||[]).map(j=>`<div class="${j.ok?'rs-good':'rs-bad'}" style="font-weight:600">${j.ok?'On track':'Off track'}: ${fm(j.v)} by ${P.lab(j.m)} on this slope (standard ${pk==='r_65'?'zero':(P.STD[pk].hi?'':'under ')+j.g+u})</div>`).join('');
  const need=(J||[]).filter(j=>!j.ok).map(j=>`needs ${j.need>=0?'+':'−'}${pk==='r_65'?Math.round(Math.abs(j.need*12)).toLocaleString('en-GB'):(Math.abs(j.need*12)).toFixed(1)+(u==='%'?' pts':'')} a year to ${P.lab(j.m)}`).join('; ');
  return `<div class="rs-card"><div class="k"><span>${esc(title)}</span>${k?b(k,o):''}</div><div class="v">${main}</div><div class="s">${sub||''}</div>${P.chart(s.m,s.v,f,pk,{clamp})}<div class="s">${slope}${need?'; '+need:''}.</div>${lines}</div>`;}
function elCards(a){const c=[];const ag=a==='SE'?'SE':a;
  const wl=chg('r_wl',ag);let wlp='';const ws=ser('r_wl',ag);if(window.PROJ&&ws){const f=window.PROJ.fit(ws.m,ws.v,12);if(f)wlp=`<div class="s">Last 12 months: ${f.slope>=0?'+':'−'}${Math.round(Math.abs(f.slope*12)).toLocaleString('en-GB')} a year; ${Math.round(f.at('2027-03')).toLocaleString('en-GB')} by Mar 27 on this slope. There is no national standard for list size: the standards are on waiting times.</div>`;}
  c.push(`<div class="rs-card"><div class="k"><span>Elective waiting list</span>${b('r_wl',ag)}</div><div class="v">${fmt('r_wl',wl.v)}</div><div class="s">${wl.pc!=null?`<span class="${pcls(wl.pc,'down')}">${sg(wl.pc,1,'%')}</span> on ${lab(wl.mu0)} · ${lab(wl.mu)}`:lab(wl.mu)}</div>${wlp}</div>`);
  const r18=chg('r_18',ag);c.push(projCard('Waiting under 18 weeks','r_18',ag,fmt('r_18',r18.v),r18.d!=null?`<span class="${pcls(r18.d,'up')}">${sg(r18.d,1,' pts')}</span> on a year earlier`:'','r_18',[0,100]));
  const n52=chg('r_52',ag),p52=at('r_52p',ag);c.push(projCard('Waiting over 52 weeks','r_52',ag,fmt('r_52',n52.v),`${p52[0]!=null?fmt('r_52p',p52[0])+' of the list; ':''}${n52.pc!=null?`<span class="${pcls(n52.pc,'down')}">${sg(n52.pc,0,'%')}</span> on a year earlier`:''}`,'r_52p',[0,100]));
  const n65=chg('r_65',ag);c.push(projCard('Waiting over 65 weeks','r_65',ag,fmt('r_65',n65.v),n65.v0!=null?`${fmt('r_65',n65.v0)} a year earlier`:'','r_65',[0,1e9]));
  return `<div class="rs-cards rs-cards-el">${c.join('')}</div><p class="rs-note">Projection: a straight line through the last 12 months, carried forward (dashed). Circles mark the national standards: 70% within 18 weeks by March 2027 and 92% by March 2029; under 1% of the list waiting over 52 weeks by March 2027; no one waiting over 65 weeks. If the slope is shallower than the slope needed, the area is off track.</p>`;}

function wfCards(a){const c=[];const ag=a==='SE'?'SE':a;
  const w=chg('r_wall',ag);c.push(card(a==='SE'?'Staff in post, all SE trusts':'Staff in post, ICS area','r_wall',ag,fmt('r_wall',w.v),w.pc!=null?`${sg(w.pc,1,'%')} on ${lab(w.mu0)} · ${lab(w.mu)}`:(w.mu?lab(w.mu):'')));
  const d=chg('r_wdoc',ag);if(d.v!=null)c.push(card('Doctors','r_wdoc',ag,fmt('r_wdoc',d.v),d.pc!=null?`${sg(d.pc,1,'%')} on a year earlier`:lab(d.mu)));
  const n=chg('r_wnur',ag);if(n.v!=null)c.push(card('Nurses and health visitors','r_wnur',ag,fmt('r_wnur',n.v),n.pc!=null?`${sg(n.pc,1,'%')} on a year earlier`:lab(n.mu)));
  const i=chg('r_winfra',ag);if(i.v!=null)c.push(card('Corporate and infrastructure staff','r_winfra',ag,fmt('r_winfra',i.v),i.pc!=null?`${sg(i.pc,1,'%')} on a year earlier`:lab(i.mu)));
  const sk=at('r_sick',ag);c.push(card('Sickness absence','r_sick',ag,fmt('r_sick',sk[0]),sk[1]?lab(sk[1])+' · England '+fmt('r_sick',at('r_sick','ENG',sk[1])[0]):''));
  if(a!=='SE'){const ic=chg('r_wicb',a);c.push(card('ICB own staff','r_wicb',a,fmt('r_wicb',ic.v),ic.pc!=null?`${sg(ic.pc,0,'%')} on a year earlier`:lab(ic.mu)));}
  return `<div class="rs-cards">${c.join('')}</div>`;}
// ---------- views ----------
function vSum(){
  const a=O.area();const rows=trusts().map(t=>{const x=X.x[t];const fp=at('r_fpct',t),fe=at('r_feff',t),w=chg('r_wall',t),sk=at('r_sick',t),wl=chg('r_wl',t),r18=at('r_18',t),n52=at('r_52',t),n65=at('r_65',t);
    return {t,s:{fs:x.fin_score,fp:fp[0],fe:fe[0],w:w.pc,sk:sk[0],wl:wl.pc,r18:r18[0],n52:n52[0],n65:n65[0]},h:{fs:scoreChip(x.fin_score),fp:val('r_fpct',t).h,fe:val('r_feff',t).h,w:w.pc!=null?`<span class="${pcls(w.pc,null)}">${sg(w.pc,1,'%')}</span>${b('r_wall',t)}`:'–',sk:val('r_sick',t).h,wl:wl.pc!=null?`<span class="${pcls(wl.pc,'down')}">${sg(wl.pc,1,'%')}</span>${b('r_wl',t)}`:'–',r18:val('r_18',t).h,n52:val('r_52',t).h,n65:val('r_65',t).h}};});
  const fpm=at('r_fpct','RTK')[1],wm=at('r_wall','RTK')[1],em=at('r_wl','RTK')[1];
  return `${areaCards(a)}
  <h3>Acute trusts${a==='SE'?'':' in '+esc(ICBN[a])}</h3>
  ${table([['fs','Finance score'],['fp','Variance, % of turnover'],['fe','Savings delivered'],['w','Staff, change on a year'],['sk','Sickness'],['wl','Waiting list, change on a year'],['r18','Under 18 weeks'],['n52','Over 52 weeks'],['n65','Over 65 weeks']],rows)}
  <p class="rs-note">Finance: ${esc(periodOf('r_fpct',fpm))}; finance score 1 best, 4 worst, Oversight Framework Q2 2026/27. Staff: ${esc(lab(wm))}. Elective: ${esc(lab(em))}. Red and green mark trusts outside the middle half of English acute trusts where a national band exists. Select a trust for its full profile; the trend icon opens each measure over 24 months.</p>`;}

function vFin(){
  const a=O.area();const sys=ICBS.filter(g=>a==='SE'||g===a);
  const sysT=`<div class="rs-tw"><table><thead><tr><th scope="col">ICB (system)</th><th>YTD plan</th><th>YTD actual</th><th>Variance</th><th>Savings delivered</th><th>DSF 2026/27</th><th>2025/26 variance to plan</th></tr></thead><tbody>${sys.map(g=>{const s=X.sys[g];const o=X.sysOut2526[g];return `<tr><td>${esc(ICBN[g])}</td><td>${money(s.plan)}</td><td>${money(s.act)}</td><td class="${s.var<-1?'rs-bad':''}">${money(s.var)}</td><td>${Math.round(100*s.eff_act/s.eff_plan)}%</td><td>${money(s.dsf)}</td><td>${typeof o==='number'?money(o):esc(o)}</td></tr>`;}).join('')}</tbody></table></div>
  <p class="rs-note">System = every NHS provider in the ICB plus the ICB itself, April to September 2026 (NHS England Q2 report).${sys.includes('QKS')?' Kent and Medway ICB plans a £50.8m deficit for the year before deficit support funding (DSF).':''} 2025/26 figures are for the systems before the April 2026 mergers.</p>`;
  const rows=trusts().map(t=>{const x=X.x[t];const fa=at('r_fact',t),fv=at('r_fvar',t),fp=at('r_fpct',t),fe=at('r_feff',t);
    return {t,s:{fs:x.fin_score,fa:fa[0],fv:fv[0],fp:fp[0],fe:fe[0],dsf:x.dsf_pct,pl:x.plan_pct,o25:x.out2526x,rc:x.relcost},h:{fs:scoreChip(x.fin_score),fa:val('r_fact',t).h,fv:`<span class="${fv[0]!=null&&fv[0]<-1?'rs-bad':''}">${fmt('r_fvar',fv[0])}</span>${b('r_fvar',t)}`,fp:val('r_fpct',t).h,fe:`<span class="${fe[0]!=null&&fe[0]<75?'rs-bad':fe[0]>=98?'rs-good':''}">${fe[0]==null?'–':fe[0]+'%'}</span>${b('r_feff',t)}`,dsf:x.dsf_pct?x.dsf_pct.toFixed(1)+'%':'0%',pl:sg(x.plan_pct,1,'%'),o25:money(x.out2526x),rc:`${x.relcost.toFixed(1)} <span class="rs-note">(${x.relcost_rank}th)</span>`}};});
  // highlights
  const tot=k=>sys.reduce((x,g)=>x+(X.sys[g][k]||0),0);const vT=tot('var'),pT=tot('plan'),aT=tot('act'),eP=tot('eff_plan'),eA=tot('eff_act'),dT=tot('dsf');
  const o25=g=>{const o=X.sysOut2526[g];if(typeof o==='number')return o;const m=String(o).match(/[+−-]?\d+(\.\d+)?/g);return m?m.reduce((x,v)=>x+parseFloat(v.replace('−','-')),0):0;};const oT=sys.reduce((x,g)=>x+o25(g),0);
  const tr=trusts();const behind=tr.map(t=>({t,v:at('r_fvar',t)[0],p:at('r_fpct',t)[0],e:at('r_feff',t)[0]})).filter(r=>r.v!=null);
  const late=behind.filter(r=>r.v<-1).sort((x,y)=>x.v-y.v),lowS=behind.filter(r=>r.e!=null&&r.e<75).sort((x,y)=>x.e-y.e),dsfT=tr.map(t=>({t,d:X.x[t].dsf,p:X.x[t].dsf_pct})).filter(r=>r.d>0).sort((x,y)=>y.p-x.p);
  const worstSys=sys.slice().sort((x,y)=>X.sys[x].var-X.sys[y].var)[0];
  const kc=(t,v,s,cls,tip)=>`<div class="rs-card" data-tip="${esc(t)}||${esc(tip)}"><div class="k"><span>${esc(t)}</span></div><div class="v ${cls||''}">${v}</div><div class="s">${s}</div></div>`;
  const SRC='NHS England financial performance report, Q2 2026/27 (systems: every NHS provider plus the ICB)';
  const cards=`<div class="rs-cards">${kc('Variance to plan, year to date',money(vT),'April to September 2026; plan '+money(pT)+', actual '+money(aT),vT<-1?'rs-bad':'',SRC)}${kc('Savings delivered',Math.round(100*eA/eP)+'%',money(eA)+' of '+money(eP)+' planned, year to date',eA/eP<0.9?'rs-bad':'',SRC)}${kc('Deficit support funding, 2026/27',money(dT),'Planned support to reach a balanced plan',dT>50?'rs-bad':'',SRC)}${kc('2025/26 variance to plan',money(oT),'Systems as they were before the April 2026 mergers',oT<-20?'rs-bad':oT>0?'rs-good':'','NHS England, 2025/26 month 12 financial performance (systems before the April 2026 mergers)')}</div>`;
  const pts=[];
  pts.push(`${esc(ICBN[a])} systems are ${money(Math.abs(vT)).replace(/[+−]/,'')} ${vT<0?'behind':'ahead of'} plan at September 2026 (a year-to-date deficit of ${money(Math.abs(aT)).replace('−','')} against ${money(Math.abs(pT)).replace('−','')} planned)${sys.length>1?`; the largest gap is ${esc(ICBN[worstSys])} (${money(X.sys[worstSys].var)})`:''}.`);
  if(late.length)pts.push(`Acute trusts more than £1m behind plan: ${late.map(r=>`${esc(nm(r.t))} ${money(r.v)}${r.p!=null?' ('+sg(r.p,1,'%')+' of turnover)':''}`).join('; ')}.`);else pts.push('No acute trust is more than £1m behind plan.');
  if(lowS.length)pts.push(`Savings below 75% of plan: ${lowS.map(r=>`${esc(nm(r.t))} ${r.e}%`).join('; ')}. Trusts on plan with low savings delivery are likely relying on one-off measures.`);
  if(dsfT.length)pts.push(`Most reliant on deficit support (share of turnover): ${dsfT.slice(0,3).map(r=>`${esc(nm(r.t))} ${r.p}% (${money(r.d)})`).join('; ')}.`);
  if(sys.includes('QKS'))pts.push(`Kent and Medway: close to plan this year (${money(X.sys.QKS.var)}, almost all at Medway), but its plan is a ${money(Math.abs(X.sys.QKS.icb_plan_fy||0))} deficit before ${money(X.sys.QKS.dsf)} of deficit support, the largest in the South East, after missing its 2025/26 plan by ${money(Math.abs(o25('QKS')))} (−3.5% of turnover).`);
  const hl=`<h3>Highlights</h3>${cards}<div class="rs-card" style="margin:10px 0"><ul style="margin:0;padding-left:18px;line-height:1.5">${pts.map(p=>`<li>${p}</li>`).join('')}</ul></div>`;
  return `${hl}<h3>Systems, April to September 2026</h3>${sysT}
  <h3>Acute trusts</h3>
  ${table([['fs','Finance score'],['fa','YTD surplus or deficit'],['fv','Variance to plan'],['fp','Variance, % of turnover'],['fe','Savings delivered'],['dsf','DSF, % of turnover'],['pl','2026/27 plan before DSF'],['o25','2025/26 outturn before DSF'],['rc','Relative cost (100 = average)']],rows)}
  <p class="rs-note">Year-to-date figures restart each April, so the trend line steps back at Q1. Savings delivered is published by trust from 2026/27 only. Relative cost is the National Cost Collection index, with national rank of 133. Sources: NHS England financial performance reports (quarterly, from October 2024); Oversight Framework Q2 2026/27.</p>`;}

function vWf(){
  const a=O.area();const rows=trusts().map(t=>{const x=X.x[t];const w=chg('r_wall',t),d=chg('r_wdoc',t),n=chg('r_wnur',t),i=chg('r_winfra',t),sk=at('r_sick',t);
    const pc=(c,k)=>c.pc!=null?`${sg(c.pc,1,'%')}${b(k,t)}`:'–';
    return {t,s:{w:w.v,wc:w.pc,d:d.pc,n:n.pc,i:i.pc,sk:sk[0],en:x.engage,ag:x.agency,ps:x.people_seg},h:{w:val('r_wall',t).h,wc:pc(w,'r_wall'),d:pc(d,'r_wdoc'),n:pc(n,'r_wnur'),i:pc(i,'r_winfra'),sk:val('r_sick',t).h,en:`${x.engage.toFixed(2)} <span class="rs-note">(${x.engage_rank}th)</span>`,ag:scoreChip(x.agency),ps:scoreChip(x.people_seg)}};});
  const wm=at('r_wall','RTK')[1];
  return `${wfCards(a)}<h3>Acute trusts</h3>
  ${table([['w','Staff (FTE)'],['wc','Change on a year'],['d','Doctors'],['n','Nurses'],['i','Corporate staff'],['sk','Sickness'],['en','Staff engagement (/10)'],['ag','Agency band'],['ps','People segment']],rows)}
  <p class="rs-note">Staff in post at ${esc(lab(wm))}, full-time equivalent, compared with 12 months earlier. Doctors rotate each August, so their numbers step up then. Engagement is the 2025 NHS Staff Survey theme score with national rank of 133; agency band and people segment are 1 (best) to 4 (worst), Oversight Framework Q2 2026/27. Sources: NHS Workforce Statistics; NHS Sickness Absence Rates.</p>`;}

function vEl(){
  const a=O.area();const rows=trusts().map(t=>{const x=X.x[t];const wl=chg('r_wl',t),s3=roll('r_stops',t,3),n3=roll('r_newp',t,3);
    const P=window.PROJ,s18=ser('r_18',t),s52=ser('r_52p',t),f18=P&&s18?P.fit(s18.m,s18.v,12):null,f52=P&&s52?P.fit(s52.m,s52.v,12):null;const j18=f18?Math.min(100,f18.at('2027-03')):null,j52=f52?Math.max(0,f52.at('2027-03')):null;
    return {t,s:{j18,sl:f18?f18.slope*12:null,j52,wl:wl.v,wc:wl.pc,r18:at('r_18',t)[0],n52:at('r_52',t)[0],p52:at('r_52p',t)[0],n65:at('r_65',t)[0],st:s3&&s3.pc,np:n3&&n3.pc,dm:x.dm01},h:{j18:j18==null?'–':`<span class="${j18>=70?'rs-good':'rs-bad'}">${j18.toFixed(1)}%</span>`,sl:f18?`${f18.slope>=0?'+':'−'}${Math.abs(f18.slope*12).toFixed(1)} pts`:'–',j52:j52==null?'–':`<span class="${j52<=1?'rs-good':'rs-bad'}">${j52.toFixed(1)}%</span>`,wl:val('r_wl',t).h,wc:wl.pc!=null?`<span class="${pcls(wl.pc,'down')}">${sg(wl.pc,1,'%')}</span>`:'–',r18:val('r_18',t).h,n52:val('r_52',t).h,p52:val('r_52p',t).h,n65:val('r_65',t).h,st:s3?`<span class="${pcls(s3.pc,'up')}">${sg(s3.pc,1,'%')}</span>${b('r_stops',t)}`:'–',np:n3?`${sg(n3.pc,1,'%')}${b('r_newp',t)}`:'–',dm:`${x.dm01.toFixed(1)}% <span class="rs-note">(${x.dm01_rank}th)</span>`}};});
  const em=at('r_wl','RTK')[1];const e=chg('r_wl','ENG'),e18=chg('r_18','ENG'),e52=chg('r_52','ENG');
  return `${elCards(a)}<p class="rs-note">England at ${esc(lab(e.mu))}: waiting list ${fmt('r_wl',e.v)} (${sg(e.pc,1,'%')} on a year earlier); ${fmt('r_18',e18.v)} under 18 weeks (${sg(e18.d,1,' pts')}); ${fmt('r_52',e52.v)} over 52 weeks (${sg(e52.pc,0,'%')}).</p>
  <h3>Acute trusts</h3>
  ${table([['wl','Waiting list'],['wc','Change on a year'],['r18','Under 18 weeks'],['sl','Under 18 weeks: change a year (last 12 months)'],['j18','Under 18 weeks: projected Mar 27 (standard 70%)'],['n52','Over 52 weeks'],['p52','Over 52 weeks, % of list'],['j52','Over 52 weeks: projected Mar 27 (standard under 1%)'],['n65','Over 65 weeks'],['st','Clock stops, 3 months vs a year earlier'],['np','Referrals, 3 months vs a year earlier'],['dm','Diagnostics, 6+ weeks']],rows)}
  <p class="rs-note">Waiting times at ${esc(lab(em))}. Clock stops (completed pathways) are the nearest public measure of elective activity; validation of waiting lists also moves them. Diagnostics: share waiting 6 weeks or more, September 2026, with national rank. Projections carry the last 12 months’ straight-line trend forward to March 2027; green meets the standard, red misses it. Source: NHS England RTT full monthly extracts, all specialties and commissioners.</p>`;}

// productivity and conflict signals
function sigRows(){
  const m=month();const wm=at('r_wall','RTK',m)[1];
  return trusts().map(t=>{const x=X.x[t];const w=chg('r_wall',t,wm),s6=roll('r_stops',t,6),wl=chg('r_wl',t),n52=chg('r_52',t),fp=at('r_fpct',t),fe=at('r_feff',t),sk=at('r_sick',t),r18=at('r_18',t);
    const prod=(w.pc!=null&&s6)?((1+s6.pc/100)/(1+w.pc/100)-1)*100:null;
    return {t,x,w:w.pc,stops:s6&&s6.pc,prod,wl:wl.pc,n52:n52.pc,n52v:n52.v,fp:fp[0],fe:fe[0],sk:sk[0],r18:r18[0],s6};});}
function signals(rows){
  const e=chg('r_wl','ENG');const out=[];
  rows.forEach(r=>{const N=esc(nm(r.t));
    if(r.fe!=null&&r.fe<75&&r.w!=null&&r.w>1)out.push(['',`<b>${N}</b>: ${r.fe}% of planned savings delivered while staff grew ${sg(r.w,1,'%')} in a year.`]);
    if(r.fp!=null&&Math.abs(r.fp)<0.1&&r.fe!=null&&r.fe<70)out.push(['amb',`<b>${N}</b>: reports on plan, but only ${r.fe}% of savings delivered; the gap is being covered by one-off measures.`]);
    if(r.fp!=null&&r.fp<=-1.5)out.push(['',`<b>${N}</b>: ${sg(r.fp,2,'%')} of turnover behind plan year to date.`]);
    if(r.prod!=null&&r.prod<-4.5)out.push(['',`<b>${N}</b>: clock stops ${sg(r.stops,1,'%')} over six months while staff changed ${sg(r.w,1,'%')}: activity per member of staff down ${sg(r.prod,1,'%')}.`]);
    if(r.wl!=null&&e.pc!=null&&r.wl-e.pc>6)out.push(['amb',`<b>${N}</b>: waiting list ${sg(r.wl,1,'%')} on a year earlier (England ${sg(e.pc,1,'%')}).`]);
    if(r.n52!=null&&r.n52>20&&r.n52v>300)out.push(['',`<b>${N}</b>: ${Math.round(r.n52v).toLocaleString('en-GB')} waiting over 52 weeks, ${sg(r.n52,0,'%')} on a year earlier.`]);
    if(r.prod!=null&&r.prod>5&&r.w!=null&&r.w<0)out.push(['grn',`<b>${N}</b>: staff ${sg(r.w,1,'%')} while clock stops ${sg(r.stops,1,'%')}: more activity from fewer staff.`]);});
  return out;}
function scatter(rows){
  const P=rows.filter(r=>r.w!=null&&r.stops!=null);if(!P.length)return '';
  const W=720,H=380,l=56,rr=16,tp=20,bt=44;const xs=P.map(r=>r.w),ys=P.map(r=>r.stops);
  const x0=Math.min(-2,...xs)-1,x1=Math.max(2,...xs)+1,y0=Math.min(-4,...ys)-2,y1=Math.max(4,...ys)+2;
  const X_=v=>l+(v-x0)/(x1-x0)*(W-l-rr),Y_=v=>tp+(y1-v)/(y1-y0)*(H-tp-bt);
  const tick=(a,c,n)=>{const st=Math.max(1,Math.round((c-a)/n));const o=[];for(let v=Math.ceil(a/st)*st;v<=c;v+=st)o.push(v);return o;};
  let g='';tick(x0,x1,6).forEach(v=>{g+=`<line x1="${X_(v)}" x2="${X_(v)}" y1="${tp}" y2="${H-bt}" stroke="${v===0?'#9aa7b8':'#edf1f6'}"/><text x="${X_(v)}" y="${H-bt+16}" text-anchor="middle" fill="#5f6b7a">${v>0?'+':''}${v}%</text>`;});
  tick(y0,y1,6).forEach(v=>{g+=`<line x1="${l}" x2="${W-rr}" y1="${Y_(v)}" y2="${Y_(v)}" stroke="${v===0?'#9aa7b8':'#edf1f6'}"/><text x="${l-6}" y="${Y_(v)+4}" text-anchor="end" fill="#5f6b7a">${v>0?'+':''}${v}%</text>`;});
  const lo=Math.max(x0,y0),hi=Math.min(x1,y1);g+=`<line x1="${X_(lo)}" y1="${Y_(lo)}" x2="${X_(hi)}" y2="${Y_(hi)}" stroke="#8a96a8" stroke-dasharray="5 4"/><text x="${X_(hi)-4}" y="${Y_(hi)-6}" text-anchor="end" fill="#5f6b7a">Activity in step with staff</text>`;
  const boxes=P.map(r=>[X_(r.w)-7,Y_(r.stops)-7,14,14]);const hit=(a)=>boxes.some(q=>a[0]<q[0]+q[2]&&a[0]+a[2]>q[0]&&a[1]<q[1]+q[3]&&a[1]+a[3]>q[1])||a[0]<l||a[0]+a[2]>W-rr||a[1]<tp||a[1]+a[3]>H-bt;
  P.forEach(r=>{const bad=r.prod!=null&&r.prod<-4.5,good=r.prod!=null&&r.prod>5;const c=bad?'#a4161a':good?'#1b6e3a':'#8a96a8';const cx=X_(r.w),cy=Y_(r.stops);
    g+=`<circle cx="${cx}" cy="${cy}" r="6.5" fill="${c}" fill-opacity=".85"><title>${esc(nm(r.t))}: staff ${sg(r.w,1,'%')}, clock stops ${sg(r.stops,1,'%')}</title></circle>`;
    if(bad||good||Math.abs(r.stops)>9||Math.abs(r.w)>3.5){const tx=SHORT[r.t]||nm(r.t);const tw=tx.length*6.6+4,thh=15;
      const cand=[[cx+9,cy-thh/2,'start'],[cx-9-tw,cy-thh/2,'end'],[cx-tw/2,cy-8-thh,'middle'],[cx-tw/2,cy+8,'middle'],[cx+9,cy-thh-4,'start'],[cx+9,cy+4,'start']];
      let pick=cand.find(c0=>!hit([c0[0],c0[1],tw,thh]))||cand[0];boxes.push([pick[0],pick[1],tw,thh]);
      const ax=pick[2]==='start'?pick[0]:pick[2]==='end'?pick[0]+tw:pick[0]+tw/2;g+=`<text x="${ax}" y="${pick[1]+11.5}" text-anchor="${pick[2]}" fill="#1f1e1b">${esc(tx)}</text>`;}});
  const s6=P[0].s6;
  return `<div class="rs-tw" style="padding:6px 4px;max-width:780px"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Change in staff against change in elective activity, by acute trust">${g}<text x="${(l+W-rr)/2}" y="${H-8}" text-anchor="middle" fill="#3c4757">Change in staff (FTE) on a year earlier</text><text x="12" y="${tp-6}" fill="#3c4757">Clock stops, ${esc(lab(s6.from))}–${esc(lab(s6.mu))} vs a year earlier</text></svg></div>
  <p class="rs-note">Red: activity per member of staff down more than 4.5%. Green: up more than 5%. Below the dashed line, activity fell relative to staff.</p>`;}
function groupSig(list){const g={};list.forEach(([c,h])=>{const m=h.match(/^<b>(.*?)<\/b>: ([^]*)$/);const k=m?m[1]:'';(g[k]=g[k]||[]).push([c,m?m[2]:h]);});
  return Object.entries(g).map(([k,v])=>{const c=v.some(x=>x[0]==='')?'':v.some(x=>x[0]==='amb')?'amb':'grn';return `<div class="rs-sig ${c}"><b>${k}</b><ul style="margin:4px 0 0 18px;padding:0">${v.map(x=>`<li>${x[1].charAt(0).toUpperCase()+x[1].slice(1)}</li>`).join('')}</ul></div>`;}).join('');}
function vSig(){const rows=sigRows();const s=signals(rows);
  return `<p class="rs-lead">Where finance, workforce and elective recovery point in different directions. Signals are worked out automatically from the figures at the chosen month and refresh when the data does.</p>
  <h3>Staff against activity</h3>${scatter(rows)}
  <h3>Signals (${s.length})</h3>${s.length?groupSig(s):'<p>No signals for this selection.</p>'}
  <p class="rs-note">Rules: savings below 75% of plan with staff up more than 1%; on plan with savings below 70%; variance worse than 1.5% of turnover; activity per staff down more than 4.5%; waiting list growing 6 points faster than England; 52-week waits up more than 20% (where over 300); activity up with fewer staff (green).</p>`;}

// trust profile
function vTrust(t){
  const x=X.x[t];const row=(k,lbl)=>{const s=S(k);if(!s||!s.v[t])return '';const c=chg(k,t);const se=at(k,x.icb),en=at(k,'ENG');const ch=c.v0==null?'–':(s.unit==='%'?sg(c.d,s.dp,' pts'):s.unit==='£m'?sg(c.d,1,'m'):sg(c.pc,1,'%'));
    return `<tr><td>${esc(lbl||s.short)}</td><td class="${flag(k,c.v)}">${fmt(k,c.v)}</td><td>${esc(periodOf(k,c.mu))}</td><td>${c.v0==null?'–':fmt(k,c.v0)}</td><td>${ch}</td><td>${se[0]==null?'–':fmt(k,se[0])}</td><td>${en[0]==null?'–':fmt(k,en[0])}</td><td>${b(k,t)}</td></tr>`;};
  const tb=(rows)=>`<div class="rs-tw"><table><thead><tr><th scope="col">Measure</th><th>Latest</th><th>Period</th><th>A year earlier</th><th>Change</th><th>${esc(ICBN[x.icb])}</th><th>England</th><th>Trend</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  const r=sigRows().find(q=>q.t===t);const sigs=r?signals([r]):[];
  return `<p><button type="button" class="rs-back" data-rs="back">← All trusts</button></p><h2>${esc(nm(t))}</h2><p class="rs-lead">${esc(ICBN[x.icb])} ICB. Oversight Framework segment ${scoreChip(x.segment)} (rank ${x.seg_rank} of 133); finance score ${scoreChip(x.fin_score)}; people segment ${scoreChip(x.people_seg)}.</p>
  ${sigs.length?sigs.map(s=>`<div class="rs-sig ${s[0]}">${s[1]}</div>`).join(''):''}
  <h3>Finance</h3>${tb([row('r_fvar'),row('r_fact'),row('r_fpct'),row('r_feff')])}
  <p class="rs-note">2026/27 plan before DSF: ${sg(x.plan_pct,2,'%')} of turnover (rank ${x.plan_rank}). Deficit support funding: ${money(x.dsf)} (${x.dsf_pct}% of turnover). 2025/26 outturn: ${money(x.out2526)} including DSF, ${money(x.out2526x)} before. Relative cost index ${x.relcost.toFixed(1)} (rank ${x.relcost_rank}). Financial override: ${x.override?'applies':'does not apply'}. Year-to-date figures restart each April. ICB column adds up the ICB's acute trusts.</p>
  <h3>Workforce</h3>${tb([row('r_wall'),row('r_wdoc'),row('r_wnur'),row('r_winfra'),row('r_sick')])}
  <p class="rs-note">Staff engagement ${x.engage.toFixed(2)}/10 (rank ${x.engage_rank}); NHS Education and Training Survey ${x.nets.toFixed(1)}%. Temporary staffing bands (1 best, 4 worst): cost ${x.tempcost}, bank ${x.bank}, agency ${x.agency}. ICB column for staff is the ICS area.</p>
  <h3>Elective recovery</h3>${tb([row('r_wl'),row('r_18'),row('r_52'),row('r_52p'),row('r_65'),row('r_stops'),row('r_newp')])}
  <p class="rs-note">Diagnostics: ${x.dm01.toFixed(1)}% waiting 6 weeks or more, September 2026 (rank ${x.dm01_rank}). Clock stops and referrals are single months; see the Elective view for 3-month comparisons.</p>`;}

// ---------- public ----------
const SUBN={sum:'Summary',fi:'Finance',wf:'Workforce',el:'Elective recovery',sig:'Signals'};
R.view=(opts)=>{opts=opts||{};if(st.tr&&!T.includes(st.tr))st.tr=null;if(st.tr&&O.hideUHS()&&st.tr==='RHM')st.tr=null;
  const a=O.area();const body=st.tr?vTrust(st.tr):st.sub==='fi'?vFin():st.sub==='wf'?vWf():st.sub==='el'?vEl():st.sub==='sig'?vSig():vSum();
  return `<div class="rs">${opts.noTitle?'':`<h2>Finance, workforce and elective recovery${a==='SE'?'':' · '+esc(ICBN[a])}</h2><p class="rs-lead">Published NHS data for the 17 acute trusts and four ICBs, with trends over 24 months. Use the month bar to step back in time; every trend icon opens the full series.</p>`}
  ${st.tr?'':`<div class="rs-subs" role="group" aria-label="Views">${O.subs.map(s=>`<button type="button" data-rs="sub:${s}" aria-pressed="${st.sub===s}">${SUBN[s]}</button>`).join('')}</div>`}${body}</div>`;};
R.strip=(t,go)=>{if(!T.includes(t))return '';const x=X.x[t];const fp=at('r_fpct',t),fe=at('r_feff',t),w=chg('r_wall',t),r18=at('r_18',t),n52=at('r_52',t),wl=chg('r_wl',t);
  return `<div class="rs-strip rs" role="note"><b>Finance, staff and elective</b><span class="i">Finance score ${scoreChip(x.fin_score)}</span><span class="i">Variance ${fmt('r_fpct',fp[0])} of turnover${b('r_fpct',t)}</span><span class="i">Savings ${fe[0]==null?'–':fe[0]+'%'} of plan</span><span class="i">Staff ${sg(w.pc,1,'%')} on a year${b('r_wall',t)}</span><span class="i">Waiting list ${sg(wl.pc,1,'%')}${b('r_wl',t)}</span><span class="i">Under 18 weeks ${fmt('r_18',r18[0])}</span><span class="i">Over 52 weeks ${fmt('r_52',n52[0])}${b('r_52',t)}</span>${go?`<a data-rs-go="${t}" href="#">Full profile →</a>`:''}</div>`;};
R.click=e=>{const el=e.target.closest&&e.target.closest('[data-rs]');if(!el||e.target.closest('.tk-b'))return false;e.preventDefault();const [k,v]=el.dataset.rs.split(':');
  if(k==='sub'){st.sub=v;st.tr=null;st.sort=null;}else if(k==='tr'){st.tr=v;}else if(k==='back'){st.tr=null;}else if(k==='sort'){if(st.sort===v)st.dir=-st.dir;else{st.sort=v;st.dir=-1;}}
  save();O.rerender();if(k==='tr'||k==='back'||k==='sub'){const r=document.querySelector('.rs');if(r&&r.scrollIntoView)r.scrollIntoView({block:'start'});}return true;};
R.openTrust=t=>{st.tr=t;save();};
R.T=T;R.ICBN=ICBN;R.month=month;R.signals=()=>signals(sigRows());
})();
