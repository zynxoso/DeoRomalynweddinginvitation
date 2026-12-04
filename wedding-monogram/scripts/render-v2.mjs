import path from 'node:path';
import fs from 'node:fs/promises';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';
import {normalizeVideo} from './normalize-video.mjs';

const mode=process.argv[2] || 'preview';
await fs.mkdir('review/v2',{recursive:true});
await fs.mkdir('exports/v2',{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index-v2.jsx'),outDir:path.resolve('.bundle-v2'),publicDir:path.resolve('public')});
let browserExecutable=process.env.CHROME_PATH;
if(!browserExecutable){for(const file of ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe']){try{await fs.access(file);browserExecutable=file;break;}catch{}}}
const browser=await openBrowser('chrome',{browserExecutable});
try{
  const composition=await selectComposition({serveUrl,id:'GardenEditorial',puppeteerInstance:browser});
  if(mode==='preview') {
    for(const frame of [0,150,240,270,300,390,550,599]){
      await renderStill({serveUrl,composition,puppeteerInstance:browser,frame,imageFormat:'png',output:`review/v2/frame-${String(frame).padStart(3,'0')}.png`});
      console.log(`Preview frame ${frame}/599`);
    }
    await fs.copyFile('review/v2/frame-390.png','exports/v2/Deo-Romalyn-Garden-Editorial-Still.png');
    await fs.copyFile('review/v2/frame-000.png','exports/v2/Deo-Romalyn-Opening-Still.png');
  }else{
    let last=-1;
    await renderMedia({serveUrl,composition,puppeteerInstance:browser,codec:'h264',pixelFormat:'yuv420p',crf:18,
      imageFormat:'jpeg',jpegQuality:95,concurrency:3,outputLocation:'exports/v2/Deo-Romalyn-Garden-Editorial-1080p.mp4',
      onProgress:({progress})=>{const p=Math.floor(progress*10);if(p!==last){last=p;console.log(`Rendering ${p*10}%`);}}});
  }
}finally{await browser.close({silent:true});}
if(mode!=='preview')await normalizeVideo('exports/v2/Deo-Romalyn-Garden-Editorial-1080p.mp4');

