window.dash=(function(){
  const raw={},calcs={},draws={},cache={};
  const parse=(t)=>d3.csvParse(t,(r)=>{for(const k in r)if(r[k]==='')r[k]=null;return r;});
  for(const k in (window.apCSV||{}))raw[k]=window.apCSV[k];
  const busy={};
  function data(id){
    if(cache[id])return cache[id];
    try{
      if(raw[id]!==undefined){cache[id]={status:'ok',data:parse(raw[id])};return cache[id];}
      const c=calcs[id];if(!c)return {status:'loading',data:[]};
      if(busy[id])return {status:'loading',data:[]};
      busy[id]=true;const args=[];
      for(const i of c.inputs){const d=data(i);if(d.status!=='ok'){busy[id]=false;return d;}args.push(d.data);}
      const out=c.fn.apply(null,args);busy[id]=false;
      cache[id]={status:'ok',data:out||[]};return cache[id];
    }catch(e){busy[id]=false;console.error('calc '+id,e);cache[id]={status:'error',data:[]};return cache[id];}
  }
  let ready=false;
  function run(name){
    const fn=draws[name];if(!fn)return;
    document.querySelectorAll('[data-draw="'+name+'"]').forEach(el=>{try{fn(el);el.classList.remove('dash-skeleton');}catch(e){console.error('draw '+name,e);}});
  }
  function draw(name,fn){if(fn){draws[name]=fn;return;}if(ready)run(name);}
  function start(){ready=true;Object.keys(draws).forEach(run);}
  let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>['ap-map2','ap-icb2'].forEach(run),200);});
  return {calc:(n,o)=>{calcs[n]=o;},data:data,draw:draw,start:start,
    colors:['#2a6fdb','#e8833a','#2a9d8f','#c2417a','#7b61c4','#8a8a8a'],
    setLink:(id)=>{try{history.replaceState(null,'','#'+id);}catch(e){}}};
})();
