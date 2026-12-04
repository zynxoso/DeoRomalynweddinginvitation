import React from 'react';
import {AbsoluteFill, Img, Interactive, interpolate, Easing, staticFile, useCurrentFrame} from 'remotion';
import lettering from './lettering.json';

const smooth={extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.bezier(0.42,0,0.2,1)};
const asset=(file)=>staticFile(`assets/${file}`);

function Photograph({side,src,position}) {
  const frame=useCurrentFrame();
  const delay=side==='left'?8:24;
  return <Interactive.Div name={`${side} photograph`} style={{position:'absolute',left:side==='left'?116:1324,top:210,width:480,height:640,
    opacity:interpolate(frame,[delay,delay+90],[0,1],smooth),
    translate:`0 ${interpolate(frame,[delay,delay+100],[28,0],smooth)}px`}}>
    <div style={{position:'absolute',left:20,top:20,width:440,height:600,borderRadius:18,overflow:'hidden',background:'#F8F4EB',boxShadow:'0 16px 38px #3d55481a'}}>
      <Img src={asset(`photos/${src}`)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:position,
        scale:interpolate(frame,[0,510],[1,1.035],smooth)}}/>
    </div>
    <Img src={asset('frames/photo-frame.svg')} style={{position:'absolute',inset:0,width:480,height:640}}/>
  </Interactive.Div>;
}

function Names(){
  const frame=useCurrentFrame();
  return <Interactive.Div name="Names becoming D and R" style={{position:'absolute',inset:0,opacity:interpolate(frame,[120,174],[0,1],smooth)}}>
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{overflow:'visible'}}>
      {lettering.letters.map((g,i)=>{
        const end=lettering.finalPositions[g.char];
        const x=end?interpolate(frame,[255,330],[g.x,end.x],smooth):g.x;
        const y=end?interpolate(frame,[255,330],[g.y,end.y],smooth):g.y;
        const size=end?interpolate(frame,[255,330],[g.size,end.size],smooth):g.size;
        return <path key={i} d={g.path} fill={g.char==='&'?'#71836A':'#3D5548'} opacity={g.char==='&'?interpolate(frame,[240,265,310,340],[1,0,0,1],smooth):end?1:interpolate(frame,[240,274],[1,0],smooth)}
          transform={`translate(${x} ${y}) scale(${size/g.units} ${-size/g.units})`}/>;
      })}
    </svg>
  </Interactive.Div>;
}

export function WeddingMonogram(){
  const frame=useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor:'#FFFCF5'}}>
    <Img src={asset('backgrounds/ivory.svg')} style={{position:'absolute',inset:0,width:1920,height:1080}}/>
    <AbsoluteFill style={{opacity:interpolate(frame,[510,599],[1,0],smooth)}}>
      <Interactive.Div name="Upper left eucalyptus" style={{position:'absolute',left:100,top:120,width:190,height:360,rotate:'-24deg',opacity:interpolate(frame,[20,108],[0,0.8],smooth)}}><Img src={asset('florals/branch-eucalyptus.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></Interactive.Div>
      <Interactive.Div name="Upper right olive" style={{position:'absolute',left:1600,top:120,width:190,height:360,rotate:'24deg',opacity:interpolate(frame,[36,120],[0,0.8],smooth)}}><Img src={asset('florals/branch-olive.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/></Interactive.Div>
      <Photograph side="left" src="garden-bench.webp" position="53% 50%"/>
      <Photograph side="right" src="pine-road.webp" position="50% 50%"/>
      <Interactive.Div name="Left corner bouquet" style={{position:'absolute',left:96,top:646,width:555,height:343,transformOrigin:'50% 80%',
        opacity:interpolate(frame,[36,120],[0,1],smooth),scale:interpolate(frame,[36,120],[0.93,1],smooth),rotate:`${Math.sin(frame/70)*0.5}deg`}}>
        <Img src={asset('bouquets/bouquet-left.png')} style={{width:'100%',height:'100%'}}/>
      </Interactive.Div>
      <Interactive.Div name="Right corner bouquet" style={{position:'absolute',left:1269,top:646,width:555,height:343,transformOrigin:'50% 80%',
        opacity:interpolate(frame,[48,120],[0,1],smooth),scale:interpolate(frame,[48,120],[0.93,1],smooth),rotate:`${Math.sin(frame/70+1)*0.5}deg`}}>
        <Img src={asset('bouquets/bouquet-right.png')} style={{width:'100%',height:'100%'}}/>
      </Interactive.Div>
      <Interactive.Div name="Central floral sprig" style={{position:'absolute',left:908,top:138,width:104,height:175,rotate:'-8deg',opacity:interpolate(frame,[75,150],[0,0.85],smooth)}}>
        <Img src={asset('florals/sprig-ivory.png')} style={{width:'100%',height:'100%',objectFit:'contain'}}/>
      </Interactive.Div>
      <Names/>
      <Interactive.Div name="Fine line ornament" style={{position:'absolute',left:800,top:760,width:320,height:48,opacity:interpolate(frame,[150,190],[0,0.8],smooth)}}>
        <Img src={asset('frames/center-ornament.svg')} style={{width:'100%',height:'100%'}}/>
      </Interactive.Div>
    </AbsoluteFill>
  </AbsoluteFill>;
}
