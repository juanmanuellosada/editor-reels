import json
q=json.load(open('segmentos.json'));f=[];v=[]
for i,(c,s,e) in enumerate(q):
    z=1.0 if i%2==0 else 1.1
    W=int(1080*z)//2*2;H=int(1080*z*832/464)//2*2
    y=int((H-1920)*(0.2 if z==1.0 else 0.3));d=e-s;fd=min(0.006,d/4)
    f.append(f"[{c-1}:v]trim={s}:{e},setpts=PTS-STARTPTS,fps=30,trim=end_frame={round(d*30)},scale={W}:{H}:flags=lanczos,crop=1080:1920:{(W-1080)//2}:{y},setsar=1[v{i}]")
    f.append(f"[{c-1}:a]aresample=48000,atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d={fd:.3f},afade=t=out:st={d-fd:.4f}:d={fd:.3f}[a{i}]")
    v.append(f"[v{i}][a{i}]")
f.append(''.join(v)+f"concat=n={len(q)}:v=1:a=1[vo][ao]")
open('corte.txt','w').write(';\n'.join(f))
fix={1:{'Arca':'ARCA','embargo,':'embargos','si':'y','2017,':'2027.','suena':'Suena'},2:{'han':'ampliaron','pierdo':None,'Puedes':'Podés','Uavencia':'vencida','31':'31 de'},3:{'Escribíme':'Escribime'}}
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
for c in (1,2,3):
    s=[x for x in json.load(open(f'p{c}.json'))['transcription'] if x['text'].strip()]
    for k,x in enumerate(s):
        tx=x['text'].strip(); new=fix[c].get(tx,tx)
        if c==1 and k==13: new='de'
        if c==1 and k==14: new=None
        if c==2 and k==7: new=None   # "en" de "han pierdo en el"
        if c==2 and tx=='de' and k==14: new='deuda'
        if new is None: continue
        words.append({'w':new,'t0':round(rm(c,x['offsets']['from']/1000),3),'t1':round(rm(c,x['offsets']['to']/1000),3)})
json.dump(words,open('palabras_editadas.json','w'),ensure_ascii=False)
print(round(acc,2),' '.join(x['w'] for x in words))
