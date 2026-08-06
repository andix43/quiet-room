/**
 * Blank-page guard. Renders the built bundle in jsdom and fails if nothing appears.
 * A crash at module load (import cycles are the usual cause) shows up here as a
 * ReferenceError instead of as a silent white screen in the browser.
 *
 *   npm run smoke            # index
 *   npm run smoke -- /features
 */
import { JSDOM } from "jsdom";
import fs from "node:fs";
import path from "node:path";

const route = process.argv[2] ?? "/";
const dir = "dist/assets";
const js = fs.readdirSync(dir).find((f) => f.endsWith(".js"));
if (!js) {
  console.error("No build found. Run `npm run build` first.");
  process.exit(1);
}

const dom = new JSDOM(`<!doctype html><html><body><div id="root"></div></body></html>`, {
  runScripts: "outside-only",
  url: `http://localhost${route}`,
  pretendToBeVisual: true,
});
const { window } = dom;
window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

try {
  window.eval(fs.readFileSync(path.join(dir, js), "utf8"));
} catch (e) {
  console.error(`✗ crashed on load: ${e.constructor.name} — ${e.message}`);
  process.exit(1);
}

setTimeout(() => {
  const text = window.document.getElementById("root").textContent.trim();
  if (!text) {
    console.error(`✗ ${route} rendered a blank page`);
    process.exit(1);
  }
  console.log(`✓ ${route} rendered ${text.length} chars: ${text.slice(0, 70)}…`);
}, 300);
