import React from "react";
import { Audio, interpolate, useCurrentFrame } from "remotion";
import { resolveMediaSrc } from "../../explainer25d/IllustratedBeatStage";
import type { BgmMood, LongActSpec, SilenceDropWindow } from "./types";

/* ============================================================================
 * BgmController.tsx — Numeric frame-evaluated multi-mood BGM mixer
 * - ZERO deprecated callback volume prop: always uses numeric `useCurrentFrame()`
 *   + `interpolate()` curves.
 * - Smooth 30f intro fade `0 -> bgmVolume` (~0.145).
 * - Smooth 24f crossfades across mood zones:
 *     mystery (Acts 0-3), tension (Acts 4/6/8), quirky (Acts 5/7), hopeful (Act 9)
 * - Crisp automated dips `bgmVolume -> 0.015` across every `silenceDropWindow`
 *   (8f duck in, 12f recover out).
 * - Gentle swell to `0.18` then fade to `0` across final `WatchNextEndScreen`.
 * - Strictly mounts NOTHING if `bgmEnabled === false` or stem path is empty.
 * ============================================================================ */

export interface BgmGainInput {
  frame: number;
  mood: BgmMood;
  totalFrames: number;
  endScreenStartFrame: number;
  baseVolume: number;
  acts: readonly LongActSpec[];
  silenceDrops: readonly SilenceDropWindow[];
  moodTrackSrc?: string;
  allTracksEqual: boolean;
}

/**
 * Pure deterministic volume solver (exported for unit tests verifying silence-drop
 * ducking `<= 0.02`, 30f intro fade, 24f mood crossfades, and end-screen swell -> 0).
 */
export function computeBgmVolumeAtFrame(input: BgmGainInput): number {
  const {
    frame,
    mood,
    totalFrames,
    endScreenStartFrame,
    baseVolume,
    acts,
    silenceDrops,
    allTracksEqual,
  } = input;

  if (baseVolume <= 0 || totalFrames <= 0) return 0;

  // 1. Intro 30f fade (0 -> baseVolume)
  const introEnv = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 2. End-screen swell to 0.18 then smooth fade to 0
  const endTarget = Math.max(baseVolume, 0.18);
  const swellEnd = Math.min(totalFrames - 60, endScreenStartFrame + 90);
  let targetLevel = baseVolume * introEnv;
  if (frame >= endScreenStartFrame && totalFrames > endScreenStartFrame + 10) {
    const endVol = interpolate(
      frame,
      [endScreenStartFrame, Math.max(endScreenStartFrame + 1, swellEnd), Math.max(swellEnd + 1, totalFrames - 18), totalFrames],
      [baseVolume, endTarget, endTarget * 0.72, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
    );
    targetLevel = endVol;
  }

  // 3. Automated silence-drop ducking (8f duck in, 12f recover out -> floor 0.015)
  let dropMult = 1;
  for (const drop of silenceDrops) {
    const duckInStart = drop.startFrame - 8;
    const duckOutEnd = drop.endFrame + 12;
    if (frame >= duckInStart && frame <= duckOutEnd) {
      const floorRatio = baseVolume > 0 ? Math.min(1, drop.duckFloor / baseVolume) : 0;
      const mult = interpolate(
        frame,
        [duckInStart, drop.startFrame, drop.endFrame, duckOutEnd],
        [1, floorRatio, floorRatio, 1],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      dropMult = Math.min(dropMult, mult);
    }
  }

  // 4. Mood window gate with smooth 24f crossfades (bypassed if single shared fallback track)
  let moodWeight = 1;
  if (!allTracksEqual && acts.length > 0) {
    moodWeight = 0;
    const xfadeHalf = 12; // 24f total crossfade
    for (const act of acts) {
      if (act.mood !== mood) continue;
      const w = interpolate(
        frame,
        [act.startFrame - xfadeHalf, act.startFrame + xfadeHalf, act.endFrame - xfadeHalf, act.endFrame + xfadeHalf],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );
      moodWeight = Math.max(moodWeight, w);
    }
  }

  return Number(Math.max(0, Math.min(0.4, targetLevel * dropMult * moodWeight)).toFixed(4));
}

export interface BgmControllerProps {
  bgmEnabled: boolean;
  bgmVolume: number;
  bgmTracks: Record<BgmMood, string>;
  totalFrames: number;
  endScreenStartFrame: number;
  acts: readonly LongActSpec[];
  silenceDropWindows: readonly SilenceDropWindow[];
}

export const BgmController: React.FC<BgmControllerProps> = ({
  bgmEnabled,
  bgmVolume,
  bgmTracks,
  totalFrames,
  endScreenStartFrame,
  acts,
  silenceDropWindows,
}) => {
  const frame = useCurrentFrame();
  if (!bgmEnabled || bgmVolume <= 0) return null;

  const moods: BgmMood[] = ["mystery", "tension", "quirky", "hopeful"];
  const validEntries = moods
    .map((m) => [m, (bgmTracks[m] ?? "").trim()] as const)
    .filter(([, src]) => src.length > 0);

  if (validEntries.length === 0) return null;

  const uniqueSrcs = Array.from(new Set(validEntries.map(([, src]) => src)));
  if (uniqueSrcs.length === 1) {
    // Graceful single-stem continuous loop fallback
    const vol = computeBgmVolumeAtFrame({
      frame,
      mood: "mystery",
      totalFrames,
      endScreenStartFrame,
      baseVolume: bgmVolume,
      acts,
      silenceDrops: silenceDropWindows,
      allTracksEqual: true,
    });
    return <Audio src={resolveMediaSrc(uniqueSrcs[0])} volume={vol} loop />;
  }

  // Multi-mood crossfaded stems (one Audio element per unique mood track slot)
  return (
    <>
      {validEntries.map(([mood, src]) => {
        const vol = computeBgmVolumeAtFrame({
          frame,
          mood,
          totalFrames,
          endScreenStartFrame,
          baseVolume: bgmVolume,
          acts,
          silenceDrops: silenceDropWindows,
          moodTrackSrc: src,
          allTracksEqual: false,
        });
        return <Audio key={`bgm-${mood}`} src={resolveMediaSrc(src)} volume={vol} loop />;
      })}
    </>
  );
};
