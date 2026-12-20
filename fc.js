/* Linked forecast: beds -> corridor care -> elective -> finance. Public data, estimates only. */
(function(){
'use strict';
const FC=window.FC,T=FC.T,CODES=Object.keys(T);
const ICBN={SE:'South East',QRL:'Hampshire and Isle of Wight',QKS:'Kent and Medway',S9B9J:'Surrey and Sussex',S0E4D:'Thames Valley'};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const lab=m=>MON[+m.slice(5)-1]+' '+m.slice(2,4);
const labL=m=>{const n=['January','February','March','April','May','June','July','August','September','October','November','December'];return n[+m.slice(5)-1]+' '+m.slice(0,4);};
const MS=[];{let y=2026,m=11;while(y<2029||(y===2029&&m<=3)){MS.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++;}}}
const idx=m=>MS.indexOf(m);
const fy=m=>{const y=+m.slice(0,4),mo=+m.slice(5);const s=mo>=4?y:y-1;return s+'/'+String(s+1).slice(2);};
const FYS=['2026/27','2027/28','2028/29'];
const KSH=1.224; // shape of waiting-time curve (see How it works)
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const n0=x=>x==null||isNaN(x)?'–':Math.round(x).toLocaleString('en-GB');
const n1=x=>x==null||isNaN(x)?'–':(Math.round(x*10)/10).toLocaleString('en-GB',{minimumFractionDigits:1,maximumFractionDigits:1});
const pc=(x,d)=>x==null||isNaN(x)?'–':(x*100).toFixed(d==null?1:d)+'%';
const money=x=>{if(x==null||isNaN(x))return '–';const a=Math.abs(x),s=x<-0.05?'−':x>0.05?'+':'';return s+'£'+(a>=100?Math.round(a):a.toFixed(1))+'m';};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

const DEF={planG:3,head:0,cDoc:115000,cNur:56000,cOth:40000,corrPrem:150,recruit:6000,prog:0.25,mob:25,payShare:75,cP1:34000,cP2:52000,docEl:40,uP1:180,uP2:320,uP3:200,addl:50,team:2,refG:3,occ:90,winter:3,prod:2,press:2,inc:1150,varc:25,fteCost:60000,nonpay:30,elShare:50,cash:50,bedday:562,elLos:2.5,elFte:30,maxCut:75};
const MYDEF={cut:30,other:1,cap:3,ref:3,eff:3};
let O={},st={mode:'cur',ctgt:'2027-12',ftgt:'2028/29',who:null,a:Object.assign({},DEF),my:Object.assign({},MYDEF)};
const PP=()=>{try{return JSON.parse(sessionStorage.getItem('fc_plan')||'{}')||{};}catch(e){return {};}};
const load=()=>{try{const s=JSON.parse(sessionStorage.getItem('fc_hub')||'null');if(s){st=Object.assign(st,s);st.a=Object.assign({},DEF,s.a||{});st.my=Object.assign({},MYDEF,s.my||{});}}catch(e){}};
const save=()=>{try{sessionStorage.setItem('fc_hub',JSON.stringify(st));}catch(e){}};

// ---------- per-trust inputs ----------
function baseline(c){const t=T[c];const out0=t.newp-((t.wl-(t.wlHist[t.wlHist.length-13]||t.wl))/12);const o=Math.max(out0,t.stops);
  const p0=t.in18/t.wl,ct0=t.wl/o;const theta=ct0*Math.pow(-Math.log(1-p0),1/KSH);
  const u2627=2*t.ytd-t.dsf;const effCur=t.turnover?t.effPlan/t.turnover*Math.min(1,(t.effPct||0)/100):0;
  return {o,p0,theta,u2627,effCur};}
function need0(c){const t=T[c],A=st.a;return Math.max(0,t.occ+t.ccWard-A.occ/100*t.beds,(t.ccED+t.ccWard)>0?t.ccED+t.ccWard:0);}
function curParams(c){const t=T[c],b=baseline(c);return {kind:'cur',nctrG:clamp(t.nctrYoY,-0.25,0.25),other:0,gp:0,gc:0,gr:st.a.refG/100,eff:b.effCur};}
function tgtMonths(){return Math.max(1,idx(st.ctgt)+1);}

// staff mix and cost per added FTE (whole-trust mix, published FTE)
function mixOf(c){const T2=window.TKS&&window.TKS.s;const last=a=>{if(!a)return null;for(let i=a.length-1;i>=0;i--)if(a[i]!=null)return a[i];return null;};
  const all=T2&&last(T2.r_wall&&T2.r_wall.v[c]),doc=T2&&last(T2.r_wdoc&&T2.r_wdoc.v[c]),nur=T2&&last(T2.r_wnur&&T2.r_wnur.v[c]);
  if(!all||!doc||!nur)return {doc:0.13,nur:0.33,oth:0.54};return {doc:doc/all,nur:nur/all,oth:Math.max(0,1-(doc+nur)/all)};}
function fteCostOf(c){const A=st.a,m=mixOf(c);return m.doc*A.cDoc+m.nur*A.cNur+m.oth*A.cOth;}
// ---------- simulation ----------
function sim(c,p){const t=T[c],A=st.a,b=baseline(c);const nd=need0(c);const Tc=tgtMonths();
  const r={ed:[],ward:[],freed:[],spare:[],wl:[],p18:[],out:[],fin:{},bedStops:0,capFte:0,parts:{}};
  let wl=t.wl;const stops0=t.stops,o0=b.o,treatShare=stops0/o0;
  const fyD={};FYS.forEach(f=>fyD[f]={inc:0,cost:0,beds:0,corr:0,staff:0,fte:0,within:0,above:0,unpaid:0,unpaidN:0});const pp=(PP()[c]||100)/100,plan0=stops0/pp,cap0=Math.min(stops0,plan0*(1+A.head/100));const fc0=fteCostOf(c);let elBedsLast=0,closedLast=0,extraTreatLast=0,capFteLast=0;const yr29={prodT:0,capT:0,bedStops:0};
  MS.forEach((m,i)=>{const yr=(i+1)/12,mo=+m.slice(5);
    let freed;if(p.kind==='cur'){freed=t.nctr*(1-Math.pow(1+p.nctrG,yr));}
    else{const ramp=Math.min(1,(i+1)/Tc);freed=(p.cut*t.nctr+p.other*t.beds)*ramp;}
    const win=[12,1,2,3].includes(mo)?A.winter/100*t.beds:0;const eff=freed-win;
    const cc0=t.ccED+t.ccWard,gap0=t.occ+t.ccWard-A.occ/100*t.beds,ex=nd-eff;let tot;
    if(nd>0)tot=ex<=nd?cc0*Math.max(0,ex)/nd:cc0+(ex-nd);else tot=Math.max(0,-eff-Math.max(0,-gap0));
    const shE=cc0>0?t.ccED/cc0:0.75;r.ed.push(tot*shE);r.ward.push(tot*(1-shE));r.freed.push(freed);
    const spare=Math.max(0,eff-nd);r.spare.push(spare);
    const elBeds=spare*A.elShare/100,closed=spare-elBeds;const bedStops=elBeds*30.4*0.92/A.elLos;
    const ref=t.newp*Math.pow(1+p.gr,yr);const pr=p.kind==='cur'?0:(p.prod!=null?p.prod:A.prod/100);const g=Math.pow(1+pr,yr)*Math.pow(1+p.gc,yr);
    const out=p.kind==='cur'?Math.max(0,ref+(o0-t.newp))+bedStops:o0*g+bedStops;wl=Math.max(ref*0.8,wl+ref-out);const ct=wl/out;const p18=Math.min(0.995,1-Math.exp(-Math.pow(b.theta/ct,KSH)));
    r.wl.push(wl);r.p18.push(p18);r.out.push(out);
    const prodT=o0*(Math.pow(1+pr,yr)-1)*treatShare,capT=p.kind==='cur'?(out-bedStops-o0)*treatShare:o0*Math.pow(1+pr,yr)*(Math.pow(1+p.gc,yr)-1)*treatShare;
    const extraT=prodT+capT+bedStops;
    const perFte=stops0/(t.fte*A.elFte/100); // treatments per elective FTE per month
    const capFte=Math.max(0,capT)/perFte;
    const f=fyD[fy(m)];const planT=plan0*Math.pow(1+A.planG/100,yr),act=stops0+extraT,paidAct=Math.min(act,planT*(1+A.head/100)),dInc=paidAct-cap0,within=Math.max(0,Math.min(act,planT)-cap0),above=dInc-within,unpaid=Math.max(0,act-planT*(1+A.head/100))-Math.max(0,stops0-plan0*(1+A.head/100));f.inc+=dInc*A.inc/1e6;f.within+=within*A.inc/1e6;f.above+=above*A.inc/1e6;f.unpaid+=Math.max(0,unpaid)*A.inc/1e6;f.unpaidN+=Math.max(0,unpaid);const stf=capFte*fc0*(1+A.nonpay/100)/12/1e6;f.staff+=stf;f.cost+=(prodT+bedStops)*A.inc*A.varc/100/1e6+Math.min(0,capT)*A.inc*A.varc/100/1e6+stf;f.beds+=closed*A.bedday*30.4*A.cash/100/1e6;f.corr+=(t.ccED+t.ccWard-tot)*30.4*A.corrPrem/1e6;
    if(m==='2028-09'){elBedsLast=elBeds;closedLast=closed;r.spareSep=spare;}
    if(fy(m)==='2028/29'){yr29.prodT+=prodT;yr29.capT+=capT;yr29.bedStops+=bedStops;}
    if(i===MS.length-1){extraTreatLast=extraT;capFteLast=capFte;r.parts=yr29;}
  });
  let cum=0;FYS.forEach((f,k)=>{if(k>0)cum+=(p.eff-A.press/100)*t.turnover;const d=fyD[f];r.fin[f]={u:b.u2627+cum+d.inc-d.cost+d.beds+d.corr,eff:cum,inc:d.inc,cost:d.cost,beds:d.beds,corr:d.corr,staff:d.staff,within:d.within,above:d.above,unpaid:d.unpaid,unpaidN:d.unpaidN};});
  r.fin.dsf=t.dsf;r.need=nd;r.elBeds=elBedsLast;r.closed=closedLast;r.extraT=extraTreatLast;r.capFte=capFteLast;r.p=p;r.b=b;
  const z=r.ed.map((x,i)=>x+r.ward[i]);let zi=-1;for(let i=z.length-1;i>=0;i--){if(z[i]>0.5)break;zi=i;}r.zero=zi>=0?MS[zi]:null;
  return r;}

// ---------- solver: what it takes ----------
function solve(c,prod){const t=T[c],A=st.a,cur=curParams(c);const nd=need0(c);
  const needBeds=nd>0?nd+A.winter/100*t.beds:0;
  let cut=t.nctr?needBeds/t.nctr:0,other=0;if(cut>A.maxCut/100){other=(needBeds-A.maxCut/100*t.nctr)/t.beds;cut=A.maxCut/100;}
  const p={kind:'need',cut:Math.max(0,cut)+0.002,other:Math.max(0,other),gc:0,gr:cur.gr,eff:0,prod:prod==null?null:prod};
  const at=(gc)=>{p.gc=gc;return sim(c,p).p18[MS.length-1];};
  if(at(0)<0.92){let lo=0,hi=0.6;for(let k=0;k<40;k++){const mid=(lo+hi)/2;if(at(mid)>=0.92)hi=mid;else lo=mid;}p.gc=hi;}else p.gc=0;
  p.eff=0;const r0=sim(c,p);const T0=t.turnover;
  const e2829=-r0.fin['2028/29'].u/(2*T0),e2728=-r0.fin['2027/28'].u/T0;
  p.eff=Math.max(0,st.ftgt==='2027/28'?Math.max(e2728,e2829):e2829)+A.press/100*0; // eff is gross; press already in sim
  return p;}
function params(c){if(st.mode==='cur')return curParams(c);if(st.mode==='need')return solve(c);
  const my=st.my;return {kind:'my',cut:my.cut/100,other:my.other/100,gc:my.cap/100,gr:my.ref/100,eff:my.eff/100};}

// ---------- areas ----------
function trusts(){const a=O.area?O.area():'SE',hide=O.hideUHS?O.hideUHS():false;return CODES.filter(c=>(a==='SE'||T[c].icb===a)&&!(hide&&c==='RHM'));}
function runAll(){const out={};for(const c of trusts())out[c]=sim(c,params(c));return out;}
function agg(R){const ks=Object.keys(R);const s={ed:MS.map(()=>0),ward:MS.map(()=>0),wl:MS.map(()=>0),in18:MS.map(()=>0),fin:{},freed:0,need:0,spare:0,elBeds:0,closed:0,extraT:0,capFte:0,nctr:0,beds:0,dsf:0,turn:0,
   parts:{prodT:0,capT:0,bedStops:0},effW:0,gcW:0,cutW:0,stops0:0};
  FYS.forEach(f=>s.fin[f]={u:0,eff:0,inc:0,cost:0,beds:0});
  for(const c of ks){const r=R[c],t=T[c],L=MS.length-1,ti=idx(st.ctgt);MS.forEach((m,i)=>{s.ed[i]+=r.ed[i];s.ward[i]+=r.ward[i];s.wl[i]+=r.wl[i];s.in18[i]+=r.wl[i]*r.p18[i];});
    FYS.forEach(f=>{for(const k in s.fin[f])s.fin[f][k]+=r.fin[f][k];});s.freed+=r.freed[ti];s.need+=r.need;s.spare+=r.spareSep||0;s.elBeds+=r.elBeds;s.closed+=r.closed;s.extraT+=r.extraT;s.capFte+=r.capFte;
    s.nctr+=t.nctr;s.beds+=t.beds;s.dsf+=t.dsf;s.turn+=t.turnover;for(const k in s.parts)s.parts[k]+=r.parts[k]||0;s.effW+=(r.p.eff||0)*t.turnover;s.gcW+=(r.p.gc||0)*t.stops;s.stops0+=t.stops;}
  s.p18=s.in18.map((x,i)=>s.wl[i]?x/s.wl[i]:null);const z=s.ed.map((x,i)=>x+s.ward[i]);let zi=-1;for(let i=z.length-1;i>=0;i--){if(z[i]>0.5)break;zi=i;}s.zero=zi>=0?MS[zi]:null;
  s.eff=s.turn?s.effW/s.turn:0;s.gc=s.stops0?s.gcW/s.stops0:0;return s;}
function hist(keys,field){const out={};for(const c of keys){const h=T[c].ccHist[field]||[];h.forEach((v,i)=>{if(v==null)return;out[i]=(out[i]||0)+v;});}return out;}

// ---------- charts ----------
function chart(o){const W=360,H=200,l=44,r=24,tp=14,bt=28;const n=o.months.length;const all=[];o.series.forEach(s=>s.v.forEach(x=>{if(x!=null)all.push(x);}));(o.targets||[]).forEach(t=>all.push(t.v));
  let lo=o.lo!=null?o.lo:Math.min(0,...all),hi=Math.max(...all,o.hiMin||0);if(o.hiCap!=null)hi=Math.min(o.hiCap,hi);if(hi<=lo)hi=lo+1;const step=o.step||niceStep((hi-lo)/4);lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const X=j=>l+j*(W-l-r)/(n-1),Y=v=>tp+(hi-v)/(hi-lo)*(H-tp-bt);let g='';
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<1e-9?'#9aa7b8':'#edf1f6'}"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#5f6b7a">${o.fmt(v)}</text>`;
  o.months.forEach((m,j)=>{if(m.endsWith('-03')||(n<12))g+=`<text x="${X(j)}" y="${H-9}" text-anchor="middle" font-size="11" fill="#5f6b7a">${lab(m)}</text><line x1="${X(j)}" x2="${X(j)}" y1="${H-bt}" y2="${H-bt+4}" stroke="#9aa7b8"/>`;});
  if(o.split!=null)g+=`<line x1="${X(o.split)}" x2="${X(o.split)}" y1="${tp}" y2="${H-bt}" stroke="#c9d6e8" stroke-dasharray="3 3"/><text x="${X(o.split)+4}" y="${tp+9}" font-size="10.5" fill="#5f6b7a">forecast</text>`;
  (o.targets||[]).forEach(t=>{const j=o.months.indexOf(t.m);if(j<0)return;g+=`<circle cx="${X(j)}" cy="${Y(t.v)}" r="5" fill="#fff" stroke="#b4232a" stroke-width="2"><title>${esc(t.label)}</title></circle>`;if(t.text)g+=`<text x="${X(j)-7}" y="${Y(t.v)-8}" text-anchor="end" font-size="10.5" fill="#b4232a">${esc(t.text)}</text>`;});
  o.series.forEach(s=>{let d='',pen=false;s.v.forEach((x,j)=>{if(x==null){pen=false;return;}d+=(pen?'L':'M')+X(j).toFixed(1)+' '+Y(x).toFixed(1);pen=true;});g+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w||2.2}" ${s.dash?'stroke-dasharray="5 4"':''}/>`;});
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(o.aria)}">${g}</svg>`;}
function niceStep(x){const p=Math.pow(10,Math.floor(Math.log10(x||1)));const f=x/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p;}
function barsFin(fin,dsf){const W=360,H=200,l=60,r=12,tp=16,bt=28;const vals=FYS.map(f=>fin[f].u);const rep=vals[0]+dsf;const all=vals.concat([rep,0]);let lo=Math.min(...all),hi=Math.max(...all);const step=niceStep((hi-lo)/4||1);lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;if(hi===lo)hi=lo+step;
  const Y=v=>tp+(hi-v)/(hi-lo)*(H-tp-bt),bw=60,gap=(W-l-r-3*bw)/3;let g='';for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${Math.abs(v)<1e-9?'#5f6b7a':'#edf1f6'}"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#5f6b7a">${money(v).replace('+','')}</text>`;
  FYS.forEach((f,k)=>{const x=l+gap/2+k*(bw+gap),v=vals[k];const y0=Y(0),y1=Y(v);g+=`<rect x="${x}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" rx="3" fill="${v>=-0.05?'#2f7d4f':'#b4232a'}"><title>${f}: ${money(v)} without deficit support</title></rect><text x="${x+bw/2}" y="${H-9}" text-anchor="middle" font-size="11" fill="#5f6b7a">${f}</text><text x="${x+bw/2}" y="${v>=0?y1-5:y1+13}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f2d52">${money(v)}</text>`;
    if(k===0&&dsf>0)g+=`<line x1="${x-4}" x2="${x+bw+4}" y1="${Y(rep)}" y2="${Y(rep)}" stroke="#0f4c9c" stroke-width="2.5"><title>2026/27 with deficit support: ${money(rep)}</title></line>`;});
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Underlying surplus or deficit by year">${g}</svg>`;}

// ---------- views ----------
const css=`<style>.fc-modes,.fc-tg{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.fc-modes button,.fc-tg button{border:1px solid #c9d6e8;background:#fff;color:#0f2d52;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:34px}.fc-modes button[aria-pressed=true],.fc-tg button[aria-pressed=true]{background:#0f2d52;color:#fff;border-color:#0f2d52}
.fc-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin:10px 0}.fc-p{background:#fff;border:1px solid #dfe6ef;border-radius:12px;padding:10px 12px}.fc-p h4{margin:0 0 2px;font:700 14px system-ui,sans-serif;color:#0f2d52}.fc-v{font:700 22px/1.2 system-ui,sans-serif;color:#0f2d52}.fc-s{font-size:12.5px;color:#3c4757;margin:2px 0 4px}
.fc-ok{color:#2f7d4f}.fc-no{color:#b4232a}.fc-link{background:#f4f7fb;border:1px solid #dfe6ef;border-radius:12px;padding:10px 14px;margin:8px 0;font-size:14px;line-height:1.5}.fc-link ol{margin:4px 0 0;padding-left:20px}.fc-lv{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px 16px;margin:8px 0}.fc-lv label{font-size:13px;color:#3c4757;display:block}.fc-lv input[type=range]{width:100%}
.fc-tag{display:inline-block;padding:1px 7px;border-radius:999px;font-size:12px;font-weight:600}.fc-g{background:#e3f1e8;color:#1f5c38}.fc-a{background:#fdf0d5;color:#7a4b00}.fc-r{background:#fbe3e4;color:#8c1a20}.fc-sel{font:14px system-ui,sans-serif;padding:5px 8px;border:1px solid #c9d6e8;border-radius:8px;margin-left:6px}
.fc-act td,.fc-act th{text-align:left!important;white-space:normal!important;vertical-align:top}.fc-act td:nth-child(2){min-width:280px}.fc-key{font-size:12px;color:#5f6b7a;display:flex;gap:12px;flex-wrap:wrap;margin-top:2px}.fc-key i{display:inline-block;width:14px;height:3px;vertical-align:middle;margin-right:4px}</style>`;
function controls(){const tl=trusts();const who=st.who&&tl.includes(st.who)?st.who:'';
  return `<div class="fc-modes" role="group" aria-label="Scenario">${[['cur','Current course'],['need','What it takes'],['my','My scenario']].map(([k,l])=>`<button type="button" data-fc-mode="${k}" aria-pressed="${st.mode===k}">${l}</button>`).join('')}</div>
  <div class="fc-tg" role="group" aria-label="Corridor care target"><span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center">Corridor care gone by</span>${[['2027-12','December 2027 (one year)'],['2028-12','December 2028 (national)']].map(([k,l])=>`<button type="button" data-fc-ct="${k}" aria-pressed="${st.ctgt===k}">${l}</button>`).join('')}
   <span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center;margin-left:8px">Break even without deficit support in</span>${['2027/28','2028/29'].map(k=>`<button type="button" data-fc-ft="${k}" aria-pressed="${st.ftgt===k}">${k}</button>`).join('')}</div>
  <label style="font-size:13px;color:#3c4757">Show<select class="fc-sel" data-fc-who aria-label="Area or trust"><option value="">${esc(ICBN[O.area()])}, all acute trusts</option>${tl.map(c=>`<option value="${c}" ${c===who?'selected':''}>${esc(T[c].name)}</option>`).join('')}</select></label>`;}
function levers(){if(st.mode!=='my')return '';const m=st.my;const sl=(k,l,min,max,step,u)=>`<label>${l}: <b>${m[k]}${u}</b><input type="range" min="${min}" max="${max}" step="${step}" value="${m[k]}" data-fc-my="${k}" aria-label="${esc(l)}"></label>`;
  return `<div class="fc-p"><h4>Your levers, applied to every trust shown</h4><div class="fc-lv">${sl('cut','Cut in patients ready to leave but still in hospital, by the target date',0,80,5,'%')}${sl('other','Other bed release (shorter stays, same-day care, virtual wards), % of beds',0,10,0.5,'%')}${sl('cap','Treatments added through extra capacity, a year (on top of productivity)',0,15,0.5,'%')}${sl('ref','Growth in referrals, a year',-2,8,0.5,'%')}${sl('eff','Efficiency delivered, % of turnover a year',0,8,0.25,'%')}</div></div>`;}
function assumptions(){const A=st.a;const f=(k,l,step,u)=>`<label>${l} <input type="number" step="${step}" value="${A[k]}" data-fc-a="${k}" style="width:90px" aria-label="${esc(l)}">${u||''}</label>`;
  return `<details class="sp-ass"><summary>Assumptions (edit to test)</summary><div class="fc-lv">${f('refG','Growth in referrals a year (current course and what it takes)',0.5,'%')}${f('occ','Bed occupancy at which corridor care stops',1,'%')}${f('winter','Extra winter demand, December to March, % of beds',0.5,'%')}${f('maxCut','Most that patients ready to leave can realistically be cut',5,'%')}${f('prod','Productivity gain a year (treatments with no extra staff)',0.5,'%')}${f('elShare','Share of spare beds given to planned surgery',5,'%')}${f('elLos','Average stay of a planned inpatient',0.5,' days')}${f('inc','Income per extra treatment',50,' £')}${f('varc','Variable cost of a treatment with existing staff',5,'% of income')}${f('elFte','Share of staff who deliver planned care',5,'%')}${f('fteCost','Cost per added full-time staff member',1000,' £')}${f('nonpay','Non-pay on top of added staff',5,'%')}${f('bedday','Cost of a bed day',10,' £')}${f('cash','Share of savings from closed beds that is cashable',5,'%')}${f('press','Cost pressure not covered by funding, % of turnover a year',0.25,'%')}${f('planG','Growth in planned (funded) elective activity a year',0.5,'%')}${f('head','Activity above plan the ICB can still pay for, % of plan',1,'%')}${f('corrPrem','Extra staffing cost of each corridor-care patient day',10,' £')}${f('cDoc','Cost of an added doctor (pay and employer costs)',1000,' £')}${f('cNur','Cost of an added nurse or midwife',1000,' £')}${f('cOth','Cost of other added staff (clinical support, therapy, admin)',1000,' £')}${f('recruit','One-off recruitment and induction per added staff member',500,' £')}${f('prog','One-off improvement programme per trust',0.05,' £m')}${f('mob','Mobilisation of new community capacity (one-off, % of a year’s cost)',5,'%')}${f('payShare','Share of community capacity cost that is staff pay',5,'%')}${f('cP1','Cost of a home support or reablement worker',1000,' £')}${f('cP2','Cost of a community rehab staff member',1000,' £')}${f('docEl','Share of specialty doctors’ time spent on planned care',5,'%')}${f('team','Other staff and non-pay per £1 of added doctors',0.1,' £')}${f('uP1','P1 home support, cost a day',10,' £')}${f('uP2','P2 rehab bed, cost a day',10,' £')}${f('uP3','P3 care home, cost a day',10,' £')}${f('addl','Share of freed bed days that needs new funded capacity',5,'%')}</div><button type="button" class="rs-back" data-fc-reset>Reset assumptions</button></details>`;}

function overview(){const tl=trusts();const who=st.who&&tl.includes(st.who)?st.who:null;const R=runAll();const sel=who?{[who]:R[who]}:R;const s=agg(sel);const keys=Object.keys(sel);
  const nm=who?T[who].name:ICBN[O.area()];const L=MS.length-1,ti=idx(st.ctgt);
  // corridor chart: history May 26 - Oct 26 then forecast
  const hi0=FC.months.indexOf('2026-05'),hiE=FC.months.indexOf('2026-10');const hm=FC.months.slice(hi0,hiE+1);const he=hist(keys,'ed'),hw=hist(keys,'ward');
  const cm=hm.concat(MS);const hT=hm.map((m,k)=>(he[hi0+k]||0)+(hw[hi0+k]||0));const fT=s.ed.map((x,i)=>x+s.ward[i]);
  const cc=chart({months:cm,series:[{v:hT.concat(MS.map(()=>null)),c:'#0f4c9c'},{v:hm.map((m,k)=>k===hm.length-1?hT[k]:null).concat(fT),c:'#0f4c9c',dash:1}],targets:[{m:st.ctgt,v:0,label:'Target: no corridor care',text:'target'}],split:hm.length-1,fmt:v=>n0(v),aria:'Corridor care forecast',lo:0});
  // rtt chart
  const rm=FC.rttMonths.concat(MS);const rh=FC.rttMonths.map((m,j)=>{let a=0,b=0;for(const c of keys){a+=T[c].p18Hist[j]*T[c].wlHist[j];b+=T[c].wlHist[j];}return b?a/b*100:null;});
  const rc=chart({months:rm,series:[{v:rh.concat(MS.map(()=>null)),c:'#0f4c9c'},{v:rh.map((x,j)=>j===rh.length-1?x:null).concat(s.p18.map(x=>x*100)),c:'#0f4c9c',dash:1}],targets:[{m:'2027-03',v:70,label:'National: 70% by March 2027',text:'70%'},{m:'2029-03',v:92,label:'National: 92% by March 2029',text:'92%'}],split:rh.length-1,fmt:v=>v+'%',aria:'Share waiting under 18 weeks forecast',lo:40,hiCap:100,hiMin:95,step:10});
  const fc=barsFin(s.fin,s.dsf);
  const zero=s.zero,zOk=zero&&zero<=st.ctgt;const corrEnd=fT[L],corrNow=hT[hT.length-1];
  const p29=s.p18[L],p27=s.p18[idx('2027-03')];const u=s.fin[st.ftgt].u,u29=s.fin['2028/29'].u;
  const c1=`<div class="fc-p"><h4>1. Corridor care</h4><div class="fc-v ${zOk?'fc-ok':'fc-no'}">${zero?(zOk?'Gone by ':'Gone, but late: ')+labL(zero):n0(corrEnd)+' patients a day in March 2029'}</div><div class="fc-s">${n0(corrNow)} patients a day in October 2026 (emergency department over 45 minutes, plus ward patients outside a bed space). Target: none by ${labL(st.ctgt)}.</div>${cc}<div class="fc-key"><span><i style="background:#0f4c9c"></i>reported</span><span><i style="background:repeating-linear-gradient(90deg,#0f4c9c 0 5px,transparent 5px 9px)"></i>forecast</span><span style="color:#b4232a">○ target</span></div></div>`;
  const c2=`<div class="fc-p"><h4>2. Waiting under 18 weeks</h4><div class="fc-v ${p29>=0.92?'fc-ok':'fc-no'}">${pc(p29)} in March 2029</div><div class="fc-s">Now ${pc(rh[rh.length-1]/100)}. ${pc(p27)} forecast for March 2027 against the national 70%; target 92% by March 2029. Waiting list ${n0(s.wl[L])} in March 2029 (${n0(rh.length?keys.reduce((a,c)=>a+T[c].wl,0):0)} now).</div>${rc}</div>`;
  const c3=`<div class="fc-p"><h4>3. Break even</h4><div class="fc-v ${u>=-0.05&&u29>=-0.05?'fc-ok':'fc-no'}">${money(u)} in ${st.ftgt}</div><div class="fc-s">Surplus or deficit without deficit support. 2026/27 run rate ${money(s.fin['2026/27'].u)}${s.dsf?`; ${money(s.fin['2026/27'].u+s.dsf)} with £${n1(s.dsf)}m deficit support (blue line)`:''}.</div>${fc}</div>`;
  // linkage
  const pr=s.parts,extraY=pr.prodT+pr.capT+pr.bedStops;const fin29=s.fin['2028/29'];
  const link=`<div class="fc-link"><b>How the three link, ${esc(nm)}</b><ol>
   <li><b>Beds.</b> Clearing corridor care needs about ${n0(s.need)} beds freed, plus winter cover. By ${labL(st.ctgt)} this scenario frees ${n0(s.freed)} (${s.nctr?pc(Math.max(0,s.freed)/s.nctr,0):'–'} of the ${n0(s.nctr)} patients a day ready to leave${st.mode!=='cur'?', including other bed release':''}). ${s.spare>0.5?`Outside winter (September 2028), ${n0(s.spare)} beds are spare: ${n0(s.elBeds)} go to planned surgery and ${n0(s.closed)} are closed.`:'No beds are left over for planned surgery.'}</li>
   <li><b>Elective.</b> In 2028/29 trusts deliver ${n0(extraY)} more treatments than at today’s rate: ${st.mode==='cur'?`${n0(pr.prodT+pr.capT)} from each trust’s recent trend`:`${n0(pr.prodT)} from ${st.a.prod}% a year productivity, ${n0(pr.capT)} from added capacity`}${s.capFte>0.5?` (about ${n0(s.capFte)} more staff by March 2029)`:''}, and ${n0(pr.bedStops)} from beds freed in step 1.</li>
   <li><b>Money.</b> In 2028/29 the extra treatments bring ${money(fin29.inc).replace('+','')} income against ${money(fin29.cost).replace('+','')} cost, closed beds save ${money(fin29.beds)}, and efficiency net of unfunded cost pressure is worth ${money(fin29.eff)} (${pc(s.eff,1)} of turnover a year delivered against ${st.a.press}% pressure).</li></ol></div>`;
  const modeNote={cur:`Current course: each trust carries on its last year’s trend in patients ready to leave and its waiting-list change (treatments keep pace with referrals growing ${st.a.refG}% a year), and delivers efficiency at its 2026/27 plan rate times its delivery so far.`,need:'What it takes: for each trust, the smallest change that meets all three targets, worked out in order because each one feeds the next: beds first, then treatments, then the efficiency still needed.',my:'My scenario: your levers below, applied to every trust shown.'}[st.mode];
  return css+controls()+`<p class="rs-note" style="margin-top:6px">${modeNote}</p>`+levers()+`<div class="fc-row">${c1}${c2}${c3}</div>`+link+assumptions()+
   `<p class="rs-note">An estimate from published data to test plans, not a prediction: it assumes the relationships below hold, uses October 2026 flow and waiting lists, finance to September 2026 and staff to September 2026. Community and ICB levers will be added separately.</p>`;}

function byTrust(){const tl=trusts();const tag=(v,g,a,txt)=>`<span class="fc-tag ${v<=g?'fc-g':v<=a?'fc-a':'fc-r'}">${txt}</span>`;
  const rows=tl.map(c=>{const t=T[c],cur=sim(c,curParams(c)),p=solve(c),nd=sim(c,p);const L=MS.length-1;
   return `<tr><td>${esc(t.name)}</td><td>${n0(t.ccED+t.ccWard)}</td><td>${cur.zero&&cur.zero<=st.ctgt?'<span class="fc-tag fc-g">'+lab(cur.zero)+'</span>':cur.zero?lab(cur.zero):'Not by Mar 29'}</td>
   <td>${tag(p.cut*100,30,50,pc(p.cut,0))}${p.other>0.0005?` + ${pc(p.other,1)} of beds`:''}</td><td>${pc(cur.p18[L],0)}</td><td>${tag(p.gc*100,3,6,(p.gc*100).toFixed(1)+'% a year')}</td>
   <td>${money(cur.fin['2026/27'].u)}</td><td>${money(cur.fin['2028/29'].u)}</td><td>${tag(p.eff*100,st.a.press+1,st.a.press+2.5,(p.eff*100).toFixed(1)+'%')}</td></tr>`;}).join('');
  return css+`<div class="fc-tg" role="group" aria-label="Corridor care target"><span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center">Corridor care gone by</span>${[['2027-12','December 2027'],['2028-12','December 2028']].map(([k,l])=>`<button type="button" data-fc-ct="${k}" aria-pressed="${st.ctgt===k}">${l}</button>`).join('')}<span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center;margin-left:8px">Break even in</span>${['2027/28','2028/29'].map(k=>`<button type="button" data-fc-ft="${k}" aria-pressed="${st.ftgt===k}">${k}</button>`).join('')}</div>
  <h3>What each trust would need, ${esc(ICBN[O.area()])}</h3><div class="rs-tw"><table><thead><tr><th scope="col">Trust</th><th>Corridor care a day, Oct 26</th><th>Current course: corridor care gone</th><th>Needed: cut in patients ready to leave</th><th>Current course: under 18 weeks, Mar 29</th><th>Needed: added treatments</th><th>Underlying 2026/27 (run rate)</th><th>Current course: 2028/29</th><th>Needed: efficiency a year</th></tr></thead><tbody>${rows}</tbody></table></div>
  <p class="rs-note">“Needed” columns solve the three targets in order for each trust. Green, amber and red mark how stretching the change is: cut in patients ready to leave up to 30%, 30 to 50%, over 50%; added treatments up to 3%, 3 to 6%, over 6% a year on top of ${st.a.prod}% productivity; efficiency up to ${st.a.press+1}%, ${st.a.press+1} to ${st.a.press+2.5}%, more, of turnover a year. Where cutting patients ready to leave by ${st.a.maxCut}% is not enough, the rest is shown as other bed release. Underlying positions exclude deficit support. Trusts report corridor care differently, and a trust reporting none is shown as having none.</p>`;}

function how(){return css+`<h3>How the forecast works</h3><div class="fc-link"><ol>
 <li><b>Corridor care.</b> Corridor care is treated as the sign that beds are short. For each trust, beds needed = occupied beds + ward corridor patients − ${st.a.occ}% of beds, and at least one bed for each patient in corridor care. Corridor care falls in proportion as beds are freed, and comes back in December to March, when demand rises by ${st.a.winter}% of beds. Beds are freed by cutting patients who are ready to leave but still in hospital, and by other bed release. In “What it takes” the cut ramps up evenly to the target date. This is a capacity model; the Flow app’s England-wide link between delays and emergency department corridor care is weak (r = ${n1(FC.slopeR)}), so it is not used to forecast here.</li>
 <li><b>Elective.</b> Each month the waiting list grows by referrals and falls by treatments and other removals. The share under 18 weeks follows the list’s clearance time (list ÷ monthly removals) on a curve calibrated to each trust today, with a shape set so that about two months of activity on the list gives 92%, as in England before 2014. Beds spare after corridor care are partly used for planned inpatients (${st.a.elLos}-day stay, 92% occupied).</li>
 <li><b>Finance.</b> Start: the 2026/27 run rate (April to September surplus or deficit × 2) less deficit support, because the planning framework removes deficit support by 2028/29. Each later year adds efficiency delivered less ${st.a.press}% unfunded cost pressure (the national 2% efficiency factor), income from extra treatments at £${n0(st.a.inc)} each, their cost (${st.a.varc}% variable cost with existing staff; added staff at the trust’s own staff mix (£${n0(st.a.cDoc)} a doctor, £${n0(st.a.cNur)} a nurse, £${n0(st.a.cOth)} other) plus ${st.a.nonpay}% non-pay where capacity is added), ${st.a.cash}% of the cost of closed beds at £${st.a.bedday} a bed day, and £${st.a.corrPrem} of extra staffing for each corridor-care patient day avoided.</li>
 <li><b>Targets.</b> Corridor care: December 2028 nationally, with an option of December 2027. 18 weeks: 70% by March 2027 and 92% by March 2029. Finance: balanced without deficit support by 2028/29.</li></ol></div>
 <p class="rs-note">Sources: NHS England corridor care, discharge and bed returns (October 2026); referral to treatment waiting times (to October 2026); provider finance returns, Q2 2026/27, and deficit support funding; NHS Workforce Statistics (September 2026); Medium Term Planning Framework 2026/27 to 2028/29; Secretary of State’s corridor care plan, December 2026. Elective income per treatment is a blended estimate: set it to zero if a contract caps elective income.</p>`;}


// ---------- provider plans (model hospital style) ----------
const quart=(a,q)=>{a=a.filter(v=>v!=null&&!isNaN(v)).sort((x,y)=>x-y);if(!a.length)return null;const i=(a.length-1)*q,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo);};
const tpf=c=>T[c].stops*12/T[c].fte; // treatments a year per staff member (all staff)
function prodPlan(c){const uq=quart(CODES.map(tpf),0.75),own=tpf(c),A=st.a;const gap=Math.max(0,uq/own-1);const yrs=29/12;
  return {uq,own,gap,prod:Math.min(0.06,Math.max(A.prod/100,Math.pow(1+0.5*gap,1/yrs)-1))};}
function bedSplit(c,beds){const t=T[c],E=FC.ENG.dl;const names=['P0 simple discharge home','P1 home with support','P2 rehab or recovery bed','P3 care home'];
  const ex=t.np.map((n,i)=>t.dl[i]==null?0:n*Math.max(0,t.dl[i]-E[i])/31);let tot=ex.reduce((a,b)=>a+b,0);const w=tot>0.5?ex:t.np;tot=w.reduce((a,b)=>a+b,0)||1;
  return names.map((n,i)=>({n,d:t.dl[i],e:E[i],pts:t.np[i],excess:ex[i],beds:beds*w[i]/tot}));}
function planFor(c){const t=T[c],pp=prodPlan(c);const p=solve(c,pp.prod);const r=sim(c,p),cur=sim(c,curParams(c));return {t,pp,p,r,cur};}
function planView(){const tl=trusts();let c=st.pc&&tl.includes(st.pc)?st.pc:tl[0];st.pc=c;const {t,pp,p,r,cur}=planFor(c);const A=st.a,L=MS.length-1;
  const peers=tl.length>3?tl:CODES;const med=f=>quart(CODES.map(f),0.5);
  const freedBeds=p.cut*t.nctr,otherBeds=p.other*t.beds;const split=bedSplit(c,freedBeds);
  const Q=['2027-03','2027-06','2027-09','2027-12','2028-03','2028-09','2029-03'];
  const nctrAt=m=>{const i=idx(m);return t.nctr-Math.min(1,(i+1)/tgtMonths())*p.cut*t.nctr;};
  const rowQ=(lbl,f,fmt)=>`<tr><td>${lbl}</td><td>${fmt(f(-1))}</td>${Q.map(m=>`<td>${fmt(f(idx(m)))}</td>`).join('')}</tr>`;
  const tq=`<div class="rs-tw"><table><thead><tr><th scope="col">Milestone</th><th>Oct 26</th>${Q.map(m=>`<th>${lab(m)}</th>`).join('')}</tr></thead><tbody>
   ${rowQ('Patients ready to leave, a day',i=>i<0?t.nctr:nctrAt(MS[i]),n0)}
   ${rowQ('Corridor care, patients a day',i=>i<0?t.ccED+t.ccWard:r.ed[i]+r.ward[i],n0)}
   ${rowQ('Waiting list',i=>i<0?t.wl:r.wl[i],n0)}
   ${rowQ('Waiting under 18 weeks',i=>i<0?t.in18/t.wl:r.p18[i],x=>pc(x,0))}
   ${rowQ('Treatments and other removals a month',i=>i<0?baseline(c).o:r.out[i],n0)}</tbody></table></div>`;
  const fin=`<div class="rs-tw"><table><thead><tr><th scope="col">£m</th>${FYS.map(f=>`<th>${f}</th>`).join('')}</tr></thead><tbody>
   <tr><td>Current course, without deficit support</td>${FYS.map(f=>`<td>${money(cur.fin[f].u)}</td>`).join('')}</tr>
   <tr><td>Efficiency net of ${A.press}% cost pressure (cumulative)</td>${FYS.map(f=>`<td>${money(r.fin[f].eff)}</td>`).join('')}</tr>
   <tr><td>Extra treatments: income less cost</td>${FYS.map(f=>`<td>${money(r.fin[f].inc-r.fin[f].cost)}</td>`).join('')}</tr>
   <tr><td>Closed beds (cashable)</td>${FYS.map(f=>`<td>${money(r.fin[f].beds)}</td>`).join('')}</tr>
   <tr><td><b>Plan, without deficit support</b></td>${FYS.map(f=>`<td><b>${money(r.fin[f].u)}</b></td>`).join('')}</tr></tbody></table></div>`;
  // benchmarks
  const b=(lbl,v,se,en,fmt,worse,note)=>{const bad=v==null||se==null?false:worse==='hi'?v>se*1.05:v<se*0.95,good=v==null||se==null?false:worse==='hi'?v<se*0.95:v>se*1.05;return `<tr><td>${lbl}</td><td class="${bad?'rs-bad':good?'rs-good':''}">${fmt(v)}</td><td>${fmt(se)}</td><td>${en==null?'–':fmt(en)}</td><td>${note||''}</td></tr>`;};
  const np=x=>pc(x,1);const d1=x=>x==null?'–':n1(x)+' days';
  const bm=`<div class="rs-tw"><table><thead><tr><th scope="col">Measure</th><th>${esc(t.name)}</th><th>South East median</th><th>England</th><th>Owner</th></tr></thead><tbody>
   <tr><th colspan="5" style="text-align:left">Flow</th></tr>
   ${b('Patients ready to leave, % of beds',t.nctr/t.beds,med(k=>T[k].nctr/T[k].beds),FC.ENG.nctrPct,np,'hi','System')}
   ${b('Bed occupancy',t.occ/t.beds,med(k=>T[k].occ/T[k].beds),FC.ENG.occ,np,'hi','Trust')}
   ${b('Corridor care per 100 beds',(t.ccED+t.ccWard)/t.beds*100,med(k=>(T[k].ccED+T[k].ccWard)/T[k].beds*100),null,n1,'hi','Trust')}
   ${b('A&E patients over 12 hours',t.ae12,med(k=>T[k].ae12),FC.ENG.ae12,np,'hi','Trust')}
   ${[0,1,2,3].map(i=>b(['P0','P1','P2','P3'][i]+' average delay',t.dl[i],med(k=>T[k].dl[i]),FC.ENG.dl[i],d1,'hi',['Trust','Council and community','ICB and community','Council and ICB'][i])).join('')}
   <tr><th colspan="5" style="text-align:left">Elective</th></tr>
   ${b('Waiting under 18 weeks',t.in18/t.wl,med(k=>T[k].in18/T[k].wl),null,np,'lo','Trust')}
   ${b('Months of work on the list (list ÷ monthly removals)',t.wl/baseline(c).o,med(k=>T[k].wl/baseline(k).o),null,n1,'hi','Trust')}
   ${b('Treatments a year per staff member',tpf(c),med(tpf),null,n1,'lo','Trust')}
   <tr><th colspan="5" style="text-align:left">Cost</th></tr>
   ${b('Relative cost index (100 = national average)',t.relcost,med(k=>T[k].relcost),100,n1,'hi','Trust')}
   ${b('Efficiency delivered, % of 2026/27 plan',t.effPct,med(k=>T[k].effPct),null,x=>x==null?'–':Math.round(x)+'%','lo','Trust')}
   ${b('Staff sickness absence',t.sick==null?null:t.sick/100,med(k=>T[k].sick==null?null:T[k].sick/100),FC.ENG.sick/100,np,'hi','Trust')}
   </tbody></table></div>`;
  // actions
  const acts=[];const E=FC.ENG.dl;
  split.filter(x=>x.beds>=1).sort((a,b)=>b.beds-a.beds).forEach(x=>acts.push(['Flow',`Cut ${x.n} delays: about ${n0(x.beds)} beds (average delay ${d1(x.d)} against ${d1(x.e)} in England).`,x.n.startsWith('P0')?'Trust':x.n.startsWith('P1')?'Councils, community health':x.n.startsWith('P2')?'ICB, community provider':'Councils, ICB (CHC)']));
  if(otherBeds>=1)acts.push(['Flow',`Release a further ${n0(otherBeds)} beds through shorter stays, same-day emergency care and virtual wards, because cutting delays by ${A.maxCut}% is not enough.`,'Trust']);
  acts.push(['Flow',`Hold occupancy at or below ${A.occ}% and plan ${n0(A.winter/100*t.beds)} beds of winter cover for December to March.`,'Trust and system']);
  if(r.spareSep>0.5)acts.push(['Elective',`Ring-fence about ${n0(r.elBeds)} freed beds for planned surgery outside winter (about ${n0(r.parts.bedStops)} treatments in 2028/29) and close about ${n0(r.closed)}.`,'Trust']);
  acts.push(['Elective',pp.gap>0.02?`Raise treatments per staff member towards the South East upper quartile (${n1(pp.uq)} a year against ${n1(pp.own)} now): ${(pp.prod*100).toFixed(1)}% productivity a year, from theatre and clinic utilisation, day-case rates, advice and guidance, and validation.`:`Keep productivity growth of at least ${(pp.prod*100).toFixed(1)}% a year; treatments per staff member are already in the South East top quarter.`,'Trust']);
  if(p.gc>0.0005)acts.push(['Elective',`Add capacity for a further ${(p.gc*100).toFixed(1)}% treatments a year (about ${n0(r.capFte)} staff by March 2029), only after the cheaper routes above. Each added treatment earns £${n0(A.inc)} on these assumptions.`,'Trust']);
  acts.push(['Cost',`Deliver efficiency of ${(p.eff*100).toFixed(1)}% of turnover a year (£${n1(p.eff*t.turnover)}m), against ${t.effPlanM?pc(t.effPlanM/t.turnover,1):'–'} planned in 2026/27 and ${t.effPct==null?'–':Math.round(t.effPct)+'%'} of that delivered so far.${t.relcost>100.5?` Costs are ${n1(t.relcost-100)}% above the national average for the work done, worth about £${n1((t.relcost-100)/100*t.turnover)}m a year if closed.`:''}`,'Trust']);
  if(t.sick!=null&&t.sick>FC.ENG.sick)acts.push(['Cost',`Bring sickness absence (${n1(t.sick)}%) to the England rate (${n1(FC.ENG.sick)}%) to cut bank and agency cover.`,'Trust']);
  if(t.dsf>0)acts.push(['Cost',`Plan to exit £${n1(t.dsf)}m deficit support by ${st.ftgt}.`,'Trust and ICB']);
  const at=`<div class="rs-tw fc-act"><table><thead><tr><th scope="col">Area</th><th>Action</th><th>Owner</th></tr></thead><tbody>${acts.map(a=>`<tr><td>${a[0]}</td><td>${esc(a[1])}</td><td>${a[2]}</td></tr>`).join('')}</tbody></table></div>`;
  const ok=(x,y)=>`<span class="fc-tag ${x?'fc-g':'fc-r'}">${y}</span>`;
  const head=`<div class="fc-row"><div class="fc-p"><h4>Corridor care</h4><div class="fc-v">${n0(t.ccED+t.ccWard)} a day now</div><div class="fc-s">Current course: ${cur.zero&&cur.zero<=st.ctgt?'gone by '+labL(cur.zero):'not gone by '+labL(st.ctgt)}. Plan: ${r.zero?'gone by '+labL(r.zero):'–'}, by freeing ${n0(freedBeds+otherBeds)} beds.</div></div>
   <div class="fc-p"><h4>Waiting under 18 weeks</h4><div class="fc-v">${pc(t.in18/t.wl,0)} now</div><div class="fc-s">Current course: ${pc(cur.p18[L],0)} in March 2029. Plan: ${pc(r.p18[idx('2027-03')],0)} in March 2027, ${pc(r.p18[L],0)} in March 2029.</div></div>
   <div class="fc-p"><h4>Break even</h4><div class="fc-v">${money(baseline(c).u2627)} in 2026/27</div><div class="fc-s">Run rate without deficit support. Current course ${money(cur.fin['2028/29'].u)} in 2028/29. Plan: ${money(r.fin[st.ftgt].u)} in ${st.ftgt}.</div></div></div>`;
  const route=`<div class="fc-link"><b>The route, cheapest first</b><ol><li><b>Free beds</b> by cutting delays (${pc(p.cut,0)} of patients ready to leave${otherBeds>=1?`, plus ${n0(otherBeds)} beds from shorter stays`:''}) by ${labL(st.ctgt)}. This clears corridor care and gives beds back to planned surgery, at little cost and with savings from closed beds.</li><li><b>Raise productivity</b> by ${(pp.prod*100).toFixed(1)}% a year, using existing staff.</li><li><b>Add capacity</b> ${p.gc>0.0005?`of ${(p.gc*100).toFixed(1)}% a year, only for the remaining gap to 92%`:'is not needed'}.</li><li><b>Close the cost gap</b> with efficiency of ${(p.eff*100).toFixed(1)}% of turnover a year, after the money from steps 1 to 3.</li></ol></div>`;
  return css+`<div class="fc-tg" role="group" aria-label="Targets"><span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center">Corridor care gone by</span>${[['2027-12','December 2027'],['2028-12','December 2028']].map(([k,l])=>`<button type="button" data-fc-ct="${k}" aria-pressed="${st.ctgt===k}">${l}</button>`).join('')}<span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center;margin-left:8px">Break even in</span>${['2027/28','2028/29'].map(k=>`<button type="button" data-fc-ft="${k}" aria-pressed="${st.ftgt===k}">${k}</button>`).join('')}</div>
   <label style="font-size:13px;color:#3c4757">Provider<select class="fc-sel" data-fc-pc aria-label="Provider">${tl.map(k=>`<option value="${k}" ${k===c?'selected':''}>${esc(T[k].name)}</option>`).join('')}</select></label>
   <h3>Plan: ${esc(t.name)}</h3>${head}${route}<h3>Actions</h3>${at}<h3>Milestones</h3>${tq}<h3>Money</h3>${fin}<h3>How ${esc(t.name)} compares</h3>${bm}
   <p class="rs-note">A draft plan built from published data, for discussion with the trust and its system, not the trust’s own plan. Green and red mark a measure more than 5% better or worse than the South East median of the 17 acute trusts. Productivity here is treatments a year per member of staff across the whole trust, a rough measure that ignores case mix. Bed split across discharge pathways follows each pathway’s delay above the England average. Relative cost index from the NHS Oversight Framework, Q2 2026/27. Change any assumption on the Linked forecast view.</p>`;}


// ---------- costed plan: elective by specialty, flow costs, bridge ----------
const SPC=()=>window.SPEC;
const SURG=c=>/^1\d\d$/.test(c)||c==='502'||c==='503';
function perFTE(g){const P=SPC().pay;let pp=null;try{pp=JSON.parse(sessionStorage.getItem('sp_hub')||'null');pp=pp&&pp.pay;}catch(e){}const p=pp||P;const b=p.basic[g],gross=b*(1+p.uplift[g]/100);return gross+p.ni/100*Math.max(0,gross-P.niThreshold)+p.pension/100*b;}
function specPlan(c){const S=SPC(),A=st.a,t=T[c],b=baseline(c),{pp,p,r}=planFor(c);const R=S.rtt[c]||{};const codes=Object.keys(R).filter(k=>R[k][0][4]>0);
  const raw={};let sumRaw=0;codes.forEach(k=>{const wl=R[k][0][4],o18=R[k][1][4];const pr=Math.min(0.995,Math.max(0.05,1-o18/wl));const ct=b.theta/Math.pow(-Math.log(1-pr),1/KSH);raw[k]={wl,pr,o:wl/ct};sumRaw+=wl/ct;});
  const scale=sumRaw?b.o/sumRaw:1;const treatShare=t.stops/b.o;
  const surgO=codes.filter(SURG).reduce((a,k)=>a+raw[k].o*scale,0)||1;const bedStops29=r.parts.bedStops; // a year
  // doctors by workforce specialty, shared across treatment functions that map to it
  const wfOf=k=>{const l=S.lens.find(x=>x.tf.includes(k));return l?l.wf:[];};const wfList={};codes.forEach(k=>wfOf(k).forEach(w=>{(wfList[w]=wfList[w]||[]).push(k);}));
  const docs=k=>{const g=[0,0,0,0,0];wfOf(k).forEach(w=>{const m=S.med[c]&&S.med[c][w];if(!m)return;const tot=wfList[w].reduce((a,x)=>a+raw[x].wl,0)||1;m[0].forEach((v,i)=>g[i]+=v*raw[k].wl/tot);});return g;};
  const rows=codes.map(k=>{const x=raw[k],o0=x.o*scale,wl0=x.wl,wlY=R[k][0][2];const ref0=Math.max(0,o0+(wl0-wlY)/12);const theta=(wl0/o0)*Math.pow(-Math.log(1-x.pr),1/KSH);
    const bedY=SURG(k)?bedStops29*o0/surgO:0;
    const run=(g)=>{let wl=wl0,pr=0;MS.forEach((m,i)=>{const yr=(i+1)/12;const ref=ref0*Math.pow(1+A.refG/100,yr);const out=o0*Math.pow(1+pp.prod,yr)*Math.pow(1+g,yr)+bedY/12*Math.min(1,(i+1)/tgtMonths());wl=Math.max(ref*0.8,wl+ref-out);pr=Math.min(0.995,1-Math.exp(-Math.pow(theta/(wl/out),KSH)));});return {wl,pr};};
    let g=0,reach=true;if(wl0<200){g=p.gc;}else if(run(0).pr<0.92){if(run(0.3).pr<0.92){g=0.3;reach=false;}else{let lo=0,hi=0.3;for(let i=0;i<40;i++){const md=(lo+hi)/2;if(run(md).pr>=0.92)hi=md;else lo=md;}g=hi;}}
    const yr=29/12,base=o0*12*treatShare;const prodT=base*(Math.pow(1+pp.prod,yr)-1),capT=base*Math.pow(1+pp.prod,yr)*(Math.pow(1+g,yr)-1);const grow=capT/base;
    const d=wl0<200?[0,0,0,0,0]:docs(k);const addD=d.map(v=>v*grow*A.docEl/100);const med=addD.reduce((a,v,i)=>a+v*perFTE(i),0)/1e6;const hasD=d.some(v=>v>0);
    const baseT=A.inc*0.9,perT=hasD&&capT>0?clamp(med*(1+A.team)*1e6/capT,0.5*baseT,2.5*baseT):baseT;const capCost=capT*perT/1e6;
    const inc=(prodT+capT+bedY)*A.inc/1e6,cost=(prodT+bedY)*A.inc*A.varc/100/1e6+capCost;
    return {reach,perT,k,n:S.tfNames[k]||k,wl:wl0,p:x.pr,wlY,g,prodT,capT,bedT:bedY,docs:d,addD,hasD,med,capCost,inc,cost,net:inc-cost,end:run(g)};}).sort((a,b)=>b.wl-a.wl);
  return {rows,pp,p,r,t,b};}
function flowCost(c,p){const A=st.a,t=T[c];const beds=p.cut*t.nctr;const sp=bedSplit(c,beds);const u=[0,A.uP1,A.uP2,A.uP3];const who=['Trust (process)','Councils and community health','ICB and community provider','Councils and ICB'];
  return sp.map((x,i)=>({n:x.n,beds:x.beds,who:who[i],cost:x.beds*365*u[i]*A.addl/100/1e6}));}
function costView(){const tl=trusts();let c=st.pc&&tl.includes(st.pc)?st.pc:tl[0];st.pc=c;const A=st.a;const sp=specPlan(c),{rows,pp,p,r,t,b}=sp;const L=MS.length-1;
  const big=rows.filter(x=>x.wl>=200);const small=rows.filter(x=>x.wl<200);
  const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  const tot={prodT:sum(rows,x=>x.prodT),capT:sum(rows,x=>x.capT),bedT:sum(rows,x=>x.bedT),inc:sum(rows,x=>x.inc),cost:sum(rows,x=>x.cost),capCost:sum(rows,x=>x.capCost),cons:sum(rows,x=>x.addD[0]),docs:sum(rows,x=>x.addD.reduce((a,v)=>a+v,0))};
  const tag=g=>`<span class="fc-tag ${g<=0.03?'fc-g':g<=0.06?'fc-a':'fc-r'}">${(g*100).toFixed(1)}%</span>`;
  const tr=x=>`<tr><td>${esc(x.n)}</td><td>${n0(x.wl)}</td><td class="${x.wlY&&x.wl>x.wlY*1.03?'rs-dn':x.wlY&&x.wl<x.wlY*0.97?'rs-up':''}">${x.wlY?((x.wl/x.wlY-1)*100>=0?'+':'−')+Math.abs((x.wl/x.wlY-1)*100).toFixed(0)+'%':'–'}</td><td class="${x.p<0.6?'rs-bad':x.p>=0.92?'rs-good':''}">${pc(x.p,0)}</td><td>${tag(x.g)}${x.reach?'':' <span class="fc-tag fc-r">not enough alone</span>'}</td><td>${n0(x.prodT)}</td><td>${n0(x.bedT)}</td><td>${n0(x.capT)}</td><td>${x.hasD?n1(x.addD[0]):'–'}</td><td>${x.hasD?n1(x.addD.slice(1).reduce((a,v)=>a+v,0)):'–'}</td><td>${money(x.capCost).replace('+','')}</td><td>${money(x.net)}</td></tr>`;
  const st1=`<div class="rs-tw"><table><thead><tr><th scope="col">Specialty (treatment function)</th><th>Waiting list, Oct 26</th><th>Change on a year</th><th>Under 18 weeks</th><th>Added capacity needed a year</th><th>Extra treatments 2028/29: productivity</th><th>freed beds</th><th>added capacity</th><th>Added consultants</th><th>Added other doctors</th><th>Cost of added capacity a year</th><th>Income less cost a year</th></tr></thead><tbody>${big.map(tr).join('')}
   ${small.length?`<tr><td>${small.length} smaller services (under 200 waiting)</td><td>${n0(sum(small,x=>x.wl))}</td><td></td><td></td><td></td><td>${n0(sum(small,x=>x.prodT))}</td><td>${n0(sum(small,x=>x.bedT))}</td><td>${n0(sum(small,x=>x.capT))}</td><td>${n1(sum(small,x=>x.addD[0]))}</td><td>${n1(sum(small,x=>x.addD.slice(1).reduce((a,v)=>a+v,0)))}</td><td>${money(sum(small,x=>x.capCost)).replace('+','')}</td><td>${money(sum(small,x=>x.net))}</td></tr>`:''}
   <tr><td><b>All specialties</b></td><td><b>${n0(sum(rows,x=>x.wl))}</b></td><td></td><td><b>${pc(t.in18/t.wl,0)}</b></td><td></td><td><b>${n0(tot.prodT)}</b></td><td><b>${n0(tot.bedT)}</b></td><td><b>${n0(tot.capT)}</b></td><td><b>${n1(tot.cons)}</b></td><td><b>${n1(tot.docs-tot.cons)}</b></td><td><b>${money(tot.capCost).replace('+','')}</b></td><td><b>${money(tot.inc-tot.cost)}</b></td></tr></tbody></table></div>`;
  const fl=flowCost(c,p);const flSys=sum(fl,x=>x.cost);const bedSave=r.fin['2028/29'].beds;
  const ft=`<div class="rs-tw"><table><thead><tr><th scope="col">Discharge pathway</th><th>Beds to free</th><th>Who pays</th><th>New capacity a year (estimate)</th></tr></thead><tbody>${fl.map(x=>`<tr><td>${esc(x.n)}</td><td>${n0(x.beds)}</td><td>${x.who}</td><td>${x.cost>0.05?money(x.cost).replace('+',''):'Process change'}</td></tr>`).join('')}<tr><td><b>All pathways</b></td><td><b>${n0(sum(fl,x=>x.beds))}</b></td><td></td><td><b>${money(flSys).replace('+','')}</b></td></tr></tbody></table></div>`;
  // bridge, 2028/29
  const u0=b.u2627,pressC=-2*A.press/100*t.turnover,elNet=tot.inc-tot.cost;const before=u0+pressC+bedSave+elNet;const effNeed=Math.max(0,-before);const effPct=effNeed/(2*t.turnover);
  const br=[['2026/27 run rate without deficit support',u0],[`Unfunded cost pressure, 2 years at ${A.press}%`,pressC],['Closed beds, cashable saving',bedSave],['Elective: income from extra treatments',tot.inc],['Elective: cost (variable cost and added capacity)',-tot.cost],['Position before further efficiency',before],[`Efficiency still needed (${(effPct*100).toFixed(1)}% of turnover a year)`,effNeed],['2028/29 without deficit support',before+effNeed]];
  const bt=`<div class="rs-tw"><table><thead><tr><th scope="col">Bridge to break even in 2028/29</th><th>£m</th></tr></thead><tbody>${br.map((x,i)=>`<tr><td>${i===5||i===7?'<b>'+x[0]+'</b>':x[0]}</td><td>${i===5||i===7?'<b>'+money(x[1])+'</b>':money(x[1])}</td></tr>`).join('')}</tbody></table></div>`;
  const inv=tot.capCost+flSys;
  const cards=`<div class="fc-row"><div class="fc-p"><h4>Investment a year by 2028/29</h4><div class="fc-v">${money(inv).replace('+','')}</div><div class="fc-s">${money(tot.capCost).replace('+','')} for added elective capacity (trust), ${money(flSys).replace('+','')} for discharge capacity (councils and ICB).</div></div>
   <div class="fc-p"><h4>Return to the trust a year</h4><div class="fc-v">${money(tot.inc+bedSave).replace('+','')}</div><div class="fc-s">${money(tot.inc).replace('+','')} income from ${n0(tot.prodT+tot.bedT+tot.capT)} extra treatments, ${money(bedSave).replace('+','')} from closed beds.</div></div>
   <div class="fc-p"><h4>Efficiency still needed</h4><div class="fc-v ${effPct<=A.press/100+0.01?'fc-ok':'fc-no'}">${(effPct*100).toFixed(1)}% a year</div><div class="fc-s">£${n1(effNeed/2)}m a year in 2027/28 and 2028/29, against ${t.effPlanM?pc(t.effPlanM/t.turnover,1):'–'} planned in 2026/27.${t.relcost>100.5?` Costs are ${n1(t.relcost-100)}% above the national average for the work done.`:''}</div></div></div>`;
  const worst=big.filter(x=>x.g>0.06).slice(0,4).map(x=>x.n);
  const lead=`<div class="fc-link"><b>The detailed plan, ${esc(t.name)}</b><ol><li><b>Flow:</b> free ${n0(p.cut*t.nctr)} beds by ${labL(st.ctgt)} (pathways below). The trust closes about ${n0(r.closed)} and gives about ${n0(r.elBeds)} to planned surgery.</li><li><b>Elective:</b> productivity of ${(pp.prod*100).toFixed(1)}% a year across all specialties, freed beds to surgical specialties, then added capacity only where a specialty would still miss 92% by March 2029${worst.length?`: largest needs in ${esc(worst.join(', '))}`:''}.</li><li><b>Cost:</b> the bridge shows what is left for efficiency once flow and elective are costed.</li></ol></div>`;
  return css+`<div class="fc-tg" role="group" aria-label="Targets"><span class="lbl" style="font-size:13px;color:#5f6b7a;align-self:center">Corridor care gone by</span>${[['2027-12','December 2027'],['2028-12','December 2028']].map(([k,l])=>`<button type="button" data-fc-ct="${k}" aria-pressed="${st.ctgt===k}">${l}</button>`).join('')}</div>
   <label style="font-size:13px;color:#3c4757">Provider<select class="fc-sel" data-fc-pc aria-label="Provider">${tl.map(k=>`<option value="${k}" ${k===c?'selected':''}>${esc(T[k].name)}</option>`).join('')}</select></label>
   <h3>Costed plan: ${esc(t.name)}</h3>${cards}${lead}<h3>Elective: how each specialty gets to 92% by March 2029</h3>${st1}
   <p class="rs-note">Each specialty is solved on its own, so the total can differ from the whole-trust forecast: specialties already near 92% need nothing, and the worst need more. Waiting lists and the share under 18 weeks are published by treatment function (October 2026). Treatments by specialty are not in the extract used here, so each specialty’s monthly treatments are inferred from its list and 18-week performance on the trust’s waiting-time curve, scaled to the trust total. Added doctors keep each specialty’s current grade mix (September 2026) and grow with planned activity for the ${A.docEl}% of doctors’ time assumed to go on planned care; their cost uses the pay scales on the Workforce tab, plus £${A.team} of other staff and non-pay for every £1 of doctors. Freed beds go to surgical specialties in proportion to their activity. Cost per added treatment is held between £${n0(0.45*A.inc)} and £${n0(2.25*A.inc)}, because some specialties’ doctors mostly do emergency work. Where 30% more capacity a year is still not enough, the specialty is marked: it needs pathway redesign or work moved to another provider.</p>
   <h3>Flow: costing the discharge plan</h3>${ft}<p class="rs-note">Beds split by each pathway’s delay above the England average. New capacity costs ${A.addl}% of freed bed days at £${A.uP1} (P1), £${A.uP2} (P2) and £${A.uP3} (P3) a day; the rest is assumed to come from faster processes. These costs fall on councils and the ICB, not the trust, and are the main input to the community and ICB plan.</p>
   <h3>Money: the bridge</h3>${bt}<p class="rs-note">Full-year figures for 2028/29. Income per treatment £${n0(A.inc)}; set it to zero on the Linked forecast view if elective income is capped. Change assumptions there.</p>`;}

// ---------- events ----------
function click(e){const b=e.target.closest('[data-fc-mode],[data-fc-ct],[data-fc-ft],[data-fc-reset]');if(!b)return false;e.preventDefault();
  if(b.dataset.fcMode){if(b.dataset.fcMode==='my'&&st.mode!=='my'){/* start from region's what-it-takes */const ks=trusts();let cut=0,n=0,cap=0,s0=0,eff=0,tu=0,oth=0,bd=0;for(const c of ks){const p=solve(c),t=T[c];cut+=p.cut*t.nctr;n+=t.nctr;oth+=p.other*t.beds;bd+=t.beds;cap+=p.gc*t.stops;s0+=t.stops;eff+=p.eff*t.turnover;tu+=t.turnover;}
      st.my={cut:Math.round(cut/n*100/5)*5,other:Math.round(oth/bd*200)/2,cap:Math.round(cap/s0*200)/2,ref:Math.round(ks.reduce((a,c)=>a+curParams(c).gr*T[c].newp,0)/ks.reduce((a,c)=>a+T[c].newp,0)*200)/2,eff:Math.round(eff/tu*400)/4};}
    st.mode=b.dataset.fcMode;}
  if(b.dataset.fcCt)st.ctgt=b.dataset.fcCt;if(b.dataset.fcFt)st.ftgt=b.dataset.fcFt;if(b.hasAttribute('data-fc-reset'))st.a=Object.assign({},DEF);
  save();setTimeout(O.rerender,0);return true;}
function change(e){const t=e.target;if(t.matches('[data-fc-pc]')){st.pc=t.value;}else if(t.matches('[data-fc-who]')){st.who=t.value||null;}else if(t.matches('[data-fc-my]')){st.my[t.dataset.fcMy]=+t.value;}else if(t.matches('[data-fc-a]')){const v=parseFloat(t.value);if(!isNaN(v))st.a[t.dataset.fcA]=v;}else return false;save();setTimeout(O.rerender,0);return true;}
function input(e){const t=e.target;if(!t.matches('[data-fc-my]'))return false;st.my[t.dataset.fcMy]=+t.value;const b=t.parentElement.querySelector('b');if(b)b.textContent=t.value+'%';return true;}

window.FCVsettings=()=>css+controls().replace(/<div class="fc-modes"[\s\S]*?<\/div>/,'').replace(/<label style="font-size:13px;color:#3c4757">Show[\s\S]*?<\/label>/,'')+assumptions().replace('<details class="sp-ass">','<details class="sp-ass" open>')+how();
window.FCV={api:{PP,setPP:(o)=>{try{sessionStorage.setItem('fc_plan',JSON.stringify(o||{}));}catch(e){}},sim,solve,curParams,baseline,need0,bedSplit:(c,b)=>bedSplit(c,b),flowCost:(c,p)=>flowCost(c,p),prodPlan:(c)=>prodPlan(c),planFor:(c)=>planFor(c),mixOf,fteCostOf,chart:(o)=>chart(o),barsFin:(f,d)=>barsFin(f,d),MS,idx,fy,FYS,lab,labL,money,n0,n1,pc,st:()=>st,trusts:()=>trusts(),T,ICBN},init(o){O=o;load();},_spec:(c)=>specPlan(c),overview,byTrust,how,plan:planView,cost:costView,click,change,input,_sim:sim,_solve:solve,_cur:curParams,_agg:agg,_run:runAll,_st:()=>st,MS};
})();
