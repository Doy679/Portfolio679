# Light / dark theme and interaction polish

**Why:** the editorial layout only exists in dark. A daylight version, plus sharper
hover feedback and a scroll-progress line, should make it feel finished without
losing the steel-grey identity.

## Approaches considered
1. **Swap two variables (`ink`, `mist`) and keep opacity-based greys.** Smallest
   change, but 50% charcoal on paper is about 3.3:1, so labels fail contrast.
2. **Named colour tokens per theme (chosen).** `ink`, `mist`, `soft`, `dim`,
   `ghost`, `line`, `edge`, `hi`, `bad`, `good`, each a solid colour defined once
   for dark and once for light in `app/globals.css`. Components use the token
   names; a test reads the stylesheet and checks contrast in both themes.
3. **A theming library (next-themes).** Not needed for one attribute and one key.

## Design
- `data-theme="light|dark"` on `<html>`, set by a small inline script in `<head>`
  before first paint: stored choice (`localStorage.theme`) wins, otherwise the
  system preference, otherwise dark. No flash on reload.
- Toggle: a two-cell Dark / Light control in the sidebar and in the mobile menu,
  and a compact icon button in the mobile top bar. Its active state is drawn by
  CSS from the `<html>` attribute, so it is right before React loads. Switching
  cross-fades with the View Transitions API where available and motion is allowed.
- Daylight palette: paper `#F5F6F8`, charcoal `#14181C`, solid hairlines; studio
  backdrop, corner marks, light sweep and frames re-tuned through variables.
- Text contrast: body and labels at least 4.5:1, large decorative text ("dether",
  "something.") and input borders at least 3:1, in both themes.
- Scroll progress: one fixed line driven by a CSS variable — along the sidebar
  edge on large screens, under the top bar on small ones. Home and case pages.
- Hover polish for project cards, stack chips, service cards, experience rows and
  buttons; all transform/opacity/filter only, off under reduced motion.
- Tab title and social metadata read "Frontend Developer & IT Web Systems".

## Non-goals
No new sections or copy. No change to the contact flow.
