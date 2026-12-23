# CLAUDE.md

## Project Overview

Personal portfolio website for Edoardo Vincenzi (Senior Software Engineer — Frontend / Full Stack).
Single-page application with anchor-based navigation, bilingual support (Italian/English), and a hero name that docks into the navbar on scroll.

**Live site:** https://www.edoardovincenzi.com

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript 5 (strict mode)
- **UI:** React 19
- **Styling:** Tailwind CSS 4 (utility-first, dark theme only)
- **Animations:** CSS and native browser APIs, no library
- **i18n:** next-intl 4 — cookie-based locale (`"it"` default, `"en"` alternate)
- **Package Manager:** pnpm

## Commands

```bash
pnpm run dev      # Start dev server (localhost:3000)
pnpm run build    # Production build
pnpm run start    # Start production server
pnpm run lint     # Run ESLint (next/core-web-vitals + typescript)
```

No test runner is configured. Linting is the primary code quality check; `node lib/feed.test.mjs` checks the trading demo logic.

## Project Structure

```
app/
  layout.tsx          # Root layout: fonts, metadata, NextIntlClientProvider, analytics
  page.tsx            # Home page: JSON-LD structured data, section composition
  globals.css         # Tailwind import, CSS variables, custom animations
  icon.tsx            # Dynamic favicon (ImageResponse)
  opengraph-image.tsx # Dynamic OG image for social sharing
  robots.ts           # Robots.txt config
  sitemap.ts          # Sitemap config
  llms.txt/route.ts   # The whole profile as English Markdown for agents, built from en.json

components/           # All UI components
  Header.tsx          # Sticky nav: skip link, section links, language switcher
  DockingName.tsx     # Hero name that shrinks into the navbar logo on scroll (client)
  LanguageSwitcher.tsx# IT/EN toggle with cookie persistence (client)
  HeroSection.tsx     # Name, role, CTAs
  AboutSection.tsx    # Bio
  MobileMenu.tsx      # Full-screen menu under `md:`, native popover (client)
  FreelanceProjects.tsx # The freelance job: sticky bar plus one full-width sheet per project, each with its own colour and layout
  SectionLinks.tsx    # Nav links that mark the section being read (client, logic in lib/useCurrentSection.ts)
  ProjectIndex.tsx    # Sticky freelance bar that marks the project being read (client)
  TodubaDemo.tsx      # Before/after refactoring, CSS only (radios + `:has()`)
  TradingDemo.tsx     # Price chart the visitor can disconnect, plays once by itself, drawn on a canvas (client, logic in lib/feed.ts)
  RedDemo.tsx         # Claim stages across four user roles, plays once by itself when in view (client)
  MeappDemo.tsx       # A garment travels from the app to the two back offices (client)
  MomDemo.tsx         # Investment simulator (client)
  ExperienceSection.tsx # Career, newest first: freelance with its projects, Primaton in full, earlier jobs as `<details>` rows
  BuildRace.tsx       # Primaton build times replayed at real speed (client)
  SkillsSection.tsx   # Skills, needs and the skills each need takes
  SkillPicker.tsx     # "What do you need?": four skills large, the rest folded (client)
  EducationSection.tsx# Education and courses
  ContactSection.tsx  # Email, social links, footer
  BackToTop.tsx       # Link back to the top, bottom right after two screens, CSS only
  CopyButton.tsx      # Copies the email address (client)

lib/
  feed.ts             # Reducer and autoplay script of the trading demo
  useCurrentSection.ts # Which section is being read, for the navbar, mobile menu and freelance bar
  prefersReducedMotion.ts # The visitor's motion setting, for the demos and DockingName
  feed.test.mjs       # Its check: `node lib/feed.test.mjs`

assets/               # Static font used by opengraph-image.tsx

i18n/
  request.ts          # Server-side locale resolution ("locale" cookie, then Accept-Language, then "it")

locales/
  en.json             # English translations
  it.json             # Italian translations

public/               # Static assets: CV PDFs (EN, IT), favicons, webmanifest
```

## Key Conventions

### Path Aliases

`@/*` maps to the project root. Always use `@/components/Foo` instead of relative paths like `../../components/Foo`.

### Component Patterns

- All components live in `components/` as flat files (no nested directories).
- Components are default-exported and named after their file (`Header.tsx` exports `Header`).
- Client components use `"use client"` directive at the top of the file.
- Server components (layout, page) use async functions with `next-intl/server` for translations.
- Sections are server components using `useTranslations`. Client components may only read the `ui` namespace: it is the only one `layout.tsx` sends to the browser.

### Styling

- Dark theme only — enforced via `color-scheme: dark` on `<html>`.
- CSS variables defined in `globals.css` and exposed to Tailwind via `@theme inline` block:
  - `--background: #121317`, `--foreground: #eceef2`, `--accent: #2238ff`
  - `--highlight: #ffe14d` (hero CTA, hover, focus, demo highlights and the MeApp sheet), `--card-border`, `--muted`, `--accent-light`
- Light sheets (Red Software, MeApp) set `data-ground="light"`: it switches the focus outline to a dark colour.
- Font: Mona Sans (variable, `wdth` axis) loaded via `next/font/google`.
- Mobile-first responsive design. Primary breakpoint: `sm:` (640px).

### Animations

- No animation library. Never move an element from a scroll listener: phones scroll apart from JavaScript, so it lags. Let `position: sticky` do the moving (see `DockingName.tsx`). Safari 26 gets the ranges of CSS scroll timelines wrong.
- Motion is limited to the hero name docking into the navbar, the trading and claim demos playing once when they appear (they stop by themselves or at the first click), one garment sent when the MeApp demo appears, and animations the visitor starts.

### Internationalization

- Two locales: `"it"` (Italian, default) and `"en"` (English).
- Locale stored in a cookie named `"locale"`. Without it, the first of `it`/`en` in `Accept-Language` is used; other languages get `en`, a missing header gets `it`.
- Translation files at `locales/en.json` and `locales/it.json`.
- All user-visible strings must be translated — never hardcode display text.
- Translation keys are namespaced: `metadata.*`, `header.*`, `hero.*`, `projects.*`, `about.*`, `skills.*`, `experience.*`, `education.*`, `contact.*`, `ui.*`.

### SEO

- Dynamic metadata generated in `layout.tsx` using `generateMetadata`.
- JSON-LD structured data (ProfilePage schema) in `page.tsx`.
- `/llms.txt` gives agents the full profile in English; it is linked from the footer and follows `en.json` by itself.
- Dynamic OG image and favicon generators in `app/`.
- Sitemap and robots.txt configured as Next.js route handlers.

### Accessibility

- Semantic HTML: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`.
- Skip-to-content link in Header targeting `#main-content`.
- ARIA attributes (`aria-label`, `aria-labelledby`, `aria-hidden`, `role`) used throughout.
- Sliders in the project demos are native range inputs, so they work from the keyboard.
- Section IDs for anchor navigation: `#experience` (and one per freelance project, e.g. `#toduba`), `#about`, `#skills`, `#education`, `#contact`.

## Configuration Files

| File | Purpose |
|---|---|
| `tsconfig.json` | TypeScript: strict, ES2017 target, bundler resolution, `@/*` alias |
| `eslint.config.mjs` | ESLint 9 flat config: next/core-web-vitals + typescript |
| `postcss.config.mjs` | PostCSS with `@tailwindcss/postcss` plugin |
| `next.config.ts` | Next.js config with next-intl plugin and catch-all redirect to `/` |

## Adding New Content

### New Section

1. Create `components/NewSection.tsx` with `"use client"` if it uses hooks/animations.
2. Add translation keys under a new namespace in both `locales/en.json` and `locales/it.json`.
3. Import and place the component in `app/page.tsx` within `<main>`.
4. Add a section `id` for anchor navigation and update Header if needed.

### New Experience Entry

The first two entries are laid out by hand (freelance, Primaton); the rest become rows.

Add the entry to `experience.items` in both locale files with: `period`, `role`, `company`, and `points` (array).

### New Project

Add it to `projects.items` in both locale files, keyed by id, with `name`, `short`, `kind` and `points`. Then add its sheet to `FreelanceProjects.tsx` with its own layout and demo or figure.

### New Skill

Add it to `SKILLS` in `SkillsSection.tsx` and to the `NEEDS` it serves (`lead`: four, shown large; `also`: listed below). If its name needs translating, use a key and add it to `skills.names` in both locale files. A new need also takes a label in `skills.needs`.
