# Editorial numbered layout — design (approved 2026-12-08)

**Why:** the owner wants a clean, product-oriented editorial structure (numbered sections, crisp type) that fits their one studio portrait and their developer + IT systems profile, in place of the Mina-style page. Reference for structure only: markyisulat.dev. It must feel distinctly the owner's, not a copy.

**Approaches considered:** (a) restyle the Mina sections in place: keeps heavy uppercase poster feel the owner is moving away from; (b) copy the reference closely: explicitly not wanted; (c) new shell and sections built on the existing data, case studies, contact action and SEO: chosen.

**Structure:** fixed left sidebar on large screens (name, numbered nav with active marker, availability, socials, resume, Cebu local time); top bar + full-screen menu below `lg`. Sections: 01 Overview, 02 Projects, 03 Experience (+ education), 04 Stack, 05 Services, 06 Contact.

**Own touches (not in the reference):**
- Palette stays the site's: #0C0C0C and steel #D7E2EA, the brand gradient used only as a hairline accent.
- Name set as "Rondether" with "Ron" at full strength and "dether" dimmed: the nickname lives inside the name.
- Portrait in a 4:5 "studio frame": greyscale, head breaking the top edge of the frame, viewfinder corner marks, a figure caption, soft backdrop light. Mouse parallax moves photo, marks and light at different depths; hover brings back a little colour.
- Monospace labels (JetBrains Mono) for the IT/systems voice; sidebar shows live local time.
- Stat tiles carry only verifiable facts (degree and year, Dean's Lister years, project count).

**Constraints:** no horizontal overflow from 320px up; no layout shift; transform/opacity-only motion; listeners, timers and frames cleaned up; `prefers-reduced-motion` honoured; contact action, validation, site config, metadata, case-study pages and sitemap keep working.

**Order:** Overview + shell first for the owner's review (other sections are labelled placeholders), then the remaining sections, then removal of the unused Mina sections.
