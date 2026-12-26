import { HeroFilm } from './components/HeroFilm';
import { Projects } from './components/Projects';
import { Posts } from './components/Posts';
import { Footer } from './components/Footer';
import { Works } from './components/Works';

export function App() {
  return <div id="top">
    <HeroFilm>
      <div className="container portfolio-columns" id="portfolio">
        <Works/><Projects/>
      </div>
    </HeroFilm>
    <main className="container" id="site-content"><Posts/></main>
    <Footer/>
  </div>;
}
