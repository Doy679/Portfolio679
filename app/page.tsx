import About from './sections/About';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import Hero from './sections/Hero';
import Marquee from './sections/Marquee';
import Projects from './sections/Projects';
import Services from './sections/Services';

export default function Home() {
  return (
    <>
      <main className="bg-[#0C0C0C]" style={{ overflowX: 'clip' }}>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
