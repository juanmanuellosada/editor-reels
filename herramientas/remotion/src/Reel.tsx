import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './edicion.json';
import emoji from './emoji.json';

// Tokens de la hoja de marca "Luzzi Digital — Hoja de marca de edición"
const C = {crema: '#f6eaba', lila: '#f4dcf0', uiFondo: '#0f0f19', uiSup: '#12121e', violeta: '#7355cd', violetaP: '#2d0f73', turquesa: '#66aeba', pill: '#ffffff', pillTxt: '#111111'};
const SOMBRA = '0 4px 18px rgba(0,0,0,0.55)';
// Destacados: letras blancas sobre caja naranja (set-neon #e1875f) medio transparente
const NARANJA = 'rgba(225, 135, 95, 0.72)';
const caja: React.CSSProperties = {background: NARANJA, color: '#ffffff', padding: '0.06em 0.3em 0.1em', borderRadius: 18,
  boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', textShadow: '0 2px 6px rgba(0,0,0,0.25)'};
const SOMBRA_TARJETA = '0 24px 60px rgba(0,0,0,0.45)';
const LINEA_SUB = 960;     // ajuste para este video: a la altura del pecho
const TOPE_TARJETA = 1170;

const fontCss = `
@font-face{font-family:Inter;src:url(${staticFile('Inter-ExtraBold.woff2')}) format('woff2');font-weight:800}
@font-face{font-family:Inter;src:url(${staticFile('Inter-SemiBold.woff2')}) format('woff2');font-weight:600}
` + emoji.map((e) => `@font-face{font-family:'Noto Color Emoji';src:url(${staticFile('emoji/' + e.f)}) format('woff2');unicode-range:${e.r}}`).join('');


// Emojis como imágenes Twemoji (el Chromium del render no dibuja emojis a color)
const conEmoji = (text: string) => text.split(/(\p{Extended_Pictographic})/u).map((part, i) =>
  /\p{Extended_Pictographic}/u.test(part)
    ? <Img key={i} src={staticFile('emoji/' + part.codePointAt(0)!.toString(16) + '.svg')} style={{height: '0.95em', width: '0.95em', verticalAlign: '-0.12em', margin: '0 0.08em'}} />
    : <React.Fragment key={i}>{part}</React.Fragment>);

const active = (t: number, a: {t0: number; t1: number}) => t >= a.t0 && t < a.t1;

// Ajuste de tamaño: 124px por defecto, achica para que la palabra más larga entre en el ancho
const fitSize = (text: string, upper: boolean) => {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  const maxW = 972;
  const k = upper ? 0.74 : 0.62; // ancho medio por letra de Inter ExtraBold
  return Math.min(124, Math.floor(maxW / (longest * k)));
};

const Texto: React.FC<{text: string; destacado?: boolean}> = ({text, destacado}) => {
  const size = Math.round(fitSize(text, !!destacado) * (destacado ? 0.9 : 1));
  return (
    <div style={{position: 'absolute', left: 54, right: 54, top: LINEA_SUB, transform: 'translateY(-50%)', textAlign: 'center',
      fontFamily: "Inter, 'Noto Color Emoji'", fontWeight: 800, fontSize: size, lineHeight: destacado ? 1.28 : 1, letterSpacing: destacado ? '-0.005em' : '-0.01em',
      color: C.crema, textTransform: destacado ? 'uppercase' : 'none', textShadow: destacado ? undefined : SOMBRA}}>
      {destacado ? <span style={caja}>{conEmoji(text)}</span> : conEmoji(text)}</div>
  );
};

const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 26, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#a9a9b8'}}>{children}</div>
);
const Fila: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{background: C.uiFondo, borderRadius: 16, padding: '28px 32px', marginTop: 20, fontSize: 38, fontWeight: 600, display: 'flex', gap: 24, alignItems: 'center'}}>{children}</div>
);
const Chip: React.FC<{tq?: boolean; children: React.ReactNode}> = ({tq, children}) => (
  <span style={{fontSize: 26, fontWeight: 600, padding: '6px 16px', borderRadius: 999, background: tq ? '#10343a' : C.violetaP, color: tq ? C.turquesa : '#d9ccff'}}>{children}</span>
);
const Tarjeta: React.FC<{width?: number; children: React.ReactNode}> = ({width = 760, children}) => (
  <div style={{position: 'absolute', left: (1080 - width) / 2, top: TOPE_TARJETA, width, background: C.uiSup, borderRadius: 16, boxShadow: SOMBRA_TARJETA,
    padding: 48, boxSizing: 'border-box', color: '#fff', fontFamily: "Inter, 'Noto Color Emoji'"}}>{children}</div>
);
const Check: React.FC<{on: boolean}> = ({on}) => (
  <span style={{width: 56, height: 56, borderRadius: 14, background: on ? C.violeta : 'transparent', border: on ? 'none' : '3px solid #4a4a5c', boxSizing: 'border-box',
    color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800}}>{on ? '✓' : ''}</span>
);

const Card: React.FC<{c: any; t: number}> = ({c, t}) => {
  if (c.kind === 'competencia') return (
    <Tarjeta><Kicker>Lo que tenía su competencia</Kicker>
      <div style={{fontSize: 60, fontWeight: 800, margin: '8px 0 28px'}}>Más canales</div>
      <Fila><Chip>01</Chip><span>Tienda online</span></Fila>
      <Fila><Chip tq>02</Chip><span>Muchos canales de venta</span></Fila>
    </Tarjeta>);
  if (c.kind === 'comparacion') return (
    <Tarjeta width={920}><Kicker>Mismo producto, otro público</Kicker>
      <div style={{display: 'flex', gap: 24, marginTop: 28}}>
        {[['Panadería', '+70 años'], ['Emprendedor', 'Tortas']].map(([a, b], i) => (
          <div key={i} style={{flex: 1, background: C.uiFondo, borderRadius: 16, padding: 32}}>
            <div style={{fontSize: 30, color: '#b8b8c8', fontWeight: 600}}>{a}</div>
            <div style={{fontSize: 64, fontWeight: 800, marginTop: 8, color: i ? C.turquesa : '#fff'}}>{b}</div>
          </div>))}
      </div>
    </Tarjeta>);
  const items = ['Análisis de competencia', 'Público ideal', 'Contenido que vende'];
  return (
    <Tarjeta><Kicker>El método</Kicker>
      <div style={{fontSize: 60, fontWeight: 800, margin: '8px 0 28px'}}>Antes de crear contenido</div>
      {items.map((x, i) => <Fila key={i}><Check on={t >= c.checks[i]} /><span style={{opacity: t >= c.checks[i] ? 1 : 0.55}}>{x}</span></Fila>)}
    </Tarjeta>);
};

const Cabecera: React.FC<{t: number}> = ({t}) => {
  const rest = Math.max(0, Math.ceil(data.dur - t - 1e-6));
  const mmss = `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;
  return (
    <div style={{position: 'absolute', left: 54, right: 54, top: 190, display: 'flex', justifyContent: 'space-between', fontFamily: "Inter, 'Noto Color Emoji'",
      fontSize: 38, fontWeight: 600, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>
      <span>{data.handle}</span><span>{mmss}</span>
    </div>);
};

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enCTA = t >= data.cta.t0;
  const titulo = data.titles.find((x) => active(t, x));
  const emoji = data.emojis.find((x) => active(t, x));
  // palabra actual: la última que empezó y todavía no pasó el comienzo de la siguiente
  let palabra: string | null = null;
  for (let i = 0; i < data.words.length; i++) {
    const w = data.words[i];
    const next = data.words[i + 1];
    const fin = next ? Math.min(next.t0, w.t1 + 0.6) : w.t1 + 0.4;
    if (t >= w.t0 && t < fin) palabra = w.w;
  }
  const card = data.cards.find((x) => active(t, x));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile('base_v.mp4')} muted />
      {card && !enCTA ? <Card c={card} t={t} /> : null}
      {!enCTA && (titulo ? <Texto text={titulo.text} destacado /> : emoji ? <Texto text={emoji.text} /> : palabra ? <Texto text={palabra} /> : null)}
      {enCTA ? (<>
        <div style={{position: 'absolute', left: '50%', top: 310, transform: 'translateX(-50%)', background: C.pill, color: C.pillTxt, borderRadius: 28,
          padding: '24px 48px', fontFamily: "Inter, 'Noto Color Emoji'", fontSize: 66, lineHeight: 1.1, fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap'}}>
          Y hacemos una auditoría<br />de tu marca {conEmoji('💖')}</div>
        <div style={{position: 'absolute', left: 54, right: 54, top: 1290, textAlign: 'center', fontFamily: "Inter, 'Noto Color Emoji'",
          fontWeight: 800, lineHeight: 1.28, fontSize: 106}}><span style={caja}>COMENTÁ<br />ESTE VIDEO</span></div>
      </>) : null}
    </AbsoluteFill>
  );
};
