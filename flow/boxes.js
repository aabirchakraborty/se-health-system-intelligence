// Larger labelled chart in a box, opened by pressing a trend line or a scenario box.
(function(){
'use strict';
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent=`
.apbx-ov{position:fixed;inset:0;background:rgba(15,45,82,.45);z-index:2000;display:flex;align-items:center;justify-content:center;padding:14px}
.apbx{background:#fff;border-radius:14px;max-width:860px;width:100%;max-height:92vh;overflow:auto;padding:14px 16px 12px;box-shadow:0 10px 40px rgba(0,0,0,.25);font:14px system-ui,sans-serif;color:#1d2733}
.apbx h3{margin:0 0 2px;font:700 17px system-ui,sans-serif;color:#0f2d52}.apbx .apbx-sub{color:#5f6b7a;font-size:13px;margin:0 0 6px}
.apbx-x{float:right;border:1px solid #c9d6e8;background:#fff;border-radius:8px;padding:4px 10px;font:600 13px system-ui,sans-serif;cursor:pointer}
.apbx-key{display:flex;flex-wrap:wrap;gap:12px;font-size:12.5px;color:#3c4757;margin:4px 0}.apbx-key i{display:inline-block;width:18px;height:0;border-top:2.5px solid;vertical-align:middle;margin-right:5px}
.apbx-note{font-size:12.5px;color:#5f6b7a;line-height:1.45;margin:6px 0 0}
.apbx-tw{overflow-x:auto;margin-top:6px}.apbx-tw table{border-collapse:collapse;font-size:12px;white-space:nowrap}.apbx-tw th,.apbx-tw td{padding:3px 7px;border-bottom:1px solid #edf1f6;text-align:right}.apbx-tw th:first-child,.apbx-tw td:first-child{text-align:left}
.apbx-btn{all:unset;cursor:pointer;display:inline-block;border-radius:6px;padding:2px}.apbx-btn:hover,.apbx-btn:focus-visible{outline:2px solid #2a6fdb;background:#eef4fd}
.ap-ps-box.apbx-click{cursor:pointer}.ap-ps-box.apbx-click:hover,.ap-ps-box.apbx-click:focus-visible{outline:2px solid #2a6fdb}
.apbx-mini{display:block;margin-top:6px}.apbx-hint{font-size:11.5px;color:#2a6fdb;margin-top:2px}`;
document.head.appendChild(css);
let ov=null,back=null;
const close=()=>{if(ov){ov.remove();ov=null;document.body.style.overflow='';if(back)try{back.focus();}catch(e){}}};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov)close();});
function chart(o){const vw=Math.min(window.innerWidth||800,900);const W=Math.max(340,Math.min(780,vw-60)),H=Math.round(W*0.45)+40,L=W<500?48:62,R=12,T=14,B=40;const n=o.months.length;const all=[];o.series.forEach(s=>s.v.forEach(x=>{if(x!=null&&!isNaN(x))all.push(x);}));(o.refs||[]).forEach(r=>all.push(r.v));
  if(!all.length)return '<p>Not enough data to draw.</p>';let lo=Math.min(...all),hi=Math.max(...all);if(o.zero!==false&&lo>0&&lo<hi*0.6)lo=0;if(hi===lo){hi+=1;lo=Math.max(0,lo-1);}const pad=(hi-lo)*0.08;lo=o.zero!==false&&lo===0?0:lo-pad;hi+=pad;
  const X=i=>L+(n<2?0:i*(W-L-R)/(n-1)),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);const f=o.fmt||(v=>String(Math.round(v)));
  let g='';for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4;g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#edf1f6"/><text x="${L-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="11" fill="#5f6b7a">${esc(f(v))}</text>`;}
  const step=Math.max(1,Math.ceil(n/Math.floor((W-L)/58)));o.months.forEach((m,i)=>{if((i%step&&i!==n-1)||(i!==n-1&&n-1-i<step*0.7))return;g+=`<text x="${X(i).toFixed(1)}" y="${H-B+16}" text-anchor="middle" font-size="11" fill="#5f6b7a">${esc(m)}</text>`;});
  if(o.split!=null&&o.split>=0&&o.split<n-1){const x0=X(o.split);g+=`<rect x="${x0.toFixed(1)}" y="${T}" width="${(W-R-x0).toFixed(1)}" height="${H-T-B}" fill="#fff6e5"/><text x="${(x0+4).toFixed(1)}" y="${T+12}" font-size="11" fill="#9a6a00">forecast</text>`;}
  (o.refs||[]).forEach(r=>{g+=`<line x1="${L}" x2="${W-R}" y1="${Y(r.v).toFixed(1)}" y2="${Y(r.v).toFixed(1)}" stroke="#a3242a" stroke-dasharray="5 4"/><text x="${W-R-2}" y="${(Y(r.v)-4).toFixed(1)}" text-anchor="end" font-size="11" fill="#a3242a">${esc(r.label)}</text>`;});
  o.series.forEach(s=>{let d='',pen=false;s.v.forEach((x,i)=>{if(x==null||isNaN(x)){pen=false;return;}d+=(pen?'L':'M')+X(i).toFixed(1)+' '+Y(x).toFixed(1);pen=true;});
    g+=`<path d="${d}" fill="none" stroke="${s.c}" stroke-width="${s.w||2.4}"${s.dash?' stroke-dasharray="6 4"':''}/>`;
    s.v.forEach((x,i)=>{if(x==null||isNaN(x))return;g+=`<circle cx="${X(i).toFixed(1)}" cy="${Y(x).toFixed(1)}" r="3.2" fill="${s.c}"><title>${esc(s.name)}, ${esc(o.months[i])}: ${esc(f(x))}</title></circle>`;});});
  g+=`<line x1="${L}" x2="${L}" y1="${T}" y2="${H-B}" stroke="#c9d6e8"/><line x1="${L}" x2="${W-R}" y1="${H-B}" y2="${H-B}" stroke="#c9d6e8"/>`;
  if(o.yLabel)g+=`<text x="12" y="${(T+(H-T-B)/2).toFixed(1)}" font-size="11" fill="#5f6b7a" transform="rotate(-90 12 ${(T+(H-T-B)/2).toFixed(1)})" text-anchor="middle">${esc(o.yLabel)}</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(o.title)}">${g}</svg>`;}
function table(o){const f=o.fmt||(v=>String(Math.round(v)));return `<div class="apbx-tw"><table><thead><tr><th scope="col"></th>${o.months.map(m=>`<th scope="col">${esc(m)}</th>`).join('')}</tr></thead><tbody>${o.series.map(s=>`<tr><td>${esc(s.name)}</td>${s.v.map(x=>`<td>${x==null||isNaN(x)?'–':esc(f(x))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;}
window.apBox=(o)=>{close();back=document.activeElement;ov=document.createElement('div');ov.className='apbx-ov';ov.addEventListener('click',e=>{if(e.target===ov)close();});
  const key=o.series.map(s=>`<span><i style="border-color:${s.c};${s.dash?'border-top-style:dashed':''}"></i>${esc(s.name)}</span>`).join('');
  ov.innerHTML=`<div class="apbx" role="dialog" aria-modal="true" aria-label="${esc(o.title)}"><button type="button" class="apbx-x">Close</button><h3>${esc(o.title)}</h3>${o.sub?`<p class="apbx-sub">${esc(o.sub)}</p>`:''}<div class="apbx-key">${key}</div>${chart(o)}${table(o)}${o.note?`<p class="apbx-note">${esc(o.note)}</p>`:''}</div>`;
  ov.querySelector('.apbx-x').addEventListener('click',close);document.body.appendChild(ov);document.body.style.overflow='hidden';ov.querySelector('.apbx-x').focus();};
// small sparkline for scenario boxes: history solid, forecast dashed
window.apMini=(hist,fc,c)=>{const v=hist.concat(fc);const pts=v.map((x,i)=>[i,x]).filter(p=>p[1]!=null&&!isNaN(p[1]));if(pts.length<2)return null;const W=150,H=30;const ys=pts.map(p=>p[1]);let lo=Math.min(...ys),hi=Math.max(...ys);if(hi===lo){hi+=1;lo-=1;}
  const X=i=>2+i*(W-4)/(v.length-1),Y=y=>H-3-(y-lo)/(hi-lo)*(H-6);const ns='http://www.w3.org/2000/svg';const s=document.createElementNS(ns,'svg');s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('width','100%');s.setAttribute('height',H);s.setAttribute('class','apbx-mini');s.setAttribute('aria-hidden','true');
  const seg=(a,b,dash)=>{const p=pts.filter(q=>q[0]>=a&&q[0]<=b);if(p.length<2)return;const l=document.createElementNS(ns,'polyline');l.setAttribute('points',p.map(q=>X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1)).join(' '));l.setAttribute('fill','none');l.setAttribute('stroke',c||'#0f4c9c');l.setAttribute('stroke-width','1.8');if(dash)l.setAttribute('stroke-dasharray','4 3');s.append(l);};
  seg(0,hist.length-1,false);seg(hist.length-1,v.length-1,true);return s;};
})();
// Scenario modelling boxes: published history, then the model month by month, with and without the chosen actions
(function(){
'use strict';
const ML=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const lab=k=>ML[+k.slice(5)-1]+' '+k.slice(2,4);
window.apUBoxTrends=(wrap,code)=>{const TKS=window.TKS,F=window.apFmt,MS=window.apMS;if(!TKS||!window.apUCalc||!wrap)return;
  const hk=[];for(let y=2025,m=11;!(y===2026&&m===11);){hk.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++;}}// Nov 2025 .. Oct 2026
  const nF=MS.mon.length;const fk=[];for(let i=1;i<nF;i++){const d=new Date(2026,9+i,1);fk.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'));}
  const months=hk.concat(fk).map(lab);const split=hk.length-1;
  const hist=(key,scale)=>{const s=TKS.s[key];const v=s&&s.v[code];return hk.concat(fk).map(k=>{if(!v)return null;const i=TKS.months.indexOf(k);const x=i>=0?v[i]:null;return x==null?null:x*(scale||1);});};
  const elOf=s=>{const clear=s.toWard<0.5&&(s.eP===null||s.eP<0.5);const need=s.netOcc+(s.wd||0)+0.7*Math.max(0,(s.ed||0)+(s.edAtt||0));const head=clear?Math.max(0,0.92*s.tBeds-need):0;return head*365/3.5;};
  const get=[s=>s.eP,s=>(s.wLo+s.wHi)/2,s=>s.tBeds>0?s.netOcc/s.tBeds:null,s=>s.delta,elOf];
  const base=[[],[],[],[],[]],withA=[[],[],[],[],[]];
  for(let i=0;i<nF;i++){const b=window.apUWith(Object.assign({},window.apU0,{mon:i}),()=>window.apUCalc(code));const w=window.apUWith({mon:i},()=>window.apUCalc(code));get.forEach((g,j)=>{base[j].push(b?g(b):null);withA[j].push(w?g(w):null);});}
  const pad=arr=>Array(split).fill(null).concat(arr);
  const spec=[{t:'ED corridor care, patients a day',h:hist('ccED'),f:'n',ref:{v:0,label:'Aim: zero'}},{t:'Ward corridor care at 8am, patients',h:hist('ccWard'),f:'n',ref:{v:0,label:'Aim: zero'}},{t:'Bed occupancy',h:hist('occ',0.01),f:'p1',ref:{v:0.92,label:'92% planning level'}},{t:'Surge beds required, compared with October 2026 (below zero = spare beds)',h:null,f:'n',ref:{v:0,label:'No surge beds'}},{t:'Extra elective inpatients a year (3.5-day stay)',h:null,f:'n'}];
  const kids=[...wrap.children];const nm=(window.apLvl==='region'?'South East':(()=>{try{const fl=dash.data('flow').data.find(r=>r.code===code);return fl?fl.trust:code;}catch(e){return code;}})());
  spec.forEach((sp,j)=>{const box=kids[j];if(!box)return;const hv=sp.h?sp.h.slice(0,hk.length):[];
    const mini=window.apMini(hv.length?hv:[],withA[j].slice(hv.length?1:0),'#0f2d52');if(mini)box.append(mini);const hint=document.createElement('div');hint.className='apbx-hint';hint.textContent='Press for the trend';box.append(hint);
    box.classList.add('apbx-click');box.tabIndex=0;box.setAttribute('role','button');box.setAttribute('aria-label',sp.t+': open trend and forecast');
    const open=()=>{const ser=[];if(sp.h)ser.push({name:'Published',v:sp.h.slice(0,hk.length).concat(Array(fk.length).fill(null)),c:'#0f2d52'});ser.push({name:'Forecast, no actions',v:pad(base[j]),c:'#b9c2cd',w:5});ser.push({name:'Forecast, with the actions and settings chosen',v:pad(withA[j]),c:'#e8734a',dash:1});
      window.apBox({title:sp.t,sub:nm+': published figures to October 2026, then the scenario model month by month to '+months[months.length-1]+'.',months:months,series:ser,split:split,refs:sp.ref?[sp.ref]:[],zero:sp.f!=='p1',fmt:v=>F(v,sp.f),note:'The model starts from October 2026 published figures and adds the usual seasonal pattern, growth and the winter setting chosen in Inputs. The grey line is the forecast with no actions; the orange line sits on top of it until you tick actions or change settings. Press the box again after a change to see its effect.'+(sp.h?'':' This measure is a model output, so there is no published history.')});};
    box.addEventListener('click',e=>{if(e.target.closest('a,button,input,select'))return;open();});box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});});};
})();
