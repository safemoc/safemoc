import { projects } from '../data/profile';
import { PortfolioList } from './PortfolioList';
export function Projects() {
  return <section id="projects" className="content-section">
    <div className="section-title"><h2>个人项目</h2></div>
    <PortfolioList items={projects}/>
  </section>;
}
