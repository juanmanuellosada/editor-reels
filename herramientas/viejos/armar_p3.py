import json
q=json.load(open('segmentos.json'));f=[];v=[]
for i,(c,s,e) in enumerate(q):
    z=1.0 if i%2==0 else 1.1
    asp=1024/576 if c==5 else 832/464
    W=int(1080*z)//2*2;H=int(1080*z*asp)//2*2
    y=int((H-1920)*(0.2 if z==1.0 else 0.3));d=e-s;fd=min(0.006,d/4)
    f.append(f"[{c-1}:v]trim={s}:{e},setpts=PTS-STARTPTS,fps=30,trim=end_frame={round(d*30)},scale={W}:{H}:flags=lanczos,crop=1080:1920:{(W-1080)//2}:{y},setsar=1[v{i}]")
    f.append(f"[{c-1}:a]aresample=48000,atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d={fd:.3f},afade=t=out:st={d-fd:.4f}:d={fd:.3f}[a{i}]")
    v.append(f"[v{i}][a{i}]")
f.append(''.join(v)+f"concat=n={len(q)}:v=1:a=1[vo][ao]")
open('corte.txt','w').write(';\n'.join(f))
fix={(1,0):'Les',(1,11):'perdiendo',(1,15):'se enteraban.',
     (2,7):'vez facturaban',(2,9):'estaban',
     (3,0):'Ninguno',(3,13):'Eso',(3,14):'no se',
     (4,9):'me',(5,1):'tu',(5,3):'crece',(5,4):None,(5,9):'mirás',(5,10):'a',(5,13):'termina',(5,22):'Escribime',(4,17):None,(4,18):None,(4,32):'hace',(4,33):None,(4,34):'meses.'}
acc=0;mp=[]
for c,a,b in q: mp.append((c,a,b,acc)); acc+=b-a
def rm(c,t):
    last=None
    for cc,a,b,o in mp:
        if cc!=c: continue
        if t<a: return o if last is None else last
        if t<=b: return o+t-a
        last=o+b-a
    return last
words=[]
for c in (1,2,3,4,5):
    s=[x for x in json.load(open(f'p{c}.json'))['transcription'] if x['text'].strip()]
    for k,x in enumerate(s):
        a=x['offsets']['from']/1000
        if c==3 and a>=7.0: continue
        new=fix.get((c,k),x['text'].strip())
        if new is None: continue
        words.append({'w':new,'t0':round(rm(c,a),3),'t1':round(rm(c,x['offsets']['to']/1000),3)})
json.dump(words,open('palabras_editadas.json','w'),ensure_ascii=False)
print(round(acc,2)); print(' '.join(f"{i}:{x['w']}" for i,x in enumerate(words)))
