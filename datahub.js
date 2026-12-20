// Data tab: for each domain, what to ask for, sources, data quality and where the data sit.
(function(){
'use strict';
let O={rerender:()=>{}};const st={d:'flow',s:'src'};try{Object.assign(st,JSON.parse(sessionStorage.getItem('dhub')||'{}'));}catch(e){}
const save=()=>{try{sessionStorage.setItem('dhub',JSON.stringify(st));}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DOM=[['flow','Flow'],['el','Elective'],['qual','Quality'],['fin','Finance'],['wf','Workforce'],['fc','Forecast and plans']];
const SUB=[['rec','Recommendations'],['src','Sources'],['quality','Data quality'],['guide','Data guide']];
const tbl=rows=>{if(!rows||!rows.length)return '';const [h,...r]=rows;return `<div class="rs-tw"><table><thead><tr>${h.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map((c,i)=>`<td style="text-align:left;white-space:normal;min-width:${i?90:160}px" class="${/^Fail|^Caution/.test(c)?'rs-bad':/^Pass/.test(c)?'rs-good':''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;};
const css=`<style>.dh-pills{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.dh-pills button{border:1px solid #c9d6e8;background:#fff;color:#0f2d52;border-radius:999px;padding:6px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;min-height:34px}.dh-pills button[aria-pressed=true]{background:#0f2d52;color:#fff;border-color:#0f2d52}.dh-sub button{font-size:12.5px;min-height:30px;padding:4px 10px}.dh h3{font:700 16px system-ui,sans-serif;color:#0f2d52;margin:14px 0 6px}.dh-box{background:#f4f7fb;border:1px solid #dfe6ef;border-radius:12px;padding:10px 14px;font-size:14px;line-height:1.5;margin:8px 0}</style>`;
const UPD=`<div class="dh-box"><b>Keeping the app up to date.</b> A scheduled check runs every Monday morning. It looks at each publisher’s page for figures newer than those in the app, updates the data files that have new releases (most sources publish monthly, finance quarterly, HES and audits yearly), re-runs the checks on this page, and updates the app only if every check passes. It needs the Claude desktop app to be open on the owner’s computer, because the NHS sites are read through its browser. Anything it cannot update is listed in its weekly report, and the app keeps the previous figures. Every figure keeps its period, so a figure that has not been refreshed shows its older date.</div>`;
function view(){const D=window.DATAHUB;if(!D)return '<p>Not available.</p>';const d=D[st.d]?st.d:'flow';const x=D[d];
  let body='';
  if(st.s==='rec'){body=`<h3>1. Data to obtain that is not published</h3>${tbl(x.rec[0])}${x.rec[1]?`<h3>2. Ask for faster publication or access</h3>${tbl(x.rec[1])}`:''}<h3>${x.rec[1]?'3':'2'}. Who to ask</h3><div class="dh-box">${esc(x.recWho)} Most of this is management information that is not published. Agree data sharing with each owner before using it, keep it aggregated, and keep patient-level data out of this app.</div>`;}
  else if(st.s==='src'){body=`<h3>Data sources</h3>${tbl(x.src)}<p class="rs-note">All sources are public, aggregate NHS statistics. No patient-level data is used. Point at, or tap, any figure in the app to see its own source and period.</p>`;}
  else if(st.s==='quality'){body=`<div class="dh-box">${esc(x.qintro)}</div><h3>Checks and known issues</h3>${tbl(x.quality)}`;}
  else {body=`<h3>Where the data sit</h3>${tbl([['File','What it holds','Period']].concat(x.files))}${UPD}${d==='fc'&&window.FCVsettings?`<h3>Model settings and method</h3>${window.FCVsettings()}`:''}`;}
  return css+`<div class="rs dh"><h2 style="font:700 20px system-ui,sans-serif;color:#0f2d52;margin:4px 0 2px">Data</h2><p class="rs-note" style="margin-top:0">Where every figure comes from, how good it is, what to ask for next, and how the app is kept up to date.</p>
  <div class="dh-pills" role="group" aria-label="Domain">${DOM.map(([k,l])=>`<button type="button" data-dh-d="${k}" aria-pressed="${k===d}">${l}</button>`).join('')}</div>
  <div class="dh-pills dh-sub" role="group" aria-label="Section">${SUB.map(([k,l])=>`<button type="button" data-dh-s="${k}" aria-pressed="${k===st.s}">${l}</button>`).join('')}</div>
  <p class="rs-note">${esc(x.intro)}</p>${body}</div>`;}
function click(e){const a=e.target.closest('[data-dh-d],[data-dh-s]');if(!a)return false;if(a.dataset.dhD)st.d=a.dataset.dhD;if(a.dataset.dhS)st.s=a.dataset.dhS;save();setTimeout(O.rerender,0);return true;}
window.DHUB={init(o){O=o;},view,click,set(d,s){if(d)st.d=d;if(s)st.s=s;save();}};
})();
