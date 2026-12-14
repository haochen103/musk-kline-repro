import React from 'react';
import {Composition} from 'remotion';
import {MuskKline} from './Video';
import {W, H, FPS, DUR} from './theme';

export const Root: React.FC = () => (
  <Composition
    id="MuskKline"
    component={MuskKline}
    durationInFrames={DUR * FPS}
    fps={FPS}
    width={W}
    height={H}
  />
);
