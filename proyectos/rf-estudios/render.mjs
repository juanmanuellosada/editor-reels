import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;
const DURATION_S = 28.5;
const TOTAL_FRAMES = Math.round(FPS * DURATION_S);

const outDir = path.join(__dirname, "out");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "rf-estudios-auditivos.mp4");

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1,
});

await page.goto("file://" + path.join(__dirname, "index.html") + "?render=1");

// The timeline is built only after window load + document.fonts.ready.
page.on("pageerror", (e) => { throw e; });
await page.waitForFunction(() => typeof window.tl !== "undefined");
const fontsOk = await page.evaluate(() =>
  [300, 400, 500, 600, 700, 800].map((w) => `${w} 40px Montserrat`).every((f) => document.fonts.check(f))
);
if (!fontsOk) throw new Error("Brand fonts did not load — refusing to render with fallback fonts.");

const ffmpeg = spawn("ffmpeg", [
  "-y",
  "-f", "image2pipe",
  "-framerate", String(FPS),
  "-i", "-",
  "-pix_fmt", "yuv420p",
  "-c:v", "libx264",
  "-preset", "medium",
  "-crf", "18",
  "-movflags", "+faststart",
  outFile,
]);

let ffmpegErr = "";
ffmpeg.stderr.on("data", (d) => { ffmpegErr += d.toString(); });

const ffmpegDone = new Promise((resolve, reject) => {
  ffmpeg.on("close", (code) => {
    if (code === 0) resolve();
    else reject(new Error(`ffmpeg exited with code ${code}\n${ffmpegErr}`));
  });
});

for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
  const t = frame / FPS;
  await page.evaluate((t) => { window.tl.seek(t, false); }, t);
  const buf = await page.screenshot({ type: "png" });
  const canContinue = ffmpeg.stdin.write(buf);
  if (!canContinue) {
    await new Promise((resolve) => ffmpeg.stdin.once("drain", resolve));
  }
  if (frame % 90 === 0) {
    console.log(`frame ${frame}/${TOTAL_FRAMES} (t=${t.toFixed(2)}s)`);
  }
}

ffmpeg.stdin.end();
await ffmpegDone;
await browser.close();

console.log("Wrote", outFile);
