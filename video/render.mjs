// Renders stage.html to MP4 deterministically: seek(t) per frame in headless
// Chrome, screenshot, pipe into ffmpeg. Smooth regardless of machine speed.
//
//   node render.mjs                     -> ../media/zk-ballot-demo.mp4 (30 fps)
//   node render.mjs --stills 3,20,40    -> stills/t003.png ... for review
//   node render.mjs --from 80 --to 90   -> partial render
import { spawn } from "node:child_process";
import { mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import ffmpeg from "@ffmpeg-installer/ffmpeg";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const FPS = Number(arg("fps", 30));
const CHROME = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((p) => p && existsSync(p));

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--force-device-scale-factor=1", "--hide-scrollbars", "--allow-file-access-from-files"],
  defaultViewport: { width: 1920, height: 1080, deviceScaleFactor: 1 },
});
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, "stage.html")).href + "?render", { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const DURATION = await page.evaluate(() => window.DURATION);

const stills = arg("stills");
if (stills) {
  mkdirSync(path.join(here, "stills"), { recursive: true });
  for (const t of stills.split(",").map(Number)) {
    await page.evaluate((t) => window.seek(t), t);
    const file = path.join(here, "stills", `t${String(t).padStart(5, "0")}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  }
  await browser.close();
  process.exit(0);
}

