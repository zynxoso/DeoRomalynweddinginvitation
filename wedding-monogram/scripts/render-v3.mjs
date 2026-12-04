import path from 'node:path';
import fs from 'node:fs/promises';
import os from 'node:os';
import sharp from 'sharp';
import {openSync} from 'fontkit';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderMedia, renderStill} from '@remotion/renderer';
import {normalizeVideo} from './normalize-video.mjs';

const assets='public/assets/v3';
const output='exports/v3/Deo-Romalyn-Watercolor-Garden-1080p.mp4';
await fs.mkdir(assets,{recursive:true});
await fs.mkdir(path.dirname(output),{recursive:true});
const gallery='../public/images/high-resolution';
const photos={
  'garden-bench':'public/assets/v2/photos/garden-bench.jpg',
  'blue-handkiss':gallery+'/blue-handkiss-v2.webp',
  'pine-road':'public/assets/v2/photos/pine-road.jpg',
  'bamboo':gallery+'/bamboo-portrait.webp',
  'garden-walk':gallery+'/garden-walk-v2.webp',
  'laughter':gallery+'/laughter-v2.webp'
};
for (const [name,file] of Object.entries(photos)){
  await sharp(file).rotate().resize({width:1700,withoutEnlargement:true}).jpeg({quality:95,mozjpeg:true}).toFile(assets+'/'+name+'.jpg');
}
// Outlines are positioned once. The initials plate and the photographs never share a layout.
const font = openSync(process.env.GABRIOLA_FONT || 'C:/Windows/Fonts/Gabriola.ttf');
function place(label, size, centerY) {
  const run = font.layout(label);
  const k = size / font.unitsPerEm;
  let cursor = 0;
  let minX = Infinity, maxX = -Infinity, minUp = Infinity, maxUp = -Infinity;
  const glyphs = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    const x = cursor + pos.xOffset * k;
    const path = glyph.path.toSVG();
    const box = glyph.bbox;
    if (path) {
      minX = Math.min(minX, x + box.minX * k);
      maxX = Math.max(maxX, x + box.maxX * k);
      minUp = Math.min(minUp, box.minY * k);
      maxUp = Math.max(maxUp, box.maxY * k);
    }
    cursor += pos.xAdvance * k;
    return {path, x, size, units: font.unitsPerEm};
  });
  const shift = 960 - (minX + maxX) / 2;
  const baseline = centerY + (maxUp + minUp) / 2;
  return {
    glyphs: glyphs.map((glyph) => ({...glyph, x: glyph.x + shift, y: baseline})),
    bottom: baseline - minUp,
  };
}
const names = place('Deo & Romalyn', 196, 508);
const monogram = place('D & R', 430, 496);
const ruleWidth = 156;
await fs.writeFile('src/lettering-v3.json', JSON.stringify({
  names: names.glyphs,
  monogram: monogram.glyphs,
  rule: {x: 960 - ruleWidth / 2, y: Math.round(monogram.bottom + 48), width: ruleWidth},
}));
const mode=process.argv[2] || 'video';
const serveUrl=await bundle({entryPoint:path.resolve('src/index-v3.jsx'),publicDir:path.resolve(assets)});
const browserExecutable=process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const browser=await openBrowser('chrome',{browserExecutable});
try{
  const composition=await selectComposition({serveUrl,id:'WatercolorGarden',puppeteerInstance:browser});
  if(mode==='preview'){
    await fs.mkdir('review/v3',{recursive:true});
    for (const frame of [0,100,180,260,340,420,455,520,548,599]){
      await renderStill({serveUrl,composition,puppeteerInstance:browser,frame,imageFormat:'png',output:`review/v3/frame-${String(frame).padStart(3,'0')}.png`});
      console.log('Preview frame '+frame);
    }
  }else{
    let last=-1;
    await renderMedia({serveUrl,composition,puppeteerInstance:browser,codec:'h264',pixelFormat:'yuv420p',imageFormat:'jpeg',jpegQuality:96,crf:17,concurrency:Math.min(3,os.availableParallelism()),outputLocation:output,onProgress:({progress})=>{const bucket=Math.floor(progress*10);if(bucket!==last){last=bucket;console.log(bucket*10+'%');}}});
  }
}finally{await browser.close({silent:true});}
if(mode!=='preview') await normalizeVideo(output);

