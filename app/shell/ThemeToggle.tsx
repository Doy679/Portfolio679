'use client';

import { Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { THEME_KEY, otherTheme, resolveTheme, type Theme } from '../lib/theme';

const CHANGED = 'themechange';
const SYSTEM_LIGHT = '(prefers-color-scheme: light)';

/** The theme on <html>, which the inline script in the layout set before first paint. */
function current(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
}

function paint(theme: Theme) {
  if (current() === theme) return;
  document.documentElement.dataset.theme = theme;
  window.dispatchEvent(new Event(CHANGED));
}

function stored(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null; // storage can be blocked; the choice then lasts for this visit only
  }
}

/** The visitor picks a theme: remember it, and cross-fade to it where the browser can. */
function choose(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // see stored()
  }
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!calm && typeof document.startViewTransition === 'function') {
    document.startViewTransition(() => paint(theme));
  } else {
    paint(theme);
  }
}

function subscribe(onChange: () => void) {
  const system = window.matchMedia(SYSTEM_LIGHT);
  // Follow the system while the visitor has made no choice, and other tabs when they have.
  const onSystem = () => paint(resolveTheme(stored(), system.matches));
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_KEY) paint(resolveTheme(event.newValue, system.matches));
  };
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onStorage);
  system.addEventListener('change', onSystem);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onStorage);
    system.removeEventListener('change', onSystem);
  };
}

function useTheme(): Theme {
  // The server cannot know the theme; it renders as dark and the real value
  // arrives on hydration. What is *shown* as active comes from CSS, not from this.
  return useSyncExternalStore(subscribe, current, () => 'dark');
}

const OPTIONS = [
  { theme: 'dark', label: 'Dark', Icon: Moon },
  { theme: 'light', label: 'Light', Icon: Sun },
] as const;

/** Two cells, Dark and Light, for the mobile menu. */
export function ThemeSwitch({ className = '' }: { className?: string }) {
  const theme = useTheme();
  return (
    <div role="group" aria-label="Color theme" className={`grid grid-cols-2 border border-edge ${className}`}>
      {OPTIONS.map(({ theme: option, label, Icon }) => (
        <button
          key={option}
          type="button"
          data-opt={option}
          aria-pressed={theme === option}
          onClick={() => choose(option)}
          className="ed-theme-opt flex h-9 items-center justify-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em]"
        >
          <Icon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * One button that names the theme it switches to: icon only for the mobile top
 * bar, or a small bordered "Light" / "Dark" button for the sidebar. Both
 * choices are rendered and CSS shows the right one, so it is correct on first paint.
 */
export function ThemeButton({ labelled = false, className = '' }: { labelled?: boolean; className?: string }) {
  const theme = useTheme();
  const next = otherTheme(theme);
  const shape = labelled
    ? 'h-8 border border-edge px-2.5 font-mono text-[11px] uppercase tracking-[0.18em] hover:border-mist'
    : 'size-10 justify-center';
  return (
    <button
      type="button"
      aria-label={`Switch to ${next} theme`}
      onClick={() => choose(next)}
      className={`ed-press flex items-center text-soft hover:text-mist ${shape} ${className}`}
    >
      {OPTIONS.map(({ theme: option, label, Icon }) => (
        <span key={option} data-opt={option} className="ed-theme-icon flex items-center gap-2">
          <Icon aria-hidden="true" strokeWidth={1.5} className={labelled ? 'size-3.5' : 'size-[18px]'} />
          {labelled ? label : null}
        </span>
      ))}
    </button>
  );
}
