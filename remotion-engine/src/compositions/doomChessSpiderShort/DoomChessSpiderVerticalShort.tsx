import React, { useEffect, useState } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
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
import { resolveMediaSrc } from "../../explainer25d/IllustratedBeatStage";
import { PaperGrainOverlay } from "../../explainer25d/puppets/PaperCraftPrimitives";
import { WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import { loadStudioFonts } from "../../theme/palettes";
import { LoreEndCardCTA } from "../LoreEndCardCTA";
import { DoomChessSceneRenderer } from "./DoomChessScenes";
import {
  DOOM_CHESS_CAPTIONS,
  DOOM_CHESS_ENDCARD_FRAMES,
  DOOM_CHESS_FPS,
  DOOM_CHESS_SCENES,
  DOOM_CHESS_SFX_CUES,
  DOOM_CHESS_STANDALONE_FRAMES,
  type DoomChessCaptionChunk,
} from "./timelineData";

export const doomChessSfxCueSchema = z.object({
  startFrame: z.number().int().nonnegative(),
  src: z.string().min(1),
  volume: z.number().min(0).max(0.42),
});

export const doomChessCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(5),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#E5B94C"),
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

/**
 * Strict Zod props schema supporting External Music Track Mode (`bgmEnabled: false` default).
 * ZERO BGM track is loaded or rendered when `bgmEnabled === false`, even if `bgmSrc` is supplied.
 */
export const doomChessSpiderShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(DOOM_CHESS_FPS),
  audioSrc: z
    .string()
    .min(1)
    .default("audio/doom_chess_spider_short/doom_chess_spider_short_master_vo.wav"),
  bgmEnabled: z.boolean().default(false),
  bgmSrc: z.string().optional(),
  bgmVolume: z.number().min(0).max(0.5).default(0).optional(),
  sfxCues: z.array(doomChessSfxCueSchema).default([...DOOM_CHESS_SFX_CUES]),
  captions: z.array(doomChessCaptionChunkSchema).default(DOOM_CHESS_CAPTIONS.map((c) => ({ ...c, words: [...c.words] }))),
  includeEndCard: z.boolean().default(false),
  watermarkText: z.string().default(DEFAULT_WATERMARK),
  ctaHeadline: z.string().default("WATCH THE FULL STORY"),
  ctaSubtitle: z.string().default("SECRET WARS BREAKDOWN"),
  ctaAccentColor: z.string().default("#83BA99"),
});

export type DoomChessSpiderShortProps = z.infer<typeof doomChessSpiderShortSchema>;

export const DOOM_CHESS_SPIDER_DEFAULT_PROPS: DoomChessSpiderShortProps = {
  fps: DOOM_CHESS_FPS,
  audioSrc: "audio/doom_chess_spider_short/doom_chess_spider_short_master_vo.wav",
  bgmEnabled: false,
  bgmVolume: 0,
  sfxCues: [...DOOM_CHESS_SFX_CUES],
  captions: DOOM_CHESS_CAPTIONS.map((c) => ({ ...c, words: [...c.words] })),
  includeEndCard: false,
  watermarkText: DEFAULT_WATERMARK,
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "SECRET WARS BREAKDOWN",
  ctaAccentColor: "#83BA99",
};

export const calculateDoomChessSpiderMetadata: CalculateMetadataFunction<
  DoomChessSpiderShortProps
> = ({ props }) => {
  const fps = props.fps || DOOM_CHESS_FPS;
  const durationInFrames = props.includeEndCard
    ? DOOM_CHESS_STANDALONE_FRAMES + DOOM_CHESS_ENDCARD_FRAMES
    : DOOM_CHESS_STANDALONE_FRAMES;
  return {
    fps,
    durationInFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

/* Crisp word-locked stroked uppercase kinetic captions (ZERO black boxes!) */
const DoomChessKineticCaptionBar: React.FC<{
  phrase: DoomChessCaptionChunk;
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
  const y = Math.min(1410, Math.max(1320, phrase.y ?? 1365));

  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 110, // consistent balanced axis centered near x=520 across single & multi-word chunks, clears x>940!
        top: y,
        transform: `translateY(-50%) scale(${(0.92 + 0.08 * pop).toFixed(4)})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 25,
        rowGap: 8,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const isAccent = idx === phrase.accentWordIndex;
        const isActive = idx === activeIdx;
        const color = isAccent ? phrase.accentColor : "#FAF6EE";
        const scale = isAccent ? 1.06 : isActive ? 1.02 : 1.0;

        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "0.03em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: `9.5px ${WARM_INK}`,
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 8px 22px rgba(24, 16, 26, 0.85), 0 0 22px ${phrase.accentColor}55`
                : "0 8px 22px rgba(24, 16, 26, 0.85), 0 4px 0 #241726",
              transform: `scale(${scale})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/**
 * 100% Faceless Pure-Code SVG 9:16 Short:
 * **"The Hidden Spider on Doom's Chessboard"** (`flat-vector-puppet-studio` v2.0.0)
 * - External Music Track Mode (`bgmEnabled: false` default — zero BGM rendered!)
 * - `-14.0 LUFS` VO + 22 tactile SFX cues (`<= 0.42`)
 * - 1956f standalone (1944 VO + 12f tail), optional +150f `LoreEndCardCTA`
 * - Zero corner badges/pills, zero black caption boxes, zero `<Img>` / raster refs
 */
export const DoomChessSpiderVerticalShort: React.FC<DoomChessSpiderShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load DoomChessSpiderVerticalShort fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const isEndCardActive = Boolean(props.includeEndCard && frame >= DOOM_CHESS_STANDALONE_FRAMES);
  const clampedSceneFrame = Math.min(frame, DOOM_CHESS_STANDALONE_FRAMES - 1);
  const activeScene =
    DOOM_CHESS_SCENES.find(
      (s) => clampedSceneFrame >= s.startFrame && clampedSceneFrame < s.endFrame
    ) ?? DOOM_CHESS_SCENES[DOOM_CHESS_SCENES.length - 1];

  const activeCaption = props.captions.find(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#364438", overflow: "hidden" }}>
      {/* Mastered -14.0 LUFS VO */}
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {/* External Music Track Mode: ZERO BGM track loaded or rendered when bgmEnabled === false */}
      {props.bgmEnabled && props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.bgmSrc)} volume={props.bgmVolume ?? 0} />
      ) : null}

      {/* 22 Tactile SFX cues (<= 0.42 max volume) */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`dcs-sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={Math.min(0.42, cue.volume)} />
          </Sequence>
        ) : null
      )}

      {/* Active Pastel Paper-Cut Diorama Scene */}
      <DoomChessSceneRenderer
        sceneId={activeScene.id}
        localFrame={clampedSceneFrame - activeScene.startFrame}
        globalFrame={clampedSceneFrame}
      />

      {/* Non-camera screen-space v2.1 two-layer cardstock grain + radial vignette */}
      <PaperGrainOverlay
        width={1080}
        height={1920}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.34}
        vignetteColor="#1A151B"
        mode="html"
        zIndex={36}
      />

      {/* Soft top-edge dark vignette scrim keeping SABLE EXPLAINS razor-crisp over bright boards/pages */}
      {!isEndCardActive ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 240,
            background:
              "linear-gradient(180deg, rgba(20, 25, 20, 0.56) 0%, rgba(20, 25, 20, 0) 100%)",
            pointerEvents: "none",
            zIndex: 42,
          }}
        />
      ) : null}

      {/* Soft warm bottom scrim below y=1260 for crisp caption contrast */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1260,
          bottom: 0,
          background:
            "linear-gradient(180deg, rgba(24, 18, 28, 0) 0%, rgba(24, 18, 28, 0.36) 100%)",
          pointerEvents: "none",
          zIndex: 40,
        }}
      />

      {/* Ghosted text-only channel watermark (zero box, hidden on optional EndCard) */}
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
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "4px",
              textTransform: "uppercase",
              color: "#FAF6EE",
              opacity: 0.36,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermarkText}
          </span>
        </div>
      ) : null}

      {/* Word-locked uppercase kinetic captions at y=1320..1410 (zero black box) */}
      {!isEndCardActive && activeCaption ? (
        <DoomChessKineticCaptionBar phrase={activeCaption} frame={frame} fps={fps} />
      ) : null}

      {/* Optional 5s (150f) LoreEndCardCTA only when includeEndCard === true */}
      {props.includeEndCard ? (
        <Sequence from={DOOM_CHESS_STANDALONE_FRAMES} durationInFrames={DOOM_CHESS_ENDCARD_FRAMES}>
          <LoreEndCardCTA
            durationFrames={DOOM_CHESS_ENDCARD_FRAMES}
            headline={props.ctaHeadline}
            subtitle={props.ctaSubtitle}
            accentColor={props.ctaAccentColor}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
