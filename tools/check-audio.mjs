/**
 * Does every track in library.ts actually exist in the bucket, under that exact name?
 *
 *   SUPABASE_URL=https://xxx.supabase.co \
 *   SUPABASE_ANON_KEY=eyJ... \
 *   node tools/check-audio.mjs
 *
 * Uses the anon key on purpose: it checks what a real visitor's browser can reach, not
 * what an admin can see. A file present in the dashboard but unreadable here means the
 * bucket is private or the public-read policy is missing.
 */
import { readFile } from "node:fs/promises";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_ANON_KEY.");
  process.exit(1);
}

const source = await readFile("src/features/ambient-sound/library.ts", "utf8");
const wanted = [...source.matchAll(/file: "([^"]+)"/g)].map((m) => m[1]);
console.log(`${wanted.length} tracks referenced in library.ts\n`);

const base = `${url.replace(/\/$/, "")}/storage/v1/object/public/ambient`;
const missing = [];

for (const file of wanted) {
  const response = await fetch(`${base}/${encodeURIComponent(file)}`, { method: "HEAD" });
  if (response.ok) {
    const mb = (Number(response.headers.get("content-length") ?? 0) / 1024 / 1024).toFixed(1);
    const cache = response.headers.get("cache-control") ?? "—";
    console.log(`  ok    ${file.padEnd(26)} ${mb.padStart(6)} MB   ${cache}`);
  } else {
    console.log(`  ${String(response.status).padEnd(5)} ${file}`);
    missing.push(file);
  }
}

const { data } = await fetch(`${url}/storage/v1/object/list/ambient`, {
  method: "POST",
  headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  body: JSON.stringify({ prefix: "", limit: 200 }),
})
  .then((r) => r.json())
  .then((rows) => ({ data: Array.isArray(rows) ? rows.map((r) => r.name) : [] }))
  .catch(() => ({ data: [] }));

const unused = data.filter((n) => /\.(mp3|wav|m4a|ogg)$/i.test(n) && !wanted.includes(n));

console.log(`\n${wanted.length - missing.length}/${wanted.length} reachable`);
if (missing.length) console.log("\nMissing from the bucket:\n  " + missing.join("\n  "));
if (unused.length) console.log("\nIn the bucket but not in library.ts:\n  " + unused.join("\n  "));
if (missing.length) process.exit(1);
