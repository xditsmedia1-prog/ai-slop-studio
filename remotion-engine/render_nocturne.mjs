#!/usr/bin/env node
// Synthesize a minimal, human-rubato acoustic D-minor documentary piano nocturne
// using Anidoodle's physics-modeled piano.ts + roomSmall.ts (zero AI synth slop).
import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const outWav = path.resolve(process.argv[2] || path.join(here, "..", "output", "vader_case_study", "bgm_nocturne.wav"));
fs.mkdirSync(path.dirname(outWav), { recursive: true });

const entryCode = `
import { renderPiano, PIANO_REAL } from "./src/anidoodle/music/piano.ts";
import { smallRoom } from "./src/anidoodle/music/roomSmall.ts";

export function buildNocturne(sr = 48000) {
  // 8-bar D minor / Bbmaj7 / Gm7 / Asus4 cycle (~32s at 60 BPM), looped cleanly
  const chords = [
    [38, 45, 50, 57, 65], // Dm
    [34, 41, 46, 53, 62], // Bbmaj7
    [43, 50, 55, 62, 67], // Gm7
    [45, 52, 57, 64, 65], // A7sus4 -> F
  ];
  const keys = [];
  const pedals = [];
  const barDur = 4.0; // 60 BPM, 4/4
  let t = 0.25;
  for (let rep = 0; rep < 2; rep++) {
    for (let c = 0; c < chords.length; c++) {
      const ch = chords[c];
      const barStart = t;
      // Warm gentle bass octave + slow human-timed upper voice
      keys.push({ t: t + 0.01, off: t + 3.6, p: ch[0], v: 0.36 });
      keys.push({ t: t + 0.04, off: t + 3.5, p: ch[1], v: 0.30 });
      keys.push({ t: t + 1.02, off: t + 3.6, p: ch[2], v: 0.26 });
      keys.push({ t: t + 2.05, off: t + 3.7, p: ch[3], v: 0.31 });
      keys.push({ t: t + 2.98, off: t + 3.8, p: ch[4], v: 0.28 + (c % 2) * 0.04 });
      pedals.push([barStart + 0.05, barStart + 3.85]);
      t += barDur;
    }
  }
  const dur = t + 2.5;
  const n = Math.ceil(dur * sr);
  const { L, R } = renderPiano(keys, pedals, sr, n, PIANO_REAL, 404);
  const [wL, wR] = smallRoom(L, R, sr, { rt60: 2.4, size: 1.4, er: 0.22, late: 0.28, damp: 3200, seed: 7 });
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    outL[i] = L[i] * 0.72 + wL[i] * 0.45;
    outR[i] = R[i] * 0.72 + wR[i] * 0.45;
  }
  return { sr, n, outL, outR };
}
`;

const built = await esbuild.build({
  stdin: { contents: entryCode, resolveDir: here, loader: "ts" },
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
});
const tmpMod = path.join(here, ".tmp_nocturne.mjs");
fs.writeFileSync(tmpMod, built.outputFiles[0].text, "utf8");
const { buildNocturne } = await import("file:///" + tmpMod.replace(/\\/g, "/"));
fs.unlinkSync(tmpMod);

const { sr, n, outL, outR } = buildNocturne(48000);
// Normalize gently to -14 dBFS peak & write 16-bit stereo WAV
let peak = 1e-6;
for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
const scale = 0.20 / peak;
const buf = Buffer.alloc(44 + n * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + n * 4, 4);
buf.write("WAVEfmt ", 8);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(sr, 24);
buf.writeUInt32LE(sr * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) {
  const l = Math.max(-0.98, Math.min(0.98, outL[i] * scale));
  const r = Math.max(-0.98, Math.min(0.98, outR[i] * scale));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(outWav, buf);
console.log(`[Nocturne] Wrote ${(n / sr).toFixed(2)}s acoustic piano bed -> ${outWav}`);
