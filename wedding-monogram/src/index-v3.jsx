import React from 'react';
import {AbsoluteFill, Composition, Easing, Img, interpolate, registerRoot, staticFile, useCurrentFrame} from 'remotion';
import lettering from './lettering-v3.json';

const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 0.72, 0.22, 1)};
const fade = 22;

// Full-bleed photographs. The watercolor plate is not behind these.
const shots = [
  {src: 'blue-handkiss.jpg', focus: '50% 42%', enter: 68, leave: 146, zoom: 'in'},
  {src: 'pine-road.jpg', focus: '50% 60%', enter: 146, leave: 224, zoom: 'out'},
  {src: 'bamboo.jpg', focus: '50% 68%', enter: 224, leave: 302, zoom: 'in'},
  {src: 'garden-walk.jpg', focus: '50% 46%', enter: 302, leave: 380, zoom: 'out'},
  {src: 'laughter.jpg', focus: '48% 40%', enter: 380, leave: 470, zoom: 'in'},
];

function presence(frame, enter, leave) {
  const inn = interpolate(frame, [enter - fade, enter], [0, 1], ease);
  const out = leave == null ? 1 : interpolate(frame, [leave, leave + fade], [1, 0], ease);
  return inn * out;
}

function Photograph({src, focus, enter, leave, zoom}) {
  const frame = useCurrentFrame();
  const shown = presence(frame, enter, leave);
  const progress = interpolate(frame, [enter - fade, leave + fade], [0, 1], ease);
  const scale = zoom === 'in' ? 1.025 + progress * 0.04 : 1.065 - progress * 0.035;
  return (
    <AbsoluteFill style={{opacity: shown}}>
      <Img
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus, transform: `scale(${scale})`}}
      />
    </AbsoluteFill>
  );
}

function Glyphs({items, opacity, rise = 0, scale = 1}) {
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0, opacity, transform: `translateY(${rise}px) scale(${scale})`}}>
      {items.map((glyph, index) =>
        glyph.path ? (
          <path
            key={index}
            d={glyph.path}
            fill="#314a3d"
            transform={`translate(${glyph.x} ${glyph.y}) scale(${glyph.size / glyph.units} ${-glyph.size / glyph.units})`}
          />
        ) : null,
      )}
    </svg>
  );
}

function Initials() {
  const frame = useCurrentFrame();
  const card = interpolate(frame, [392, 428, 548, 584], [0, 1, 1, 0], ease);
  const settle = interpolate(frame, [392, 456], [0, 1], ease);
  const name = interpolate(frame, [410, 438, 472, 496], [0, 1, 1, 0], ease);
  const rise = interpolate(frame, [410, 446], [16, 0], ease);
  const monogram = interpolate(frame, [488, 518], [0, 1], ease);
  const monogramScale = interpolate(frame, [488, 524], [0.97, 1], ease);
  const rule = interpolate(frame, [516, 542], [0, 1], ease);
  return (
    <AbsoluteFill style={{opacity: card, backgroundColor: '#fff'}}>
      <Img
        src={staticFile('floral-frame.png')}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 - settle * 0.04})`}}
      />
      <Glyphs items={lettering.names} opacity={name} rise={rise} />
      <Glyphs items={lettering.monogram} opacity={monogram} scale={monogramScale} />
      <div
        style={{
          position: 'absolute',
          left: lettering.rule.x,
          top: lettering.rule.y,
          width: lettering.rule.width,
          height: 1.5,
          background: '#314a3d',
          opacity: rule * 0.55,
          transform: `scaleX(${rule})`,
        }}
      />
    </AbsoluteFill>
  );
}

function WatercolorGarden() {
  const frame = useCurrentFrame();
  const drift = (1 - Math.cos((2 * Math.PI * frame) / 599)) / 2;
  return (
    <AbsoluteFill style={{backgroundColor: '#111', overflow: 'hidden'}}>
      <Img
        src={staticFile('garden-bench.jpg')}
        style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%', transform: `scale(${1 + drift * 0.045})`}}
      />
      {shots.map((shot) => (
        <Photograph key={shot.src} {...shot} />
      ))}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 52%, rgba(16,28,22,0.28) 100%)',
          opacity: 1 - interpolate(frame, [392, 428, 548, 584], [0, 1, 1, 0], ease),
        }}
      />
      <Initials />
    </AbsoluteFill>
  );
}

function Root() {
  return <Composition id="WatercolorGarden" component={WatercolorGarden} fps={30} durationInFrames={600} width={1920} height={1080} />;
}

registerRoot(Root);
