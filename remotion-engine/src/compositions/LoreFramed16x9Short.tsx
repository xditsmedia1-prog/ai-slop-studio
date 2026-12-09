import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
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
  RealityFractureOverlay,
  SilhouettedSkylineAndCliff,
  TactileTriggerMacro,
} from "../explainer25d/ProceduralBackgrounds";
import { ACT_THEMES, EditorialBadgeHTML, type ActThemeId } from "../explainer25d/Stage25DPro";
import { loadStudioFonts } from "../theme/palettes";
import { LoreEndCardCTA, loreEndCardCtaSchema } from "./LoreEndCardCTA";

export const LORE_SCENE_IDS = [
  "doom_macro",
  "colliding_earth",
  "trigger_macro",
  "gauntlet_shatter",
  "doom_vs_thanos",
  "battleworld_throne",
  "ivory_monoliths",
] as const;

export const loreSceneIdSchema = z.enum(LORE_SCENE_IDS);
export type LoreSceneId = z.infer<typeof loreSceneIdSchema>;

export const loreFramedClipSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  durationFrames: z.number().int().positive(),
  sceneId: loreSceneIdSchema.default("doom_macro"),
  videoSrc: z.string().optional(),
  videoStartFromSec: z.number().nonnegative().default(0),
  badgeKicker: z.string().optional(),
  badgeLabel: z.string().optional(),
  accentColor: z.string().optional(),
});

export type LoreFramedClip = z.infer<typeof loreFramedClipSchema>;

export const loreRewindTransitionSchema = z.object({
  enabled: z.boolean().default(true),
  atFrame: z.number().int().nonnegative().default(180),
  durationFrames: z.number().int().min(6).max(30).default(12),
  label: z.string().min(1).default("<< REW"),
});

export const loreFramed16x9ShortSchema = z
  .object({
    fps: z.number().int().positive().max(120).default(30),
    durationInSeconds: z.number().positive().max(90).default(40),
    channelMark: z.string().min(1).default("ANTI-SLOP LORE ARCHIVE"),
    hookKicker: z.string().min(1).default("SECRET WARS • PART 1"),
    hookTitleLine1: z.string().min(1).default("HOW DOOM"),
    hookTitleLine2: z.string().min(1).default("BECAME GOD"),
    hookAccent: z.enum(["crimson", "emerald"]).default("crimson"),
    funnelStripText: z.string().min(1).default("Full story • 13 min • on our channel!"),
    videoSrc: z.string().optional(),
    bgmSrc: z.string().optional(),
    bgmVolume: z.number().min(0).max(1).default(0.18),
    enableSfx: z.boolean().default(true),
    rewindTransition: loreRewindTransitionSchema.default({
      enabled: true,
      atFrame: 180,
      durationFrames: 12,
      label: "<< REW",
    }),
    cta: loreEndCardCtaSchema.default({
      durationFrames: 150,
      headline: "WATCH THE FULL STORY",
      subtitle: "SECRET WARS PART 1 • 13 MIN BREAKDOWN",
      accentColor: "#10B981",
    }),
    clips: z.array(loreFramedClipSchema).min(1),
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
    for (let i = 0; i < val.clips.length; i++) {
      const clip = val.clips[i];
      if (clip.startFrame >= totalFrames) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["clips", i, "startFrame"],
          message: `clip.startFrame (${clip.startFrame}) must be < totalFrames (${totalFrames})`,
        });
      }
    }
  });

export type LoreFramed16x9ShortProps = z.infer<typeof loreFramed16x9ShortSchema>;

export const LORE_FRAMED_16X9_DEFAULT_PROPS: LoreFramed16x9ShortProps = {
  fps: 30,
  durationInSeconds: 40,
  channelMark: "ANTI-SLOP LORE ARCHIVE",
  hookKicker: "SECRET WARS • PART 1",
  hookTitleLine1: "HOW DOOM",
  hookTitleLine2: "BECAME GOD",
  hookAccent: "crimson",
  funnelStripText: "Full story • 13 min • on our channel!",
  bgmSrc: "audio/secret_wars/secret_wars_part1_bgm.wav",
  bgmVolume: 0.18,
  enableSfx: true,
  rewindTransition: {
    enabled: true,
    atFrame: 180,
    durationFrames: 12,
    label: "<< REW",
  },
  cta: {
    durationFrames: 150,
    headline: "WATCH THE FULL STORY",
    subtitle: "SECRET WARS PART 1 • 13 MIN BREAKDOWN",
    accentColor: "#10B981",
  },
  clips: [
    {
      id: "clip_01_doom_cold_open",
      startFrame: 0,
      durationFrames: 90,
      sceneId: "doom_macro",
      videoStartFromSec: 0,
      badgeKicker: "THE FINAL INCURSION",
      badgeLabel: "ONE MAN STOLE OMNIPOTENCE",
      accentColor: "#E63946",
    },
    {
      id: "clip_02_colliding_earth",
      startFrame: 90,
      durationFrames: 90,
      sceneId: "colliding_earth",
      videoStartFromSec: 8,
      badgeKicker: "MULTIVERSE COLLAPSE",
      badgeLabel: "TWO EARTHS • EIGHT HOURS",
      accentColor: "#F43F5E",
    },
    {
      id: "clip_03_trigger_choice",
      startFrame: 180,
      durationFrames: 132,
      sceneId: "trigger_macro",
      videoStartFromSec: 18,
      badgeKicker: "THE IMPOSSIBLE CHOICE",
      badgeLabel: "DESTROY A WORLD OR DIE",
      accentColor: "#EF4444",
    },
    {
      id: "clip_04_gauntlet_shatter",
      startFrame: 312,
      durationFrames: 120,
      sceneId: "gauntlet_shatter",
      videoStartFromSec: 160,
      badgeKicker: "EARTH-616",
      badgeLabel: "THE INFINITY GAUNTLET SHATTERED",
      accentColor: "#F59E0B",
    },
    {
      id: "clip_05_ivory_monoliths",
      startFrame: 432,
      durationFrames: 135,
      sceneId: "ivory_monoliths",
      videoStartFromSec: 455,
      badgeKicker: "THE BEYONDERS' TRAP",
      badgeLabel: "EVERY UNIVERSE RIGGED TO BLOW",
      accentColor: "#A855F7",
    },
    {
      id: "clip_06_battleworld_throne",
      startFrame: 567,
      durationFrames: 135,
      sceneId: "battleworld_throne",
      videoStartFromSec: 640,
      badgeKicker: "DOOMSTADT // BATTLEWORLD",
      badgeLabel: "ALL THAT REMAINED WAS DOOM",
      accentColor: "#10B981",
    },
    {
      id: "clip_07_doom_vs_thanos",
      startFrame: 702,
      durationFrames: 135,
      sceneId: "doom_vs_thanos",
      videoStartFromSec: 710,
      badgeKicker: "GOD EMPEROR DOOM",
      badgeLabel: "THAT APPEARS UNTRUE",
      accentColor: "#F97316",
    },
    {
      id: "clip_08_final_fracture",
      startFrame: 837,
      durationFrames: 120,
      sceneId: "colliding_earth",
      videoStartFromSec: 760,
      badgeKicker: "UNIVERSES REMAINING: 0",
      badgeLabel: "NO HEROES COULD STOP IT",
      accentColor: "#E63946",
    },
    {
      id: "clip_09_doom_outro_plate",
      startFrame: 957,
      durationFrames: 243,
      sceneId: "doom_macro",
      videoStartFromSec: 770,
      badgeKicker: "FULL ESSAY • 13 MIN",
      badgeLabel: "HOW IT ALL WENT DOWN",
      accentColor: "#10B981",
    },
  ],
};

const SCENE_THEME_MAP: Record<LoreSceneId, ActThemeId> = {
  doom_macro: "cold_open",
  colliding_earth: "incursion_red",
  trigger_macro: "incursion_red",
  gauntlet_shatter: "namor_amber",
  doom_vs_thanos: "rebellion_orange",
  battleworld_throne: "battleworld_white",
  ivory_monoliths: "ivory_void",
};

const Procedural16x9Stage: React.FC<{
  clip: LoreFramedClip;
  localFrame: number;
  isBackgroundMirror?: boolean;
  hideBadge?: boolean;
}> = ({ clip, localFrame, isBackgroundMirror = false, hideBadge = false }) => {
  const dur = Math.max(2, clip.durationFrames);
  const progress = Math.min(1, Math.max(0, localFrame / (dur - 1)));
  const themeId = SCENE_THEME_MAP[clip.sceneId];
  const theme = ACT_THEMES[themeId];

  // 4-plane parallax matching Stage25DPro (0.45x / 0.75x / 1.0x / 1.30x)
  const camX = interpolate(progress, [0, 1], [-18, 18]);
  const camScale = interpolate(progress, [0, 1], [1.0, 1.075], {
    easing: Easing.out(Easing.cubic),
  });
  const snapIn = interpolate(localFrame, [0, 12], [1.08, 1.0], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.exp),
  });
  const microBobY = Math.sin((localFrame + clip.startFrame) * 0.05) * 2.4;

  const renderSceneLayers = () => {
    switch (clip.sceneId) {
      case "doom_macro": {
        const eyeIgnite = interpolate(progress, [0.15, 0.55], [0.25, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return {
          backdrop: <CrimsonStormCloudsBG intensity={0.95} strobeFrame={42} />,
          midground: <RealityFractureOverlay progress={0.35 + progress * 0.4} color="#FB7185" />,
          characters: <DoomMaskMacroRig eyeIgniteProgress={eyeIgnite} rimColor={clip.accentColor || "#F43F5E"} />,
        };
      }
      case "colliding_earth":
        return {
          backdrop: <CrimsonStormCloudsBG intensity={0.86} />,
          midground: (
            <ProceduralCollidingEarth
              x={960}
              y={360}
              radius={340}
              descentProgress={0.1 + progress * 0.85}
              theme="crimson"
            />
          ),
          characters: (
            <SilhouettedSkylineAndCliff
              tiltY={interpolate(progress, [0, 1], [28, -12])}
              rimColor="#FB7185"
              showHeroSilhouette
            />
          ),
        };
      case "trigger_macro":
        return {
          backdrop: <CrimsonStormCloudsBG intensity={0.82} />,
          midground: <RealityFractureOverlay progress={0.5 + progress * 0.45} color="#EF4444" />,
          characters: (
            <TactileTriggerMacro
              thumbPressProgress={0.15 + progress * 0.82}
              tremorAmp={2.8 + progress * 2.8}
            />
          ),
        };
      case "gauntlet_shatter":
        return {
          backdrop: <CrimsonStormCloudsBG intensity={0.74} strobeFrame={Math.round(dur * 0.6)} />,
          midground: <RealityFractureOverlay progress={progress} color="#FDE047" />,
          characters: (
            <GauntletShatterMacro
              shatterProgress={0.08 + progress * 0.88}
              skyFlash={progress > 0.58 ? 0.3 : 0}
            />
          ),
        };
      case "ivory_monoliths":
        return {
          backdrop: null,
          midground: null,
          characters: <IvoryKingsMonolithRig shatterProgress={0.12 + progress * 0.85} />,
        };
      case "battleworld_throne":
        return {
          backdrop: null,
          midground: null,
          characters: <BattleworldThroneSilhouette strangePresent emeraldFlare={0.6 + progress * 0.4} />,
        };
      case "doom_vs_thanos":
        return {
          backdrop: null,
          midground: null,
          characters: <DoomVsThanosClimaxSilhouette progress={0.18 + progress * 0.78} />,
        };
    }
  };

  const layers = renderSceneLayers();

  return (
    <div
      style={{
        position: "relative",
        width: 1920,
        height: 1080,
        overflow: "hidden",
        background: `linear-gradient(180deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`,
      }}
    >
      {/* Layer 0: Atmospheric Backdrop (0.45x Parallax) */}
      {layers.backdrop ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate3d(${(camX * 0.45).toFixed(1)}px, ${(microBobY * 0.4).toFixed(1)}px, 0) scale(${(1 + (camScale - 1) * 0.55).toFixed(4)})`,
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {layers.backdrop}
          </svg>
        </div>
      ) : null}

      {/* Layer 1: Architectural / Symbolic Midground (0.75x Parallax) */}
      {layers.midground ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translate3d(${(camX * 0.75).toFixed(1)}px, ${(microBobY * 0.7).toFixed(1)}px, 0) scale(${(1 + (camScale - 1) * 0.8).toFixed(4)})`,
          }}
        >
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {layers.midground}
          </svg>
        </div>
      ) : null}

      {/* Layer 2: Hero Character Rig (1.0x Parallax + Exponential Snap-In) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${camX.toFixed(1)}px, ${microBobY.toFixed(1)}px, 0) scale(${(camScale * snapIn).toFixed(4)})`,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {layers.characters}
        </svg>
      </div>

      {/* Layer 3: Foreground Depth Particles (1.30x Parallax) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          transform: `translate3d(${(camX * 1.3).toFixed(1)}px, ${(microBobY * 1.25).toFixed(1)}px, 0) scale(${(1 + (camScale - 1) * 1.25).toFixed(4)})`,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          {Array.from({ length: 24 }).map((_, i) => {
            const seed = i * 137.5;
            const baseX = (seed * 19.3) % 1920;
            const baseY = (seed * 31.7) % 1080;
            const py = (baseY - localFrame * (0.65 + (i % 5) * 0.25) + 1080 * 4) % 1080;
            const px = baseX + Math.sin(localFrame * 0.04 + i) * 20;
            const r = 1.6 + (i % 4) * 1.2;
            const opacity = 0.2 + (i % 5) * 0.09;
            return <circle key={i} cx={px} cy={py} r={r} fill={theme.particleColor} opacity={opacity} />;
          })}
        </svg>
      </div>

      {/* Top Spotlight & Edge Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: `radial-gradient(ellipse 80% 44% at 50% 8%, ${theme.rimLight}36 0%, transparent 72%), radial-gradient(ellipse 84% 68% at 50% 50%, transparent 48%, rgba(5, 7, 11, ${theme.vignetteOpacity}) 100%)`,
        }}
      />

      {/* Crisp Editorial HUD & 35mm Grain inside the foreground 16:9 viewport only */}
      {!isBackgroundMirror && !hideBadge && clip.badgeLabel ? (
        <EditorialBadgeHTML
          kicker={clip.badgeKicker}
          label={clip.badgeLabel}
          accent={clip.accentColor || theme.accent}
          x={72}
          y={132}
        />
      ) : null}

      {!isBackgroundMirror ? (
        <FilmGrainAndLightLeak leakColor={clip.accentColor || theme.rimLight} leakOpacity={0.22} />
      ) : null}
    </div>
  );
};

const VhsRewindOverlay: React.FC<{
  localFrame: number;
  durationFrames: number;
  label: string;
}> = ({ localFrame, durationFrames, label }) => {
  const p = localFrame / Math.max(1, durationFrames - 1);
  const trackingBarY = ((1 - p) * 120) % 100;
  const jitterX = Math.sin(localFrame * 2.9) * 12;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", zIndex: 40 }}>
      {/* CRT scanlines */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 2px, rgba(0,0,0,0.45) 2px, rgba(0,0,0,0.45) 6px)",
          opacity: 0.72,
        }}
      />
      {/* RGB chromatic aberration flash */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(90deg, rgba(239,68,68,0.22) 0%, rgba(16,185,129,0.14) 50%, rgba(56,189,248,0.22) 100%)",
          transform: `translateX(${jitterX.toFixed(1)}px)`,
          mixBlendMode: "screen",
        }}
      />
      {/* Rolling VHS tracking noise band */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${trackingBarY}%`,
          height: 54,
          background: "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.52) 50%, transparent 100%)",
          boxShadow: "0 0 24px rgba(255,255,255,0.45)",
        }}
      />
      {/* VHS OSD << REW Stamp */}
      <div
        style={{
          position: "absolute",
          left: 34,
          top: 28,
          padding: "8px 18px",
          background: "rgba(7, 9, 14, 0.85)",
          border: "2px solid #F8FAFC",
          fontFamily: "JetBrainsMono, Consolas, monospace",
          fontSize: 30,
          fontWeight: 900,
          letterSpacing: "0.14em",
          color: "#F8FAFC",
          textShadow: "3px 0 #EF4444, -3px 0 #38BDF8",
          transform: `translateX(${(jitterX * 0.4).toFixed(1)}px)`,
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
};

export const LoreFramed16x9Short: React.FC<LoreFramed16x9ShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load LoreFramed16x9Short studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const activeClip =
    props.clips.find((c) => frame >= c.startFrame && frame < c.startFrame + c.durationFrames) ||
    props.clips[props.clips.length - 1];

  const localFrame = Math.max(0, frame - activeClip.startFrame);
  const effectiveVideoSrc = activeClip.videoSrc || props.videoSrc;

  const isCrimson = props.hookAccent === "crimson";
  const accentHex = isCrimson ? "#E63946" : "#10B981";
  const accentGlow = isCrimson ? "rgba(230, 57, 70, 0.72)" : "rgba(16, 185, 129, 0.72)";

  const titlePop = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 185, mass: 0.7 },
  });
  const titleBreath = 1 + Math.sin(frame * 0.045) * 0.012;

  const rew = props.rewindTransition;
  const inRewind =
    rew.enabled && frame >= rew.atFrame && frame < rew.atFrame + rew.durationFrames;
  const rewLocalFrame = frame - rew.atFrame;

  const ctaStart = Math.max(0, durationInFrames - props.cta.durationFrames);
  const funnelPulse = 0.78 + Math.sin(frame * 0.16) * 0.22;

  const render16x9Media = (isMirror: boolean) => {
    if (effectiveVideoSrc && effectiveVideoSrc.trim().length > 0) {
      return (
        <OffthreadVideo
          src={staticFile(effectiveVideoSrc)}
          startFrom={Math.round(activeClip.videoStartFromSec * fps)}
          muted={isMirror}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      );
    }

    return (
      <Sequence
        from={activeClip.startFrame}
        durationInFrames={activeClip.durationFrames}
        layout="none"
      >
        <Procedural16x9Stage
          clip={activeClip}
          localFrame={localFrame}
          isBackgroundMirror={isMirror}
          hideBadge={inRewind}
        />
      </Sequence>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090E", overflow: "hidden" }}>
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

      {/* Optional VHS Rewind SFX */}
      {props.enableSfx && rew.enabled && rew.atFrame < durationInFrames ? (
        <Sequence from={rew.atFrame} durationInFrames={Math.min(30, durationInFrames - rew.atFrame)}>
          <Audio src={staticFile("audio/secret_wars/sfx/riser/fs-174363-rewind.ogg")} volume={0.48} />
        </Sequence>
      ) : null}

      {/* 1. FULL-BLEED BLURRED & DARKENED 16:9 MIRROR BACKDROP (ZERO BLACK BARS) */}
      <AbsoluteFill style={{ overflow: "hidden", pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 1920,
            height: 1080,
            transform: "translate(-50%, -50%) scale(1.88)",
            filter: "blur(28px) brightness(0.42)",
            WebkitFilter: "blur(28px) brightness(0.42)",
          }}
        >
          {render16x9Media(true)}
        </div>
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 38%, rgba(4, 6, 10, 0.65) 100%)",
          }}
        />
      </AbsoluteFill>

      {/* 2. TOP HEADER ZONE (y = 250..560, inside 210..560 & strictly clear of top 13% Shorts UI) */}
      <div
        style={{
          position: "absolute",
          left: 56,
          right: 56,
          top: 250,
          height: 310,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          pointerEvents: "none",
          transform: `scale(${((0.92 + 0.08 * titlePop) * titleBreath).toFixed(4)}) translateY(${((1 - titlePop) * 18).toFixed(1)}px)`,
          zIndex: 25,
        }}
      >
        {/* Small Channel Mark */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "7px 18px",
            borderRadius: 999,
            background: "rgba(9, 12, 18, 0.78)",
            border: `1.5px solid ${accentHex}88`,
            marginBottom: 18,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: 99,
              background: accentHex,
              boxShadow: `0 0 12px ${accentHex}`,
            }}
          />
          <span
            style={{
              fontFamily: "JetBrainsMono, Consolas, monospace",
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: "0.18em",
              color: "#E2E8F0",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {props.channelMark}
          </span>
        </div>

        {/* Small Uppercase Kicker */}
        <div
          style={{
            fontFamily: "Montserrat, Inter, sans-serif",
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: "#F8FAFC",
            WebkitTextStroke: "4px #07080D",
            paintOrder: "stroke fill",
            textShadow: "0 4px 14px rgba(0, 0, 0, 0.85)",
            marginBottom: 6,
          }}
        >
          {props.hookKicker}
        </div>

        {/* Two-Line Glowing Hero Hook Title */}
        <div
          style={{
            fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
            fontSize: 82,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            WebkitTextStroke: "11px #07080D",
            paintOrder: "stroke fill",
            textShadow: `0 10px 28px rgba(0,0,0,0.92), 0 0 28px ${accentGlow}`,
          }}
        >
          {props.hookTitleLine1}
        </div>
        <div
          style={{
            fontFamily: "ArchivoBlack, Anton, Montserrat, sans-serif",
            fontSize: 88,
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: "0.02em",
            textTransform: "uppercase",
            color: accentHex,
            WebkitTextStroke: "11px #07080D",
            paintOrder: "stroke fill",
            textShadow: `0 12px 30px rgba(0,0,0,0.94), 0 0 36px ${accentGlow}`,
          }}
        >
          {props.hookTitleLine2}
        </div>
      </div>

      {/* 3. CENTERED CRISP 1080x608 (16:9) VIEWPORT AT y = 656 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 656,
          width: 1080,
          height: 608,
          overflow: "hidden",
          backgroundColor: "#07090E",
          boxShadow: `0 24px 70px rgba(0, 0, 0, 0.82), 0 0 32px ${accentHex}2E`,
          borderTop: `2px solid rgba(255, 255, 255, 0.22)`,
          borderBottom: `2px solid ${accentHex}99`,
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: "scale(0.5625, 0.563)",
            transformOrigin: "top left",
          }}
        >
          {render16x9Media(false)}
        </div>

        {/* Optional 12-frame << REW VHS Scanline Transition */}
        {inRewind ? (
          <VhsRewindOverlay
            localFrame={rewLocalFrame}
            durationFrames={rew.durationFrames}
            label={rew.label}
          />
        ) : null}
      </div>

      {/* 4. UNDER-FRAME FUNNEL STRIP (y = 1295, visually centered & safely clear of right 140px rail) */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          width: 780,
          transform: "translateX(-50%)",
          top: 1295,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 24px",
            borderRadius: 999,
            background: "rgba(9, 12, 18, 0.82)",
            border: `1.5px solid ${accentHex}99`,
            boxShadow: `0 10px 28px rgba(0,0,0,0.65), 0 0 20px ${accentHex}28`,
          }}
        >
          <span
            style={{
              width: 0,
              height: 0,
              borderTop: "7px solid transparent",
              borderBottom: "7px solid transparent",
              borderLeft: `12px solid ${accentHex}`,
              opacity: funnelPulse,
            }}
          />
          <span
            style={{
              fontFamily: "Montserrat, Inter, sans-serif",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.05em",
              color: "#F8FAFC",
              whiteSpace: "nowrap",
            }}
          >
            {props.funnelStripText}
          </span>
        </div>
      </div>

      {/* 5. END-CARD CTA OVERLAY (last 150 frames / 5.0s) */}
      <Sequence from={ctaStart} durationInFrames={props.cta.durationFrames}>
        <LoreEndCardCTA {...props.cta} channelLabel={props.channelMark} />
      </Sequence>
    </AbsoluteFill>
  );
};
