# Uso: python3 hacer.py ID  -> lee spec_ID.json, arma base, subtítulos y props para Remotion
import json,sys,wave,subprocess,os
import numpy as np
ID=sys.argv[1]; S=json.load(open(f'spec_{ID}.json'))
W=[x for x in json.load(open(f'w{ID}.json'))['transcription'] if x['text'].strip()]
W=[{'i':k,'w':x['text'].strip(),'a':x['offsets']['from']/1000,'b':x['offsets']['to']/1000} for k,x in enumerate(W)]
w=wave.open(f'r{ID}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
hop=sr//100;n=len(x)//hop;db=20*np.log10(np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))+1e-9 for i in range(n)]))
thr=max(-42,np.percentile(db,50)-10)
segs=[]
S['keep']=[[A,min(B,n/100)] for A,B in S['keep']]
for A,B in S['keep']:
    i0,i1=int(A*100),min(int(B*100),n); s=db[i0:i1]<thr; sil=[];i=0;L=i1-i0
    while i<L:
        if s[i]:
            j=i
            while j<L and s[j]: j+=1
            if (j-i)>=10 or i==0 or j==L: sil.append((A+i/100,A+j/100))
            i=j
        else: i+=1
    keep=[];t=A
    for a,b in sil:
        a2=a+0.04 if a>A else A; b2=b-0.04 if b<B else B
        if b2-a2>0.02:
            if a2>t+0.05: keep.append([t,a2])
            t=b2
    if B>t+0.05: keep.append([t,B])
    for k,(a,b) in enumerate(keep):
        nxt=keep[k+1][0] if k+1<len(keep) else B
        for y in W:
            if y['a']<b-0.05 and y['b']>b+0.02: keep[k][1]=max(keep[k][1],min(y['b'],b+0.15,nxt-0.02))
    segs+=[(round(a,4),round(a+max(3,round((b-a)*30))/30,4)) for a,b in keep]
# base de video
f=[];v=[]
for i,(s,e) in enumerate(segs):
    z=1.0 if i%2==0 else 1.1; Wd=int(1080*z)//2*2; H=int(1920*z)//2*2; y=int((H-1920)*0.3)
    d=e-s; fd=min(0.006,d/4)
    f.append(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS,fps=30,trim=end_frame={round(d*30)},scale={Wd}:{H}:flags=lanczos,crop=1080:1920:{(Wd-1080)//2}:{y},setsar=1[v{i}]")
    f.append(f"[0:a]aresample=48000,atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d={fd:.3f},afade=t=out:st={d-fd:.4f}:d={fd:.3f}[a{i}]")
    v.append(f"[v{i}][a{i}]")
f.append(''.join(v)+f"concat=n={len(segs)}:v=1:a=1[vo][ao]")
open(f'corte_{ID}.txt','w').write(';\n'.join(f))
run=lambda c: subprocess.run(c,shell=True,check=True)
run(f'ffmpeg -y -loglevel error -i r{ID}.mp4 -/filter_complex corte_{ID}.txt -map "[vo]" -map "[ao]" -c:v libx264 -preset veryfast -crf 17 -pix_fmt yuv420p -c:a pcm_s16le base_{ID}.mov')
run(f'ffmpeg -y -loglevel error -i base_{ID}.mov -an -vf "tpad=stop_mode=clone:stop_duration=1.5" -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -r 30 ../remotion/public/lote_{ID}.mp4')
N=int(subprocess.run(f'ffprobe -v error -count_frames -show_entries stream=nb_read_frames -of csv=p=0 ../remotion/public/lote_{ID}.mp4',shell=True,capture_output=True,text=True).stdout.strip())
# mapa de tiempos
acc=0;mp=[]
for a,b in segs: mp.append((a,b,acc)); acc+=b-a
def rm(t):
    last=0
    for a,b,o in mp:
        if t<a: return last
        if t<=b: return o+t-a
        last=o+b-a
    return last
inkeep=lambda t: any(A<=t<B for A,B in S['keep'])
fix={int(k):v for k,v in S.get('fix',{}).items()}
words=[];ix={}
for y in W:
    if not inkeep(y['a']): continue
    nw=fix.get(y['i'],y['w'])
    ix[y['i']]=(round(rm(y['a']),3),round(rm(y['b']),3))
    if nw is None: continue
    words.append({'w':nw,'t0':ix[y['i']][0],'t1':ix[y['i']][1]})
ph=[];cur=[]
for i,y in enumerate(words):
    cur.append(y); nx=words[i+1] if i+1<len(words) else None; txt=' '.join(z['w'] for z in cur)
    if y['w'][-1] in '.,?!:' or nx is None or nx['t0']-y['t1']>0.25 or len(cur)>=4 or len(txt)>=20:
        ph.append({'text':txt,'t0':cur[0]['t0'],'t1':(nx['t0'] if nx and nx['t0']-y['t1']<0.6 else y['t1']+0.3)}); cur=[]
T0=lambda i: ix[i][0]; T1=lambda i: ix[i][1]
titles=[{'text':t,'t0':T0(a),'t1':T1(b)+0.12} for a,b,t in S['titles']]
cards=[]
for c in S.get('cards',[]):
    d={k:v for k,v in c.items() if k not in ('from','to','checks')}; d['t0']=T0(c['from']); d['t1']=T1(c['to'])+0.3
    if 'checks' in c: d['checks']=[T0(i) for i in c['checks']]
    cards.append(d)
props={'video':f'lote_{ID}.mp4','frames':N,'linea':S.get('linea',1110),'tarjeta':S.get('tarjeta',1300),'phrases':ph,'titles':titles,'cards':cards,
       'cta':{'t0':T0(S['cta']['from']),'pill':S['cta']['pill'],'big':S['cta']['big']}}
json.dump(props,open(f'props_{ID}.json','w'),ensure_ascii=False)
print('segmentos',len(segs),'duracion %.2f'%acc,'frames',N)
print(' | '.join(p['text'] for p in ph))
