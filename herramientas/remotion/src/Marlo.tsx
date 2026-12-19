import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './marlo.json';

// Paleta del feed de @marlocomunica
const NARANJA = '#fc5c04', CREMA = '#f5ece3', MARRON = '#4c341c';
const SOMBRA = '0 3px 14px rgba(0,0,0,0.55)';
const LINEA = 960, TOPE_TARJETA = 1170;

const fontCss = `
@font-face{font-family:Inter;src:url(${staticFile('Inter-ExtraBold.woff2')}) format('woff2');font-weight:800}
@font-face{font-family:Inter;src:url(${staticFile('Inter-SemiBold.woff2')}) format('woff2');font-weight:600}`;

const conEmoji = (text: string) => text.replace(/️/g, '').split(/(\p{Extended_Pictographic})/u).map((part, i) =>
  /\p{Extended_Pictographic}/u.test(part)
    ? <Img key={i} src={staticFile('emoji/' + part.codePointAt(0)!.toString(16) + '.svg')} style={{height: '0.95em', width: '0.95em', verticalAlign: '-0.12em', margin: '0 0.06em'}} />
    : <React.Fragment key={i}>{part}</React.Fragment>);

// Resaltado "texto seleccionado": caja naranja sólida con manijas en los extremos (motivo del feed)
const Seleccion: React.FC<{children: React.ReactNode; size: number}> = ({children, size}) => {
  const h = Math.round(size * 0.07);
  return (
    <span style={{position: 'relative', display: 'inline-block', background: NARANJA, color: '#fff', padding: `${size * 0.06}px ${size * 0.22}px ${size * 0.1}px`, borderRadius: 6}}>
      <span style={{position: 'absolute', left: -h / 2, top: -size * 0.28, width: h, bottom: 0, background: NARANJA}} />
      <span style={{position: 'absolute', left: -h * 1.6, top: -size * 0.28 - h * 2.2, width: h * 3.2, height: h * 3.2, borderRadius: '50%', background: NARANJA}} />
      <span style={{position: 'absolute', right: -h / 2, bottom: -size * 0.28, width: h, top: 0, background: NARANJA}} />
      <span style={{position: 'absolute', right: -h * 1.6, bottom: -size * 0.28 - h * 2.2, width: h * 3.2, height: h * 3.2, borderRadius: '50%', background: NARANJA}} />
      {children}
    </span>);
};

const fit = (text: string, k: number, base: number) => Math.min(base, Math.floor(940 / (Math.max(...text.split(/\s+/).map((w) => w.length)) * k)));

const Frase: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 70, right: 70, top: LINEA, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Inter',
    fontWeight: 800, fontSize: fit(text, 0.6, 84), lineHeight: 1.12, color: '#fff', textShadow: SOMBRA}}>{conEmoji(text)}</div>
);
const Titulo: React.FC<{text: string}> = ({text}) => {
  const size = Math.round(fit(text, 0.74, 104) * 0.9);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: LINEA, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Inter',
      fontWeight: 800, fontSize: size, lineHeight: 1.05, textTransform: 'uppercase'}}><Seleccion size={size}>{conEmoji(text)}</Seleccion></div>);
};

const Tarjeta: React.FC<{width?: number; children: React.ReactNode}> = ({width = 800, children}) => (
  <div style={{position: 'absolute', left: (1080 - width) / 2, top: TOPE_TARJETA, width, background: CREMA, borderRadius: 28, boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
    padding: '44px 48px', boxSizing: 'border-box', color: MARRON, fontFamily: 'Inter'}}>{children}</div>
);
const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: NARANJA}}>{children}</div>
);
const Fila: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{display: 'flex', gap: 22, alignItems: 'center', fontSize: 40, fontWeight: 600, marginTop: 20}}>{children}</div>
);
const Num: React.FC<{on?: boolean; children: React.ReactNode}> = ({on = true, children}) => (
  <span style={{width: 58, height: 58, borderRadius: 14, background: on ? NARANJA : 'transparent', border: on ? 'none' : `3px solid ${MARRON}55`, boxSizing: 'border-box',
    color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, flex: 'none'}}>{children}</span>
);

const Card: React.FC<{c: any; t: number}> = ({c, t}) => {
  if (c.kind === 'competencia') return (
    <Tarjeta><Kicker>Lo que tenía su competencia</Kicker>
      <div style={{fontSize: 60, fontWeight: 800, margin: '10px 0 8px'}}>Más canales</div>
      <Fila><Num>1</Num><span>Tienda online</span></Fila>
      <Fila><Num>2</Num><span>Muchos canales de venta</span></Fila></Tarjeta>);
  if (c.kind === 'comparacion') return (
    <Tarjeta width={920}><Kicker>Mismo producto, otro público</Kicker>
      <div style={{display: 'flex', gap: 24, marginTop: 24}}>
        {[['Panadería', '+70 años'], ['Emprendedor', 'Tortas']].map(([a, b], i) => (
          <div key={i} style={{flex: 1, background: i ? NARANJA : '#fff', color: i ? '#fff' : MARRON, borderRadius: 20, padding: 30}}>
            <div style={{fontSize: 30, fontWeight: 600, opacity: 0.85}}>{a}</div>
            <div style={{fontSize: 62, fontWeight: 800, marginTop: 6}}>{b}</div></div>))}
      </div></Tarjeta>);
  const items = ['Análisis de competencia', 'Público ideal', 'Contenido que vende'];
  return (
    <Tarjeta><Kicker>El método</Kicker>
      <div style={{fontSize: 56, fontWeight: 800, margin: '10px 0 8px'}}>Antes de crear contenido</div>
      {items.map((x, i) => <Fila key={i}><Num on={t >= c.checks[i]}>{t >= c.checks[i] ? '✓' : i + 1}</Num><span style={{opacity: t >= c.checks[i] ? 1 : 0.5}}>{x}</span></Fila>)}
    </Tarjeta>);
};

export const Marlo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enCTA = t >= data.cta.t0;
  const titulo = data.titles.find((x) => t >= x.t0 && t < x.t1);
  const emoji = data.emojis.find((x) => t >= x.t0 && t < x.t1);
  const frase = data.phrases.find((x) => t >= x.t0 && t < x.t1);
  const card = data.cards.find((x) => t >= x.t0 && t < x.t1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile('base_v.mp4')} muted />
      {card && !enCTA ? <Card c={card} t={t} /> : null}
      {!enCTA && (titulo ? <Titulo text={titulo.text} /> : emoji ? <Frase text={emoji.text} /> : frase ? <Frase text={frase.text} /> : null)}
      {enCTA ? (<>
        <div style={{position: 'absolute', left: 70, right: 70, top: 1250, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 96, lineHeight: 1.05}}>
          <Seleccion size={96}>COMENTÁ<br />ESTE VIDEO</Seleccion></div>
        <div style={{position: 'absolute', left: '50%', top: 320, transform: 'translateX(-50%)', background: CREMA, color: MARRON, borderRadius: 26,
          padding: '24px 46px', fontFamily: 'Inter', fontSize: 58, lineHeight: 1.15, fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap'}}>
          Y hacemos una auditoría<br />de tu marca {conEmoji('🧡')}</div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1560, textAlign: 'center', fontFamily: 'Inter', fontSize: 40, fontWeight: 800, color: '#fff', textShadow: SOMBRA}}>
          @marlocomunica</div>
      </>) : null}
    </AbsoluteFill>
  );
};
