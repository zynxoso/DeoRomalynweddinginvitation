import path from 'node:path';
import fs from 'node:fs/promises';
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill,renderMedia} from '@remotion/renderer';

const mode=process.argv[2] || 'preview';
await fs.mkdir('review',{recursive:true});
await fs.mkdir('exports',{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.jsx'),outDir:path.resolve('.bundle'),publicDir:path.resolve('public')});
let browserExecutable=process.env.CHROME_PATH;
if(!browserExecutable){for(const file of ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe']){try{await fs.access(file);browserExecutable=file;break;}catch{}}}
const browser=await openBrowser('chrome',{browserExecutable});
try{
  const composition=await selectComposition({serveUrl,id:'DeoRomalyn',puppeteerInstance:browser});
  if(mode==='preview') {
    for(const frame of [0,90,210,255,285,315,390,510,570,599]){
      await renderStill({serveUrl,composition,puppeteerInstance:browser,frame,imageFormat:'png',output:`review/frame-${String(frame).padStart(3,'0')}.png`});
      console.log(`Preview frame ${frame}/599`);
    }
    await fs.copyFile('review/frame-390.png','exports/Deo-Romalyn-Monogram-Still.png');
    await fs.copyFile('review/frame-210.png','exports/Deo-Romalyn-Names-Still.png');
  }else{
    let last=-1;
    await renderMedia({serveUrl,composition,puppeteerInstance:browser,codec:'h264',pixelFormat:'yuv420p',crf:18,
      imageFormat:'png',concurrency:2,outputLocation:'exports/Deo-Romalyn-Wedding-Monogram-1080p.mp4',
      onProgress:({progress})=>{const p=Math.floor(progress*10);if(p!==last){last=p;console.log(`Rendering ${p*10}%`);}}});
  }
}finally{await browser.close({silent:true});}
