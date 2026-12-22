import type { Metadata } from 'next';
import Nav from '../components/classic/Nav';
import Hero from '../components/classic/Hero';
import About from '../components/classic/About';
import Experience from '../components/classic/Experience';
import Work from '../components/classic/Work';
import Contact from '../components/classic/Contact';
import './ink.css';

export const metadata: Metadata = {
  alternates: { canonical: 'https://carlosrojas.me/' },
  title: 'Carlos Rojas | Electrical & Computer Engineering',
  description:
    'UT Austin ECE student. Experience at Debatable and Amazon Photos, engineering writeups, projects and résumé.',
  openGraph: { title: 'Carlos Rojas', description: 'Electrical and computer engineering at UT Austin. Projects, engineering reports and experience.', url: '/', images: ['/og.jpg'] },
};

export default function ClassicHome() {
  return (
    <div className="classic" id="home">
      <div className="ink-page">
        <a className="skip-link" href="#work">
          Skip to projects
        </a>
        <Nav />
        <main>
          <Hero />
          <Experience />
          <Work />
          <About />
        </main>
        <Contact />
      </div>
    </div>
  );
}
