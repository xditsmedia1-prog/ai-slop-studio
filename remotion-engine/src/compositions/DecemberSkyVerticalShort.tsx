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
  DECEMBER_SKY_DEFAULT_BEAT_FRAMES,
  DECEMBER_SKY_SCENE_IDS,
  DecemberSkySceneRenderer,
  type DecemberSkySceneId,
} from "../explainer25d/puppets/DecemberSkyScenes";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA } from "./LoreEndCardCTA";

export const decemberSkyBeatFramesSchema = z.object({
  sky_hook: z.number().int().positive(),
  geminids_afterglow: z.number().int().positive(),
  planet_parade: z.number().int().positive(),
  retrograde_illusion: z.number().int().positive(),
  solstice_tilt: z.number().int().positive(),
  cold_supermoon_hook: z.number().int().positive(),
  perigee_giant: z.number().int().positive(),
  closing_punch: z.number().int().positive(),
  cta: z.number().int().min(0).max(300).default(0),
});

export type DecemberSkyBeatFrames = z.infer<typeof decemberSkyBeatFramesSchema>;

export const decemberSkySfxCueSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(1).default(0.75).optional(),
});

export type DecemberSkySfxCue = z.infer<typeof decemberSkySfxCueSchema>;

export const decemberSkyCaptionChunkSchema = z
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

export type DecemberSkyCaptionChunk = z.infer<typeof decemberSkyCaptionChunkSchema>;

export interface DecemberSkySceneWindow {
  sceneId: DecemberSkySceneId;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
}

export interface DecemberSkyTimelineLayout {
  scenes: DecemberSkySceneWindow[];
  scenesEndFrame: number;
  cta: {
    startFrame: number;
    durationFrames: number;
    endFrame: number;
  };
  totalFrames: number;
}

export const computeDecemberSkyTimeline = (
  beatFrames: DecemberSkyBeatFrames,
  includeEndCard = false
): DecemberSkyTimelineLayout => {
  const scenes: DecemberSkySceneWindow[] = [];
  let cursor = 0;

  for (const sceneId of DECEMBER_SKY_SCENE_IDS) {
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

export const decemberSkyWatermarkSchema = z.object({
  text: z.string().min(1),
  opacity: z.number().min(0.1).max(0.8).default(0.36),
  y: z.number().min(96).max(220).default(148),
});

export type DecemberSkyWatermark = z.infer<typeof decemberSkyWatermarkSchema>;

export const decemberSkyVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    includeEndCard: z.boolean().default(false),
    chapterBadge: z.string().min(1).default("DECEMBER 2026 • COSMIC LINEUP"),
    watermark: decemberSkyWatermarkSchema.optional(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.15),
    likePopFrame: z.number().int().nonnegative().default(1394),
    sfxCues: z.array(decemberSkySfxCueSchema).default([]),
    beatFrames: decemberSkyBeatFramesSchema.default({ ...DECEMBER_SKY_DEFAULT_BEAT_FRAMES }),
    captions: z.array(decemberSkyCaptionChunkSchema).min(1),
    ctaHeadline: z.string().min(1).default("LOOK UP TONIGHT"),
    ctaSubtitle: z.string().min(1).default("MORE COSMIC WONDERS SOON"),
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

    const timeline = computeDecemberSkyTimeline(val.beatFrames, val.includeEndCard);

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

export type DecemberSkyVerticalShortProps = z.infer<typeof decemberSkyVerticalShortSchema>;

export const calculateDecemberSkyVerticalShortMetadata: CalculateMetadataFunction<
  DecemberSkyVerticalShortProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const timeline = computeDecemberSkyTimeline(props.beatFrames, props.includeEndCard);
  return {
    fps,
    durationInFrames: timeline.totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

export const DECEMBER_SKY_VERTICAL_DEFAULT_PROPS: DecemberSkyVerticalShortProps = {
  fps: 30,
  includeEndCard: false,
  chapterBadge: "DECEMBER 2026 • COSMIC LINEUP",
  watermark: { text: "Sable Explains", opacity: 0.36, y: 148 },
  audioSrc: "audio/december_sky/december_sky_vo_master.wav",
  bgmSrc: "audio/december_sky/december_sky_bgm.wav",
  bgmVolume: 0.15,
  likePopFrame: 1394,
  sfxCues: [],
  beatFrames: { ...DECEMBER_SKY_DEFAULT_BEAT_FRAMES },
  ctaHeadline: "LOOK UP TONIGHT",
  ctaSubtitle: "MORE COSMIC WONDERS SOON",
  ctaAccentColor: "#52E5A8",
  captions: [
    // Beat 1: sky_hook (0..172f)
    { startFrame: 4, endFrame: 21, words: ["IF", "YOU", "LOOK", "UP"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },
    { startFrame: 21, endFrame: 50, words: ["THIS", "DECEMBER"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 50, endFrame: 85, words: ["YOU", "ARE", "WITNESSING", "A"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 85, endFrame: 109, words: ["COSMIC", "LINEUP"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 109, endFrame: 136, words: ["THAT", "WON'T", "REPEAT"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 136, endFrame: 172, words: ["FOR", "YEARS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },

    // Beat 2: geminids_afterglow (172..403f)
    { startFrame: 185, endFrame: 214, words: ["FIRST", "EARTH", "JUST"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 214, endFrame: 236, words: ["TORE", "THROUGH", "THE"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 236, endFrame: 274, words: ["GEMINID", "DEBRIS", "STREAM"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 274, endFrame: 305, words: ["SHOOTING", "HUNDREDS", "OF"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 305, endFrame: 335, words: ["GREEN", "AND", "GOLD"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 335, endFrame: 365, words: ["FIREBALLS", "ACROSS"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 365, endFrame: 403, words: ["MIDNIGHT", "SKIES"], accentWordIndex: 1, accentColor: "#38BDF8", y: 1396 },

    // Beat 3: planet_parade (403..587f)
    { startFrame: 417, endFrame: 442, words: ["AND", "RIGHT", "NOW"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 442, endFrame: 464, words: ["JUPITER", "AND", "MARS"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 464, endFrame: 493, words: ["ARE", "GLOWING", "SIDE"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 493, endFrame: 546, words: ["BY", "SIDE", "IN", "LEO"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 546, endFrame: 587, words: ["VISIBLE", "WITHOUT", "A", "TELESCOPE"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },

    // Beat 4: retrograde_illusion (587..776f)
    { startFrame: 601, endFrame: 618, words: ["HERE", "IS", "THE"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 618, endFrame: 672, words: ["WILD", "OPTICAL", "ILLUSION"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 678, endFrame: 695, words: ["JUPITER", "ACTUALLY"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 695, endFrame: 720, words: ["APPEARS", "TO", "DRIFT"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 720, endFrame: 749, words: ["BACKWARD", "AGAINST"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 749, endFrame: 776, words: ["THE", "STARS"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },

    // Beat 5: solstice_tilt (776..997f)
    { startFrame: 788, endFrame: 823, words: ["WHY?", "ON", "DECEMBER"], accentWordIndex: 0, accentColor: "#FFD166", y: 1396 },
    { startFrame: 823, endFrame: 866, words: ["TWENTY-FIRST", "EARTH", "HITS"], accentWordIndex: 0, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 866, endFrame: 920, words: ["ITS", "DEEPEST", "WINTER", "TILT"], accentWordIndex: 3, accentColor: "#38BDF8", y: 1396 },
    { startFrame: 920, endFrame: 938, words: ["GIVING", "THE", "NORTHERN"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 938, endFrame: 973, words: ["HALF", "ITS", "LONGEST", "NIGHT"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 973, endFrame: 997, words: ["OF", "THE", "YEAR"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },

    // Beat 6: cold_supermoon_hook (997..1222f)
    { startFrame: 1009, endFrame: 1036, words: ["WAIT", "THE", "FINALE"], accentWordIndex: 0, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1036, endFrame: 1096, words: ["HAPPENS", "RIGHT", "BEFORE", "CHRISTMAS"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1096, endFrame: 1132, words: ["ON", "DECEMBER", "TWENTY-THIRD"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1132, endFrame: 1160, words: ["THE", "FINAL", "FULL"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1160, endFrame: 1188, words: ["COLD", "MOON", "REACHES"], accentWordIndex: 0, accentColor: "#38BDF8", y: 1396 },
    { startFrame: 1188, endFrame: 1222, words: ["PEAK", "GLOW"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },

    // Beat 7: perigee_giant (1222..1379f)
    { startFrame: 1235, endFrame: 1261, words: ["BECAUSE", "IT", "SWINGS", "NEAR"], accentWordIndex: 3, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1261, endFrame: 1280, words: ["ITS", "CLOSEST", "POINT"], accentWordIndex: 1, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1280, endFrame: 1303, words: ["TO", "EARTH"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1303, endFrame: 1332, words: ["IT", "TRANSFORMS", "INTO"], accentWordIndex: 1, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1332, endFrame: 1379, words: ["A", "BLINDING", "SUPERMOON"], accentWordIndex: 2, accentColor: "#FFD166", y: 1396 },

    // Beat 8: closing_punch (1379..1556f)
    { startFrame: 1388, endFrame: 1411, words: ["HIT", "LIKE", "AND"], accentWordIndex: 1, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1411, endFrame: 1462, words: ["STEP", "OUTSIDE", "AFTER", "SUNSET"], accentWordIndex: 3, accentColor: "#FFD166", y: 1396 },
    { startFrame: 1462, endFrame: 1480, words: ["BEFORE", "THIS", "RARE"], accentWordIndex: 2, accentColor: "#FF6B6B", y: 1396 },
    { startFrame: 1480, endFrame: 1520, words: ["DECEMBER", "SKY", "SLIPS", "AWAY"], accentWordIndex: 2, accentColor: "#52E5A8", y: 1396 },
    { startFrame: 1520, endFrame: 1556, words: ["UNTIL", "NEXT", "WINTER"], accentWordIndex: 2, accentColor: "#38BDF8", y: 1396 },
  ],
};

const DecemberSkyKineticCaptionBar: React.FC<{
  phrase: DecemberSkyCaptionChunk;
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
 * "Why December's Night Sky Won't Look Like This Again"
 * Uses 8 beats divided into 16 snappy Rover-paced visual cuts, animated Hit Like badge,
 * hard cuts (fadeInFrames = 0), selective CurvedCalloutLabel, and 60px kinetic captions.
 */
export const DecemberSkyVerticalShort: React.FC<DecemberSkyVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load DecemberSkyVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const timeline = computeDecemberSkyTimeline(props.beatFrames, props.includeEndCard);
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
    <AbsoluteFill style={{ backgroundColor: "#0F172A", overflow: "hidden" }}>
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
        const likePopLocalFrame = Math.max(0, (props.likePopFrame ?? 1394) - win.startFrame);
        return (
          <Sequence key={win.sceneId} from={win.startFrame} durationInFrames={seqDuration}>
            <DecemberSkySceneRenderer
              sceneId={win.sceneId}
              durationFrames={win.durationFrames}
              likePopLocalFrame={likePopLocalFrame}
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
        <DecemberSkyKineticCaptionBar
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
