# Ron Portfolio Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio in the Mina landing-page style with Ron's content and an interactive WebGL portrait made from `public/portrait.webp`.

**Architecture:** One Next.js page composed of section components animated with Framer Motion. The portrait is split into pure, tested logic (`sheet`, `pose`, `brain`) and a thin browser shell (`renderer`, `LivingPortrait`). Content lives in one data module.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind 4, framer-motion, lucide-react, react-icons (brand marks only), vitest.

**Spec:** `docs/superpowers/specs/2026-12-08-ron-portfolio-rebuild-design.md`

## Global Constraints

- Background `#0C0C0C`; text `#D7E2EA`; font Kanit weights 300 to 900 via `next/font/google`.
- `.hero-heading`: `linear-gradient(180deg, #646973 0%, #BBCCD7 100%)` clipped to text.
- Main wrapper `overflow-x: clip`; no horizontal overflow from 375px to 2560px.
- Section order: Hero, Marquee, About, Services, Projects, Contact, Footer.
- `app/actions.ts`, `app/lib/validation.ts`, `app/config/site.ts` and the `metadata` export in `app/layout.tsx` are not modified.
- Resume link is `/cv.pdf`.
- Every listener, observer, timer, animation frame and WebGL resource is released on unmount.
- `prefers-reduced-motion: reduce` gets a still portrait and no scroll-driven transforms.
- Commits end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. Tab hidden for minutes, then shown: the sheet must not explode. Test in Task 2 (`advance` caps steps).
2. Non-finite pointer coordinates (zero-size canvas during layout): brain must ignore them. Test in Task 3.
3. WebGL unavailable or context lost: the plain image shows instead. Checked in Task 4 by forcing `getContext` to return null.
4. Vertical swipe on the portrait on touch screens must scroll the page. Checked in Task 7 with touch emulation.
5. Short landscape viewport (667x375): hero content and project cards must not clip. Checked in Task 7.

---

### Task 1: Tooling, global styles and a blank page

**Files:**
- Modify: `package.json`, `app/layout.tsx` (body, fonts and removed imports only), `app/globals.css` (replace), `app/page.tsx` (replace)
- Create: `vitest.config.ts`
- Delete: `tailwind.config.ts`, `app/daisyui.d.ts`, every file in `app/components/`, `app/lib/icons.tsx`

- [ ] Step 1: `npm uninstall gsap @gsap/react lenis daisyui` and `npm install framer-motion lucide-react` and `npm install -D vitest`. Add script `"test": "vitest run"`.
- [ ] Step 2: `vitest.config.ts` with `environment: 'node'`, `include: ['app/**/*.test.ts']`.
- [ ] Step 3: Replace `globals.css`: `@import "tailwindcss"`, reset, `#0C0C0C` on `html, body`, `.hero-heading`, `scroll-behavior: smooth` only under `prefers-reduced-motion: no-preference`, `[id] { scroll-margin-top: 1rem }`.
- [ ] Step 4: `layout.tsx`: load Kanit (`weight: ['300','400','500','600','700','800','900']`, `display: 'swap'`), drop Inter, Montserrat, Poppins, IntroLoader, CustomCursor, ScrollProgress and `data-theme`. Leave `metadata` and `viewport` as they are.
- [ ] Step 5: `page.tsx` renders an empty `<main>` with `overflow-x: clip`.
- [ ] Step 6: Run `npm run build`. Expected: build succeeds.
- [ ] Step 7: Commit `chore: reset stack for rebuild`.

### Task 2: Sheet physics

**Files:** Create `app/portrait/sheet.ts`, `app/portrait/sheet.test.ts`

**Interfaces (produces):**

```ts
export const FIXED_DT = 1 / 240;
export const MAX_STEPS_PER_FRAME = 12;
export interface SheetConfig { cols: number; rows: number; stiffness: number; coupling: number; damping: number; maxOffset: number; minGap: number }
export const DEFAULT_SHEET: SheetConfig; // cols 21, rows 25, stiffness 90, coupling 2600, damping 9, maxOffset 0.3, minGap 0.25
export interface Sheet { cfg: SheetConfig; rest: Float32Array; target: Float32Array; pos: Float32Array; vel: Float32Array; acc: number }
export function createSheet(cfg?: Partial<SheetConfig>): Sheet; // rest, target, pos are x,y pairs in 0..1, y down
export function step(sheet: Sheet): void;                        // one FIXED_DT step, then clamp, then untangle
export function advance(sheet: Sheet, dtSeconds: number): number; // returns steps run
export function untangle(sheet: Sheet): void;
export function impulse(sheet: Sheet, x: number, y: number, radius: number, vx: number, vy: number): void;
export function energy(sheet: Sheet): number;                    // sum of squared velocity and squared (pos - target)
```

Per node, with `u = pos - target`: `accel = -stiffness * u + coupling * laplacian(u) - damping * vel`, semi-implicit Euler. The laplacian uses the neighbours that exist. `untangle` enforces, per row, `x[c] >= x[c-1] + minGap * restSpacingX`, and per column the same in y: first split each violation half and half and average the pair's velocity on that axis, then a forward pass that pushes the later node so the guarantee holds. Displacement from `rest` is clamped to `maxOffset` and non-finite values reset the node to its target with zero velocity.

- [ ] Step 1: Write failing tests:
  - `advance(sheet, 1/60)` returns 4; `advance(sheet, 1/480)` twice returns 0 then 1.
  - `advance(sheet, 600)` returns `MAX_STEPS_PER_FRAME` and leaves `sheet.acc < FIXED_DT`.
  - A sheet at rest keeps `energy` equal to 0 after 240 steps.
  - After `impulse` at the centre and 4 seconds of steps, `energy < 1e-6`.
  - After writing wildly crossed positions into `pos` and calling `untangle`, every row is strictly increasing in x and every column in y.
  - With every target shifted by a random offset in ±2 each frame for 240 steps, `pos` stays finite, monotonic, and within `maxOffset` of `rest` (plus a small epsilon for the untangle push).
  - Writing `NaN` into `pos` and `vel` then calling `step` leaves all values finite.
- [ ] Step 2: Run `npx vitest run app/portrait/sheet.test.ts`. Expected: FAIL, module not found.
- [ ] Step 3: Implement `sheet.ts`.
- [ ] Step 4: Run the tests. Expected: PASS.
- [ ] Step 5: Commit `feat(portrait): soft-sheet physics`.

### Task 3: Pose and brain

**Files:** Create `app/portrait/pose.ts`, `app/portrait/brain.ts`, `app/portrait/pose.test.ts`, `app/portrait/brain.test.ts`

**Interfaces (consumes):** `Sheet` from Task 2.

**Interfaces (produces):**

```ts
// pose.ts
export interface Pose { leanX: number; leanY: number; lift: number; scale: number; squash: number; tilt: number }
export const REST_POSE: Pose; // all 0 except scale 1
export interface Grab { x: number; y: number; dx: number; dy: number }
export function depthAt(x: number, y: number): number; // 0..1, peak at the face (0.5, 0.34), 0 on the bottom row
export function writeTargets(sheet: Sheet, pose: Pose, grab: Grab | null, breath: number): void;

// brain.ts
export type StateId = 'idle' | 'hover' | 'tap' | 'grab' | 'stretch' | 'pull' | 'dizzy' | 'charmed' | 'cheer' | 'act';
export type FrameId = 'base' | 'happy' | 'surprised' | 'strained' | 'dizzy' | 'charmed';
export const FRAME_SOURCES: Record<FrameId, string | null>; // base: '/portrait.webp', the rest null
export function resolveFrame(id: FrameId, sources?: Record<FrameId, string | null>): FrameId;
export const STATE_FRAMES: Record<StateId, FrameId>;
export const CROSSFADE_MS = 70;
export const STRETCH_AT = 0.12; export const PULL_AT = 0.26; export const MAX_PULL = 0.34;
export const IDLE_MIN_MS = 30000; export const IDLE_MAX_MS = 45000;
export type ContactMode = 'none' | 'hover' | 'press';
export interface Impulse { x: number; y: number; radius: number; vx: number; vy: number }
export interface BrainFrame { state: StateId; pose: Pose; grab: Grab | null; frame: FrameId; prevFrame: FrameId; fade: number; impulses: Impulse[] }
export interface Brain {
  pointerMove(nx: number, ny: number, now: number): void;
  pointerLeave(now: number): void;
  pointerDown(nx: number, ny: number, now: number): void;
  pointerDrag(nx: number, ny: number, now: number): void;
  pointerUp(now: number): void;
  setScroll(progress: number): void;
  setContact(mode: ContactMode, dirX: number, dirY: number, now: number): void;
  update(now: number): BrainFrame;
}
export function createBrain(opts: { now: number; random?: () => number; reducedMotion?: boolean; sources?: Record<FrameId, string | null> }): Brain;
```

Rules: coordinates are normalised to the portrait box (0..1 inside it). A press released within 300ms and 0.03 of travel is a tap (state `tap` for 450ms, one impulse at the tap point). Drag distance selects `grab`, then `stretch` at `STRETCH_AT`, then `pull` at `PULL_AT`, and the grab offset is clamped to `MAX_PULL`. Four horizontal direction reversals within 900ms while dragging drop the grab and enter `dizzy` for 2600ms. Priority: grab family, dizzy, cheer, charmed, tap, hover, act, idle. `setScroll` adds up to 0.6 of downward lean. After a random gap in `[IDLE_MIN_MS, IDLE_MAX_MS]` with no input the brain plays one act for 2400ms and schedules the next. Any input resets the timer. `fade` runs 0 to 1 over `CROSSFADE_MS` after a frame change. Under `reducedMotion`, `update` always returns `idle`, `REST_POSE`, no grab and no impulses. Non-finite coordinates are ignored.

- [ ] Step 1: Write failing tests:
  - `depthAt(0.5, 0.34)` is greater than `depthAt(0.5, 0.8)`, and `depthAt(x, 1)` is 0.
  - `writeTargets` with `REST_POSE`, no grab, breath 0 leaves `target` equal to `rest`; with `leanX: 1` the face node moves further in x than a shoulder node and bottom-row nodes do not move.
  - `resolveFrame('happy')` is `'base'`; with a source supplied for `happy` it is `'happy'`.
  - Tap: down then up after 100ms gives `tap` with one impulse, and `idle` again 500ms later (pointer outside).
  - Drag by 0.05, 0.15, 0.3 gives `grab`, `stretch`, `pull`; drag by 5 gives a grab offset of length at most `MAX_PULL`.
  - Shake: alternating ±0.1 drags every 100ms give `dizzy`, with `grab` null, lasting until 2600ms after it started.
  - Idle: with `random: () => 0` no act before 30000ms and `act` at 30001ms; with `random: () => 1` no act at 44999ms; a `pointerMove` at 29000ms postpones it.
  - `setContact('hover', 1, 1, now)` gives `charmed` with positive `leanX`; `'press'` gives `cheer`.
  - Fade: straight after a frame change (using sources where `charmed` exists) `fade` is 0, and after 70ms it is 1.
  - `pointerMove(NaN, 0.5, now)` does not change the pose.
  - Reduced motion returns `idle` and `REST_POSE` after any inputs.
- [ ] Step 2: Run `npx vitest run app/portrait`. Expected: new tests FAIL.
- [ ] Step 3: Implement `pose.ts` and `brain.ts`.
- [ ] Step 4: Run the tests. Expected: PASS.
- [ ] Step 5: Commit `feat(portrait): pose and state brain`.

### Task 4: Renderer and React shell

**Files:** Create `app/portrait/renderer.ts`, `app/portrait/bus.ts`, `app/portrait/LivingPortrait.tsx`, `app/portrait/bus.test.ts`

**Interfaces (produces):**

```ts
// renderer.ts
export interface PortraitRenderer {
  setFrame(id: FrameId, image: TexImageSource): void;
  resize(cssWidth: number, cssHeight: number, dpr: number): void;
  draw(sheet: Sheet, from: FrameId, to: FrameId, fade: number): void;
  dispose(): void;
}
export function createRenderer(canvas: HTMLCanvasElement, sheet: Sheet, bleed: number): PortraitRenderer | null;

// bus.ts
export interface ContactSignal { mode: ContactMode; x: number; y: number } // client coordinates of the button centre
export const portraitBus: { emit(signal: ContactSignal): void; on(fn: (signal: ContactSignal) => void): () => void };

// LivingPortrait.tsx
export default function LivingPortrait(props: { alt: string; className?: string }): JSX.Element;
```

The canvas is larger than the layout box by `bleed` (0.14 of the box on each side) so stretched edges are not cut off; the mesh maps to the layout box. The fragment shader mixes two textures by `fade`, tightens alpha with `smoothstep(0.06, 0.9, a)`, and multiplies alpha by a bottom feather `1 - smoothstep(0.86, 1.0, uv.y)`. Device pixel ratio is capped at 2. The shell: fixed `aspect-ratio: 1200 / 1424` box, `touch-action: pan-y`, pointer capture while dragging, passive scroll listener, `IntersectionObserver` and `visibilitychange` to stop the loop, `ResizeObserver` for size, `webglcontextlost` switches to the `<img>` fallback, and one cleanup that undoes all of it.

- [ ] Step 1: Failing test for `portraitBus`: a subscriber receives an emitted signal and stops receiving after its unsubscribe function runs.
- [ ] Step 2: Run it. Expected: FAIL. Implement `bus.ts`. Run it. Expected: PASS.
- [ ] Step 3: Implement `renderer.ts` and `LivingPortrait.tsx`.
- [ ] Step 4: Mount the portrait alone in `page.tsx`, open the dev server, and confirm: the image is visible with no rectangular edge, the head follows the cursor, drag stretches and springs back, and the console is clean.
- [ ] Step 5: Commit `feat(portrait): WebGL renderer and React shell`.

### Task 5: Primitives, content and the first four sections

**Files:** Create `app/lib/motion-math.ts`, `app/lib/motion-math.test.ts`, `app/data/content.ts`, `app/components/FadeIn.tsx`, `Magnet.tsx`, `AnimatedText.tsx`, `ContactButton.tsx`, `LiveProjectButton.tsx`, `app/sections/Hero.tsx`, `Marquee.tsx`, `About.tsx`, `Services.tsx`; add `public/decor/*.png`

**Interfaces (produces):**

```ts
// motion-math.ts
export function marqueeOffset(scrollY: number, sectionTop: number, viewportHeight: number): number; // (scrollY - sectionTop + viewportHeight) * 0.3
export function cardTargetScale(index: number, total: number): number;                              // 1 - (total - 1 - index) * 0.03
// content.ts
export const NAV: { label: string; href: string }[];           // About #about, Services #services, Projects #projects, Contact #contact
export const TAGLINE: string; export const ABOUT_TEXT: string;
export const SERVICES: { number: string; name: string; description: string }[]; // five
export const MARQUEE_IMAGES: { src: string; alt: string }[];   // ten, from data/projects.ts
export const FEATURED: { number: string; category: string; name: string; link: string; images: [string, string, string] }[]; // three
```

Sizes, paddings, delays and copy structure follow the pasted spec section by section. Deviations: nav "Price" is "Services"; marquee uses ten local screenshots (five per row); the portrait wrapper width is `min(400px, 92vw, 58svh)` below 640px and the spec's widths above, each also capped by `70svh` of height; nav and bottom bar are `z-20`. `ContactButton` is an `<a href="#contact">` that emits `portraitBus` signals on pointer enter, leave, down and up. Marquee updates are throttled to one per animation frame and only run while the section is on screen.

- [ ] Step 1: Failing tests: `marqueeOffset(1000, 800, 900)` is 330; `cardTargetScale(0, 3)` is 0.94 and `cardTargetScale(2, 3)` is 1.
- [ ] Step 2: Run. Expected: FAIL. Implement. Run. Expected: PASS.
- [ ] Step 3: Download the four decorative images from the spec's URLs into `public/decor/`.
- [ ] Step 4: Build the primitives, `content.ts` and the four sections, and compose them in `page.tsx`.
- [ ] Step 5: Check in the browser at 375 and 1440 wide: no horizontal scroll, heading fits, marquee rows move in opposite directions.
- [ ] Step 6: Commit `feat: hero, marquee, about and services`.

### Task 6: Projects, contact and footer

**Files:** Create `app/sections/Projects.tsx`, `Contact.tsx`, `Footer.tsx`; add `public/projects/*` if extra screenshots are captured

Projects follow the spec's card structure with these changes: heading "Projects"; each sticky wrapper is `h-[85svh]`; the card is a flex column with `max-height: calc(100svh - 7rem)` (`9.5rem` from `md`) and the image grid is `flex-1 min-h-0` with a preferred height, so images shrink on short screens. Contact reuses `sendEmail` and the existing field names (`name`, `email`, `subject`, `message`), shows field errors under each input, announces the result in an `aria-live` region, and clears its timer on unmount. It lists email, phone, location, the four social links and the resume.

- [ ] Step 1: Build the three sections and add them to `page.tsx`.
- [ ] Step 2: Try to capture two extra screenshots per featured project from the live sites into `public/projects/`. If a site cannot be captured, use the existing screenshot with different `object-position` values.
- [ ] Step 3: In the browser, confirm the cards stack and scale, "Live Project" opens the real site, and submitting the form with a short subject shows the validation message.
- [ ] Step 4: Commit `feat: projects, contact and footer`.

### Task 7: Full verification

- [ ] Step 1: `npm test`, `npm run lint`, `npm run build`. Expected: all pass.
- [ ] Step 2: In a browser at 375x667, 667x375, 768x1024, 1440x900 and 2560x1080: `document.documentElement.scrollWidth === clientWidth`, no clipped cards, clean console.
- [ ] Step 3: With touch emulation, a vertical swipe starting on the portrait scrolls the page.
- [ ] Step 4: With reduced motion emulated, the portrait is still and the page is readable.
- [ ] Step 5: Navigate away and back (unmount and remount) and confirm there is one canvas and no console warnings.
- [ ] Step 6: Commit any fixes.
