import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page()
    await pg.goto('http://localhost:8770/flow/index.html');await pg.wait_for_timeout(3000)
    r=await pg.evaluate("""()=>{const fl=dash.data('flow').data;const codes=fl.filter(r=>['Region','ICB','Trust'].includes(r.level)&&r.code!=='ENG').map(r=>r.code);const out={};
      const need=s=>s.netOcc+(s.wd||0)+0.7*Math.max(0,(s.ed||0)+(s.edAtt||0));
      for(const c of codes){let P=null;try{P=window.apPlan90(c);}catch(e){}if(!P)continue;
        const f=fl.find(r=>r.code===c);
        out[c]={name:P.name,level:P.level,icb:P.icb,month:P.month.replace(' (as now)',''),need:need(P.W0),beds:P.W0.tBeds,occ0:P.occ0,occ1:P.occ1,gap:P.gap0,esc:P.esc,cost:P.cost,net:P.net,
          rows:P.rows.map(x=>({k:x.k,label:x.label,owner:x.owner,beds:x.beds,cost:x.cost,net:x.net,feas:x.feas?x.feas.slice(0,2):null})),
          amb:P.amb,ae:P.ae,ccED:+f.corridor_ed,ccWard:+f.corridor_ward,gaBeds:+f.ga_beds,occNow:(+f.ga_occupied)/(+f.ga_beds),nctr:+f.nctr};}
      return out;}""")
    json.dump(r,open('/tmp/plan90.json','w'))
    print(len(r),list(r)[:6],json.dumps(r.get('SE'))[:600])
    await b.close()
asyncio.run(main())
