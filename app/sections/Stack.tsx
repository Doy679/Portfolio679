import { STACK } from '../data/career';
import { SECTIONS } from '../data/profile';
import Reveal from '../shell/Reveal';
import SectionHeader from '../shell/SectionHeader';

export default function Stack() {
  const count = STACK.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <section id="stack" aria-label="Stack" className="py-16 sm:py-20">
      <SectionHeader section={SECTIONS[3]} note={`${count} tools`} />
      <dl>
        {STACK.map((group) => (
          <Reveal key={group.label} className="grid gap-x-10 gap-y-4 border-b border-mist/10 py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:items-start">
            <dt className="pt-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-mist/55 sm:text-xs">
              <span className="tabular-nums">{group.number}</span> / {group.label}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="border border-mist/15 px-3 py-1.5 text-sm text-mist/85 transition-colors duration-200 hover:border-mist/50 hover:text-mist sm:text-[15px]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
