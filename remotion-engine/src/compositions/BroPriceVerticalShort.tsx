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
import { PaperGrainOverlay } from "../explainer25d/puppets/PaperCraftPrimitives";
import { BRO_GOLD, BRO_INK, type BroEnvId } from "../explainer25d/puppets/broPrice/BroPriceLightingFX";
import {
  type BroPriceMicroBeats,
  type BroPriceSceneId,
  type BroPriceSceneWindow,
} from "../explainer25d/puppets/broPrice/BroPriceScenesPart1";
import { BroPriceSceneRenderer } from "../explainer25d/puppets/broPrice/BroPriceScenesPart2";
import { clamp } from "../explainer25d/puppets/puppetCraft";
import {
  VERTICAL_CANVAS,
  VERTICAL_SAFE,
  VERTICAL_TYPOGRAPHY,
  getCenteredCaptionContainerStyle,
} from "../explainer25d/puppets/verticalLayoutSpec";
import { loadStudioFonts } from "../theme/palettes";

/* ============================================================================
 * BroPriceVerticalShort.tsx — Flagship 9:16 Bold 2D Cartoon Comedy Short
 * - Pure-code SVG + GPU HTML/CSS volumetric lighting (hybrid-ready slot)
 * - Strict Zod schema + calculateMetadata dynamic duration (follows vo_master)
 * - fadeInFrames === 0, includeEndCard === false (clean 12f tail after "sister")
 * - Symmetric dead-center x=540 safe column [170..910], captions y=1320..1410
 * - 3 surgical BGM silence dips to 0.02 + word-locked SFX sequencer (<= 0.42)
 * ============================================================================ */

export const BRO_PRICE_FPS = 30;

const broEnvEnum = z.enum([
  "living_room_spot",
  "emerald_vault",
  "ruby_vip",
  "party_club",
  "smoky_amber",
  "attic_museum",
  "royal_gold_vault",
  "cyber_teal_lab",
  "sunset_godrays",
  "auction_house",
  "interrogation_bokeh",
  "victory_gold",
  "action_street",
  "violet_cliffhanger",
]);

const broSceneIdEnum = z.enum([
  "01_hook_lottery",
  "02_kidney_house",
  "03_heart_millionaire",
  "04_liver_discount",
  "05_lungs_smoke",
  "06_brain_cobweb",
  "07_rehook_marrow",
  "08_dna_ten_mil",
  "09_built_different",
  "10_debate_sell_keep",
  "11_already_calculated",
  "12_total_45m",
  "13_share_bro_running",
  "14_sister_cliffhanger",
]);

export const broPriceSilenceDropSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  targetVolume: z.number().min(0).max(0.15).default(0.02),
  rampFrames: z.number().int().positive().max(15).default(3),
});

export const broPriceSfxCueSchema = z.object({
  startFrame: z.number().int().nonnegative(),
  src: z.string().min(1),
  volume: z.number().min(0).max(0.42),
});

export const broPriceSceneWindowSchema = z.object({
  id: broSceneIdEnum,
  env: broEnvEnum,
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  backdropImageSrc: z.string().optional(),
});

export const broPriceCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(2),
    wordColors: z.array(z.string().min(1)).optional(),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default(BRO_GOLD),
    y: z.number().min(1320).max(1410).default(1365).optional(),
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

export const broPriceShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(BRO_PRICE_FPS),
  totalFrames: z.number().int().positive().default(1360),
  audioSrc: z.string().default("audio/bro_price_short/vo_master.wav"),
  bgmSrc: z.string().default("audio/tobey_part2_short/bgm_dynamic_master.wav"),
  bgmVolume: z.number().min(0).max(0.3).default(0.14),
  silenceDrops: z.array(broPriceSilenceDropSchema).default([]),
  sfxCues: z.array(broPriceSfxCueSchema).default([]),
  watermark: z.string().default(DEFAULT_WATERMARK),
  includeEndCard: z.literal(false).default(false),
  scenes: z.array(broPriceSceneWindowSchema).min(14).max(14),
  beatFrames: z.record(z.string(), z.number().int().positive()).default({}),
  microBeats: z.record(z.string(), z.number().int().nonnegative()).default({}),
  captions: z.array(broPriceCaptionChunkSchema).default([]),
});

export type BroPriceShortProps = z.infer<typeof broPriceShortSchema>;
export type BroPriceSilenceDrop = z.infer<typeof broPriceSilenceDropSchema>;
export type BroPriceCaptionChunk = z.infer<typeof broPriceCaptionChunkSchema>;

export const DEFAULT_BRO_PRICE_SCENES: readonly BroPriceSceneWindow[] = [
  { id: "01_hook_lottery", env: "living_room_spot", startFrame: 0, endFrame: 150 },
  { id: "02_kidney_house", env: "emerald_vault", startFrame: 150, endFrame: 222 },
  { id: "03_heart_millionaire", env: "ruby_vip", startFrame: 222, endFrame: 288 },
  { id: "04_liver_discount", env: "party_club", startFrame: 288, endFrame: 420 },
  { id: "05_lungs_smoke", env: "smoky_amber", startFrame: 420, endFrame: 534 },
  { id: "06_brain_cobweb", env: "attic_museum", startFrame: 534, endFrame: 660 },
  { id: "07_rehook_marrow", env: "royal_gold_vault", startFrame: 660, endFrame: 786 },
  { id: "08_dna_ten_mil", env: "cyber_teal_lab", startFrame: 786, endFrame: 876 },
  { id: "09_built_different", env: "sunset_godrays", startFrame: 876, endFrame: 948 },
  { id: "10_debate_sell_keep", env: "auction_house", startFrame: 948, endFrame: 1056 },
  { id: "11_already_calculated", env: "interrogation_bokeh", startFrame: 1056, endFrame: 1122 },
  { id: "12_total_45m", env: "victory_gold", startFrame: 1122, endFrame: 1194 },
  { id: "13_share_bro_running", env: "action_street", startFrame: 1194, endFrame: 1284 },
  { id: "14_sister_cliffhanger", env: "violet_cliffhanger", startFrame: 1284, endFrame: 1360 },
];

export const BRO_PRICE_DEFAULT_TOTAL_FRAMES =
  DEFAULT_BRO_PRICE_SCENES[DEFAULT_BRO_PRICE_SCENES.length - 1].endFrame;

export const BRO_PRICE_DEFAULT_PROPS: BroPriceShortProps = {
  fps: BRO_PRICE_FPS,
  totalFrames: BRO_PRICE_DEFAULT_TOTAL_FRAMES,
  audioSrc: "audio/bro_price_short/vo_master.wav",
  bgmSrc: "audio/tobey_part2_short/bgm_dynamic_master.wav",
  bgmVolume: 0.14,
  silenceDrops: [
    { id: "dip_fifty_discount", startFrame: 356, endFrame: 400, targetVolume: 0.02, rampFrames: 3 },
    { id: "dip_rehook_marrow", startFrame: 656, endFrame: 730, targetVolume: 0.02, rampFrames: 3 },
    { id: "dip_total_45m", startFrame: 1117, endFrame: 1164, targetVolume: 0.02, rampFrames: 3 },
  ],
  sfxCues: [],
  watermark: DEFAULT_WATERMARK,
  includeEndCard: false,
  scenes: DEFAULT_BRO_PRICE_SCENES.map((s) => ({ ...s })),
  beatFrames: Object.fromEntries(DEFAULT_BRO_PRICE_SCENES.map((s) => [s.id, s.endFrame - s.startFrame])),
  microBeats: {},
  captions: [
    { startFrame: 4, endFrame: 30, words: ["IF", "YOU"], wordColors: ["#FAF6EE", "#FAF6EE"], accentWordIndex: 0, accentColor: BRO_GOLD, y: 1365 },
    { startFrame: 30, endFrame: 60, words: ["GET", "RICH"], wordColors: ["#FAF6EE", "#FFD84D"], accentWordIndex: 1, accentColor: BRO_GOLD, y: 1365 },
  ],
};

export const calculateBroPriceMetadata: CalculateMetadataFunction<BroPriceShortProps> = ({
  props,
}) => {
  const fps = props.fps || BRO_PRICE_FPS;
  const lastSceneEnd =
    props.scenes.length > 0
      ? Math.max(...props.scenes.map((s) => s.endFrame))
      : props.totalFrames || BRO_PRICE_DEFAULT_TOTAL_FRAMES;
  const durationInFrames = Math.max(90, props.totalFrames || lastSceneEnd);
  return {
    fps,
    durationInFrames,
    width: VERTICAL_CANVAS.width,
    height: VERTICAL_CANVAS.height,
    props,
  };
};

/** Pure deterministic BGM ducking envelope: 3f fast intro swell + 3 surgical dips to 0.02. */
export function computeBroBgmVolumeAtFrame(
  frame: number,
  baseVolume: number,
  silenceDrops: readonly BroPriceSilenceDrop[],
  totalFrames = BRO_PRICE_DEFAULT_TOTAL_FRAMES
): number {
  const safeBase = Math.max(0, baseVolume);
  if (safeBase <= 0) return 0;

  let mult = clamp(frame / 3, 0.35, 1);
  if (totalFrames > 16 && frame >= totalFrames - 10) {
    mult = Math.min(mult, clamp((totalFrames - frame) / 10, 0, 1));
  }

  let vol = safeBase * mult;
  for (const drop of silenceDrops) {
    const r = Math.max(1, drop.rampFrames ?? 3);
    if (frame >= drop.startFrame - r && frame <= drop.endFrame + r) {
      let dipT = 1;
      if (frame < drop.startFrame) {
        dipT = clamp((frame - (drop.startFrame - r)) / r, 0, 1);
      } else if (frame > drop.endFrame) {
        dipT = clamp(1 - (frame - drop.endFrame) / r, 0, 1);
      }
      const target = Math.min(safeBase, Math.max(0, drop.targetVolume));
      vol = Math.min(vol, (safeBase + (target - safeBase) * dipT) * mult);
    }
  }
  return Number(clamp(vol, 0, safeBase).toFixed(4));
}

const BroKineticCaptionBar: React.FC<{
  phrase: BroPriceCaptionChunk;
  frame: number;
  fps: number;
}> = ({ phrase, frame, fps }) => {
  const local = Math.max(0, frame - phrase.startFrame);
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 300, mass: 0.45 },
  });
  const dur = Math.max(1, phrase.endFrame - phrase.startFrame);
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((local / dur) * phrase.words.length)
  );
  const textLen = phrase.words.join(" ").length;
  const fontSize = textLen > 16 ? 46 : textLen > 12 ? 52 : 60;

  return (
    <div
      style={{
        ...getCenteredCaptionContainerStyle(),
        transform: `scale(${(0.88 + 0.12 * pop).toFixed(4)})`,
        flexWrap: "nowrap",
        whiteSpace: "nowrap",
        columnGap: 28,
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const color =
          phrase.wordColors?.[idx] ??
          (idx === phrase.accentWordIndex ? phrase.accentColor : "#FAF6EE");
        const isHighlighted = color !== "#FAF6EE";
        const isActive = idx === activeIdx;
        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize,
              fontWeight: 900,
              lineHeight: VERTICAL_TYPOGRAPHY.caption.lineHeight,
              letterSpacing: "0.02em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: `12px ${BRO_INK}`,
              paintOrder: "stroke fill",
              textShadow: isHighlighted
                ? `0 8px 20px rgba(16, 8, 28, 0.92), 0 0 22px ${color}66`
                : `0 8px 20px rgba(16, 8, 28, 0.92), 0 5px 0 ${BRO_INK}`,
              transform: `scale(${isHighlighted ? 1.07 : isActive ? 1.03 : 1.0})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const BroPriceVerticalShort: React.FC<BroPriceShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load BroPriceVerticalShort fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const scenes: readonly BroPriceSceneWindow[] = props.scenes.map((s) => ({
    id: s.id as BroPriceSceneId,
    env: s.env as BroEnvId,
    startFrame: s.startFrame,
    endFrame: s.endFrame,
    backdropImageSrc: s.backdropImageSrc,
  }));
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
  const activeCaption = props.captions.find((c) => frame >= c.startFrame && frame < c.endFrame);

  return (
    <AbsoluteFill style={{ backgroundColor: "#1A1026", overflow: "hidden" }}>
      {/* Mastered -14.0 LUFS VO */}
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {/* Rhythmic BGM with 3f intro swell + 3 surgical dips to 0.02 */}
      {props.bgmSrc && props.bgmSrc.trim().length > 0 && props.bgmVolume > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          endAt={totalFrames}
          volume={(f) =>
            computeBroBgmVolumeAtFrame(f, props.bgmVolume, props.silenceDrops, totalFrames)
          }
        />
      ) : null}

      {/* Word-locked retention SFX cues (strictly <= 0.42) */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`bp-sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={Math.min(0.42, cue.volume)} />
          </Sequence>
        ) : null
      )}

      {/* Active 14-beat bold 2D cartoon comedy stage */}
      <BroPriceSceneRenderer
        scene={activeScene}
        prevScene={prevScene}
        localFrame={clampedFrame - activeScene.startFrame}
        globalFrame={clampedFrame}
        microBeats={props.microBeats as BroPriceMicroBeats}
      />

      {/* Fast cached in-memory cardstock grain overlay (mode="html") */}
      <PaperGrainOverlay
        width={VERTICAL_CANVAS.width}
        height={VERTICAL_CANVAS.height}
        grainOpacity={0.14}
        fiberOpacity={0.09}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.28}
        vignetteColor="#140A20"
        mode="html"
        zIndex={36}
      />

      {/* Subtle top edge scrim keeping ghosted SABLE EXPLAINS crisp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 220,
          background: "linear-gradient(180deg, rgba(16, 10, 26, 0.56) 0%, rgba(16, 10, 26, 0) 100%)",
          pointerEvents: "none",
          zIndex: 42,
        }}
      />

      {/* Soft bottom gradient scrim keeping kinetic captions razor sharp */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1260,
          bottom: 0,
          background: "linear-gradient(180deg, rgba(16, 10, 26, 0) 0%, rgba(16, 10, 26, 0.52) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Ghosted text-only watermark centered at y=148 */}
      {props.watermark ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: VERTICAL_SAFE.watermarkY,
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
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.6)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermark}
          </span>
        </div>
      ) : null}

      {/* Word-by-word kinetic slang-colored captions at dead-center x=540, y=1320..1410 */}
      {activeCaption ? (
        <BroKineticCaptionBar phrase={activeCaption} frame={frame} fps={fps} />
      ) : null}

      <span
        data-horizon-y={VERTICAL_SAFE.stageBand.horizonY}
        data-fade-in-frames={0}
        style={{ display: "none" }}
      />
    </AbsoluteFill>
  );
};
