import fs from 'node:fs/promises';
import sharp from 'sharp';
import {openSync} from 'fontkit';
const dir='public/assets/v2';
for(const p of [dir,`${dir}/lettering`,`${dir}/photos`,`${dir}/backgrounds`,`${dir}/ornaments`,'review/v2','exports/v2'])await fs.mkdir(p,{recursive:true});
const fontPath='public/assets/fonts/CormorantGaramond-MediumItalic.woff';
try{await fs.access(fontPath);}catch{await fs.copyFile('../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff',fontPath);}
const font=openSync(fontPath);
const run=font.layout('Deo & Romalyn');const size=172,k=size/font.unitsPerEm;
let x=960-run.positions.reduce((sum,p)=>sum+p.xAdvance,0)*k/2;
const letters=run.glyphs.map((g,i)=>{const p=run.positions[i];const out={char:'Deo & Romalyn'[i],path:g.path.toSVG(),x:x+p.xOffset*k,y:914,size,units:font.unitsPerEm};x+=p.xAdvance*k;return out;});
const targets={D:{x:715,y:655,size:500},R:{x:970,y:704,size:450},'&':{x:888,y:758,size:133}};
await fs.writeFile('src/lettering-v2.json',JSON.stringify({letters,targets},null,2));
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
async function save(folder,name,w,h,body,width=2400){const s=svg(w,h,body);await fs.writeFile(`${dir}/${folder}/${name}.svg`,s);await sharp(Buffer.from(s)).resize({width}).png().toFile(`${dir}/${folder}/${name}.png`);}
const paths=(items,dx=0,dy=0,color='#344D40')=>items.map(g=>`<path d="${g.path}" fill="${g.char==='&'&&color!=='#FFFCF3'?'#A78B5A':color}" transform="translate(${g.x+dx} ${g.y+dy}) scale(${g.size/g.units} ${-g.size/g.units})"/>`).join('');
await save('lettering','full-names-ivory',1250,260,paths(letters,-335,-720,'#FFFCF3'),2500);
await save('lettering','full-names-sage',1250,260,paths(letters,-335,-720),2500);
await save('lettering','intertwined-monogram',780,620,paths(letters.filter(g=>targets[g.char]).map(g=>({...g,...targets[g.char]})),-580,-220),2600);
for(const char of ['D','&','R']){const g=font.glyphForCodePoint(char.codePointAt(0)),b=g.bbox,pad=80;await save('lettering',char==='&'?'ampersand':char,b.maxX-b.minX+pad*2,b.maxY-b.minY+pad*2,`<path d="${g.path.toSVG()}" fill="${char==='&'?'#A78B5A':'#344D40'}" transform="translate(${pad-b.minX} ${pad+b.maxY}) scale(1 -1)"/>`);}
const paper='<defs><radialGradient id="p" cx="58%" cy="42%" r="75%"><stop stop-color="#FFFDF4"/><stop offset=".58" stop-color="#F1F0E3"/><stop offset="1" stop-color="#D6DFCA"/></radialGradient><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="12" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs><rect width="1920" height="1080" fill="url(#p)"/><rect width="1920" height="1080" filter="url(#grain)" opacity=".045"/>';
await save('backgrounds','garden-paper',1920,1080,paper,1920);
await save('backgrounds','photo-shade',1920,1080,'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#13261C" stop-opacity=".06"/><stop offset=".46" stop-color="#13261C" stop-opacity="0"/><stop offset="1" stop-color="#13261C" stop-opacity=".78"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#s)"/>',1920);
const arcs=['M 1120 158 C 767 73 593 310 650 648 C 690 885 949 975 1178 841','M 820 896 C 1244 1050 1430 623 1273 307 C 1235 229 1170 184 1099 162'];
await fs.writeFile('src/arcs-v2.json',JSON.stringify(arcs));
await save('ornaments','open-gold-oval',1920,1080,arcs.map(d=>`<path d="${d}" fill="none" stroke="#B79C6B" stroke-width="1.4"/>`).join(''),1920);
await save('ornaments','fine-ribbon',1920,1080,'<path d="M 645 818 C 782 862 1042 846 1273 801 M 697 846 C 846 883 1100 849 1225 830" fill="none" stroke="#B79C6B" stroke-width="1.2"/>',1920);
for(const name of ['garden-bench','pine-road'])await sharp(`public/assets/photos/${name}.webp`).resize({width:2400}).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile(`${dir}/photos/${name}.jpg`);
console.log('Prepared V2 italic lettering, paper, gold ornaments, and full-screen photographs.');
