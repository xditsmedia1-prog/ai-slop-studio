import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  spring,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { resolveMediaSrc } from "../explainer25d/IllustratedBeatStage";
import { PaperGrainOverlay } from "../explainer25d/puppets/PaperCraftPrimitives";
import {
  TSB_FPS,
  TSB_HEIGHT,
  TSB_WIDTH,
  threeStepsBehindPropsSchema,
  type ThreeStepsBehindProps,
  type TsbCaption,
} from "../explainer25d/puppets/threeStepsBehind/tsbTypes";
import { renderTsbPart1Shot } from "../explainer25d/puppets/threeStepsBehind/tsbScenesPart1";
import { renderTsbPart2Shot } from "../explainer25d/puppets/threeStepsBehind/tsbScenesPart2";
import {
  VERTICAL_SAFE,
  VERTICAL_TYPOGRAPHY,
  getCenteredCaptionContainerStyle,
} from "../explainer25d/puppets/verticalLayoutSpec";
import { DEFAULT_WATERMARK } from "../theme/brandConfig";
import { loadStudioFonts } from "../theme/palettes";

/* ============================================================================
 * ThreeStepsBehindPart1Short.tsx — Pure-Code 2D Puppet Short (Part 1, ~63s)
 * External Music Track Mode strictly enforced: bgmEnabled === false (NO BGM!).
 * Mastered -14.0 LUFS VO + subtle tactile foley SFX ONLY (<= 0.36 volume).
 * Symmetric dead-center x=540 safe column [170..910], captions y=1320..1410.
 * ============================================================================ */

export const TSB_P1_DEFAULT_PROPS: ThreeStepsBehindProps = {
  part: "p1",
  fps: 30,
  width: 1080,
  height: 1920,
  totalFrames: 1898,
  durationSec: 63.27,
  audioSrc: "audio/three_steps_behind_p1/vo_master.wav",
  bgmEnabled: false,
  bgmVolume: 0,
  watermark: DEFAULT_WATERMARK,
  includeEndCard: false,
  fadeInFrames: 0,
  hasSisterClip: false,
  shots: Array.from({ length: 36 }).map((_, i) => ({
    id: i === 0 ? "p1_01_hook_wide" : `p1_${String(i + 1).padStart(2, "0")}_placeholder`,
    startFrame: i * 50,
    endFrame: (i + 1) * 50,
    durationFrames: 50,
  })),
  captions: Array.from({ length: 20 }).map((_, i) => ({
    text: "THREE STEPS",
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

export const calculateTsbMetadata: CalculateMetadataFunction<ThreeStepsBehindProps> = ({
  props,
}) => {
  const parsed = threeStepsBehindPropsSchema.parse(props);
  return {
    fps: TSB_FPS,
    width: TSB_WIDTH,
    height: TSB_HEIGHT,
    durationInFrames: parsed.totalFrames,
    props: parsed,
  };
};

const TsbKineticCaption: React.FC<{ captions: readonly TsbCaption[]; frame: number; fps: number }> = ({
  captions,
  frame,
  fps,
}) => {
  const active = captions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;
  const local = Math.max(0, frame - active.startFrame);
  const pop = spring({ frame: local, fps, config: { damping: 16, stiffness: 280, mass: 0.55 } });
  const scale = 0.88 + pop * 0.12;
  const tokens = active.text.split(/\s+/);

  return (
    <div style={getCenteredCaptionContainerStyle()}>
      <div
        style={{
          display: "inline-flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: "0 14px",
          transform: `scale(${scale.toFixed(3)})`,
          fontFamily: "'Fredoka', 'Montserrat', sans-serif",
          fontWeight: 700,
          fontSize: 54,
          lineHeight: 1.08,
          letterSpacing: 1.2,
          textTransform: "uppercase",
          WebkitTextStroke: `${VERTICAL_TYPOGRAPHY.caption.strokeWidth}px #241726`,
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(14, 10, 20, 0.65)",
          maxWidth: VERTICAL_TYPOGRAPHY.caption.maxWidth,
        }}
      >
        {tokens.map((tok, i) => {
          const isAccent = active.accentWordIndex === i;
          return (
            <span
              key={`tk-${i}`}
              style={{
                color: isAccent ? active.accentColor ?? "#FFD966" : "#FFFDF8",
              }}
            >
              {tok}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const ThreeStepsBehindView: React.FC<ThreeStepsBehindProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [fontHandle] = useState(() => delayRender("Loading studio fonts for ThreeStepsBehind"));

  useEffect(() => {
    loadStudioFonts()
      .catch(() => undefined)
      .finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const activeShot =
    props.shots.find((s) => frame >= s.startFrame && frame < s.endFrame) ??
    props.shots[props.shots.length - 1];
  const localFrame = activeShot ? Math.max(0, frame - activeShot.startFrame) : 0;

  const sceneNode = activeShot
    ? props.part === "p1"
      ? renderTsbPart1Shot(activeShot, localFrame, frame, Boolean(props.hasSisterClip))
      : renderTsbPart2Shot(activeShot, localFrame, frame)
    : null;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A223B", overflow: "hidden" }}>
      {/* Active high-density 2D puppet shot */}
      {sceneNode}

      {/* Soft warm-dark bottom scrim keeping captions crisp over rain/puddles */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 660,
          background: "linear-gradient(180deg, rgba(18, 12, 22, 0) 0%, rgba(18, 12, 22, 0.34) 55%, rgba(18, 12, 22, 0.56) 100%)",
          pointerEvents: "none",
          zIndex: 34,
        }}
      />

      {/* Soft top edge scrim keeping ghosted watermark crisp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 220,
          background: "linear-gradient(180deg, rgba(18, 12, 22, 0.36) 0%, rgba(18, 12, 22, 0) 100%)",
          pointerEvents: "none",
          zIndex: 34,
        }}
      />

      {/* Fast cached v2.1 two-layer cardstock grain & subtle vignette (mode="html") */}
      <PaperGrainOverlay
        width={TSB_WIDTH}
        height={TSB_HEIGHT}
        grainOpacity={0.16}
        fiberOpacity={0.10}
        vignetteOpacity={0.34}
        frame={frame}
        mode="html"
        zIndex={36}
      />

      {/* Ghosted text-only watermark strictly centered at y = 148 (zero dark box) */}
      <div
        style={{
          position: "absolute",
          left: VERTICAL_SAFE.minX,
          width: VERTICAL_SAFE.contentWidth,
          top: VERTICAL_SAFE.watermarkY - 14,
          textAlign: "center",
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 700,
          fontSize: VERTICAL_TYPOGRAPHY.watermark.fontSize,
          letterSpacing: VERTICAL_TYPOGRAPHY.watermark.letterSpacing,
          color: "#FFFFFF",
          opacity: 0.34,
          textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
          pointerEvents: "none",
          zIndex: 42,
        }}
      >
        {props.watermark}
      </div>

      {/* Punchy 1–3 word emotional captions dead-center x=540 inside y=1320..1410 */}
      <TsbKineticCaption captions={props.captions} frame={frame} fps={fps} />

      {/* Audio: Mastered -14.0 LUFS VO ONLY (bgmEnabled === false — ZERO BGM!) */}
      <Audio src={resolveMediaSrc(props.audioSrc)} volume={1.0} />

      {/* Subtle tactile foley SFX cues (<= 0.36 volume) */}
      {props.sfxCues.map((cue, idx) => (
        <Sequence
          key={`tsb-sfx-${idx}-${cue.frame}`}
          from={Math.max(0, cue.frame)}
          durationInFrames={90}
        >
          <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const ThreeStepsBehindPart1Short: React.FC<ThreeStepsBehindProps> = (props) => (
  <ThreeStepsBehindView {...props} part="p1" />
);
