# rodbrice.github.io

Source of my personal portfolio, published at <https://rodbrice.github.io>.

A static site built with [Astro](https://astro.build) and TypeScript. It ships
plain HTML and CSS, with no client-side framework.

## Requirements

- Node.js 24 (see `.nvmrc`; Astro needs 22.23.4 or later)
- pnpm 10 (the exact version is pinned in `package.json`)

## Getting started

```sh
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:4321>.

## Scripts

| Command                 | What it does                                             |
| ----------------------- | -------------------------------------------------------- |
| `pnpm dev`              | Start the dev server                                     |
| `pnpm build`            | Build the static site into `dist/`                       |
| `pnpm preview`          | Serve the production build locally                       |
| `pnpm check`            | Type-check `.astro` and TypeScript files                 |
| `pnpm lint`             | Lint with ESLint (type-aware rules and a11y checks)      |
| `pnpm format`           | Format everything with Prettier                          |
| `pnpm format:check`     | Check formatting without writing                         |
| `pnpm test`             | Run unit tests with Vitest                               |
| `pnpm test:e2e`         | Run browser tests and axe accessibility checks on `dist` |
| `pnpm test:post-load`   | Measure what each page costs after it loads (see below)  |
| `pnpm check:images`     | Fail if a committed image still carries EXIF/XMP data    |
| `pnpm check:html`       | Validate the built HTML                                  |
| `pnpm check:links`      | Check internal links in the built site                   |
| `pnpm check:lighthouse` | Run Lighthouse on the built site against the budget      |
| `pnpm verify`           | Run all of the above, in the order CI does               |

Browser tests need Chromium once: `pnpm exec playwright install chromium`.
Lighthouse uses the Chrome it finds on the system; set `CHROME_PATH` to point it
at another build.

CI also scans the full git history for secrets with
[gitleaks](https://github.com/gitleaks/gitleaks). Images must be committed
without metadata; `exiftool -all= <file>` strips it.

## Performance budget

`pnpm verify`, and so every CI run, holds the built site to two budgets, both
measured on the same six URLs:

- `/`
- `/pt/`
- `/fr/`
- `/projects/rot-and-resolve/`
- `/pt/projects/field-operations/`
- `/fr/projects/property-management/`

The Lighthouse budget in `lighthouserc.json` checks how each page loads, as the
median of three runs. It requires performance and best practices ≥ 0.95,
accessibility and SEO = 1, largest contentful paint (LCP) ≤ 1500 ms, cumulative
layout shift (CLS) ≤ 0.05, script transfer size ≤ 20 KB (20,480 bytes), and
total blocking time (TBT) ≤ 150 ms.

Lighthouse counts blocking time only until the page becomes interactive, while
its animations keep running. The post-load test (`tests/post-load/`) covers that part: it
serves `dist/` with gzip (`scripts/serve-dist.ts`), opens each page on an
emulated phone whose CPU is four times slower, waits 8 s after the `load`
event, and records every long task with the Long Tasks API. It runs each page
three times and holds the median of each number to these limits
(`scripts/post-load-budget.ts`):

- script transferred ≤ 30 KB (30,720 bytes): the transfer size of each script
  file plus the gzipped size of the inline scripts;
- blocking after `load` ≤ 300 ms: the sum of (task − 50 ms) over the tasks that
  start after `load`;
- no task longer than 250 ms, from navigation to the end of the 8 s.

It needs no GPU, so it gives the same answer in CI. When a page goes over, the
test names the number and prints all three runs.

## Design

All colours, type sizes, spacing and motion live as CSS custom properties in
`src/styles/tokens.css`; components use those tokens rather than raw values.
Colours are defined in OKLCH for both themes with `light-dark()`. The site
follows the system theme, and the header button stores an explicit choice.

Moving between pages uses cross-document view transitions: the old page lifts
away, the new one settles in, and a project's title travels between its home
card and its case study. A small inline script in `BaseLayout.astro` names only
the title that both pages show. Browsers without cross-document view
transitions, such as Firefox, navigate normally, and reduced motion turns the
transitions off.

The home page opens with the name, its letters settling one after the other,
and a small CSS 3D scene of the field operations app (`AppFlowScene.astro`): a
report travels from the tablet through sync and the office review to PDF and
Excel documents. The scene uses generic shapes, never the real screens. A
"Pause animation" button stops every looping animation on the page (WCAG
2.2.2), a fine pointer tilts the scene by a few degrees, and reduced motion
leaves it still.

Further down the home page, scrolling drives three things. The name gains
weight and tightens over the first screen. On a wide screen, "How I work" stays
pinned while its four steps pass sideways as cards, with a bar showing how far
along they are; phones keep the plain list. A rail draws itself down the
experience timeline as the middle of the screen passes, lighting each entry's
dot. CSS scroll-driven animations do all of it where the browser has them;
elsewhere `src/scripts/motion.ts` reads each element's range from its
`data-scroll` attribute and sets its progress, and the stylesheet holds its
animation paused at that point. Reduced motion keeps everything still, the
steps listed and the rail drawn.

The field operations case study shows its field-to-office flow the way the home
page shows "How I work" (`FlowDiagram.astro`): a dark band from edge to edge,
pinned on a wide, tall enough screen while its five steps take turns under a
pipeline that lights up. The step list stays the figure's content; beside each
step, a window holds a CSS 3D scene of that step's moment, as the report goes
from the tablet to the documents. The same scroll-driven animations and
`motion.ts` fallback drive it (`ScrollFallback.astro` loads the script on both
pages). Phones and short screens keep the list, each window playing its moment
as it comes into view; reduced motion shows every moment still.

The accent colour is a single hue, currently blue (`255`). To change it, edit
`--accent-hue` in `src/styles/tokens.css` (for example `65` amber or `185`
teal); the lightness of each theme is fixed so text contrast stays within
WCAG AA.

Inter is self-hosted from `@fontsource-variable/inter` (Latin subset only) and
preloaded, with a metric-matched fallback so the layout does not shift when it
loads.

## Publishing

Every push to `main` builds the site and deploys it to GitHub Pages
(`.github/workflows/deploy.yml`). The build writes a sitemap with the
translations of each page, a `robots.txt` that points to it, and Open Graph
tags for link previews; `public/og.png` is the shared preview image.

## Languages

The site is in English at the root, Portuguese under `/pt/` and French under
`/fr/`. The locale list and URL helpers live in `src/i18n/locales.ts`; interface
strings live in `src/i18n/ui.ts`, where TypeScript requires every language to
define exactly the English keys and a unit test checks the same at runtime.
Each page declares its canonical URL and `hreflang` alternates for all three
languages.

## Projects

Each project is a Markdown file per language in
`src/content/projects/<locale>/<slug>.md`: the front matter feeds the card on
the home page (schema in `src/content.config.ts`) and the body is the case
study at `/projects/<slug>/`. Set `caseStudy: false` for a card without a page,
and `confidential: true` for private code, which adds a note that names, screens
and code are withheld; add `clientWork: false` when it is a private project of
the author's rather than client work. Set `featured: true` to list a card under
"Featured work", with a `flow` of two to four steps in words the case already
publishes: the card opens with them as a mini-flow whose steps light up in
turn, read by screen readers as one sentence, paused by the opening's "Pause
animation" button and still under reduced motion. The rest are listed as plain
rows, without a figure, under "Other engineering projects", and both groups keep the `order`. A row shows the
`kind`, the title (linked to the case study or public source), the `problem`,
the `status` and the `stack`. Each card shows a one-line `problem`,
a one-line `contribution`, a `status` (labelled per language in
`src/i18n/ui.ts`), at most six `stack` tags and one action: the case study,
else the public `source`, else a private-project note. Case studies open with
their first section, the business story, before the facts and figure. Figures
are listed in `src/data/diagrams.ts`: SVG architecture diagrams in
`src/components/Diagram.astro`, the field-to-office flow in
`src/components/FlowDiagram.astro`; a case study without one has no figure.
Rot & Resolve's case is text and its small architecture diagram, kept at its
own width (`small`), with no 3D figure, canvas or simulation.
Screenshots go in `src/assets/projects/` and are listed under `media`; the case
study shows them, with their captions, in a "Screenshots" section after the
facts, and Astro serves them as responsive WebP. Set `website` for a project
that can be visited: its card or row gets a "Visit the site" link, and its case
study a button under the summary and a website line in the facts. The build
fails if a project is missing in a language, its translations disagree on
order, stack, `caseStudy`, `featured`, `status`, visibility, `source`,
`website` or the number of `flow` steps, a featured project has no
`flow`, or its card would have no action. Each skill group in
`src/data/experience.ts` lists the `projects` where it appears; the home page
links them to their case study, or to their card when there is none.

## Project structure

```text
public/          Static files copied as-is
scripts/         Repository checks, with their unit tests
src/components/  Header, footer, project cards, language picker and theme toggle
src/content/     Projects, one Markdown file per language
src/data/        Public profile links
src/i18n/        Locales, URL helpers and interface strings
src/layouts/     Page shells
src/lib/         Pure helpers, with unit tests
src/pages/       One file per route
src/scripts/     Client-side logic, with unit tests
src/styles/      Design tokens, reset and global styles
tests/e2e/       Playwright browser and accessibility tests
tests/post-load/ Playwright post-load performance test
```

## License

The source code is released under the [MIT License](LICENSE).

The written content, images and personal branding of the site are not covered
by that license: © Roduit Brice, all rights reserved.
