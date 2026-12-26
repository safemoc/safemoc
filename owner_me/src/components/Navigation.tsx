import { useEffect, useRef } from 'react';
import { profile } from '../data/profile';
import brandPortrait from '../../assets/images/safemoc-brand-portrait.webp';
export function Navigation() {
  const links=useRef<HTMLDetailsElement>(null);
  useEffect(()=>{
    const dismiss=(event:PointerEvent)=>{if(links.current?.open&&!links.current.contains(event.target as Node))links.current.open=false};
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&links.current?.open){links.current.open=false;links.current.querySelector('summary')?.focus()}};
    document.addEventListener('pointerdown',dismiss);
    document.addEventListener('keydown',escape);
    return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape)};
  },[]);
  return <nav className="navigation hero-navigation" aria-label="主导航">
    <a className="brand brand-emblem" href="#top"><img src={brandPortrait} alt="" aria-hidden="true"/><span>{profile.name}</span></a>
    <div className="nav-links">
      <a href="#works">作品</a><a href="#projects">项目</a><a href="#posts">记录</a>
    </div>
    <details className="related-links" ref={links}>
      <summary>相关链接</summary>
      <div className="related-menu"><a href={profile.github} target="_blank" rel="noreferrer" onClick={()=>{if(links.current)links.current.open=false}}>GitHub <span aria-hidden="true">↗</span></a></div>
    </details>
  </nav>;
}
