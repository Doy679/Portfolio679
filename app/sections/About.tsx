import Image from 'next/image';
import AnimatedText from '../components/AnimatedText';
import ContactButton from '../components/ContactButton';
import FadeIn from '../components/FadeIn';
import LiveProjectButton from '../components/LiveProjectButton';
import { ABOUT_TEXT, RESUME_HREF } from '../data/content';
import AboutBackdrop from './AboutBackdrop';

const DECOR = [
  {
    src: '/decor/moon.png',
    width: 714,
    height: 714,
    className: 'top-[4%] left-[1%] sm:left-[2%] md:left-[4%] w-[120px] sm:w-[160px] md:w-[210px]',
    delay: 0.1,
    x: -80,
  },
  {
    src: '/decor/shape.png',
    width: 420,
    height: 446,
    className: 'bottom-[8%] left-[3%] sm:left-[6%] md:left-[10%] w-[100px] sm:w-[140px] md:w-[180px]',
    delay: 0.25,
    x: -80,
  },
  {
    src: '/decor/lego.png',
    width: 708,
    height: 862,
    className: 'top-[4%] right-[1%] sm:right-[2%] md:right-[4%] w-[120px] sm:w-[160px] md:w-[210px]',
    delay: 0.15,
    x: 80,
  },
  {
    src: '/decor/group.png',
    width: 688,
    height: 676,
    className: 'bottom-[8%] right-[3%] sm:right-[6%] md:right-[10%] w-[130px] sm:w-[170px] md:w-[220px]',
    delay: 0.3,
    x: 80,
  },
];

export default function About() {
  return (
    <section
      id="about"
      // Below xl the corner art would sit on top of the text, so the section grows
      // enough padding to keep the corners clear.
      className="relative flex min-h-screen items-center justify-center px-5 pb-52 pt-40 sm:px-8 sm:pb-64 sm:pt-52 md:px-10 md:pb-80 md:pt-64 xl:py-24"
      style={{ overflowX: 'clip' }}
    >
      <AboutBackdrop />
      {DECOR.map((item, index) => (
        <FadeIn
          key={item.src}
          aria-hidden
          delay={item.delay}
          x={item.x}
          y={0}
          duration={0.9}
          className={`pointer-events-none absolute ${item.className}`}
        >
          <Image
            src={item.src}
            alt=""
            width={item.width}
            height={item.height}
            className="about-float h-auto w-full"
            style={{ animationDuration: `${6 + index * 1.3}s`, animationDelay: `${index * -1.7}s` }}
          />
        </FadeIn>
      ))}

      <div className="relative flex flex-col items-center gap-16 sm:gap-20 md:gap-24">
        <div className="flex flex-col items-center gap-10 sm:gap-14 md:gap-16">
          <FadeIn
            as="h2"
            delay={0}
            y={40}
            className="hero-heading text-center font-black uppercase leading-none tracking-tight"
            style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
          >
            About me
          </FadeIn>
          <AnimatedText
            text={ABOUT_TEXT}
            className="max-w-[560px] text-center font-medium leading-relaxed text-[#D7E2EA]"
            style={{ fontSize: 'clamp(1rem, 2vw, 1.35rem)' }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <ContactButton />
          <LiveProjectButton href={RESUME_HREF} label="Resume" />
        </div>
      </div>
    </section>
  );
}
