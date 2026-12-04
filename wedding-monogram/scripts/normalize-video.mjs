import fs from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {mediaTool} from './media-tools.mjs';
export async function normalizeVideo(file){
  const info=JSON.parse(execFileSync(await mediaTool('ffprobe'),['-v','error','-show_streams','-of','json',file],{encoding:'utf8'}));
  if(info.streams.find(s=>s.codec_type==='video').pix_fmt==='yuv420p')return;
  const temporary=file.replace(/\.mp4$/,'.compatible.mp4');
  // JPEG frame renders may retain full-range metadata. Convert to standard
  // limited-range 4:2:0 for broad screen/projector playback compatibility.
  execFileSync(await mediaTool('ffmpeg'),['-y','-v','error','-i',file,'-vf','scale=in_range=pc:out_range=tv,format=yuv420p','-c:v','libx264','-crf','16','-preset','slow','-color_range','tv','-movflags','+faststart','-an',temporary],{stdio:'inherit'});
  await fs.copyFile(temporary,file);
  await fs.unlink(temporary);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv[2])await normalizeVideo(process.argv[2]);
