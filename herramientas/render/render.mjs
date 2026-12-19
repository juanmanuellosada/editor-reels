// Renderizador genérico de proyectos HTML animados (los de /proyectos).
// Cada página expone window.tl = { seek(t), duration } (o un timeline de GSAP) y dibuja el cuadro del tiempo t.
//
// Uso:
//   node herramientas/render/render.mjs <carpeta-o-html> [--fmt 916|45|11] [--stills 1.5,4,9]
//                                       [--desde N --hasta M] [--salida archivo.mp4] [--param clave=valor]
//   --fmt     916 = 1080x1920 (reel, por defecto), 45 = 1080x1350 (feed), 11 = 1080x1080
//   --stills  guarda PNG de esos segundos en <carpeta>/out/stills/ (para revisar antes de renderizar)
//   --desde/--hasta  cuadros [desde, hasta) — para partir el render en tramos
//   --salida  MP4 de salida (por defecto <carpeta>/out/partes/p_DESDE.mp4)
// Variables: CHROME (ruta a Chrome/Chromium), FFMPEG.
import { chromium } from "playwright-core";
import { spawn, execSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf("--" + k); return i >= 0 ? args[i + 1] : d; };
let target = path.resolve(args.find((a) => !a.startsWith("--") && !args[args.indexOf(a) - 1]?.startsWith("--")) || ".");
const html = fs.statSync(target).isDirectory() ? path.join(target, "index.html") : target;
const dir = path.dirname(html);
const fmt = opt("fmt", "916");
const H = fmt === "45" ? 1350 : fmt === "11" ? 1080 : 1920;
const FPS = 30;

function findChrome() {
  if (process.env.CHROME && fs.existsSync(process.env.CHROME)) return process.env.CHROME;
  for (const c of ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"]) if (fs.existsSync(c)) return c;
  try { return execSync("ls -d ~/.cache/ms-playwright/chromium*/chrome-linux*/chrome 2>/dev/null | head -1").toString().trim() || undefined; } catch { return undefined; }
}

const browser = await chromium.launch({ executablePath: findChrome(), args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 1080, height: H }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
const extra = args.filter((a, i) => args[i - 1] === "--param").map((p) => "&" + p).join("");
await page.goto("file://" + html + `?render=1&fmt=${fmt}${extra}`);
await page.waitForFunction(() => typeof window.tl !== "undefined", null, { timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 30000 });
await page.waitForTimeout(300);
const DUR = await page.evaluate(() => (typeof window.tl.duration === "function" ? window.tl.duration() : window.tl.duration));
const TOTAL = Math.round(DUR * FPS);
const seek = (t) => page.evaluate((t) => { window.tl.seek(t, false); }, t);

const stills = opt("stills");
if (stills) {
  const out = path.join(dir, "out", "stills"); fs.mkdirSync(out, { recursive: true });
  for (const t of stills.split(",").map(Number)) {
    await seek(t);
    const f = path.join(out, `t-${t.toFixed(2).padStart(5, "0")}.png`);
    await page.screenshot({ path: f }); console.log(f);
  }
  await browser.close(); process.exit(0);
}

const from = +opt("desde", 0), to = Math.min(TOTAL, +opt("hasta", TOTAL));
const outFile = path.resolve(opt("salida", path.join(dir, "out", "partes", `p_${String(from).padStart(5, "0")}.mp4`)));
fs.mkdirSync(path.dirname(outFile), { recursive: true });
const ff = spawn(process.env.FFMPEG || "ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
  "-pix_fmt", "yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "15", outFile]);
const done = new Promise((res, rej) => ff.on("close", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c)))));
for (let f = from; f < to; f++) {
  await seek(f / FPS);
  const buf = await page.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
  if ((f - from) % 150 === 0) console.log(`cuadro ${f}/${to}`);
}
ff.stdin.end(); await done; await browser.close();
console.log(JSON.stringify({ salida: outFile, desde: from, hasta: to, total: TOTAL, duracion: DUR }));
