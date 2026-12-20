import json
R='/home/claude/res/raw/'
rtt={}
for l in open(R+'tf.txt').read().split('\n'):
    if not l: continue
    o,t,a,b,c=l.split(' ')
    rtt.setdefault(o,{})[t]=[[int(x) for x in a.split(',')],[int(x) for x in b.split(',')],[int(x) for x in c.split(',')]]
med={}
for l in open(R+'ws.txt').read().split('\n'):
    if not l: continue
    o,s,a,b=l.split(' ')
    med.setdefault(o,{})[s]=[[float(x) for x in a.split(',')],[float(x) for x in b.split(',')]]
L=lambda k,n,tf,wf,q,flow=False:dict(k=k,n=n,tf=tf,wf=wf,q=q,flow=flow)
lens=[L('cts','Cardiac and thoracic surgery',['170'],['cts'],'Cardiology and vascular'),
 L('card','Cardiology',['320'],['card'],'Cardiology and vascular'),
 L('vasc','Vascular surgery',[],['vasc'],'Cardiology and vascular'),
 L('gs','General surgery',['100'],['gs'],'Gastro and general surgery'),
 L('gast','Gastroenterology',['301'],['gast'],'Gastro and general surgery'),
 L('uro','Urology',['101'],['uro'],'Renal and urology'),
 L('to','Trauma and orthopaedics',['110'],['to'],'Trauma and orthopaedics'),
 L('ent','Ear, nose and throat',['120'],['ent'],'ENT'),
 L('oph','Ophthalmology',['130'],['oph'],'Ophthalmology'),
 L('omfs','Oral and maxillofacial surgery',['140'],['omfs'],'Oral surgery'),
 L('ns','Neurosurgery',['150'],['ns'],'Neurosurgery'),
 L('pl','Plastic surgery',['160'],['pl'],'Other surgery'),
 L('og','Obstetrics and gynaecology',['502'],['og'],'Gynaecology'),
 L('derm','Dermatology',['330'],['derm'],'Dermatology'),
 L('resp','Respiratory medicine',['340'],['resp'],'Respiratory'),
 L('neuro','Neurology',['400'],['neuro'],'Stroke and neurology'),
 L('rheum','Rheumatology',['410'],['rheum'],None),
 L('ger','Elderly medicine',['430'],['ger'],'Acute medicine',True),
 L('gim','General and acute internal medicine',['300'],['gim'],'Acute medicine',True),
 L('endo','Endocrinology and diabetes',[],['endo'],None),
 L('renal','Renal medicine',[],['renal'],'Renal and urology'),
 L('paed','Paediatrics',['X04'],['paed'],'Paediatrics'),
 L('psurg','Paediatric surgery',[],['psurg'],'Paediatrics'),
 L('onc','Oncology (clinical and medical)',[],['onc'],'Cancer'),
 L('haem','Haematology',[],['haem'],'Cancer'),
 L('em','Emergency medicine',[],['em'],'Urgent and emergency care',True),
 L('anaes','Anaesthetics',[],['anaes'],None),
 L('icm','Intensive care medicine',[],['icm'],None,True),
 L('rad','Clinical radiology',[],['rad'],'Diagnostics'),
 L('path','Pathology',[],['path'],'Diagnostics')]
pay=dict(grades=['Consultant','SAS doctors','Specialty registrars','Core trainees','Foundation doctors'],
 basic=[135645,90000,72000,57000,44400],uplift=[15,10,25,25,25],pension=23.7,ni=15,niThreshold=5000,
 note='Basic pay defaults are mid-range points of the 2026/27 England scales (NHS Employers Pay and Conditions Circular (M&D) 1/2026 R2): consultant £113,565 to £150,569 (default threshold 3, £135,645); specialty doctor £63,696 to £102,689 and specialist £104,401 to £115,341 (default £90,000); registrar ST3 to ST8 £67,325 to £77,348 (default £72,000); core training £55,355 to £67,325 (default £57,000); foundation £41,226 and £47,610 (default £44,400). Additional pay covers extra sessions, on-call, nights and weekends. Employer pension 23.7% of basic and employer National Insurance 15% above £5,000 a year.')
out=dict(months=['2024-11','2025-04','2025-10','2026-04','2026-10'],wfDates=['Sep 2026','Sep 2025'],lens=lens,rtt=rtt,med=med,pay=pay,
 tfNames={'100':'General surgery','101':'Urology','110':'Trauma and orthopaedics','120':'ENT','130':'Ophthalmology','140':'Oral surgery','150':'Neurosurgery','160':'Plastic surgery','170':'Cardiothoracic surgery','300':'General internal medicine','301':'Gastroenterology','320':'Cardiology','330':'Dermatology','340':'Respiratory medicine','400':'Neurology','410':'Rheumatology','430':'Elderly medicine','502':'Gynaecology','X02':'Other medical','X04':'Other paediatric','X05':'Other surgical','X06':'Other'})
open('out/series_spec.js','w').write('// Specialty data: RTT waiting list by treatment function (5 snapshots) and medical staff by specialty and grade (Sep 2025, Sep 2026). Published data only.\nwindow.SPEC='+json.dumps(out,separators=(',',':'))+';\n')
print('ok',len(json.dumps(out)))
