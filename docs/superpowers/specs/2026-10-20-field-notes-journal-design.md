# Field Notes — personal journal section

Date: 2026-10-20
Status: Draft for review

## Goal

Add a personal section to akhilgkrishnan.me for backpacking travel, book reviews,
film reviews, personal essays and photo sets, with its own "travel journal" look,
without changing the terminal-themed developer pages or weakening their
Rails-developer SEO.

**Audience:** friends, fellow travellers and readers — not recruiters.
**Success looks like:** Akhil can add a trip, book, film, note or photo set by
writing one Markdown file (plus photos) and pushing; the section looks distinct
from the dev site; pages are fast, accessible and indexable under his name.

## Decisions (agreed)

| Topic | Decision |
|---|---|
| Placement | Same site and repo, under `/journal/` |
| Visible name | "Field Notes" (URL prefix stays `/journal/`) |
| Content types (v1) | Trips + world map, books, films (separate sections), notes, photo sets |
| Visual direction | Travel journal: paper tones, serif type, stamp motifs |
| Photos | Stored in the repo next to their Markdown, optimised by Astro at build |
| Architecture | One Astro app; new `Journal.astro` layout + daisyUI `journal` theme; one content collection per type; build-time SVG map |

## Information architecture

| URL | Page |
|---|---|
| `/journal/` | Intro line, world map with country counter, latest trip, currently reading/watching, recent notes |
| `/journal/travel/` | Trips grouped by year, stamped with country |
| `/journal/travel/<trip>/` | Trip story: hero, route, dates, budget/day, body, photos |
| `/journal/travel/countries/<code>/` | Country page: map highlight, memory line, year first visited, all trips there |
| `/journal/books/` | Bookshelf: Reading / Read / Want to read, rating filter |
| `/journal/books/<book>/` | Book review |
| `/journal/films/` | Film log by date watched, rating filter |
| `/journal/films/<film>/` | Film review |
| `/journal/notes/`, `/journal/notes/<slug>/` | Essays |
| `/journal/photos/`, `/journal/photos/<set>/` | Photo sets, grid + lightbox |
| `/journal/rss.xml` | Journal-only feed (trips, notes, book and film reviews) |

**Navigation:** the dev navbar gains one `./journal` item; nothing else on dev
pages changes. The journal nav links back with "← developer site".

**SEO:** every journal page has its own canonical, Open Graph tags and JSON-LD,
with the author `@id` pointing to the existing `/#person` entity:
trips and notes → `BlogPosting`; books → `Review` of `Book`; films → `Review` of
`Movie`; list pages → `CollectionPage` + `BreadcrumbList`. Journal pages are in
the sitemap. The existing dev RSS feed is unchanged.

## Content model

All under `src/content/journal/`, each a content collection with a Zod schema
(`astro/zod`) using the `glob`/`file` loaders, following `src/content.config.ts`.
Images are referenced with relative paths through the `image()` schema helper so
Astro optimises them.

```
src/content/journal/
  trips/<slug>/index.md      + photos
  books/<slug>.md            + cover
  films/<slug>.md            + poster
  notes/<slug>.md
  photos/<slug>/index.md     + photos
  countries.yaml
```

**countries.yaml** (source of truth for the map; independent of trips):
`code` (ISO 3166-1 alpha-2), `name`, `firstVisited` (year), `memory?` (one line),
`marker?` (`[lng, lat]`, required for countries too small for the map, e.g. VA, QA).

Initial list (12, from Akhil's Instagram bio/highlights plus his confirmation of
Vatican City; more can be added any time): IN, AE, QA, CA, US, MX, NL, BE, FR, ES, IT, VA.
India counts as visited. `firstVisited` years and memory lines are left for
Akhil to fill; the sample uses placeholders clearly marked in the file.

**Trip:** `title`, `summary`, `countries` (alpha-2 codes, ≥1), `startDate`,
`endDate`, `hero` (image), `route?` (ordered place names), `budgetPerDay?`
(`{ amount, currency }`), `tags?`, `photos?` (`{ src: image, caption? }[]`),
`draft` (default false). `photos` renders as a `PhotoGrid` after the story;
individual images can also be placed inline in the body with standard Markdown
relative paths, which Astro optimises too.

**Book:** `title`, `author`, `cover` (image), `status` (`reading` | `read` |
`want`), `rating?` (1–5, step 0.5; required when `status` is `read`),
`finished?` (date), `genre?`, `pages?`, `verdict?` (one line), `draft`. Review is
the body.

**Film:** `title`, `director`, `year`, `poster` (image), `watched` (date),
`rating` (1–5, step 0.5), `runtime?` (minutes), `genre?`, `rewatch` (default
false), `verdict?`, `draft`. Review is the body.

**Note:** `title`, `summary`, `date`, `tags?`, `cover?` (image), `draft`.

**Photo set:** `title`, `date`, `country?` (alpha-2), `cover` (image),
`photos` (`{ src: image, caption? }[]`, display order), `draft`.

**Rules**
- `draft: true` entries render in dev (with a DRAFT stamp) and are excluded from
  production pages, sitemap and RSS.
- A trip or photo set referencing a code not in `countries.yaml` fails the build
  with a message naming the file and code.
- A missing image fails the build (Astro's default).
- One sample entry per type ships with the feature, marked as samples, for Akhil
  to replace.

## Visual design system

daisyUI theme `journal` (light) and `journal-night` (dark), added to the
existing `tailwind.config.js` alongside the terminal themes.

| Token | Light | Dark | Use |
|---|---|---|---|
| paper | `#F5EFE3` | `#1E1B16` | page background |
| card | `#FBF8F1` | `#2A251E` | cards, photo mounts |
| ink | `#2B2118` | `#EDE4D3` | body text |
| ink-muted | `#6B5B4B` | `#A8998A` | dates, captions |
| accent | `#B5482B` | `#E07A5F` | links, map fill, stamps |
| accent-2 | `#2F5D62` | `#7FB3B5` | ratings, tags |

Fonts (Google Fonts, `display=swap`, loaded only on journal pages): Fraunces
(headings), Source Serif 4 (body), Caveat (dates, captions, margin notes only),
JetBrains Mono (small metadata labels: budget, runtime, ISO codes).

Signature details: SVG passport stamp per trip card (country code + year,
slightly rotated); white photo mounts with a slight tilt on list cards (straight
inside stories); CSS-only paper grain (~1 KB); stamped rating marks.

Layout: text column max ~680px with full-bleed photo breakouts; card grid on
desktop, single column on mobile; no horizontal scroll at 360px.

Isolation: journal pages set `data-theme="journal"` on `<html>`; journal CSS is
scoped under that attribute. Dev pages are unchanged.

## Components and data flow

Markdown + `countries.yaml` → content collections (schema-validated) → static
pages at build time. No server runtime.

- `src/components/seo/SeoHead.astro` — the meta/OG/canonical/JSON-LD logic
  extracted from `Base.astro`, used by both `Base.astro` and `Journal.astro`.
  `Base.astro` output must be byte-identical in `<head>` content after the
  extraction (verified by diffing the build).
- `src/templates/Journal.astro` — theme, fonts, journal nav/footer, `SeoHead`.
- `WorldMap.astro` — inline SVG from `world-atlas` (110m TopoJSON) projected at
  build with `d3-geo` + `topojson-client` (build-time only; zero client JS).
  Alpha-2 → numeric mapping via `i18n-iso-countries`. Visited countries filled
  with accent and linked to their country page; `marker` coordinates render as
  dots. Each country path has a `<title>`; visited ones are focusable links.
- `Stamp.astro` (code, year), `Rating.astro` (value → marks + "4.5 out of 5"
  text), `TripCard`, `BookCard`, `FilmCard`, `NoteCard`, `PhotoSetCard`.
- `PhotoGrid.astro` — `<Picture>` with AVIF/WebP, explicit width/height, first
  image eager, rest lazy; links to full-size images.
- `lightbox.ts` — ~2 KB vanilla JS: open on click, arrows/swipe, Esc to close,
  focus trap. Without JS, grid links open the image.
- Books/films filters — buttons toggling a `data-*` attribute; CSS hides
  non-matching cards. Without JS, all cards show.
- Journal pages ship no React.

Edge cases: a country with no trips shows its memory line, year and "Story
coming soon"; empty sections show a short placeholder line rather than an empty
grid.

## Testing and verification

- `astro build` validates every schema; sample entries exercise every field.
- `scripts/check-build.mjs` (run after build, added as `bun run check:build`):
  every HTML page under `dist/journal/` has exactly one `<h1>`, a canonical,
  parseable JSON-LD, a description ≤160 chars, and no broken internal links;
  every `<img>` has alt text and dimensions. Exits non-zero on failure.
- `SeoHead` extraction: diff `<head>` of all existing dev pages before/after.
- Manual: both themes checked for WCAG AA contrast on text tokens; keyboard pass
  over map, filters and lightbox; mobile width 360px.

## Out of scope (v1)

Comments, search, a CMS or admin UI, Instagram/Goodreads/Letterboxd import,
interactive pan/zoom map, trip route maps, i18n, newsletter changes.

## Open items for Akhil

- Any country beyond the 12 listed (the stated total was "13+").
- `firstVisited` year and optional memory line per country.
