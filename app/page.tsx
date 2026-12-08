import About from './sections/About';
import Hero from './sections/Hero';
import Marquee from './sections/Marquee';
import Services from './sections/Services';

export default function Home() {
  return (
    <main className="bg-[#0C0C0C]" style={{ overflowX: 'clip' }}>
      <Hero />
      <Marquee />
      <About />
      <Services />
    </main>
  );
}
