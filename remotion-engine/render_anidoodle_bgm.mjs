#!/usr/bin/env node
/**
 * Standalone Offline Anidoodle Multi-Stem BGM Synthesizer CLI.
 * Compiles src/anidoodle/music/offlineRender.ts via local esbuild and emits a
 * deterministic 48 kHz 16-bit stereo WAV compatible with pipeline/audio_master.py --music.
 *
 * Usage:
 *   node render_anidoodle_bgm.mjs --style cinematic --duration 622 --seed 42 --out ../output/vader_case_study/bgm.wav
 */
import esbuild from "esbuild";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};

const VALID_STYLES = new Set(["cinematic", "orchestral", "ambient", "chiptune"]);
const style = String(opt("--style", "cinematic")).toLowerCase();
if (!VALID_STYLES.has(style)) {
  console.error(`Invalid --style "${style}". Choose: cinematic | orchestral | ambient | chiptune`);
  process.exit(1);
}
const duration = Math.max(1, Number(opt("--duration", "30")));
const seed = Math.floor(Number(opt("--seed", "42")));
const outPath = path.resolve(opt("--out", path.join(here, `anidoodle_${style}_${seed}.wav`)));
const sr = 48000;

// Bundle TS engine in-memory into a single CJS script and evaluate cleanly
const tmpBundle = path.join(os.tmpdir(), `anidoodle_bgm_${process.pid}_${Date.now()}.cjs`);
try {
  esbuild.buildSync({
    entryPoints: [path.join(here, "src", "anidoodle", "music", "offlineRender.ts")],
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node20",
    outfile: tmpBundle,
    logLevel: "silent",
  });
  const require = createRequire(import.meta.url);
  const { renderOfflineBgm } = require(tmpBundle);
  const [L, R] = renderOfflineBgm(style, duration, seed, sr);
  const nSamples = L.length;

  // Write 48 kHz 16-bit interleaved stereo RIFF/WAV
  const dataBytes = nSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // PCM chunk size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(2, 22); // stereo channels
  buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * 4, 28); // byte rate
  buf.writeUInt16LE(4, 32); // block align
  buf.writeUInt16LE(16, 34); // bits per sample
  buf.write("data", 36);
  buf.writeUInt32LE(dataBytes, 40);

  let off = 44;
  for (let i = 0; i < nSamples; i++) {
    const lVal = Math.max(-1, Math.min(1, L[i]));
    const rVal = Math.max(-1, Math.min(1, R[i]));
    buf.writeInt16LE(Math.round(lVal * 32767), off);
    buf.writeInt16LE(Math.round(rVal * 32767), off + 2);
    off += 4;
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  console.log(
    `[AnidoodleBGM] Rendered style=${style}, duration=${duration}s, seed=${seed} -> ${outPath} (${buf.length} bytes)`,
  );
} finally {
  fs.rmSync(tmpBundle, { force: true });
}
