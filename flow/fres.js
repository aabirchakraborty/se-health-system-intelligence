// Finance, staff and elective waits tab: uses res.js (shared with the quality dashboard) and the trend kit.
(function(){
'use strict';
const RES=window.RES,host=document.getElementById('rs-host');if(!RES||!host)return;
let area=null;try{area=sessionStorage.getItem('rs_flow_area')||null;}catch(e){}
const cur=()=>area||(window.apLvl==='icb'&&window.apIcbSel)||'SE';
const A=[['SE','South East'],['QRL','Hampshire and Isle of Wight'],['QKS','Kent and Medway'],['S9B9J','Surrey and Sussex'],['S0E4D','Thames Valley']];
RES.init({app:'flow',area:cur,hideUHS:()=>false,rerender:()=>draw()});
function draw(){host.innerHTML=`<div class="rs-subs" role="group" aria-label="Area" style="margin-top:0">${A.map(([k,l])=>`<button type="button" data-rsa="${k}" aria-pressed="${cur()===k}">${l}</button>`).join('')}</div>`+RES.view({noTitle:true});}
host.addEventListener('click',e=>{const a=e.target.closest('[data-rsa]');if(a){area=a.dataset.rsa;try{sessionStorage.setItem('rs_flow_area',area);}catch(x){}draw();return;}RES.click(e);});
document.querySelectorAll('.ap [data-tab="resources"]').forEach(b=>b.addEventListener('click',draw));
draw();
})();
