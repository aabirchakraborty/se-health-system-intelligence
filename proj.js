// Straight-line projection of elective waiting measures against the national RTT standards.
(function(){
'use strict';
const mi=m=>{const [y,mo]=m.split('-').map(Number);return y*12+mo-1;};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const lab=m=>MON[+m.slice(5)-1]+' '+m.slice(2,4);
// least-squares line through the last `n` points (months as yyyy-mm)
function fit(months,vals,n){const p=months.map((m,i)=>[mi(m),vals[i]]).filter(x=>x[1]!=null&&!isNaN(x[1]));const q=p.slice(-(n||12));if(q.length<3)return null;
  const N=q.length,mx=q.reduce((a,x)=>a+x[0],0)/N,my=q.reduce((a,x)=>a+x[1],0)/N;let sxy=0,sxx=0;q.forEach(x=>{sxy+=(x[0]-mx)*(x[1]-my);sxx+=(x[0]-mx)**2;});
  const b=sxx?sxy/sxx:0,a=my-b*mx;const last=q[q.length-1];return {slope:b,at:m=>a+b*mi(m),last:last[1],lastM:last[0]};}
// standards
const STD={r_18:{goals:[['2027-03',70],['2029-03',92]],hi:true,unit:'%',lab:'under 18 weeks'},r_52p:{goals:[['2027-03',1]],hi:false,unit:'%',lab:'over 52 weeks, % of list'},r_65:{goals:[['2027-03',0]],hi:false,unit:'',lab:'over 65 weeks'}};
function judge(key,f,clamp){const s=STD[key];if(!s||!f)return null;const out=s.goals.map(([m,g])=>{let v=f.at(m);if(clamp)v=Math.max(clamp[0],Math.min(clamp[1],v));const need=(g-f.last)/Math.max(1,mi(m)-f.lastM);return {m,g,v,ok:s.hi?v>=g:v<=g,need};});return out;}
// small chart: history solid, projection dashed to March 2029, goals as dots
function chart(months,vals,f,key,opt){opt=opt||{};const end=opt.end||'2029-03';const W=opt.W||240,H=opt.H||70,L=4,R=4,T=6,B=6;const s=STD[key];
  const m0=mi(months[0]),m1=mi(end);const X=m=>L+(m-m0)/(m1-m0)*(W-L-R);const pts=months.map((m,i)=>[mi(m),vals[i]]).filter(x=>x[1]!=null);if(pts.length<2)return '';
  const pr=f?[[f.lastM,f.last],[m1,f.at(end)]]:[];const goals=s?s.goals.map(([m,g])=>[mi(m),g]).filter(x=>x[0]<=m1):[];
  let ys=pts.map(x=>x[1]).concat(pr.map(x=>x[1]),goals.map(x=>x[1]));let lo=Math.min(...ys),hi=Math.max(...ys);if(opt.clamp){lo=Math.max(lo,opt.clamp[0]);hi=Math.min(hi,opt.clamp[1]);}if(hi===lo)hi=lo+1;
  const Y=v=>T+(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo)*(H-T-B);
  let g=`<line x1="${X(mi('2026-10')).toFixed(1)}" x2="${X(mi('2026-10')).toFixed(1)}" y1="${T}" y2="${H-B}" stroke="#e7ecf3"/>`;
  g+=`<polyline points="${pts.map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="#0f2d52" stroke-width="2"/>`;
  if(pr.length)g+=`<polyline points="${pr.map(x=>X(x[0]).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}" fill="none" stroke="#e8734a" stroke-width="2" stroke-dasharray="5 3"/>`;
  goals.forEach(([m,v])=>{g+=`<circle cx="${X(m).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" fill="#fff" stroke="#a3242a" stroke-width="2"/>`;});
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" aria-hidden="true" style="display:block;margin-top:4px">${g}</svg>`;}
window.PROJ={mi,lab,fit,judge,chart,STD};
})();
