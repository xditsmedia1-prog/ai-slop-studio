import React, { useEffect, useState } from "react";
import { DEFAULT_WATERMARK } from "../theme/brandConfig";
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
  DOOMSDAY_DEFAULT_BEAT_FRAMES,
  DOOMSDAY_SCENE_IDS,
  DoomsdaySceneRenderer,
  type DoomsdaySceneId,
} from "../explainer25d/puppets/DoomsdayScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const doomsdayBeatFramesSchema = z.object({
  hook_double_shock: z.number().int().positive(),
  end_of_time: z.number().int().positive(),
  world_heart_ripped: z.number().int().positive(),
  odinforce_mask_rip: z.number().int().positive(),
  buried_thousands: z.number().int().positive(),
  one_stark_missed: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type DoomsdayBeatFrames = z.infer<typeof doomsdayBeatFramesSchema>;

export const doomsdaySfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type DoomsdaySfxCue = z.infer<typeof doomsdaySfxCueSchema>;

export const doomsdayCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#35FF6A"),
    y: z.number().min(1200).max(1440).default(1324).optional(),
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

export type DoomsdayCaptionChunk = z.infer<typeof doomsdayCaptionChunkSchema>;

export interface DoomsdaySceneWindow {
  sceneId: DoomsdaySceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface DoomsdayTimelineLayout {
  scenes: DoomsdaySceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeDoomsdayTimeline = (
  beatFrames: DoomsdayBeatFrames,
  includeEndCard = false
): DoomsdayTimelineLayout => {
  const scenes: DoomsdaySceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of DOOMSDAY_SCENE_IDS) {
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

export const doomsdayWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.34),
  y: z.number().min(96).max(220).default(148),
});

export type DoomsdayWatermark = z.infer<typeof doomsdayWatermarkSchema>;

export const doomsdaySecretsVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("AVENGERS: DOOMSDAY"),
    watermark: doomsdayWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.16),
    bgmDuckFrame: z.number().int().nonnegative().optional(),
    freezeLocalFrame: z.number().int().nonnegative().optional(),
    sfxCues: z.array(doomsdaySfxCueSchema).default([]),
    beatFrames: doomsdayBeatFramesSchema.default({ ...DOOMSDAY_DEFAULT_BEAT_FRAMES }),
    captions: z.array(doomsdayCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("ONE STARK LEFT"),
    ctaSubtitle: z.string().min(1).default("WHO SURVIVED DOOM?"),
    ctaAccentColor: z.string().min(1).default("#35FF6A"),
  })
  .superRefine((val, ctx) => {
    if (val.includeEndCard && val.beatFrames.cta < 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `beatFrames.cta (${val.beatFrames.cta}) must be >= 30 when includeEndCard is true`,
      });
    }

    const timeline = computeDoomsdayTimeline(val.beatFrames, val.includeEndCard);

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

export type DoomsdaySecretsVerticalShortProps = z.infer<typeof doomsdaySecretsVerticalShortSchema>;

export const calculateDoomsdaySecretsVerticalShortMetadata: CalculateMetadataFunction<
  DoomsdaySecretsVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeDoomsdayTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS: DoomsdaySecretsVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "AVENGERS: DOOMSDAY",
  watermark: { text: DEFAULT_WATERMARK, opacity: 0.34, y: 148 },
  audioSrc: "audio/doomsday_short/doomsday_vo_master.wav",
  bgmSrc: "audio/doomsday_short/doomsday_bgm.wav",
  bgmVolume: 0.16,
  bgmDuckFrame: 1006,
  freezeLocalFrame: 112,
  sfxCues: [],
  beatFrames: { ...DOOMSDAY_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "ONE STARK LEFT",
  ctaSubtitle: "WHO SURVIVED DOOM?",
  ctaAccentColor: "#35FF6A",
  captions: [
    // Beat 1: Hook
    { startFrame: 5, endFrame: 48, words: ["DOCTOR", "DOOM", "STOLE"], accentWordIndex: 1, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 48, endFrame: 86, words: ["TONY", "STARK'S", "FACE"], accentWordIndex: 2, accentColor: "#FF9524", y: 1324 },
    { startFrame: 86, endFrame: 126, words: ["AND", "TURNED", "LOKI"], accentWordIndex: 2, accentColor: "#A78BFA", y: 1324 },
    { startFrame: 126, endFrame: 168, words: ["INTO", "DEAD", "WOOD"], accentWordIndex: 2, accentColor: "#A78BFA", y: 1324 },
    // Beat 2: Silent End of Time
    { startFrame: 168, endFrame: 222, words: ["WHEN", "THOR", "AND", "STEVE"], accentWordIndex: 1, accentColor: "#FFD45C", y: 1324 },
    { startFrame: 222, endFrame: 274, words: ["FINALLY", "REACH", "THE"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 274, endFrame: 320, words: ["END", "OF", "TIME"], accentWordIndex: 2, accentColor: "#2AF598", y: 1324 },
    { startFrame: 320, endFrame: 366, words: ["THE", "TIMELINES", "ARE", "DYING"], accentWordIndex: 3, accentColor: "#EF4444", y: 1324 },
    // Beat 3: World Heart Ripped Out
    { startFrame: 366, endFrame: 422, words: ["BECAUSE", "DOOM", "DIDN'T"], accentWordIndex: 1, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 422, endFrame: 474, words: ["FIGHT", "LOKI", "FOR"], accentWordIndex: 1, accentColor: "#2AF598", y: 1324 },
    { startFrame: 474, endFrame: 524, words: ["THE", "MULTIVERSE", "HE"], accentWordIndex: 1, accentColor: "#2AF598", y: 1324 },
    { startFrame: 524, endFrame: 576, words: ["RIPPED", "OUT", "WORLD", "HEART"], accentWordIndex: 3, accentColor: "#A78BFA", y: 1324 },
    // Beat 4: Golden Odinforce & Mask Rip
    { startFrame: 576, endFrame: 632, words: ["SO", "THOR", "UNLEASHES"], accentWordIndex: 1, accentColor: "#FFD45C", y: 1324 },
    { startFrame: 632, endFrame: 688, words: ["THE", "FULL", "ODINFORCE"], accentWordIndex: 2, accentColor: "#FFD45C", y: 1324 },
    { startFrame: 688, endFrame: 734, words: ["THOR", "FREEZES", "STARING"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 734, endFrame: 800, words: ["AT", "SCARRED", "STARK"], accentWordIndex: 2, accentColor: "#FF9524", y: 1324 },
    // Beat 5: Buried Thousands
    { startFrame: 800, endFrame: 856, words: ["BEFORE", "THOR", "CAN"], accentWordIndex: 1, accentColor: "#FFD45C", y: 1324 },
    { startFrame: 856, endFrame: 904, words: ["EVEN", "SWING", "DOOM"], accentWordIndex: 1, accentColor: "#EF4444", y: 1324 },
    { startFrame: 904, endFrame: 956, words: ["BLASTS", "HIM", "ACROSS"], accentWordIndex: 0, accentColor: "#EF4444", y: 1324 },
    { startFrame: 956, endFrame: 1010, words: ["BURIED", "THOUSANDS", "OF", "STARKS"], accentWordIndex: 1, accentColor: "#F97316", y: 1324 },
    // Beat 6: The One Stark He Missed
    { startFrame: 1010, endFrame: 1044, words: ["WAIT"], accentWordIndex: 0, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1044, endFrame: 1102, words: ["IF", "DOOM", "HUNTED"], accentWordIndex: 2, accentColor: "#EF4444", y: 1324 },
    { startFrame: 1102, endFrame: 1152, words: ["EVERY", "TONY", "STARK"], accentWordIndex: 2, accentColor: "#38BDF8", y: 1324 },
    { startFrame: 1152, endFrame: 1196, words: ["WHO", "WAS", "LEFT?"], accentWordIndex: 2, accentColor: "#35FF6A", y: 1324 },
  ],
};

const DoomsdayKineticCaptionBar: React.FC<{
  phrase: DoomsdayCaptionChunk;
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
  const activeIdx = Math.min(phrase.words.length - 1, Math.floor((localF / totalSpan) * phrase.words.length));
  const yPos = phrase.y ?? 1324;

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 900,
        top: yPos,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 28,
        rowGap: 10,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 55,
      }}
    >
      {phrase.words.map((word, idx) => {
        const isAccent = idx === phrase.accentWordIndex;
        const isActive = idx === activeIdx;
        const color = isAccent ? phrase.accentColor : "#FFFFFF";
        const scale = isAccent ? 1.04 : isActive ? 1.02 : 1.0;

        return (
          <span
            key={`${phrase.startFrame}-${idx}-${word}`}
            style={{
              display: "inline-block",
              margin: isAccent ? "0 6px" : "0 1px",
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.06,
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
 * 100% Faceless Pure-Code SVG 9:16 (1080x1920, 30fps) Shorts Composition:
 * "DoomsdaySecretsVerticalShort" — 6 dramatic beats divided into 12 dynamic cuts,
 * zero external PNGs, zero Img tags, zero static corner badges, BGM duck to 0.02 before "Wait.",
 * ghosted SABLE EXPLAINS watermark (y=148, opacity=0.34), and standalone 12-15f final hold.
 */
export const DoomsdaySecretsVerticalShort: React.FC<DoomsdaySecretsVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load DoomsdaySecretsVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeDoomsdayTimeline(props.beatFrames, props.includeEndCard);
  const isCtaActive = props.includeEndCard && frame >= timeline.cta.startFrame;

  const beat6Win = timeline.scenes.find((s) => s.sceneId === "one_stark_missed");
  const duckTargetFrame = props.bgmDuckFrame ?? Math.max(0, (beat6Win?.startFrame ?? timeline.scenesEndFrame - 180) - 4);

  const activeCaptionIndex = props.captions.findIndex((c) => frame >= c.startFrame && frame < c.endFrame);
  const activeCaption = activeCaptionIndex >= 0 ? props.captions[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < props.captions.length
      ? props.captions[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080F", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? <Audio src={resolveMediaSrc(props.audioSrc)} /> : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 18], [0, props.bgmVolume], { extrapolateRight: "clamp" });
            // Sharp BGM duck to 0.02 right before Beat 6 "Wait."
            const duckMult =
              duckTargetFrame > 24
                ? interpolate(
                    f,
                    [duckTargetFrame - 10, duckTargetFrame, duckTargetFrame + 24, duckTargetFrame + 55],
                    [1, 0.02 / Math.max(0.02, props.bgmVolume), 0.02 / Math.max(0.02, props.bgmVolume), 0.45],
                    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                  )
                : 1;
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - 16), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * duckMult * fadeOut;
          }}
        />
      ) : null}

      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`dsfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.75} />
          </Sequence>
        ) : null
      )}

      {timeline.scenes.map((win, idx) => {
        const isLastScene = idx === timeline.scenes.length - 1;
        const seqDuration = isLastScene ? win.durationFrames + timeline.cta.durationFrames : win.durationFrames;
        return (
          <Sequence key={win.sceneId} from={win.startFrame} durationInFrames={seqDuration}>
            <DoomsdaySceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
              sceneStartFrame={win.startFrame}
              captions={props.captions}
              freezeLocalFrame={win.sceneId === "odinforce_mask_rip" ? props.freezeLocalFrame : undefined}
            />
          </Sequence>
        );
      })}

      {/* Ghosted Text-Only Watermark (SABLE EXPLAINS, y=148, opacity=0.34, zero static corner badges) */}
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
              letterSpacing: "4px",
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
        <DoomsdayKineticCaptionBar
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
