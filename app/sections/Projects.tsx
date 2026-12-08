import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { PROJECT_CARDS, type ProjectCard } from '../data/content';
import { SECTIONS } from '../data/profile';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

const LINK =
  'group/link inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-soft transition-colors duration-200 hover:text-mist';

function Links({ card }: { card: ProjectCard }) {
  return (
    <p className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {card.caseStudy ? (
        <Link href={card.caseStudy} aria-label={`Case study: ${card.title}`} className={LINK}>
          Case study
          <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover/link:translate-x-1" />
        </Link>
      ) : null}
      {card.link ? (
        <a href={card.link} target="_blank" rel="noopener noreferrer" aria-label={`Live site: ${card.title}`} className={LINK}>
          Live site
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
          />
        </a>
      ) : null}
    </p>
  );
}

function FeaturedCard({ card, lead }: { card: ProjectCard; lead: boolean }) {
  return (
    // The cell itself stays put, covering the line colour under the grid; only its content fades in.
    <article className={`ed-card ed-lit group bg-ink ${lead ? 'sm:col-span-2' : ''}`}>
      <span aria-hidden="true" className="ed-draw ed-hairline absolute inset-x-0 top-0 h-px" />
      <Reveal className={`flex h-full flex-col ${lead ? 'lg:flex-row' : ''}`}>
        <div className={`relative overflow-hidden bg-mist/5 ${lead ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[22rem] lg:w-[58%]' : 'aspect-[16/10]'}`}>
          <Image
            src={card.image.src}
            alt={`${card.title} website`}
            fill
            sizes={lead ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 640px) 45vw, 100vw'}
            className="ed-shot object-cover"
            style={{ objectPosition: card.image.position }}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:p-6 lg:p-8">
          <p className="flex items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
            <span className="tabular-nums text-soft">{card.number}</span>
            <span className="truncate">{card.category}</span>
          </p>
          <h3 className={`font-semibold leading-[1.05] tracking-tight text-mist ${lead ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'}`}>
            {card.title}
          </h3>
          <p className="line-clamp-3 text-[15px] font-light leading-relaxed text-soft">{card.description}</p>
          {card.badges.length ? (
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-dim sm:text-[11px]">
              {card.badges.slice(0, 4).map((badge) => (
                <li key={badge}>{badge}</li>
              ))}
            </ul>
          ) : null}
          <div className="mt-auto border-t border-line pt-4">
            <Links card={card} />
          </div>
        </div>
      </Reveal>
    </article>
  );
}

export default function Projects() {
  const featured = PROJECT_CARDS.filter((card) => card.featured);
  const rest = PROJECT_CARDS.filter((card) => !card.featured);

  return (
    <section id="projects" aria-label="Projects" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[1]} note={`${PROJECT_CARDS.length} projects`} />

      {/* A hairline grid: the gaps between cards show the line colour underneath. */}
      <div className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2">
        {featured.map((card, index) => (
          <FeaturedCard key={card.title} card={card} lead={index === 0} />
        ))}
      </div>

      <h3 className="mt-14 font-mono text-[11px] uppercase tracking-[0.2em] text-dim sm:text-xs">More work</h3>
      <ul className="mt-4 border-t border-line">
        {rest.map((card) => (
          <Reveal
            as="li"
            key={card.title}
            className="ed-row group grid gap-x-6 gap-y-2 border-b border-line py-5 md:grid-cols-[3rem_minmax(0,1fr)_auto] md:items-center"
          >
            <span className="ed-row-mark font-mono text-[11px] tabular-nums tracking-[0.18em] text-dim">{card.number}</span>
            <div className="min-w-0">
              <p className="ed-row-title text-xl font-semibold tracking-tight text-mist sm:text-2xl">{card.title}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-dim sm:text-[11px]">
                {card.category}
              </p>
            </div>
            <Links card={card} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
