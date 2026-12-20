"""Build finance, workforce and elective trend series (window.TKS add-on) + latest context (window.RESX)."""
import json, os, csv
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.join(H,'raw')
T=['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR']
ICB={'RTK':'S9B9J','RXQ':'S0E4D','RN7':'QKS','RVV':'QKS','RXC':'S9B9J','RDU':'S0E4D','RN5':'QRL','R1F':'QRL','RWF':'QKS','RPA':'QKS','RTH':'S0E4D','RHU':'QRL','RHW':'S0E4D','RA2':'S9B9J','RTP':'S9B9J','RHM':'QRL','RYR':'S9B9J'}
ICBS=['QRL','QKS','S9B9J','S0E4D']
def months(a,b):
    y,m=map(int,a.split('-'));o=[]
    while True:
        k=f'{y:04d}-{m:02d}';o.append(k)
        if k==b:return o
        m+=1
        if m==13:y,m=y+1,1
M=months('2024-11','2026-11'); ix={k:i for i,k in enumerate(M)}
def blank(): return [None]*len(M)
S={}
def add(key,name,short,unit,dp,worse,src,basis,v,q=None,note='',dom=''):
    S[key]=dict(name=name,short=short,unit=unit,dp=dp,worse=worse,src=src,basis=basis,v=v,q=q,note=note,dom=dom)
def lines(fn):
    d={}
    for l in open(os.path.join(R,fn)).read().split('\n'):
        if not l: continue
        p=l.split('|')
        if len(p)==3: o,k,v=p
        else: o,v=p;k='v'
        d.setdefault(o,{})[k]=[(float(x) if '/' not in x else x) if x!='' else None for x in v.split(',')]
    return d
# ---------- RTT ----------
rt=lines('rtt_lines.txt'); rq=json.load(open(os.path.join(R,'rtt_q.json')))
RM=months('2024-11','2026-10')
def put(src_m,arr,f=lambda x:x):
    o=blank()
    for k,x in zip(src_m,arr):
        if x is not None and k in ix: o[ix[k]]=f(x)
    return o
def agg(ks,metric):
    return [sum(rt[t][metric][i] for t in ks) for i in range(len(RM))]
for g in ICBS: rt[g]={m:agg([t for t in T if ICB[t]==g],m) for m in ['wl','in18','n52','n65','stops','newp']}
rt['SE']={m:agg(T,m) for m in ['wl','in18','n52','n65','stops','newp']}
ORG=T+ICBS+['SE','ENG']
srcR='NHS England, Referral to Treatment (RTT) waiting times, full monthly extracts. ICB and South East figures add up their acute trusts as providers.'
add('r_wl','Elective waiting list (incomplete pathways)','Waiting list','n',0,'hi',srcR,'month',{o:put(RM,rt[o]['wl'],round) for o in ORG},dom='el')
add('r_18','Elective: waiting under 18 weeks (%)','Under 18 weeks (%)','%',1,'lo',srcR,'month',{o:put(RM,[a/b*100 for a,b in zip(rt[o]['in18'],rt[o]['wl'])],lambda x:round(x,1)) for o in ORG},q=put(RM,rq['q18']),dom='el')
add('r_52','Elective: patients waiting over 52 weeks','Over 52 weeks','n',0,'hi',srcR,'month',{o:put(RM,rt[o]['n52'],round) for o in ORG},dom='el')
add('r_52p','Elective: waiting over 52 weeks (% of list)','Over 52 weeks (%)','%',2,'hi',srcR,'month',{o:put(RM,[a/b*100 for a,b in zip(rt[o]['n52'],rt[o]['wl'])],lambda x:round(x,2)) for o in ORG},q=put(RM,rq['q52']),dom='el')
add('r_65','Elective: patients waiting over 65 weeks','Over 65 weeks','n',0,'hi',srcR,'month',{o:put(RM,rt[o]['n65'],round) for o in ORG},dom='el')
add('r_stops','Elective activity: completed pathways (clock stops) in the month','Clock stops (activity)','n',0,'lo',srcR,'month',{o:put(RM,rt[o]['stops'],round) for o in ORG},note='Admitted plus non-admitted. Validation exercises also move this figure.',dom='el')
add('r_newp','New elective referrals (new RTT periods) in the month','New referrals','n',0,None,srcR,'month',{o:put(RM,rt[o]['newp'],round) for o in ORG},dom='el')
# ---------- workforce ----------
wf=lines('wf_lines.txt'); WM=months('2024-11','2026-09')
srcW='NHS England, NHS Workforce Statistics (ESR), monthly. ICB lines are the ICS area: every NHS trust in the area, from September 2025 (the area boundaries changed in April 2026).'
def wput(o,k):
    a=wf[o][k]; key='ICS_'+o if o in ICBS else o
    a=wf[key][k]; out=put(WM,a,round)
    if o in ICBS:
        for i,m in enumerate(M):
            if m<'2025-09': out[i]=None
    return out
WO=T+ICBS+['SE','ENG']
for k,name,short in [('all','Staff in post, all staff groups (full-time equivalent)','Staff (FTE)'),('doc','Doctors, all grades (FTE)','Doctors (FTE)'),('nur','Nurses and health visitors (FTE)','Nurses (FTE)'),('infra','Corporate and infrastructure staff (FTE)','Corporate staff (FTE)')]:
    add('r_w'+k,name,short,'n',0,None,srcW,'month',{o:wput(o,k) for o in WO},dom='wf')
add('r_wicb','ICB staff (the ICB as an employer, FTE)','ICB own staff (FTE)','n',0,None,'NHS England, NHS Workforce Statistics (ESR), monthly. Surrey and Sussex and Thames Valley ICBs were created in April 2026.','month',{g:put(WM,wf[g]['all'],round) for g in ICBS},dom='wf')
sk=lines('sick_lines.txt'); SM=months('2024-11','2026-08')
qs=[[float(y) for y in x.split('/')] for x in sk['q']['v']]
add('r_sick','Sickness absence rate, all staff (%)','Sickness absence (%)','%',2,'hi','NHS England, NHS Sickness Absence Rates (monthly benchmarking file). ICB lines are the ICS area. The band is the middle half of acute trusts in England.','month',
    {(o[4:] if o.startswith('ICS_') else o):put(SM,sk[o]['v'],lambda x:round(x,2)) for o in sk if o!='q'},q=put(SM,qs),dom='wf')
# ---------- finance (quarterly, YTD) ----------
fq=json.load(open(os.path.join(R,'fin_q.json')))
Q26=list(csv.DictReader(open('/home/claude/finwork/fin_q2_2627.csv')))
fq['2026-09']={r['code']:[float(r['ytd_plan']),float(r['ytd_actual']),float(r['ytd_var']),float(r['var_pct_turnover'])] for r in Q26 if r['code'] in T}
QE=['2024-12','2025-03','2025-06','2025-09','2025-12','2026-03','2026-06','2026-09']
def qfill(vals):  # vals: {quarter_end: value}
    o=blank()
    for qe,x in vals.items():
        y,m=map(int,qe.split('-'))
        for d in (0,1,2):
            mm=m-d; yy=y
            if mm<1: mm+=12; yy-=1
            k=f'{yy:04d}-{mm:02d}'
            if k in ix and x is not None: o[ix[k]]=x
    return o
srcF='NHS England, financial performance reports (quarterly). Year-to-date surplus or deficit including deficit support funding; each financial year starts again in April.'
def fin(i,dp):
    v={t:qfill({q:round(fq[q][t][i],dp) for q in QE if t in fq[q]}) for t in T}
    for g in ICBS+['SE']:
        ks=[t for t in T if g=='SE' or ICB[t]==g]
        v[g]=qfill({q:round(sum(fq[q][t][i] for t in ks),1) for q in QE})
    return v
add('r_fvar','Finance: year-to-date variance to plan (£m)','Variance to plan (£m)','£m',1,'lo',srcF,'qtr',fin(2,1),note='ICB and South East lines add up their acute trusts only.',dom='fi')
add('r_fact','Finance: year-to-date surplus or deficit (£m)','Surplus or deficit (£m)','£m',1,'lo',srcF,'qtr',fin(1,1),note='ICB and South East lines add up their acute trusts only.',dom='fi')
v={t:qfill({q:fq[q][t][3] for q in QE if t in fq[q]}) for t in T}
add('r_fpct','Finance: year-to-date variance to plan (% of turnover)','Variance to plan (% of turnover)','%',2,'lo',srcF,'qtr',v,dom='fi')
for s in S.values():
    if s['unit']=='n' and s['dp']==1:
        for o in s['v']: s['v'][o]=[None if x is None else round(x,1) for x in s['v'][o]]
# efficiency: Q1 and Q2 2026/27
e2={r['code']:(float(r['eff_plan']),float(r['eff_actual'])) for r in Q26 if r['code'] in T}
e1=fq['eff_2026-06']
add('r_feff','Finance: efficiency savings delivered, year to date (% of plan)','Savings delivered (% of plan)','%',0,'lo',srcF+' Published by trust from 2026/27 only.','qtr',
    {t:qfill({'2026-06':round(100*e1[t][1]/e1[t][0]),'2026-09':round(100*e2[t][1]/e2[t][0])}) for t in T},dom='fi')
# ---------- latest context (Oversight Framework Q2 2026/27 etc.) ----------
N={r['org']:r for r in csv.DictReader(open('/home/claude/finwork/nof_q2_wide.csv'))}
O={r['code']:r for r in csv.DictReader(open('/home/claude/finwork/fin_outturn_2526.csv'))}
pv=lambda s:(None if s in ('',None) else float(s.split('(')[0]))
rk=lambda s:(int(float(s.split('(')[1].rstrip(')'))) if s and '(' in s else None)
X={}
for t in T:
    n=N[t]; q=[r for r in Q26 if r['code']==t][0]; turn=float(q['ytd_turnover'])*2
    X[t]=dict(icb=ICB[t],plan_pct=pv(n['OF0079_plan_pct']),plan_rank=rk(n['OF0079_plan_pct']),fin_score=pv(n['OF2080_fin_score']),relcost=pv(n['OF0086_rel_cost']),relcost_rank=rk(n['OF0086_rel_cost']),
      override=pv(n['OF5204_fin_override']),fin_seg=pv(n['OF4303_fin_segment']),segment=pv(n['OF5200_segment']),seg_rank=rk(n['OF5200_segment']),
      engage=pv(n['OF0084_engagement']),engage_rank=rk(n['OF0084_engagement']),nets=pv(n['OF0102_NETS']),agency=pv(n['OF2208_agency']),bank=pv(n['OF2207_bank']),tempcost=pv(n['OF2108_temp_cost_band']),people_seg=pv(n['OF4304_people_segment']),
      dm01=pv(n['OF0008_dm01_6wk']),dm01_rank=rk(n['OF0008_dm01_6wk']),access_seg=pv(n['OF4300_access_segment']),
      dsf=float(q['dsf_fy_plan'] or 0),dsf_pct=round(100*float(q['dsf_fy_plan'] or 0)/turn,1),turnover=round(turn),eff_plan=float(q['eff_plan']),eff_act=float(q['eff_actual']),
      out2526=float(O[t]['actual_inc_dsf']),out2526x=float(O[t]['outturn_exc_dsf']))
sysq={}
for g in ICBS:
    rows=[r for r in Q26 if (ICB.get(r['code'])==g) or r['code']==g or (r['code'] in ('RWX','RNU') and g=='S0E4D') or (r['code'] in ('RW1','RYE') and g=='QRL') or (r['code'] in ('RXY','RYY') and g=='QKS') or (r['code'] in ('RPC','RYD','RXX','RDR','RX2') and g=='S9B9J')]
    f=lambda k:round(sum(float(r[k] or 0) for r in rows),1)
    sysq[g]=dict(plan=f('ytd_plan'),act=f('ytd_actual'),var=f('ytd_var'),eff_plan=f('eff_plan'),eff_act=f('eff_actual'),dsf=f('dsf_fy_plan'),n=len(rows))
sysq['QKS']['icb_plan_fy']=-50.8
out=dict(s=S,asof=dict(rtt='2026-10',wf='2026-09',sick='2026-08',fin='2026-09'),x=X,sys=sysq,
  sysOut2526={'QKS':-190.2,'QRL':-81.9,'S9B9J':'Surrey Heartlands +9.8, Sussex +16.9','S0E4D':'BOB +18.2, Frimley +5.0'})
js='// Finance, workforce and elective trend series (published NHS files). No patient-level data.\n(function(){var R='+json.dumps(out,separators=(',',':'))+';window.RESX=R;var D=window.TKS;if(!D)return;for(var k in R.s)D.s[k]=R.s[k];})();\n'
open(os.path.join(H,'out','series_res.js'),'w').write(js)
print(len(js), list(S))
