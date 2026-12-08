import Contact from './sections/Contact';
import Experience from './sections/Experience';
import Footer from './sections/Footer';
import Overview from './sections/Overview';
import Projects from './sections/Projects';
import Services from './sections/Services';
import Stack from './sections/Stack';
import SiteNav from './shell/SiteNav';

export default function Home() {
  return (
    <>
      <SiteNav />
      <main id="content" className="bg-ink lg:pl-[17rem]" style={{ overflowX: 'clip' }}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-14">
          <Overview />
          <Projects />
          <Experience />
          <Stack />
          <Services />
          <Contact />
          <Footer />
        </div>
      </main>
    </>
  );
}
