import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ContactButton from '../../components/ContactButton';
import LiveProjectButton from '../../components/LiveProjectButton';
import { CASE_STUDIES, getCaseStudy, nextCaseStudy } from '../../data/case-studies';
import { FEATURED } from '../../data/content';
import Footer from '../../sections/Footer';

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

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-[#D7E2EA]/15 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] md:gap-10 md:py-12">
      <h2 className="text-sm font-medium uppercase tracking-widest text-[#D7E2EA]/60 md:text-base">{heading}</h2>
      <div className="text-base font-light leading-relaxed text-[#D7E2EA] sm:text-lg md:text-xl">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) notFound();
  const { project } = study;
  const next = nextCaseStudy(slug);
  // Featured projects have three prepared views; the rest have their one screenshot.
  const shots = FEATURED.find((card) => card.name === project.title)?.images;
  const main = shots ? shots[2] : { src: project.image, position: 'center top' };

  return (
    <>
      <main id="home" className="min-h-svh bg-[#0C0C0C] px-5 pb-16 pt-6 sm:px-8 md:px-10 md:pt-8" style={{ overflowX: 'clip' }}>
        <div className="mx-auto max-w-[1100px]">
          <Link
            href="/#projects"
            className="inline-block py-2 text-sm font-medium uppercase tracking-wider text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70 md:text-base"
          >
            <span aria-hidden="true">← </span>Back to projects
          </Link>

          <header className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 md:mt-12">
            <h1
              className="hero-heading min-w-0 max-w-full font-black uppercase leading-[0.95] tracking-tight [overflow-wrap:anywhere]"
              style={{ fontSize: 'clamp(2.1rem, 7vw, 5.5rem)' }}
            >
              {project.title}
            </h1>
            {project.link ? <LiveProjectButton href={project.link} /> : null}
          </header>

          <ul className="mt-6 flex flex-wrap gap-2 text-xs uppercase tracking-widest text-[#D7E2EA]/80 sm:text-sm">
            {project.category ? (
              <li className="rounded-full bg-[#D7E2EA] px-3 py-1.5 font-medium text-[#0C0C0C]">{project.category}</li>
            ) : null}
            {project.badges?.map((badge) => (
              <li key={badge} className="rounded-full border border-[#D7E2EA]/30 px-3 py-1.5">
                {badge}
              </li>
            ))}
          </ul>

          <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-[20px] bg-[#D7E2EA]/5 sm:rounded-[32px] md:mt-10 md:rounded-[40px]">
            <Image
              src={main.src}
              alt={`${project.title} website`}
              fill
              priority
              sizes="(min-width: 1180px) 1100px, 94vw"
              className="object-cover"
              style={{ objectPosition: main.position ?? 'center top' }}
            />
          </div>
          {shots ? (
            <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4">
              {shots.slice(0, 2).map((shot, index) => (
                <div
                  key={`${shot.src}-${index}`}
                  className="relative aspect-[16/10] overflow-hidden rounded-[16px] bg-[#D7E2EA]/5 sm:rounded-[24px] md:rounded-[32px]"
                >
                  <Image
                    src={shot.src}
                    alt={`${project.title}, view ${index + 2}`}
                    fill
                    sizes="(min-width: 1180px) 542px, 46vw"
                    className="object-cover"
                    style={{ objectPosition: shot.position }}
                  />
                </div>
              ))}
            </div>
          ) : null}

          <p className="mt-10 max-w-3xl text-lg font-light leading-relaxed text-[#D7E2EA] sm:text-xl md:mt-14 md:text-2xl">
            {project.description}
          </p>

          <div className="mt-10 md:mt-14">
            {project.problem ? <Section heading="The Problem">{project.problem}</Section> : null}
            {project.solution || project.contributions?.length ? (
              <Section heading="What I Built">
                {project.solution ? <p>{project.solution}</p> : null}
                {project.contributions?.length ? (
                  <ul className="mt-5 list-disc space-y-2 pl-5 marker:text-[#D7E2EA]/50">
                    {project.contributions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </Section>
            ) : null}
            {project.impact ? <Section heading="The Result">{project.impact}</Section> : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 border-t border-[#D7E2EA]/15 pt-10">
            <ContactButton href="/#contact" />
            {next && next.slug !== slug ? (
              <Link
                href={`/projects/${next.slug}`}
                className="group text-right text-[#D7E2EA] transition-opacity duration-200 hover:opacity-70"
              >
                <span className="block text-xs uppercase tracking-widest text-[#D7E2EA]/60 sm:text-sm">Next project</span>
                <span className="text-lg font-medium uppercase sm:text-2xl">
                  {next.project.title} <span aria-hidden="true">→</span>
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
