// Specialty views across elective, workforce, finance and quality. Uses window.SPEC (series_spec.js),
// window.RESX and window.TKS (series_res.js) and the rs- styles from res.js. Published aggregate data only.
(function(){
'use strict';
const P=window.SPEC,X=window.RESX,D=window.TKS;if(!P||!X)return;
const T=['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR'];
const ICBN={SE:'South East',QRL:'Hampshire and Isle of Wight',QKS:'Kent and Medway',S9B9J:'Surrey and Sussex',S0E4D:'Thames Valley'};
const SH={QRL:'HIOW',QKS:'K&M',S9B9J:'S&S',S0E4D:'TV'};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nm=o=>(D&&D.names&&D.names[o])||ICBN[o]||o;
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];const lab=k=>MON[+k.slice(5)-1]+' '+k.slice(2,4);
const n0=v=>v==null||!isFinite(v)?'–':Math.round(v).toLocaleString('en-GB');
const n1=v=>v==null||!isFinite(v)?'–':(Math.round(v*10)/10).toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const sg=(v,dp,u)=>{if(v==null||!isFinite(v))return '–';const a=Math.abs(v).toFixed(dp);return (+a===0?'':v>0?'+':'−')+a+(u||'');};
const gbp=v=>v==null?'–':'£'+(v/1e6).toFixed(v>=1e7?1:2)+'m';
const S={}; window.SP=S;
let O={area:()=>'SE',hideUHS:()=>false,rerender:()=>{},onQuality:null,onFlow:null,app:'hub'};
const st={lens:'cts',pay:null,el:null};
S.init=o=>{Object.assign(O,o||{});try{const s=JSON.parse(sessionStorage.getItem('sp_'+O.app)||'null');if(s){st.lens=s.lens||'cts';st.pay=s.pay||null;}}catch(e){}};
const save=()=>{try{sessionStorage.setItem('sp_'+O.app,JSON.stringify({lens:st.lens,pay:st.pay}));}catch(e){}};
const pay=()=>st.pay||{basic:P.pay.basic.slice(),uplift:P.pay.uplift.slice(),pension:P.pay.pension,ni:P.pay.ni};
const perFTE=(g,p)=>{p=p||pay();const b=p.basic[g],gross=b*(1+p.uplift[g]/100);return gross+p.ni/100*Math.max(0,gross-P.pay.niThreshold)+p.pension/100*b;};
const L=k=>P.lens.find(x=>x.k===k)||P.lens[0];
const inArea=t=>{const a=O.area();return a==='SE'||X.x[t].icb===a;};
const rows=()=>T.filter(t=>inArea(t)&&!(O.hideUHS()&&t==='RHM'));
const aggT=()=>T.filter(inArea);
// medical staff
const med=(org,lk,yr)=>{const l=L(lk);const g=[0,0,0,0,0];l.wf.forEach(w=>{const v=P.med[org]&&P.med[org][w];if(v)v[yr].forEach((x,i)=>g[i]+=x);});return g;};
const medSum=(orgs,lk,yr)=>orgs.reduce((a,o)=>{med(o,lk,yr).forEach((x,i)=>a[i]+=x);return a;},[0,0,0,0,0]);
const cost=g=>g.reduce((s,f,i)=>s+f*perFTE(i),0);
const tot=g=>g.reduce((a,b)=>a+b,0);
// waits: [wl[5],over18[5],n52[5]]
const rtt=(org,lk)=>{const l=L(lk);if(!l.tf.length)return null;let out=null;l.tf.forEach(tf=>{const v=P.rtt[org]&&P.rtt[org][tf];if(!v)return;if(!out)out=[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]];v.forEach((a,i)=>a.forEach((x,j)=>out[i][j]+=x));});return out;};
const rttSum=(orgs,lk)=>{let o=null;orgs.forEach(t=>{const v=rtt(t,lk);if(!v)return;if(!o)o=[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]];v.forEach((a,i)=>a.forEach((x,j)=>o[i][j]+=x));});return o;};
const pchg=(a,b)=>b>=50?sg((a/b-1)*100,1,'%'):'–';
const in18=(v,j)=>v&&v[0][j]?100*(1-v[1][j]/v[0][j]):null;

const css=`.sp-pick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0 10px}.sp-pick select{font:600 14px system-ui,sans-serif;padding:7px 10px;border:1px solid #c9d6e8;border-radius:10px;background:#fff;color:#0f2d52;min-height:38px;max-width:100%}
.sp-bar{display:flex;height:14px;border-radius:4px;overflow:hidden;min-width:120px;background:#edf1f6}.sp-bar span{display:block;height:100%}
.sp-key{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;color:#3c4757;margin:4px 0}.sp-key i{display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.sp-ass{background:#fff;border:1px solid #dfe6ef;border-radius:12px;padding:8px 12px;margin:8px 0}.sp-ass summary{cursor:pointer;font-weight:600;color:#0f2d52}
.sp-ass table td,.sp-ass table th{text-align:left}.sp-ass input{width:96px;padding:4px 6px;border:1px solid #c9d6e8;border-radius:6px;font:13px system-ui,sans-serif}
.sp-links{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.sp-links button{border:1px solid #0f2d52;background:#fff;color:#0f2d52;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer}
.sp-warn{background:#fff8e6;border:1px solid #f1d38a;border-radius:10px;padding:8px 12px;font-size:13px;color:#5a4300;margin:8px 0}`;
if(!document.getElementById('sp-css')){const e=document.createElement('style');e.id='sp-css';e.textContent=css;document.head.appendChild(e);}
const GC=['#0f2d52','#3f6fb0','#7ea6dc','#b9cdea','#dde7f5'];
const bar=g=>{const t=tot(g);if(!t)return '<span class="rs-note">none recorded</span>';return `<div class="sp-bar" title="${P.pay.grades.map((n,i)=>n+': '+n1(g[i])).join('; ')}">${g.map((x,i)=>x>0?`<span style="width:${(100*x/t).toFixed(1)}%;background:${GC[i]}"></span>`:'').join('')}</div>`;};
const key=()=>`<div class="sp-key">${P.pay.grades.map((n,i)=>`<span><i style="background:${GC[i]}"></i>${n}</span>`).join('')}</div>`;
const picker=()=>`<div class="sp-pick"><label for="sp-sel"><b>Specialty</b></label><select id="sp-sel" data-sp-sel>${P.lens.map(l=>`<option value="${l.k}" ${l.k===st.lens?'selected':''}>${esc(l.n)}</option>`).join('')}</select></div>`;
const tname=t=>`<a class="rs-t" data-rs="tr:${t}" href="#">${esc(nm(t))}</a>${O.area()==='SE'?` <span class="rs-note" style="margin:0">${SH[X.x[t].icb]}</span>`:''}`;

function trendSVG(lk){const a=O.area();const v=rttSum(aggT(),lk),e=rtt('ENG',lk);if(!v)return '';const W=520,H=190,l=44,r=30,tp=16,bt=30;
  const s1=P.months.map((m,j)=>in18(v,j)),s2=P.months.map((m,j)=>in18(e,j));const all=s1.concat(s2).filter(x=>x!=null);let lo=Math.floor(Math.min(...all)/5)*5,hi=Math.ceil(Math.max(...all)/5)*5;if(hi-lo<10)hi=lo+10;
  const X_=j=>l+j*(W-l-r)/(P.months.length-1),Y_=x=>tp+(hi-x)/(hi-lo)*(H-tp-bt);let g='';for(let y=lo;y<=hi;y+=5)g+=`<line x1="${l}" x2="${W-r}" y1="${Y_(y)}" y2="${Y_(y)}" stroke="#edf1f6"/><text x="${l-6}" y="${Y_(y)+4}" text-anchor="end" fill="#5f6b7a">${y}%</text>`;
  P.months.forEach((m,j)=>g+=`<text x="${X_(j)}" y="${H-10}" text-anchor="middle" fill="#5f6b7a">${lab(m)}</text>`);
  const line=(s,c,w)=>`<polyline fill="none" stroke="${c}" stroke-width="${w}" points="${s.map((x,j)=>x==null?'':X_(j)+','+Y_(x)).join(' ')}"/>`+s.map((x,j)=>x==null?'':`<circle cx="${X_(j)}" cy="${Y_(x)}" r="3.5" fill="${c}"><title>${lab(P.months[j])}: ${n1(x)}%</title></circle>`).join('');
  g+=line(s2,'#9aa7b8',2)+line(s1,'#0f4c9c',2.5);g+=`<text x="${X_(4)-4}" y="${Y_(s1[4])-8}" text-anchor="end" fill="#0f4c9c" font-weight="600">${esc(ICBN[a])} ${n1(s1[4])}%</text><text x="${X_(4)-4}" y="${Y_(s2[4])+16}" text-anchor="end" fill="#5f6b7a">England ${n1(s2[4])}%</text>`;
  return `<div class="rs-tw" style="padding:6px;max-width:560px"><svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Share of patients waiting under 18 weeks">${g}</svg></div>`;}

function assumptions(){const p=pay();return `<details class="sp-ass"><summary>Cost assumptions (estimate; edit to test)</summary>
 <div class="rs-tw" style="border:0"><table><thead><tr><th>Grade</th><th>Basic pay (£ a year, full time)</th><th>Additional pay (%)</th><th>Cost per FTE</th></tr></thead><tbody>${P.pay.grades.map((n,i)=>`<tr><td>${n}</td><td><input type="number" step="500" data-sp-b="${i}" value="${p.basic[i]}" aria-label="${n} basic pay"></td><td><input type="number" step="1" data-sp-u="${i}" value="${p.uplift[i]}" aria-label="${n} additional pay"></td><td>£${n0(perFTE(i,p))}</td></tr>`).join('')}</tbody></table></div>
 <p>Employer pension <input type="number" step="0.1" data-sp-pen value="${p.pension}" aria-label="Employer pension percent">% of basic; employer National Insurance <input type="number" step="0.5" data-sp-ni value="${p.ni}" aria-label="Employer NI percent">% above £${n0(P.pay.niThreshold)}. <button type="button" class="rs-back" data-sp-reset>Reset</button></p>
 <p class="rs-note">${esc(P.pay.note)} This is an estimate of medical staff pay only: nursing, theatre, allied health and other staff are not recorded by specialty in published data, and actual pay depends on each trust's grade mix, seniority, job plans and locum spend.</p></details>`;}

// ---- views ----
S.elective=()=>{const a=O.area();const lk=st.lens;const l=L(lk);const PJ=window.PROJ;
  const pj=r=>{if(!PJ||!r)return {c:'–',p:'–',sp:''};const vals=P.months.map((m,i)=>r[0][i]?in18(r,i):null);const f=PJ.fit(P.months,vals,5);if(!f)return {c:'–',p:'–',sp:''};const v=Math.min(100,f.at('2027-03'));
    return {c:`${f.slope>=0?'+':'−'}${Math.abs(f.slope*12).toFixed(1)} pts`,p:`<span class="${v>=70?'rs-good':'rs-bad'}">${v.toFixed(0)}%</span>`,sp:PJ.chart(P.months,vals,f,'r_18',{W:120,H:34,clamp:[0,100],end:'2027-03'})};};
  const spRows=P.lens.filter(x=>x.tf.length).map(x=>{const v=rttSum(aggT(),x.k),e=rtt('ENG',x.k);return {x,v,e};}).filter(r=>r.v&&r.v[0][4]>0);
  const t1=`<div class="rs-tw"><table><thead><tr><th scope="col">Specialty</th><th>Waiting list, Oct 26</th><th>Change on Oct 25</th><th>Under 18 weeks</th><th>England</th><th>Under 18 weeks: trend and projection to Mar 27</th><th>Change a year</th><th>Projected Mar 27 (standard 70%)</th><th>Over 52 weeks</th><th>Change on Oct 25</th></tr></thead><tbody>${spRows.map(({x,v,e})=>{const c=(v[0][4]/v[0][2]-1)*100,r18=in18(v,4),e18=in18(e,4),q=pj(v);return `<tr><td><a class="rs-t" href="#" data-sp-go="${x.k}">${esc(x.n)}</a></td><td>${n0(v[0][4])}</td><td class="${c>3?'rs-dn':c<-3?'rs-up':''}">${sg(c,1,'%')}</td><td class="${r18<e18-5?'rs-bad':r18>e18+5?'rs-good':''}">${n1(r18)}%</td><td>${n1(e18)}%</td><td style="min-width:110px">${q.sp}</td><td>${q.c}</td><td>${q.p}</td><td>${n0(v[2][4])}</td><td>${v[2][2]?sg((v[2][4]/v[2][2]-1)*100,0,'%'):'–'}</td></tr>`;}).join('')}</tbody></table></div>`;
  const v=rttSum(aggT(),lk);
  const t2=!l.tf.length?`<p class="sp-warn">${esc(l.n)} has no separate waiting-list category in the national data; its patients are counted under "other" services.</p>`:`<div class="rs-tw"><table><thead><tr><th scope="col">Trust</th>${P.months.map(m=>`<th>${lab(m)}</th>`).join('')}<th>Change on a year</th><th>Under 18 weeks</th><th>Under 18 weeks: trend and projection</th><th>Projected Mar 27 (standard 70%)</th><th>Over 52 weeks</th></tr></thead><tbody>${rows().map(t=>{const r=rtt(t,lk);if(!r||!r[0][4]&&!r[0][2])return '';const q=pj(r);return `<tr><td>${tname(t)}</td>${r[0].map(x=>`<td>${n0(x)}</td>`).join('')}<td>${pchg(r[0][4],r[0][2])}</td><td>${r[0][4]?n1(in18(r,4))+'%':'–'}</td><td style="min-width:110px">${q.sp}</td><td>${q.p}</td><td>${n0(r[2][4])}</td></tr>`;}).join('')}</tbody></table></div>`;
  return `<h3>Waiting lists by specialty, ${esc(ICBN[a])}</h3>${t1}<p class="rs-note">Acute trusts as providers, October 2026 against October 2025. Specialties are national treatment functions. Select a specialty for trusts and trend. Trend lines use the five published snapshots (November 2024 to October 2026); the dashed line carries their straight-line trend to March 2027, and the circle marks the 70% standard.</p>
  ${picker()}<h3>${esc(l.n)}: trusts</h3>${t2}${l.tf.length?`<h3>${esc(l.n)}: share waiting under 18 weeks</h3>${trendSVG(lk)}`:''}
  <p class="rs-note">Trusts record some work under "other" treatment functions, so a specialty's list can look small where it sits elsewhere (for example, some cardiac surgery is recorded as other surgical services). Source: NHS England RTT full extracts.</p>`;};

S.workforce=()=>{const a=O.area();const lk=st.lens;const l=L(lk);
  const summ=P.lens.map(x=>{const g=medSum(aggT(),x.k,0),g0=medSum(aggT(),x.k,1);return {x,g,g0};}).filter(r=>tot(r.g)>0.5);
  const t1=`<div class="rs-tw"><table><thead><tr><th scope="col">Specialty</th><th>Consultants</th><th>All doctors</th><th>Grade mix</th><th>Change on Sep 25</th><th>Estimated medical pay cost a year</th></tr></thead><tbody>${summ.map(({x,g,g0})=>`<tr><td><a class="rs-t" href="#" data-sp-go="${x.k}">${esc(x.n)}</a></td><td>${n1(g[0])}</td><td>${n1(tot(g))}</td><td>${bar(g)}</td><td>${sg(tot(g)-tot(g0),1,'')}</td><td>${gbp(cost(g))}</td></tr>`).join('')}</tbody></table></div>`;
  const rs=rows().map(t=>({t,g:med(t,lk,0),g0:med(t,lk,1)})).filter(r=>tot(r.g)+tot(r.g0)>0);
  const t2=`<div class="rs-tw"><table><thead><tr><th scope="col">Trust</th>${P.pay.grades.map(n=>`<th>${n}</th>`).join('')}<th>All doctors</th><th>Change on Sep 25</th><th>Grade mix</th><th>Estimated pay cost a year</th></tr></thead><tbody>${rs.map(r=>`<tr><td>${tname(r.t)}</td>${r.g.map(x=>`<td>${n1(x)}</td>`).join('')}<td>${n1(tot(r.g))}</td><td>${sg(tot(r.g)-tot(r.g0),1,'')}</td><td>${bar(r.g)}</td><td>${gbp(cost(r.g))}</td></tr>`).join('')||`<tr><td colspan="10">No doctors recorded in this specialty in these trusts.</td></tr>`}</tbody></table></div>`;
  return `<h3>Doctors by specialty, ${esc(ICBN[a])}, September 2026</h3>${key()}${t1}<p class="rs-note">Full-time equivalent, acute trusts, by the specialty of each doctor's post. Change compares September 2025.</p>
  ${picker()}<h3>${esc(l.n)}: doctors by grade and trust</h3>${t2}${assumptions()}
  <p class="rs-note">Source: NHS Workforce Statistics, medical staff by grade and specialty, September 2025 and 2026. Doctors in training rotate, so trainee numbers move each August.</p>`;};

S.across=()=>{const a=O.area();const lk=st.lens;const l=L(lk);const g=medSum(aggT(),lk,0),g0=medSum(aggT(),lk,1),ge=med('ENG',lk,0);const v=rttSum(aggT(),lk),e=rtt('ENG',lk);
  const c=[];const card=(k,val,s)=>`<div class="rs-card"><div class="k"><span>${k}</span></div><div class="v">${val}</div><div class="s">${s||''}</div></div>`;
  c.push(card('Doctors (FTE)',n1(tot(g)),`${sg(tot(g)-tot(g0),1,'')} on Sep 25 · consultants ${n1(g[0])}`));
  c.push(card('Estimated medical pay cost',gbp(cost(g)),'a year, at current staffing'));
  c.push(card('Consultants per 100 in England',n1(ge[0]?100*g[0]/ge[0]:null),`England ${n0(ge[0])} consultant FTE`));
  if(v){c.push(card('Waiting list, Oct 26',n0(v[0][4]),v[0][2]?`${sg((v[0][4]/v[0][2]-1)*100,1,'%')} on Oct 25 (England ${sg((e[0][4]/e[0][2]-1)*100,1,'%')})`:''));
    c.push(card('Under 18 weeks',n1(in18(v,4))+'%',`England ${n1(in18(e,4))}%`));c.push(card('Over 52 weeks',n0(v[2][4]),`${n0(v[2][2])} a year earlier`));
    c.push(card('Patients waiting per consultant',n0(g[0]?v[0][4]/g[0]:null),`England ${n0(ge[0]?e[0][4]/ge[0]:null)}`));}
  const rs=rows().map(t=>{const m=med(t,lk,0),m0=med(t,lk,1),r=rtt(t,lk),fp=window.TK?TK.at('r_fpct',t)[0]:null;return {t,m,m0,r,fp};}).filter(x=>tot(x.m)+tot(x.m0)>0||(x.r&&x.r[0][4]>0));
  const t=`<div class="rs-tw"><table><thead><tr><th scope="col">Trust</th><th>Consultants</th><th>All doctors</th><th>Change on Sep 25</th><th>Grade mix</th><th>Estimated pay cost</th>${v?'<th>Waiting list</th><th>Change on a year</th><th>Under 18 weeks</th><th>Over 52 weeks</th><th>Waiting per consultant</th>':''}<th>Trust finance: variance, % of turnover</th></tr></thead><tbody>${rs.map(x=>{const r=x.r;return `<tr><td>${tname(x.t)}</td><td>${n1(x.m[0])}</td><td>${n1(tot(x.m))}</td><td>${sg(tot(x.m)-tot(x.m0),1,'')}</td><td>${bar(x.m)}</td><td>${gbp(cost(x.m))}</td>${v?`<td>${r?n0(r[0][4]):'–'}</td><td>${r?pchg(r[0][4],r[0][2]):'–'}</td><td>${r&&r[0][4]?n1(in18(r,4))+'%':'–'}</td><td>${r?n0(r[2][4]):'–'}</td><td>${r&&x.m[0]>=1?n0(r[0][4]/x.m[0]):'–'}</td>`:''}<td>${x.fp==null?'–':sg(x.fp,2,'%')}</td></tr>`;}).join('')}</tbody></table></div>`;
  const links=`<div class="sp-links">${l.q&&O.onQuality?`<button type="button" data-sp-q="${esc(l.q)}">Quality: ${esc(l.q)} →</button>`:''}${l.flow&&O.onFlow?`<button type="button" data-sp-flow>Urgent care flow →</button>`:''}<button type="button" data-sp-tab="el">Waits by trust and trend →</button><button type="button" data-sp-tab="wf">Doctors by grade →</button></div>`;
  return `<p class="rs-lead">One specialty across the domains: medical workforce and its estimated cost, elective waits, trust finances, with links to quality and flow.</p>${picker()}
  <div class="rs-cards">${c.join('')}</div>${key()}${links}
  <h3>${esc(l.n)} by trust</h3>${t}
  ${v?`<h3>Share waiting under 18 weeks</h3>${trendSVG(lk)}`:`<p class="sp-warn">${esc(l.n)} has no separate waiting-list category in the national data.</p>`}${assumptions()}
  <p class="rs-note">Doctors: September 2026, full-time equivalent, by specialty of post. Waits: October 2026, trusts as providers. Finance: trust-wide, year to date to September 2026, as no public source splits finance by specialty. Some trusts record cardiac and other work under "other" treatment functions, so specialty waits can be understated.</p>`;};

S.click=e=>{const t=e.target;let el;
  if((el=t.closest('[data-sp-go]'))){e.preventDefault();st.lens=el.dataset.spGo;save();O.rerender();return true;}
  if((el=t.closest('[data-sp-q]'))){e.preventDefault();O.onQuality&&O.onQuality(el.dataset.spQ);return true;}
  if(t.closest('[data-sp-flow]')){O.onFlow&&O.onFlow();return true;}
  if((el=t.closest('[data-sp-tab]'))){O.onTab&&O.onTab(el.dataset.spTab);return true;}
  if(t.closest('[data-sp-reset]')){st.pay=null;save();O.rerender();return true;}
  return false;};
S.change=e=>{const t=e.target;if(t.matches('[data-sp-sel]')){st.lens=t.value;save();setTimeout(()=>O.rerender(),0);return true;}
  const p=pay();let hit=false;if(t.matches('[data-sp-b]')){p.basic[+t.dataset.spB]=+t.value||0;hit=true;}else if(t.matches('[data-sp-u]')){p.uplift[+t.dataset.spU]=+t.value||0;hit=true;}else if(t.matches('[data-sp-pen]')){p.pension=+t.value||0;hit=true;}else if(t.matches('[data-sp-ni]')){p.ni=+t.value||0;hit=true;}
  if(hit){st.pay=p;save();const d=document.querySelector('details.sp-ass');const open=d&&d.open;setTimeout(()=>{O.rerender();if(open){const d2=document.querySelector('details.sp-ass');if(d2)d2.open=true;}},0);return true;}return false;};
S.lens=()=>st.lens;S.setLens=k=>{st.lens=k;save();};
S.api={med,cost,tot,L,P,aggT,perFTE,lens:()=>P.lens,names:()=>T,cur:()=>st.lens};
})();
