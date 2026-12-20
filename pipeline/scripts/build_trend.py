"""Build monthly trend series for both apps from the raw extracts in raw/.
Outputs:
  out/series_quality.js  -> window.TKS for the quality dashboard
  out/series_flow.js     -> window.TKS for the urgent care flow app (with projections)
  out/trend_flow.js      -> extended window.apTrend (25 months) for the flow app's existing charts
"""
import json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
L = lambda f: json.load(open(os.path.join(H, 'raw', f)))
os.makedirs(os.path.join(H, 'out'), exist_ok=True)

T = ['RTK','RXQ','RN7','RVV','RXC','RDU','RN5','R1F','RWF','RPA','RTH','RHU','RHW','RA2','RTP','RHM','RYR']
ICB = {'RTK':'S9B9J','RXQ':'S0E4D','RN7':'QKS','RVV':'QKS','RXC':'S9B9J','RDU':'S0E4D','RN5':'QRL','R1F':'QRL','RWF':'QKS','RPA':'QKS','RTH':'S0E4D','RHU':'QRL','RHW':'S0E4D','RA2':'S9B9J','RTP':'S9B9J','RHM':'QRL','RYR':'S9B9J'}
ICBS = ['QRL','QKS','S9B9J','S0E4D']
NAMES = {'ENG':'England','SE':'South East','QRL':'Hampshire and Isle of Wight ICB','QKS':'Kent and Medway ICB','S9B9J':'Surrey and Sussex ICB','S0E4D':'Thames Valley ICB',
 'RTK':"Ashford and St Peter's",'RXQ':'Buckinghamshire Healthcare','RN7':'Dartford and Gravesham','RVV':'East Kent','RXC':'East Sussex Healthcare','RDU':'Frimley Health','RN5':'Hampshire Hospitals','R1F':'Isle of Wight','RWF':'Maidstone and Tunbridge Wells','RPA':'Medway','RTH':'Oxford UH','RHU':'Portsmouth','RHW':'Royal Berkshire','RA2':'Royal Surrey','RTP':'Surrey and Sussex Healthcare','RHM':'UH Southampton','RYR':'UH Sussex'}

def months(a, b):
    y, m = map(int, a.split('-')); out = []
    while True:
        k = f'{y:04d}-{m:02d}'; out.append(k)
        if k == b: return out
        m += 1
        if m == 13: y, m = y + 1, 1

M = months('2024-11', '2026-11')          # actual months on the time bar
F = months('2026-12', '2027-03')          # projection months (flow app only)
ALL = M + F
idx = {k: i for i, k in enumerate(ALL)}

def align(src_months, arr, scale=1.0, dp=None):
    out = [None] * len(M)
    for k, v in zip(src_months, arr):
        if k in idx and idx[k] < len(M) and v is not None:
            x = v * scale
            out[idx[k]] = round(x, dp) if dp is not None else x
    return out

def r(v, dp):
    return None if v is None else round(v, dp)

S = {}
def add(key, name, short, unit, dp, worse, src, basis, v, q=None, note=''):
    S[key] = dict(name=name, short=short, unit=unit, dp=dp, worse=worse, src=src, basis=basis, v=v, q=q, note=note)

# ---------- A&E (monthly CSVs, 25 months) ----------
ae = L('ae.json')
add('ae4', 'A&E: patients seen within 4 hours, all departments (%)', 'A&E 4-hour (%)', '%', 1, 'lo',
    'NHS England, A&E Attendances and Emergency Admissions (monthly). ICBs include every department in the area.', 'month',
    {o: align(ae['months'], ae['ae4'][o], 100, 1) for o in ae['ae4']},
    [[r(x*100,1) if x is not None else None for x in ae['q4'][ae['months'].index(k)]] if k in ae['months'] else [None,None,None] for k in M])
add('ae4t1', 'A&E: patients seen within 4 hours, major (type 1) departments (%)', 'Type 1 A&E 4-hour (%)', '%', 1, 'lo',
    'NHS England, A&E Attendances and Emergency Admissions (monthly).', 'month',
    {o: align(ae['months'], ae['ae4t1'][o], 100, 1) for o in ae['ae4t1']})
add('dta12', 'Waits of 12 hours or more from decision to admit (number)', '12-hour trolley waits', 'n', 0, 'hi',
    'NHS England, A&E Attendances and Emergency Admissions (monthly).', 'month',
    {o: align(ae['months'], ae['dta12'][o]) for o in ae['dta12']})
add('dta12r', '12-hour waits from decision to admit, per 100 emergency admissions', '12-hour trolley waits per 100 admissions', 'rate', 1, 'hi',
    'NHS England, A&E Attendances and Emergency Admissions (monthly).', 'month',
    {o: align(ae['months'], [d/a*100 if a else None for d, a in zip(ae['dta12'][o], ae['adm'][o])], 1, 1) for o in ae['dta12']},
    [[r(x*100,1) if x is not None else None for x in ae['q12'][ae['months'].index(k)]] for k in M])
add('adm', 'Emergency admissions (number)', 'Emergency admissions', 'n', 0, None,
    'NHS England, A&E Attendances and Emergency Admissions (monthly).', 'month',
    {o: align(ae['months'], ae['adm'][o]) for o in ae['adm']})

# ---------- Acute provider table (14 months) ----------
apt = L('apt.json')
def aptS(k, name, short, worse, src):
    d = apt[k]
    v = {o: align(apt['months'], d[o], 100, 1) for o in d if o != 'q'}
    q = [[r(x*100,1) if x is not None else None for x in d['q'][apt['months'].index(m)]] if m in apt['months'] else [None]*3 for m in M]
    add(k, name, short, '%', 1, worse, src, 'month', v, q)
aptS('ae12', 'Patients spending 12 hours or more in A&E from arrival, type 1 (%)', '12+ hours in A&E (%)', 'hi', 'NHS England, acute provider table (Emergency Care Data Set).')
aptS('rtt18', 'Elective waiting list: waiting under 18 weeks (%)', 'Elective: under 18 weeks (%)', 'lo', 'NHS England, acute provider table (RTT).')
aptS('rtt52', 'Elective waiting list: waiting over 52 weeks (%)', 'Elective: over 52 weeks (%)', 'hi', 'NHS England, acute provider table (RTT).')
aptS('dm6', 'Diagnostic tests: waiting 6 weeks or more (%)', 'Diagnostics 6+ weeks (%)', 'hi', 'NHS England, acute provider table (DM01).')
aptS('fds', 'Cancer: diagnosis or ruled out within 28 days (Faster Diagnosis Standard, %)', 'Cancer 28-day FDS (%)', 'lo', 'NHS England, acute provider table (Cancer Waiting Times).')
aptS('c31', 'Cancer: treated within 31 days of decision to treat (%)', 'Cancer 31-day (%)', 'lo', 'NHS England, acute provider table (Cancer Waiting Times).')
aptS('c62', 'Cancer: treated within 62 days of referral (%)', 'Cancer 62-day (%)', 'lo', 'NHS England, acute provider table (Cancer Waiting Times).')

# ---------- Ready to leave (acute discharge sitrep, 25 months) ----------
nc = L('nctr.json')
v = {o: align(nc['months'], nc[o], 1, 0) for o in ['ENG'] + T}
for ic in ICBS:
    v[ic] = [None if any(v[t][i] is None for t in T if ICB[t] == ic) else round(sum(v[t][i] for t in T if ICB[t] == ic)) for i in range(len(M))]
v['SE'] = [None if any(v[t][i] is None for t in T) else round(sum(v[t][i] for t in T)) for i in range(len(M))]
add('nctr', 'Patients ready to leave hospital but still in a bed (daily average)', 'Ready to leave, still in hospital', 'n', 0, 'hi',
    'NHS England, Acute Discharge Situation Report (monthly). ICBs and South East are the sum of their acute trusts.', 'month', v)

# ---------- G&A beds (KH03, quarterly) ----------
kh = L('kh03.json')
QM = {'2024-Q4': ['2024-10','2024-11','2024-12'], '2025-Q1': ['2025-01','2025-02','2025-03'], '2025-Q2': ['2025-04','2025-05','2025-06'], '2025-Q3': ['2025-07','2025-08','2025-09'],
      '2025-Q4': ['2025-10','2025-11','2025-12'], '2026-Q1': ['2026-01','2026-02','2026-03'], '2026-Q2': ['2026-04','2026-05','2026-06'], '2026-Q3': ['2026-07','2026-08','2026-09']}
occ = {o: [None]*len(M) for o in ['ENG','SE'] + ICBS + T}; bed = {o: [None]*len(M) for o in occ}; occq = [[None]*3 for _ in M]
for qk, ms in QM.items():
    d = kh['T'][qk]
    agg = {}
    for t in T:
        if t in d:
            agg.setdefault(ICB[t], [0, 0]); agg.setdefault('SE', [0, 0])
            for k in (ICB[t], 'SE'): agg[k][0] += d[t][0]; agg[k][1] += d[t][1]
    vals = {t: d[t] for t in T if t in d}; vals.update(agg); vals['ENG'] = kh['ENG'][qk]
    for m in ms:
        if m not in idx or idx[m] >= len(M): continue
        i = idx[m]
        for o, (a, b) in vals.items():
            occ[o][i] = round(b / a * 100, 1); bed[o][i] = a
        occq[i] = [round(x*100,1) for x in d['q']]
add('occ', 'General and acute beds occupied overnight (%)', 'G&A bed occupancy (%)', '%', 1, 'hi',
    'NHS England, KH03 bed availability and occupancy (quarterly; each quarter shown across its three months).', 'qtr', occ, occq)
add('beds', 'General and acute beds available overnight (average)', 'G&A beds available', 'n', 0, None,
    'NHS England, KH03 bed availability and occupancy (quarterly).', 'qtr', bed)

# ---------- Corridor care (from the flow app's existing trend file) ----------
tr = open('/home/claude/se-urgent-care-flow/trend.js').read()
def jsarr(name):
    mm = re.search(name + r':\{(.*?)\}', tr, re.S)
    body = mm.group(1)
    out = {}
    for k, arr in re.findall(r'(\w+):\[([^\]]*)\]', body):
        out[k] = [None if x.strip() in ('null', '') else float(x) for x in arr.split(',')]
    return out
tm = ['2025-11','2025-12','2026-01','2026-02','2026-03','2026-04','2026-05','2026-06','2026-07','2026-08','2026-09','2026-10','2026-11']
tm7 = tm[6:]
ced = {o: a for o, a in jsarr('ccED').items()}; cwd = {o: a for o, a in jsarr('ccWard').items()}
ted = jsarr('ccTrustED'); twd = jsarr('ccTrustWard')
add('ccED', 'Patients in corridor care in the emergency department (daily average)', 'Corridor care in ED', 'n', 0, 'hi',
    'NHS England, UEC daily sitrep: corridor care (experimental, from May 2026; November provisional).', 'month',
    dict([(o, align(tm, a, 1, 1)) for o, a in ced.items()] + [(o, align(tm7, a, 1, 1)) for o, a in ted.items()]), note='Published from May 2026 only.')
add('ccWard', 'Patients in corridor care on wards (average at 8am)', 'Corridor care on wards', 'n', 0, 'hi',
    'NHS England, UEC daily sitrep: corridor care (experimental, from May 2026; November provisional).', 'month',
    dict([(o, align(tm, a, 1, 1)) for o, a in cwd.items()] + [(o, align(tm7, a, 1, 1)) for o, a in twd.items()]), note='Published from May 2026 only; not all trusts report.')

# ---------- Infections (UKHSA via Fingertips; rolling 12 months) ----------
hc = L('hcai.json')
for k, nm in [('CDI','C. difficile, hospital-onset healthcare-associated'),('MRSA','MRSA bloodstream infection, hospital-onset'),('MSSA','MSSA bloodstream infection, hospital-onset'),
              ('ECOLI','E. coli bloodstream infection, hospital-onset'),('KLEB','Klebsiella bloodstream infection, hospital-onset'),('PSA','Pseudomonas aeruginosa bloodstream infection, hospital-onset')]:
    d = hc[k]
    add('h_' + k, nm + ', per 100,000 bed-days (rolling 12 months)', nm.split(',')[0], 'rate', 1, 'hi',
        'UKHSA healthcare-associated infection surveillance (via Fingertips), 12 months to each month.', 'r12',
        {o: align(hc['months'], d[o], 1, 1) for o in d if o != 'q'},
        [d['q'][hc['months'].index(m)] if m in hc['months'] else [None]*3 for m in M])

# ---------- Maternity (MSDS, rolling 3 months) ----------
ms = L('msds.json')
for k, key, nm, unit, worse in [('CQIMPPH','m_pph','Severe bleeding after birth (1.5 litres or more), per 1,000 births','rate','hi'),
                                ('CQIMTears','m_tears','Third or fourth degree tears, per 1,000 vaginal births','rate','hi'),
                                ('CQIMApgar','m_apgar','Term babies with an Apgar score under 7 at 5 minutes, per 1,000','rate','hi'),
                                ('CQIMBreastfeeding','m_bf','Babies whose first feed is breast milk (%)','%','lo'),
                                ('CQIMSmokingDelivery','m_smok','Mothers smoking at the time of delivery (%)','%','hi'),
                                ('CQIMPreterm','m_pre','Babies born preterm, per 1,000 births','rate','hi')]:
    d = ms[k]
    add(key, nm + ' (rolling 3 months)', nm.split(',')[0].split(' (')[0], unit, 1, worse,
        'NHS England, Maternity Services Monthly Statistics (MSDS), final months; 3 months pooled; months failing data quality checks left out.', 'r3',
        {o: align(ms['months'], d[o], 1, 1) for o in d if o != 'q'},
        [d['q'][ms['months'].index(m)] if m in ms['months'] else [None]*3 for m in M])

# ---------- Fill ICB / SE where a series only has trusts (medians would mislead, so leave blank) ----------
for k, s in S.items():
    for o in list(s['v']):
        if o not in NAMES: del s['v'][o]

# ---------- Projections for the flow app (Dec 2026 - Mar 2027) ----------
# Method: same month a year earlier, adjusted by the change over the latest 3 months against the same 3 months a year before.
# Rates (%) adjust by the difference; counts adjust by the ratio. Corridor care (no prior year) scales the latest month
# by the seasonal pattern of type 1 attendances used in the app's scenario model.
MS_T1 = [1.0177,1.001,0.9523,0.9762,1.0118,0.9725,1.0088,1.0226,1.0091,0.9523,1.0258,1.0307]  # Oct.. (apMS.t1) Oct=0
def proj(key, mode):
    s = S[key]; out = {}
    for o, a in s['v'].items():
        last = max([i for i, x in enumerate(a) if x is not None], default=None)
        if last is None: out[o] = [None]*len(F); continue
        pr = []
        for j, fm in enumerate(F):
            k = len(M) + j  # index in ALL
            if mode == 'season':
                # month offsets from October (index of 2026-10 in M is len(M)-2)
                base_off = (int(M[last][5:]) - 10) % 12
                off = (int(fm[5:]) - 10) % 12
                pr.append(round(a[last] * MS_T1[off] / MS_T1[base_off], s['dp'])); continue
            ly = k - 12
            if ly >= len(M) or a[ly] is None: pr.append(None); continue
            rec = [a[i] for i in range(last-2, last+1) if a[i] is not None]
            prv = [a[i-12] for i in range(last-2, last+1) if i-12 >= 0 and a[i-12] is not None]
            if len(rec) < 2 or len(prv) < 2: pr.append(None); continue
            if mode == 'diff':
                val = a[ly] + (sum(rec)/len(rec) - sum(prv)/len(prv))
            else:
                ratio = (sum(rec)/len(rec)) / (sum(prv)/len(prv)) if sum(prv) else 1
                val = a[ly] * ratio
            pr.append(round(val, s['dp']))
        out[o] = pr
    s['f'] = out
    s['fnote'] = {'diff':'Projection: same month last year, moved by the change seen over the latest three months compared with a year earlier.',
                  'ratio':'Projection: same month last year, scaled by the change seen over the latest three months compared with a year earlier.',
                  'season':'Projection: latest month scaled by the usual seasonal pattern in type 1 A&E attendances (no earlier winter to compare).'}[mode]

# ---------- Yearly measures (each point is one published year; pm = month it was published) ----------
def addA(key, name, short, unit, dp, worse, src, labels, pm, v, q=None, extra=None, note=''):
    S[key] = dict(name=name, short=short, unit=unit, dp=dp, worse=worse, src=src, basis='annual', labels=labels, pm=pm, v=v, q=q, note=note, **(extra or {}))
mbh = json.load(open(os.path.join(H, 'raw', 'mbrrace_hist.json')))
for k, nm, sh in [('pnd','Extended perinatal mortality (stillbirths and neonatal deaths), stabilised and adjusted, per 1,000 births','Perinatal mortality'),
                  ('sb','Stillbirths, stabilised and adjusted, per 1,000 births','Stillbirths'),('nnd','Neonatal deaths, stabilised and adjusted, per 1,000 live births','Neonatal deaths')]:
    addA('a_'+k, nm, sh, 'rate', 2, 'hi', 'MBRRACE-UK perinatal mortality surveillance (data viewer), by year of birth. England line is the crude rate.', mbh['labels'], mbh['pm'],
         mbh[k], extra={'cat': {t: a for t, a in mbh[k+'c'].items()}}, note='Publication months are approximate.')
sv = json.load(open(os.path.join(H, 'raw', 'surveys_hist.json')))
addA('a_ipov','CQC adult inpatient survey: overall experience (score out of 10)','Inpatient survey: overall experience','rate',1,'lo','CQC adult inpatient survey, trust results (2023 survey results could not be read from CQC\'s site).',
     sv['ip']['labels'], sv['ip']['pm'], sv['ip']['ov'])
addA('a_ipw','CQC adult inpatient survey: questions where the trust is worse than most trusts','Inpatient survey: questions worse','n',0,'hi','CQC adult inpatient survey, trust results (2023 survey not available).',
     sv['ip']['labels'], sv['ip']['pm'], sv['ip']['w'], extra={'better': sv['ip']['b']})
addA('a_msw','CQC maternity survey: questions where the trust is worse than most trusts','Maternity survey: questions worse','n',0,'hi','CQC maternity survey, trust results.',
     sv['mat']['labels'], sv['mat']['pm'], sv['mat']['w'], extra={'better': sv['mat']['b']}, note='Publication months are approximate.')
bw = sv['bow']
for k, nm, sh in [('m90','Bowel cancer surgery: adjusted 90-day mortality (%)','Bowel surgery: 90-day deaths'),('rtt','Bowel cancer surgery: unplanned return to theatre within 30 days (%)','Bowel surgery: return to theatre'),('rea','Bowel cancer surgery: unplanned readmission within 30 days (%)','Bowel surgery: readmission')]:
    v = dict(bw[k]['v']); v['ENG'] = bw[k]['eng']
    addA('a_bow'+k, nm, sh, '%', 1, 'hi', 'National Bowel Cancer Audit, State of the Nation reports 2025 and 2026 (NATCAN), trust results.', bw['labels'], bw['pm'], v, bw[k]['q'], note='England figure not given for 2023 surgery.')

def dump(path, keys, forecast):
    out = dict(asof='2026-11', months=M, fmonths=F if forecast else [], names=NAMES, icb=ICB, s={})
    for k in keys:
        s = dict(S[k])
        if not forecast: s.pop('f', None); s.pop('fnote', None)
        out['s'][k] = s
    js = '// Monthly trend series built ' + '18 December 2026' + ' from published NHS sources (see each series\' src).\n'
    js += '// Months run November 2024 to November 2026' + (' plus projections to March 2027 (clearly marked).' if forecast else '.') + '\n'
    js += 'window.TKS=' + json.dumps(out, separators=(',', ':')) + ';\n'
    open(path, 'w').write(js)
    print(path, len(js))

QKEYS = ['ae4','ae4t1','ae12','dta12','dta12r','rtt18','rtt52','dm6','fds','c31','c62','nctr','occ','beds','ccED','ccWard',
         'h_CDI','h_MRSA','h_MSSA','h_ECOLI','h_KLEB','h_PSA','m_pph','m_tears','m_apgar','m_bf','m_smok','m_pre','adm','a_pnd','a_sb','a_nnd','a_ipov','a_ipw','a_msw','a_bowm90','a_bowrtt','a_bowrea']
dump(os.path.join(H, 'out', 'series_quality.js'), QKEYS, False)
for k, mode in [('ae4','diff'),('ae4t1','diff'),('ae12','diff'),('dta12','ratio'),('dta12r','diff'),('nctr','ratio'),('adm','ratio'),('ccED','season'),('ccWard','season'),('occ','diff')]:
    proj(k, mode)
FKEYS = ['ae4','ae4t1','ae12','dta12','dta12r','adm','nctr','occ','beds','ccED','ccWard','rtt18','rtt52','dm6','fds','c62']
dump(os.path.join(H, 'out', 'series_flow.js'), FKEYS, True)

