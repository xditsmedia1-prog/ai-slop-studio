import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { z } from "zod";
import { resolveMediaSrc } from "../explainer25d/IllustratedBeatStage";
import {
  BATTLEWORLD_DEFAULT_BEAT_FRAMES,
  BATTLEWORLD_SCENE_IDS,
  BattleworldSceneRenderer,
  type BattleworldSceneId,
} from "../explainer25d/puppets/BattleworldScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const battleworldBeatFramesSchema = z.object({
  patchwork_hook: z.number().int().positive(),
  void_border: z.number().int().positive(),
  god_emperor_throne: z.number().int().positive(),
  thor_corps_law: z.number().int().positive(),
  step_out_of_line: z.number().int().positive(),
  beyond_the_shield: z.number().int().positive(),
  memory_wipe: z.number().int().positive(),
  coldest_truth: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type BattleworldBeatFrames = z.infer<typeof battleworldBeatFramesSchema>;

export const battleworldSfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type BattleworldSfxCue = z.infer<typeof battleworldSfxCueSchema>;

export const battleworldCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#FFD166"),
    y: z.number().min(1200).max(1440).default(1396).optional(),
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

export type BattleworldCaptionChunk = z.infer<typeof battleworldCaptionChunkSchema>;

export interface BattleworldSceneWindow {
  sceneId: BattleworldSceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface BattleworldTimelineLayout {
  scenes: BattleworldSceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeBattleworldTimeline = (
  beatFrames: BattleworldBeatFrames,
  includeEndCard = false
): BattleworldTimelineLayout => {
  const scenes: BattleworldSceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of BATTLEWORLD_SCENE_IDS) {
    const dur = beatFrames[sceneId];
    scenes.push({
      sceneId,
      startFrame: cursor,
      durationFrames: dur,
      endFrame: cursor + dur,
    });
    cursor += dur;
  }

  const ctaDur = includeEndCard ? beatFrames.cta : 0;

  return {
    scenes,
    scenesEndFrame: cursor,
    cta: {
      startFrame: cursor,
      durationFrames: ctaDur,
      endFrame: cursor + ctaDur,
    },
    totalFrames: cursor + ctaDur,
  };
};

export const battleworldWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.36),
  y: z.number().min(96).max(220).default(148),
});

export type BattleworldWatermark = z.infer<typeof battleworldWatermarkSchema>;

export const battleworldVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("AVENGERS DOOMSDAY • BATTLEWORLD"),
    watermark: battleworldWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.15),
    sfxCues: z.array(battleworldSfxCueSchema).default([]),
    beatFrames: battleworldBeatFramesSchema.default({ ...BATTLEWORLD_DEFAULT_BEAT_FRAMES }),
    captions: z.array(battleworldCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("WATCH THE FULL STORY"),
    ctaSubtitle: z.string().min(1).default("MORE SECRET WARS SOON"),
    ctaAccentColor: z.string().min(1).default("#52E5A8"),
  })
  .superRefine((val, ctx) => {
    if (val.includeEndCard && val.beatFrames.cta < 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `beatFrames.cta (${val.beatFrames.cta}) must be >= 30 when includeEndCard is true`,
      });
    }

    const timeline = computeBattleworldTimeline(val.beatFrames, val.includeEndCard);

    let expectedStart = 0;
    for (let i = 0; i < timeline.scenes.length; i++) {
      const win = timeline.scenes[i];
      if (win.startFrame !== expectedStart || win.durationFrames <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["beatFrames", win.sceneId],
          message: `Scene ${win.sceneId} has invalid contiguous window [${win.startFrame}, ${win.endFrame})`,
        });
      }
      expectedStart = win.endFrame;
    }

    for (let i = 0; i < val.captions.length; i++) {
      const cap = val.captions[i];
      if (cap.endFrame > timeline.scenesEndFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "endFrame"],
          message: `caption.endFrame (${cap.endFrame}) exceeds scenesEndFrame (${timeline.scenesEndFrame})`,
        });
      }
      if (i > 0 && cap.startFrame < val.captions[i - 1].endFrame) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["captions", i, "startFrame"],
          message: `caption[${i}].startFrame (${cap.startFrame}) overlaps previous caption.endFrame (${val.captions[i - 1].endFrame})`,
        });
      }
    }

    for (let i = 0; i < val.sfxCues.length; i++) {
      if (val.sfxCues[i].startFrame >= timeline.totalFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["sfxCues", i, "startFrame"],
          message: `sfxCues[${i}].startFrame (${val.sfxCues[i].startFrame}) must be < totalFrames (${timeline.totalFrames})`,
        });
      }
    }
  });

export type BattleworldVerticalShortProps = z.infer<typeof battleworldVerticalShortSchema>;

export const calculateBattleworldVerticalShortMetadata: CalculateMetadataFunction<
  BattleworldVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeBattleworldTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const BATTLEWORLD_VERTICAL_DEFAULT_PROPS: BattleworldVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "AVENGERS DOOMSDAY • BATTLEWORLD",
  watermark: { text: "Sable Explains", opacity: 0.36, y: 148 },
  audioSrc: "audio/battleworld/battleworld_vo_master.wav",
  bgmSrc: "audio/battleworld/battleworld_bgm.wav",
  bgmVolume: 0.15,
  sfxCues: [],
  beatFrames: { ...BATTLEWORLD_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "MORE SECRET WARS SOON",
  ctaAccentColor: "#52E5A8",
  captions: [
    // Beat 1: patchwork_hook (0..136f)
    { startFrame: 4, endFrame: 25, words: ["IF", "YOU", "WOKE", "UP"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 25, endFrame: 54, words: ["ON", "DOCTOR", "DOOM'S"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 54, endFrame: 81, words: ["BATTLEWORLD"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 81, endFrame: 97, words: ["THE", "AVENGERS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 97, endFrame: 136, words: ["COULDN'T", "SAVE", "YOU"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },

    // Beat 2: void_border (136..358f)
    { startFrame: 145, endFrame: 187, words: ["WORSE", "YOUR", "ENTIRE"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 187, endFrame: 251, words: ["UNIVERSE", "IS", "ALREADY", "GONE"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 251, endFrame: 278, words: ["STITCHED", "INTO", "A"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 278, endFrame: 317, words: ["PATCHWORK", "PLANET", "OUT", "OF"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 317, endFrame: 358, words: ["BROKEN", "TIMELINES"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },

    // Beat 3: god_emperor_throne (358..573f)
    { startFrame: 376, endFrame: 396, words: ["AND", "SITTING", "ON", "A"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 396, endFrame: 422, words: ["THRONE", "MADE", "FROM", "A"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 422, endFrame: 445, words: ["COSMIC", "TREE"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 445, endFrame: 482, words: ["IS", "VICTOR", "VON", "DOOM"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 482, endFrame: 535, words: ["HIMSELF", "RULING", "AS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 535, endFrame: 573, words: ["A", "LITERAL", "GOD"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },

    // Beat 4: thor_corps_law (573..747f)
    { startFrame: 590, endFrame: 616, words: ["HERE", "IS", "THE"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 616, endFrame: 671, words: ["TERRIFYING", "CATCH"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 671, endFrame: 686, words: ["EVERY", "COP", "ON"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 686, endFrame: 716, words: ["THIS", "PLANET", "IS", "A"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 716, endFrame: 747, words: ["VERSION", "OF", "THOR"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },

    // Beat 5: step_out_of_line (747..955f)
    { startFrame: 759, endFrame: 787, words: ["QUESTION", "DOOM", "ONCE"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 787, endFrame: 811, words: ["AND", "THOR'S", "HAMMER"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 811, endFrame: 842, words: ["STRIKES", "FROM", "THE", "SKY"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 865, endFrame: 898, words: ["OR", "THEY", "BANISH", "YOU"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 898, endFrame: 929, words: ["STRAIGHT", "SOUTH", "ACROSS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 929, endFrame: 955, words: ["THE", "SHIELD"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },

    // Beat 6: beyond_the_shield (955..1189f)
    { startFrame: 969, endFrame: 1039, words: ["WAIT", "IT", "GETS", "DARKER"], accentWordIndex: 3, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1039, endFrame: 1060, words: ["OUTSIDE", "THAT", "WALL"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1060, endFrame: 1082, words: ["WAITS", "AN", "ENDLESS"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1082, endFrame: 1124, words: ["WASTELAND", "OF", "ZOMBIES"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1124, endFrame: 1140, words: ["ROGUE", "MACHINES"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1140, endFrame: 1189, words: ["AND", "ALIEN", "SWARMS"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },

    // Beat 7: memory_wipe (1189..1381f)
    { startFrame: 1202, endFrame: 1232, words: ["EVEN", "IF", "YOU", "HIDE"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1232, endFrame: 1255, words: ["QUIETLY", "IN", "A"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1255, endFrame: 1292, words: ["SAFE", "KINGDOM"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1292, endFrame: 1312, words: ["DOOM", "REWRITES"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1312, endFrame: 1334, words: ["EVERYONE'S", "MEMORIES"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1334, endFrame: 1381, words: ["WHENEVER", "REALITY", "CRACKS"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },

    // Beat 8: coldest_truth (1381..1518f)
    { startFrame: 1393, endFrame: 1448, words: ["THE", "COLDEST", "PART?"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1448, endFrame: 1463, words: ["YOU", "WOULDN'T", "EVEN"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1463, endFrame: 1487, words: ["REMEMBER", "THE", "REAL"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1487, endFrame: 1518, words: ["EARTH", "YOU", "LOST"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
  ],
};

const BattleworldKineticCaptionBar: React.FC<{
  phrase: BattleworldCaptionChunk;
  hasImmediateFollower: boolean;
  frame: number;
  fps: number;
}> = ({ phrase, hasImmediateFollower, frame, fps }) => {
  const localF = Math.max(0, frame - phrase.startFrame);
  const totalSpan = Math.max(1, phrase.endFrame - phrase.startFrame);
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 18, stiffness: 260, mass: 0.72 },
    durationInFrames: 7,
  });
  const fadeOut = hasImmediateFollower
    ? 1
    : interpolate(localF, [Math.max(0, totalSpan - 4), totalSpan], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((localF / totalSpan) * phrase.words.length)
  );
  const yPos = phrase.y ?? 1396;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 780,
        top: yPos,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 24,
        rowGap: 8,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const isAccent = idx === phrase.accentWordIndex;
        const isActive = idx === activeIdx;
        const color = isAccent ? phrase.accentColor : "#FFFFFF";
        const scale = isAccent ? 1.05 : isActive ? 1.02 : 1.0;

        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 60,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: "8px #1A1420",
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 10px 26px rgba(26, 20, 32, 0.92), 0 0 28px ${phrase.accentColor}88`
                : "0 10px 26px rgba(26, 20, 32, 0.92), 0 4px 0 #1A1420",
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
 * 100% Faceless, Full-Screen 9:16 (1080x1920, 30fps) Pure-Code Flat-Vector Animated Short:
 * "If You Had to Survive Doctor Doom's Battleworld"
 * Uses 8 beats divided into 16 snappy Rover-paced visual cuts with animated eyelids/pupils,
 * hard cuts (fadeInFrames = 0), selective CurvedCalloutLabel, 60px kinetic captions,
 * and clean standalone punchline cut (with optional LoreEndCardCTA support).
 */
export const BattleworldVerticalShort: React.FC<BattleworldVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load BattleworldVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeBattleworldTimeline(props.beatFrames, props.includeEndCard);
  const isCtaActive = props.includeEndCard && frame >= timeline.cta.startFrame;

  const activeCaptionIndex = props.captions.findIndex(
    (c) => frame >= c.startFrame && frame < c.endFrame
  );
  const activeCaption = activeCaptionIndex >= 0 ? props.captions[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < props.captions.length
      ? props.captions[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(
    activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#14532D", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 18], [0, props.bgmVolume], {
              extrapolateRight: "clamp",
            });
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - 18), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.75} />
          </Sequence>
        ) : null
      )}

      {timeline.scenes.map((win, idx) => {
        const isLastScene = idx === timeline.scenes.length - 1;
        const seqDuration = isLastScene
          ? win.durationFrames + timeline.cta.durationFrames
          : win.durationFrames;
        return (
          <Sequence key={win.sceneId} from={win.startFrame} durationInFrames={seqDuration}>
            <BattleworldSceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
            />
          </Sequence>
        );
      })}

      {!isCtaActive && props.watermark ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: props.watermark.y,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 45,
          }}
        >
          <span
            style={{
              fontFamily: "InstrumentSans, Inter, Montserrat, sans-serif",
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: "3.5px",
              textTransform: "uppercase",
              color: "#FFFFFF",
              opacity: props.watermark.opacity,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermark.text}
          </span>
        </div>
      ) : null}

      {!isCtaActive && activeCaption ? (
        <BattleworldKineticCaptionBar
          phrase={activeCaption}
          hasImmediateFollower={hasImmediateFollower}
          frame={frame}
          fps={fps}
        />
      ) : null}

      {props.includeEndCard && timeline.cta.durationFrames > 0 ? (
        <Sequence from={timeline.cta.startFrame} durationInFrames={timeline.cta.durationFrames}>
          <LoreEndCardCTA
            durationFrames={timeline.cta.durationFrames}
            headline={props.ctaHeadline}
            subtitle={props.ctaSubtitle}
            accentColor={props.ctaAccentColor}
            channelLabel={props.chapterBadge}
          />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
