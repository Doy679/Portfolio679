import { SECTIONS } from './data/profile';
import Overview from './sections/Overview';
import SectionHeader from './shell/SectionHeader';
import SiteNav from './shell/SiteNav';

export default function Home() {
  return (
    <>
      <SiteNav />
      <main className="bg-ink lg:pl-[17rem]" style={{ overflowX: 'clip' }}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-14">
          <Overview />
          {/* The remaining sections are built next; for now each has its place and its number. */}
          {SECTIONS.slice(1).map((section) => (
            <section key={section.id} id={section.id} className="py-16">
              <SectionHeader section={section} note="In progress" />
              <div className="h-40" />
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
