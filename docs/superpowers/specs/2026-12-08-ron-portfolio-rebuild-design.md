# Portfolio rebuild: "Hi, i'm Ron" with an interactive portrait

Date: 2026-12-08. Branch: `feat/ron-portfolio-rebuild`. Approved by Ron in conversation.

## Intent

Rebuild the portfolio from scratch in the "Mina, 3D Creator" landing-page style, carrying Ron's own
identity: his name, services, projects and `public/portrait.webp`. The result must be cleaner and
sharper than the current site on every screen size, with no leaking listeners, no horizontal
overflow, no layout shift and no janky animation.

## Goals

- The layout, type and motion of the Mina spec: `#0C0C0C`, Kanit, gradient headings, scroll-driven
  marquee, character-reveal About text, white Services block, sticky stacking project cards.
- An interactive WebGL portrait built from the one photo Ron has.
- Clean scaling from 375px to ultra-wide.
- The working contact form (`app/actions.ts`, `app/lib/validation.ts`), the resume link and the SEO
  metadata in `app/layout.tsx` keep working unchanged.

## Non-goals

- Gaze frames, blinking, heart-eyes, grin and hair colour cycling. They need extra images of Ron
  that do not exist. The portrait's state map leaves a slot for them.
- Changing how email is sent.
- Deploying. The live Netlify site stays on `main` until Ron says otherwise.

## Anti-goals

- Any Mina content, name or imagery left on the page.
- A portrait that folds, spikes, shows a rectangular edge, or keeps running off screen.

## Approaches considered

1. **Literal Mina page.** Rejected: it replaces a real portfolio with a made-up person.
2. **Mina design, Ron's content, portrait as a plain image with CSS tilt.** Cheap, but drops the
   one thing that makes the design memorable.
3. **Mina design, Ron's content, WebGL soft-sheet portrait from the single photo.** Chosen. The
   sheet physics, lean, grab, shake, tap, scroll and idle behaviours all work from one image, and
   frame swapping can be added later without touching the physics.

## Design

### Stack (builder's calls)

- Stay on Next.js 16, React 19, Tailwind 4, TypeScript.
- Add `framer-motion` and `lucide-react`. Add `vitest` for the logic tests.
- Remove `gsap`, `@gsap/react`, `lenis`, `daisyui` and the unused `tailwind.config.ts`.
- Keep `react-icons` only for brand marks, which Lucide does not ship.
- Kanit loads through `next/font/google` (self-hosted, weights 300 to 900) rather than a `<link>`,
  so the font cannot cause layout shift.

### Page

Order: Hero, Marquee, About, Services, Projects, Contact, Footer. The main wrapper has
`overflow-x: clip`.

- **Hero.** Nav: About, Services, Projects, Contact (anchor links). Heading "Hi, i'm Ron".
  Tagline: "a frontend developer driven by crafting fast and unforgettable web experiences".
  Contact Me button bottom right. Portrait centred, widths per spec, additionally capped by
  viewport width and height so it never overflows a small screen. Nav and bottom bar sit above the
  portrait so they are always clickable.
- **Marquee.** Ron's ten project screenshots in two rows of five, tripled, driven by the spec's
  scroll formula. Tiles are 420x270 at full size and scale down with the viewport.
- **About.** Gradient heading, character-by-character scroll reveal of Ron's own paragraph, the
  four decorative corner images from the spec saved into `public/decor/`, Contact Me button and a
  resume link (`/cv.pdf`).
- **Services.** Five real services: Frontend Development, Responsive Web Design, UI/UX Design,
  Web Animation, Full-Stack Web Apps.
- **Projects.** Heading "Projects". Three sticky stacking cards: Byahero Motors E-Vehicle, AiCon
  Clothing, Graphicmate Enterprise, each with a Live Project button to the real URL. Card height is
  bounded by the small viewport height and the image grid shrinks to fit, so cards never clip on
  short screens.
- **Contact.** New section in the same style, `id="contact"`: contact details, social links,
  resume, and the form wired to the existing `sendEmail` action.

### Portrait

Split so the logic is testable without a browser:

- `app/portrait/sheet.ts`: a grid of nodes with damped-wave physics on a fixed 1/240s step, a
  capped accumulator, a displacement clamp, and an untangle pass that keeps every row's x and every
  column's y strictly increasing so the sheet cannot fold.
- `app/portrait/brain.ts`: the state map and input handling. States: idle, hover, tap, grab,
  stretch, pull, dizzy (after a fast shake), charmed (Contact Me hovered), cheer (Contact Me
  pressed), plus idle acts chosen at random after 30 to 45 seconds without input. Each state names
  a pose and an expression frame. Frames resolve through one table and fall back to `base`, so new
  frames are added by listing a file. Frame changes crossfade in at most 70ms.
- `app/portrait/renderer.ts`: WebGL mesh drawing, two-texture crossfade, and an alpha mask that
  trims the cut-out's fringe and feathers the bottom into the background.
- `app/portrait/LivingPortrait.tsx`: the React shell. Owns the canvas, pointer and scroll
  listeners, the animation loop and all teardown. It stops the loop when the portrait is off
  screen or the tab is hidden, renders one still frame under `prefers-reduced-motion`, and falls
  back to a plain image when WebGL is unavailable.

Head and shoulders lean toward the cursor by different amounts (a depth profile centred on the
face), which gives the parallax. Touch uses `touch-action: pan-y`, so vertical swipes still scroll
the page.

## Testing

Vitest covers the sheet (step count, rest stability, no folding under extreme drag, return to rest,
no NaN), the brain (escalation, shake detection, idle window, frame fallback, crossfade limit) and
the marquee and card-scale formulas. Layout and styling are checked in a real browser at 375, 768,
1440 and 2560 wide.

## Left to the builder

Exact spring constants, grid density, pose amounts, idle act choreography and copy polish.
