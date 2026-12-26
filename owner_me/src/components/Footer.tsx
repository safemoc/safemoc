import { profile } from '../data/profile';
export function Footer() {return <footer className="footer container"><span>© {new Date().getFullYear()} {profile.name}</span><div><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a><a href={'mailto:'+profile.email}>联系我</a></div></footer>;}
