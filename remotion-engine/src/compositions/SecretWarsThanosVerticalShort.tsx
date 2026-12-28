import React, { useEffect, useState } from "react";
import { DEFAULT_WATERMARK } from "../theme/brandConfig";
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
import { z } from "zod";
import { resolveMediaSrc } from "../explainer25d/IllustratedBeatStage";
import {
  PASTEL_CRAFT_PALETTES,
  type PastelCraftPaletteId,
  PaperGrainOverlay,
} from "../explainer25d/puppets/PaperCraftPrimitives";
import {
  DEFAULT_THANOS_SCENES,
  SecretWarsThanosSceneRenderer,
  THANOS_HORIZON_Y,
  THANOS_STAGE_HEIGHT,
  THANOS_STAGE_WIDTH,
  type ThanosSceneId,
  type ThanosSceneWindow,
} from "../explainer25d/puppets/SecretWarsThanosScenes";
import { WARM_INK, clamp } from "../explainer25d/puppets/puppetCraft";
import {
  VERTICAL_SAFE,
  VERTICAL_TYPOGRAPHY,
  getCenteredCaptionContainerStyle,
} from "../explainer25d/puppets/verticalLayoutSpec";
import { loadStudioFonts } from "../theme/palettes";

export const THANOS_FPS = 30;
export const THANOS_DEFAULT_TOTAL_FRAMES =
  DEFAULT_THANOS_SCENES[DEFAULT_THANOS_SCENES.length - 1].endFrame;

const pastelWorldEnum = z.enum([
  "sage_chess",
  "twilight_rooftop",
  "terracotta_street",
  "sunset_bar",
  "slate_battleworld",
  "velvet_hivemind",
  "parchment_book",
]);

const thanosSceneIdEnum = z.enum([
  "01_thanos_dare",
  "02_spine_rip_hook",
  "03_doom_became_god",
  "04_stitched_planet",
  "05_johnny_sun",
  "06_ben_wall",
  "07_galactus_leash",
  "08_rehook_question",
  "09_heroes_tried",
  "10_cyclops_snap",
  "11_thanos_mock",
  "12_no_monologue",
  "13_panther_gauntlet",
  "14_not_superhero",
  "15_burger_twist",
  "16_thumb_funnel",
]);

export const thanosSilenceDropSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  targetVolume: z.number().min(0).max(0.15).default(0.02),
  rampFrames: z.number().int().positive().max(15).default(4),
});

export const thanosSfxCueSchema = z.object({
  startFrame: z.number().int().nonnegative(),
  src: z.string().min(1),
  volume: z.number().min(0).max(0.42),
});

export const thanosSceneWindowSchema = z.object({
  id: thanosSceneIdEnum,
  world: pastelWorldEnum,
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
});

export const thanosCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(2).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#F6C84C"),
    y: z.number().min(1320).max(1410).default(1358).optional(),
  })
  .superRefine((c, ctx) => {
    if (c.startFrame >= c.endFrame) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endFrame"],
        message: `caption.endFrame (${c.endFrame}) must be > startFrame (${c.startFrame})`,
      });
    }
    if (c.accentWordIndex >= c.words.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["accentWordIndex"],
        message: `accentWordIndex (${c.accentWordIndex}) must be < words.length (${c.words.length})`,
      });
    }
  });

export const secretWarsThanosShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(THANOS_FPS),
  totalFrames: z.number().int().positive().default(THANOS_DEFAULT_TOTAL_FRAMES),
  audioSrc: z.string().default("audio/secret_wars_thanos_short/vo_master.wav"),
  bgmSrc: z.string().default("audio/doomsday_explained/bgm_dynamic_master.wav"),
  bgmVolume: z.number().min(0).max(0.3).default(0.15),
  silenceDrops: z.array(thanosSilenceDropSchema).default([]),
  sfxCues: z.array(thanosSfxCueSchema).default([]),
  watermark: z.string().default(DEFAULT_WATERMARK),
  includeEndCard: z.literal(false).default(false),
  scenes: z.array(thanosSceneWindowSchema).default(
    DEFAULT_THANOS_SCENES.map((s) => ({ ...s }))
  ),
  beatFrames: z.record(z.string(), z.number().int().positive()).default({}),
  captions: z.array(thanosCaptionChunkSchema).default([]),
});

export type SecretWarsThanosShortProps = z.infer<typeof secretWarsThanosShortSchema>;
export type ThanosSilenceDrop = z.infer<typeof thanosSilenceDropSchema>;
export type ThanosCaptionChunk = z.infer<typeof thanosCaptionChunkSchema>;

export const DEFAULT_THANOS_CAPTIONS: readonly ThanosCaptionChunk[] = [
  { startFrame: 4, endFrame: 46, words: ["THANOS", "DARED", "DOCTOR", "DOOM"], accentWordIndex: 0, accentColor: "#FF5C5C", y: 1358 },
  { startFrame: 46, endFrame: 72, words: ["TO", "FIGHT", "HIM"], accentWordIndex: 1, accentColor: "#FF5C5C", y: 1358 },
  { startFrame: 72, endFrame: 150, words: ["DOOM", "RIPPED", "OUT", "SPINE"], accentWordIndex: 1, accentColor: "#FF5C5C", y: 1358 },
];

export const SECRET_WARS_THANOS_DEFAULT_PROPS: SecretWarsThanosShortProps = {
  fps: THANOS_FPS,
  totalFrames: THANOS_DEFAULT_TOTAL_FRAMES,
  audioSrc: "audio/secret_wars_thanos_short/vo_master.wav",
  bgmSrc: "audio/doomsday_explained/bgm_dynamic_master.wav",
  bgmVolume: 0.15,
  silenceDrops: [
    { id: "dip_spine_rip", startFrame: 68, endFrame: 108, targetVolume: 0.02, rampFrames: 3 },
    { id: "dip_rehook", startFrame: 654, endFrame: 716, targetVolume: 0.02, rampFrames: 4 },
    { id: "dip_cheeseburger", startFrame: 1345, endFrame: 1398, targetVolume: 0.02, rampFrames: 4 },
  ],
  sfxCues: [],
  watermark: DEFAULT_WATERMARK,
  includeEndCard: false,
  scenes: DEFAULT_THANOS_SCENES.map((s) => ({ ...s })),
  beatFrames: Object.fromEntries(DEFAULT_THANOS_SCENES.map((s) => [s.id, s.endFrame - s.startFrame])),
  captions: DEFAULT_THANOS_CAPTIONS.map((c) => ({ ...c, words: [...c.words] })),
};

export const calculateSecretWarsThanosMetadata: CalculateMetadataFunction<
  SecretWarsThanosShortProps
> = ({ props }) => {
  const fps = props.fps || THANOS_FPS;
  const lastSceneEnd =
    props.scenes.length > 0
      ? Math.max(...props.scenes.map((s) => s.endFrame))
      : props.totalFrames || THANOS_DEFAULT_TOTAL_FRAMES;
  const durationInFrames = Math.max(90, props.totalFrames || lastSceneEnd);
  return {
    fps,
    durationInFrames,
    width: THANOS_STAGE_WIDTH,
    height: THANOS_STAGE_HEIGHT,
    props,
  };
};

/**
 * Pure deterministic BGM gain curve:
 * - Fast 0.10s (`3f`) intro swell so Frame 0 hits immediately
 * - 3 surgical silence dips smoothly ramping down to `targetVolume` (`0.02`)
 * - Gentle 10f ending fade-out right before final cut
 */
export function computeBgmVolumeAtFrame(
  frame: number,
  baseVolume: number,
  silenceDrops: readonly ThanosSilenceDrop[],
  totalFrames = THANOS_DEFAULT_TOTAL_FRAMES
): number {
  const safeBase = Math.max(0, baseVolume);
  if (safeBase <= 0) return 0;

  // Fast 0.10s (3f) intro swell so Frame 0 hits instantly
  let mult = clamp(frame / 3, 0.35, 1);

  // Subtle 10f tail fade-out right into the clean 12f post-speech end
  if (totalFrames > 16 && frame >= totalFrames - 10) {
    mult = Math.min(mult, clamp((totalFrames - frame) / 10, 0, 1));
  }

  let vol = safeBase * mult;
  for (const drop of silenceDrops) {
    const r = Math.max(1, drop.rampFrames ?? 4);
    if (frame >= drop.startFrame - r && frame <= drop.endFrame + r) {
      let dipT = 1;
      if (frame < drop.startFrame) {
        dipT = clamp((frame - (drop.startFrame - r)) / r, 0, 1);
      } else if (frame > drop.endFrame) {
        dipT = clamp(1 - (frame - drop.endFrame) / r, 0, 1);
      }
      const target = Math.min(safeBase, Math.max(0, drop.targetVolume));
      const dipped = safeBase + (target - safeBase) * dipT;
      vol = Math.min(vol, dipped * mult);
    }
  }
  return Number(clamp(vol, 0, safeBase).toFixed(4));
}

const ThanosKineticCaptionBar: React.FC<{
  phrase: ThanosCaptionChunk;
  frame: number;
  fps: number;
}> = ({ phrase, frame, fps }) => {
  const local = Math.max(0, frame - phrase.startFrame);
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 16, stiffness: 265, mass: 0.52 },
  });
  const dur = Math.max(1, phrase.endFrame - phrase.startFrame);
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((local / dur) * phrase.words.length)
  );
  const y = Math.min(
    VERTICAL_SAFE.captionBand.bottomY,
    Math.max(VERTICAL_SAFE.captionBand.topY, phrase.y ?? VERTICAL_SAFE.captionBand.centerY)
  );
  const bandH = VERTICAL_SAFE.captionBand.bottomY - VERTICAL_SAFE.captionBand.topY;
  const clampedTop = Math.min(
    VERTICAL_SAFE.captionBand.bottomY - bandH,
    Math.max(VERTICAL_SAFE.captionBand.topY, y - bandH * 0.5)
  );
  const fullTextLen = phrase.words.join(" ").length;
  const adaptiveFontSize =
    fullTextLen > 24
      ? 38
      : fullTextLen > 19
        ? 43
        : fullTextLen > 14
          ? 49
          : Math.min(55, VERTICAL_TYPOGRAPHY.caption.fontSize);

  return (
    <div
      style={{
        ...getCenteredCaptionContainerStyle(),
        top: clampedTop,
        transform: `scale(${(0.92 + 0.08 * pop).toFixed(4)})`,
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
        columnGap: 10,
        rowGap: 0,
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const isAccent = idx === phrase.accentWordIndex;
        const isActive = idx === activeIdx;
        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: adaptiveFontSize,
              fontWeight: 900,
              lineHeight: VERTICAL_TYPOGRAPHY.caption.lineHeight,
              letterSpacing: "0.015em",
              textTransform: "uppercase",
              color: isAccent ? phrase.accentColor : "#FAF6EE",
              WebkitTextStroke: `${VERTICAL_TYPOGRAPHY.caption.strokeWidth}px ${WARM_INK}`,
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 8px 20px rgba(18, 12, 22, 0.88), 0 0 18px ${phrase.accentColor}55`
                : "0 8px 20px rgba(18, 12, 22, 0.88), 0 4px 0 #241726",
              transform: `scale(${isAccent ? 1.05 : isActive ? 1.02 : 1.0})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const SecretWarsThanosVerticalShort: React.FC<SecretWarsThanosShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load SecretWarsThanosVerticalShort fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const scenes: readonly ThanosSceneWindow[] =
    props.scenes.length > 0
      ? props.scenes.map((s) => ({
          id: s.id as ThanosSceneId,
          world: s.world as PastelCraftPaletteId,
          startFrame: s.startFrame,
          endFrame: s.endFrame,
        }))
      : DEFAULT_THANOS_SCENES;

  const totalFrames = Math.max(
    props.totalFrames || scenes[scenes.length - 1].endFrame,
    scenes[scenes.length - 1].endFrame
  );
  const clampedFrame = Math.min(frame, Math.max(0, totalFrames - 1));
  const activeIdx = Math.max(
    0,
    scenes.findIndex((s) => clampedFrame >= s.startFrame && clampedFrame < s.endFrame)
  );
  const activeScene = scenes[activeIdx] ?? scenes[scenes.length - 1];
  const prevScene = activeIdx > 0 ? scenes[activeIdx - 1] : null;

  const activeCaption = props.captions.find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  const bgHex = PASTEL_CRAFT_PALETTES[activeScene.world].skyTop;

  return (
    <AbsoluteFill style={{ backgroundColor: bgHex, overflow: "hidden" }}>
      {/* Mastered -14.0 LUFS VO */}
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {/* Dynamic BGM bed w/ 0.10s intro swell + 3 surgical silence dips to 0.02 */}
      {props.bgmSrc && props.bgmSrc.trim().length > 0 && props.bgmVolume > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          endAt={totalFrames}
          volume={(f) =>
            computeBgmVolumeAtFrame(f, props.bgmVolume, props.silenceDrops, totalFrames)
          }
        />
      ) : null}

      {/* Word-locked retention SFX cues (<= 0.42 volume) */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`swt-sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={Math.min(0.42, cue.volume)} />
          </Sequence>
        ) : null
      )}

      {/* Active 16-beat pure-code SVG diorama scene w/ tactile transitions */}
      <SecretWarsThanosSceneRenderer
        scene={activeScene}
        prevScene={prevScene}
        localFrame={clampedFrame - activeScene.startFrame}
        globalFrame={clampedFrame}
      />

      {/* Fast cached in-memory two-layer cardstock grain overlay (mode="html") */}
      <PaperGrainOverlay
        width={THANOS_STAGE_WIDTH}
        height={THANOS_STAGE_HEIGHT}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.32}
        vignetteColor="#18121B"
        mode="html"
        zIndex={36}
      />

      {/* Soft top edge scrim keeping ghosted SABLE EXPLAINS crisp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 230,
          background:
            "linear-gradient(180deg, rgba(18, 16, 24, 0.52) 0%, rgba(18, 16, 24, 0) 100%)",
          pointerEvents: "none",
          zIndex: 42,
        }}
      />

      {/* Subtle warm bottom gradient scrim (0 -> 0.42) so captions pop effortlessly */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1260,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(18, 12, 22, 0) 0%, rgba(18, 12, 22, 0.42) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Ghosted text-only watermark centered at y=148, opacity=0.36 */}
      {props.watermark ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 148,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 48,
          }}
        >
          <span
            style={{
              fontFamily: "InstrumentSans, Inter, Montserrat, sans-serif",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#FFFFFF",
              opacity: 0.36,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.58)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermark}
          </span>
        </div>
      ) : null}

      {/* Word-locked uppercase kinetic captions at y=1320..1410 (<= 910 right rail) */}
      {activeCaption ? (
        <ThanosKineticCaptionBar phrase={activeCaption} frame={frame} fps={fps} />
      ) : null}

      <span data-horizon-y={THANOS_HORIZON_Y} data-fade-in-frames={0} style={{ display: "none" }} />
    </AbsoluteFill>
  );
};
