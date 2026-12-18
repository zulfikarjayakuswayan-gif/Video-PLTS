import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import timing from './timing.json';

export const Root: React.FC = () => (
  <Composition id="PltsSolar" component={Video} durationInFrames={timing.total} fps={timing.fps} width={1080} height={1920} />
);
