// Data tab: sub-panes, and the evidence list gathered from every feasibility rating.
(function(){
window.apDSub=(w)=>{document.querySelectorAll('.ap [data-dpane]').forEach(p=>{p.hidden=p.getAttribute('data-dpane')!==w;});document.querySelectorAll('.ap [data-dsub]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-dsub')===w)));if(w==='src')dash.draw('ap-evidence');};
document.querySelectorAll('.ap [data-dsub]').forEach(b=>b.addEventListener('click',()=>window.apDSub(b.getAttribute('data-dsub'))));
document.querySelectorAll('.ap [data-dsub-go]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>window.apDSub(b.getAttribute('data-dsub-go')),0)));
dash.draw('ap-evidence',el=>{el.replaceChildren();const groups=[['Admission avoidance',['ucr','vw','amb','ch','nbh','vax']],['A&E and same-day emergency care',['sdec','utc']],['Hospital',['los','noon','p0','edp','esc']],['Care packages at home (P1)',['p1']],['Community health services',['p2','c_board','c_2day','c_ther','c_step','c_out','c_grip']],['Care homes (P3)',['p3']]];const all=Object.assign({},window.apUFeas||{},window.apMSFeas||{});const seen=new Set();
 const pwExtra={p0:'p0',p1:'p1',p2:'p2',p3:'p3'};
 for(const [g,keys] of groups){const items=[];for(const k of keys){const e=all[k];if(e)items.push(e[3]);if(pwExtra[k]&&window.apPWEv&&window.apPWEv[k])for(const x of window.apPWEv[k])items.push(x[3]);}
  const parts=[];for(const it of items)for(const s of String(it).split(/;\s+/)){const t=s.replace(/\.$/,'').trim();if(t&&!seen.has(t.toLowerCase())&&!/this tool/i.test(t)&&t.length>12){seen.add(t.toLowerCase());parts.push(t);}}
  if(!parts.length)continue;const h=document.createElement('h4');h.textContent=g;h.style.margin='12px 0 4px';const ul=document.createElement('ul');ul.className='ap-list';for(const t of parts){const li=document.createElement('li');li.textContent=t;ul.append(li);}el.append(h,ul);}});
})();

// Header area and figure-style controls belong to the Regional and ICB view: move them there.
(function(){const bar=document.querySelector('.ap header#head + .ap-bar, .ap #head ~ .ap-bar');const cmp=document.querySelector('.ap #ap-cmpbar');if(!bar||!cmp)return;const lab=bar.querySelector("label[for='ap-icb']"),sel=bar.querySelector('#ap-icb');if(lab)lab.hidden=true;if(sel)sel.hidden=true;bar.style.marginTop='8px';cmp.append(bar);})();
document.querySelectorAll('.ap nav.ap-tabs [role=tab]').forEach(b=>b.addEventListener('click',()=>{try{b.scrollIntoView({inline:'center',block:'nearest'});}catch(e){}}));
