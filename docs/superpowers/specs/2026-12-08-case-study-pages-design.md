# Case-study pages — short design (approved 2026-12-08)

**Why:** give clients and search engines a page per project that says what the problem was, what was built, and the result.

**Approaches considered:** (a) a pop-up over the home page: nothing to index, no shareable link; (b) one long /projects page: weaker per-project titles; (c) one statically generated page per project: chosen.

**Design**
- Route `/projects/<slug>`, statically generated, unknown slugs 404. Slug comes from the project title.
- A project gets a page only if it has write-up text (`problem` or `solution`). Red River Modular Homes has none yet, so no page and no button.
- Layout, top to bottom: back link to `/#projects`; title + Live Project button; category and tech badges; large screenshot (plus the two smaller views when the project is featured); The Problem; What I Built (+ contribution bullets); The Result; Contact Me; Next project. Sections with no text are left out.
- Featured cards on the home page get a "Case Study" button beside "Live Project". Gallery tiles keep opening the live site.
- Each page has its own title, description, canonical URL and Open Graph data. `app/sitemap.ts` lists the home page and every case study; `app/robots.ts` points to it.
- Copy: unverifiable numbers ("100% accuracy", "40%", "15 hours", "sub-1s", "thousands", "99.9% uptime") are rewritten as plain descriptions. A test keeps them out.
- Capital Home Mortgage and Red River are labelled "Web Design & Development". Capital's write-up uses only what the owner stated: WordPress and Elementor development, UI/layout enhancements, ongoing maintenance.

**Tasks:** slug helper (test first) → case-study data + copy edits (test first) → page, buttons, sitemap, robots → browser check at phone and desktop sizes → full suite, type check, lint, build.
