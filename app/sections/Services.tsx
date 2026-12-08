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
import { SERVICES } from '../data/content';
import { SECTIONS } from '../data/profile';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

// In the same order as SERVICES.
const ICONS: LucideIcon[] = [Code, MonitorSmartphone, PenTool, Sparkles, Database, Server];

const LABEL = 'font-mono text-[11px] uppercase tracking-[0.18em]';

/**
 * Each card has two faces. The scope face is the real content: label, name,
 * three points and a link to the contact form. On touch and narrow screens
 * that is all there is. Where there is a pointer, a decorative poster face
 * (large icon, large name) sits on top and gives way to the scope face on
 * hover or keyboard focus. See `.ed-service*` in globals.css.
 */
export default function Services() {
  return (
    <section id="services" aria-label="Services" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[4]} note="What I can take on" />
      <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((service, index) => {
          const Icon = ICONS[index % ICONS.length];
          return (
            <li key={service.name} className="ed-service ed-lit bg-ink">
              <span aria-hidden="true" className="ed-draw ed-hairline absolute inset-x-0 top-0 h-px" />
              <Reveal delay={(index % 3) * 0.06} className="relative h-full">
                <div className="ed-service-scope flex h-full flex-col p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <span
                      aria-hidden="true"
                      className="ed-service-badge grid size-14 place-items-center border border-edge text-mist"
                    >
                      <Icon strokeWidth={1.25} className="size-7" />
                    </span>
                    <p className={`${LABEL} text-(--svc-faint)`}>Service {service.number}</p>
                  </div>
                  <h3 className="ed-service-name mt-6 text-2xl font-semibold leading-tight tracking-tight text-(--svc-strong)">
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
                      className={`${LABEL} flex items-center justify-between gap-4 border-t border-(--svc-rule) pt-5 text-(--svc-strong) after:absolute after:inset-0 after:content-['']`}
                    >
                      Start a project
                      <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                    </a>
                  </div>
                </div>

                <div aria-hidden="true" className="ed-service-poster flex-col justify-between p-7">
                  <p className={`${LABEL} text-dim`}>Service {service.number}</p>
                  <Icon
                    strokeWidth={0.75}
                    className="ed-service-icon absolute right-5 top-6 size-40 text-edge xl:size-48"
                  />
                  <div className="relative">
                    <p className="text-[2rem] font-semibold leading-[1.05] tracking-tight text-mist">{service.name}</p>
                    <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-dim">
                      Hover for scope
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
