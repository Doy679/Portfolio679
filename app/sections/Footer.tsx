import Link from 'next/link';
import { siteConfig } from '../config/site';

/** `topHref` is "#overview" on the home page and "/" elsewhere. */
export default function Footer({ topHref = '#overview' }: { topHref?: string }) {
  const className = 'transition-colors duration-200 hover:text-mist';
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-mist/10 py-6 font-mono text-[11px] uppercase tracking-[0.18em] text-mist/50">
      <p>
        © {new Date().getFullYear()} {siteConfig.name}
      </p>
      {topHref.startsWith('#') ? (
        <a href={topHref} className={className}>
          Back to top
        </a>
      ) : (
        <Link href={topHref} className={className}>
          Back to home
        </Link>
      )}
    </footer>
  );
}
