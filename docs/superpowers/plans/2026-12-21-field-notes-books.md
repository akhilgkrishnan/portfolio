# Field Notes (Books First) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a personal `/journal/` ("Field Notes") section with a warm paper-and-serif layout to `akhilgkrishnan.me`, starting with `/journal/books/` showcasing Akhil's 31-book collection (27 English, 4 Malayalam) with local covers and category/language filtering.

**Architecture:** Extend Astro content collections with a single Zod-validated `books` collection (`src/content/books.json` via Astro's `file()` loader), add scoped `journal` / `journal-night` daisyUI themes and a standalone `Journal.astro` template that keeps developer pages untouched, link `/journal/` once from `Navbar.astro`, and emit valid `CollectionPage` + `Book` JSON-LD via `src/utils/schemaMarkup.ts`.

**Tech Stack:** Astro 7, Tailwind CSS 3 + daisyUI 3, TypeScript, Zod (`astro/zod`), vanilla JS for client-side shelf filtering.

**Spec:** `docs/superpowers/specs/2026-12-21-books-section-design.md`

## Global Constraints

- Keep existing `terminal-dark` and `terminal-light` developer pages untouched in styling, fonts, and layout.
- Add only one `Journal` (`/journal/`) link to `src/partials/Navbar.astro` (desktop + mobile).
- Never run `eslint --fix` on `.astro` files (only `.ts`/`.tsx` if linting).
- No AI attribution trailers in git commits.
- Include both `Akhil G Krishnan` and `Akhil Krishnan` in SEO metadata where appropriate, and attribute `Book` JSON-LD items to each book's real author (not Akhil).

## Review Focus

- **Book JSON-LD author attribution:** `ItemList` entries of `type: 'Book'` must emit each book's real author (`{ '@type': 'Person', name: bookAuthor }`), not `{ '@id': PERSON_ID }` — verified in Task 1 and Task 4.
- **Missing or placeholder cover images:** Open Library returns 1x1 GIFs (43 bytes) for missing ISBNs/covers; every saved cover must be verified as a real image (>2 KB), and books without a cover must render a clean typographic fallback card — verified in Task 2 and Task 4.
- **Combined language + category filter yielding 0 matches:** Selecting a combination with no matching books (e.g. `Malayalam` + `Finance`) must show a friendly empty-filter message and reset button instead of a blank area — verified in Task 4.
- **Theme isolation between dev site and Journal:** Toggling dark/light mode in `/journal/` uses `sessionStorage['journal-theme']` and must not overwrite `sessionStorage['data-theme']` used by the terminal site — verified in Task 3.
- **Malayalam script rendering & transliteration:** Malayalam titles (`വഴിത്തിരിവുകൾ`, `ജീവിതവിജയത്തിന്`, `മതിലുകൾ`, `ആഗ്രഹിക്കുന്നത് നേടാൻ`) must render legibly with system Malayalam fallback fonts alongside optional `titleEn` transliteration — verified in Task 4.

---

### Task 1: Book Content Schema, 31-Book Dataset, and `Book` JSON-LD Support

**Files:**
- Modify: `src/content/_schemas.ts`
- Modify: `src/content.config.ts`
- Create: `src/content/books.json`
- Modify: `src/utils/schemaMarkup.ts`

**Interfaces:**
- Consumes: `astro/zod`, `astro/loaders` (`file`), `astro:content` (`defineCollection`)
- Produces:
  - `bookSchema` and `BookItem` type in `src/content/_schemas.ts`
  - `books` collection in `src/content.config.ts`
  - Extended `SchemaItemEntry` (`type?: 'SoftwareSourceCode' | 'CreativeWork' | 'BlogPosting' | 'Book'`, `bookAuthor?: string`, `inLanguage?: string`) in `src/utils/schemaMarkup.ts`

- [ ] **Step 1: Add `bookSchema` and `BookItem` to `src/content/_schemas.ts`**

Add `bookSchema` with fields:
- `id: z.string()`
- `title: z.string()`
- `titleEn: z.string().optional()`
- `author: z.string()`
- `language: z.enum(['English', 'Malayalam'])`
- `category: z.enum(['Personal Growth', 'Finance', 'Fiction', 'Philosophy', 'Biography'])`
- `cover: z.string().optional()`
- `status: z.enum(['read', 'reading', 'shelf']).optional()`
- `rating: z.number().min(1).max(5).optional()`
- `note: z.string().optional()`

Export `type BookItem = z.infer<typeof bookSchema>`.

- [ ] **Step 2: Register `books` collection in `src/content.config.ts`**

Import `file` from `'astro/loaders'` and `bookSchema` from `'./content/_schemas'`. Register:
`const books = defineCollection({ loader: file('src/content/books.json'), schema: bookSchema });`
and export `collections = { post, project, books }`.

- [ ] **Step 3: Create `src/content/books.json` with all 31 books**

Populate the JSON array with all 27 English books (including *The Vegetarian* by Han Kang) and 4 Malayalam books (`വഴിത്തിരിവുകൾ`, `ജീവിതവിജയത്തിന്`, `മതിലുകൾ`, `ആഗ്രഹിക്കുന്നത് നേടാൻ` with `titleEn` transliterations), each with a kebab-case `id`, accurate `author`, `language`, and `category`.

- [ ] **Step 4: Extend `src/utils/schemaMarkup.ts` for `Book` items**

Update `SchemaItemEntry` to allow `'Book'` in `type`, plus optional `bookAuthor?: string` and `inLanguage?: string`, and make `description` and `url` optional when `type === 'Book'`. In `generatePageJsonLd`, when building `itemListElement`:
- If `entry.type === 'Book'`, set `author: { '@type': 'Person', name: entry.bookAuthor }` (never `{ '@id': PERSON_ID }`), include `inLanguage` if provided, and omit `url`/`description` if undefined.
- Preserve existing behavior for all non-Book types.

- [ ] **Step 5: Verify types and Astro content collection build**

Run: `bun run build-types && bun run build`
Expected: Zero TypeScript errors; Astro validates all 31 entries in `src/content/books.json` and builds cleanly.

- [ ] **Step 6: Commit**

```bash
git add src/content/_schemas.ts src/content.config.ts src/content/books.json src/utils/schemaMarkup.ts
git commit -m "feat(journal): add books content collection and Book JSON-LD support"
```

---

### Task 2: Local Book Covers (`public/assets/images/books/`)

**Files:**
- Create: `public/assets/images/books/<id>.jpg` (for books with verified covers)
- Modify: `src/content/books.json` (populate `cover` paths for verified files)

**Interfaces:**
- Consumes: `src/content/books.json`, uploaded cover photos for *Mathilukal* and *ആഗ്രഹിക്കുന്നത് നേടാൻ*
- Produces: Local cover images under `public/assets/images/books/` referenced by `cover` in `src/content/books.json`

- [ ] **Step 1: Fetch English book covers from Open Library / Google Books**

Run a one-off script in the scratch directory (not committed to repo) that queries Open Library Search / Google Books API for each book's title + author, downloads medium/large cover images into `public/assets/images/books/<id>.jpg`, and rejects any file under 2 KB or non-image content-type.

- [ ] **Step 2: Extract Malayalam covers from uploaded photos**

Rotate and crop the clean front covers from the user's uploaded photos for:
- `mathilukal.jpg` (from `uploaded_media_5`)
- `aagrahikkunnathu-nedaan.jpg` (from `uploaded_media_4`)

Save into `public/assets/images/books/`. For Malayalam books without clean front-cover photos (`vazhithirivukal`, `jeevithavijayathinu`), try Open Library/Google Books; if unavailable, omit `cover` so the warm-paper typographic cover fallback renders cleanly.

- [ ] **Step 3: Update `src/content/books.json` with verified `cover` paths**

Set `"cover": "/assets/images/books/<id>.jpg"` only for books whose file exists and passes the >2 KB valid image check.

- [ ] **Step 4: Verify all referenced cover files**

Run a shell/node check confirming every `cover` in `src/content/books.json` exists under `public/` and is a valid JPEG/PNG/WebP >2 KB, and run `bun run build`.
Expected: All referenced covers exist and pass validation; build succeeds.

- [ ] **Step 5: Commit**

```bash
git add public/assets/images/books src/content/books.json
git commit -m "feat(journal): add local book cover images"
```

---

### Task 3: Journal Theme System, `Journal.astro` Layout, and Dev Navbar Link

**Files:**
- Modify: `tailwind.config.js`
- Create: `src/styles/journal.css`
- Create: `src/templates/Journal.astro`
- Modify: `src/partials/Navbar.astro`

**Interfaces:**
- Consumes: `AppConfig` (`src/utils/AppConfig.ts`), `generatePageJsonLd` (`src/utils/schemaMarkup.ts`)
- Produces:
  - `journal` and `journal-night` daisyUI themes in `tailwind.config.js`
  - `src/templates/Journal.astro` accepting `{ head, currentPath }` props (matching `Base.astro`'s `head` shape)
  - Scoped journal utility classes in `src/styles/journal.css`

- [ ] **Step 1: Add `journal` and `journal-night` themes and serif font families to `tailwind.config.js`**

Add `fontFamily` extensions (`serif`, `display`, `hand`) alongside existing `mono`, and append `journal` (paper `#F5EFE3`, card `#FBF8F1`, ink `#2B2118`, accent `#B5482B`, secondary `#2F5D62`) and `journal-night` (`#1E1B16`, `#2A251E`, `#EDE4D3`, `#E07A5F`, `#7FB3B5`) to `daisyui.themes` without altering `terminal-dark` or `terminal-light`.

- [ ] **Step 2: Create `src/styles/journal.css`**

Define scoped CSS custom properties and styles under `[data-theme="journal"]` and `[data-theme="journal-night"]` for:
- Paper background with subtle CSS grain overlay
- Surface card, border, ink, muted ink, terracotta accent, and teal secondary colors
- Active/inactive filter pill states and book cover shadow/hover lift
- Malayalam-friendly serif fallback font stack

- [ ] **Step 3: Create `src/templates/Journal.astro`**

Build the journal page shell:
- `<html lang="en" data-theme="journal">` with inline theme init reading `sessionStorage.getItem('journal-theme') || 'journal'` (independent of dev `data-theme`)
- Full SEO `<head>` (canonical, robots, OG, Twitter, JSON-LD via `generatePageJsonLd`)
- Google Fonts (`Fraunces`, `Source Serif 4`, `Caveat`, `JetBrains Mono`) loaded only on journal pages
- Clean journal header: `← developer site` link to `/`, `Field Notes` brand link to `/journal/`, `Books` link to `/journal/books/`, and light/dark journal theme toggle button
- Minimal journal footer linking back to `akhilgkrishnan.me`

- [ ] **Step 4: Add `Journal` link to `src/partials/Navbar.astro`**

Add one `Journal` (`/journal/`) item to the desktop menu (between `Resume` and `Contact`) and one `/journal` item to the mobile full-screen overlay menu (`Personal bookshelf & field notes`).

- [ ] **Step 5: Verify build and theme isolation**

Run: `bun run build-types && bun run build`
Expected: Clean build; existing dev pages still default to `terminal-dark` and do not load journal Google Fonts.

- [ ] **Step 6: Commit**

```bash
git add tailwind.config.js src/styles/journal.css src/templates/Journal.astro src/partials/Navbar.astro
git commit -m "feat(journal): add Field Notes layout, themes, and navbar link"
```

---

### Task 4: `/journal/` Hub and `/journal/books/` Bookshelf Pages

**Files:**
- Create: `src/components/BookCard.astro`
- Create: `src/pages/journal/index.astro`
- Create: `src/pages/journal/books/index.astro`

**Interfaces:**
- Consumes: `Journal.astro`, `books` content collection (`getCollection('books')`), `BookItem` type
- Produces: Static pages `/journal/` and `/journal/books/`

- [ ] **Step 1: Create `src/components/BookCard.astro`**

Render an `<article>` with `data-language={book.language}` and `data-category={book.category}`:
- 2:3 cover frame: renders `<img>` (`loading="lazy"`, `decoding="async"`, descriptive `alt`) when `book.cover` is set, or a styled warm-paper typographic book cover (title + author + subtle spine detail) when `book.cover` is omitted
- Title (`<h3>`), optional `titleEn` italic subtitle for Malayalam titles, author line, subtle category + language metadata badges, and optional `note` / `rating` if present

- [ ] **Step 2: Create `src/pages/journal/index.astro`**

Field Notes landing page using `Journal.astro`:
- Warm editorial intro ("Field Notes" — personal side of Akhil G Krishnan outside code)
- Featured **Bookshelf** card showing live count (`31 books · 27 English · 4 Malayalam`), a strip of 5–6 book covers, and a `"Browse the bookshelf →"` link to `/journal/books/`
- Compact "Coming soon" shelf markers for Travel, Films, and Notes so the hub feels intentional and ready to grow

- [ ] **Step 3: Create `src/pages/journal/books/index.astro`**

Bookshelf page using `Journal.astro`:
- Header with title ("Bookshelf"), brief subtitle, and stats strip (total count, English count, Malayalam count, category count)
- Filter bar with Language pills (`All`, `English`, `Malayalam`) and Category pills (`All`, `Personal Growth`, `Finance`, `Fiction`, `Philosophy`, `Biography`), plus a live results counter (`Showing 31 of 31 books`)
- Responsive grid (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6`) rendering all 31 `<BookCard />` items
- Friendly empty-filter message with a `"Reset filters"` button (hidden by default)
- Inline vanilla JS wiring `aria-pressed`, combined `language` + `category` filtering, live count, and reset button (all books visible if JS is disabled)
- SEO head with `collectionPage: true`, `breadcrumbs` (`Home` → `Field Notes` → `Books`), and `itemList` of `Book` entries with each book's real `bookAuthor`

- [ ] **Step 4: Run full build and verification checks**

Run:
1. `bun run build-types && bun run build`
2. Verify `dist/journal/index.html` and `dist/journal/books/index.html` exist, have valid parseable JSON-LD (`Book` items use each book's author, not `/#person`), contain all 31 books including *The Vegetarian* and all 4 Malayalam titles, and have zero broken `/assets/images/books/` references.
3. Run `bunx eslint src/content/_schemas.ts src/content.config.ts src/utils/schemaMarkup.ts` (never `.astro`).

- [ ] **Step 5: Commit**

```bash
git add src/components/BookCard.astro src/pages/journal/index.astro src/pages/journal/books/index.astro
git commit -m "feat(journal): add Field Notes hub and Bookshelf page"
```
