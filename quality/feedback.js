// Feedback: a free-text box on every tab. On Claude it is saved for the app's owner to read with Claude;
// in a hosted or offline copy it opens an email (address set in config.js) or copies the text.
(function(){
const cfg=window.apConfig||{};
const btn=document.createElement('button');btn.type='button';btn.className='ap-fb-btn';btn.textContent='Feedback';btn.setAttribute('aria-haspopup','dialog');
const pan=document.createElement('div');pan.className='ap-fb-pan';pan.hidden=true;pan.setAttribute('role','dialog');pan.setAttribute('aria-label','Send feedback');
pan.innerHTML="<div class='ap-fb-h'><b>Feedback on this app</b><button type='button' class='ap-fb-x' aria-label='Close feedback'>Close ×</button></div>"+
"<p class='ap-note' style='margin:4px 0'>What works, what is wrong, what is missing. Do not include patient-identifiable or confidential information.</p>"+
"<label class='ap-note'>Your feedback<textarea class='ap-fb-t' rows='6' maxlength='4000'></textarea></label>"+
"<label class='ap-note'>Name and organisation (optional)<input type='text' class='ap-fb-n' maxlength='120'></label>"+
"<div class='ap-fb-row'><button type='button' class='ap-btn-p ap-fb-s'>Send</button><span class='ap-fb-m ap-note' role='status'></span></div>"+
"<p class='ap-note ap-fb-p' style='margin:6px 0 0'></p>";
document.body.append(btn,pan);
const t=pan.querySelector('.ap-fb-t'),n=pan.querySelector('.ap-fb-n'),s=pan.querySelector('.ap-fb-s'),m=pan.querySelector('.ap-fb-m'),p=pan.querySelector('.ap-fb-p');
let db=null,uid=null,mode='pending';
const setMode=()=>{p.textContent=mode==='db'?'Sent feedback goes to the app’s owner. Your name is optional, but the owner can see when feedback was sent.':(cfg.feedbackEmail?'Send opens an email to '+cfg.feedbackEmail+' with your feedback filled in.':'Send copies your feedback so you can paste it into an email to the app’s owner.');};
setMode();
(async()=>{for(let i=0;i<20&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,250));try{if(window.claude&&window.claude.use){const d=await window.claude.use('db');const u=await window.claude.use('user');if(d&&u){const id=await u.id();if(id){db=d;uid=id;mode='db';}}}}catch(e){}if(mode!=='db')mode='local';setMode();if(mode==='db')inbox();})();
const inbox=async()=>{let snap;try{snap=await db.collection('feedback').get();}catch(e){return;}
 const all=[];for(const d of snap.docs){const x=d.data()||{};for(const it of (x.items||[]))all.push(it);}all.sort((a,b)=>String(b.when).localeCompare(String(a.when)));
 let ib=pan.querySelector('.ap-fb-ib');if(!ib){ib=document.createElement('div');ib.className='ap-fb-ib';pan.append(ib);}ib.replaceChildren();
 const hd=document.createElement('div');hd.className='ap-fb-ibh';const b=document.createElement('b');b.textContent='Feedback received ('+all.length+') · owner only';hd.append(b);
 const rf=document.createElement('button');rf.type='button';rf.className='ap-fb-x';rf.textContent='Refresh';rf.addEventListener('click',inbox);
 const cp=document.createElement('button');cp.type='button';cp.className='ap-fb-x';cp.textContent='Copy all';cp.addEventListener('click',async()=>{const txt=all.map(it=>(it.when||'').slice(0,16).replace('T',' ')+' | '+(it.tab||'')+' | '+(it.area||'')+' | '+(it.name||'anonymous')+'\n'+(it.text||'')).join('\n\n');try{await navigator.clipboard.writeText(txt);cp.textContent='Copied';}catch(e){cp.textContent='Copy failed';}setTimeout(()=>cp.textContent='Copy all',1500);});
 const bt=document.createElement('span');bt.className='ap-fb-ibb';bt.append(rf,cp);hd.append(bt);ib.append(hd);
 if(!all.length){const p0=document.createElement('p');p0.className='ap-note';p0.textContent='None yet.';ib.append(p0);}
 for(const it of all){const c=document.createElement('div');c.className='ap-fb-it';const meta=document.createElement('div');meta.className='ap-note';meta.textContent=(it.when||'').slice(0,16).replace('T',' ')+' · '+(it.tab||'—')+' · '+(it.area||'—')+' · '+(it.name||'anonymous');const tx=document.createElement('div');tx.className='ap-fb-itt';tx.textContent=it.text||'';c.append(meta,tx);ib.append(c);}
 btn.dataset.n=all.length;};
const ctx=()=>{const tab=(document.querySelector('.ap nav.ap-tabs [aria-selected=true]')||{}).textContent||'';let area='';try{area=window.apLvlLabel(window.apLvlCode());}catch(e){}return {tab:tab.trim(),area:area,when:new Date().toISOString(),version:cfg.version||'Claude'};};
const open=(on)=>{if(on&&mode==='db')inbox();pan.hidden=!on;pan.style.display=on?'block':'none';btn.textContent=on?'Close feedback':'Feedback';if(on){m.textContent='';t.focus();}};
btn.addEventListener('click',()=>open(pan.hidden));document.querySelectorAll('[data-fb-open]').forEach(b=>b.addEventListener('click',(e)=>{e.stopPropagation();open(pan.hidden);}));
document.addEventListener('click',(e)=>{if(!pan.hidden&&!pan.contains(e.target)&&e.target!==btn&&!e.target.closest('[data-fb-open]'))open(false);});pan.querySelector('.ap-fb-x').addEventListener('click',()=>open(false));
document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&!pan.hidden)open(false);});
let busy=false;
s.addEventListener('click',async()=>{const text=t.value.trim();if(!text){m.textContent='Type some feedback first.';return;}if(busy)return;busy=true;s.disabled=true;
 const entry=Object.assign({text:text,name:n.value.trim()},ctx());
 try{
  if(mode==='db'){const ref=db.doc('feedback/'+uid);let items=[];try{const snap=await ref.get();if(snap.exists){const d=snap.data();items=Array.isArray(d.items)?d.items.slice():[];}}catch(e){}
   items.push(entry);if(items.length>200)items=items.slice(-200);await ref.set({items:items,updated:entry.when});m.textContent='Thank you: sent.';t.value='';setTimeout(()=>open(false),1500);}
  else{const body='Feedback on the South East Urgent Care Flow app\n\n'+text+'\n\n'+(entry.name?'From: '+entry.name+'\n':'')+'Tab: '+entry.tab+'\nArea: '+entry.area+'\nWhen: '+entry.when+'\nVersion: '+entry.version;
   if(cfg.feedbackEmail){location.href='mailto:'+encodeURIComponent(cfg.feedbackEmail)+'?subject='+encodeURIComponent('Urgent Care Flow app feedback')+'&body='+encodeURIComponent(body);m.textContent='Your email app should open with the feedback filled in.';}
   else{try{await navigator.clipboard.writeText(body);m.textContent='Copied: paste it into an email to the app’s owner.';}catch(e){t.select();m.textContent='Select and copy the text above into an email.';}}}
 }catch(e){m.textContent='Could not send. Please email your feedback instead.';}
 busy=false;s.disabled=false;});
})();
