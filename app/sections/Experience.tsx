import { EDUCATION, EXPERIENCE, type TimelineItem } from '../data/career';
import { SECTIONS } from '../data/profile';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol>
      {items.map((item) => (
        <Reveal
          as="li"
          key={item.title}
          className="ed-exp grid gap-x-10 gap-y-2 border-b border-line py-7 md:grid-cols-[11rem_minmax(0,1fr)]"
        >
          <p className="ed-exp-mark pt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-dim sm:text-xs">{item.period}</p>
          <div className="ed-exp-body min-w-0">
            <h4 className="text-xl font-semibold leading-tight tracking-tight text-mist sm:text-2xl">{item.title}</h4>
            <p className="mt-1.5 text-[15px] text-dim">{item.place}</p>
            {item.points ? (
              <ul className="mt-4 flex max-w-[44rem] flex-col gap-2 text-[15px] font-light leading-relaxed text-soft">
                {item.points.map((point) => (
                  <li key={point} className="relative pl-5">
                    <span aria-hidden="true" className="absolute left-0 top-[0.7em] h-px w-2.5 bg-dim" />
                    {point}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export default function Experience() {
  return (
    <section id="experience" aria-label="Experience" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[2]} note="Work and education" />
      <Timeline items={EXPERIENCE} />
      <h3 className="mt-12 border-b border-line pb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-dim sm:text-xs">
        Education
      </h3>
      <Timeline items={EDUCATION} />
    </section>
  );
}
