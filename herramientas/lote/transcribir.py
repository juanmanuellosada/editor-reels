# Uso: python3 transcribir.py ID  -> wID.json con marcas por palabra precisas (transcribe en tramos cortos cortados en silencios)
import wave,numpy as np,json,subprocess,sys,os
ID=sys.argv[1]; M=os.environ['WHISPER_MODEL']
w=wave.open(f'r{ID}.wav');sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
hop=sr//100;n=len(x)//hop;db=20*np.log10(np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2))+1e-9 for i in range(n)]))
thr=max(-42,np.percentile(db,50)-10); quiet=db<thr
# puntos de corte: centro de silencios >=0.25 s; tramos de 3 a 9 s
cuts=[0];i=0
while i<n:
    if quiet[i]:
        j=i
        while j<n and quiet[j]: j+=1
        if j-i>=25: cuts.append((i+j)//2)
        i=j
    else: i+=1
cuts.append(n)
ch=[];s=0
for c in cuts[1:]:
    if c-s>=300 or c==n:
        while c-s>900: ch.append((s,s+900)); s+=900
        ch.append((s,c)); s=c
out=[]
for a,b in ch:
    if b-a<20: continue
    subprocess.run(f'ffmpeg -y -loglevel error -i r{ID}.wav -ss {a/100} -to {b/100} /tmp/tr_{ID}.wav',shell=True,check=True)
    subprocess.run(f'whisper-cli -m "{M}" -f /tmp/tr_{ID}.wav -l es -t 2 -ml 1 -sow -oj -of /tmp/tr_{ID} >/dev/null 2>&1',shell=True)
    for y in json.load(open(f'/tmp/tr_{ID}.json'))['transcription']:
        if y['text'].strip() and not y['text'].strip().startswith('['):
            out.append({'text':y['text'],'offsets':{'from':y['offsets']['from']+a*10,'to':y['offsets']['to']+a*10}})
json.dump({'transcription':out},open(f'w{ID}.json','w'),ensure_ascii=False)
print(len(ch),'tramos',len(out),'palabras')
