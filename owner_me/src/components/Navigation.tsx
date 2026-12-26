import { profile } from '../data/profile';
export function Navigation() {
  return <nav className="navigation container" aria-label="主导航"><a className="brand" href="#top">{profile.name}</a><div className="nav-links"><a href="#projects">项目</a><a href="#posts">博客</a><a href="#about">关于我</a><a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a></div></nav>;
}
