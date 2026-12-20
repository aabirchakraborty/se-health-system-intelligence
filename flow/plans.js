// ICB and provider plans: the plan-of-record app in a frame, loaded when the tab is first opened; full screen for meetings.
(function(){
const fr=document.querySelector('.ap #pg-frame'),view=document.querySelector('.ap #plans-view'),ex=document.querySelector('.ap #pg-exit'),fu=document.querySelector('.ap #pg-full');if(!fr)return;
const load=()=>{if(fr.getAttribute('src')==='about:blank')fr.src='models/index.html';};
document.querySelectorAll(".ap [data-tab='plans']").forEach(b=>b.addEventListener('click',()=>setTimeout(load,0)));
if(location.hash==='#plans')load();
const full=(on)=>{view.classList.toggle('full',on);ex.hidden=!on;document.body.style.overflow=on?'hidden':'';try{fr.contentDocument.documentElement.classList.toggle('meet',on);}catch(e){}};
fu.addEventListener('click',()=>{load();full(true);});ex.addEventListener('click',()=>full(false));
document.addEventListener('keydown',(e)=>{if(e.key==='Escape'&&view.classList.contains('full'))full(false);});
window.addEventListener('message',(e)=>{if(e.source===fr.contentWindow&&e.data&&e.data.ap==='models-gate')full(false);});
})();

// Send the scenario model's suggested actions for every organisation to the plans app (it cannot read this page directly).
(function(){
const fr=document.querySelector('.ap #pg-frame');if(!fr)return;
const SECT={p0:'Hospital',noon:'Hospital',los:'Hospital',p1:'Care at home (P1)',p2:'Community health services',p3:'Care homes (P3)',cn:'Community health services',cl:'Community health services',cb:'Community health services',vw:'Admission avoidance',ucr:'Admission avoidance',amb:'Admission avoidance',ch:'Admission avoidance',oth:'Admission avoidance',nbh:'Admission avoidance',sdec:'A&E and SDEC',utc:'A&E and SDEC',vax:'Demand'};
let cache=null;
const draftsFor=(code,level)=>{const keep=[window.apLvl,window.apIcbSel,window.apTrust,window.apU];const out=[];
 try{window.apLvl=code==='SE'?'region':level==='ICB'?'icb':'trust';if(level==='ICB')window.apIcbSel=code;if(level==='Trust')window.apTrust=code;window.apU=Object.assign({},window.apU0);
  const base=window.apUWith({mon:0},()=>window.apUCalc(code));if(!base)return null;const picks=new Set(window.apUSugg().map(z=>z[0]));
  const list=window.apUSuggAll().filter(z=>z[0]!=='edp').map(z=>({id:z[0],title:z[1],owner:z[2],vals:z[3]}));const have=new Set(list.map(z=>z.id));
  for(const sec in (window.apMSAct||{}))for(const r of window.apMSAct[sec]){if(have.has(r.k)||have.has(r.id||r.plan||'')||r.k==='edp'||!r.sug)continue;have.add(r.k);list.push({id:r.k,title:r.lab+(/illustrative/.test(r.basis||'')?' (illustrative)':''),owner:(window.apUOwn||{})[r.k]||'Other',vals:{[r.k]:r.sug(base,code)}});}
  for(const z of list){const w=window.apUWith(Object.assign({mon:0},z.vals),()=>window.apUCalc(code));const beds=w?Math.max(0,base.delta-w.delta):0;const fe=(window.apUFeas||{})[z.id]||(window.apMSFeas||{})[z.id]||null;
   out.push({id:z.id,src:'data',title:z.title,owner:z.owner,sector:SECT[z.id]||'Other',beds:Math.round(beds*10)/10,rec:0,basis:'Suggested by the scenario model at October 2026 demand'+(fe?'; feasibility '+fe[0].toLowerCase()+', '+fe[1].toLowerCase():''),feas:fe,inc:picks.has(z.id)&&beds>0.5,vals:z.vals});}
 }catch(e){console.warn('drafts',code,e);return null;}finally{window.apLvl=keep[0];window.apIcbSel=keep[1];window.apTrust=keep[2];window.apU=keep[3];}
 return out.sort((a,b)=>(b.inc-a.inc)||(b.beds-a.beds));};
const build=()=>{if(cache)return cache;const fl=dash.data('flow');if(fl.status!=='ok')return null;const d={};for(const r of fl.data){if(r.level==='England')continue;const lv=r.code==='SE'?'Region':r.level;const a=draftsFor(r.code,lv);if(a)d[r.code]=a;}cache=d;return d;};
const meta=()=>{const fl=dash.data('flow'),dt=dash.data('detail');if(fl.status!=='ok'||dt.status!=='ok')return {};const m={};const grp=(r)=>r===null?null:r<=0?'A':r<=2?'B':r<=10?'C':'D';for(const r of fl.data){const d=dt.data.find(x=>x.code===r.code);const t1=d?(+d.att_t1||0)/31:null;const ed=r.corridor_ed===null||r.corridor_ed===''?null:+r.corridor_ed;const rate=t1&&ed!==null?ed/t1*100:null;m[r.code]={level:r.level,icb:r.icb,name:r.trust,t1:t1,ed:ed,wd:+r.corridor_ward||0,rate:rate,group:r.level==='Trust'?grp(rate):null};}return m;};
const send=()=>{const d=build();if(!d||!fr.contentWindow)return;try{fr.contentWindow.postMessage({ap:'drafts',drafts:d,meta:meta()},'*');}catch(e){}};
fr.addEventListener('load',()=>{if(fr.getAttribute('src')!=='about:blank')setTimeout(send,50);});
window.addEventListener('message',(e)=>{if(e.source===fr.contentWindow&&e.data&&e.data.ap==='drafts-req')send();});
})();
