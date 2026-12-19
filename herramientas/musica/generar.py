#!/usr/bin/env python3
"""Música original generada por código (sin derechos de terceros) + efectos sincronizados.

Uso:
  python3 herramientas/musica/generar.py --estilo ESTILO --dur SEGUNDOS --salida audio.wav
        [--seed N] [--marcas 4.3,11.6,...] [--pops 0.6,2.2,...] [--si 5.0,13.4] [--no 9.2,17.6]
        [--alerta 16.1] [--golpe 27.6] [--apagado-hasta 4.0] [--sin-efectos]

Estilos (los usados en los reels hechos):
  ambiente       pad cálido en Re + campanitas + reverb larga (Serendipia, holístico, calmo)
  piano-cuencos  piano suave en Fa + colchón + cuencos tibetanos en cada --marca (Soul Reset, sanación)
  pop            pop alegre 112 BPM: bombo, palmas, bajo, marimba (Belén Roo, tips, educativo)
  ukulele        ukelele + shaker 100 BPM, simpático (RF consejos con personaje)
  piano-suave    piano + pad 92 BPM, empático; con --apagado-hasta suena "tapado" al inicio (RF audición)
Efectos:
  --marcas  cambios de escena: whoosh (o cuenco en piano-cuencos/ambiente)
  --pops    aparición de elementos: "pop" corto
  --si / --no  "ding" positivo / "bonk" negativo (listas de SÍ y NO)
  --alerta  4 beeps de alarma        --golpe  golpe de sello
"""
import argparse, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve, sosfilt, sosfilt_zi

ap = argparse.ArgumentParser()
ap.add_argument("--estilo", required=True, choices=["ambiente", "piano-cuencos", "pop", "ukulele", "piano-suave"])
ap.add_argument("--dur", type=float, required=True)
ap.add_argument("--salida", required=True)
ap.add_argument("--seed", type=int, default=7)
for k in ["marcas", "pops", "si", "no", "alerta", "golpe"]: ap.add_argument("--" + k, default="")
ap.add_argument("--apagado-hasta", type=float, default=0)
ap.add_argument("--sin-efectos", action="store_true")
A = ap.parse_args()
lst = lambda s: [float(x) for x in s.split(",") if x.strip()]

SR = 44100; DUR = A.dur; N = int(SR * DUR); t = np.arange(N) / SR
mus = np.zeros(N); sfx = np.zeros(N); rng = np.random.default_rng(A.seed)
note = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(buf, s, t0, v=1.0):
    i = int(t0 * SR); j = min(N, i + len(s))
    if 0 <= i < N: buf[i:j] += v * s[: j - i]
def tt(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi): b, a = butter(2, [lo / (SR / 2), hi / (SR / 2)], "band"); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), "high"); return lfilter(b, a, x)

# ---------- instrumentos ----------
def kick(v=0.6):
    u = tt(0.32); f = 48 + 85 * np.exp(-u * 28); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-u * 10) * v
def hat(v=0.15): u = tt(0.06); return hp(rng.standard_normal(len(u)), 7000) * np.exp(-u * 60) * v
def clap(v=0.35): u = tt(0.16); return bp(rng.standard_normal(len(u)), 1300, 5500) * np.exp(-u * 28) * v
def shaker(v=0.08): u = tt(0.08); return hp(rng.standard_normal(len(u)), 6000) * np.sin(np.pi * u / 0.08) * v
def pluck(m, d=0.4, v=0.15, dec=9):
    u = tt(d); f = note(m)
    return (np.sin(2*np.pi*f*u) + .45*np.sin(4*np.pi*f*u) + .2*np.sin(6*np.pi*f*u)) * np.exp(-u*dec) * np.minimum(1, u/.004) * v
def uke(m, v=0.12):
    u = tt(0.6); f = note(m); y = sum(a * np.sin(2*np.pi*f*h*u) * np.exp(-u*(5+h*2)) for h, a in [(1,1),(2,.5),(3,.3),(4,.15)])
    return y * np.minimum(1, u/.003) * v
def piano(m, d=2.0, v=0.1, soft=False):
    u = tt(d); f = note(m); y = sum(a * np.sin(2*np.pi*f*h*u + .2*h) * np.exp(-u*((1.4 if soft else 2.2)+h*(0.9 if soft else 1.2))) for h, a in [(1,1),(2,.38),(3,.13),(4,.06)])
    y = y * np.minimum(1, u/(.012 if soft else .004))
    if soft: b, a = butter(1, 2500/(SR/2)); y = lfilter(b, a, y)
    return y * v
def bass(m, d, v=0.22): u = tt(d); return np.tanh(1.5*np.sin(2*np.pi*note(m)*u)) * np.exp(-u*3) * np.minimum(1, u/.01) * v
def pad(ms, d, v=0.025):
    u = tt(d); y = sum(np.sin(2*np.pi*note(m)*(1+det/100)*u) + .3*np.sin(4*np.pi*note(m)*u) for m in ms for det in (-.12, .12))
    return y * np.minimum(1, u/1.2) * np.minimum(1, (d-u)/1.2) * v
def bowl(m, d=6.0, v=0.07):
    u = tt(d); f = note(m); y = sum(a * np.sin(2*np.pi*f*r*u) * np.exp(-u*(.5+r*.25)) for r, a in [(1,1),(2.76,.45),(5.4,.2),(8.9,.08)])
    return y * (1 + .25*np.sin(2*np.pi*4.2*u)) * np.minimum(1, u/.01) * v
def reverb(x, secs=3.0, dec=2.0, wet=0.4):
    u = tt(secs); ir = rng.standard_normal(len(u)) * np.exp(-u*dec); ir[0] = 0
    w = fftconvolve(x, ir)[:len(x)]; w /= np.max(np.abs(w)) + 1e-9; d = x / (np.max(np.abs(x)) + 1e-9)
    return (1-wet)*d + wet*w

# ---------- estilos ----------
E = A.estilo
if E == "pop":
    beat = 60/112; prog = [(62,[74,78,81]),(59,[71,74,78]),(55,[71,74,79]),(57,[73,76,81])]
    for b in range(int(DUR/beat)+1):
        t0 = b*beat; root, ch = prog[(b//4) % 4]
        if b % 4 in (0, 2) or b % 8 == 7: put(mus, kick(.9), t0)
        if b % 4 in (1, 3): put(mus, clap(.45), t0)
        put(mus, hat(.18), t0+beat/2); put(mus, hat(.1), t0)
        if b % 2 == 0: put(mus, bass(root-24, beat*1.8), t0)
        for k in range(2):
            if rng.random() < .8: put(mus, pluck(ch[(b*2+k) % 3], .35, .16), t0+k*beat/2)
elif E == "ukulele":
    beat = 60/100; prog = [(60,[64,67,72]),(57,[64,69,72]),(65,[65,69,72]),(67,[62,67,71])]
    for b in range(int(DUR/beat)+1):
        t0 = b*beat; root, ch = prog[(b//4) % 4]
        if b % 2 == 0: put(mus, kick(), t0)
        if b % 4 == 2: put(mus, clap(.3), t0)
        for k in range(4): put(mus, shaker(), t0+k*beat/4)
        if b % 4 in (0, 2): put(mus, bass(root-24, beat*1.9, .25), t0)
        pat = [ch[0], ch[1], ch[2], ch[1]]; put(mus, uke(pat[b % 4]), t0)
        if rng.random() < .5: put(mus, uke(pat[(b+1) % 4], .07), t0+beat/2)
elif E == "piano-suave":
    beat = 60/92; prog = [(57,[60,64,69,72]),(53,[60,65,69,72]),(48,[60,64,67,72]),(55,[59,62,67,71])]
    for b in range(int(DUR/beat)+1):
        t0 = b*beat; root, ch = prog[(b//4) % 4]
        if b % 4 == 0: put(mus, pad([root, root+7, ch[1]], beat*4+.5, .03), t0); put(mus, piano(root-12, 2.5, .12), t0)
        if t0 > max(A.apagado_hasta, 4.0):
            if b % 2 == 0: put(mus, kick(.45), t0)
            put(mus, hat(.06), t0+beat/2)
        for k in range(2):
            if rng.random() < .75: put(mus, piano(ch[(b*2+k) % 4]+12, 1.2, .07), t0+k*beat/2)
elif E == "piano-cuencos":
    beat = 60/68; L = beat*4; prog = [(53,[65,69,72,76]),(50,[62,65,69,72]),(46,[58,62,65,69]),(48,[60,64,67,72])]
    for k in range(int(DUR/L)+1):
        root, ch = prog[k % 4]; t0 = k*L
        put(mus, pad([root, root+7, ch[1]], L+1.6, .022), t0); put(mus, piano(root-12, 4.0, .11, True), t0)
        seq = [ch[0], ch[2], ch[1], ch[3], ch[2], ch[1]]
        for i in range(6):
            if rng.random() < .85: put(mus, piano(seq[i]+(12 if i == 3 else 0), 2.6, .07, True), t0+i*beat*.66)
    mus = reverb(mus, 3.2, 1.8, .4)
elif E == "ambiente":
    L = 3.69; chords = [[50,57,61,64,66],[47,54,57,61,62],[43,50,54,57,62],[45,52,57,59,64]]
    for k in range(int(DUR/L)+1):
        c = chords[k % 4]; s0 = k*L; d = L+1.2; u = tt(d); env = np.minimum(1, u/1.2)*np.exp(-np.maximum(0, u-L)/.6)
        for m in c: put(mus, (np.sin(2*np.pi*note(m)*u)+.3*np.sin(4*np.pi*note(m)*u+.3))*.05*env*(1+.15*np.sin(2*np.pi*.3*u+m)), s0)
    step = L/8
    for i in range(int(DUR/step)):
        if rng.random() < .35: continue
        c = chords[int(i*step/L) % 4]; m = c[rng.integers(1, len(c))]+12+(12 if rng.random() < .3 else 0)
        put(mus, pluck(m, 2.5, .06, 2.2), i*step)
    mus += .035*np.sin(2*np.pi*note(38)*t)*(.6+.4*np.sin(2*np.pi*t/8))
    mus = reverb(mus, 2.8, 2.2, .45)

mus *= np.minimum(1, t/0.6) * np.minimum(1, (DUR-t)/2.0)
if A.apagado_hasta > 0:   # suena "tapado" (como escuchar menos) y se abre al final del gancho
    out = np.zeros(N); blk = 1024; zi = None
    for i in range(0, N, blk):
        p = min(1, max(0, (i/SR-(A.apagado_hasta-1.6))/1.6)); fc = 350*(1-p)+16000*p
        sos = butter(2, min(fc, 20000)/(SR/2), "low", output="sos")
        if zi is None: zi = sosfilt_zi(sos)*0
        seg, zi = sosfilt(sos, mus[i:i+blk], zi=zi); out[i:i+blk] = seg
    mus = out

# ---------- efectos ----------
def whoosh(d=.45, v=.15): u = tt(d); return bp(rng.standard_normal(len(u)), 500, 3500)*np.sin(np.pi*u/d)**2*v
def pop(v=.2): u = tt(.12); f = 800*np.exp(-u*18)+300; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*28)*v
def ding(v=.2): u = tt(.9); return (np.sin(2*np.pi*1318*u)+.6*np.sin(2*np.pi*1760*u)*np.exp(-u*3))*np.exp(-u*5)*v
def bonk(v=.26): u = tt(.35); f = 260*np.exp(-u*4)+90; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*9)*v
def beep(v=.12): u = tt(.12); return np.sign(np.sin(2*np.pi*1100*u))*np.exp(-u*8)*v
def thud(v=.5): u = tt(.4); f = 70+60*np.exp(-u*25); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*10)+.3*rng.standard_normal(len(u))*np.exp(-u*40))*v
if not A.sin_efectos:
    for i, m in enumerate(lst(A.marcas)):
        if E in ("piano-cuencos", "ambiente"): put(sfx, bowl([65, 60, 62, 58][i % 4]), m)
        else: put(sfx, whoosh(), m-0.25)
    for m in lst(A.pops): put(sfx, pop(), m)
    for m in lst(A.si): put(sfx, ding(), m)
    for m in lst(A.no): put(sfx, bonk(), m)
    for m in lst(A.alerta):
        for k in range(4): put(sfx, beep(), m+k*.22)
    for m in lst(A.golpe): put(sfx, thud(), m)

mix = mus/(np.max(np.abs(mus))+1e-9)*.8 + sfx
mix = mix/np.max(np.abs(mix))*.89
st = np.stack([mix, np.roll(mix, int(.012*SR))], 1)
with wave.open(A.salida, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
print("ok", A.salida, f"{DUR:.1f}s", E)
