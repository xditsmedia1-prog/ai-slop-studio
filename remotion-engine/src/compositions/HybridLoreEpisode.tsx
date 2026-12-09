import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Series,
  continueRender,
  delayRender,
  interpolate,
  useVideoConfig,
  type CalculateMetadataFunction,
} from "remotion";
import { z } from "zod";
import {
  IllustratedBeatStage,
  computeHybridShotWindows,
  hybridShotSchema,
  resolveMediaSrc,
  validateHybridShotsTimeline,
} from "../explainer25d/IllustratedBeatStage";
import { loadStudioFonts } from "../theme/palettes";

export const hybridLoreEpisodeSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    audioDurationSec: z.number().positive(),
    audioSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.16),
    profile: z.enum(["16:9", "9:16"]).default("16:9").optional(),
    shots: z.array(hybridShotSchema).min(1),
  })
  .superRefine((val, ctx) => {
    validateHybridShotsTimeline(val, ctx);
  });

export type HybridLoreEpisodeProps = z.infer<typeof hybridLoreEpisodeSchema>;

export const calculateHybridLoreEpisodeMetadata: CalculateMetadataFunction<
  HybridLoreEpisodeProps
> = ({ props }) => {
  const fps = props.fps || 30;
  const durationInFrames = Math.max(30, Math.round(props.audioDurationSec * fps));
  return {
    fps,
    durationInFrames,
    width: 1920,
    height: 1080,
    props,
  };
};

export const HYBRID_LORE_EPISODE_DEFAULT_PROPS: HybridLoreEpisodeProps = {
  fps: 30,
  audioDurationSec: 16,
  bgmVolume: 0.16,
  profile: "16:9",
  shots: [
    {
      id: "ep_shot_01_citadel",
      kind: "still",
      fallbackScene: "sunlit_citadel",
      end: 4,
      motion: "gentle_push",
      ambient: "glow_pulse",
      fadeInFrames: 0,
      callout: {
        label: "SOLAR CITADEL",
        sublabel: "HIGHLAND BASTION",
        x: 340,
        y: 230,
        anchorX: 1045,
        anchorY: 415,
        curveBend: -76,
        accentColor: "#F59E0B",
        startFrame: 6,
        durationFrames: 105,
      },
    },
    {
      id: "ep_shot_02_foundry",
      kind: "still",
      fallbackScene: "emerald_foundry",
      end: 8,
      motion: "wide_pan",
      ambient: "fire_embers",
      fadeInFrames: 0,
      callout: {
        label: "THE ARTIFICER",
        sublabel: "CORE KEEPER",
        x: 340,
        y: 230,
        anchorX: 625,
        anchorY: 575,
        curveBend: -68,
        accentColor: "#10B981",
        startFrame: 8,
        durationFrames: 105,
      },
    },
    {
      id: "ep_shot_03_observatory",
      kind: "still",
      fallbackScene: "cobalt_observatory",
      end: 12,
      motion: "locked",
      ambient: "snow",
      fadeInFrames: 0,
      callout: {
        label: "ASTRAL RING",
        sublabel: "ORBITAL ALIGNMENT",
        x: 340,
        y: 230,
        anchorX: 1380,
        anchorY: 280,
        curveBend: -62,
        accentColor: "#38BDF8",
        startFrame: 8,
        durationFrames: 105,
      },
    },
    {
      id: "ep_shot_04_arena",
      kind: "video",
      fallbackScene: "crimson_arena",
      end: 16,
      sourceStart: 0,
      sourceEnd: 4,
      ambient: "rain",
      fadeInFrames: 0,
    },
  ],
};

/**
 * Track 7 Flat-Vector Illustrated Hybrid (Tier 2) 16:9 Episode Composition.
 * Synced to timeline length via calculateMetadata and sequenced with hard cuts by default.
 */
export const HybridLoreEpisode: React.FC<HybridLoreEpisodeProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load HybridLoreEpisode studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const windows = computeHybridShotWindows(props.shots, fps, durationInFrames);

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
              [Math.max(0, durationInFrames - 24), durationInFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
            );
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      <Series>
        {windows.map((win) => (
          <Series.Sequence key={win.shot.id} durationInFrames={win.durationInFrames}>
            <IllustratedBeatStage
              shot={win.shot}
              durationInFrames={win.durationInFrames}
              stageWidth={1920}
              stageHeight={1080}
              muted={true}
            />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  );
};
