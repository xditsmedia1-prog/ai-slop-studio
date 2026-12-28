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
  IRONMAN_DEFAULT_BEAT_FRAMES,
  IRONMAN_SCENE_IDS,
  IronManSceneRenderer,
  type IronManSceneId,
} from "../explainer25d/puppets/IronManNoirScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const ironManBeatFramesSchema = z.object({
  hook_ruin_endgame: z.number().int().positive(),
  spoiler_pod_crash: z.number().int().positive(),
  tony_wakes_cockpit: z.number().int().positive(),
  stark_solutions_clue: z.number().int().positive(),
  rdj_vs_rdj_stakes: z.number().int().positive(),
  cta_debate_steve: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type IronManBeatFrames = z.infer<typeof ironManBeatFramesSchema>;

export const ironManSfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type IronManSfxCue = z.infer<typeof ironManSfxCueSchema>;

export const ironManCaptionChunkSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(1).max(4),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#45D8FF"),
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

export type IronManCaptionChunk = z.infer<typeof ironManCaptionChunkSchema>;

export interface IronManSceneWindow {
  sceneId: IronManSceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface IronManTimelineLayout {
  scenes: IronManSceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeIronManTimeline = (
  beatFrames: IronManBeatFrames,
  includeEndCard = false
): IronManTimelineLayout => {
  const scenes: IronManSceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of IRONMAN_SCENE_IDS) {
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

export const ironManWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.34),
  y: z.number().min(96).max(220).default(148),
});

export type IronManWatermark = z.infer<typeof ironManWatermarkSchema>;

export const ironManStarkSolutionsVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("STARK SOLUTIONS"),
    watermark: ironManWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.16),
    bgmDuckFrame: z.number().int().nonnegative().optional(),
    doomsdayEndLocalFrame: z.number().int().nonnegative().optional(),
    wakesUpLocalFrame: z.number().int().nonnegative().optional(),
    rdjSplitLocalFrame: z.number().int().nonnegative().optional(),
    steveTeaseLocalFrame: z.number().int().nonnegative().optional(),
    sfxCues: z.array(ironManSfxCueSchema).default([]),
    beatFrames: ironManBeatFramesSchema.default({ ...IRONMAN_DEFAULT_BEAT_FRAMES }),
    captions: z.array(ironManCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("PART 3 NEXT"),
    ctaSubtitle: z.string().min(1).default("HOW STEVE CAUSED DOOMSDAY"),
    ctaAccentColor: z.string().min(1).default("#38BDF8"),
  })
  .superRefine((val, ctx) => {
    if (val.includeEndCard && val.beatFrames.cta < 30) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["beatFrames", "cta"],
        message: `beatFrames.cta (${val.beatFrames.cta}) must be >= 30 when includeEndCard is true`,
      });
    }

    const timeline = computeIronManTimeline(val.beatFrames, val.includeEndCard);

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

export type IronManStarkSolutionsVerticalShortProps = z.infer<typeof ironManStarkSolutionsVerticalShortSchema>;

export const calculateIronManStarkSolutionsMetadata: CalculateMetadataFunction<
  IronManStarkSolutionsVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeIronManTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS: IronManStarkSolutionsVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "STARK SOLUTIONS",
  watermark: { text: DEFAULT_WATERMARK, opacity: 0.34, y: 148 },
  audioSrc: "audio/doomsday_short_2/ironman_vo_master.wav",
  bgmSrc: "audio/doomsday_short_2/ironman_bgm.wav",
  bgmVolume: 0.16,
  bgmDuckFrame: 978,
  doomsdayEndLocalFrame: 108,
  wakesUpLocalFrame: 64,
  rdjSplitLocalFrame: 88,
  steveTeaseLocalFrame: 118,
  sfxCues: [],
  beatFrames: { ...IRONMAN_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "PART 3 NEXT",
  ctaSubtitle: "HOW STEVE CAUSED DOOMSDAY",
  ctaAccentColor: "#38BDF8",
  captions: [
    { startFrame: 4, endFrame: 46, words: ["DID", "MARVEL", "JUST", "RUIN"], accentWordIndex: 3, accentColor: "#EF4444", y: 1324 },
    { startFrame: 46, endFrame: 84, words: ["ENDGAME", "BY", "BRINGING"], accentWordIndex: 0, accentColor: "#45D8FF", y: 1324 },
    { startFrame: 84, endFrame: 118, words: ["IRON", "MAN", "BACK?"], accentWordIndex: 2, accentColor: "#F59E0B", y: 1324 },
    { startFrame: 118, endFrame: 174, words: ["QUICK", "SPOILER", "ALERT", "FOR"], accentWordIndex: 1, accentColor: "#EF4444", y: 1324 },
    { startFrame: 174, endFrame: 226, words: ["AVENGERS", "DOOMSDAY", "IN", "THE"], accentWordIndex: 1, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 226, endFrame: 298, words: ["FINAL", "SHOT", "THAT", "POD"], accentWordIndex: 3, accentColor: "#45D8FF", y: 1324 },
    { startFrame: 298, endFrame: 374, words: ["CRASHES", "ONTO", "BATTLEWORLD"], accentWordIndex: 2, accentColor: "#F59E0B", y: 1324 },
    { startFrame: 374, endFrame: 438, words: ["A", "YOUNGER", "TONY", "STARK"], accentWordIndex: 2, accentColor: "#F59E0B", y: 1324 },
    { startFrame: 438, endFrame: 506, words: ["WAKES", "UP", "BACK", "IN"], accentWordIndex: 0, accentColor: "#45D8FF", y: 1324 },
    { startFrame: 506, endFrame: 586, words: ["HOLD", "ON", "LOOK", "AT"], accentWordIndex: 0, accentColor: "#F59E0B", y: 1324 },
    { startFrame: 586, endFrame: 668, words: ["IT", "SAYS", "STARK", "SOLUTIONS"], accentWordIndex: 3, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 668, endFrame: 734, words: ["NOT", "STARK", "INDUSTRIES"], accentWordIndex: 2, accentColor: "#EF4444", y: 1324 },
    { startFrame: 734, endFrame: 800, words: ["MIND", "DOOM", "NEVER", "WIPED"], accentWordIndex: 3, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 800, endFrame: 888, words: ["WITH", "REED", "RICHARDS", "BRAINWASHED"], accentWordIndex: 3, accentColor: "#A78BFA", y: 1324 },
    { startFrame: 888, endFrame: 982, words: ["RDJ", "VERSUS", "RDJ"], accentWordIndex: 1, accentColor: "#FDE047", y: 1324 },
    { startFrame: 982, endFrame: 1054, words: ["GENIUS", "TWIST", "OR", "CHEAP"], accentWordIndex: 0, accentColor: "#35FF6A", y: 1324 },
    { startFrame: 1054, endFrame: 1118, words: ["NOSTALGIA?", "VOTE", "BELOW"], accentWordIndex: 0, accentColor: "#F59E0B", y: 1324 },
    { startFrame: 1118, endFrame: 1178, words: ["HOW", "STEVE", "CAUSED", "DOOMSDAY"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1324 },
  ],
};

const IronManKineticCaptionBar: React.FC<{
  phrase: IronManCaptionChunk;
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
        columnGap: 32,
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
              margin: isAccent ? "0 8px" : "0 2px",
              padding: "0 2px",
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
 * 100% Faceless Pure-Code SVG 9:16 (1080x1920, 30fps) Comic-Noir Shorts Composition:
 * "IronManStarkSolutionsVerticalShort" — 6 word-locked beats, explicit caption spacing,
 * zero static corner badges, ghosted SABLE EXPLAINS watermark (y=148, opacity=0.34),
 * sharp BGM duck before CTA, and standalone 12f post-speech cut.
 */
export const IronManStarkSolutionsVerticalShort: React.FC<IronManStarkSolutionsVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load IronManStarkSolutionsVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeIronManTimeline(props.beatFrames, props.includeEndCard);
  const isCtaActive = props.includeEndCard && frame >= timeline.cta.startFrame;

  const beat6Win = timeline.scenes.find((s) => s.sceneId === "cta_debate_steve");
  const duckTargetFrame = props.bgmDuckFrame ?? Math.max(0, (beat6Win?.startFrame ?? timeline.scenesEndFrame - 180) - 4);

  const activeCaptionIndex = props.captions.findIndex((c) => frame >= c.startFrame && frame < c.endFrame);
  const activeCaption = activeCaptionIndex >= 0 ? props.captions[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < props.captions.length
      ? props.captions[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6);

  return (
    <AbsoluteFill style={{ backgroundColor: "#070910", overflow: "hidden" }}>
      {props.audioSrc && props.audioSrc.trim().length > 0 ? <Audio src={resolveMediaSrc(props.audioSrc)} /> : null}

      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 18], [0, props.bgmVolume], { extrapolateRight: "clamp" });
            const duckMult =
              duckTargetFrame > 24
                ? interpolate(
                    f,
                    [duckTargetFrame - 10, duckTargetFrame, duckTargetFrame + 20, duckTargetFrame + 48],
                    [1, 0.02 / Math.max(0.02, props.bgmVolume), 0.02 / Math.max(0.02, props.bgmVolume), 0.5],
                    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
                  )
                : 1;
            const fadeOut = interpolate(
              f,
              [Math.max(0, timeline.totalFrames - 12), timeline.totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * duckMult * fadeOut;
          }}
        />
      ) : null}

      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`imsfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={cue.volume ?? 0.75} />
          </Sequence>
        ) : null
      )}

      {timeline.scenes.map((win, idx) => {
        const isLastScene = idx === timeline.scenes.length - 1;
        const seqDuration = isLastScene ? win.durationFrames + timeline.cta.durationFrames : win.durationFrames;
        return (
          <Sequence key={win.sceneId} from={win.startFrame} durationInFrames={seqDuration}>
            <IronManSceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
              sceneStartFrame={win.startFrame}
              captions={props.captions}
              doomsdayEndLocalFrame={win.sceneId === "spoiler_pod_crash" ? props.doomsdayEndLocalFrame : undefined}
              wakesUpLocalFrame={win.sceneId === "tony_wakes_cockpit" ? props.wakesUpLocalFrame : undefined}
              rdjSplitLocalFrame={win.sceneId === "rdj_vs_rdj_stakes" ? props.rdjSplitLocalFrame : undefined}
              steveTeaseLocalFrame={win.sceneId === "cta_debate_steve" ? props.steveTeaseLocalFrame : undefined}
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
        <IronManKineticCaptionBar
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
