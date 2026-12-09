import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  DoomMaskMacroRig,
  DoomVsThanosClimaxSilhouette,
  GauntletShatterMacro,
  IvoryKingsMonolithRig,
  ProceduralCollidingEarth,
  TactileTriggerMacro,
} from "../explainer25d/ProceduralBackgrounds";
import type { ProceduralSceneId } from "../types";

export interface ProceduralCueSceneProps {
  sceneId?: ProceduralSceneId;
  mode?: "full_916" | "split_top" | "card";
}

interface SceneBackdropPalette {
  topBg: string;
  midBg: string;
  bottomBg: string;
  radialCore: string;
  radialMid: string;
  particleColor: string;
  needsStormBg: boolean;
  scale: number;
}

const SCENE_BACKDROPS: Record<ProceduralSceneId, SceneBackdropPalette> = {
  doom_macro: {
    topBg: "#16060D",
    midBg: "#2E0914",
    bottomBg: "#0B0509",
    radialCore: "rgba(190, 24, 60, 0.56)",
    radialMid: "rgba(90, 10, 20, 0.36)",
    particleColor: "#FB7185",
    needsStormBg: true,
    scale: 1.16,
  },
  colliding_earth: {
    topBg: "#18070E",
    midBg: "#330B18",
    bottomBg: "#0B060B",
    radialCore: "rgba(225, 29, 72, 0.52)",
    radialMid: "rgba(127, 29, 29, 0.34)",
    particleColor: "#FDA4AF",
    needsStormBg: true,
    scale: 1.18,
  },
  trigger_macro: {
    topBg: "#15070C",
    midBg: "#2B0913",
    bottomBg: "#0B060A",
    radialCore: "rgba(220, 38, 38, 0.52)",
    radialMid: "rgba(127, 29, 29, 0.34)",
    particleColor: "#FCA5A5",
    needsStormBg: true,
    scale: 1.16,
  },
  gauntlet_shatter: {
    topBg: "#180A0D",
    midBg: "#2D120D",
    bottomBg: "#0D070A",
    radialCore: "rgba(245, 158, 11, 0.38)",
    radialMid: "rgba(153, 27, 27, 0.34)",
    particleColor: "#FDE68A",
    needsStormBg: false,
    scale: 1.18,
  },
  doom_vs_thanos: {
    topBg: "#120A18",
    midBg: "#25111B",
    bottomBg: "#0B0710",
    radialCore: "rgba(234, 88, 12, 0.44)",
    radialMid: "rgba(126, 34, 206, 0.3)",
    particleColor: "#FDBA74",
    needsStormBg: false,
    scale: 1.14,
  },
  battleworld_throne: {
    topBg: "#F8FAFC",
    midBg: "#E2E8F0",
    bottomBg: "#94A3B8",
    radialCore: "rgba(16, 185, 129, 0.24)",
    radialMid: "rgba(248, 250, 252, 0.65)",
    particleColor: "#10B981",
    needsStormBg: false,
    scale: 1.16,
  },
  ivory_monoliths: {
    topBg: "#F5F3FF",
    midBg: "#5B21B6",
    bottomBg: "#130B2B",
    radialCore: "rgba(192, 132, 252, 0.48)",
    radialMid: "rgba(91, 33, 182, 0.38)",
    particleColor: "#E9D5FF",
    needsStormBg: false,
    scale: 1.16,
  },
};

const AMBIENT_PARTICLES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  xNorm: ((i * 73 + 19) % 96) / 100 + 0.02,
  yNorm: ((i * 41 + 11) % 94) / 100 + 0.03,
  radius: 1.6 + (i % 4) * 0.95,
  speedY: 0.45 + (i % 5) * 0.22,
  swayAmp: 8 + (i % 4) * 5,
  phase: i * 0.67,
  baseOpacity: 0.18 + (i % 5) * 0.08,
}));

const renderSceneInner = (
  sceneId: ProceduralSceneId,
  progress: number,
  includeStormBg = true
): React.ReactNode => {
  switch (sceneId) {
    case "doom_macro":
      return (
        <>
          {includeStormBg && <CrimsonStormCloudsBG intensity={0.85} />}
          <DoomMaskMacroRig eyeIgniteProgress={Math.min(1, 0.25 + progress * 0.9)} rimColor="#F43F5E" />
        </>
      );
    case "colliding_earth":
      return (
        <>
          {includeStormBg && <CrimsonStormCloudsBG intensity={0.72} />}
          <ProceduralCollidingEarth x={960} y={540} radius={340} descentProgress={progress} theme="crimson" />
        </>
      );
    case "trigger_macro":
      return (
        <>
          {includeStormBg && <CrimsonStormCloudsBG intensity={0.78} />}
          <TactileTriggerMacro thumbPressProgress={progress} tremorAmp={2.8 + progress * 2.4} />
        </>
      );
    case "gauntlet_shatter":
      return <GauntletShatterMacro shatterProgress={progress} skyFlash={progress > 0.65 ? 0.28 : 0} />;
    case "doom_vs_thanos":
      return <DoomVsThanosClimaxSilhouette progress={progress} />;
    case "battleworld_throne":
      return <BattleworldThroneSilhouette strangePresent emeraldFlare={0.6 + 0.4 * progress} />;
    case "ivory_monoliths":
      return <IvoryKingsMonolithRig shatterProgress={progress} />;
  }
};

/**
 * Bridges `ProceduralBackgrounds.tsx` 1920x1080 SVG rigs cleanly into 9:16 Daily Reels:
 *  - `split_top`: `1080x960` top panel using `xMidYMid slice` centered on the hero at `x=960`.
 *  - `full_916`: `1080x1920` faceless portrait canvas with a full-bleed radial atmospheric
 *    backdrop, ambient particles, scaled hero rig (`1.14x–1.18x`), and smooth vertical feathering
 *    so character cloaks/torsos dissolve organically with zero letterbox bars or hard cut-offs.
 */
export const ProceduralCueScene: React.FC<ProceduralCueSceneProps> = ({
  sceneId = "doom_macro",
  mode = "full_916",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames, width, height } = useVideoConfig();

  const safeDur = Math.max(2, durationInFrames);
  const progress = interpolate(frame, [0, safeDur - 1], [0.05, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const backdrop = SCENE_BACKDROPS[sceneId];

  if (mode === "split_top" || mode === "card") {
    return (
      <AbsoluteFill style={{ backgroundColor: backdrop.bottomBg, overflow: "hidden" }}>
        <svg
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          {renderSceneInner(sceneId, progress, true)}
        </svg>
      </AbsoluteFill>
    );
  }

  const gentleDriftY = interpolate(frame, [0, safeDur - 1], [-14, 14], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const featherMask = backdrop.needsStormBg
    ? "linear-gradient(180deg, #000 0%, #000 68%, transparent 100%)"
    : "linear-gradient(180deg, transparent 0%, #000 15%, #000 70%, transparent 100%)";

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${backdrop.topBg} 0%, ${backdrop.midBg} 48%, ${backdrop.bottomBg} 100%)`,
        overflow: "hidden",
      }}
    >
      {/* Full-bleed 1080x1920 scene-matched radial atmospheric glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 92% 62% at 50% 48%, ${backdrop.radialCore} 0%, ${backdrop.radialMid} 46%, transparent 82%)`,
          pointerEvents: "none",
        }}
      />

      {/* Full-bleed atmospheric cloud strata for 9:16 storm scenes */}
      {backdrop.needsStormBg && (
        <svg
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            opacity: 0.88,
          }}
        >
          <CrimsonStormCloudsBG intensity={0.85} />
        </svg>
      )}

      {/* Full-bleed deterministic ambient particles across 1080x1920 */}
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          display: "block",
          pointerEvents: "none",
        }}
      >
        {AMBIENT_PARTICLES.map((p) => {
          const cy = ((p.yNorm * height - frame * p.speedY) % height + height) % height;
          const cx = p.xNorm * width + Math.sin(frame * 0.035 + p.phase) * p.swayAmp;
          const twinkle = 0.65 + 0.35 * Math.sin(frame * 0.09 + p.phase);
          return (
            <circle
              key={p.id}
              cx={cx.toFixed(1)}
              cy={cy.toFixed(1)}
              r={p.radius}
              fill={backdrop.particleColor}
              opacity={(p.baseOpacity * twinkle).toFixed(3)}
            />
          );
        })}
      </svg>

      {/* Scaled & centered 1080x1080 hero rig with smooth vertical feather mask */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: "50%",
          height: 1080,
          transform: `translateY(calc(-50% + ${gentleDriftY.toFixed(1)}px)) scale(${backdrop.scale})`,
          transformOrigin: "center center",
          maskImage: featherMask,
          WebkitMaskImage: featherMask,
          pointerEvents: "none",
        }}
      >
        <svg
          viewBox="420 0 1080 1080"
          preserveAspectRatio="xMidYMid meet"
          style={{ width: "100%", height: "100%", display: "block" }}
        >
          {renderSceneInner(sceneId, progress, !backdrop.needsStormBg)}
        </svg>
      </div>
    </AbsoluteFill>
  );
};
