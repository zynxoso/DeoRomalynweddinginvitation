import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {WeddingMonogram} from './Monogram';
function Root(){return <Composition id="DeoRomalyn" component={WeddingMonogram} durationInFrames={600} fps={30} width={1920} height={1080}/>;}
registerRoot(Root);
