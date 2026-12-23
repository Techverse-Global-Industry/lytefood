/**
 * Prepares the food videos the site plays, from the owner's originals in `assets/`.
 *
 * Each clip is cut short, made silent, scaled down, given the same warm treatment as the photos
 * (a little warmer, a little less saturated) and saved as an MP4 under 3 MB in
 * `public/assets/videos/`. Its first frame is saved to `assets/frames/` for
 * `scripts/prepare-photos.mjs`, which turns it into the still shown before the video plays, so
 * the still and the first frame match. Run this one first, then the photos:
 *
 *   node scripts/prepare-video.mjs
 *   node scripts/prepare-photos.mjs
 *
 * It encodes with the browser that the browser tests use; set PLAYWRIGHT_CHANNEL=msedge or
 * chrome to use an installed one.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ORIGINALS = "assets";
const FRAMES = "assets/frames";
const OUTPUT = "public/assets/videos";
const MAX_BYTES = 3 * 1024 * 1024;

const videos = [
  {
    file: "evenement-grill.mp4",
    frame: "evenement-grill.png",
    source: "11801343-hd_1920_1080_25fps.mp4",
    width: 1280,
    height: 720,
    seconds: 8,
    bitrate: 2_200_000,
    why: "fish grilling over charcoal: the cooking clip for teams and events",
  },
];

/**
 * The photo treatment as an SVG filter: red up a touch and blue down a touch, then a little less
 * saturation, in sRGB like the photo script.
 */
const TREATMENT = `<svg width="0" height="0" style="position:absolute"><filter id="table" color-interpolation-filters="sRGB">
<feColorMatrix type="matrix" values="1.035 0 0 0 0  0 1.005 0 0 0  0 0 0.94 0 0  0 0 0 1 0"/>
<feColorMatrix type="saturate" values="0.92"/></filter></svg>`;

async function prepare(browser, video) {
  const page = await browser.newPage();
  const source = readFileSync(path.join(ORIGINALS, video.source));
  // Served from one made-up address, so the canvas may read the video's frames
  await page.route("http://prepare.local/**", (route) =>
    route.request().url().endsWith(".mp4")
      ? route.fulfill({ body: source, contentType: "video/mp4" })
      : route.fulfill({
          contentType: "text/html",
          body: `<!doctype html><body>${TREATMENT}<video muted playsinline src="/clip.mp4"></video></body>`,
        }),
  );
  await page.goto("http://prepare.local/", { waitUntil: "domcontentloaded" });
  const result = await page.evaluate(async ({ width, height, seconds, bitrate }) => {
    const clip = document.querySelector("video");
    await new Promise((resolve) => {
      if (clip.readyState >= 2) resolve();
      else clip.addEventListener("loadeddata", resolve, { once: true });
    });
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    const draw = () => context.drawImage(clip, 0, 0, width, height);
    // The first frame untreated: the photo script gives it the treatment, as to every photo
    draw();
    const frame = canvas.toDataURL("image/png");
    context.filter = "url(#table)";

    const recorder = new MediaRecorder(canvas.captureStream(25), {
      mimeType: "video/mp4;codecs=avc1.640028",
      videoBitsPerSecond: bitrate,
    });
    const chunks = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    const stopped = new Promise((resolve) => {
      recorder.onstop = resolve;
    });
    const paint = () => {
      draw();
      if (recorder.state === "recording") clip.requestVideoFrameCallback(paint);
    };
    recorder.start();
    clip.requestVideoFrameCallback(paint);
    await clip.play();
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    clip.pause();
    recorder.stop();
    await stopped;
    const bytes = new Uint8Array(await new Blob(chunks, { type: "video/mp4" }).arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return { video: btoa(binary), frame: frame.split(",")[1] };
  }, video);
  await page.close();

  const out = path.join(OUTPUT, video.file);
  writeFileSync(out, Buffer.from(result.video, "base64"));
  writeFileSync(path.join(FRAMES, video.frame), Buffer.from(result.frame, "base64"));
  const size = statSync(out).size;
  if (size > MAX_BYTES) throw new Error(`${video.file} is ${size} bytes, over 3 MB`);
  console.log(
    `${video.file}\t${video.width} x ${video.height}\t${Math.round(size / 1024)} KB\t${video.why}`,
  );
}

mkdirSync(OUTPUT, { recursive: true });
mkdirSync(FRAMES, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL });
for (const video of videos) await prepare(browser, video);
await browser.close();
