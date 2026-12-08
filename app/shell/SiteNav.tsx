'use client';

import { ArrowUpRight, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { FaFacebook, FaGithub, FaInstagram, FaLinkedin } from 'react-icons/fa6';
import { RESUME_HREF } from '../data/content';
import { PROFILE, SECTIONS } from '../data/profile';
import { activeIndex, cebuTime } from '../lib/shell-math';
import ScrollProgress from './ScrollProgress';
import { ThemeButton, ThemeSwitch } from './ThemeToggle';

const SOCIALS = [
  { label: 'GitHub', href: PROFILE.links.github, Icon: FaGithub },
  { label: 'LinkedIn', href: PROFILE.links.linkedin, Icon: FaLinkedin },
  { label: 'Instagram', href: PROFILE.links.instagram, Icon: FaInstagram },
  { label: 'Facebook', href: PROFILE.links.facebook, Icon: FaFacebook },
];

/** Which section is under the reading line, kept up to date while scrolling. */
function useActiveSection(enabled: boolean, fallback: number): number {
  const [active, setActive] = useState(enabled ? 0 : fallback);
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const tops = SECTIONS.map((section) => document.getElementById(section.id)?.getBoundingClientRect().top ?? NaN);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(activeIndex(tops, window.innerHeight * 0.35, atEnd));
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [enabled]);
  return active;
}

/** On the home page a section link is a plain jump; from any other page it goes home first. */
function SectionLink({ home, id, ...rest }: { home: boolean; id: string } & Omit<ComponentProps<'a'>, 'href'>) {
  return home ? <a href={`#${id}`} {...rest} /> : <Link href={`/#${id}`} {...rest} />;
}

/** Cebu's time, filled in after load so the server and browser never disagree. */
function LocalTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setTime(cebuTime(new Date()));
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <p className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
      <span>{PROFILE.city}</span>
      {/* Fixed width, so the row does not move when the time arrives. */}
      <span className="min-w-[9ch] text-right tabular-nums">{time ? `${time} PHT` : ''}</span>
    </p>
  );
}

function Availability() {
  return (
    <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-soft">
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
        <span className="relative size-2 rounded-full bg-emerald-400" />
      </span>
      {PROFILE.availability}
    </p>
  );
}

function Socials({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex items-center gap-1 ${className}`}>
      {SOCIALS.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex size-10 items-center justify-center text-dim transition-colors duration-200 hover:text-mist"
          >
            <Icon aria-hidden="true" className="size-[18px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}

function ResumeLink({ className = '' }: { className?: string }) {
  return (
    <a
      href={RESUME_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-soft transition-colors duration-200 hover:text-mist ${className}`}
    >
      Resume
      <ArrowUpRight
        aria-hidden="true"
        className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}

/** `home` is false on pages other than the home page, where `current` names the section they belong to. */
export default function SiteNav({ home = true, current = 'overview' }: { home?: boolean; current?: string }) {
  const active = useActiveSection(home, Math.max(0, SECTIONS.findIndex((section) => section.id === current)));
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  // While the menu is open: no page scroll behind it, Escape closes it, and it
  // closes by itself if the window grows to the sidebar layout.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', onWide);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  return (
    <>
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-mist focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ink"
      >
        Skip to content
      </a>
      <ScrollProgress />

      {/* Large screens: a fixed sidebar. */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[17rem] flex-col overflow-y-auto border-r border-line bg-ink px-7 py-8 lg:flex">
        <SectionLink home={home} id="overview" className="block">
          <span className="block text-xl font-semibold leading-tight tracking-tight text-mist">{PROFILE.shortName}</span>
          <span className="mt-1 block font-mono text-[11px] uppercase tracking-[0.18em] text-dim">
            {PROFILE.sidebarRole}
          </span>
        </SectionLink>

        <nav aria-label="Sections" className="my-auto py-8">
          <ol className="flex flex-col">
            {SECTIONS.map((section, index) => {
              const isCurrent = index === active;
              return (
                <li key={section.id}>
                  <SectionLink
                    home={home}
                    id={section.id}
                    aria-current={isCurrent ? 'location' : undefined}
                    className={`group flex items-center gap-3 py-2.5 transition-colors duration-300 ${isCurrent ? 'text-mist' : 'text-dim hover:text-soft'}`}
                  >
                    {/* The marker grows instead of the row changing size, so nothing shifts. */}
                    <span aria-hidden="true" className="flex w-10 items-center">
                      <span
                        className={`h-px origin-left bg-current transition-transform duration-300 ease-out ${isCurrent ? 'w-10 scale-x-100' : 'w-10 scale-x-[0.45] group-hover:scale-x-75'}`}
                      />
                    </span>
                    <span className="font-mono text-[11px] tabular-nums tracking-[0.18em]">{section.number}</span>
                    <span className="text-[15px] font-medium tracking-tight">{section.label}</span>
                  </SectionLink>
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex flex-col gap-4 border-t border-line pt-6">
          <Availability />
          <Socials className="-ml-2.5" />
          <div className="flex items-center justify-between">
            <ResumeLink />
            <ThemeButton labelled />
          </div>
          <div className="border-t border-line pt-4">
            <LocalTime />
          </div>
        </div>
      </aside>

      {/* Smaller screens: a top bar and a full-screen menu. */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-ink/85 px-5 backdrop-blur-md sm:px-8 lg:hidden">
        <SectionLink home={home} id="overview" className="text-base font-semibold tracking-tight text-mist">
          {PROFILE.shortName}
        </SectionLink>
        <div className="-mr-2 flex items-center">
          <ThemeButton />
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 items-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.18em] text-mist"
          >
            {open ? 'Close' : 'Menu'}
            {open ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
          </button>
        </div>
      </header>

      <div
        id="site-menu"
        inert={!open}
        className={`fixed inset-x-0 bottom-0 top-14 z-30 flex flex-col overflow-y-auto bg-ink px-5 pb-8 pt-6 transition-[opacity,transform] duration-300 sm:px-8 lg:hidden ${open ? 'opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'}`}
      >
        <nav aria-label="Sections">
          <ol>
            {SECTIONS.map((section, index) => (
              <li key={section.id} className="border-b border-line">
                <SectionLink
                  home={home}
                  id={section.id}
                  ref={index === 0 ? firstLinkRef : undefined}
                  aria-current={index === active ? 'location' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-baseline gap-4 py-4 ${index === active ? 'text-mist' : 'text-dim'}`}
                >
                  <span className="font-mono text-xs tabular-nums tracking-[0.18em]">{section.number}</span>
                  <span className="text-3xl font-semibold tracking-tight">{section.label}</span>
                </SectionLink>
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-auto flex flex-col gap-5 pt-10">
          <Availability />
          <div className="flex items-center justify-between">
            <Socials className="-ml-2.5" />
            <ResumeLink />
          </div>
          <ThemeSwitch />
          <LocalTime />
        </div>
      </div>
    </>
  );
}
