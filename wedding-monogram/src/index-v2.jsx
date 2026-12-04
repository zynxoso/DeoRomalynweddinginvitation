import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {CinematicMonogram} from './Cinematic';
function Root(){return <Composition id="GardenEditorial" component={CinematicMonogram} durationInFrames={600} fps={30} width={1920} height={1080}/>;}
registerRoot(Root);
