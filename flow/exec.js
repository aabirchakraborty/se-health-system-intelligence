// Executive summary on Highlights: problem, progress and next steps, with 13-month trend tables, for the region and each ICB.
(function(){
const T=window.apTrend;const F=(v,f)=>window.apFmt(v,f);
const AREAS=[['SE','South East'],['QRL','Hampshire and Isle of Wight'],['QKS','Kent and Medway'],['S9B9J','Surrey and Sussex'],['S0E4D','Thames Valley']];
window.apExecArea='SE';
const last=(a)=>{for(let i=a.length-1;i>=0;i--)if(a[i]!==null&&a[i]!==undefined)return [a[i],i];return [null,-1];};
const first=(a)=>{for(let i=0;i<a.length;i++)if(a[i]!==null&&a[i]!==undefined)return [a[i],i];return [null,-1];};
// Rows: key, label, format, higher is better?, target text
const ROWS=[['ccED','ED corridor care, patients a day','n',false,'Zero'],['ccWard','Ward corridor care at 8am','n',false,'Zero'],['ae4','A&E seen within 4 hours','p1',true,'78% national ambition'],['dta12','12-hour waits from decision to admit, a month','n',false,'Falling'],['nctr','Ready to leave but still in hospital, a day','n',false,'England rate or better'],['delay','Average discharge delay, days','d1',false,'England average or better']];
const spark=(arr,good)=>{const v=arr.map((x,i)=>[i,x]).filter(p=>p[1]!==null);if(v.length<2)return null;const W=96,H=24,mn=Math.min(...v.map(p=>p[1])),mx=Math.max(...v.map(p=>p[1]));const sx=(i)=>2+i*(W-4)/(arr.length-1),sy=(y)=>mx===mn?H/2:H-3-(y-mn)*(H-6)/(mx-mn);const ns='http://www.w3.org/2000/svg';const s=document.createElementNS(ns,'svg');s.setAttribute('width',W);s.setAttribute('height',H);s.setAttribute('role','img');const p=document.createElementNS(ns,'polyline');p.setAttribute('points',v.map(q=>sx(q[0])+','+sy(q[1])).join(' '));p.setAttribute('fill','none');p.setAttribute('stroke','var(--color-fg-muted)');p.setAttribute('stroke-width','1.5');s.append(p);const e=v[v.length-1],b=v[0];const up=e[1]>b[1];const ok=good?up:!up;const c=document.createElementNS(ns,'circle');c.setAttribute('cx',sx(e[0]));c.setAttribute('cy',sy(e[1]));c.setAttribute('r','3');c.setAttribute('fill',Math.abs(e[1]-b[1])<1e-9?'var(--color-fg-muted)':ok?'#2a9d5a':'#c0392b');s.append(c);return s;};
const chg=(a,b,f)=>{if(a===null||b===null)return '—';if(f==='p1')return (b-a>=0?'+':'−')+F(Math.abs(b-a)*100,'d1')+' pts';const d=b-a;return (d>=0?'+':'−')+F(Math.abs(d),f==='d1'?'d1':'n')+(a?' ('+(d>=0?'+':'−')+F(Math.abs(d/a),'p0')+')':'');};
const withArea=(code,fn)=>{const s=[window.apLvl,window.apIcbSel,window.apU];window.apLvl=code==='SE'?'region':'icb';if(code!=='SE')window.apIcbSel=code;window.apU=Object.assign({},window.apU0);try{return fn();}finally{window.apLvl=s[0];window.apIcbSel=s[1];window.apU=s[2];}};
const bedsOf=(code)=>{const fl=dash.data('flow');const f=fl.status==='ok'?fl.data.find(r=>r.code===code):null;return f?+f.ga_beds:null;};

dash.draw('ap-exec',el=>{el.replaceChildren();const code=window.apExecArea,name=AREAS.find(a=>a[0]===code)[1];const fl=dash.data('flow');if(fl.status!=='ok'){el.textContent='—';return;}
 const M=T.months;const cols=[0,6,10,11,12];// Nov 25, May 26, Sep 26, Oct 26, Nov 26
 // ---- headline numbers
 const ed=T.ccED[code],wd=T.ccWard[code],a4=T.ae4[code],nc=T.nctr[code],dl=T.delay[code],d12=T.dta12[code];
 const [edN]=last(ed),[edM]=first(ed),[wdN]=last(wd),[a4N]=last(a4),a4Y=a4[0],[ncN]=last(nc),ncY=nc[0],[dlN]=last(dl),[dlE]=last(T.delay.ENG),[a4E]=last(T.ae4.ENG);
 const beds=bedsOf(code),bedsE=bedsOf('ENG');const [ncE]=last(T.nctr.ENG);
 const sel=document.createElement('div');sel.className='ap-seg';sel.setAttribute('role','group');sel.setAttribute('aria-label','Area for the executive summary');for(const [c,n] of AREAS){const b=document.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-pressed',String(c===code));b.addEventListener('click',()=>{window.apExecArea=c;dash.draw('ap-exec');});sel.append(b);}
 const head=document.createElement('p');head.className='ap-exec-head';
 const edUp=edN>edM;head.textContent=name+', November 2026: '+F(edN,'n')+' patients a day in ED corridors ('+(edUp?'up ':'down ')+F(Math.abs(edN/edM-1),'p0')+' since May) and '+F(wdN,'n')+' on ward corridors. '+(a4N<a4E?'A&E is behind England':'A&E is ahead of England')+' on 4 hours ('+F(a4N,'p1')+' against '+F(a4E,'p1')+'), and '+F(ncN,'n')+' patients a day are ready to leave but still in hospital'+(beds?' ('+F(ncN/beds,'p1')+' of beds; England '+F(ncE/bedsE,'p1')+')':'')+'.';
 // ---- three columns
 const grid=document.createElement('div');grid.className='ap-exec-grid';
 const col=(title,items,cls)=>{const d=document.createElement('div');d.className='ap-card ap-exec-col '+(cls||'');const h=document.createElement('h3');h.textContent=title;const ul=document.createElement('ul');for(const t of items){const li=document.createElement('li');li.textContent=t;ul.append(li);}d.append(h,ul);return d;};
 const prob=[];prob.push('Corridor care is '+(edUp?'rising':'falling')+': ED '+F(edM,'n')+' → '+F(edN,'n')+' a day, May to November; wards '+F(first(wd)[0],'n')+' → '+F(wdN,'n')+'.');
 if(beds&&ncN/beds>ncE/bedsE)prob.push('Too many beds held by patients ready to leave: '+F(ncN/beds,'p1')+' of beds against '+F(ncE/bedsE,'p1')+' for England, about '+F(ncN-beds*ncE/bedsE,'n')+' beds above the England rate.');
 if(dlN!==null&&dlN>dlE)prob.push('Discharge delays average '+F(dlN,'d1')+' days against '+F(dlE,'d1')+' for England.');
 if(a4N<0.78)prob.push('Four-hour performance '+F(a4N,'p1')+', short of the 78% ambition.');
 const prog=[];const yo=(lab,a,b,good,f)=>{if(a===null||b===null)return;const better=good?b>a:b<a;prog.push((better?'Better: ':'Worse: ')+lab+' '+(f==='p1'?F(a,'p1')+' → '+F(b,'p1'):F(a,'n')+' → '+F(b,'n'))+', November 2025 to November 2026.');};
 yo('4-hour performance',a4Y,a4N,true,'p1');yo('12-hour waits from decision to admit',d12[0],last(d12)[0],false,'n');yo('patients ready to leave still in hospital',ncY,ncN,false,'n');
 const ed3=ed.slice(-3);if(ed3.every((x,i)=>i===0||x>ed3[i-1]))prog.push('Worse: ED corridor care has risen in each of the last three months.');else if(ed3.every((x,i)=>i===0||x<ed3[i-1]))prog.push('Better: ED corridor care has fallen in each of the last three months.');
 const next=[];let P=null;try{P=window.apPlan90?window.apPlan90(code):null;}catch(e){}
 if(P){const acts=P.rows.filter(r=>r.k!=='esc').sort((a,b)=>b.beds-a.beds);
  next.push('Aim: by December 2027, occupancy at 90% or below with no corridor care. In the busiest month ('+P.month.replace(' (as now)','')+', bad flu winter) about '+F(P.gap0,'n')+' beds must be freed or found.');
  for(const r of acts.slice(0,3)){const fe=r.feas;next.push(r.label.replace(/ \((.*)\)$/,(m,x)=>/illustrative/.test(x)?', illustrative':'')+': about '+F(r.beds,'n')+' beds a day ('+r.owner+(fe?'; '+fe[0].toLowerCase()+' feasibility, '+fe[1].toLowerCase():'')+').');}
  if(acts.length>3)next.push('Plus '+(acts.length-3)+' more action'+(acts.length>4?'s':'')+'; the whole plan costs about '+window.apF.gbpm(P.cost)+' a year.');
  next.push('Protect freed beds for admissions from the ED, so discharge gains reach the corridor.');
  if(P.esc)next.push('Even with these, about '+F(P.esc,'n')+' extra beds are needed in the busiest month.');
  next.push('Full plan, trust by trust: Current position, Where to focus the improvement plan.');}
 grid.append(col('The problem',prob,'ap-exec-bad'),col('Progress',prog.length?prog:['Too early to judge: corridor care data starts in May 2026.']),col('Next steps',next,'ap-exec-next'));
 // ---- trend table
 const tw=document.createElement('div');tw.className='ap-tw';const tb=document.createElement('table');tb.className='ap-table ap-exec-t';const th=document.createElement('thead');const hr=document.createElement('tr');const H=['Measure'].concat(cols.map(i=>M[i])).concat(['Year on year','Trend, 13 months','England, Nov 26','Aim']);H.forEach((t,i)=>{const c=document.createElement('th');c.textContent=t;if(i===0||i===H.length-1)c.className=i===0?'l':'l2';hr.append(c);});th.append(hr);tb.append(th);const bd=document.createElement('tbody');
 for(const [k,lab,f,good,aim] of ROWS){const a=T[k][code],e=T[k].ENG;const tr=document.createElement('tr');const c0=window.apTd(lab,'l',null);c0.style.whiteSpace='normal';c0.style.minWidth='11em';tr.append(c0);
  for(const i of cols){const v=a[i];tr.append(window.apTd(v===null?'—':F(v,f),'',null));}
  const fi=first(a);const yy=(a[0]!==null&&a[12]!==null)?chg(a[0],a[12],f):(fi[0]!==null&&a[12]!==null?'Since '+M[fi[1]].replace(/ \d+$/,'')+': '+chg(fi[0],a[12],f):'—');const cy=window.apTd(yy,'',null);const bv=a[0]!==null?a[0]:first(a)[0];if(bv!==null&&a[12]!==null&&Math.abs(a[12]-bv)>1e-9)cy.className=((a[12]>bv)===good)?'ap-ok':'ap-bad';tr.append(cy);
  const sc=document.createElement('td');const sp=spark(a,good);if(sp){const bt=document.createElement('button');bt.type='button';bt.className='apbx-btn';bt.setAttribute('aria-label',lab+': open larger chart');bt.title='Open larger chart';bt.append(sp);bt.addEventListener('click',()=>{const rate=f==='p1'||f==='d1';const ser=[{name:name,v:a,c:'#0f2d52'}];if(rate)ser.push({name:'England',v:e,c:'#8a94a3',dash:1});const refs=[];if(k==='ae4')refs.push({v:0.78,label:'78% ambition'});if(k.startsWith('cc'))refs.push({v:0,label:'Aim: zero'});window.apBox&&window.apBox({title:lab,sub:name+', '+M[0]+' to '+M[M.length-1]+'. Aim: '+aim+'.',months:M,series:ser,refs:refs,fmt:v=>F(v,f==='p1'?'p1':f==='d1'?'d1':'n'),note:rate?'':'England is not shown on this chart because it is a count for all of England; it is in the table beside the trend.'});});sc.append(bt);}else sc.textContent='—';tr.append(sc);
  tr.append(window.apTd(k==='nctr'||k==='dta12'||k.startsWith('cc')?F(last(e)[0],f)+' (all England)':F(last(e)[0],f),'',null));const ca=window.apTd(aim,'l2',null);ca.style.whiteSpace='normal';tr.append(ca);bd.append(tr);}
 tb.append(bd);tw.append(tb);
 const note=document.createElement('p');note.className='ap-note';note.textContent='Source: NHS England monthly publications, November 2025 to November 2026, fetched 12 December 2026 (November figures are the latest; corridor care for November is provisional and starts in May 2026; average delay by pathway is published from September 2026; the April 2026 discharge file could not be read). Four-hour performance counts every A&E department located in the area, so it can differ slightly from the October snapshot used elsewhere in this tool. Winter months are not directly comparable with May: use the year-on-year column where it exists.';
 el.append(sel,head,grid,tw,note);});
})();
