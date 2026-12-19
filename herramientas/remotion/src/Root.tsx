import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import data from './edicion.json';
import {Belen} from './Belen';
import belen from './belen.json';
import {Belen2} from './Belen2';
import belen2 from './belen2.json';
import {Marlo} from './Marlo';
import {MarloLote, calcLote} from './MarloLote';
import {Garage} from './Garage';
import marlo from './marlo.json';
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Reel" component={Reel} durationInFrames={data.frames} fps={30} width={1080} height={1920} />
    <Composition id="Belen" component={Belen} durationInFrames={belen.frames} fps={30} width={1080} height={1920} />
    <Composition id="Marlo" component={Marlo} durationInFrames={marlo.frames} fps={30} width={1080} height={1920} />
    <Composition id="Belen2" component={Belen2} durationInFrames={belen2.frames} fps={30} width={1080} height={1920} />
    <Composition id="MarloLote" component={MarloLote} durationInFrames={30} fps={30} width={1080} height={1920} calculateMetadata={calcLote}
      defaultProps={{video: 'base_v.mp4', frames: 30, linea: 1110, tarjeta: 1300, phrases: [], titles: [], cards: [], cta: {t0: 999, pill: '', big: ''}}} />
    <Composition id="Garage" component={Garage} durationInFrames={785} fps={30} width={1080} height={1920} />
  </>
);
