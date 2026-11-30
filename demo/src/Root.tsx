import React from 'react';
import {Composition} from 'remotion';
import {Lyric} from './Lyric';
const FPS = 30, DUR = 15;
export const Root: React.FC = () => (
  <>
    <Composition id="Square" component={Lyric} durationInFrames={FPS * DUR} fps={FPS} width={1080} height={1080} />
    <Composition id="Vertical" component={Lyric} durationInFrames={FPS * DUR} fps={FPS} width={1080} height={1920} />
  </>
);
