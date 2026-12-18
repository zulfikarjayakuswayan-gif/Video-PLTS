import React from 'react';
import {Composition} from 'remotion';
import {Engine} from './Engine';
import timing from './timing.json';

export const Root: React.FC = () => {
  return (
    <Composition
      id="OttoEngine"
      component={Engine}
      durationInFrames={timing.total}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
