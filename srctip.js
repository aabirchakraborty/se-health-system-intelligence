// Where each figure comes from: point at (or tap) a figure, card or table to see its source.
(function(){
'use strict';
const root=document.getElementById('p-main');if(!root)return;
const css=document.createElement('style');css.textContent=`.srctip{position:fixed;z-index:3000;max-width:340px;background:#0f2d52;color:#fff;border-radius:10px;padding:8px 11px;font:12.5px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25);pointer-events:none}
.srctip b{display:block;margin-bottom:2px}[data-tip]{cursor:help}[data-tip] a,[data-tip] button{cursor:pointer}`;document.head.appendChild(css);
const TKS=window.TKS;
const srcOf=k=>{const s=TKS&&TKS.s[k];return s?{n:s.name||s.short||k,src:s.src||''}:null;};
function annotate(){
  root.querySelectorAll('.tk-b[data-tk]').forEach(b=>{const c=b.closest('td,.rs-card,.ex-t,.rs-strip .i,li,.rs-kpi')||b.parentElement;if(!c||c.dataset.tip)return;const s=srcOf(b.dataset.tk);if(!s)return;c.dataset.tip=s.n+'||'+s.src;});
  root.querySelectorAll('.rs-tw,.sg-tw,.ex-tw,.sg-p,.ex-p').forEach(w=>{if(w.dataset.tip)return;let n=w.nextElementSibling,i=0;while(n&&i<3&&!(n.matches('p.rs-note,p.sg-note,p.ex-note,.sg-note,.ex-note')))n=n.nextElementSibling,i++;
    if(!n&&w.closest('.sg-row')){n=w.closest('.sg-row').nextElementSibling;while(n&&!n.matches('.sg-note,p.sg-note'))n=n.nextElementSibling;}
    const h=(w.previousElementSibling&&/^H[34]$/.test(w.previousElementSibling.tagName))?w.previousElementSibling.textContent:'';
    if(!n){let q=w.previousElementSibling,j=0;while(q&&j<3&&!q.matches('p.rs-note,p.sg-note,p.ex-note'))q=q.previousElementSibling,j++;n=q;}
    if(!n&&w.closest('#main')&&document.querySelector('nav.dom [data-d=fc][aria-selected=true]'))w.dataset.tip=(h||'Forecast')+'||Worked out in this app from published NHS data (flow, waiting times, finance and workforce returns) and the planning assumptions set in Forecast to 2029. See How it works for the method.';
    if(n&&n.textContent.trim())w.dataset.tip=(h||'About these figures')+'||'+n.textContent.trim().slice(0,600);});
  root.querySelectorAll('svg[role=img]').forEach(sv=>{const c=sv.parentElement;if(!c||c.closest('[data-tip]'))return;let up=c,n=null;for(let k=0;k<4&&up&&!n;k++){let q=up.nextElementSibling,j=0;while(q&&j<3&&!q.matches('p.rs-note,p.sg-note,p.ex-note,.sg-note'))q=q.nextElementSibling,j++;n=q;if(!n)up=up.parentElement;}
    const lab=sv.getAttribute('aria-label')||'Chart';if(n&&n.textContent.trim())c.dataset.tip=lab+'||'+n.textContent.trim().slice(0,600);});}
let t=null;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(annotate,80);}).observe(root,{childList:true,subtree:true});annotate();
const tip=document.createElement('div');tip.className='srctip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.appendChild(tip);
let cur=null,hideT=null,lastT=0;
function show(el,x,y){const [h,b]=el.dataset.tip.split('||');tip.replaceChildren();const hb=document.createElement('b');hb.textContent=h;const p=document.createElement('div');p.textContent=b&&/^Source|^NHS|^Published|^HES|^Monthly|^Referral|^Worked/.test(b)?b:'Source: '+(b||'');tip.append(hb,p);tip.hidden=false;
  const r=tip.getBoundingClientRect(),W=window.innerWidth,H=window.innerHeight;let L=Math.min(W-r.width-8,Math.max(8,x+12)),T=y+16;if(T+r.height>H-8)T=Math.max(8,y-r.height-12);tip.style.left=L+'px';tip.style.top=T+'px';cur=el;}
function hide(){tip.hidden=true;cur=null;}
root.addEventListener('mouseover',e=>{if(Date.now()-lastT<1500)return;const el=e.target.closest('[data-tip]');if(!el){hide();return;}if(el!==cur)show(el,e.clientX,e.clientY);});
root.addEventListener('mousemove',e=>{if(cur&&!tip.hidden){const r=tip.getBoundingClientRect();let L=Math.min(window.innerWidth-r.width-8,Math.max(8,e.clientX+12)),T=e.clientY+16;if(T+r.height>window.innerHeight-8)T=Math.max(8,e.clientY-r.height-12);tip.style.left=L+'px';tip.style.top=T+'px';}});
root.addEventListener('mouseleave',()=>{if(Date.now()-lastT<1500)return;hide();});
// touch: tap a figure to show its source for a few seconds (links and buttons still work as normal)
root.addEventListener('touchend',e=>{const el=e.target.closest('[data-tip]');if(!el)return;if(e.target.closest('a,button,select,input'))return;lastT=Date.now();const tt=e.changedTouches[0];show(el,tt.clientX,tt.clientY);clearTimeout(hideT);hideT=setTimeout(hide,5000);},{passive:true});
window.addEventListener('scroll',()=>{if(!tip.hidden&&Date.now()-lastT>700)hide();},{passive:true});
})();
