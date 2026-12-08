'use client';

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import Image from 'next/image';
import { useRef, type CSSProperties } from 'react';
import FadeIn from '../components/FadeIn';
import LiveProjectButton from '../components/LiveProjectButton';
import { FEATURED, type FeaturedProject, type Shot } from '../data/content';
import { cardTargetScale } from '../lib/motion-math';

const ROUND = 'rounded-[40px] sm:rounded-[50px] md:rounded-[60px]';

function ShotFrame({ shot, alt, className, sizes }: { shot: Shot; alt: string; className: string; sizes: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[20px] bg-[#D7E2EA]/5 sm:rounded-[50px] md:rounded-[60px] ${className}`}>
      <Image
        src={shot.src}
        alt={alt}
        fill
        sizes={sizes}
        loading="lazy"
        className="object-cover"
        style={{ objectPosition: shot.position }}
      />
    </div>
  );
}

function Card({
  project,
  index,
  total,
  progress,
}: {
  project: FeaturedProject;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  const scale = useTransform(progress, [index / total, 1], [1, cardTargetScale(index, total)]);

  return (
    // The stylesheet works out each card's offset and height limit from these two numbers.
    <div className="project-slot" style={{ '--cards': total, '--i': index } as CSSProperties}>
      <motion.article
        className={`project-card relative flex flex-col gap-4 border-2 border-[#D7E2EA] bg-[#0C0C0C] p-4 pt-9 sm:gap-6 sm:p-6 sm:pt-8 md:p-8 ${ROUND}`}
        style={{ scale: reduced ? 1 : scale, transformOrigin: 'top center' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-2 sm:px-3">
          <div className="flex min-w-0 items-center gap-4 sm:gap-6">
            <span
              aria-hidden="true"
              className="font-black leading-none tabular-nums text-[#D7E2EA]"
              style={{ fontSize: 'clamp(2.5rem, 8vw, 110px)' }}
            >
              {project.number}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-light uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
                {project.category}
              </p>
              <h3
                className="font-medium uppercase leading-tight text-[#D7E2EA]"
                style={{ fontSize: 'clamp(1rem, 2.2vw, 2.1rem)' }}
              >
                {project.name}
              </h3>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 sm:gap-3">
            {project.caseStudy ? (
              <LiveProjectButton
                href={project.caseStudy}
                label="Case Study"
                ariaLabel={`Case study: ${project.name}`}
                internal
                compact
              />
            ) : null}
            <LiveProjectButton href={project.link} ariaLabel={`Live project: ${project.name}`} compact />
          </div>
        </div>

        {/* Phones: the main view on top at full width, the two smaller views side by side under it,
            so each screenshot keeps roughly its own shape. Wider screens: two stacked on the left, main on the right.
            The block has a preferred size but may shrink, so the card always fits a short screen. */}
        <div className="project-shots flex min-h-0 shrink flex-col gap-3 sm:flex-row sm:gap-4">
          <div className="project-shots-pair order-last flex min-h-0 flex-[1_1_0%] gap-3 sm:order-none sm:w-[40%] sm:flex-none sm:flex-col sm:gap-4">
            <ShotFrame
              shot={project.images[0]}
              alt={`${project.name}, first view`}
              className="min-h-0 min-w-0 flex-[1_1_0%] sm:flex-[13_1_0%]"
              sizes="(min-width: 1024px) 36vw, (min-width: 640px) 40vw, 45vw"
            />
            <ShotFrame
              shot={project.images[1]}
              alt={`${project.name}, second view`}
              className="min-h-0 min-w-0 flex-[1_1_0%] sm:flex-[18_1_0%]"
              sizes="(min-width: 1024px) 36vw, (min-width: 640px) 40vw, 45vw"
            />
          </div>
          <ShotFrame
            shot={project.images[2]}
            alt={`${project.name}, main view`}
            className="project-shots-main min-h-0 flex-[2_1_0%] sm:w-[60%] sm:flex-none"
            sizes="(min-width: 1024px) 54vw, (min-width: 640px) 60vw, 90vw"
          />
        </div>
      </motion.article>
    </div>
  );
}

export default function Projects() {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start start', 'end end'] });

  return (
    <section
      id="projects"
      className="relative z-10 -mt-10 rounded-t-[40px] bg-[#0C0C0C] px-5 pb-10 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 md:-mt-14 md:rounded-t-[60px] md:px-10 md:pt-32"
    >
      <FadeIn
        as="h2"
        y={40}
        className="hero-heading mb-12 text-center font-black uppercase leading-none tracking-tight sm:mb-16 md:mb-20"
        style={{ fontSize: 'clamp(3rem, 12vw, 160px)' }}
      >
        Projects
      </FadeIn>

      <div ref={listRef} className="mx-auto max-w-[1400px]">
        {FEATURED.map((project, index) => (
          <Card key={project.name} project={project} index={index} total={FEATURED.length} progress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
