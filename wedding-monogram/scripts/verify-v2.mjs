import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
import {mediaTool} from './media-tools.mjs';
const file='exports/v2/Deo-Romalyn-Garden-Editorial-1080p.mp4';
const info=JSON.parse(execFileSync(await mediaTool('ffprobe'),['-v','error','-count_frames','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
const video=info.streams.find(s=>s.codec_type==='video');
assert.equal(video.codec_name,'h264');assert.equal(video.width,1920);assert.equal(video.height,1080);
assert.equal(video.pix_fmt,'yuv420p');assert.equal(video.r_frame_rate,'30/1');assert.equal(Number(video.nb_frames),600);
assert.equal(Number(video.nb_read_frames),600,'Every encoded frame must decode.');
assert.equal(Number(info.format.duration),20);assert.equal(info.streams.filter(s=>s.codec_type==='audio').length,0);
const first=await sharp('review/v2/frame-000.png').raw().toBuffer();
const last=await sharp('review/v2/frame-599.png').raw().toBuffer();
assert.ok(first.equals(last),'First and last source frames must match.');
const flowers=(await fs.readdir('public/assets/florals')).filter(f=>f.endsWith('.png'));
assert.equal(flowers.length,8);
for(const name of flowers){const img=sharp(`public/assets/florals/${name}`),m=await img.metadata(),s=await img.stats();assert.ok(m.hasAlpha);assert.ok(Math.max(m.width,m.height)>=2000);assert.equal(s.channels[3].min,0);}
for(const name of ['D','ampersand','R','full-names-ivory','full-names-sage','intertwined-monogram']){
  const s=await fs.readFile(`public/assets/v2/lettering/${name}.svg`,'utf8');assert.ok(s.includes('<path'));assert.ok(!s.includes('<text'));await fs.access(`public/assets/v2/lettering/${name}.png`);
}
const code=await fs.readFile('src/Cinematic.jsx','utf8');assert.ok(!code.includes('@keyframes'));assert.ok(!code.includes('Math.random'));
const report={video:{codec:'h264',width:1920,height:1080,fps:30,frames:600,durationSeconds:20,audio:false},sourceLoopBoundary:'pixel-identical',fullVideoDecode:'passed',florals:{count:8,transparent:true,minimumLongestEdge:2000},lettering:'six outlined SVG and PNG pairs',reviewFrames:[0,150,240,270,300,390,550,599]};
await fs.writeFile('review/v2/verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
