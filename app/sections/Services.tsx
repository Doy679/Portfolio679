import { Code, Database, MonitorSmartphone, PenTool, Server, Sparkles, type LucideIcon } from 'lucide-react';
import { SERVICES } from '../data/content';
import { SECTIONS } from '../data/profile';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

// In the same order as SERVICES.
const ICONS: LucideIcon[] = [Code, MonitorSmartphone, PenTool, Sparkles, Database, Server];

export default function Services() {
  return (
    <section id="services" aria-label="Services" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[4]} note="What I can take on" />
      <ul className="mt-8 grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-3">
        {SERVICES.map((service, index) => {
          const Icon = ICONS[index % ICONS.length];
          return (
            <li key={service.name} className="ed-service ed-lit group bg-ink">
              <span aria-hidden="true" className="ed-draw ed-hairline absolute inset-x-0 top-0 h-px" />
              <Reveal delay={(index % 3) * 0.06} className="flex h-full flex-col p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-dim">Service {service.number}</p>
                  <Icon aria-hidden="true" strokeWidth={1} className="ed-service-icon size-12 shrink-0 text-edge sm:size-14" />
                </div>
                <h3 className="mt-10 text-2xl font-semibold leading-tight tracking-tight text-mist">{service.name}</h3>
                <p className="mt-3 text-[15px] font-light leading-relaxed text-soft">{service.description}</p>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
