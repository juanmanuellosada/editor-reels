# Pista original estilo phonk/trap, 128 BPM, 14 compases. Drop en el compás 10 (2x1).
import numpy as np, wave
from scipy.signal import lfilter, butter
sr=44100; B=60/128; BARS=14; L=BARS*4*B+1.5; N=int(sr*L); out=np.zeros((N,2)); rng=np.random.default_rng(128)
def add(sig,t0,pan=0.0,g=1.0):
    i=int(t0*sr); j=min(N,i+len(sig))
    if i<N: out[i:j,0]+=sig[:j-i]*g*(1-pan); out[i:j,1]+=sig[:j-i]*g*(1+pan)
T=lambda d: np.arange(int(sr*d))/sr
def kick():
    t=T(0.5); f=45+140*np.exp(-t*28); s=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*5); return np.tanh(s*2.2)*0.8
def b808(freq,d):
    t=T(d); s=np.sin(2*np.pi*freq*t)*np.exp(-t*1.2)*(1-np.exp(-t*200)); return np.tanh(s*3)*0.5
def clap():
    t=T(0.25); n=rng.standard_normal(len(t)); b,a=butter(2,[900/(sr/2),5000/(sr/2)],'band'); n=lfilter(b,a,n)
    env=np.exp(-t*22)+0.6*np.exp(-((t-0.012)*300)**2)+0.5*np.exp(-((t-0.024)*300)**2); return n*env*0.5
def hat(d=0.05,g=0.12):
    t=T(d); n=rng.standard_normal(len(t)); b,a=butter(2,7000/(sr/2),'high'); return lfilter(b,a,n)*np.exp(-t*70)*g
def cowbell(freq,d=0.22):
    t=T(d); s=np.sign(np.sin(2*np.pi*freq*t))+np.sign(np.sin(2*np.pi*freq*1.48*t)); b,a=butter(2,[500/(sr/2),3500/(sr/2)],'band')
    return lfilter(b,a,s)*np.exp(-t*12)*0.16
def riser(d):
    t=T(d); n=rng.standard_normal(len(t)); out=np.zeros_like(n)
    for k in range(0,len(n),2048):
        fc=min(18000,300+ (k/len(n))**2*12000); b,a=butter(2,fc/(sr/2),'low'); out[k:k+2048]=lfilter(b,a,n[k:k+2048])
    return out*(t/d)**2*0.35
def impacto():
    t=T(1.6); s=np.sin(2*np.pi*(30+60*np.exp(-t*6))*t)*np.exp(-t*2.2); n=rng.standard_normal(len(t))*np.exp(-t*9)*0.4
    return np.tanh((s+n)*2)*0.8
mel=[(0,69),(0.75,72),(1.5,69),(2,67),(2.5,72),(3,74),(3.5,72)]   # patrón de cencerro (1 compás)
bajo=[45,45,41,43]
for bar in range(BARS):
    t0=bar*4*B; seccion='fin' if bar>=12 else ('pre' if bar==9 else 'full')
    for beat in range(4):
        tb=t0+beat*B
        if seccion!='pre':
            if beat in (0,2) or (beat==3 and bar%2): add(kick(),tb,g=1.0)
            if beat in (1,3): add(clap(),tb,g=0.9)
        if seccion=='full' or seccion=='fin':
            for s16 in range(4):
                add(hat(0.04 if s16%2 else 0.06, 0.09 if s16%2 else 0.13),tb+s16*B/4,pan=0.25)
    if seccion!='pre':
        add(b808(440*2**((bajo[bar%4]-69)/12),4*B*0.95),t0,g=0.9)
    for (bb,n) in mel:
        add(cowbell(440*2**((n-69)/12)),t0+bb*B,pan=-0.2,g=1.0 if seccion!='fin' else 0.6)
add(riser(4*B),9*4*B,g=1.0)
add(impacto(),10*4*B,g=1.0); add(impacto(),12*4*B,g=0.8); add(impacto(),0,g=0.7)
fo=int(sr*1.5); out[-fo:]*=np.linspace(1,0,fo)[:,None]
out=np.tanh(out*1.3); out/=np.max(np.abs(out))*1.05
w=wave.open('musica_garage.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
print('ok',L)
