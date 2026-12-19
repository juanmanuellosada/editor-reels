// Quick QA: screenshot the stage at given times without a full render.
// Usage: node stills.mjs 1.5 5 9.2 ...   → out/stills/t-<sec>.png
import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "out", "stills");
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto("file://" + path.join(__dirname, "index.html") + "?render=1");
await page.waitForFunction(() => typeof window.tl !== "undefined");
for (const t of process.argv.slice(2).map(Number)) {
  await page.evaluate((t) => { window.tl.seek(t, false); }, t);
  const file = path.join(outDir, `t-${t.toFixed(2)}.png`);
  await page.screenshot({ path: file });
  console.log(file);
}
await browser.close();
