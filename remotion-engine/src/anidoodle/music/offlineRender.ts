// Offline deterministic multi-stem synthesizer built directly on Anidoodle Music primitives
// (plan.ts, perform.ts, piano.ts, mixProfiles.ts, mixDsp.ts, mixReverb.ts, dsp.ts, theory.ts).
import { rng as mkRng } from "../core";
import { Biquad, SVF, TAU, blep, clamp, db, pan } from "./dsp";
import { bandWidth, compress, eqChain, runEq, smoothLimiter, stereoPan } from "./mixDsp";
import { MIX_PROFILES, ROLE_SEND, mixProfile, partEq } from "./mixProfiles";
import { fdnReverb, plateReverb } from "./mixReverb";
import { perform, type Played } from "./perform";
import { PIANO_REAL, renderPiano } from "./piano";
import { beatsPerBar, resequence, type MusicPlan, type Note, type Part, type Piece } from "./plan";
import type { StyleId } from "./tables";
import { degree, midi, type ModeId } from "./theory";

export type OfflineBgmStyle = "cinematic" | "orchestral" | "ambient" | "chiptune";

const STYLE_CONFIG: Record<
  OfflineBgmStyle,
  { tempo: number; mode: ModeId; tonic: string; prog: number[]; mood: "awe" | "heroic" | "calm" | "drive" }
> = {
  cinematic: { tempo: 76, mode: "aeolian", tonic: "D2", prog: [1, 6, 4, 5], mood: "awe" },
  orchestral: { tempo: 88, mode: "dorian", tonic: "C2", prog: [1, 4, 7, 5], mood: "heroic" },
  ambient: { tempo: 64, mode: "lydian", tonic: "F2", prog: [1, 2, 5, 4], mood: "calm" },
  chiptune: { tempo: 132, mode: "aeolian", tonic: "E2", prog: [1, 6, 3, 7], mood: "drive" },
};

/** Build a bar-valid, multi-section Piece scaled to cover >= durationSec seconds. */
export function buildOfflinePiece(style: OfflineBgmStyle, durationSec: number, seed: number): Piece {
  const cfg = STYLE_CONFIG[style];
  const rnd = mkRng(seed * 7919 + 17);
  const bpb = 4;
  const tonicBass = midi(cfg.tonic);
  const tonicMid = tonicBass + 12;
  const tonicHi = tonicBass + 24;

  const bassNotes: Note[] = [];
  const chordNotes: Note[] = [];
  const melNotes: Note[] = [];
  const drumNotes: Note[] = [];

  // 16-bar cycle (4 chords x 4 bars each) with contrasting bridge density
  const cycleBars = 16;
  const degPool = [1, 2, 3, 4, 5, 6, 7, 8];

  for (let bar = 0; bar < cycleBars; bar++) {
    const chordDeg = cfg.prog[Math.floor(bar / 4) % cfg.prog.length];
    const barT = bar * bpb;
    const isBridge = bar >= 8 && bar < 12;
    const vScale = isBridge ? 0.72 : 1.0;

    // Bass root + octave fifth motion
    bassNotes.push({ t: barT, d: bpb, p: degree(tonicBass, cfg.mode, chordDeg), v: 0.72 * vScale, role: "bass" });

    // Rich sustained triad/7th voicing on pad/strings or chiptune arp
    const chordPitches = [0, 2, 4, 6].map((iv) => degree(tonicMid, cfg.mode, chordDeg + iv));
    if (style === "chiptune") {
      for (let s = 0; s < 8; s++) {
        chordNotes.push({
          t: barT + s * 0.5,
          d: 0.45,
          p: chordPitches[s % chordPitches.length],
          v: 0.52 * vScale,
          role: "accomp",
        });
      }
    } else {
      for (const cp of chordPitches) {
        chordNotes.push({ t: barT, d: bpb, p: cp, v: 0.54 * vScale, role: "accomp" });
      }
    }

    // Seed-driven evolving melody motif
    if (style === "ambient") {
      const mDeg = chordDeg + degPool[Math.floor(rnd() * 5)];
      melNotes.push({ t: barT + (bar % 2 === 0 ? 0 : 1.5), d: 2.5, p: degree(tonicHi, cfg.mode, mDeg), v: 0.62, role: "melody" });
    } else if (style === "chiptune") {
      for (let step = 0; step < 4; step++) {
        if (rnd() < 0.78) {
          const mDeg = chordDeg + ((step + Math.floor(rnd() * 3)) % 5);
          melNotes.push({ t: barT + step, d: 0.75, p: degree(tonicHi, cfg.mode, mDeg), v: 0.74 * vScale, role: "melody" });
        }
      }
    } else {
      const subSteps = style === "orchestral" ? [0, 1, 2.5, 3.5] : [0, 1.5, 3];
      for (const sub of subSteps) {
        if (rnd() < 0.82) {
          const mDeg = chordDeg + Math.floor(rnd() * 6);
          melNotes.push({ t: barT + sub, d: 1.25, p: degree(tonicHi, cfg.mode, mDeg), v: 0.68 * vScale, role: "melody" });
        }
      }
    }

    // Rhythmic pulse (timpani/kick on downbeat, chiptune hats, soft cymbal/snare accent)
    if (style === "chiptune") {
      for (let q = 0; q < bpb; q++) {
        drumNotes.push({ t: barT + q, d: 0.25, p: q % 2 === 0 ? 36 : 38, v: 0.65, role: "drum" });
        drumNotes.push({ t: barT + q + 0.5, d: 0.2, p: 42, v: 0.4, role: "drum" });
      }
    } else if (style === "orchestral" || (style === "cinematic" && bar % 2 === 0)) {
      drumNotes.push({ t: barT, d: 0.8, p: 36, v: 0.58 * vScale, role: "drum" });
    }
  }

  const baseSecBars = 8;
  const secList = [
    {
      id: "themeA",
      bars: baseSecBars,
      mood: cfg.mood,
      key: cfg.tonic.replace(/\d+$/, ""),
      mode: cfg.mode,
      melody: ["stepwise"] as MusicPlan["sections"][number]["melody"],
      dyn: [0.42, 0.78] as [number, number],
      variations: ["same", "octaveUp", "thin", "octaveDouble"] as ("same" | "octaveUp" | "thin" | "octaveDouble")[],
    },
    {
      id: "themeB",
      bars: baseSecBars,
      mood: cfg.mood,
      key: cfg.tonic.replace(/\d+$/, ""),
      mode: cfg.mode,
      melody: ["arpeggio"] as MusicPlan["sections"][number]["melody"],
      dyn: [0.76, 0.58] as [number, number],
      variations: ["same", "octaveDouble", "octaveUp"] as ("same" | "octaveDouble" | "octaveUp")[],
    },
  ];

  const baseParts: Part[] = [
    { id: "lead", inst: style === "chiptune" ? "pulse" : "piano", role: "melody", notes: melNotes },
    {
      id: "chords",
      inst: style === "chiptune" ? "pulse" : style === "orchestral" ? "strings" : "warmPad",
      role: "accomp",
      notes: chordNotes,
      gainDb: style === "chiptune" ? -4 : -2,
    },
    { id: "bass", inst: style === "chiptune" ? "triangle" : "bass", role: "bass", notes: bassNotes, gainDb: -2 },
  ];
  if (drumNotes.length) {
    baseParts.push({
      id: "perc",
      inst: style === "chiptune" ? "noiseDrum" : "timpani",
      role: "drum",
      notes: drumNotes,
      gainDb: -5,
    });
  }

  const plan: MusicPlan = {
    style: style as StyleId,
    tempo: cfg.tempo,
    meter: "4/4",
    sections: secList,
    rubato: style === "chiptune" ? 0 : 0.65,
    ritard: 0.72,
  };

  let piece: Piece = {
    title: `Anidoodle_${style}_${seed}`,
    plan,
    parts: baseParts,
    harmony: [
      { t: 0, name: "I" },
      { t: 16, name: "VI" },
      { t: 32, name: "IV" },
      { t: 48, name: "V" },
    ],
    tail: 1.5,
    seed,
  };

  // Resequence enough 8-bar sections to exceed requested durationSec cleanly
  const secDurSec = (baseSecBars * beatsPerBar("4/4") * 60) / cfg.tempo;
  const neededSections = Math.max(1, Math.ceil((durationSec + 2.0) / secDurSec));
  const order = Array.from({ length: neededSections }, (_, i) => i % 2);
  piece = resequence(piece, order);
  return piece;
}

function renderSynthKeys(
  inst: Part["inst"],
  keys: Played[],
  sr: number,
  n: number,
  seed: number,
): [Float32Array, Float32Array] {
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = mkRng(seed * 911 + 3);

  for (const k of keys) {
    const i0 = Math.round(k.t * sr);
    if (i0 >= n) continue;
    const f0 = 440 * Math.pow(2, (k.p - 69) / 12);
    const durS = Math.max(0.05, k.off - k.t + (inst === "strings" || inst === "warmPad" ? 0.55 : 0.15));
    const len = Math.min(n - i0, Math.round(durS * sr));
    if (len < 8) continue;

    const panAmt = inst === "leadSynth" || inst === "pulse" ? clamp((k.p - 64) / 36, -0.55, 0.55) : 0;
    const [gl, gr] = pan(panAmt);
    const vel = clamp(k.v, 0.03, 1.0);

    if (inst === "timpani" || inst === "kick" || inst === "noiseDrum") {
      const sv = inst === "noiseDrum" ? new SVF(sr, k.p === 42 ? 6800 : 1900, 1.1) : null;
      for (let i = 0; i < len; i++) {
        const ts = i / sr;
        let sample = 0;
        if (inst === "noiseDrum") {
          const nEnv = Math.exp(-ts * (k.p === 42 ? 32 : 16));
          sample = sv!.tick(rnd() * 2 - 1) * nEnv * 0.25;
          if (k.p === 36) {
            sample = Math.sin(TAU * (120 * Math.exp(-ts * 18) + 48) * ts) * Math.exp(-ts * 14) * 0.42;
          }
        } else {
          const pitchSweep = 115 * Math.exp(-ts * 14) + 56;
          sample = Math.sin(TAU * pitchSweep * ts) * (1 - Math.exp(-ts / 0.008)) * Math.exp(-ts * 4.5) * 0.36;
        }
        L[i0 + i] += sample * vel * gl;
        R[i0 + i] += sample * vel * gr;
      }
      continue;
    }

    const phaseStep = f0 / sr;
    const detune = inst === "strings" || inst === "warmPad" ? 1.0032 : 1.0;
    const atkS = inst === "strings" || inst === "warmPad" ? 0.32 : inst === "pulse" || inst === "triangle" ? 0.006 : 0.025;
    const relStart = Math.max(0, len - Math.round((inst === "pulse" ? 0.02 : 0.35) * sr));
    const sv = inst === "strings" || inst === "warmPad" ? new SVF(sr, 1850, 0.7) : null;
    let ph1 = rnd();
    let ph2 = rnd();

    for (let i = 0; i < len; i++) {
      const ts = i / sr;
      const atk = Math.min(1, ts / atkS);
      const rel = i > relStart ? clamp(1 - (i - relStart) / Math.max(1, len - relStart), 0, 1) : 1;
      const env = atk * rel;
      let sL = 0;
      let sR = 0;

      if (inst === "pulse") {
        const dt = phaseStep;
        const raw = ph1 < 0.38 ? 1 : -1;
        const val = (raw + blep(ph1, dt) - blep((ph1 + 0.62) % 1, dt)) * 0.16;
        sL = val;
        sR = val;
      } else if (inst === "triangle") {
        const tri = 4 * Math.abs(ph1 - 0.5) - 1;
        sL = tri * 0.28;
        sR = tri * 0.28;
      } else if (inst === "bass") {
        const bWave = 0.72 * Math.sin(TAU * ph1) + 0.28 * Math.sin(TAU * 2 * ph1);
        sL = bWave * 0.32;
        sR = bWave * 0.32;
      } else {
        // Lush warm detuned string/pad pair
        const padA = 0.62 * Math.sin(TAU * ph1) + 0.24 * Math.sin(TAU * 2 * ph1) + 0.1 * Math.sin(TAU * 3 * ph1);
        const padB = 0.62 * Math.sin(TAU * ph2) + 0.24 * Math.sin(TAU * 2 * ph2) + 0.1 * Math.sin(TAU * 3 * ph2);
        const flt = sv ? sv.tick(0.5 * (padA + padB)) : 0.5 * (padA + padB);
        sL = (padA * 0.5 + flt * 0.5) * 0.22;
        sR = (padB * 0.5 + flt * 0.5) * 0.22;
      }

      L[i0 + i] += sL * env * vel * gl;
      R[i0 + i] += sR * env * vel * gr;
      ph1 = (ph1 + phaseStep) % 1;
      ph2 = (ph2 + phaseStep * detune) % 1;
    }
  }
  return [L, R];
}

/**
 * Render an evolving multi-stem 48 kHz stereo Float32Array [L, R] score for the exact duration.
 */
export function renderOfflineBgm(
  style: OfflineBgmStyle,
  durationSec: number,
  seed = 42,
  sr = 48000,
): [Float32Array, Float32Array] {
  const n = Math.max(sr, Math.round(durationSec * sr));
  const piece = buildOfflinePiece(style, durationSec, seed);
  const prof = mixProfile(piece.plan.style);
  const perf = perform(piece, piece.plan.tempo, { expressive: style !== "chiptune" });

  const dryL = new Float32Array(n);
  const dryR = new Float32Array(n);
  const sendL = new Float32Array(n);
  const sendR = new Float32Array(n);

  for (let pi = 0; pi < piece.parts.length; pi++) {
    const pt = piece.parts[pi];
    const pk = perf.parts[pi];
    if (!pk || !pk.keys.length) continue;

    let sL: Float32Array;
    let sR: Float32Array;
    if (pt.inst === "piano") {
      const pRes = renderPiano(pk.keys, perf.pedal, sr, n, PIANO_REAL, seed + pi);
      sL = pRes.L;
      sR = pRes.R;
    } else {
      [sL, sR] = renderSynthKeys(pt.inst, pk.keys, sr, n, seed + pi * 13);
    }

    const eq = partEq(prof, pt.inst, pt.role);
    runEq(sL, eqChain(sr, eq));
    runEq(sR, eqChain(sr, eq));
    if (pt.pan) stereoPan(sL, sR, pt.pan);

    const gain = db(pt.gainDb ?? 0);
    const sendAmt = pt.send ?? prof.sends?.[pt.role] ?? ROLE_SEND[pt.role] ?? 0.35;
    for (let i = 0; i < n; i++) {
      const lv = sL[i] * gain;
      const rv = sR[i] * gain;
      dryL[i] += lv;
      dryR[i] += rv;
      sendL[i] += lv * sendAmt;
      sendR[i] += rv * sendAmt;
    }
  }

  // Mix reverb space if style defines one
  const masterL = Float32Array.from(dryL);
  const masterR = Float32Array.from(dryR);
  if (prof.space) {
    const revRng = mkRng(seed * 4999 + 7);
    const [wL, wR] =
      prof.space.kind === "plate"
        ? plateReverb(sendL, sendR, sr, prof.space, revRng)
        : fdnReverb(sendL, sendR, sr, { ...prof.space, rt60: Math.min(2.8, prof.space.rt60) }, revRng);
    for (let i = 0; i < n; i++) {
      masterL[i] += wL[i] * 0.42;
      masterR[i] += wR[i] * 0.42;
    }
  }

  if (prof.glue) {
    compress(masterL, masterR, sr, prof.glue);
  }
  if (prof.tilt) {
    for (const c of [masterL, masterR]) {
      Biquad.make(sr, "lowshelf", 1000, 0.5, -prof.tilt / 2).run(c);
      Biquad.make(sr, "highshelf", 1000, 0.5, prof.tilt / 2).run(c);
    }
  }
  bandWidth(masterL, masterR, sr, prof.width);

  // Target steady -16 dB RMS with smooth look-ahead limiter at -1.0 dBTP
  let sumSq = 0;
  for (let i = 0; i < n; i++) sumSq += masterL[i] * masterL[i] + masterR[i] * masterR[i];
  const rms = Math.sqrt(sumSq / Math.max(1, 2 * n));
  if (rms > 1e-6) {
    const scale = db(-16) / rms;
    for (let i = 0; i < n; i++) {
      masterL[i] *= scale;
      masterR[i] *= scale;
    }
  }
  smoothLimiter(masterL, masterR, sr, db(-1.0));

  // Smooth fade in (0.6s) and fade out (1.4s)
  const fi = Math.min(Math.round(0.6 * sr), Math.floor(n / 4));
  const fo = Math.min(Math.round(1.4 * sr), Math.floor(n / 3));
  for (let i = 0; i < fi; i++) {
    const g = i / fi;
    masterL[i] *= g;
    masterR[i] *= g;
  }
  for (let i = 0; i < fo; i++) {
    const idx = n - 1 - i;
    const g = i / fo;
    masterL[idx] *= g;
    masterR[idx] *= g;
  }

  return [masterL, masterR];
}
