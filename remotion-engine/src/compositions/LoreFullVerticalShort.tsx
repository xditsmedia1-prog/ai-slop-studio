import React, { useEffect, useId, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { noise2D } from "@remotion/noise";
import { evolvePath } from "@remotion/paths";
import { z } from "zod";
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  DoomMaskMacroRig,
  DoomVsThanosClimaxSilhouette,
  FilmGrainAndLightLeak,
  GauntletShatterMacro,
  IvoryKingsMonolithRig,
  ProceduralCollidingEarth,
  TactileTriggerMacro,
} from "../explainer25d/ProceduralBackgrounds";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA, loreEndCardCtaSchema } from "./LoreEndCardCTA";
import { loreSceneIdSchema, type LoreSceneId } from "./LoreFramed16x9Short";

export const VERTICAL_ATMOSPHERES = [
  "crimson_storm",
  "amber_ember",
  "emerald_abyss",
  "alabaster_cathedral",
  "ivory_void",
] as const;

export const verticalAtmosphereSchema = z.enum(VERTICAL_ATMOSPHERES);
export type VerticalAtmosphere = z.infer<typeof verticalAtmosphereSchema>;

export const verticalBeatSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  durationFrames: z.number().int().positive(),
  sceneId: loreSceneIdSchema,
  atmosphere: verticalAtmosphereSchema.default("crimson_storm"),
  showLightning: z.boolean().default(false),
  showPlanet: z.boolean().default(true),
  rainIntensity: z.number().min(0).max(1).default(0.55),
  panX: z.tuple([z.number(), z.number()]).default([-16, 16]),
  zoom: z.tuple([z.number(), z.number()]).default([1.02, 1.12]),
});

export type VerticalBeat = z.infer<typeof verticalBeatSchema>;

export const kineticCaptionPhraseSchema = z
  .object({
    startFrame: z.number().int().nonnegative(),
    endFrame: z.number().int().positive(),
    words: z.array(z.string().min(1)).min(2).max(5),
    accentWordIndex: z.number().int().nonnegative(),
    accentColor: z.string().min(1).default("#E63946"),
  })
  .superRefine((p, ctx) => {
    if (p.startFrame >= p.endFrame) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endFrame"],
        message: `caption.startFrame (${p.startFrame}) must be < endFrame (${p.endFrame})`,
      });
    }
    if (p.accentWordIndex >= p.words.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["accentWordIndex"],
        message: `accentWordIndex (${p.accentWordIndex}) must be < words.length (${p.words.length})`,
      });
    }
  });

export type KineticCaptionPhrase = z.infer<typeof kineticCaptionPhraseSchema>;

export const loreFullVerticalShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    durationInSeconds: z.number().positive().max(90).default(40),
    chapterBadge: z.string().min(1).default("SECRET WARS • PART 1"),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.18),
    beats: z.array(verticalBeatSchema).min(1),
    captions: z.array(kineticCaptionPhraseSchema).min(1),
    cta: loreEndCardCtaSchema.default({
      durationFrames: 150,
      headline: "WATCH THE FULL STORY",
      subtitle: "SECRET WARS PART 1 • 13 MIN BREAKDOWN",
      accentColor: "#10B981",
    }),
  })
  .superRefine((val, ctx) => {
    const totalFrames = Math.round(val.durationInSeconds * val.fps);
    if (val.cta.durationFrames >= totalFrames) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cta", "durationFrames"],
        message: `cta.durationFrames (${val.cta.durationFrames}) must be < totalFrames (${totalFrames})`,
      });
    }
    for (let i = 0; i < val.beats.length; i++) {
      if (val.beats[i].startFrame >= totalFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["beats", i, "startFrame"],
          message: `beat.startFrame (${val.beats[i].startFrame}) must be < totalFrames (${totalFrames})`,
        });
      }
    }
  });

export type LoreFullVerticalShortProps = z.infer<typeof loreFullVerticalShortSchema>;

export const LORE_FULL_VERTICAL_DEFAULT_PROPS: LoreFullVerticalShortProps = {
  fps: 30,
  durationInSeconds: 40,
  chapterBadge: "SECRET WARS • PART 1",
  bgmSrc: "audio/secret_wars/secret_wars_part1_bgm.wav",
  bgmVolume: 0.18,
  cta: {
    durationFrames: 150,
    headline: "WATCH THE FULL STORY",
    subtitle: "SECRET WARS PART 1 • 13 MIN BREAKDOWN",
    accentColor: "#10B981",
  },
  beats: [
    {
      id: "vbeat_01_doom_mask",
      startFrame: 0,
      durationFrames: 120,
      sceneId: "doom_macro",
      atmosphere: "crimson_storm",
      showLightning: true,
      showPlanet: true,
      rainIntensity: 0.65,
      panX: [-14, 14],
      zoom: [1.06, 1.15],
    },
    {
      id: "vbeat_02_colliding_earth",
      startFrame: 120,
      durationFrames: 135,
      sceneId: "colliding_earth",
      atmosphere: "crimson_storm",
      showLightning: true,
      showPlanet: false,
      rainIntensity: 0.72,
      panX: [14, -14],
      zoom: [1.02, 1.12],
    },
    {
      id: "vbeat_03_trigger",
      startFrame: 255,
      durationFrames: 135,
      sceneId: "trigger_macro",
      atmosphere: "crimson_storm",
      showLightning: false,
      showPlanet: true,
      rainIntensity: 0.55,
      panX: [-10, 12],
      zoom: [1.04, 1.13],
    },
    {
      id: "vbeat_04_gauntlet",
      startFrame: 390,
      durationFrames: 135,
      sceneId: "gauntlet_shatter",
      atmosphere: "amber_ember",
      showLightning: true,
      showPlanet: true,
      rainIntensity: 0.4,
      panX: [12, -12],
      zoom: [1.03, 1.14],
    },
    {
      id: "vbeat_05_ivory_monoliths",
      startFrame: 525,
      durationFrames: 135,
      sceneId: "ivory_monoliths",
      atmosphere: "ivory_void",
      showLightning: true,
      showPlanet: false,
      rainIntensity: 0.25,
      panX: [-12, 12],
      zoom: [1.02, 1.1],
    },
    {
      id: "vbeat_06_battleworld_throne",
      startFrame: 660,
      durationFrames: 135,
      sceneId: "battleworld_throne",
      atmosphere: "alabaster_cathedral",
      showLightning: false,
      showPlanet: false,
      rainIntensity: 0.15,
      panX: [10, -10],
      zoom: [1.02, 1.11],
    },
    {
      id: "vbeat_07_doom_vs_thanos",
      startFrame: 795,
      durationFrames: 135,
      sceneId: "doom_vs_thanos",
      atmosphere: "amber_ember",
      showLightning: true,
      showPlanet: false,
      rainIntensity: 0.5,
      panX: [-16, 16],
      zoom: [1.04, 1.14],
    },
    {
      id: "vbeat_08_doom_closing",
      startFrame: 930,
      durationFrames: 270,
      sceneId: "doom_macro",
      atmosphere: "emerald_abyss",
      showLightning: true,
      showPlanet: true,
      rainIntensity: 0.55,
      panX: [-10, 10],
      zoom: [1.05, 1.14],
    },
  ],
  captions: [
    { startFrame: 8, endFrame: 62, words: ["ONE", "MAN", "STOLE", "GODHOOD"], accentWordIndex: 3, accentColor: "#E63946" },
    { startFrame: 64, endFrame: 118, words: ["BEFORE", "REALITY", "COLLAPSED"], accentWordIndex: 2, accentColor: "#E63946" },
    { startFrame: 124, endFrame: 188, words: ["TWO", "EARTHS", "CRASHED"], accentWordIndex: 1, accentColor: "#E63946" },
    { startFrame: 190, endFrame: 252, words: ["EIGHT", "HOURS", "TO", "LIVE"], accentWordIndex: 0, accentColor: "#F59E0B" },
    { startFrame: 258, endFrame: 324, words: ["PRESS", "THE", "TRIGGER"], accentWordIndex: 2, accentColor: "#E63946" },
    { startFrame: 326, endFrame: 388, words: ["OR", "EVERYONE", "DIES"], accentWordIndex: 2, accentColor: "#E63946" },
    { startFrame: 394, endFrame: 458, words: ["THE", "INFINITY", "GAUNTLET"], accentWordIndex: 1, accentColor: "#F59E0B" },
    { startFrame: 460, endFrame: 522, words: ["SHATTERED", "ON", "IMPACT"], accentWordIndex: 0, accentColor: "#F59E0B" },
    { startFrame: 528, endFrame: 594, words: ["THE", "BEYONDERS", "RIGGED"], accentWordIndex: 1, accentColor: "#10B981" },
    { startFrame: 596, endFrame: 656, words: ["EVERY", "SINGLE", "UNIVERSE"], accentWordIndex: 2, accentColor: "#10B981" },
    { startFrame: 664, endFrame: 728, words: ["DOOM", "REBUILT", "REALITY"], accentWordIndex: 0, accentColor: "#10B981" },
    { startFrame: 730, endFrame: 792, words: ["AS", "GOD", "EMPEROR"], accentWordIndex: 1, accentColor: "#10B981" },
    { startFrame: 798, endFrame: 864, words: ["THANOS", "CHALLENGED", "HIM"], accentWordIndex: 0, accentColor: "#F59E0B" },
    { startFrame: 866, endFrame: 928, words: ["AND", "WAS", "OBLITERATED"], accentWordIndex: 2, accentColor: "#E63946" },
    { startFrame: 934, endFrame: 992, words: ["ZERO", "UNIVERSES", "LEFT"], accentWordIndex: 0, accentColor: "#E63946" },
    { startFrame: 994, endFrame: 1050, words: ["ONLY", "DOOM", "REMAINS"], accentWordIndex: 1, accentColor: "#10B981" },
  ],
};

interface AtmospherePalette {
  top: string;
  mid: string;
  bottom: string;
  glowCore: string;
  glowEdge: string;
  planetColor: string;
  planetRim: string;
  particleColor: string;
  lightningColor: string;
  useCrimsonStorm: boolean;
  isLightTop: boolean;
}

const ATMOSPHERE_PALETTES: Record<VerticalAtmosphere, AtmospherePalette> = {
  crimson_storm: {
    top: "#13040A",
    mid: "#310814",
    bottom: "#060408",
    glowCore: "rgba(225, 29, 72, 0.44)",
    glowEdge: "rgba(127, 29, 29, 0.28)",
    planetColor: "#4C0519",
    planetRim: "#FB7185",
    particleColor: "#FDA4AF",
    lightningColor: "#FFE4E6",
    useCrimsonStorm: true,
    isLightTop: false,
  },
  amber_ember: {
    top: "#140805",
    mid: "#2D1108",
    bottom: "#07050A",
    glowCore: "rgba(245, 158, 11, 0.38)",
    glowEdge: "rgba(180, 83, 9, 0.28)",
    planetColor: "#451A03",
    planetRim: "#FDE047",
    particleColor: "#FDBA74",
    lightningColor: "#FEF08A",
    useCrimsonStorm: false,
    isLightTop: false,
  },
  emerald_abyss: {
    top: "#041612",
    mid: "#0B2922",
    bottom: "#04060A",
    glowCore: "rgba(16, 185, 129, 0.38)",
    glowEdge: "rgba(6, 78, 59, 0.28)",
    planetColor: "#022C22",
    planetRim: "#34D399",
    particleColor: "#6EE7B7",
    lightningColor: "#A7F3D0",
    useCrimsonStorm: false,
    isLightTop: false,
  },
  alabaster_cathedral: {
    top: "#F8FAFC",
    mid: "#CBD5E1",
    bottom: "#334155",
    glowCore: "rgba(16, 185, 129, 0.22)",
    glowEdge: "rgba(226, 232, 240, 0.55)",
    planetColor: "#E2E8F0",
    planetRim: "#10B981",
    particleColor: "#10B981",
    lightningColor: "#34D399",
    useCrimsonStorm: false,
    isLightTop: true,
  },
  ivory_void: {
    top: "#F5F3FF",
    mid: "#6D28D9",
    bottom: "#0F0924",
    glowCore: "rgba(192, 132, 252, 0.45)",
    glowEdge: "rgba(91, 33, 182, 0.35)",
    planetColor: "#3B0764",
    planetRim: "#E9D5FF",
    particleColor: "#E9D5FF",
    lightningColor: "#F5F3FF",
    useCrimsonStorm: false,
    isLightTop: true,
  },
};

interface RigVerticalSpec {
  viewBox: string;
  top: number;
  height: number;
  baseScale: number;
  featherBothEnds: boolean;
}

const RIG_VERTICAL_SPECS: Record<LoreSceneId, RigVerticalSpec> = {
  doom_macro: {
    viewBox: "360 -20 1200 1120",
    top: 210,
    height: 1120,
    baseScale: 1.08,
    featherBothEnds: false,
  },
  colliding_earth: {
    viewBox: "380 0 1160 1080",
    top: 210,
    height: 1080,
    baseScale: 1.06,
    featherBothEnds: true,
  },
  trigger_macro: {
    viewBox: "420 90 1080 1000",
    top: 220,
    height: 1080,
    baseScale: 1.08,
    featherBothEnds: false,
  },
  gauntlet_shatter: {
    viewBox: "420 30 1080 1050",
    top: 200,
    height: 1100,
    baseScale: 1.08,
    featherBothEnds: false,
  },
  doom_vs_thanos: {
    viewBox: "220 20 1480 1060",
    top: 320,
    height: 820,
    baseScale: 1.05,
    featherBothEnds: true,
  },
  battleworld_throne: {
    viewBox: "240 0 1440 1080",
    top: 300,
    height: 840,
    baseScale: 1.05,
    featherBothEnds: true,
  },
  ivory_monoliths: {
    viewBox: "340 0 1240 1080",
    top: 240,
    height: 980,
    baseScale: 1.05,
    featherBothEnds: true,
  },
};

const FullHeightAtmosphericSky: React.FC<{
  beat: VerticalBeat;
  localFrame: number;
  globalFrame: number;
}> = ({ beat, localFrame, globalFrame }) => {
  const uid = useId().replace(/:/g, "");
  const pal = ATMOSPHERE_PALETTES[beat.atmosphere];
  const dur = Math.max(2, beat.durationFrames);
  const progress = Math.min(1, Math.max(0, localFrame / (dur - 1)));

  // Deterministic lightning evolution
  const boltActive = beat.showLightning && (localFrame % 48 >= 12 && localFrame % 48 <= 22);
  const boltProgress = boltActive ? (localFrame % 48 - 12) / 10 : 0;
  const boltA = evolvePath(
    Math.max(0.05, Math.min(1, boltProgress * 1.4)),
    "M 180 40 L 240 240 L 165 410 L 290 660 L 210 920"
  );
  const boltB = evolvePath(
    Math.max(0.05, Math.min(1, boltProgress * 1.2)),
    "M 890 60 L 820 280 L 905 460 L 790 710 L 860 980"
  );

  const planetY = interpolate(progress, [0, 1], [350, 315]);

  return (
    <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
      {/* Base full-height 1080x1920 vertical sky gradient */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${pal.top} 0%, ${pal.mid} 46%, ${pal.bottom} 100%)`,
        }}
      />

      {/* Full-bleed atmospheric radial halo */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 96% 58% at 50% 42%, ${pal.glowCore} 0%, ${pal.glowEdge} 48%, transparent 84%)`,
        }}
      />

      {/* Full-height procedural billowing storm clouds */}
      {pal.useCrimsonStorm ? (
        <svg
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            opacity: 0.88,
          }}
        >
          <CrimsonStormCloudsBG intensity={0.9} strobeFrame={beat.showLightning ? 20 : -999} />
        </svg>
      ) : null}

      {/* Procedural celestial planet/moon, lightning fractures, rain & rising embers across full 1080x1920 */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0, display: "block" }}
      >
        <defs>
          <radialGradient id={`planetRim-${uid}`} cx="38%" cy="34%" r="64%">
            <stop offset="0%" stopColor={pal.planetRim} stopOpacity="0.65" />
            <stop offset="52%" stopColor={pal.planetColor} stopOpacity="0.92" />
            <stop offset="100%" stopColor="#04050A" stopOpacity="0.98" />
          </radialGradient>
        </defs>

        {/* Looming Planet / Crescent Moon in upper sky */}
        {beat.showPlanet ? (
          <g transform={`translate(760, ${planetY.toFixed(1)})`} opacity={0.78}>
            <circle cx={0} cy={0} r={190} fill={pal.glowCore} opacity={0.42} />
            <circle cx={0} cy={0} r={146} fill={`url(#planetRim-${uid})`} stroke={pal.planetRim} strokeWidth={2.5} opacity={0.88} />
            {/* Procedural continent/crater contours */}
            {Array.from({ length: 6 }).map((_, ci) => {
              const cx = noise2D("pl-x", ci, globalFrame * 0.002) * 76;
              const cy = noise2D("pl-y", ci + 4, globalFrame * 0.002) * 76;
              const rx = 24 + (ci % 3) * 16;
              return (
                <ellipse
                  key={ci}
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={rx * 0.52}
                  fill={pal.planetRim}
                  opacity={0.14}
                />
              );
            })}
          </g>
        ) : null}

        {/* Dynamic @remotion/paths lightning branches */}
        {boltActive ? (
          <g opacity={0.85}>
            <path
              d="M 180 40 L 240 240 L 165 410 L 290 660 L 210 920"
              fill="none"
              stroke={pal.planetRim}
              strokeWidth={10}
              strokeDasharray={boltA.strokeDasharray}
              strokeDashoffset={boltA.strokeDashoffset}
              opacity={0.55}
            />
            <path
              d="M 180 40 L 240 240 L 165 410 L 290 660 L 210 920"
              fill="none"
              stroke={pal.lightningColor}
              strokeWidth={3.5}
              strokeDasharray={boltA.strokeDasharray}
              strokeDashoffset={boltA.strokeDashoffset}
            />
            <path
              d="M 890 60 L 820 280 L 905 460 L 790 710 L 860 980"
              fill="none"
              stroke={pal.lightningColor}
              strokeWidth={3}
              strokeDasharray={boltB.strokeDasharray}
              strokeDashoffset={boltB.strokeDashoffset}
              opacity={0.78}
            />
          </g>
        ) : null}

        {/* Diagonal atmospheric rain / storm streaks */}
        {beat.rainIntensity > 0.05
          ? Array.from({ length: Math.round(26 * beat.rainIntensity) }).map((_, ri) => {
              const rx = ((ri * 163 + globalFrame * 6.5) % 1240) - 80;
              const ry = ((ri * 211 + globalFrame * 28) % 2100) - 90;
              const len = 34 + (ri % 4) * 18;
              return (
                <line
                  key={`rain-${ri}`}
                  x1={rx}
                  y1={ry}
                  x2={rx - len * 0.22}
                  y2={ry + len}
                  stroke={pal.particleColor}
                  strokeWidth={1.6}
                  opacity={0.18 + (ri % 3) * 0.08}
                  strokeLinecap="round"
                />
              );
            })
          : null}

        {/* Rising glowing ash & embers across full 1080x1920 */}
        {Array.from({ length: 34 }).map((_, i) => {
          const baseX = ((i * 89 + 43) % 1020) + 30;
          const speedY = 1.2 + (i % 5) * 0.55;
          const py = ((i * 173 - globalFrame * speedY) % 1920 + 1920) % 1920;
          const px = baseX + Math.sin(globalFrame * 0.04 + i * 0.7) * (14 + (i % 4) * 6);
          const r = 1.8 + (i % 4) * 1.1;
          const flicker = 0.55 + 0.45 * Math.sin(globalFrame * 0.11 + i);
          return (
            <circle
              key={`ember-${i}`}
              cx={px.toFixed(1)}
              cy={py.toFixed(1)}
              r={r}
              fill={pal.particleColor}
              opacity={(0.22 + (i % 4) * 0.1) * flicker}
            />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

const renderVerticalRigSvg = (sceneId: LoreSceneId, progress: number) => {
  switch (sceneId) {
    case "doom_macro":
      return <DoomMaskMacroRig eyeIgniteProgress={Math.min(1, 0.25 + progress * 0.85)} rimColor="#F43F5E" />;
    case "colliding_earth":
      return <ProceduralCollidingEarth x={960} y={540} radius={345} descentProgress={0.1 + progress * 0.85} theme="crimson" />;
    case "trigger_macro":
      return <TactileTriggerMacro thumbPressProgress={0.12 + progress * 0.84} tremorAmp={2.6 + progress * 2.8} />;
    case "gauntlet_shatter":
      return <GauntletShatterMacro shatterProgress={0.08 + progress * 0.88} skyFlash={progress > 0.6 ? 0.28 : 0} />;
    case "doom_vs_thanos":
      return <DoomVsThanosClimaxSilhouette progress={0.18 + progress * 0.78} />;
    case "battleworld_throne":
      return <BattleworldThroneSilhouette strangePresent emeraldFlare={0.6 + progress * 0.4} />;
    case "ivory_monoliths":
      return <IvoryKingsMonolithRig shatterProgress={0.12 + progress * 0.85} />;
  }
};

const KineticCaptionBar: React.FC<{
  phrase: KineticCaptionPhrase;
  frame: number;
  fps: number;
}> = ({ phrase, frame, fps }) => {
  const localF = Math.max(0, frame - phrase.startFrame);
  const totalSpan = Math.max(1, phrase.endFrame - phrase.startFrame);
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 16, stiffness: 240, mass: 0.55 },
  });
  const fadeOut = interpolate(frame, [phrase.endFrame - 4, phrase.endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((localF / totalSpan) * phrase.words.length)
  );

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        width: 780,
        top: 1330,
        transform: `translate(-50%, -50%) scale(${(0.9 + 0.1 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 28,
        rowGap: 8,
        textAlign: "center",
        pointerEvents: "none",
        zIndex: 45,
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
              fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "0.025em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: "8px #07080D",
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 10px 26px rgba(0, 0, 0, 0.94), 0 0 28px ${phrase.accentColor}88`
                : "0 10px 26px rgba(0, 0, 0, 0.94), 0 4px 0 #07080D",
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

export const LoreFullVerticalShort: React.FC<LoreFullVerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load LoreFullVerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const activeBeat =
    props.beats.find((b) => frame >= b.startFrame && frame < b.startFrame + b.durationFrames) ||
    props.beats[props.beats.length - 1];

  const localFrame = Math.max(0, frame - activeBeat.startFrame);
  const beatDur = Math.max(2, activeBeat.durationFrames);
  const progress = Math.min(1, Math.max(0, localFrame / (beatDur - 1)));

  const rigSpec = RIG_VERTICAL_SPECS[activeBeat.sceneId];
  const pal = ATMOSPHERE_PALETTES[activeBeat.atmosphere];

  const camX = interpolate(progress, [0, 1], activeBeat.panX);
  const camScale = interpolate(progress, [0, 1], activeBeat.zoom, {
    easing: Easing.out(Easing.cubic),
  });
  const snapIn = interpolate(localFrame, [0, 10], [1.07, 1.0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const microBobY = Math.sin(frame * 0.055) * 6;

  const featherMask = rigSpec.featherBothEnds
    ? "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.55) 14%, #000 26%, #000 58%, rgba(0,0,0,0.42) 72%, transparent 83%, transparent 100%)"
    : "linear-gradient(180deg, #000 0%, #000 58%, rgba(0,0,0,0.45) 74%, transparent 92%, transparent 100%)";

  const activeCaption = props.captions.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  const ctaStart = Math.max(0, durationInFrames - props.cta.durationFrames);
  const isCtaActive = frame >= ctaStart;

  return (
    <AbsoluteFill style={{ backgroundColor: pal.bottom, overflow: "hidden" }}>
      {/* Optional BGM Bed */}
      {props.bgmSrc && props.bgmSrc.trim().length > 0 ? (
        <Audio
          src={staticFile(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 20], [0, props.bgmVolume], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return fadeIn * fadeOut;
          }}
        />
      ) : null}

      {/* 1. FULL-HEIGHT 1080x1920 PROCEDURAL ATMOSPHERIC SKY & PARTICLES */}
      <Sequence from={activeBeat.startFrame} durationInFrames={activeBeat.durationFrames} layout="none">
        <FullHeightAtmosphericSky beat={activeBeat} localFrame={localFrame} globalFrame={frame} />
      </Sequence>

      {/* 2. VERTICAL-FRAMED CEL-SHADED RIG ADAPTER WITH SMOOTH VERTICAL FEATHERING */}
      <Sequence from={activeBeat.startFrame} durationInFrames={activeBeat.durationFrames} layout="none">
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: rigSpec.top,
            height: rigSpec.height,
            transform: `translate3d(${camX.toFixed(1)}px, ${microBobY.toFixed(1)}px, 0) scale(${(rigSpec.baseScale * camScale * snapIn).toFixed(4)})`,
            transformOrigin: "center center",
            maskImage: featherMask,
            WebkitMaskImage: featherMask,
            pointerEvents: "none",
            zIndex: 15,
          }}
        >
          <svg
            viewBox={rigSpec.viewBox}
            preserveAspectRatio="xMidYMid slice"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            {renderVerticalRigSvg(activeBeat.sceneId, 0.08 + progress * 0.88)}
          </svg>
        </div>
      </Sequence>

      {/* 3. TOP SAFE-ZONE CHAPTER BADGE (y = 258, strictly clear of top 13% Shorts UI) */}
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 258,
          width: "fit-content",
          padding: "8px 18px",
          borderRadius: 999,
          background: pal.isLightTop ? "rgba(11, 15, 22, 0.84)" : "rgba(9, 12, 18, 0.78)",
          border: `1.5px solid ${pal.planetRim}88`,
          pointerEvents: "none",
          zIndex: 30,
        }}
      >
        <span
          style={{
            fontFamily: "JetBrainsMono, Consolas, monospace",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.18em",
            color: "#F8FAFC",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {props.chapterBadge}
        </span>
      </div>

      {/* 4. INLINE KINETIC CAPTIONS (y = 1280..1380, hidden during final CTA overlay) */}
      {!isCtaActive && activeCaption ? (
        <KineticCaptionBar phrase={activeCaption} frame={frame} fps={fps} />
      ) : null}

      {/* 5. 35MM CINEMA FILM GRAIN & ANAMORPHIC LIGHT LEAK */}
      <FilmGrainAndLightLeak leakColor={pal.planetRim} leakOpacity={0.2} />

      {/* 6. SHARED 5-SECOND BLURRED END-CARD CTA (last 150 frames / 5.0s) */}
      <Sequence from={ctaStart} durationInFrames={props.cta.durationFrames}>
        <LoreEndCardCTA {...props.cta} channelLabel={props.chapterBadge} />
      </Sequence>
    </AbsoluteFill>
  );
};
