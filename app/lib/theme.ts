export type Theme = 'light' | 'dark';

/** The localStorage key that holds a visitor's own choice. */
export const THEME_KEY = 'theme';

/** A stored choice wins; with none, the system preference decides. */
export function resolveTheme(stored: string | null | undefined, prefersLight: boolean): Theme {
  if (stored === 'light' || stored === 'dark') return stored;
  return prefersLight ? 'light' : 'dark';
}

export function otherTheme(theme: Theme): Theme {
  return theme === 'light' ? 'dark' : 'light';
}

/**
 * Runs first thing in <body>, before the first paint, and sets data-theme on <html>, so a
 * reload never shows the wrong theme first. It does what resolveTheme does;
 * the test suite checks that the two agree.
 */
export const THEME_SCRIPT = `(function(){var l=false,s=null;try{l=matchMedia('(prefers-color-scheme: light)').matches}catch(e){}try{s=localStorage.getItem('${THEME_KEY}')}catch(e){}document.documentElement.dataset.theme=s==='light'||s==='dark'?s:l?'light':'dark'})()`;
