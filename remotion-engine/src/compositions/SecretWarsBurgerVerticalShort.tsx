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
  BURGER_HORIZON_Y,
  BURGER_STAGE_HEIGHT,
  BURGER_STAGE_WIDTH,
  DEFAULT_BURGER_SCENES,
  SecretWarsBurgerSceneRenderer,
  type BurgerSceneId,
  type BurgerSceneWindow,
} from "../explainer25d/puppets/SecretWarsBurgerScenes";
import { WARM_INK } from "../explainer25d/puppets/puppetCraft";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const BURGER_FPS = 30;
export const BURGER_ENDCARD_FRAMES = 150;
export const BURGER_DEFAULT_DURATION_FRAMES =
  DEFAULT_BURGER_SCENES[DEFAULT_BURGER_SCENES.length - 1].endFrame;

const pastelWorldEnum = z.enum([
  "sage_chess",
  "twilight_rooftop",
  "terracotta_street",
  "sunset_bar",
  "slate_battleworld",
  "velvet_hivemind",
  "parchment_book",
]);

const burgerSceneIdEnum = z.enum([
  "hook_burger_frame0",
  "hook_doom_payoff",
  "doom_erased_setup",
  "petty_edits_1",
  "petty_edits_2",
  "deadpan_subtle",
  "cellar_owen_twist",
  "starving_battery",
  "miles_burger_reveal",
  "cheese_gag",
  "mid_cta",
  "reality_payoff",
  "pocket_lint_punchline",
]);

export const burgerSfxCueSchema = z.object({
  startFrame: z.number().int().nonnegative(),
  src: z.string().min(1),
  volume: z.number().min(0).max(0.42),
});

export const burgerSceneWindowSchema = z.object({
  id: burgerSceneIdEnum,
  world: pastelWorldEnum,
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
});

export const burgerCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#FDE047"),
    y: z.number().min(1320).max(1410).default(1355).optional(),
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

export const secretWarsBurgerShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(BURGER_FPS),
  durationInFrames: z.number().int().positive().default(BURGER_DEFAULT_DURATION_FRAMES),
  audioSrc: z.string().default(""),
  bgmEnabled: z.boolean().default(false),
  bgmSrc: z.string().optional(),
  bgmVolume: z.number().min(0).max(0.5).default(0).optional(),
  includeEndCard: z.boolean().default(false),
  watermarkText: z.string().default(DEFAULT_WATERMARK),
  scenes: z.array(burgerSceneWindowSchema).default(
    DEFAULT_BURGER_SCENES.map((s) => ({ ...s }))
  ),
  sfxCues: z.array(burgerSfxCueSchema).default([]),
  captions: z.array(burgerCaptionChunkSchema).default([]),
  ctaHeadline: z.string().default("WATCH THE FULL STORY"),
  ctaSubtitle: z.string().default("SECRET WARS 2015"),
  ctaAccentColor: z.string().default("#52E5A8"),
});

export type SecretWarsBurgerShortProps = z.infer<typeof secretWarsBurgerShortSchema>;
export type BurgerCaptionChunk = z.infer<typeof burgerCaptionChunkSchema>;

/** Fallback captions aligned to DEFAULT_BURGER_SCENES so QA renders remain legible even before VO props override. */
export const DEFAULT_BURGER_CAPTIONS: readonly BurgerCaptionChunk[] = [
  { startFrame: 0, endFrame: 32, words: ["WHY", "DID", "YOU", "LOSE"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 32, endFrame: 56, words: ["A", "MULTIVERSE", "TO", "ONE"], accentWordIndex: 1, accentColor: "#FDE047", y: 1355 },
  { startFrame: 56, endFrame: 78, words: ["3-WEEK-OLD", "BURGER"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 78, endFrame: 132, words: ["BEFORE", "DOOM", "DIED?"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 132, endFrame: 164, words: ["IN", "2015", "DOOM", "ERASED"], accentWordIndex: 1, accentColor: "#FDE047", y: 1355 },
  { startFrame: 164, endFrame: 186, words: ["EVERY", "UNIVERSE"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 186, endFrame: 210, words: ["HE", "STOLE", "GODHOOD"], accentWordIndex: 2, accentColor: "#FDE047", y: 1355 },
  { startFrame: 210, endFrame: 256, words: ["HE", "MARRIED", "REED'S", "WIFE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 256, endFrame: 300, words: ["JOHNNY", "THE", "SUN"], accentWordIndex: 2, accentColor: "#FDE047", y: 1355 },
  { startFrame: 300, endFrame: 340, words: ["TURNED", "BEN", "GRIMM"], accentWordIndex: 1, accentColor: "#FDE047", y: 1355 },
  { startFrame: 340, endFrame: 372, words: ["INTO", "A", "WALL"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 372, endFrame: 416, words: ["SUBTLE", "RIGHT?"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 416, endFrame: 438, words: ["WAIT"], accentWordIndex: 0, accentColor: "#FDE047", y: 1355 },
  { startFrame: 438, endFrame: 486, words: ["ONE", "BLIND", "SPOT"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 486, endFrame: 534, words: ["OWEN", "REECE"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 534, endFrame: 576, words: ["DIDN'T", "FEED", "HIM"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 576, endFrame: 618, words: ["FOR", "EIGHT", "YEARS"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 618, endFrame: 672, words: ["THEN", "MILES", "MORALES"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 672, endFrame: 726, words: ["3-WEEK-OLD", "BURGER"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 726, endFrame: 766, words: ["TECHNICALLY", "A", "HAMBURGER"], accentWordIndex: 2, accentColor: "#FDE047", y: 1355 },
  { startFrame: 766, endFrame: 804, words: ["OWEN", "ATE", "IT"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 804, endFrame: 866, words: ["TAP", "THE", "FULL", "STORY"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 866, endFrame: 924, words: ["BELOW", "YOUR", "FEED"], accentWordIndex: 0, accentColor: "#FDE047", y: 1355 },
  { startFrame: 924, endFrame: 984, words: ["WHEN", "REALITY", "BROKE"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1355 },
  { startFrame: 984, endFrame: 1038, words: ["OWEN", "SAVED", "MILES"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 1038, endFrame: 1092, words: ["STRIPPED", "DOOM'S", "CROWN"], accentWordIndex: 2, accentColor: "#FDE047", y: 1355 },
  { startFrame: 1092, endFrame: 1170, words: ["POCKET", "LINT", "BEAT"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1355 },
  { startFrame: 1170, endFrame: 1245, words: ["VICTOR", "VON", "DOOM?"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1355 },
];

export const SECRET_WARS_BURGER_DEFAULT_PROPS: SecretWarsBurgerShortProps = {
  fps: BURGER_FPS,
  durationInFrames: BURGER_DEFAULT_DURATION_FRAMES,
  audioSrc: "audio/secret_wars_burger_short/secret_wars_burger_vo_master.wav",
  bgmEnabled: false,
  bgmVolume: 0,
  includeEndCard: false,
  watermarkText: DEFAULT_WATERMARK,
  scenes: DEFAULT_BURGER_SCENES.map((s) => ({ ...s })),
  sfxCues: [],
  captions: DEFAULT_BURGER_CAPTIONS.map((c) => ({ ...c, words: [...c.words] })),
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "SECRET WARS 2015",
  ctaAccentColor: "#52E5A8",
};

export const calculateSecretWarsBurgerMetadata: CalculateMetadataFunction<
  SecretWarsBurgerShortProps
> = ({ props }) => {
  const fps = props.fps || BURGER_FPS;
  const lastSceneEnd =
    props.scenes.length > 0
      ? Math.max(...props.scenes.map((s) => s.endFrame))
      : props.durationInFrames || BURGER_DEFAULT_DURATION_FRAMES;
  const baseDur = Math.max(90, props.durationInFrames || lastSceneEnd);
  return {
    fps,
    durationInFrames: props.includeEndCard ? baseDur + BURGER_ENDCARD_FRAMES : baseDur,
    width: BURGER_STAGE_WIDTH,
    height: BURGER_STAGE_HEIGHT,
    props,
  };
};

const BurgerKineticCaptionBar: React.FC<{
  phrase: BurgerCaptionChunk;
  frame: number;
  fps: number;
}> = ({ phrase, frame, fps }) => {
  const local = Math.max(0, frame - phrase.startFrame);
  const pop = spring({
    frame: local,
    fps,
    config: { damping: 16, stiffness: 260, mass: 0.55 },
  });
  const dur = Math.max(1, phrase.endFrame - phrase.startFrame);
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((local / dur) * phrase.words.length)
  );
  // Keep captions cleanly inside y=1320..1410 and >= 45px above BURGER_HORIZON_Y (1455)
  const y = Math.min(1400, Math.max(1320, phrase.y ?? 1355));

  return (
    <div
      style={{
        position: "absolute",
        left: 44,
        right: 170, // guarantees right edge <= 910 right-rail safe clearance!
        top: y,
        transform: `translateY(-50%) scale(${(0.92 + 0.08 * pop).toFixed(4)})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 24,
        rowGap: 4,
        textAlign: "center",
        pointerEvents: "none",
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
              fontSize: 52,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color: isAccent ? phrase.accentColor : "#FAF6EE",
              WebkitTextStroke: `9px ${WARM_INK}`,
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 8px 20px rgba(20, 14, 24, 0.85), 0 0 18px ${phrase.accentColor}55`
                : "0 8px 20px rgba(20, 14, 24, 0.85), 0 4px 0 #241726",
              transform: `scale(${isAccent ? 1.06 : isActive ? 1.02 : 1.0})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

export const SecretWarsBurgerVerticalShort: React.FC<SecretWarsBurgerShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load SecretWarsBurgerVerticalShort fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const scenes: readonly BurgerSceneWindow[] =
    props.scenes.length > 0
      ? props.scenes.map((s) => ({
          id: s.id as BurgerSceneId,
          world: s.world as PastelCraftPaletteId,
          startFrame: s.startFrame,
          endFrame: s.endFrame,
        }))
      : DEFAULT_BURGER_SCENES;

  const standaloneEnd = scenes[scenes.length - 1].endFrame;
  const isEndCardActive = Boolean(props.includeEndCard && frame >= standaloneEnd);
  const clampedFrame = Math.min(frame, Math.max(0, standaloneEnd - 1));
  const activeScene =
    scenes.find((s) => clampedFrame >= s.startFrame && clampedFrame < s.endFrame) ??
    scenes[scenes.length - 1];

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

      {/* External Music Track Mode: ZERO BGM rendered when bgmEnabled === false */}
      {props.bgmEnabled && props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.bgmSrc)} volume={props.bgmVolume ?? 0} />
      ) : null}

      {/* Tactile CC0/synth foley SFX cues (<= 0.42 volume) */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`swb-sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={Math.min(0.42, cue.volume)} />
          </Sequence>
        ) : null
      )}

      {/* Active v2.3.0 diorama scene */}
      <SecretWarsBurgerSceneRenderer
        scene={activeScene}
        localFrame={clampedFrame - activeScene.startFrame}
        globalFrame={clampedFrame}
      />

      {/* Two-layer H.264-surviving cardstock grain overlay (non-camera screen space) */}
      <PaperGrainOverlay
        width={BURGER_STAGE_WIDTH}
        height={BURGER_STAGE_HEIGHT}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.3}
        vignetteColor="#1A151B"
        mode="html"
        zIndex={36}
      />

      {/* Soft top edge scrim for crisp SABLE EXPLAINS readability */}
      {!isEndCardActive ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 240,
            background:
              "linear-gradient(180deg, rgba(20, 22, 24, 0.52) 0%, rgba(20, 22, 24, 0) 100%)",
            pointerEvents: "none",
            zIndex: 42,
          }}
        />
      ) : null}

      {/* Soft warm-dark bottom scrim below y=1260 for kinetic caption contrast */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1260,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(18, 12, 22, 0) 0%, rgba(18, 12, 22, 0.38) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Ghosted text-only watermark at y=148, opacity=0.34 (hidden on covers & optional EndCard) */}
      {!isEndCardActive && props.watermarkText ? (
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
              opacity: 0.34,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermarkText}
          </span>
        </div>
      ) : null}

      {/* Word-locked uppercase kinetic captions at y=1320..1400 (>= 45px above horizon y=1455) */}
      {!isEndCardActive && activeCaption ? (
        <BurgerKineticCaptionBar phrase={activeCaption} frame={frame} fps={fps} />
      ) : null}

      {/* Optional LoreEndCardCTA only when includeEndCard === true */}
      {props.includeEndCard ? (
        <Sequence from={standaloneEnd} durationInFrames={BURGER_ENDCARD_FRAMES}>
          <LoreEndCardCTA
            durationFrames={BURGER_ENDCARD_FRAMES}
            headline={props.ctaHeadline}
            subtitle={props.ctaSubtitle}
            accentColor={props.ctaAccentColor}
          />
        </Sequence>
      ) : null}

      <span data-horizon-y={BURGER_HORIZON_Y} style={{ display: "none" }} />
    </AbsoluteFill>
  );
};
