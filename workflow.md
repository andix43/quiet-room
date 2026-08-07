# Changing things

The loop, every time:

```
git checkout main && git pull          # start from what's live
git checkout -b feature/ambient-cue    # one branch per change
npm run dev                            # build it
npm run smoke                          # catches blank-page crashes
git add . && git commit -m "…"
git push -u origin feature/ambient-cue # Vercel builds a preview URL
```

Open the preview URL from the Vercel dashboard (or the bot comment on the PR). It's a
real deployment against your real Supabase project, so anything that only breaks in
production breaks here first, where it doesn't matter.

When it's right:

```
git checkout main
git merge feature/ambient-cue
git push
```

Vercel deploys `main` to production automatically. If something's wrong, the Vercel
dashboard has **Instant Rollback** on any previous deployment — one click, no git.

## Adding a feature

1. `src/features/my-thing/index.tsx` — default export a component taking `FeatureProps`.
2. Add its id to `src/features/ids.ts`.
3. Add one entry to `FEATURE_REGISTRY` with `defaultEnabled: false`, plus `tone` and
   `defaultLayout`.
4. Turn it on from the **Add** tray to test it.

When it's proven, flip `defaultEnabled: true`. Existing users are unaffected either way —
their enabled list is already saved, so a new feature appears in the tray rather than
forcing itself onto their board.

If step 1–4 ever requires editing the shell, the toggle screen, or the board, stop: the
registry indirection has been broken somewhere and that's the thing to fix.

## Three rules that keep it flexible

- **No feature imports `supabase` directly.** Only `import { repo } from "@/lib/db"`.
- **No feature imports another feature.** Shared code goes to `lib/` or `components/`;
  if one feature needs to know whether another is on, it reads an id from `features/ids.ts`.
- **The store imports nothing from `features/`.** This one caused a white-screen crash
  once already: store → featureRegistry → registry → a feature → store is a cycle, and
  the store calling into it at module load throws before React mounts. `npm run smoke`
  is what catches it.

## Changing the database

Only when a feature needs to store something new.

1. New file: `supabase/migrations/0005_whatever.sql`. **Never edit a migration that has
   been run** — the database has already applied it and won't reapply it.
2. Run it in the Supabase SQL Editor.
3. If it creates a table: enable RLS, add a policy, and grant `authenticated` — all three,
   in the same file. See `0001` and `0004` for the shape. A table with a policy but no
   grant is invisible to the API; a table with a grant but no policy is readable by every
   user. Both mistakes have already happened once here.
4. Add the method to the `Repo` interface and **both** implementations, in the same
   commit. TypeScript forces the second one to exist; only you can make it behave the same.

Per-feature *settings* need no migration at all — they go in the `feature_configs` jsonb
column via `configSchema`. That's what that column is for.

## Dependencies

`npm install <pkg>` updates `package.json` and `package-lock.json`; commit both. Vercel
installs from the lockfile, so a missing lockfile commit means a build that works locally
and fails in CI.

## When something breaks in production

1. Vercel dashboard → the previous good deployment → **Instant Rollback**.
2. Then debug on a branch, at leisure.

Rolling back first is not admitting defeat, it's uncoupling "users are broken" from
"I need to think about this."
