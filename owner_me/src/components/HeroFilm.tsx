import { useEffect, useRef, useState, type ReactNode } from 'react';
import warm from '../../assets/images/coast-warm-panorama.webp';
import blue from '../../assets/images/coast-blue-panorama.webp';
import warmExtension from '../../assets/images/coast-warm-extension.webp';
import blueExtension from '../../assets/images/coast-blue-extension.webp';
import warmPoster from '../../assets/images/coast-warm-dusk.png';
import { profile } from '../data/profile';
import { Navigation } from './Navigation';
import { sectionProgress, sceneFrame, settleScrollProgress, EXIT_END } from '../lib/heroTimeline';
import walkingPose from '../../assets/character/pose-0.webp';
function loadImage(src:string):Promise<HTMLImageElement>{
  return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});
}
export function HeroFilm({children}:{children:ReactNode}) {
  const section=useRef<HTMLElement>(null), stage=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    const el=section.current!, panel=stage.current!, cnv=canvas.current!;
    const ctx=cnv.getContext('2d',{alpha:false});
    if(!ctx)return;
    let destroyed=false,scheduled=0,loaded:HTMLImageElement[]|undefined,lastKey='';
    let visualProgress:number|undefined, previousTime=0;
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    function render(now:number){
      scheduled=0;
      if(destroyed||!loaded||!ctx)return;
      const W=panel.clientWidth,H=panel.clientHeight;
      if(!W||!H)return;
      const bounds=el.getBoundingClientRect();
      const target=media.matches?0:sectionProgress(-bounds.top,bounds.height,H);
      // At the exact layout anchors the sticky section must exit immediately.
      // Inside it, scroll events only set a destination: the finite visual
      // motion is rate-limited and stops completely when that position is met.
      const dt=previousTime ? now-previousTime : 16.7;
      previousTime=now;
      const p=visualProgress=visualProgress===undefined||media.matches||target===0||target>=EXIT_END
        ? target : settleScrollProgress(visualProgress,target,dt);
      panel.dataset.targetProgress=String(target);
      panel.dataset.visualProgress=String(p);
      if(p!==target)schedule();
      const chH=H*.61,chW=chH*(444/388);
      const state=sceneFrame(p,W,chW);
      const dpr=Math.min(devicePixelRatio||1,2);
      const key=[state.frame,state.alpha,state.x,W,H,dpr].join(':');
      if(key===lastKey)return;
      lastKey=key;
      if(cnv.width!==Math.round(W*dpr)||cnv.height!==Math.round(H*dpr)){
        cnv.width=Math.round(W*dpr);cnv.height=Math.round(H*dpr);
      }
      ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.imageSmoothingEnabled=true;
      const [warmImg,blueImg,warmMore,blueMore]=loaded;
      // Scale uniformly using the stage height. The virtual camera travels
      // exactly half the viewport; the source is naturally extended as needed.
      function drawTheme(base:HTMLImageElement,extra:HTMLImageElement,opacity:number){
        if(!ctx)return;
        ctx.globalAlpha=opacity;
        const scale=H/base.naturalHeight;
        const baseW=base.naturalWidth*scale;
        const extraW=extra.naturalWidth*scale;
        const start=-state.pan;
        ctx.drawImage(base,start,0,baseW,H);
        let x=start+baseW,flip=true;
        // Wide/ultrawide fallback uses the empty continuation plate, never
        // repeating lamps, islands or people. Mirroring keeps the edge seamless.
        while(x<W){
          ctx.save();
          if(flip){ctx.translate(x+extraW,0);ctx.scale(-1,1);ctx.drawImage(extra,0,0,extraW,H);}
          else ctx.drawImage(extra,x,0,extraW,H);
          ctx.restore();x+=extraW;flip=!flip;
        }
        ctx.globalAlpha=1;
      }
      drawTheme(warmImg,warmMore,1);
      if(state.duskMix>0)drawTheme(blueImg,blueMore,state.duskMix);
      if(!media.matches&&state.x<W&&state.x+chW>0){
        const sprite=loaded[4];
        // The fixed original 444 × 388 pose retains its natural scale.
        // No independent sprite substitutions can cause limb or color jumps.
        ctx.drawImage(sprite,state.x,H-chH+state.bob,chW,chH+4);
      }
      panel.style.opacity=String(state.alpha);
      panel.dataset.frame=String(state.frame);panel.dataset.phase=state.phase;
      panel.dataset.pan=String(Math.round(state.pan));panel.dataset.mix=String(state.duskMix);
      panel.dataset.charX=String(Math.round(state.x));panel.dataset.charWidth=String(Math.round(chW));
      panel.dataset.gesture=state.gesture; panel.dataset.pose=String(state.pose);
    }
    const schedule=()=>{if(!scheduled&&!destroyed)scheduled=requestAnimationFrame(render);};
    Promise.all([warm,blue,warmExtension,blueExtension,walkingPose].map(loadImage)).then(images=>{
      if(destroyed)return;loaded=images;setReady(true);schedule();
    }).catch(()=>{if(!destroyed)setReady(false)});
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
    media.addEventListener('change',schedule);
    const observer=new ResizeObserver(schedule);observer.observe(panel);observer.observe(el);
    return ()=>{destroyed=true;if(scheduled)cancelAnimationFrame(scheduled);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);media.removeEventListener('change',schedule);observer.disconnect()};
  },[]);
  return <section className="film-section" ref={section} aria-label="海边黄昏至蓝调滚动场景">
    <div className="film-sticky">
      <div className="film-stage" ref={stage} data-ready={ready}>
        {!ready&&<img className="film-poster" src={warmPoster} alt="黄昏海边街景"/>}
        <canvas ref={canvas} aria-label="随滚动黄昏变蓝调，红发女孩从左向右走" style={{visibility:ready?'visible':'hidden'}} />
        <Navigation/>
      </div>
    </div>
      <div className="film-intro" id="about"><span className="film-wordmark">{profile.name}</span><p>{profile.tagline}</p>
      </div>
    {children}
  </section>;
}
