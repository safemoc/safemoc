import { PortfolioList, type PortfolioItem } from './PortfolioList';
const works:PortfolioItem[]=[];
export function Works() {
  return <section id="works" className="content-section">
    <div className="section-title"><h2>个人作品</h2></div>
    <PortfolioList items={works} empty="作品展示待更新。"/>
  </section>;
}
