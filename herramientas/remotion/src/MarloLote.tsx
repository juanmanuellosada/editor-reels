import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

// Plantilla de reels de @marlocomunica (naranja #fc5c04, resaltado con manijas, tarjetas crema)
const NARANJA = '#fc5c04', CREMA = '#f5ece3', MARRON = '#4c341c';
const SOMBRA = '0 3px 14px rgba(0,0,0,0.55)';

type Span = {t0: number; t1: number};
type CardT = Span & {kicker: string; title?: string; rows?: string[]; cols?: string[][]; pill?: string; checks?: number[]};
export type LoteProps = {video: string; frames: number; linea: number; tarjeta: number;
  phrases: (Span & {text: string})[]; titles: (Span & {text: string})[]; cards: CardT[];
  cta: {t0: number; pill: string; big: string}};

export const calcLote: CalculateMetadataFunction<LoteProps> = ({props}) => ({durationInFrames: props.frames});

const fontCss = `
@font-face{font-family:Inter;src:url(${staticFile('Inter-ExtraBold.woff2')}) format('woff2');font-weight:800}
@font-face{font-family:Inter;src:url(${staticFile('Inter-SemiBold.woff2')}) format('woff2');font-weight:600}`;

const conEmoji = (text: string) => text.replace(/️/g, '').split(/(\p{Extended_Pictographic})/u).map((part, i) =>
  /\p{Extended_Pictographic}/u.test(part)
    ? <Img key={i} src={staticFile('emoji/' + part.codePointAt(0)!.toString(16) + '.svg')} style={{height: '0.95em', width: '0.95em', verticalAlign: '-0.12em', margin: '0 0.06em'}} />
    : <React.Fragment key={i}>{part}</React.Fragment>);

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

const Tarjeta: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top, background: CREMA, borderRadius: 28, boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
    padding: '44px 48px', boxSizing: 'border-box', color: MARRON, fontFamily: 'Inter'}}>{children}</div>
);
const Num: React.FC<{on?: boolean; children: React.ReactNode}> = ({on = true, children}) => (
  <span style={{width: 58, height: 58, borderRadius: 14, background: on ? NARANJA : 'transparent', border: on ? 'none' : `3px solid ${MARRON}55`, boxSizing: 'border-box',
    color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, flex: 'none'}}>{children}</span>
);
const Card: React.FC<{c: CardT; t: number; top: number}> = ({c, t, top}) => (
  <Tarjeta top={top}>
    <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: NARANJA}}>{conEmoji(c.kicker)}</div>
    {c.title ? <div style={{fontSize: 56, fontWeight: 800, lineHeight: 1.1, margin: '10px 0 4px'}}>{conEmoji(c.title)}</div> : null}
    {c.rows ? c.rows.map((r, i) => {
      const on = !c.checks || t >= c.checks[i];
      return (<div key={i} style={{display: 'flex', gap: 22, alignItems: 'center', fontSize: 40, fontWeight: 600, marginTop: 20, opacity: on ? 1 : 0.5}}>
        <Num on={on}>{c.checks ? (on ? '✓' : i + 1) : i + 1}</Num><span>{conEmoji(r)}</span></div>);
    }) : null}
    {c.cols ? <div style={{display: 'flex', gap: 24, marginTop: 24}}>{c.cols.map(([a, b], i) => (
      <div key={i} style={{flex: 1, background: i ? NARANJA : '#fff', color: i ? '#fff' : MARRON, borderRadius: 20, padding: 28}}>
        <div style={{fontSize: 30, fontWeight: 600, opacity: 0.85}}>{a}</div>
        <div style={{fontSize: 48, fontWeight: 800, marginTop: 6, lineHeight: 1.1}}>{conEmoji(b)}</div></div>))}</div> : null}
    {c.pill ? <div style={{marginTop: 24}}><span style={{display: 'inline-block', background: NARANJA, color: '#fff', borderRadius: 999, padding: '12px 30px', fontSize: 38, fontWeight: 800}}>{conEmoji(c.pill)}</span></div> : null}
  </Tarjeta>
);

export const MarloLote: React.FC<LoteProps> = (p) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enCTA = t >= p.cta.t0;
  const at = <T extends Span>(xs: T[]) => xs.find((x) => t >= x.t0 && t < x.t1);
  const titulo = at(p.titles), frase = at(p.phrases), card = at(p.cards);
  const Centro: React.FC<{children: React.ReactNode; size: number; upper?: boolean}> = ({children, size, upper}) => (
    <div style={{position: 'absolute', left: 70, right: 70, top: p.linea, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Inter',
      fontWeight: 800, fontSize: size, lineHeight: upper ? 1.05 : 1.12, color: '#fff', textTransform: upper ? 'uppercase' : 'none', textShadow: upper ? undefined : SOMBRA}}>{children}</div>);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile(p.video)} muted />
      {card && !enCTA ? <Card c={card} t={t} top={p.tarjeta} /> : null}
      {!enCTA && (titulo ? (() => {const s = Math.round(fit(titulo.text, 0.74, 104) * 0.9); return <Centro size={s} upper><Seleccion size={s}>{conEmoji(titulo.text)}</Seleccion></Centro>;})()
        : frase ? <Centro size={fit(frase.text, 0.6, 84)}>{conEmoji(frase.text)}</Centro> : null)}
      {enCTA ? (<>
        <div style={{position: 'absolute', left: '50%', top: 300, transform: 'translateX(-50%)', background: CREMA, color: MARRON, borderRadius: 26,
          padding: '24px 46px', fontFamily: 'Inter', fontSize: 54, lineHeight: 1.15, fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap'}}>
          {p.cta.pill.split('\n').map((l, i) => <div key={i}>{conEmoji(l)}</div>)}</div>
        <div style={{position: 'absolute', left: 70, right: 70, top: p.tarjeta, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 92, lineHeight: 1.05}}>
          <Seleccion size={92}>{p.cta.big.split('\n').map((l, i) => <div key={i}>{conEmoji(l)}</div>)}</Seleccion></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: p.tarjeta + 300, textAlign: 'center', fontFamily: 'Inter', fontSize: 40, fontWeight: 800, color: '#fff', textShadow: SOMBRA}}>
          @marlocomunica</div>
      </>) : null}
    </AbsoluteFill>
  );
};
