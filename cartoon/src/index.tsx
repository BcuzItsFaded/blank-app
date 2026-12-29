import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {T} from './anim';
import {Episode} from './Episode';
const d = {fps: 30, durationInFrames: Math.round(T.duration * 30), component: Episode};
registerRoot(() => <><Composition id="Wide" {...d} width={1920} height={1080} defaultProps={{captions: false}} /><Composition id="Vertical" {...d} width={1080} height={1920} defaultProps={{captions: true}} /></>);
