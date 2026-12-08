import ContactButton from '../components/ContactButton';
import FadeIn from '../components/FadeIn';
import { NAV, TAGLINE } from '../data/content';
import LivingPortrait from '../portrait/LivingPortrait';

export default function Hero() {
  return (
    <section id="home" className="hero relative flex h-screen flex-col" style={{ overflowX: 'clip' }}>
      <FadeIn as="nav" delay={0} y={-20} aria-label="Main" className="relative z-20 flex justify-between px-6 pt-6 md:px-10 md:pt-8">
        {NAV.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-sm font-medium uppercase tracking-wider text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 md:text-lg lg:text-[1.4rem]"
          >
            {item.label}
          </a>
        ))}
      </FadeIn>

      <div className="overflow-hidden">
        <FadeIn
          as="h1"
          delay={0.15}
          y={40}
          className="hero-heading mt-6 w-full whitespace-nowrap text-center text-[14vw] font-black uppercase leading-none tracking-tight sm:mt-4 sm:text-[15vw] md:-mt-5 md:text-[16vw] lg:text-[17.5vw]"
        >
          Hi, i&apos;m Ron
        </FadeIn>
      </div>

      <div className="pointer-events-none relative z-20 mt-auto flex items-end justify-between gap-4 px-6 *:pointer-events-auto pb-7 sm:pb-8 md:px-10 md:pb-10">
        <FadeIn
          as="p"
          delay={0.35}
          y={20}
          className="max-w-[160px] font-light uppercase leading-snug tracking-wide text-[#D7E2EA] sm:max-w-[220px] md:max-w-[260px]"
          style={{ fontSize: 'clamp(0.75rem, 1.4vw, 1.5rem)' }}
        >
          {TAGLINE}
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton />
        </FadeIn>
      </div>

      <div className="hero-portrait absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2">
        <FadeIn delay={0.6} y={30}>
          <LivingPortrait alt="Portrait of Rondether Gonzales" />
        </FadeIn>
      </div>
    </section>
  );
}
