import wave,numpy as np,json
LIM={3:7.0}   # p3: se descarta desde "pero era algo más" (se repite en p4)
W={c:[(x['text'].strip(),x['offsets']['from']/1000,x['offsets']['to']/1000) for x in json.load(open(f'p{c}.json'))['transcription'] if x['text'].strip()] for c in (1,2,3,4,5)}
allq=[]
for c in (1,2,3,4,5):
    w=wave.open(f'v{c}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
    hop=sr//100;n=len(x)//hop;db=20*np.log10(np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))+1e-9 for i in range(n)]))
    T=min(n/100,LIM.get(c,99)); n2=int(T*100)
    thr=max(-42,np.percentile(db[:n2],50)-10); s=db[:n2]<thr; sil=[];i=0
    while i<n2:
        if s[i]:
            j=i
            while j<n2 and s[j]: j+=1
            if (j-i)>=10 or i==0 or j==n2: sil.append((i/100,j/100))
            i=j
        else: i+=1
    cuts=[(a+0.04 if a>0 else 0, b-0.04 if b<T else T) for a,b in sil]
    keep=[];t=0
    for a,b in cuts:
        if b-a>0.02:
            if a>t+0.05: keep.append([t,a])
            t=b
    if T>t+0.05: keep.append([t,T])
    for k,(a,b) in enumerate(keep):   # no comerse finales de palabra
        nxt=keep[k+1][0] if k+1<len(keep) else T
        for tx,wa,wb in W[c]:
            if wa<b-0.05 and wb>b+0.02: keep[k][1]=max(keep[k][1],min(wb,b+0.15,nxt-0.02))
    q=[(c,round(a,4),round(a+max(3,round((b-a)*30))/30,4)) for a,b in keep]
    print(c,'thr %.0f'%thr,round(T,2),'->',round(sum(e-s for _,s,e in q),2),len(q))
    allq+=q
json.dump(allq,open('segmentos.json','w'))
