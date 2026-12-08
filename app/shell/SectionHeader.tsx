import type { Section } from '../data/profile';

/** The numbered rule that opens every section after the first. */
export default function SectionHeader({ section, note }: { section: Section; note?: string }) {
  return (
    <header className="relative flex items-baseline justify-between gap-4 border-b border-line pb-4">
      <span aria-hidden="true" className="ed-arrive ed-hairline absolute inset-x-0 -bottom-px h-px" />
      <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-soft sm:text-xs">
        {section.number} — {section.label}
      </h2>
      {note ? <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-dim sm:text-xs">{note}</p> : null}
    </header>
  );
}
