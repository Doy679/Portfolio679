import type { Section } from '../data/profile';

/** The numbered rule that opens every section after the first. */
export default function SectionHeader({ section, note }: { section: Section; note?: string }) {
  return (
    <header className="flex items-baseline justify-between gap-4 border-b border-mist/15 pb-4">
      <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist/80 sm:text-xs">
        {section.number} — {section.label}
      </h2>
      {note ? <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist/40 sm:text-xs">{note}</p> : null}
    </header>
  );
}
