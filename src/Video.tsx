import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {Frame} from './common';
import {META} from './Scenes';
import timing from './timing.json';

const SceneWrap: React.FC<{idx: number; D: number}> = ({idx, D}) => {
  const lf = useCurrentFrame();
  const m = META[idx];
  const Content = m.C;
  return (
    <Frame lf={lf} D={D} idx={idx} title={m.title} sub={m.sub} caption={m.caption} note={m.note} bg={m.bg}>
      <Content lf={lf} />
    </Frame>
  );
};

export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#07142b'}}>
    {timing.scene_frames.map((d, i) => (
      <Sequence key={i} from={timing.starts[i]} durationInFrames={d}>
        <SceneWrap idx={i} D={d} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
