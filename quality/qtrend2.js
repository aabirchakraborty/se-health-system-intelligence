// Runs after the main script: time bar, trend buttons beside each measure, and restoring the view after a month change.
(function(){
'use strict';
const TK=window.TK,QA=window.__QA; if(!TK||!QA) return;
TK.bar(document.getElementById('tabs'),{note:TK.qNote,defaultKey:'ae4',defaultOrg:TK.opts.defaultOrg});
const NM={};const MAP=TK.qmap;
for(const m of (window.QD.nof.metrics||[])){const k=MAP[m.id];if(!k)continue;[m.name,m.short].filter(Boolean).forEach(n=>{NM[n.replace(/ \(.*\)$/,'').trim().toLowerCase()]=k;});}
NM['shmi']='shmi';NM['summary hospital-level mortality indicator']='shmi';
const keyFor=txt=>{const t=(txt||'').trim().toLowerCase();if(!t)return null;let best=null,bl=0;for(const n in NM){if(n.length>3&&t.startsWith(n)&&n.length>bl){best=NM[n];bl=n.length;}}return best;};
const orgNow=()=>{const q=QA.st();return q.tab==='trust'&&q.trMode==='one'&&q.selT?q.selT:null;};
const decorate=()=>{const root=document.getElementById('main');if(!root)return;const org=orgNow();
  root.querySelectorAll('[data-xm]').forEach(el=>{const k=MAP[el.dataset.xm];if(!k)return;if(el.tagName==='A'){const n=el.nextElementSibling;if(n&&n.classList.contains('tk-b'))return;el.insertAdjacentHTML('afterend',TK.btn(k,org));}else{if(el.querySelector('.tk-b'))return;el.insertAdjacentHTML('beforeend',TK.btn(k,org));}});
  root.querySelectorAll('td:first-child,th:first-child').forEach(el=>{if(el.querySelector('.tk-b'))return;const k=keyFor(el.textContent);if(k)el.insertAdjacentHTML('beforeend',TK.btn(k,org));});};
const strip=()=>{const q=QA.st();if(!window.RES||q.tab!=='trust'||q.trMode!=='one'||!q.selT)return;const root=document.getElementById('main');if(!root||root.querySelector('.rs-strip'))return;const h=root.querySelector('h2');const html=RES.strip(q.selT,true);if(!html)return;if(h)h.insertAdjacentHTML('afterend',html);else root.insertAdjacentHTML('afterbegin',html);};
QA.hook(()=>{decorate();strip();});
const x=TK.extra();
if(x){TK.saveExtra(null);try{QA.set(x);document.querySelectorAll('#areas [data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===(x.area||'SE')));if(x.hideUHS){const u=document.getElementById('uhs');if(u)u.checked=true;}}catch(e){}
  try{QA.goTab(x.tab||'overview');}catch(e){QA.render();}
  if(x.y)setTimeout(()=>window.scrollTo({top:x.y}),40);
}else QA.render();
})();
