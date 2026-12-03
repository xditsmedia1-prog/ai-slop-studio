#!/usr/bin/env node
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

const jsonPath = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--out" && args[i - 1] !== "--comp");
if (!jsonPath && !flag("--showcase-only")) {
  console.error("Usage: node render.mjs <remotion_props.json> [--out dir] [--stills] [--comp StyleShowcase]");
  process.exit(1);
}

const props = jsonPath ? JSON.parse(fs.readFileSync(path.resolve(jsonPath), "utf8")) : {};
const outDir = path.resolve(opt("--out") ?? path.join(here, "..", "output", "preview"));
fs.mkdirSync(outDir, { recursive: true });
const compId = opt("--comp") ?? (flag("--showcase-only") ? "StyleShowcase" : "MasterTalkingHead");

console.log("[Remotion] Ensuring Chromium browser binary...");
await ensureBrowser();
console.log("[Remotion] Bundling studio engine...");
const serveUrl = await bundle({
  entryPoint: path.join(here, "src", "index.ts"),
  publicDir: path.join(here, "public"),
});

const comp = await selectComposition({ serveUrl, id: compId, inputProps: props, logLevel: "error" });

const glMode = opt("--gl") ?? "angle";
const chromiumOptions = { gl: glMode };

if (flag("--stills") || compId === "StyleShowcase") {
  const stillFrame = Math.min(comp.durationInFrames - 1, Math.round(comp.durationInFrames * 0.45));
  const outStill = path.join(outDir, `${compId.toLowerCase()}_still.jpg`);
  await renderStill({
    composition: comp,
    serveUrl,
    inputProps: props,
    frame: stillFrame,
    output: outStill,
    imageFormat: "jpeg",
    jpegQuality: 92,
    chromiumOptions,
  });
  console.log(`[Remotion] Wrote still -> ${outStill}`);
  if (flag("--stills") || flag("--showcase-only")) {
    process.exit(0);
  }
}

const outMp4 = path.join(outDir, "video_remotion_raw.mp4");
console.log(`[Remotion] Rendering ${comp.durationInFrames} frames (${comp.width}x${comp.height} @ ${comp.fps}fps)...`);
await renderMedia({
  composition: comp,
  serveUrl,
  codec: "h264",
  crf: 17,
  inputProps: props,
  outputLocation: outMp4,
  concurrency: 2, // Safe on 16GB RAM Windows 11
  chromiumOptions,
  onProgress: ({ progress }) => {
    if (Math.round(progress * 100) % 20 === 0) {
      process.stdout.write(`\r  progress: ${Math.round(progress * 100)}%`);
    }
  },
});
console.log(`\n[Remotion] Rendered -> ${outMp4}`);
