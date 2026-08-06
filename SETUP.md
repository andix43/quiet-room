# Setup — the parts you do outside the code

Work top to bottom. Steps 1–2 take about ten minutes and get a live URL on day one,
which is the point of the build order in the spec: prove the pipeline before building
features on top of it.

Everything in this file is done in a browser except where a terminal command is shown.

---

## 0. Get it running on your own machine

This is the only step that happens on your laptop rather than in a browser tab.

**0.1 — Put the folder somewhere sensible.** Download `quiet-room.zip`, unzip it, and
move the `quiet-room` folder somewhere you'll find it again (`~/Projects/quiet-room` is
fine). Don't work out of `~/Downloads` — it'll get cleaned up eventually.

**0.2 — Check you have Node.** Open Terminal and run:

```bash
node -v
```

You need v18 or newer. If the version is older or the command isn't found, install Node
from nodejs.org (take the LTS build) or, with Homebrew, `brew install node`. Close and
reopen Terminal afterwards.

**0.3 — Run it.**

```bash
cd ~/Projects/quiet-room
npm install
npm run dev
```

`npm install` takes a minute or two the first time and prints a lot; that's normal.
`npm run dev` then prints a `http://localhost:5173` URL and keeps running — leave that
Terminal tab open. Ctrl-C stops the server.

Open the printed localhost URL. The app runs, no accounts needed, data in this browser
only. Click through all three tabs so you know what "working" looks like before you add
services that can break.

---

## 1. GitHub

1. Create a new **private** repository — name it `quiet-room` (or whatever you'd rather
   call the product; nothing in the code depends on the name).
2. Don't add a README/gitignore on GitHub's side — this project has both.
3. In the project folder:

```bash
git init
git add .
git commit -m "Phase 1 scaffold: registry, nine features, local-mode data layer"
git branch -M main
git remote add origin https://github.com/<you>/quiet-room.git
git push -u origin main
```

Work on branches from here (`git checkout -b feature/ambient-sound`). Vercel builds a
preview URL per branch, which is what makes Phase 2 testing painless.

---

## 2. Vercel — get a live URL today

1. vercel.com → sign in with GitHub → **Add New → Project** → import the repo.
2. Framework preset: **Vite**. Build command `npm run build`, output directory `dist`.
   It should detect all of this; don't override it.
3. Deploy. You now have a live URL running in local mode.

`vercel.json` is already in the repo — it routes every path back to `index.html` so
`/features` doesn't 404 on refresh.

Come back to Vercel after step 3 to add the environment variables.

---

## 3. Supabase — database and auth

### 3.1 Project

1. supabase.com → **New project**. Pick the region closest to your users (US East if
   you're testing in NYC). Save the database password somewhere real.
2. Wait for provisioning (~2 min).

### 3.2 Schema

1. Left sidebar → **SQL Editor** → **New query**.
2. Paste the entire contents of `supabase/migrations/0001_init.sql`. Run.
3. New query → paste `supabase/migrations/0002_storage_ambient.sql`. Run.
   Then a third query with `0003_storage_backgrounds.sql`. Run that too — it creates the
   private bucket for background photos, with policies that scope each file to the user
   who uploaded it.
4. **Table Editor** → confirm six tables: `tasks`, `task_steps`, `dopamine_menu_items`,
   `presets`, `session_logs`, `notes`.
5. **Storage** → confirm two buckets: `ambient` (public) and `backgrounds` (private).
6. **Authentication → Policies** → confirm every one of those six tables shows *RLS enabled*
   with at least one policy. If any table shows "RLS disabled", stop and fix it before
   you put a single real user on this. That is the difference between "my data" and
   "everyone's data".

### 3.3 Auth

1. **Authentication → Sign In / Providers** → Email: enable it, and turn **Confirm
   email** on. Leave password sign-in off — the app uses magic links only.
2. **Authentication → URL Configuration** → set **Site URL** to your Vercel URL, and add
   both `http://localhost:5173/**` and `https://<your-vercel-url>/**` to **Redirect
   URLs**. Magic links silently fail to redirect if you skip this.
3. Supabase's built-in email sender is rate-limited and lands in spam often. Fine for
   testing you and three friends. Before any wider test, connect a real SMTP provider
   (Resend has a free tier) under **Project Settings → Authentication → SMTP Settings**.

### 3.4 Keys

1. **Project Settings → API**. Copy the **Project URL** and the **anon / public** key.
2. Locally:

```bash
cp .env.example .env.local
```

Paste both values in. Restart `npm run dev`. You'll now see a sign-in screen — that's how
you know you're in cloud mode. Send yourself a magic link and confirm you land back in
the app.

3. On Vercel: **Settings → Environment Variables** → add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` for all environments → **Redeploy**.

The anon key is meant to be public — it's in the browser bundle by design. RLS is what
protects the data, which is why step 3.2.5 matters. Never put the `service_role` key in
this project.

---

## 4. Audio files

Four files, all of which you source yourself:

| file | what | where it goes |
|---|---|---|
| `lofi.mp3` | ~2–5 min loopable instrumental | `ambient` bucket |
| `nature.mp3` | rain, forest, or similar | `ambient` bucket |
| `white-noise.mp3` | steady broadband noise | `ambient` bucket |
| `breathing-guide.mp3` | your voice, one 4–4–6 cycle | `ambient` bucket |

### Sourcing, and the licensing part that actually matters

Use CC0 / public-domain sources so there's no attribution obligation buried in your app:
**Freesound** (filter to CC0), **Pixabay Audio**, or **Free Music Archive** (check each
track's specific license — FMA mixes licenses). Avoid anything from YouTube rippers, and
avoid "royalty-free" sites that require attribution unless you're willing to build an
attributions screen.

For each file you keep, paste the source URL and license into the `credit` field in
`src/features/ambient-sound/library.ts`. Do this as you download, not later — reconstructing
provenance six months on is miserable, and if this ever goes to an app store or a study
population you'll need it.

Convert to mono 128kbps MP3 to keep loads light:

```bash
ffmpeg -i input.wav -ac 1 -b:a 128k lofi.mp3
```

Loopable matters more than long. A seamless 90-second loop beats a 10-minute file with an
audible seam.

### Recording the breathing guide

Record yourself — one cycle, and the app loops it. Script: *"Breathe in… two, three, four.
Hold… two, three, four. And out… two, three, four, five, six."* Phone voice memo in a
carpeted room is fine. Speak more slowly than feels natural. Trim silence from both ends
so the loop doesn't gap.

If you'd rather not use your own voice, ElevenLabs' free tier is adequate; check its
license terms for whether the output can be used in a product before you ship it.

### Uploading

1. Supabase → **Storage** → the `ambient` bucket (migration 0002 created it, public read).
2. Upload all four files at the bucket root, with exactly the names in the table above.
3. Reload the app → Sound card → each option should play.

In local mode instead, drop the same four files into `public/audio/`.

---

## 5. Figma

The code ships with a working visual system (`src/styles/tokens.css`) so you're not
designing from nothing. Suggested order:

1. Pull the token values into a Figma **variables** collection — same names, same hexes.
   Then design against them, and any change you make is a one-line change in `tokens.css`.
2. Design the three screens that exist: **Session**, **Your setup**, **Past sessions**,
   plus the two sheets (notes, breathing).
3. Design the empty and mid-task states too. For this audience the empty state is the
   most important screen in the app — it's what someone sees on the day they have the
   least capacity.

The one thing worth protecting when you restyle: every timed thing uses the same ring.
If the timer, the breath and the movement break start looking like three different
components, that's three things to learn instead of one.

---

## 6. Before you show it to anyone with an ADHD or autism diagnosis

- Test at 200% browser zoom and on a phone.
- Tab through every screen with the keyboard — focus rings are wired but easy to break.
- Turn on OS-level "reduce motion" and confirm the ring stops animating.
- Read your own copy back and cut anything that praises or scolds. "You're on a roll!"
  is the failure mode of this entire product category.

If you end up testing with more than a handful of people, or recruiting through a clinic
or a university list, that's human-subjects territory — talk to NYU's IRB before
collecting anything, since `session_logs` is arguably health-adjacent data.
