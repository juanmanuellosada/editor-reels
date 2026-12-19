// Renders lenguaje.html. Usage:
//   node render-lenguaje.mjs                  → whole reel to out/rf-lenguaje.mp4
//   node render-lenguaje.mjs 0 300            → frames [0,300) to out/partes-lenguaje/p_0000.mp4
//   node render-lenguaje.mjs stills 1.5 9 ... → out/stills-lenguaje/t-<sec>.png
// CHROME=/path/to/chromium overrides the browser; FFMPEG overrides ffmpeg.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30, DURATION_S = 33, TOTAL = Math.round(FPS * DURATION_S);
const args = process.argv.slice(2);

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--no-sandbox"] } : {});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
await page.goto("file://" + path.join(__dirname, "lenguaje.html") + "?render=1");
await page.waitForFunction(() => typeof window.tl !== "undefined");
const fontsOk = await page.evaluate(() =>
  [300, 400, 500, 600, 700, 800].map((w) => `${w} 40px Montserrat`).every((f) => document.fonts.check(f))
);
if (!fontsOk) throw new Error("Brand fonts did not load — refusing to render with fallback fonts.");
const seek = (t) => page.evaluate((t) => { window.tl.seek(t, false); }, t);

if (args[0] === "stills") {
  const dir = path.join(__dirname, "out", "stills-lenguaje");
  fs.mkdirSync(dir, { recursive: true });
  for (const t of args.slice(1).map(Number)) {
    await seek(t);
    const f = path.join(dir, `t-${t.toFixed(2).padStart(5, "0")}.png`);
    await page.screenshot({ path: f });
    console.log(f);
  }
  await browser.close();
  process.exit(0);
}

let from = 0, to = TOTAL, outFile = path.join(__dirname, "out", "rf-lenguaje.mp4");
if (args.length >= 2) {
  from = Math.max(0, +args[0]); to = Math.min(TOTAL, +args[1]);
  const dir = path.join(__dirname, "out", "partes-lenguaje");
  fs.mkdirSync(dir, { recursive: true });
  outFile = path.join(dir, `p_${String(from).padStart(4, "0")}.mp4`);
}
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const ffmpeg = spawn(process.env.FFMPEG || "ffmpeg", [
  "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", outFile,
]);
const done = new Promise((res, rej) => ffmpeg.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c)))));
for (let f = from; f < to; f++) {
  await seek(f / FPS);
  const buf = await page.screenshot({ type: "jpeg", quality: 95 });
  if (!ffmpeg.stdin.write(buf)) await new Promise((r) => ffmpeg.stdin.once("drain", r));
}
ffmpeg.stdin.end();
await done;
await browser.close();
console.log("Wrote", outFile, `frames ${from}-${to}`);
