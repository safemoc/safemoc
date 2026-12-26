export type PortfolioItem = { title:string; description:string; url:string };
export function PortfolioList({items,empty}:{items:readonly PortfolioItem[];empty?:string}) {
  if (!items.length) return <p className="section-placeholder">{empty}</p>;
  return <div className="project-list">{items.map(item=>
    <a className="project-item" key={item.url} href={item.url} target="_blank" rel="noreferrer" title={item.description}>
      <h3>{item.title}</h3><p>{item.description}</p>
    </a>)}</div>;
}
