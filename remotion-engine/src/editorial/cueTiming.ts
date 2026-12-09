export interface CueFrameRange {
  fromF: number;
  durF: number;
}

export interface CueFadeWindow {
  exitStart: number;
  exitEnd: number;
}

/**
 * Convert a cue start time and duration (seconds) into Remotion Sequence frames.
 * Enforces `durF >= 15` so exit fade windows always remain strictly monotonic.
 */
export function computeCueFrameRange(cueT: number, cueDur: number, fps: number): CueFrameRange {
  const safeFps = Math.max(1, fps);
  return {
    fromF: Math.max(0, Math.round(cueT * safeFps)),
    durF: Math.max(15, Math.round(cueDur * safeFps)),
  };
}

/**
 * Compute strictly monotonic exit-fade bounds `[exitStart, exitEnd]` for a cue Sequence.
 * For `durationInFrames >= 13`, `exitStart = Math.max(12, durationInFrames - 8) < durationInFrames`.
 * For shorter sequences (`2 <= durationInFrames <= 12`), falls back to `[Math.max(0, durationInFrames - 4), durationInFrames]`.
 */
export function computeCueFadeWindow(durationInFrames: number): CueFadeWindow {
  const exitEnd = Math.max(1, durationInFrames);
  if (exitEnd <= 12) {
    return {
      exitStart: Math.max(0, exitEnd - Math.min(4, Math.max(1, exitEnd - 1))),
      exitEnd,
    };
  }
  return {
    exitStart: Math.max(12, exitEnd - 8),
    exitEnd,
  };
}

/**
 * Deterministic clamped fade-out opacity in [0, 1] for `EditorialCueRenderer`.
 */
export function computeCueFadeOut(frame: number, durationInFrames: number): number {
  if (durationInFrames <= 1) return 1;
  const { exitStart, exitEnd } = computeCueFadeWindow(durationInFrames);
  if (exitEnd <= exitStart) return 1;
  if (frame <= exitStart) return 1;
  if (frame >= exitEnd) return 0;
  return 1 - (frame - exitStart) / (exitEnd - exitStart);
}
