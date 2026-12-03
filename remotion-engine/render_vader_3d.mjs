#!/usr/bin/env node
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const opt = (f) => {
  const i = args.indexOf(f);
  return i >= 0 ? args[i + 1] : undefined;
};

const propsPath = path.resolve(
  opt("--props") ?? path.join(repoRoot, "output", "vader_case_study", "vader_3d_props.json"),
);
const props = JSON.parse(fs.readFileSync(propsPath, "utf8"));
const glMode = opt("--gl") ?? "angle";
const chromiumOptions = { gl: glMode };

const rawRemotionTmp = process.env.REMOTION_TMP?.trim();
const normalizedRemotionTmp = rawRemotionTmp ? path.resolve(rawRemotionTmp).replace(/\\/g, "/") : undefined;
if (normalizedRemotionTmp) {
  fs.mkdirSync(normalizedRemotionTmp, { recursive: true });
  process.env.REMOTION_TMP = normalizedRemotionTmp;
  process.env.TMPDIR = normalizedRemotionTmp;
}

const stillsMode = flag("--stills");
const storyboardSheetMode = flag("--storyboard-sheet");
const coldOpenOnly = flag("--cold-open-only");
const fullChunked = flag("--full-chunked");
const forceChunks = flag("--force");
const printRangesOnly = flag("--print-ranges");
const actArg = opt("--act");

const ACT_IDS = ["01_cold_open", "02_act_1", "03_act_2", "04_act_3", "05_act_4", "06_climax"];

function resolveActWindows(loadedProps, totalFrames, fps) {
  let acts = Array.isArray(loadedProps.acts) && loadedProps.acts.length >= 6 ? loadedProps.acts : null;
  if (!acts) {
    const alignedPath = path.join(path.dirname(propsPath), "transcript_words_aligned.json");
    if (fs.existsSync(alignedPath)) {
      const aligned = JSON.parse(fs.readFileSync(alignedPath, "utf8"));
      if (Array.isArray(aligned.acts) && aligned.acts.length >= 6) acts = aligned.acts;
    }
  }
  if (!acts) {
    acts = ACT_IDS.map((actId) => {
      const sMatches = (loadedProps.shots || []).filter((s) => s.act === actId);
      const t0 = sMatches.length ? sMatches[0].t : 0;
      const last = sMatches.length ? sMatches[sMatches.length - 1] : null;
      const t1 = last ? last.t + last.dur : t0 + 1;
      return { act: actId, start: t0, end: t1 };
    });
  }

  return ACT_IDS.map((actId, idx) => {
    const entry = acts.find((a) => a.act === actId) || acts[idx];
    const nextEntry = idx < ACT_IDS.length - 1 ? (acts.find((a) => a.act === ACT_IDS[idx + 1]) || acts[idx + 1]) : null;
    const startSec = Number(entry?.start ?? 0);
    const endSec = Number(entry?.end ?? loadedProps.durationInSeconds ?? totalFrames / fps);
    const startFrame = idx === 0 ? 0 : Math.max(0, Math.round(startSec * fps));
    const endFrame = nextEntry
      ? Math.min(totalFrames - 1, Math.max(startFrame, Math.round(Number(nextEntry.start) * fps) - 1))
      : totalFrames - 1;
    return {
      actNum: idx + 1,
      actId,
      startSec: Number(startSec.toFixed(3)),
      endSec: Number(endSec.toFixed(3)),
      startFrame,
      endFrame,
      frames: endFrame - startFrame + 1,
      outFile: path.join(repoRoot, "output", "vader_case_study", "chunks", `act_0${idx + 1}_raw.mp4`),
    };
  });
}

const estimatedFps = props.fps || 30;
const estimatedTotalFrames = Math.max(30, Math.round((props.durationInSeconds || 621.71) * estimatedFps));
const previewWindows = resolveActWindows(props, estimatedTotalFrames, estimatedFps);

if (printRangesOnly) {
  console.log("--- ACT 1..6 CONTIGUOUS FRAME RANGES ---");
  for (const w of previewWindows) {
    console.log(
      `Act ${w.actNum} (${w.actId}): [${w.startSec}s .. ${w.endSec}s] -> frames [${w.startFrame}, ${w.endFrame}] (${w.frames} frames) -> ${path.relative(repoRoot, w.outFile)}`,
    );
  }
  process.exit(0);
}

console.log("[Vader3D] Ensuring Chromium browser binary...");
await ensureBrowser();
console.log("[Vader3D] Bundling studio engine...");
const serveUrl = await bundle({
  entryPoint: path.join(here, "src", "index.ts"),
  publicDir: path.join(here, "public"),
});

const comp = await selectComposition({
  serveUrl,
  id: "VaderCartoonShort",
  inputProps: props,
  logLevel: "error",
});

const fps = comp.fps || 30;
const actWindows = resolveActWindows(props, comp.durationInFrames, fps);

async function renderFrameSlice(frameRange, outMp4, label, serveUrl, comp, fps, extraOpts = {}) {
  fs.mkdirSync(path.dirname(outMp4), { recursive: true });
  const totalFrames = frameRange ? frameRange[1] - frameRange[0] + 1 : comp.durationInFrames;
  const tStart = Date.now();
  console.log(
    `[Vader3D] Rendering ${label}: ${totalFrames} frames (range=${frameRange ? frameRange.join("..") : "full"}, ${comp.width}x${comp.height} @ ${fps}fps, gl=${glMode})...`,
  );
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: "h264",
    crf: 17,
    inputProps: props,
    outputLocation: outMp4,
    frameRange,
    concurrency: 2,
    chromiumOptions,
    ...extraOpts,
    onProgress: ({ progress }) => {
      const pct = Math.round(progress * 100);
      if (pct % 10 === 0) {
        process.stdout.write(`\r  [${label}] progress: ${pct}%`);
      }
    },
  });
  const elapsedSec = ((Date.now() - tStart) / 1000).toFixed(2);
  console.log(`\n[Vader3D] Rendered ${label} -> ${outMp4} in ${elapsedSec}s`);
}

function stitchChunksWithFfmpeg(windows, finalOut) {
  const chunksDir = path.dirname(windows[0].outFile);
  const concatListPath = path.join(chunksDir, "concat_list.txt");
  const lines = windows.map((w) => `file '${w.outFile.replace(/\\/g, "/")}'`);
  fs.writeFileSync(concatListPath, lines.join("\n") + "\n", "utf8");

  fs.mkdirSync(path.dirname(finalOut), { recursive: true });
  console.log(`[Vader3D] Stitching ${windows.length} chunks -> ${finalOut}`);
  const res = spawnSync(
    "ffmpeg",
    ["-y", "-f", "concat", "-safe", "0", "-i", concatListPath, "-c", "copy", finalOut],
    { stdio: "inherit" },
  );
  if (res.status !== 0) {
    throw new Error(`FFmpeg concat failed with exit code ${res.status}`);
  }
  console.log(`[Vader3D] Stitched full production video -> ${finalOut}`);
}

if (stillsMode) {
  const stillTimesSec = [1.8, 7.5, 12.2, 16.5, 19.2, 23.5, 28.0, 32.5, 38.5, 45.0, 53.5];
  const stillsDir = path.join(repoRoot, "output", "vader_case_study", "stills_3d");
  fs.mkdirSync(stillsDir, { recursive: true });

  for (let i = 0; i < stillTimesSec.length; i++) {
    const tSec = stillTimesSec[i];
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(tSec * fps)));
    const outPng = path.join(stillsDir, `cold_open_${String(i + 1).padStart(2, "0")}_${tSec.toFixed(1)}s.png`);
    await renderStill({
      composition: comp,
      serveUrl,
      inputProps: props,
      frame,
      output: outPng,
      imageFormat: "png",
      chromiumOptions,
    });
    const sz = fs.statSync(outPng).size;
    console.log(`[Vader3D] Still ${i + 1}/${stillTimesSec.length} @ ${tSec}s (f${frame}) -> ${outPng} (${sz} bytes)`);
  }
} else if (storyboardSheetMode) {
  const verifyTimesSec = [
    58.0, 109.5, 155.0, 243.5,
    260.0, 270.0, 286.0, 374.0,
    395.5, 456.0, 486.0, 514.5,
    533.0, 543.0, 580.0, 603.0,
  ];
  const verifyDir = path.join(repoRoot, "output", "vader_case_study", "stills_verify");
  fs.mkdirSync(verifyDir, { recursive: true });

  for (let i = 0; i < verifyTimesSec.length; i++) {
    const tSec = verifyTimesSec[i];
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(tSec * fps)));
    const outPng = path.join(verifyDir, `verify_${String(i + 1).padStart(2, "0")}.png`);
    await renderStill({
      composition: comp,
      serveUrl,
      inputProps: props,
      frame,
      output: outPng,
      imageFormat: "png",
      chromiumOptions,
    });
    const sz = fs.statSync(outPng).size;
    console.log(`[Vader3D] Verify ${i + 1}/16 @ ${tSec}s (f${frame}) -> ${outPng} (${sz} bytes)`);
  }
  const sheetOut = path.join(repoRoot, "output", "vader_case_study", "verify_sheet_acts2_6.jpg");
  const tileRes = spawnSync(
    "ffmpeg",
    ["-y", "-i", path.join(verifyDir, "verify_%02d.png"), "-vf", "scale=480:270,tile=4x4", "-q:v", "3", sheetOut],
    { stdio: "inherit" },
  );
  if (tileRes.status !== 0) {
    throw new Error(`FFmpeg storyboard contact sheet failed with exit code ${tileRes.status}`);
  }
  console.log(`[Vader3D] Tiled 4x4 verification sheet -> ${sheetOut}`);
} else if (actArg) {
  const actNum = Number.parseInt(actArg, 10);
  if (!(actNum >= 1 && actNum <= 6)) {
    throw new Error(`--act must be 1..6 (got ${actArg})`);
  }
  const win = actWindows[actNum - 1];
  await renderFrameSlice([win.startFrame, win.endFrame], win.outFile, `Act ${win.actNum} (${win.actId})`, serveUrl, comp, fps, { muted: true });
} else if (fullChunked) {
  for (const win of actWindows) {
    const exists = fs.existsSync(win.outFile) && fs.statSync(win.outFile).size > 1024;
    if (exists && !forceChunks) {
      console.log(`[Vader3D] Skipping existing chunk Act ${win.actNum} -> ${win.outFile}`);
      continue;
    }
    await renderFrameSlice([win.startFrame, win.endFrame], win.outFile, `Act ${win.actNum} (${win.actId})`, serveUrl, comp, fps, { muted: true });
  }
  const fullOut = path.join(repoRoot, "output", "vader_case_study", "vader_3d_FULL_raw.mp4");
  stitchChunksWithFfmpeg(actWindows, fullOut);
} else {
  const outMp4 = coldOpenOnly
    ? path.join(repoRoot, "output", "vader_case_study", "vader_3d_cold_open_raw.mp4")
    : path.join(repoRoot, "output", "vader_case_study", "vader_3d_full_raw.mp4");
  const act1Shot = (props.shots || []).find((s) => s.act === "02_act_1");
  const coldOpenLastFrame = act1Shot
    ? Math.min(Math.floor(56.35 * fps), Math.max(0, Math.floor((act1Shot.t - 0.12) * fps)))
    : Math.floor(56.35 * fps);
  const frameRange = coldOpenOnly ? [0, Math.min(comp.durationInFrames - 1, coldOpenLastFrame)] : undefined;
  await renderFrameSlice(frameRange, outMp4, coldOpenOnly ? "Cold Open" : "Full Video", serveUrl, comp, fps);
}
