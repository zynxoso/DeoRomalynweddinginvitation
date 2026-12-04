import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let require=createRequire(import.meta.url);
try{require.resolve('fontkit');require.resolve('sharp');}catch{require=createRequire(path.resolve(root,'../wedding-monogram/package.json'));}
const sharp=require('sharp');
const {openSync}=require('fontkit');
const W=1205,H=2208,C=W/2;
const colors={ink:'#35483C',sage:'#79866E',line:'#BFC9B2',paper:'#FFF9F2'};
const content=JSON.parse(await fs.readFile(path.join(root,'source/content.json'),'utf8'));
const fonts=Object.fromEntries(['serif','italic','sans'].map(n=>[n,openSync(path.join(root,`assets/fonts/${n}.woff`))]));
await fs.mkdir(path.join(root,'output'),{recursive:true});
await fs.mkdir(path.join(root,'review'),{recursive:true});
const background=await sharp(path.join(root,'assets/floral-stationery-wildflowers.png')).resize(W,H,{fit:'fill'}).png().toBuffer();
await fs.writeFile(path.join(root,'assets/floral-stationery-1205x2208.png'),background);
const bg='data:image/png;base64,'+background.toString('base64');
const records=[];
let page=1;
function text(value,x,y,size,{font='serif',tracking=0,color=colors.ink,maxWidth=1000}={}){
  const f=fonts[font],layout=f.layout(value),k=size/f.unitsPerEm;
  const width=layout.positions.reduce((s,p)=>s+p.xAdvance*k,0)+Math.max(0,layout.positions.length-1)*tracking;
  if(width>maxWidth)throw Error(`Text exceeds allotted width: ${value} (${width.toFixed(1)} > ${maxWidth})`);
  let pen=x-width/2,body='',minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  layout.glyphs.forEach((g,i)=>{
    const p=layout.positions[i],gx=pen+p.xOffset*k,gy=y-p.yOffset*k;
    if(g.path.commands.length){
      const b=g.bbox;minX=Math.min(minX,gx+b.minX*k);maxX=Math.max(maxX,gx+b.maxX*k);
      minY=Math.min(minY,gy-b.maxY*k);maxY=Math.max(maxY,gy-b.minY*k);
      body+=`<path d="${g.path.toSVG()}" fill="${color}" transform="translate(${gx} ${gy}) scale(${k} ${-k})"/>`;
    }
    pen+=p.xAdvance*k+tracking;
  });
  records.push({page,text:value,font,size,x,y,width,bounds:{minX,minY,maxX,maxY}});
  return `<g aria-label="${value.replaceAll('&','&amp;').replaceAll('"','&quot;')}">${body}</g>`;
}
const line=(x1,y1,x2,y2,opacity=1)=>`<path d="M${x1} ${y1}H${x2}" stroke="${colors.line}" stroke-width="1.3" opacity="${opacity}"/>`;
function divider(y){return line(C-120,y,C-22,y)+line(C+22,y,C+120,y)+`<g fill="none" stroke="${colors.sage}" stroke-width="1.2"><path d="M${C-14} ${y}Q${C} ${y-18} ${C+14} ${y}Q${C} ${y+18} ${C-14} ${y}Z"/><path d="M${C-10} ${y}H${C+10}"/></g>`;}
function monogram(y){return text('D',C-45,y,73)+text('&',C,y+4,43,{font:'italic',color:colors.sage})+text('R',C+43,y,73);}
function wrapper(body,title,sideBleed=0){return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}"><rect width="${W}" height="${H}" fill="${colors.paper}"/><image xlink:href="${bg}" x="${-sideBleed}" width="${W+2*sideBleed}" height="${H}" preserveAspectRatio="none"/>${body}</svg>`;}

let first=monogram(335);
first+=text('TOGETHER WITH OUR FAMILIES',C,421,21,{font:'sans',tracking:3,color:colors.sage});
first+=text('we invite you to share in the joy',C,476,33);
first+=text('of our wedding celebration',C,519,33);
first+=text('Deo',C,674,150);
first+=text('R. MARTINEZ',C,720,27,{font:'sans',tracking:4});
first+=text('&',C,798,71,{font:'italic',color:colors.sage});
first+=text('Romalyn',C,938,148,{font:'italic'});
first+=text('P. MAURICIO',C,1014,27,{font:'sans',tracking:4});
first+=divider(1055);
first+=text(content.weekday.toUpperCase(),C,1101,22,{font:'sans',tracking:4,color:colors.sage});
first+=text(content.date.toUpperCase(),C,1170,52);
first+=text(content.ceremonyTime,C,1225,33,{font:'sans',tracking:1});
first+=text('CEREMONY',C,1305,20,{font:'sans',tracking:3,color:colors.sage});
first+=text(content.ceremony,C,1362,47);
first+=text('RECEPTION',C,1442,20,{font:'sans',tracking:3,color:colors.sage});
first+=text('Luntiang Oasis Farm and Resort',C,1502,45,{maxWidth:930});
first+=text(content.address,C,1549,25,{font:'sans',maxWidth:920});
first+=text('DRESS CODE',C,1630,20,{font:'sans',tracking:3,color:colors.sage});
first+=text('Formal or semi-formal attire',C,1681,33);
first+=text('in soft pastel colors',C,1724,33,{font:'italic'});
const palette=['#F4BED2','#AEC6E6','#BED6A9','#D6C0E8'];
first+=palette.map((color,i)=>`<circle cx="${C+(i-1.5)*48}" cy="1775" r="16" fill="${color}" stroke="#B9C1AD" stroke-width=".7"/>`).join('');
first=wrapper(first,'Deo and Romalyn wedding invitation');

page=2;
let second=monogram(339);
second+=text('Principal',C,477,95);
second+=text('Sponsors',C,581,108,{font:'italic'});
second+=divider(636);
const columns=[{label:'NINONG',names:content.ninong,x:350},{label:'NINANG',names:content.ninang,x:855}];
for(const column of columns){
  second+=text(column.label,column.x,722,23,{font:'sans',tracking:4,color:colors.sage});
  second+=line(column.x-62,750,column.x+62,750);
  column.names.forEach((name,i)=>{second+=text(name,column.x,815+i*59,39,{maxWidth:455});});
}
second=wrapper(second,'Principal sponsors: Ninong and Ninang',180);
for(const [name,svg] of [['01-Wedding-Invitation',first],['02-Ninong-at-Ninang',second]]){
  await fs.writeFile(path.join(root,`output/${name}.svg`),svg.replace(bg,'../assets/floral-stationery-1205x2208.png'));
  await sharp(Buffer.from(svg)).withMetadata({density:300}).png().toFile(path.join(root,`output/${name}-1205x2208.png`));
  await sharp(Buffer.from(svg)).resize({width:603}).png().toFile(path.join(root,`review/${name}.png`));
}
for(const r of records){if(r.bounds.minX<80||r.bounds.maxX>W-80||r.bounds.minY<200||r.bounds.maxY>1840)throw Error(`Text outside safe area: ${r.text}`);}
const sponsorText=records.filter(x=>x.page===2).map(x=>x.text);
for(const name of [...content.ninong,...content.ninang])if(!sponsorText.includes(name))throw Error(`Missing sponsor: ${name}`);
await fs.writeFile(path.join(root,'source/text-layout.json'),JSON.stringify(records,null,2));
await fs.writeFile(path.join(root,'source/invitation-copy.txt'),records.map(r=>`${r.page}: ${r.text}`).join('\n'));
await sharp({create:{width:1242,height:1140,channels:3,background:'#E8EADD'}}).composite([
  {input:await sharp(Buffer.from(first)).resize(590,1081).png().toBuffer(),left:20,top:25},
  {input:await sharp(Buffer.from(second)).resize(590,1081).png().toBuffer(),left:632,top:25}
]).png().toFile(path.join(root,'output/Invitation-Suite-Preview.png'));
console.log(JSON.stringify({pages:2,width:W,height:H,ninong:content.ninong.length,ninang:content.ninang.length,textBounds:'passed',websiteLink:false,receptionToFollow:false}));
