import React from 'react';
import { Composition } from 'remotion';
import { Capsule } from './Capsule';
export const FPS = 30, DUR = 45 * FPS;
export const Root: React.FC = () => (<>
  <Composition id="fonaments-ca" component={Capsule} durationInFrames={DUR} fps={FPS} width={1280} height={720} defaultProps={{ lang: 'ca' as const }} />
  <Composition id="fonaments-es" component={Capsule} durationInFrames={DUR} fps={FPS} width={1280} height={720} defaultProps={{ lang: 'es' as const }} />
</>);
