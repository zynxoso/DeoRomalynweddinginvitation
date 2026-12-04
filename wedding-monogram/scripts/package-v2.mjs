import fs from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import sharp from 'sharp';
import {execFileSync} from 'node:child_process';
import {interpolate,Easing} from 'remotion';

const code=await fs.readFile('src/Cinematic.jsx','utf8');
// Read only this project's authored literal, not user or network input.
const botanicals=vm.runInNewContext(code.match(/export const botanicals=(\[[\s\S]*?\]);/)[1]);
const dir='public/assets/v2/arrangements';
await fs.mkdir(dir,{recursive:true});
const ease={extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,.72,.22,1)};
const scale=interpolate(390,[200,500],[.96,1.025],ease);
const data={};
for(const b of botanicals){if(!data[b.name])data[b.name]='data:image/png;base64,'+(await fs.readFile(`public/assets/florals/${b.name}.png`)).toString('base64');}
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1920" height="1080" viewBox="0 0 1920 1080">${body}</svg>`;
for(const [name,start,end] of [['lower-left-bouquet',0,8],['upper-right-bouquet',8,14]]){
  const body=botanicals.slice(start,end).map((b,j)=>{
    const i=start+j, r=b.r+Math.sin(390/84+i)*.65*b.depth;
    return `<g transform="translate(${b.x} ${b.y}) translate(${b.w*.5} ${b.h*.8}) rotate(${r}) scale(${scale}) translate(${-b.w*.5} ${-b.h*.8})"><image xlink:href="${data[b.name]}" width="${b.w}" height="${b.h}" preserveAspectRatio="xMidYMid meet"/></g>`;
  }).join('');
  await sharp(Buffer.from(svg(body))).resize(3840,2160).png().toFile(`${dir}/${name}.png`);
}
const impression=svg(`<defs><filter id="gray"><feColorMatrix type="saturate" values="0"/></filter></defs><g opacity=".085" transform="translate(1220 290) rotate(-31 295 440)"><image xlink:href="${data['branch-olive']}" width="590" height="880" preserveAspectRatio="xMidYMid meet" filter="url(#gray)"/></g>`);
await sharp(Buffer.from(impression)).resize(3840,2160).png().toFile(`${dir}/botanical-impression.png`);
await fs.writeFile('public/assets/v2/floral-layout.json',JSON.stringify({canvas:{width:1920,height:1080},referenceFrame:390,transformOrigin:'50% 80%',scale,layers:botanicals.map((b,i)=>({...b,rotationAtReference:b.r+Math.sin(390/84+i)*.65*b.depth}))},null,2));

const canva='exports/v2/Canva-Assets';await fs.mkdir(canva,{recursive:true});
for(const folder of ['arrangements','lettering','ornaments','backgrounds'])await fs.cp(`public/assets/v2/${folder}`,`${canva}/${folder}`,{recursive:true});
await fs.cp('public/assets/florals',`${canva}/florals`,{recursive:true});
await fs.copyFile('public/assets/v2/floral-layout.json',`${canva}/floral-layout.json`);
await fs.mkdir(`${canva}/photos`,{recursive:true});
for(const name of ['garden-bench','pine-road']){
  await fs.copyFile(`public/assets/photos/${name}.webp`,`${canva}/photos/${name}-original.webp`);
  await sharp(`public/assets/photos/${name}.webp`).jpeg({quality:98,chromaSubsampling:'4:4:4'}).toFile(`${canva}/photos/${name}.jpg`);
}
await fs.copyFile('CANVA-GUIDE-V2.md',`${canva}/CANVA-GUIDE.md`);
for(const name of ['Deo-Romalyn-Garden-Editorial-Still.png','Deo-Romalyn-Opening-Still.png'])await fs.copyFile(`exports/v2/${name}`,`${canva}/${name}`);
await fs.mkdir(`${canva}/font`,{recursive:true});
for(const file of ['CormorantGaramond-MediumItalic.woff','OFL-LICENSE.txt'])await fs.copyFile(`public/assets/fonts/${file}`,`${canva}/font/${file}`);
await fs.copyFile('review/floral-contact-sheet.png',`${canva}/Floral-Assets-Overview.png`);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const inline=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>');
let html='',table=false,list=false;
for(const line of (await fs.readFile('CANVA-GUIDE-V2.md','utf8')).split(/\r?\n/)){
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
await fs.writeFile(`${canva}/START-HERE.html`,`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Garden Editorial — Canva guide</title><style>body{margin:0;background:#f1f0e3;color:#344d40;font:17px/1.7 system-ui}main{max-width:960px;margin:40px auto;padding:48px;background:#fffdf4}h1,h2{font-family:Georgia,serif;font-weight:400;line-height:1.2}h1{font-size:42px}h2{font-size:29px;margin-top:40px}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:12px;border-bottom:1px solid #d9ded0}code{background:#eef0e7;padding:2px 5px}li{margin:10px 0}img{width:100%;height:auto}@media(max-width:700px){main{margin:0;padding:22px}h1{font-size:32px}}</style><main><img src="Deo-Romalyn-Garden-Editorial-Still.png" alt="The revised floral monogram">${html}<h2>Individual florals</h2><img src="Floral-Assets-Overview.png" alt="Eight separate floral assets"></main></html>`);

const source='exports/v2/Remotion-Source';await fs.mkdir(source,{recursive:true});
for(const folder of ['src','scripts','public','source-art'])await fs.cp(folder,`${source}/${folder}`,{recursive:true});
for(const file of ['package.json','package-lock.json','eslint.config.mjs','tsconfig.json','.gitignore','README-V2.md','CANVA-GUIDE-V2.md','generated-assets.json'])await fs.copyFile(file,`${source}/${file}`);
await fs.copyFile('README-V2.md',`${source}/README.md`);
await fs.copyFile('review/v2/verification.json',`${source}/verification.json`);
await fs.mkdir(`${source}/review`,{recursive:true});
await fs.copyFile('review/floral-contact-sheet.png',`${source}/review/floral-contact-sheet.png`);
for(const [folder,name] of [[canva,'Deo-Romalyn-Garden-Editorial-Canva-Assets.zip'],[source,'Deo-Romalyn-Garden-Editorial-Remotion-Source.zip']]){
  execFileSync('python',['-c','import pathlib,zipfile,sys; root=pathlib.Path(sys.argv[1]); z=zipfile.ZipFile(sys.argv[2],"w",zipfile.ZIP_DEFLATED,compresslevel=6); [(z.write(p,p.relative_to(root.parent))) for p in root.rglob("*") if p.is_file()]; z.close()',path.resolve(folder),path.resolve(`exports/v2/${name}`)],{stdio:'inherit'});
}
console.log('V2 Canva and Remotion source packages are ready.');
