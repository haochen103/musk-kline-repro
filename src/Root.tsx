import React from 'react';
import {Composition} from 'remotion';
import {XiaokeEditor} from './Video';
import {STORY} from './story';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="XiaokeEditor"
    component={XiaokeEditor}
    durationInFrames={STORY.duration * STORY.fps}
    fps={STORY.fps}
    width={STORY.size[0]}
    height={STORY.size[1]}
  />
);
