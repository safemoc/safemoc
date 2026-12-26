import { projects } from '../data/profile';
export function Projects() {
  return <section id="projects" className="content-section"><div className="section-title"><h2>个人项目</h2></div><div className="project-list">{projects.map(project => <a className="project-item" key={project.title} href={project.url} target="_blank" rel="noreferrer"><div><h3>{project.title}</h3><p>{project.description}</p></div><span aria-hidden="true">↗</span></a>)}</div></section>;
}
