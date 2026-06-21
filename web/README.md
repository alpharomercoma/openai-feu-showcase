# FEU Tech · AI Asset Showcase

A Next.js website that showcases, per FEU Tech academic program, **AI-generated
assets** as paired **prompt → output**. Built in FEU Tech green & gold (60/30/10),
laid out as an **interactive console** (green topbar + program sidebar +
viewer-forward detail pages). Assets are generated with OpenAI Codex.

Engineering is live today (Civil, Mechanical, Computer); Electrical, IT, CS, and
Multimedia Arts are first-class in the nav and marked "coming soon".

## Stack

- Next.js 16 (App Router, Turbopack, fully static) · React 19 · TypeScript
- Tailwind CSS v4 (CSS-first `@theme`) · `@tailwindcss/typography`
- `@google/model-viewer` (GLB orbit) · `shiki` (code) · `react-markdown` + `remark-gfm` (SPEC)
- `motion` (restrained reveals, reduced-motion aware) · `lucide-react`

## Develop

```bash
pnpm install
pnpm dev      # runs the asset sync first (predev), then next dev
```

Open http://localhost:3000.

## Build

```bash
pnpm build    # prebuild runs the asset sync, then next build (static)
pnpm start
```

## Verify (responsive)

```bash
PORT=4311 pnpm start &                       # serve the production build
BASE_URL=http://localhost:4311 pnpm verify:responsive
```

Drives **Chromium via Playwright** across phone / phablet / tablet / laptop /
desktop viewports and asserts **no horizontal overflow** and **correct content
order** (prompt → output → downloads), plus the mobile drawer toggle. Full-page
screenshots are written to `web/.verify/` (gitignored) for visual review.

## How the content works

Everything renders from a typed registry — no CMS.

- `content/types.ts` — `Program` / `Discipline` / `Project` / asset contracts.
- `content/programs.ts` — the program & discipline taxonomy (nav derives from this).
- `content/projects.ts` — the live project registry (prompt, blurb, asset paths).
- `lib/content.ts` — selectors used by the pages.

Asset files are **not** referenced from the CAD folders directly. The repo's
`.gitignore` ignores `render/` and hidden `.*.glb`, so a sync step copies what each
project needs into `public/assets/<slug>/` (which **is** committed). See
`scripts/sync-assets.mjs`.

### Add a new asset (3 steps)

1. **Drop the files** in a discipline folder at the repo root (e.g.
   `mechanical-engineering/<thing>/`): a public `*.glb`, `render/*.png`,
   `SPEC.md`, the generator `*.py`, and any downloads (`*.step`, `*.stl`, `*.dxf`).
2. **Register it twice:**
   - add a `Project` object to `content/projects.ts` (set `slug`, `prompt`,
     `outputKind`, and the `/assets/<slug>/…` paths);
   - add a matching entry to the `PROJECTS` array in `scripts/sync-assets.mjs`
     (`slug`, `dir`, `glb`, `renders` prefixes, `states`, `spec`, `source`,
     `downloads`).
3. **`pnpm build`.** The sync copies/renames files (renders are matched by prefix —
   their UTC-timestamped names are handled automatically) and the routes
   (`/projects/[slug]`) pick it up via `generateStaticParams`.

> The sync is **copy-or-keep**: when source renders are present it refreshes them;
> on a fresh clone / Vercel (where gitignored renders are absent) it keeps the
> committed copy. It only fails if an asset has *neither* a source *nor* a
> committed copy.

### Add a new program or discipline

Add one object to `content/programs.ts`. It appears in the topbar, sidebar, and
`/programs/[program]` automatically — as "coming soon" until it has live projects.

## Deploy (Vercel)

- Set **Root Directory = `web`** (the app lives in this subfolder).
- Framework auto-detected (Next.js); install with pnpm.
- `prebuild` runs the sync; `public/assets/**` is committed so no access to the
  parent CAD folders is required at build time.
- Optional: set `NEXT_PUBLIC_SITE_URL` to the production URL for correct OG/meta.

## Layout

```
web/
├── app/                 # routes: / · /programs/[program] · /projects/[slug]
├── components/
│   ├── shell/           # TopBar, Sidebar, ConsoleShell, Footer, Search
│   ├── program/         # ProjectCard, DisciplineSection, ComingSoon, StatusBadge
│   ├── project/         # PromptCard, SpecMarkdown, CodeBlock, DownloadBar, galleries
│   ├── viewer/          # model-viewer (ssr:false client boundary)
│   └── ui/              # Reveal, CopyButton
├── content/             # types + registries (the single source of truth)
├── lib/                 # content selectors + server asset reader
├── scripts/sync-assets.mjs
└── public/assets/       # generated, committed
```
