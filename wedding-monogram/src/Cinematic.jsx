import React from 'react';
import {AbsoluteFill,Img,Interactive,interpolate,interpolateColors,Easing,staticFile,useCurrentFrame} from 'remotion';
import lettering from './lettering-v2.json';
import arcs from './arcs-v2.json';
const ease={extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(.22,.72,.22,1)};
const asset=n=>staticFile(`assets/${n}`);

// Each independently reusable botanical remains a transparent PNG layer.
export const botanicals=[
  {name:'branch-olive',x:-140,y:390,w:490,h:900,r:-29,delay:0,depth:0.6},
  {name:'branch-eucalyptus',x:170,y:620,w:600,h:650,r:65,delay:9,depth:0.9},
  {name:'sprig-ivory',x:222,y:400,w:290,h:570,r:-24,delay:18,depth:0.8},
  {name:'sprig-lavender',x:350,y:625,w:300,h:540,r:39,delay:12,depth:0.7},
  {name:'flower-yellow',x:-80,y:740,w:340,h:310,r:-24,delay:30,depth:1.1},
  {name:'flower-lavender',x:380,y:832,w:290,h:220,r:17,delay:38,depth:0.9},
  {name:'flower-peach',x:208,y:880,w:380,h:350,r:8,delay:34,depth:1.2},
  {name:'flower-blush',x:2,y:765,w:450,h:430,r:-17,delay:40,depth:1.3},
  {name:'branch-eucalyptus',x:1470,y:-290,w:460,h:760,r:33,delay:12,depth:0.5},
  {name:'branch-olive',x:1400,y:20,w:500,h:650,r:52,delay:18,depth:0.7},
  {name:'sprig-lavender',x:1440,y:-65,w:260,h:470,r:-45,delay:28,depth:0.6},
  {name:'sprig-ivory',x:1690,y:80,w:280,h:430,r:26,delay:30,depth:0.8},
  {name:'flower-peach',x:1630,y:-95,w:370,h:330,r:18,delay:35,depth:0.9},
  {name:'flower-lavender',x:1500,y:12,w:255,h:220,r:-20,delay:40,depth:0.9},
];

function FloralArt(){
  const f=useCurrentFrame();
  return <AbsoluteFill>
    {botanicals.map((b,i)=><Interactive.Div key={i} name={`${b.name} ${i+1}`} style={{position:'absolute',left:b.x,top:b.y,width:b.w,height:b.h,
      opacity:interpolate(f,[195+b.delay,263+b.delay,500,554],[0,1,1,0],ease),
      translate:`0 ${interpolate(f,[195+b.delay,280+b.delay],[70*b.depth,0],ease)}px`,
      rotate:`${b.r+Math.sin(f/84+i)*0.65*b.depth}deg`,
      scale:interpolate(f,[200,500],[.96,1.025],ease),transformOrigin:'50% 80%'}}>
      <Img src={asset(`florals/${b.name}.png`)} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
    </Interactive.Div>)}
  </AbsoluteFill>;
}

function LivingLettering(){
  const f=useCurrentFrame();
  const morph=interpolate(f,[219,313,511,580],[0,1,1,0],ease);
  const color=interpolateColors(morph,[0,1],['#FFFCF3','#344D40']);
  return <Interactive.Div name="Italic names becoming intertwined monogram" style={{position:'absolute',inset:0}}>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {lettering.letters.map((g,i)=>{const target=lettering.targets[g.char];
        const x=target?g.x+(target.x-g.x)*morph:g.x;
        const y=target?g.y+(target.y-g.y)*morph:g.y;
        const size=target?g.size+(target.size-g.size)*morph:g.size;
        const opacity=target?(g.char==='&'?interpolate(f,[209,240,295,325,510,537,568,590],[1,0,0,1,1,0,0,1],ease):1):interpolate(f,[209,246,548,590],[1,0,0,1],ease);
        return <path key={i} d={g.path} fill={g.char==='&'?interpolateColors(morph,[0,1],['#FFFCF3','#A78B5A']):color} opacity={opacity}
          transform={`translate(${x} ${y}) scale(${size/g.units} ${-size/g.units})`}/>;
      })}
    </svg>
  </Interactive.Div>;
}

export function CinematicMonogram(){
  const f=useCurrentFrame();
  const paper=interpolate(f,[184,258,510,575],[0,1,1,0],ease);
  // The cosine returns to precisely the same crop at frame 599.
  const drift=(1-Math.cos(2*Math.PI*f/599))/2;
  return <AbsoluteFill style={{backgroundColor:'#F1F0E3',overflow:'hidden'}}>
    <Img src={asset('v2/photos/garden-bench.jpg')} style={{position:'absolute',inset:0,width:1920,height:1080,objectFit:'cover',objectPosition:'50% 35%',scale:1+drift*.045}}/>
    <Interactive.Div name="Second full-screen photograph" style={{position:'absolute',inset:0,opacity:interpolate(f,[111,155,200,235],[0,1,1,0],ease)}}>
      <Img src={asset('v2/photos/pine-road.jpg')} style={{width:1920,height:1080,objectFit:'cover',objectPosition:'50% 50%',scale:interpolate(f,[111,235],[1.035,1],ease)}}/>
    </Interactive.Div>
    <Img src={asset('v2/backgrounds/photo-shade.svg')} style={{position:'absolute',inset:0,width:1920,height:1080}}/>
    <Interactive.Div name="Textured garden paper reveal" style={{position:'absolute',inset:0,opacity:paper}}>
      <Img src={asset('v2/backgrounds/garden-paper.png')} style={{width:1920,height:1080}}/>
    </Interactive.Div>
    <Interactive.Div name="Faint botanical paper impression" style={{position:'absolute',left:1220,top:290,width:590,height:880,rotate:'-31deg',opacity:paper*.085}}>
      <Img src={asset('florals/branch-olive.png')} style={{width:'100%',height:'100%',objectFit:'contain',filter:'grayscale(1)'}}/>
    </Interactive.Div>
    <Interactive.Div name="Drawn gold oval" style={{position:'absolute',inset:0,opacity:interpolate(f,[232,285,505,549],[0,.8,.8,0],ease)}}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">{arcs.map((d,i)=><path key={d} d={d} pathLength="1" fill="none" stroke="#B79C6B" strokeWidth={i?1.1:1.5} strokeDasharray="1" strokeDashoffset={interpolate(f,[238+i*20,342+i*20],[1,0],ease)}/>)}</svg>
    </Interactive.Div>
    <FloralArt/>
    <Interactive.Div name="Fine gold ribbon" style={{position:'absolute',inset:0,opacity:interpolate(f,[290,355,500,545],[0,.75,.75,0],ease)}}>
      <Img src={asset('v2/ornaments/fine-ribbon.svg')} style={{width:1920,height:1080}}/>
    </Interactive.Div>
    <LivingLettering/>
  </AbsoluteFill>;
}
