'use client';

import {
  ArrowUpRight,
  Code,
  Database,
  MonitorSmartphone,
  PenTool,
  Server,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';
import { SERVICES } from '../data/content';
import { SECTIONS } from '../data/profile';
import { toggleOpen } from '../lib/shell-math';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

// In the same order as SERVICES.
const ICONS: LucideIcon[] = [Code, MonitorSmartphone, PenTool, Sparkles, Database, Server];

const LABEL = 'font-mono text-[11px] uppercase tracking-[0.18em]';

/**
 * Each card has two faces. The scope face is the real content: number, name,
 * three points and a link to the contact form. A decorative poster face
 * (large icon, large name) sits on top of it and gives way on hover, on tap
 * where there is no hover, and on keyboard focus. See `.ed-service*` in
 * globals.css.
 */
export default function Services() {
  const [open, setOpen] = useState<string | null>(null);

  function tap(name: string) {
    // With a mouse the card already turns over on hover; a click belongs to the link.
    if (window.matchMedia('(hover: hover)').matches) return;
    setOpen((current) => toggleOpen(current, name));
  }

  return (
    <section id="services" aria-label="Services" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[4]} note="What I can take on" />
      <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((service, index) => {
          const Icon = ICONS[index % ICONS.length];
          return (
            <li
              key={service.name}
              data-open={open === service.name ? '' : undefined}
              onClick={() => tap(service.name)}
              className="ed-service ed-lit bg-ink"
            >
              <span aria-hidden="true" className="ed-draw ed-hairline absolute inset-x-0 top-0 h-px" />
              <Reveal delay={(index % 3) * 0.06} className="relative h-full">
                <div className="ed-service-scope flex h-full flex-col p-6 sm:p-7">
                  <p className={`${LABEL} text-(--svc-faint)`}>Service {service.number}</p>
                  <h3 className="mt-3.5 text-xl font-semibold leading-tight tracking-tight text-(--svc-strong)">
                    {service.name}
                  </h3>
                  <ul className="mt-5 space-y-2.5 border-t border-(--svc-rule) pt-5">
                    {service.points.map((point) => (
                      <li key={point} className="flex gap-3 text-[15px] leading-snug text-(--svc-text)">
                        <span aria-hidden="true" className="mt-[0.5em] size-1 shrink-0 bg-(--svc-faint)" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-7">
                    <a
                      href="#contact"
                      aria-label={`Start a project: ${service.name}`}
                      className={`ed-service-link ${LABEL} -mb-2 flex items-center justify-between gap-4 border-t border-(--svc-rule) pb-2 pt-5 text-(--svc-strong) after:absolute after:inset-0 after:content-['']`}
                    >
                      Start a project
                      <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                    </a>
                  </div>
                </div>

                <div aria-hidden="true" className="ed-service-poster flex-col justify-between p-6 sm:p-7">
                  <p className={`${LABEL} text-dim`}>Service {service.number}</p>
                  <Icon
                    strokeWidth={0.75}
                    className="ed-service-icon absolute right-4 top-6 size-32 text-edge min-[360px]:size-40 sm:right-5 xl:size-48"
                  />
                  <div className="relative">
                    <p className="text-[1.75rem] font-semibold leading-[1.05] tracking-tight text-mist sm:text-[2rem]">
                      {service.name}
                    </p>
                    <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
                      <span className="ed-service-hover">Hover for scope</span>
                      <span className="ed-service-tap">Tap for scope</span>
                      <ArrowUpRight className="size-3" />
                    </p>
                  </div>
                </div>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
