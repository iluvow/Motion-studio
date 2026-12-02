import React from 'react';
import {Composition} from 'remotion';
import {Lyric} from './Lyric';
import {Strobe} from './Strobe';
const FPS = 30, DUR = 15;
export const Root: React.FC = () => (
  <>
    <Composition id="Square" component={Lyric} durationInFrames={FPS * DUR} fps={FPS} width={1080} height={1080} />
    <Composition id="Vertical" component={Lyric} durationInFrames={FPS * DUR} fps={FPS} width={1080} height={1920} />
    <Composition id="Strobe43" component={Strobe} durationInFrames={Math.round(FPS * 16.5)} fps={FPS} width={1080} height={810} />
    <Composition id="StrobeV" component={Strobe} durationInFrames={Math.round(FPS * 16.5)} fps={FPS} width={1080} height={1920} />
    <Composition id="StrobeKo43" component={Strobe} defaultProps={{variant: 'ko' as const}} durationInFrames={Math.round(FPS * 15.3)} fps={FPS} width={1080} height={810} />
    <Composition id="StrobeKoV" component={Strobe} defaultProps={{variant: 'ko' as const}} durationInFrames={Math.round(FPS * 15.3)} fps={FPS} width={1080} height={1920} />
    <Composition id="StrobeBi43" component={Strobe} defaultProps={{variant: 'bi' as const}} durationInFrames={Math.round(FPS * 15.3)} fps={FPS} width={1080} height={810} />
    <Composition id="StrobeBiV" component={Strobe} defaultProps={{variant: 'bi' as const}} durationInFrames={Math.round(FPS * 15.3)} fps={FPS} width={1080} height={1920} />
    <Composition id="Song43" component={Strobe} defaultProps={{variant: 'song' as const, silent: false}} durationInFrames={Math.round(FPS * 23.97)} fps={FPS} width={1080} height={810} />
    <Composition id="SongV" component={Strobe} defaultProps={{variant: 'song' as const, silent: false}} durationInFrames={Math.round(FPS * 23.97)} fps={FPS} width={1080} height={1920} />
    <Composition id="Bitter11" component={Strobe} defaultProps={{variant: 'bitter' as const, silent: false, cover: true}} durationInFrames={54 * FPS} fps={FPS} width={1080} height={1080} />
    <Composition id="BitterV" component={Strobe} defaultProps={{variant: 'bitter' as const, silent: false, cover: true}} durationInFrames={54 * FPS} fps={FPS} width={1080} height={1920} />
  </>
);
