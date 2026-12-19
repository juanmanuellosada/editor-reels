import numpy as np, wave, sys
L=float(sys.argv[1]); seed=int(sys.argv[2]); out_f=sys.argv[3]
sr=44100; rng=np.random.default_rng(seed); bpm=[84,88,92,96][seed%4]; beat=60/bpm; N=int(sr*L); out=np.zeros((N,2))
progs=[([[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]],[41,40,38,36]),([[60,64,67,71],[55,59,62,66],[57,60,64,67],[53,57,60,64]],[36,43,45,41]),
       ([[57,60,64,67],[53,57,60,64],[60,64,67,71],[55,59,62,67]],[45,41,36,43]),([[62,65,69,72],[57,60,64,67],[58,62,65,69],[60,64,67,70]],[38,45,46,48])]
prog,bass=progs[seed%4]
def note(f,dur,amp):
    t=np.arange(int(sr*dur))/sr
    return (np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t)*np.exp(-t*3)+0.1*np.sin(2*np.pi*3*f*t)*np.exp(-t*6))*(1-np.exp(-t*80))*np.exp(-t*1.3)*amp
def add(sig,t0,pan=0.0):
    i=int(t0*sr); j=min(N,i+len(sig))
    if i<N: out[i:j,0]+=sig[:j-i]*(1-pan); out[i:j,1]+=sig[:j-i]*(1+pan)
m=lambda n:440*2**((n-69)/12); t=0;k=0
while t<L:
    for b in range(4):
        tb=t+b*beat
        if b in (0,2):
            for i,nn in enumerate(prog[k%4]): add(note(m(nn+12),beat*2,0.08),tb+i*0.01,(i-1.5)*0.2)
        add(note(m(bass[k%4]),beat*1.4,0.2 if b==0 else 0.11),tb)
        if b in (0,2):
            tt=np.arange(int(sr*0.3))/sr; add(np.sin(2*np.pi*(50+80*np.exp(-tt*30))*tt)*np.exp(-tt*10)*0.45,tb)
        if b in (1,3):
            tt=np.arange(int(sr*0.15))/sr; add((rng.standard_normal(len(tt))*0.25+np.sin(2*np.pi*200*tt)*0.35)*np.exp(-tt*30)*0.2,tb)
        for h in (0,1):
            tt=np.arange(int(sr*0.04))/sr; add(np.diff(np.concatenate([[0],rng.standard_normal(len(tt))*np.exp(-tt*100)*0.05]))*2,tb+h*beat*0.56,0.3)
    t+=4*beat;k+=1
from scipy.signal import lfilter
y=lfilter([0.3],[1,-0.7],out,axis=0)+rng.standard_normal((N,2))*0.0012
fi=int(sr*0.6); y[:fi]*=np.linspace(0,1,fi)[:,None]; y/=np.max(np.abs(y))*1.12
w=wave.open(out_f,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((y*32767).astype(np.int16).tobytes());w.close()
