import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { CASE_STUDIES, getCaseStudy, nextCaseStudy } from '../../data/case-studies';
import { FEATURED } from '../../data/content';
import Footer from '../../sections/Footer';
import SiteNav from '../../shell/SiteNav';

type Params = { params: Promise<{ slug: string }> };

// Only the case studies that exist are built; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return CASE_STUDIES.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return {};
  const { title, description, image } = study.project;
  const path = `/projects/${slug}`;
  return {
    title: `${title} Case Study`,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title: `${title} Case Study`,
      description,
      images: [{ url: image, alt: `${title} website` }],
    },
    twitter: { card: 'summary_large_image', title: `${title} Case Study`, description, images: [image] },
  };
}

const LABEL = 'font-mono text-[11px] uppercase tracking-[0.2em] sm:text-xs';

function Block({ number, heading, children }: { number: string; heading: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-10 gap-y-3 border-b border-mist/10 py-9 md:grid-cols-[14rem_minmax(0,1fr)] md:py-12">
      <h2 className={`${LABEL} pt-1.5 text-mist/55`}>
        <span className="tabular-nums">{number}</span> / {heading}
      </h2>
      <div className="max-w-[46rem] text-base font-light leading-relaxed text-mist/85 sm:text-lg">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  const { project } = study;
  const next = nextCaseStudy(slug);
  const position = CASE_STUDIES.findIndex((item) => item.slug === slug) + 1;
  // Featured projects have three prepared views; the rest have their one screenshot.
  const shots = FEATURED.find((card) => card.name === project.title)?.images;
  const main = shots ? shots[2] : { src: project.image, position: 'center top' };

  // The blocks are numbered in the order they appear, whichever of them a project has.
  const blocks: { heading: string; body: ReactNode }[] = [];
  if (project.problem) blocks.push({ heading: 'The problem', body: <p>{project.problem}</p> });
  if (project.solution || project.contributions?.length) {
    blocks.push({
      heading: 'What I built',
      body: (
        <>
          {project.solution ? <p>{project.solution}</p> : null}
          {project.contributions?.length ? (
            <ul className="mt-5 flex flex-col gap-2.5 text-[15px] text-mist/70 sm:text-base">
              {project.contributions.map((item) => (
                <li key={item} className="relative pl-5">
                  <span aria-hidden="true" className="absolute left-0 top-[0.75em] h-px w-2.5 bg-mist/40" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ),
    });
  }
  if (project.impact) blocks.push({ heading: 'The result', body: <p>{project.impact}</p> });

  return (
    <>
      <SiteNav home={false} current="projects" />
      <main className="min-h-svh bg-ink lg:pl-[17rem]" style={{ overflowX: 'clip' }}>
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-14">
          <div className="ed-name-box pb-10 pt-8 sm:pt-12 lg:pt-16">
            <p className={`ed-rise flex flex-wrap items-center justify-between gap-x-6 gap-y-3 ${LABEL} text-mist/50`}>
              <Link href="/#projects" className="group inline-flex items-center gap-2 text-mist/80 transition-colors duration-200 hover:text-mist">
                <ArrowLeft aria-hidden="true" className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
                02 / Projects
              </Link>
              <span className="tabular-nums">
                Case study {String(position).padStart(2, '0')} of {String(CASE_STUDIES.length).padStart(2, '0')}
              </span>
            </p>

            <h1
              className="ed-rise mt-8 font-semibold leading-[0.95] tracking-[-0.04em] text-mist [overflow-wrap:anywhere]"
              style={{ fontSize: 'clamp(2.4rem, 9.5cqw, 6.5rem)', '--d': '0.08s' } as React.CSSProperties}
            >
              {project.title}
            </h1>

            <div className="ed-rise mt-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6" style={{ '--d': '0.16s' } as React.CSSProperties}>
              <p className="max-w-[40rem] text-lg font-light leading-relaxed text-mist/75 sm:text-xl">{project.description}</p>
              {project.link ? (
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex h-12 shrink-0 items-center gap-3 bg-mist px-6 text-[15px] font-medium tracking-tight text-ink transition-colors duration-200 hover:bg-white"
                >
                  Visit live site
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </a>
              ) : null}
            </div>

            <ul className={`ed-rise mt-8 flex flex-wrap gap-2 ${LABEL} text-mist/70`} style={{ '--d': '0.22s' } as React.CSSProperties}>
              {project.category ? <li className="bg-mist px-3 py-1.5 font-medium text-ink">{project.category}</li> : null}
              {project.badges?.map((badge) => (
                <li key={badge} className="border border-mist/20 px-3 py-1.5">
                  {badge}
                </li>
              ))}
            </ul>
          </div>

          <figure className="ed-rise border border-mist/15" style={{ '--d': '0.28s' } as React.CSSProperties}>
            <div className="relative aspect-[16/10] overflow-hidden bg-mist/5">
              <Image
                src={main.src}
                alt={`${project.title} website`}
                fill
                priority
                sizes="(min-width: 1024px) 70vw, 94vw"
                className="object-cover"
                style={{ objectPosition: main.position ?? 'center top' }}
              />
            </div>
            <div aria-hidden="true" className="ed-hairline h-px" />
            <figcaption className={`flex items-center justify-between gap-3 px-4 py-2.5 ${LABEL} text-mist/50`}>
              <span className="shrink-0">Fig. 01 — Main view</span>
              <span className="truncate">{project.title}</span>
            </figcaption>
          </figure>

          {shots ? (
            <div className="grid grid-cols-2 gap-px border-x border-b border-mist/15 bg-mist/15">
              {shots.slice(0, 2).map((shot, index) => (
                <figure key={`${shot.src}-${index}`} className="bg-ink">
                  <div className="relative aspect-[16/10] overflow-hidden bg-mist/5">
                    <Image
                      src={shot.src}
                      alt={`${project.title}, view ${index + 2}`}
                      fill
                      sizes="(min-width: 1024px) 35vw, 47vw"
                      className="object-cover"
                      style={{ objectPosition: shot.position }}
                    />
                  </div>
                  <figcaption className={`px-4 py-2.5 ${LABEL} text-mist/50`}>Fig. {String(index + 2).padStart(2, '0')}</figcaption>
                </figure>
              ))}
            </div>
          ) : null}

          <div className="mt-6 border-t border-mist/10">
            {blocks.map((block, index) => (
              <Block key={block.heading} number={String(index + 1).padStart(2, '0')} heading={block.heading}>
                {block.body}
              </Block>
            ))}
          </div>

          <div className="grid gap-px border-b border-mist/10 bg-mist/10 sm:grid-cols-2">
            <Link href="/#contact" className="group flex flex-col gap-3 bg-ink py-9 sm:pr-8">
              <span className={`${LABEL} text-mist/50`}>Have something similar in mind?</span>
              <span className="inline-flex items-center gap-3 text-2xl font-semibold tracking-tight text-mist sm:text-3xl">
                Get in touch
                <ArrowRight aria-hidden="true" className="size-5 transition-transform duration-200 group-hover:translate-x-1.5" />
              </span>
            </Link>
            {next && next.slug !== slug ? (
              <Link href={`/projects/${next.slug}`} className="group flex flex-col gap-3 bg-ink py-9 sm:items-end sm:pl-8 sm:text-right">
                <span className={`${LABEL} text-mist/50`}>Next case study</span>
                <span className="inline-flex items-center gap-3 text-2xl font-semibold tracking-tight text-mist sm:text-3xl">
                  {next.project.title}
                  <ArrowRight aria-hidden="true" className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1.5" />
                </span>
              </Link>
            ) : null}
          </div>

          <Footer topHref="/" />
        </div>
      </main>
    </>
  );
}
