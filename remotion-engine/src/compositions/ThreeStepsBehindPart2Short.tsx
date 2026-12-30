import React from "react";
import { DEFAULT_WATERMARK } from "../theme/brandConfig";
import { ThreeStepsBehindView } from "./ThreeStepsBehindPart1Short";
import { type ThreeStepsBehindProps } from "../explainer25d/puppets/threeStepsBehind/tsbTypes";

/* ============================================================================
 * ThreeStepsBehindPart2Short.tsx — Pure-Code 2D Puppet Short (Part 2, ~74.7s)
 * External Music Track Mode strictly enforced: bgmEnabled === false (NO BGM!).
 * Mastered -14.0 LUFS VO + subtle tactile foley SFX ONLY (double glass tap!).
 * ============================================================================ */

export const TSB_P2_DEFAULT_PROPS: ThreeStepsBehindProps = {
  part: "p2",
  fps: 30,
  width: 1080,
  height: 1920,
  totalFrames: 2240,
  durationSec: 74.67,
  audioSrc: "audio/three_steps_behind_p2/vo_master.wav",
  bgmEnabled: false,
  bgmVolume: 0,
  watermark: DEFAULT_WATERMARK,
  includeEndCard: false,
  fadeInFrames: 0,
  hasSisterClip: false,
  shots: Array.from({ length: 40 }).map((_, i) => ({
    id: i === 0 ? "p2_01_tear_envelope_hook" : `p2_${String(i + 1).padStart(2, "0")}_placeholder`,
    startFrame: i * 54,
    endFrame: (i + 1) * 54,
    durationFrames: 54,
  })),
  captions: Array.from({ length: 20 }).map((_, i) => ({
    text: "MAYA'S NOTE",
    startFrame: i * 40,
    endFrame: i * 40 + 36,
    y: 1365,
    accentWordIndex: 0,
    accentColor: "#FFD966",
  })),
  spokenWords: Array.from({ length: 100 }).map((_, i) => ({
    word: "Maya",
    startFrame: i * 12,
    endFrame: i * 12 + 10,
  })),
  sfxCues: Array.from({ length: 5 }).map((_, i) => ({
    src: "sfx/paper_rustle.ogg",
    frame: i * 200,
    volume: 0.2,
  })),
};

export const ThreeStepsBehindPart2Short: React.FC<ThreeStepsBehindProps> = (props) => (
  <ThreeStepsBehindView {...props} part="p2" />
);
