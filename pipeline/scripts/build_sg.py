import json
months=[]
y,m=2024,10
while (y,m)<=(2026,9):
    months.append(f"{y}-{m:02d}"); m+=1
    if m>12: m=1;y+=1
mar={}
for l in open('raw/mar.txt').read().strip().split('\n'):
    o,r=l.split('|'); mar[o]=[list(map(int,x.split('/'))) for x in r.split(',')]
s=open('raw/surg.txt').read().strip().split('\n')
i1,i2=s.index('#TS'),s.index('#PROC')
keys=['fce','day','ord','fae','wait','plan','emerg','bedDays','losMean','losMed','waitMean','waitMed']
pla={}
for l in s[1:i1]:
    o,a,e,mix=l.split('|')
    v=[float(x) if x else None for x in a.split(',')]
    d=dict(zip(keys,v)); d['exp']=float(e); d['mix']={k:int(n) for k,n in (p.split(':') for p in mix.split(',') if p)}
    pla[o]=d
ts={}
for l in s[i1+1:i2]:
    k,n,a=l.split('|'); f,o,dc,fae,em=map(int,a.split(','))
    ts[k]={'n':n.replace(' Service',''),'fce':f,'ord':o,'dc':dc,'fae':fae,'em':em}
names={'C75':'Cataract surgery (lens prosthesis)','C71':'Lens extraction','W37':'Total hip replacement, cemented','W38':'Total hip replacement, uncemented','W39':'Other total hip replacement','W40':'Total knee replacement, cemented','W41':'Total knee replacement, uncemented','W42':'Other total knee replacement','W82':'Knee arthroscopy (therapeutic)','T20':'Inguinal hernia repair, primary','T21':'Inguinal hernia repair, recurrent','T27':'Other abdominal wall hernia repair','J18':'Cholecystectomy','H51':'Haemorrhoidectomy','L85':'Long saphenous vein ligation','L87':'Other varicose vein procedures','Q07':'Abdominal or laparoscopic hysterectomy','Q08':'Vaginal hysterectomy','Q18':'Hysteroscopy (diagnostic)','M45':'Cystoscopy (diagnostic)','M65':'Transurethral prostate resection','M66':'Other bladder outlet operations (male)','F34':'Tonsillectomy','D15':'Grommets (middle ear drainage)','E03':'Septoplasty','E08':'Other internal nose operations','A65':'Carpal tunnel release','T52':'Dupuytren’s fasciectomy','B28':'Breast excision (other)','H33':'Excision of rectum','N30':'Circumcision','N17':'Vasectomy','O29':'Subacromial decompression','W74':'Ligament reconstruction','W28':'Internal fixation of bone','T59':'Excision of ganglion','M42':'Bladder tumour resection (TURBT)','H04':'Panproctocolectomy','H06':'Extended right hemicolectomy','H07':'Right hemicolectomy','H08':'Transverse colectomy','H09':'Left hemicolectomy','H10':'Sigmoid colectomy','H11':'Other colectomy','E20':'Adenoidectomy'}
spec={'C75':'130','C71':'130','W37':'110','W38':'110','W39':'110','W40':'110','W41':'110','W42':'110','W82':'110','O29':'110','W74':'110','W28':'110','T20':'100','T21':'100','T27':'100','J18':'100','H51':'100','H33':'100','H04':'100','H06':'100','H07':'100','H08':'100','H09':'100','H10':'100','H11':'100','B28':'100','L85':'107','L87':'107','Q07':'502','Q08':'502','Q18':'502','M45':'101','M65':'101','M66':'101','N30':'101','N17':'101','M42':'101','F34':'120','D15':'120','E03':'120','E08':'120','E20':'120','A65':'160','T52':'160','T59':'160'}
dcok={'C75','W82','T20','H51','L87','Q18','M45','F34','D15','E03','E08','A65','T52','B28','N30','N17','O29','T59','E20','J18','M42'}
proc=[]
for l in s[i2+1:]:
    c,a=l.split('|')
    if c not in names: continue
    v=[float(x) for x in a.split(',')]
    proc.append({'c':c,'n':names[c],'s':spec[c],'fce':v[0],'wait':v[2],'dc':v[5],'bd':v[6],'los':v[7],'losMed':v[8],'wt':v[9],'ok':c in dcok})
SG={'months':months,'mar':mar,'pla':pla,'ts':ts,'proc':proc,
 'asof':{'mar':'Monthly Activity Return, October 2024 to September 2026 (provisional HES)','hes':'Hospital Episode Statistics, admitted patient care 2025-26','ts':'Provisional HES by treatment specialty, 12 months to September 2026','proc':'HES procedures and interventions 2025-26 (England)'}}
open('app/series_sg.js','w').write('window.SG='+json.dumps(SG,separators=(',',':'))+';')
# quick summary
for o,a in mar.items():
    l12=a[-12:];p12=a[-24:-12]
    dc=sum(x[1] for x in l12)/sum(x[0]+x[1] for x in l12);dp=sum(x[1] for x in p12)/sum(x[0]+x[1] for x in p12)
    p=pla[o];idx=(p['day']/p['fce']/p['exp'])/(pla['ENG']['day']/pla['ENG']['fce']/pla['ENG']['exp'])*100 if p['day'] else None
    print(o,f"dc {dc*100:.1f} prev {dp*100:.1f} el/yr {sum(x[0]+x[1] for x in l12)} los {p['losMean']:.2f} idx {idx:.0f}")
