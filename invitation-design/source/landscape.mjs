import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, 'output', 'A5-Landscape');
await fs.mkdir(out, {recursive:true});
const data = JSON.parse(await fs.readFile(path.join(root,'source/content.json'),'utf8'));
const art = await sharp(path.join(root,'assets/floral-stationery-wildflowers.png')).resize({height:1748}).png().toBuffer();
const {width} = await sharp(art).metadata();
const split = Math.floor(width/2);
// Keep the two illustrated edges at their original proportions. Widen only the blank paper between them.
const strip = (left, w) => sharp(art).extract({left,top:0,width:w,height:1748});
const middle = 2480-width;
const background = await sharp({create:{width:2480,height:1748,channels:3,background:'#fff9f2'}})
  .composite([{input:await strip(0,split).png().toBuffer(),left:0,top:0},
    {input:await strip(split,1).resize(middle,1748,{fit:'fill'}).png().toBuffer(),left:split,top:0},
    {input:await strip(split,width-split).png().toBuffer(),left:split+middle,top:0}]).png().toBuffer();
const fonts = await Promise.all(['serif','italic','sans'].map(async family => {
  const font = await fs.readFile(path.join(root,'assets/fonts',family+'.woff'));
  return `@font-face{font-family:${family}Wedding;src:url(data:font/woff;base64,${font.toString('base64')})}`;
}));
const sponsorColumn = (role,names) => `<div><h3>${role}</h3><ol>${names.map(n=>'<li>'+n+'</li>').join('')}</ol></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>${fonts.join('')}
@page{size:210mm 148mm;margin:0}*{box-sizing:border-box}body{margin:0;color:#35483c;font-family:serifWedding,serif}
section{width:210mm;height:148mm;position:relative;overflow:hidden;text-align:center;background:url(data:image/png;base64,${background.toString('base64')}) center/100% 100%;break-after:page}section:last-child{break-after:auto}
h1,h2,h3,p,ol{margin:0;font-weight:400}.label,h3{font:2.65mm sansWedding;letter-spacing:.5mm;text-transform:uppercase;color:#566a54}
.inside{width:160mm;margin:auto;padding-top:9mm}.intro{font-size:4.3mm;margin-top:2mm}
h1{font-size:12mm;line-height:1.22;margin:3mm 0 1mm}i{font-family:italicWedding;font-style:normal}.amp{font:8mm italicWedding;color:#79866e}
.rule{width:19mm;border-top:.24mm solid #bfc9b2;margin:4mm auto}
.date{font-size:6.6mm;line-height:1.1;margin-top:1.2mm}.venues{display:grid;grid-template-columns:1fr 1.22fr;align-items:start;margin:7mm auto 0;width:148mm}.venues>div+div{border-left:.24mm solid #bfc9b2}
.venue{font-size:5mm;margin:1.6mm 0 1mm}.detail{font:2.9mm sansWedding}
.dress{margin:7mm auto 0;font-size:4mm}.dress p{margin-top:1.8mm}.dots{display:flex;justify-content:center;gap:2mm;margin-top:2mm}.dots b{width:2.6mm;height:2.6mm;border-radius:50%}
.roll{width:144mm;margin:auto;padding-top:8mm}.mark{font:4.7mm italicWedding;color:#67785e}h2{font:10mm italicWedding;margin:1mm 0 3.4mm}.roll .rule{margin:2mm auto 4mm}.columns{display:grid;grid-template-columns:1fr 1fr;gap:7mm}
ol{list-style:none;padding:0;margin-top:2mm}li{font-size:4.55mm;line-height:5.55mm;white-space:nowrap}
</style><section><div class="inside"><p class="label">Together with our families</p><p class="intro">we invite you to share in the joy of our wedding celebration</p>
<h1>${data.names.groom} <span class="amp">&amp;</span> <i>${data.names.bride}</i></h1><div class="rule"></div>
<p class="label">${data.weekday}</p><p class="date">${data.date}</p>
<div class="venues"><div><h3>Ceremony</h3><p class="venue">${data.ceremony}</p><p class="detail">${data.ceremonyTime}</p></div>
<div><h3>Reception</h3><p class="venue">${data.reception}</p><p class="detail">${data.address}</p></div></div>
<div class="dress"><h3>Dress code</h3><p>${data.dressCode}</p><div class="dots">${['#F4BED2','#AEC6E6','#BED6A9','#D6C0E8'].map(c=>'<b style="background:'+c+'"></b>').join('')}</div></div></div></section>
<section><div class="roll"><p class="mark">D &amp; R</p><h2>Principal Sponsors</h2><div class="rule"></div><div class="columns">${sponsorColumn('Ninong',data.ninong)}${sponsorColumn('Ninang',data.ninang)}</div></div></section>`;
const browser = await chromium.launch({channel:'chrome',headless:true});
try {
  const page = await browser.newPage();
  await page.setContent(html);
  await page.evaluate(()=>document.fonts.ready);
  if(await page.locator('li').count()!==data.ninong.length+data.ninang.length) throw Error('Missing sponsor');
  await page.pdf({path:path.join(out,'Deo-Romalyn-A5-Landscape.pdf'),preferCSSPageSize:true,printBackground:true});
} finally { await browser.close(); }
