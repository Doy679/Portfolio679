import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

/** Outline pill link. Opens in a new tab unless it points inside this site. */
export default function LiveProjectButton({
  href,
  label = 'Live Project',
  dark = false,
  download = false,
  ariaLabel,
  internal = false,
  compact = false,
}: {
  href: string;
  label?: string;
  /** Dark text and border, for light backgrounds. */
  dark?: boolean;
  download?: boolean;
  /** Spoken name, when the visible label alone does not say where the link goes. */
  ariaLabel?: string;
  /** A page of this site: same tab, no arrow. */
  internal?: boolean;
  /** Smaller on phones, so two buttons fit side by side. */
  compact?: boolean;
}) {
  const tone = dark
    ? 'border-[#0C0C0C] text-[#0C0C0C] hover:bg-[#0C0C0C]/10'
    : 'border-[#D7E2EA] text-[#D7E2EA] hover:bg-[#D7E2EA]/10';
  const size = compact
    ? 'px-4 py-2.5 text-xs sm:px-8 sm:py-3 sm:text-sm lg:px-10 lg:py-3.5 lg:text-base'
    : 'px-8 py-3 text-sm sm:px-10 sm:py-3.5 sm:text-base';
  const className = `inline-flex items-center gap-2 whitespace-nowrap rounded-full border-2 font-medium uppercase tracking-widest transition-colors duration-200 ${size} ${tone}`;

  if (internal) {
    return (
      <Link href={href} aria-label={ariaLabel} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download={download || undefined}
      aria-label={ariaLabel}
      className={className}
    >
      {label}
      <ArrowUpRight aria-hidden="true" className="size-4 sm:size-5" />
    </a>
  );
}
