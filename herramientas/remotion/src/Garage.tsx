import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, interpolate, Easing, staticFile, useCurrentFrame, random} from 'remotion';
import segs from './garage_segs.json';

// Estética @unidos_garage: blanco/negro, rojo #e10600, condensada itálica, etiquetas rojas, pinceladas rojas
const ROJO = '#e10600';
const FPS = 30, B = 60 / 128;
const bt = (b: number) => Math.floor(b / 4) * 56 + (b % 4) * 14;   // beat -> frame (compás = 56 cuadros, igual que los cortes)
const fontCss = `
@font-face{font-family:Anton;src:url(${staticFile('Anton.woff2')}) format('woff2')}
@font-face{font-family:Bebas;src:url(${staticFile('BebasNeue.woff2')}) format('woff2')}`;

const Defs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id="grunge"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={3} seed={4} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.75" result="m" />
      <feComposite in="SourceGraphic" in2="m" operator="in" /></filter>
    <filter id="brush"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves={4} seed={9} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={60} result="d" />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} result="g" />
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.2" result="gm" />
      <feComposite in="d" in2="gm" operator="in" /></filter>
  </svg>
);

// Entrada simple (sin desenfoque) para la promo
const pop = (f: number, at: number) => {
  const p = interpolate(f - at, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return {opacity: f < at ? 0 : 1, transform: `scale(${1.12 - 0.12 * p}) skewX(-9deg)`, display: 'inline-block'} as React.CSSProperties;
};

// Golpe de entrada: escala + desenfoque, como los posts del feed
const slam = (f: number, at: number) => {
  const p = interpolate(f - at, [0, 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return {opacity: f < at ? 0 : 1, transform: `scale(${1.7 - 0.7 * p}) skewX(-9deg)`, filter: `blur(${(1 - p) * 10}px)`};
};

const Linea: React.FC<{f: number; at: number; size: number; rojo?: boolean; children: React.ReactNode; tag?: boolean; grunge?: boolean}> = ({f, at, size, rojo, children, tag, grunge}) => (
  <div style={{...slam(f, at), fontFamily: 'Anton', fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', color: tag ? '#fff' : rojo ? ROJO : '#fff',
    textShadow: tag ? 'none' : '0 6px 30px rgba(0,0,0,0.7)', letterSpacing: '0.01em', whiteSpace: 'nowrap', transformOrigin: 'center'}}>
    {tag ? <span style={{background: ROJO, padding: '0.04em 0.28em 0.06em', display: 'inline-block'}}>{children}</span>
      : <span style={{filter: grunge ? 'url(#grunge)' : undefined, display: 'inline-block'}}>{children}</span>}
  </div>
);

const Bloque: React.FC<{y?: number; children: React.ReactNode}> = ({y = 860, children}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>{children}</div>
);

const Pincel: React.FC<{lado: 'si' | 'id' | 'sd' | 'ii'; f: number; at: number}> = ({lado, f, at}) => {
  const p = interpolate(f - at, [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const pos: React.CSSProperties = {si: {left: -40, top: -30}, sd: {right: -40, top: -30}, ii: {left: -40, bottom: -30}, id: {right: -40, bottom: -30}}[lado];
  const rot = lado === 'si' || lado === 'id' ? -24 : 24;
  const trazos = [[0, 60, 330, 46], [30, 120, 280, 34], [-10, 170, 250, 52], [40, 235, 190, 26], [10, 280, 140, 18]];
  return <div style={{position: 'absolute', width: 420, height: 380, ...pos, opacity: p, filter: 'url(#brush)', transform: `rotate(${rot}deg)`}}>
    {trazos.map(([x, y, w, h], i) => <div key={i} style={{position: 'absolute', left: x + 20, top: y, width: w * p, height: h, background: ROJO, borderRadius: h / 2,
      transform: `skewX(-25deg)`}} />)}</div>;
};

const Tag: React.FC<{children: React.ReactNode; size?: number}> = ({children, size = 44}) => (
  <span style={{background: ROJO, color: '#fff', fontFamily: 'Bebas', fontSize: size, letterSpacing: '0.22em', padding: '6px 18px 2px 26px'}}>{children}</span>
);

export const Garage: React.FC = () => {
  const f = useCurrentFrame();
  const seg = segs.segs.find((s) => f >= s.t0 * FPS && f < s.t1 * FPS);
  const segStart = seg ? Math.round(seg.t0 * FPS) : 0;
  // punch-in en cada corte + sacudida en los golpes fuertes
  const punch = interpolate(f - segStart, [0, 9], [1.14, 1.0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)});
  const golpes = [bt(16), bt(18), bt(48)];
  const shakeAmt = Math.max(0, ...golpes.map((g) => (f >= g && f < g + 8 ? (8 - (f - g)) * 3 : 0)));
  const sx = (random(`x${f}`) - 0.5) * shakeAmt, sy = (random(`y${f}`) - 0.5) * shakeAmt;
  const cortes = segs.segs.map((s) => Math.round(s.t0 * FPS)).filter((c) => c > 0);
  const flash = Math.max(0, ...cortes.map((c) => (f >= c && f < c + 3 ? (3 - (f - c)) / 3 : 0)));
  const flashRojo = 0;
  const enFin = f >= bt(48);
  const enPromo = f >= bt(40) && !enFin;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <style>{fontCss}</style><Defs />
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px) scale(${punch})`}}>
        <OffthreadVideo src={staticFile('garage_base.mp4')} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{transform: `translate(${sx}px,${sy}px)`}}>
        {/* 1. Hook */}
        {f < bt(8) && <Bloque><Linea f={f} at={bt(0)} size={130}>¿Hace cuánto</Linea><Linea f={f} at={bt(2)} size={130}>venís diciendo</Linea>
          <Linea f={f} at={bt(4)} size={110}>que tenés que</Linea><Linea f={f} at={bt(5)} size={118} rojo>empezar a entrenar?</Linea></Bloque>}
        {f < bt(8) && <><Pincel lado="si" f={f} at={bt(5)} /><Pincel lado="id" f={f} at={bt(5)} /></>}
        {/* 2-3 */}
        {f >= bt(8) && f < bt(12) && <Bloque><Linea f={f} at={bt(8)} size={140}>Este es</Linea><Linea f={f} at={bt(9)} size={150}>el momento</Linea></Bloque>}
        {f >= bt(12) && f < bt(16) && <Bloque><Linea f={f} at={bt(12)} size={120}>de dejar</Linea><Linea f={f} at={bt(13)} size={150} rojo>las excusas</Linea>
          <Linea f={f} at={bt(14)} size={96}>y empezar a moverte</Linea></Bloque>}
        {/* 4 */}
        {f >= bt(16) && f < bt(18) && <Bloque><Linea f={f} at={bt(16)} size={210}>Entrená.</Linea></Bloque>}
        {f >= bt(18) && f < bt(20) && <Bloque><Linea f={f} at={bt(18)} size={210} rojo>Superate.</Linea></Bloque>}
        {/* 5 */}
        {f >= bt(20) && f < bt(28) && <Bloque><Linea f={f} at={bt(20)} size={112}>Encontrá un grupo</Linea><Linea f={f} at={bt(22)} size={112}>que te motive</Linea>
          <Linea f={f} at={bt(24)} size={100}>a dar siempre</Linea><Linea f={f} at={bt(25)} size={128} rojo>un poquito más</Linea></Bloque>}
        {/* 6-8 */}
        {f >= bt(28) && f < bt(32) && <Bloque><Linea f={f} at={bt(28)} size={120}>No importa si</Linea><Linea f={f} at={bt(29)} size={140}>recién empezás</Linea></Bloque>}
        {f >= bt(32) && f < bt(36) && <Bloque><Linea f={f} at={bt(32)} size={120}>o si ya tenés</Linea><Linea f={f} at={bt(33)} size={150} rojo>experiencia</Linea></Bloque>}
        {f >= bt(36) && f < bt(40) && <Bloque><Linea f={f} at={bt(36)} size={130}>Unidos es</Linea><Linea f={f} at={bt(37)} size={160}>para todos</Linea>
          <div style={{...slam(f, bt(38)), marginTop: 24}}><Tag size={56}>EN CUALQUIER NIVEL</Tag></div></Bloque>}
        {/* 9. Promo: fondo oscuro texturado como los posteos del feed, 2X1 limpio */}
        {enPromo && <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, #2a2a2a 0%, #0d0d0d 70%)'}}>
          <Img src={staticFile('concreto.png')} style={{position: 'absolute', inset: 0, width: 1080, height: 1920}} />
          <Pincel lado="sd" f={f} at={bt(40)} /><Pincel lado="ii" f={f} at={bt(40)} />
          <Bloque y={820}>
            <div style={{...pop(f, bt(41)), fontFamily: 'Anton', fontSize: 96, color: '#fff', textTransform: 'uppercase'}}>¡Tenemos promo</div>
            <div style={{...pop(f, bt(40)), fontFamily: 'Anton', fontSize: 440, lineHeight: 1, color: '#fff', textTransform: 'uppercase'}}>2x1</div>
            <div style={{...pop(f, bt(42)), marginTop: 0, fontFamily: 'Anton', fontSize: 92, color: '#fff', textTransform: 'uppercase'}}>
              <span style={{background: ROJO, padding: '0.04em 0.28em 0.06em', display: 'inline-block'}}>para socios nuevos!</span></div>
          </Bloque>
          <div style={{position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', opacity: f >= bt(44) ? 1 : 0}}>
            <span style={{fontFamily: 'Bebas', fontSize: 64, color: '#fff', letterSpacing: '0.08em'}}>
              <Img src={staticFile('emoji/1f4cd.svg')} style={{height: 54, verticalAlign: '-6px', marginRight: 12}} />LOS POLVORINES  |  UNIDOS GARAGE</span></div>
        </AbsoluteFill>}
        {/* 10. Cierre */}
        {enFin && <AbsoluteFill style={{background: '#000'}}>
          <Pincel lado="si" f={f} at={bt(48)} /><Pincel lado="id" f={f} at={bt(48)} />
          <div style={{position: 'absolute', left: 140, right: 140, top: 430, ...slam(f, bt(48)), transform: `scale(${interpolate(f - bt(48), [0, 8], [1.4, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})})`}}>
            <Img src={staticFile('garage_logo_negro.png')} style={{width: '100%'}} /></div>
          <Bloque y={1270}><Linea f={f} at={bt(50)} size={96}>Escribinos por Instagram</Linea><Linea f={f} at={bt(51)} size={96} rojo>y vení a probar una clase</Linea>
            <div style={{...slam(f, bt(53)), marginTop: 40}}><Tag size={60}>@UNIDOS_GARAGE</Tag></div></Bloque>
        </AbsoluteFill>}
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: flash * 0.35, pointerEvents: 'none'}} />
      <AbsoluteFill style={{background: ROJO, opacity: flashRojo * 0.7, mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
