# Quiet Room — Phase 1

A DIY focus companion for ADHD/autistic brains. Nine features you switch on and off,
saved as named setups. Phase 1 has no AI calls and no realtime infrastructure.

**Run it right now, before any accounts exist:**

```bash
npm install
npm run dev
```

With no `.env.local`, the app runs in **local mode** — everything works, data lives in
this browser only. Fill in Supabase keys later and the same code switches to cloud mode.
See `SETUP.md` for the account-by-account walkthrough.

---

## The one rule

The app shell does not know what features exist. It reads `src/features/registry.ts`.
Nothing else may reference a feature by name.

Adding feature #10 = **one folder + one entry in the registry array.** No changes to the
shell, the toggle screen, or presets. If a change ever requires touching those, the
architecture has been broken — fix that instead of shipping the change.

## Layout

```
src/
  app/              shell, routes, quick-action dock, session sheets
  features/
    registry.ts     ← the array. everything else reads it
    ids.ts          ← stable feature ids, never rename after shipping
    types.ts        ← FeatureDefinition / FeatureProps contract
    five-min-timer/ next-step-view/ task-chunking/ visible-notes/
    context-notes/  dopamine-menu/  ambient-sound/  breathing-exercise/
    movement-break/
  components/ui/    shared primitives (Button, Card, Ring, Sheet, Toggle, Field)
  lib/
    db/             repo interface + local & supabase implementations
    featureRegistry.ts, presets.ts, useTasks.ts, useSessionLog.ts, useCountdown.ts
  store/            zustand: enabled features, per-feature config, active task/session
  styles/tokens.css design tokens — colors, type, radii
supabase/migrations/ schema + RLS + storage bucket
```

A feature folder never imports another feature folder. Shared things go in `lib/` or
`components/`. Where one feature needs to know whether another is *on* (next-step view
showing the context note), it checks an id from `features/ids.ts` — a string, not code.

## Adding a feature

1. `src/features/my-thing/index.tsx` — default-export a component taking `FeatureProps`
   (`config`, `updateConfig`). Optional `types.ts` with a zod schema for its settings.
2. Add the id to `src/features/ids.ts`.
3. Add one entry to `FEATURE_REGISTRY` with `defaultEnabled: false` until you've tested it.

Set `placement: "quick_action"` to get a dock button instead of a session card (that's
how notes and breathing are reachable from every screen).

## Data

Every feature persists through `import { repo } from "@/lib/db"` — never a direct
Supabase call. Two implementations satisfy the same interface: `localRepo` (localStorage)
and `supabaseRepo`. That is what makes local mode possible and what will make Phase 2
mocking easy.

After any write, call `bumpData()` from the store so other mounted features refetch.

## Deviations from the spec document, and why

- **`notes` table added.** Section 4.4 needs an autosaving scratchpad; the original
  schema had nowhere to put it. One row per user, unique on `user_id`.
- **`placement` field on `FeatureDefinition`.** Sections 4.4 and 4.8 both require
  "reachable from anywhere", which needs a second render surface. Adding it to the
  registry keeps that registry-driven rather than hardcoded in the shell.
- **shadcn/ui not installed.** Phase 1 needs seven primitives; they're in
  `components/ui/` at ~40 lines each and styled from your tokens. `@/` aliasing and
  Tailwind are already configured, so `npx shadcn@latest init` works whenever you want
  its heavier components (dialogs, popovers, dropdowns) in Phase 2.
- **Tailwind v4** via `@tailwindcss/vite` — no `tailwind.config.js`, tokens live in
  `styles/tokens.css` under `@theme`.

## Design notes

Colour-blocked bento cards: near-black type on low-saturation pastels, 28px radii,
geometric display type (Outfit) over Atkinson Hyperlegible body text.

Every value lives in `src/styles/tokens.css`. Three things worth keeping if you restyle:

- **A feature's colour is stable.** `tone` is declared in `features/registry.ts` and
  delivered through React context by `FeatureHost`, so no feature hardcodes its own
  colour and the same card is the same colour every session. That consistency is the
  point — it lets someone find the timer by colour before reading a word.
- **Atkinson Hyperlegible for body text** — designed by the Braille Institute for
  low-vision legibility, with disambiguated letterforms. Headings and numerals use Outfit
  for the geometric look; if you'd rather have one family, set `--font-body` to Outfit.
- **One ring, everywhere.** Focus timer, breathing, and movement break all use
  `components/ui/Ring`. One visual grammar for "time passing" is one thing to learn.

No red, no streaks, no scores. Session logs record what ran and one feeling word.
`prefers-reduced-motion` kills every animation.

### The board

The main screen is a 12-column × 12-row board sized to the viewport, so everything fits
one screen with no page scroll — widgets scroll their own contents instead. Drag and
resize live behind the **Arrange** button; outside that mode widgets are static, so a
mis-aimed tap can't scatter someone's layout. Arrow keys move a focused widget and
shift+arrows resize it, since drag-only would make the board unusable by keyboard.

Geometry is registry-driven like everything else:

```ts
defaultLayout: { x: 6, y: 0, w: 3, h: 7, minW: 2, minH: 4 },
```

`x/y/w/h` are the first position a widget takes; `minW/minH` are the point below which
its content stops working. `lib/boardLayout.ts` reconciles the saved layout against
what's enabled — removing a widget frees its space, adding one drops into the first gap,
and positions the user chose are never rearranged behind their back.

Below 768px the board stacks into one scrolling column and drag is off. Twelve columns
on a phone is a worse answer than honest vertical order.

### Appearance

Colour and photos are per-widget and per-board, held in `widgetStyles` / `boardStyle` in
the store and delivered through `SurfaceProvider` — a feature still never chooses its own
appearance, it just renders into whatever surface it's handed. A registry `tone` is the
default; a user override wins.

Photos never go into localStorage. `lib/imageStore.ts` downscales to 1600px and re-encodes
as JPEG first, then the image goes to IndexedDB in local mode or to a private Supabase
bucket in cloud mode. Only the *key* is persisted in the store; `useImageUrl` resolves it
to an object URL or a signed URL at render time and revokes object URLs on unmount.

Two things there are deliberate rather than incidental. Every photo sits under an
adjustable scrim, defaulting to 55%, because a background image that eats the text is the
most common way this kind of customisation goes wrong. And a custom colour runs through
`isDark()` so text flips to light on dark backgrounds instead of vanishing.

### Widgets adapt to their size

`WidgetSizeProvider` measures each widget and publishes `{ width, height, density }`.
Features read it with `useWidgetSize()` and decide what to show: the timer's dial is
sized from the box and its numeral from the dial, the movement break shows one, three, or
all five prompts, the next-step headline scales between 20px and 40px. `scaleBetween()`
handles the interpolation.

The rule when adding a feature: pick what to *drop* as the box shrinks, not what to
squash. Something illegible is worse than something absent.

## Scripts

| command | does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build |
| `npm run typecheck` | types only |
| `npm run preview` | serve the built bundle |
| `npm run smoke` | build, then render it in jsdom and fail on a blank page |

`npm run smoke` exists because a crash at module load — an import cycle, most often —
shows up in the browser as a silent white screen with the error buried in the console.
Run it before pushing. Pass a route to check another screen: `npm run smoke -- /features`.

### If you get a blank page

Open the browser console first; the message is always there. A `ReferenceError: Cannot
access 'X' before initialization` means two modules import each other and one of them
calls the other's code while it's still loading. The store is the one to watch: it must
never import from `features/` at module level, which is why the enabled-feature defaults
resolve through `useEnabledFeatureIds()` at render time instead of inside `create()`.
