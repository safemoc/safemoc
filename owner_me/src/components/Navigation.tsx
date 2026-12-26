import { profile } from '../data/profile';
export function Navigation() {
  return <nav className="navigation hero-navigation" aria-label="主导航">
    <a className="brand" href="#top">{profile.name}</a>
    <div className="nav-links">
      <a href="#works">作品</a><a href="#projects">项目</a><a href="#posts">记录</a>
      <a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
    </div>
  </nav>;
}
