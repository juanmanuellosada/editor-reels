import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './belen2.json';

// Paleta tomada del feed de @contable.belenroo
const ROSA = '#e07aa6', CELESTE = '#88b8c8';
const CAJA = {rosa: 'rgba(224, 122, 166, 0.82)', celeste: 'rgba(136, 184, 200, 0.88)'} as const;
const SOMBRA = '0 4px 18px rgba(0,0,0,0.55)';
const LINEA = 300, TOPE_TARJETA = 1290;

const fontCss = `
@font-face{font-family:Inter;src:url(${staticFile('Inter-ExtraBold.woff2')}) format('woff2');font-weight:800}
@font-face{font-family:Inter;src:url(${staticFile('Inter-SemiBold.woff2')}) format('woff2');font-weight:600}`;

const conEmoji = (text: string) => text.replace(/️/g, '').split(/(\p{Extended_Pictographic})/u).map((part, i) =>
  /\p{Extended_Pictographic}/u.test(part)
    ? <Img key={i} src={staticFile('emoji/' + part.codePointAt(0)!.toString(16) + '.svg')} style={{height: '0.95em', width: '0.95em', verticalAlign: '-0.12em', margin: '0 0.06em'}} />
    : <React.Fragment key={i}>{part}</React.Fragment>);

const fit = (text: string, upper: boolean, base: number) => {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length));
  return Math.min(base, Math.floor(960 / (longest * (upper ? 0.78 : 0.62))));
};
const caja = (col: 'rosa' | 'celeste'): React.CSSProperties => ({background: CAJA[col], color: '#fff', padding: '0.06em 0.3em 0.1em', borderRadius: 18,
  boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', textShadow: '0 2px 6px rgba(0,0,0,0.25)'});

const Texto: React.FC<{text: string; col?: 'rosa' | 'celeste'}> = ({text, col}) => {
  const size = col ? Math.round(fit(text, true, 112) * 0.85) : fit(text, false, 120);
  return (
    <div style={{position: 'absolute', left: 54, right: 54, top: LINEA, transform: 'translateY(-50%)', textAlign: 'center', fontFamily: 'Inter',
      fontWeight: 800, fontSize: size, lineHeight: col ? 1.28 : 1, color: '#fff', textTransform: col ? 'uppercase' : 'none', textShadow: col ? undefined : SOMBRA}}>
      {col ? <span style={caja(col)}>{conEmoji(text)}</span> : conEmoji(text)}
    </div>);
};

const Pill: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{display: 'inline-block', background: ROSA, color: '#fff', borderRadius: 999, padding: '14px 34px', fontSize: 44, fontWeight: 800, marginTop: 26}}>{children}</span>
);
const Tarjeta: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 90, right: 90, top: TOPE_TARJETA, background: CELESTE, borderRadius: 36, padding: '44px 48px 48px',
    boxShadow: '0 24px 60px rgba(0,0,0,0.35)', color: '#fff', fontFamily: 'Inter', textAlign: 'center', textShadow: '0 2px 8px rgba(40,70,90,0.35)'}}>{children}</div>
);
const Kicker: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 30, fontWeight: 600, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.95}}>{children}</div>
);

const Card: React.FC<{c: any}> = ({c}) => (
  <Tarjeta><Kicker>{conEmoji(c.kicker)}</Kicker>
    {c.title ? <div style={{fontSize: 64, fontWeight: 800, lineHeight: 1.1, marginTop: 14}}>{c.title}</div> : null}
    {c.cols ? <div style={{display: 'flex', gap: 22, marginTop: 24}}>{c.cols.map(([k, v]: string[], i: number) => (
      <div key={i} style={{flex: 1, background: i ? ROSA : 'rgba(255,255,255,0.25)', borderRadius: 22, padding: '26px 18px'}}>
        <div style={{fontSize: 30, fontWeight: 600}}>{k}</div><div style={{fontSize: 40, fontWeight: 800, marginTop: 8, lineHeight: 1.1, whiteSpace: "nowrap"}}>{conEmoji(v)}</div></div>))}</div> : null}
    {c.pill ? <Pill>{conEmoji(c.pill)}</Pill> : null}
  </Tarjeta>);

export const Belen2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const enCTA = t >= data.fin.t0;
  const titulo = data.titles.find((x) => t >= x.t0 && t < x.t1);
  const card = data.cards.find((x) => t >= x.t0 && t < x.t1);
  let palabra: string | null = null;
  for (let i = 0; i < data.words.length; i++) {
    const w = data.words[i], next = data.words[i + 1];
    const fin = next ? Math.min(next.t0, w.t1 + 0.6) : w.t1 + 0.4;
    if (t >= w.t0 && t < fin) palabra = w.w;
  }
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <OffthreadVideo src={staticFile('belen2_v.mp4')} muted />
      {card && !enCTA ? <Card c={card} /> : null}
      {!enCTA && (titulo ? <Texto text={titulo.text} col={titulo.col as 'rosa' | 'celeste'} /> : palabra ? <Texto text={palabra} /> : null)}
      {enCTA ? (<>
        <div style={{position: 'absolute', left: '50%', top: 230, transform: 'translateX(-50%)', background: '#fff', color: '#1b1b1f', borderRadius: 28,
          padding: '24px 46px', fontFamily: 'Inter', fontSize: 56, lineHeight: 1.15, fontWeight: 600, textAlign: 'center', whiteSpace: 'nowrap'}}>
          Y lo revisamos antes<br />que te cueste a vos {conEmoji('💗')}</div>
        <div style={{position: 'absolute', left: 54, right: 54, top: 1310, textAlign: 'center', fontFamily: 'Inter', fontWeight: 800, fontSize: 116, lineHeight: 1.28, color: '#fff'}}>
          <span style={caja('rosa')}>ESCRIBIME {conEmoji('💬')}</span></div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1520, textAlign: 'center', fontFamily: 'Inter', color: '#fff', textShadow: SOMBRA}}>
          <div style={{fontSize: 46, fontWeight: 800, letterSpacing: '0.12em'}}>BELEN ROO</div>
          <div style={{fontSize: 24, fontWeight: 600, letterSpacing: '0.3em', marginTop: 4}}>ESTUDIO CONTABLE</div></div>
      </>) : null}
    </AbsoluteFill>
  );
};
