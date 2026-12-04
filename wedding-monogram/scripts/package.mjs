import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';

// Photo cropping is for layout only; preserve the untouched high-resolution copies.
for(const [name,pos] of [['garden-bench',0.53],['pine-road',0.5]]){
  const source=`public/assets/photos/${name}.webp`;
  const resized=await sharp(source).resize(1320,1800,{fit:'outside'}).toBuffer({resolveWithObject:true});
  const left=Math.round((resized.info.width-1320)*pos);const top=Math.round((resized.info.height-1800)/2);
  const mask=Buffer.from('<svg width="1320" height="1800"><rect width="1320" height="1800" rx="54" fill="white"/></svg>');
  await sharp(resized.data).extract({left,top,width:1320,height:1800}).composite([{input:mask,blend:'dest-in'}]).png().toFile(`public/assets/photos/${name}-cropped.png`);
}
const canva='exports/Canva-Assets';await fs.mkdir(canva,{recursive:true});
for(const folder of ['florals','bouquets','lettering','frames','backgrounds'])await fs.cp(`public/assets/${folder}`,`${canva}/${folder}`,{recursive:true});
await fs.mkdir(`${canva}/photos`,{recursive:true});
for(const name of await fs.readdir('public/assets/photos'))if(/\.(jpg|png|webp)$/.test(name))await fs.copyFile(`public/assets/photos/${name}`,`${canva}/photos/${name}`);
await fs.copyFile('CANVA-GUIDE.md',`${canva}/CANVA-GUIDE.md`);
await fs.copyFile('review/floral-contact-sheet.png',`${canva}/Floral-Assets-Overview.png`);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const inline=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');
let html='',table=false,list=false;
for(const line of (await fs.readFile('CANVA-GUIDE.md','utf8')).split(/\r?\n/)){
  if(table&&!line.startsWith('|')){html+='</tbody></table>';table=false;}
  if(list&&!line.startsWith('- ')){html+='</ul>';list=false;}
  if(line.startsWith('|')){
    if(/^\|[\s|:-]+\|$/.test(line))continue;
    const cells=line.slice(1,-1).split('|').map(c=>inline(c.trim()));
    if(!table){html+='<table><thead><tr>'+cells.map(c=>`<th>${c}</th>`).join('')+'</tr></thead><tbody>';table=true;}
    else html+='<tr>'+cells.map(c=>`<td>${c}</td>`).join('')+'</tr>';
  }else if(line.startsWith('## '))html+=`<h2>${inline(line.slice(3))}</h2>`;
  else if(line.startsWith('# '))html+=`<h1>${inline(line.slice(2))}</h1>`;
  else if(line.startsWith('- ')){if(!list){html+='<ul>';list=true;}html+=`<li>${inline(line.slice(2))}</li>`;}
  else if(line.trim())html+=`<p>${inline(line)}</p>`;
}
if(table)html+='</tbody></table>';if(list)html+='</ul>';
await fs.writeFile(`${canva}/START-HERE.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Deo &amp; Romalyn — Canva guide</title><style>body{margin:0;background:#f6f0e5;color:#30473a;font:17px/1.7 system-ui,sans-serif}main{max-width:980px;margin:40px auto;padding:48px;background:#fffdf7}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.2}h1{font-size:42px}h2{font-size:29px;margin-top:40px}table{width:100%;border-collapse:collapse;font-size:15px}td,th{text-align:left;padding:12px;border-bottom:1px solid #d9ded0}code{background:#eef0e7;padding:2px 5px}li{margin:10px 0}img{width:100%;height:auto} @media(max-width:700px){main{margin:0;padding:22px}h1{font-size:32px}table{font-size:12px}}</style><main>${html}<h2>Floral asset overview</h2><img src="Floral-Assets-Overview.png" alt="Eight separate watercolor floral and foliage assets"></main></html>`);
for(const name of ['Deo-Romalyn-Monogram-Still.png','Deo-Romalyn-Names-Still.png'])await fs.copyFile(`exports/${name}`,`${canva}/${name}`);
await fs.copyFile('public/assets/fonts/OFL-LICENSE.txt',`${canva}/FONT-LICENSE.txt`);
const source='exports/Remotion-Source';await fs.mkdir(source,{recursive:true});
for(const folder of ['src','scripts','public','source-art'])await fs.cp(folder,`${source}/${folder}`,{recursive:true});
for(const name of ['package.json','package-lock.json','eslint.config.mjs','tsconfig.json','.gitignore','README.md','CANVA-GUIDE.md','generated-assets.json'])await fs.copyFile(name,`${source}/${name}`);
await fs.copyFile('review/verification.json',`${source}/verification.json`);
function zip(dir,name){
  // Python zipfile avoids PowerShell Compress-Archive size limits; no shell interpolation.
  execFileSync('python',['-c','import pathlib,zipfile,sys; root=pathlib.Path(sys.argv[1]); z=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED,compresslevel=6); [(z.write(p,p.relative_to(root.parent))) for p in root.rglob("*") if p.is_file()]; z.close()',path.resolve(dir),path.resolve(`exports/${name}`)],{stdio:'inherit'});
}
zip(canva,'Deo-Romalyn-Canva-Assets.zip');zip(source,'Deo-Romalyn-Remotion-Source.zip');
console.log('Created Canva asset ZIP and portable Remotion source ZIP.');
