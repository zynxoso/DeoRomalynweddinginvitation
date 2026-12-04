import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {openSync} from 'fontkit';

const root = process.cwd();
const assets = path.join(root, 'public/assets');
for (const folder of ['florals', 'bouquets', 'photos', 'lettering', 'frames', 'backgrounds', 'fonts']) await fs.mkdir(path.join(assets, folder), {recursive: true});
await fs.mkdir('source-art', {recursive: true});
await fs.mkdir('exports', {recursive: true});
await fs.mkdir('review', {recursive: true});
const records = JSON.parse(await fs.readFile('generated-assets.json', 'utf8'));
const inventory = [];
for (const record of records) {
  const native = `source-art/${record.name}.png`;
  try {await fs.access(native);} catch {await fs.copyFile(record.path, native);}
  const meta = await sharp(native).metadata();
  if (!meta.hasAlpha) throw new Error(`${record.name} requires transparency`);
  // Delivery dimensions are standardized; native generated masters are retained.
  await sharp(native).resize({width: 2048, height: 2048, fit: 'inside'}).png().toFile(`${assets}/florals/${record.name}.png`);
  inventory.push({name:record.name, nativeWidth:meta.width, nativeHeight:meta.height, exportLongestEdge:2048, alpha:true});
  record.path = native;
}
await fs.writeFile('generated-assets.json', JSON.stringify(records, null, 2));
await fs.writeFile('review/asset-inventory.json', JSON.stringify(inventory, null, 2));
for (const [source, target] of [
  ['../public/images/high-resolution/hero-v2.webp','garden-bench.webp'],
  ['../public/images/gallery/more-memories-v2.webp','pine-road.webp']
]) {
  try {await fs.access(`${assets}/photos/${target}`);} catch {await fs.copyFile(source, `${assets}/photos/${target}`);}
  await sharp(`${assets}/photos/${target}`).jpeg({quality:98, chromaSubsampling:'4:4:4'}).toFile(`${assets}/photos/${target.replace('.webp','.jpg')}`);
}
const fontFile = `${assets}/fonts/CormorantGaramond-Regular.woff`;
try {await fs.access(fontFile);} catch {
  await fs.copyFile('../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff',fontFile);
  await fs.copyFile('../node_modules/@fontsource/cormorant-garamond/LICENSE',`${assets}/fonts/OFL-LICENSE.txt`);
}
const font = openSync(fontFile);
const sage = '#3D5548';
const svg = (w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
async function exportSvg(folder,name,w,h,body,pngWidth=2400,keepSvg=true){
  const str=svg(w,h,body);
  if (keepSvg) await fs.writeFile(`${assets}/${folder}/${name}.svg`,str);
  await sharp(Buffer.from(str)).resize({width:pngWidth}).png().toFile(`${assets}/${folder}/${name}.png`);
}
function layout(text,size,center,baseline){
  const run=font.layout(text);const k=size/font.unitsPerEm;
  const total=run.positions.reduce((sum,p)=>sum+p.xAdvance,0)*k;
  let x=center-total/2;
  return run.glyphs.map((g,i)=>{const p=run.positions[i];const entry={char:text[i],path:g.path.toSVG(),x:x+p.xOffset*k,y:baseline-p.yOffset*k,size,units:font.unitsPerEm};x+=p.xAdvance*k;return entry;});
}
const letters=[...layout('Deo',150,960,430),...layout('&',90,960,540),...layout('Romalyn',135,960,675)];
const finalPositions={D:{x:735,y:600,size:350},'&':{x:910,y:620,size:125},R:{x:970,y:675,size:305}};
await fs.writeFile('src/lettering.json',JSON.stringify({letters,finalPositions},null,2));
function paths(items,dx=0,dy=0){return items.map(g=>`<path d="${g.path}" fill="${g.char==='&'?'#71836A':sage}" transform="translate(${g.x+dx} ${g.y+dy}) scale(${g.size/g.units} ${-g.size/g.units})"/>`).join('');}
await exportSvg('lettering','full-names',650,500,paths(letters,-635,-260),2600);
const monogram=letters.filter(g=>['D','&','R'].includes(g.char)).map(g=>({...g,...finalPositions[g.char]}));
await exportSvg('lettering','monogram',600,450,paths(monogram,-660,-320),2400);
for(const [name,char] of [['D','D'],['ampersand','&'],['R','R']]){
  const g=font.glyphForCodePoint(char.codePointAt(0));const b=g.bbox;
  const pad=80;const w=b.maxX-b.minX+pad*2;const h=b.maxY-b.minY+pad*2;
  await exportSvg('lettering',name,w,h,`<path d="${g.path.toSVG()}" fill="${sage}" transform="translate(${pad-b.minX} ${pad+b.maxY}) scale(1 -1)"/>`,Math.round(2400*w/Math.max(w,h)));
}
await exportSvg('backgrounds','ivory',1920,1080,'<defs><radialGradient id="paper"><stop stop-color="#FFFEF9"/><stop offset="1" stop-color="#F6F0E5"/></radialGradient></defs><path fill="url(#paper)" d="M0 0H1920V1080H0Z"/>',1920);
await exportSvg('frames','photo-frame',480,640,'<rect x="3" y="3" width="474" height="634" rx="32" fill="none" stroke="#B5BAA4" stroke-width="2"/><rect x="12" y="12" width="456" height="616" rx="24" fill="none" stroke="#FFFDF7" stroke-width="14"/><rect x="20" y="20" width="440" height="600" rx="17" fill="none" stroke="#D8D9CA" stroke-width="1"/>',2400);
await exportSvg('frames','center-ornament',320,48,'<g fill="none" stroke="#A5AF98" stroke-width="1.4"><path d="M0 24H130M190 24H320M145 24L160 12L175 24L160 36Z"/><path d="M152 24L160 18L168 24L160 30Z"/></g>',2400);
const uri=async(name)=>'data:image/png;base64,'+(await fs.readFile(`${assets}/florals/${name}.png`)).toString('base64');
const plant=async(name,x,y,w,h,angle=0,flip=false)=>`<image href="${await uri(name)}" x="${x}" y="${y}" width="${w}" height="${h}" transform="rotate(${angle} ${x+w/2} ${y+h/2})${flip?` translate(${2*x+w} 0) scale(-1 1)`:''}"/>`;
const left=[
  ['branch-eucalyptus',90,20,300,540,-30],['branch-olive',400,130,300,500,65],
  ['sprig-ivory',450,55,230,420,25],['sprig-lavender',200,70,220,400,-30],
  ['flower-peach',335,300,290,290,18],['flower-lavender',595,290,220,220,-15],
  ['flower-yellow',150,320,210,210,-8],['flower-blush',270,340,300,300,-18]
];
const right=[
  ['branch-olive',580,20,320,550,30],['branch-eucalyptus',310,120,300,520,-65],
  ['sprig-lavender',530,40,220,420,22],['sprig-ivory',320,170,230,410,-40],
  ['flower-blush',490,300,285,285,14],['flower-lavender',260,310,240,240,22],
  ['flower-yellow',695,340,210,210,12],['flower-peach',430,360,300,280,-12]
];
for(const [name,items] of [['bouquet-left',left],['bouquet-right',right]]) {
  const body=(await Promise.all(items.map(args=>plant(...args)))).join('');
  await exportSvg('bouquets',name,1100,680,body,3300,false);
}
await fs.writeFile('public/assets/asset-manifest.json',JSON.stringify({florals:inventory,photos:['garden-bench.webp','pine-road.webp'],font:'Cormorant Garamond Regular',palette:{ivory:'#FFFCF5',sage,blush:'#F8CECF',peach:'#F7D9BF',yellow:'#FDEDA2',lavender:'#DBCEE8'}},null,2));
console.log('Prepared 8 floral PNGs, 2 bouquets, outlined lettering, photos, background and frames.');
