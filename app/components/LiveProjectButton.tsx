import { ArrowUpRight } from 'lucide-react';

/** Outline pill that opens something in a new tab. */
export default function LiveProjectButton({
  href,
  label = 'Live Project',
  dark = false,
  download = false,
  ariaLabel,
}: {
  href: string;
  label?: string;
  /** Dark text and border, for light backgrounds. */
  dark?: boolean;
  download?: boolean;
  /** Spoken name, when the visible label alone does not say where the link goes. */
  ariaLabel?: string;
}) {
  const tone = dark
    ? 'border-[#0C0C0C] text-[#0C0C0C] hover:bg-[#0C0C0C]/10'
    : 'border-[#D7E2EA] text-[#D7E2EA] hover:bg-[#D7E2EA]/10';
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download || undefined}
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 px-8 py-3 text-sm font-medium uppercase tracking-widest transition-colors duration-200 sm:px-10 sm:py-3.5 sm:text-base ${tone}`}
    >
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4 sm:size-5" />
    </a>
  );
}
