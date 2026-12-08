import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { CSSProperties } from 'react';
import { RESUME_HREF } from '../data/content';
import { PROFILE, SECTIONS } from '../data/profile';
import PortraitFrame from './PortraitFrame';

const delay = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties;

export default function Overview() {
  const { nameParts } = PROFILE;
  return (
    <section
      id="overview"
      aria-labelledby="overview-title"
      className="grid gap-x-14 gap-y-16 pb-16 pt-10 sm:pt-14 lg:min-h-svh lg:content-center lg:py-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:items-end 2xl:grid-cols-[minmax(0,1fr)_minmax(0,27.5rem)]"
    >
      <div className="ed-name-box min-w-0">
        <p className="ed-rise font-mono text-[11px] uppercase tracking-[0.2em] text-mist/50 sm:text-xs" style={delay(0)}>
          <span className="text-mist/80">{SECTIONS[0].number} / Overview</span>
          <span aria-hidden="true" className="mx-3">
            ·
          </span>
          {PROFILE.location}
        </p>

        <h1
          id="overview-title"
          aria-label={PROFILE.name}
          className="ed-name ed-rise mt-6 font-semibold leading-[0.9] tracking-[-0.045em] text-mist"
          style={delay(0.08)}
        >
          <span aria-hidden="true" className="block">
            {nameParts.strong}
            <span className="text-mist/30">{nameParts.soft}</span>
          </span>
          <span aria-hidden="true" className="block">
            {nameParts.last}
          </span>
        </h1>

        <p
          className="ed-rise mt-8 text-xl font-medium leading-snug tracking-tight text-mist sm:text-2xl"
          style={delay(0.16)}
        >
          {PROFILE.role}.
        </p>
        <p
          className="ed-rise mt-4 max-w-[34rem] border-l border-mist/25 pl-4 text-base font-light leading-relaxed text-mist/70 sm:text-lg"
          style={delay(0.22)}
        >
          {PROFILE.tagline}
        </p>

        <div className="ed-rise mt-9 flex flex-wrap gap-3" style={delay(0.3)}>
          <a
            href="#contact"
            className="group inline-flex h-12 items-center gap-3 bg-mist px-6 text-[15px] font-medium tracking-tight text-ink transition-colors duration-200 hover:bg-white"
          >
            Get in touch
            <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
          </a>
          <a
            href={RESUME_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex h-12 items-center gap-3 border border-mist/25 px-6 text-[15px] font-medium tracking-tight text-mist transition-colors duration-200 hover:border-mist/70"
          >
            Resume
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <ul
          aria-label="Main tools"
          className="ed-rise mt-10 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-mist/45 sm:text-xs"
          style={delay(0.38)}
        >
          {PROFILE.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {/* The side padding leaves room for the corner marks, which sit just outside the frame. */}
      <div className="ed-rise mx-auto w-full max-w-[26rem] px-2.5 xl:mx-0 xl:max-w-none xl:px-0 xl:pr-2.5" style={delay(0.2)}>
        <PortraitFrame />
      </div>
    </section>
  );
}
