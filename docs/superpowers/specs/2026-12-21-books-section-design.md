# Field Notes (Books First) — Design Spec

Date: 2026-12-21
Status: Draft for approval

## Intent & Why

Keep Akhil's developer portfolio (`/`, `/blogs/`, `/projects/`, `/cv/`) strictly focused on Ruby on Rails and engineering, while giving personal "life" sections (books today; travel, films, notes, photos later) their own cohesive home under `/journal/` ("Field Notes") with the warm paper-and-serif journal look from the earlier Field Notes spec.

## Goals, Non-Goals, Anti-Goals

- **Goals:**
  - Add a single `Journal` link to the main portfolio navbar (desktop + mobile) pointing to `/journal/`, keeping the developer nav clean.
  - Create the `Journal.astro` layout with the warm paper/serif visual direction (`journal` light + `journal-night` dark theme toggle, Fraunces + Source Serif 4 + Caveat + JetBrains Mono fonts loaded only on journal pages) and a `"← developer site"` link back to `/`.
  - Ship `/journal/` (minimal hub introducing Field Notes with a live Books shelf preview card and room for Travel/Films/Notes later) and `/journal/books/` (full bookshelf of all 31 books: 27 English + 4 Malayalam, including *The Vegetarian*).
  - Store all books in a single Zod-validated file (`src/content/books.json` via Astro `file()` loader) with optional `note`, `rating`, and `status` fields so adding a new book or takeaway is effortless.
  - Emit valid Schema.org `CollectionPage` + `BreadcrumbList` + `ItemList` of `Book` entities (attributing each book to its own author while keeping `about` linked to `/#person`).
- **Non-Goals:**
  - Travel map, films, notes, photo sets, or individual `/journal/books/<slug>/` review pages (those remain future slices of Field Notes).
  - Changing any existing developer page layout, theme, or dev RSS feed.
- **Anti-Goals:**
  - Cluttering the developer navbar with separate `/books`, `/travel`, `/films` links.
  - Broken/hotlinked book covers or leaking journal CSS/fonts onto developer pages.

## Constraints

- Astro v5 + Tailwind CSS + daisyUI (`terminal-dark` / `terminal-light` untouched; `journal` / `journal-night` added and scoped to journal pages).
- Never run `eslint --fix` on `.astro` files.
- No AI attribution trailers in git commits.

## Approaches Considered

1. **Personal `/journal/` hub on the same site ("Field Notes") starting with Books (`src/content/books.json`) (Picked):** One link in dev nav, distinct warm paper/serif identity for personal life, zero boilerplate to add books, and ready to host Travel/Films/Notes later in the same repo/deploy.
2. **Separate subdomain (`life.akhilgkrishnan.me`):** Cleanest separation, but requires a second site/deployment to maintain.
3. **Top-level `/books/` in the dev terminal theme:** Simple for one section, but crowds the professional navbar once travel/films are added.

## Design Decisions

- **Routes & Navigation:**
  - Main dev navbar (`src/partials/Navbar.astro`, desktop + mobile): add one `Journal` (`/journal/`) item.
  - `/journal/`: Field Notes landing page with brief intro, featured Bookshelf section (count + sample covers linking to `/journal/books/`), and upcoming placeholders (Travel, Films, Notes — clearly marked "coming soon" or kept minimal so the page feels complete without looking empty).
  - `/journal/books/`: Full interactive bookshelf of all 31 books with stats (`31 books · 2 languages`), language (`All`, `English`, `Malayalam`) and category (`All`, `Personal Growth`, `Finance`, `Fiction`, `Philosophy`, `Biography`) filter pills powered by lightweight vanilla JS (zero React; degrades gracefully to showing all books).
- **Visual System (`Journal.astro` + `tailwind.config.js`):**
  - Scoped to `data-theme="journal"` (light: paper `#F5EFE3`, card `#FBF8F1`, ink `#2B2118`, muted `#6B5B4B`, accent `#B5482B`, accent-2 `#2F5D62`) and `data-theme="journal-night"` (dark: paper `#1E1B16`, card `#2A251E`, ink `#EDE4D3`, muted `#A8998A`, accent `#E07A5F`, accent-2 `#7FB3B5`).
  - Independent theme preference stored in `sessionStorage` under `journal-theme` (default `journal` light) so toggling dark mode in Journal does not affect the terminal dev site.
  - Google Fonts (`Fraunces`, `Source Serif 4`, `Caveat`, `JetBrains Mono`) loaded only in `Journal.astro`.
  - Clean book card design: crisp 2:3 book cover with subtle shadow and hover lift, title, author, Malayalam/English badge + category tag, optional rating/note if present.
- **Content Model (`src/content/books.json`):**
  - Loaded via Astro `file('src/content/books.json')` in `src/content.config.ts` and validated by `bookSchema` in `src/content/_schemas.ts`:
    - `id`, `title`, `author`, `language` (`English` | `Malayalam`), `category`, optional `titleEn`, `cover`, `status`, `rating`, `note`.
- **Covers:**
  - Stored locally under `public/assets/images/books/`.
  - Fetched from Open Library / Google Books for English titles; cropped cleanly from Akhil's uploaded photos for *Mathilukal* and *ആഗ്രഹിക്കുന്നത് നേടാൻ*; styled warm-paper typographic book cover fallback for any title without a cover image.
- **SEO & JSON-LD:**
  - `src/utils/schemaMarkup.ts`: extend `SchemaItemEntry` to support `type: 'Book'` with `bookAuthor` so `ItemList` emits valid `Book` schema with each book's real author.

## Left to the Builder

- Exact category assignments for the 31 books, cover fetching/cropping script, responsive grid details, and `bun run build` verification.
