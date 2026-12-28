import React, { useEffect, useId, useState } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import {
  AbsoluteFill,
  Audio,
  Easing,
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
import { resolveMediaSrc } from "../../explainer25d/IllustratedBeatStage";
import { AmbientWorldFX } from "../../explainer25d/puppets/AmbientWorldFX";
import {
  NoirKineticReadout,
  computeWhipCutTransform,
} from "../../explainer25d/puppets/NoirMotionDirector";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import {
  NOIR_INK_CONTOUR,
  NoirGrainBoilOverlay,
  NoirRimVignette,
  computeDepthPlaneOffset,
  computeImpactShake,
  computeSnapPunch,
} from "../../explainer25d/puppets/noirMotionV2";
import {
  NoirCaptionScrim,
  NoirComicSplitPanel,
  NoirImpactFlash,
  computeDynamicLightVector,
  sampleAudioEnergy,
} from "../../explainer25d/puppets/noirShotKit";
import { loadStudioFonts } from "../../theme/palettes";
import { LoreEndCardCTA } from "../LoreEndCardCTA";
import {
  DoctorDoomCast,
  MetallicSpiderManCast,
  StasisPodHero,
} from "../doomsdayExplained/DoomsdayExplainedCast";
import { GothicVaultBackdrop } from "../spiderman1127Short/SpiderMan1127Sets";
import {
  CleanVerticalBugleSkyline,
  CrimsonClueBracket,
  CurvedCrackedSpiderMask,
  MechanicalWristRig,
  OrganicWristRig,
  Part1RewindVHSOverlay,
  Pod01ObsidianChamber,
} from "./TobeyPart2Rigs";
import {
  TOBEY_PART2_AUDIO_ENERGY,
  TOBEY_PART2_CAPTIONS,
  TOBEY_PART2_CTA_FRAMES,
  TOBEY_PART2_CTA_START,
  TOBEY_PART2_FPS,
  TOBEY_PART2_SFX_CUES,
  TOBEY_PART2_SHOTS,
  TOBEY_PART2_STANDALONE_END,
  type TobeyPart2CaptionChunk,
  type TobeyPart2Shot,
} from "./timelineData";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const LIGHT_HEX = {
  amber: "#FFAE42",
  cyan: "#38E8FF",
  emerald: "#2EE59D",
  electricBlue: "#3B82FF",
  crimson: "#FF3355",
} as const;

export const tobeyPart2VerticalShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(TOBEY_PART2_FPS),
  includeEndCard: z.boolean().default(false),
  ctaStartFrame: z.number().int().positive().default(TOBEY_PART2_CTA_START),
  ctaDurationFrames: z.number().int().min(30).max(300).default(TOBEY_PART2_CTA_FRAMES),
  audioSrc: z.string().default("audio/tobey_part2_short/tobey_part2_short_master_vo.wav"),
  bgmSrc: z.string().default("audio/tobey_part2_short/bgm_dynamic_master.wav"),
  bgmVolume: z.number().min(0).max(1).default(0.46),
  watermarkText: z.string().default(DEFAULT_WATERMARK),
  watermarkOpacity: z.number().min(0.1).max(0.8).default(0.36),
  ctaHeadline: z.string().default("WATCH THE FULL STORY"),
  ctaSubtitle: z.string().default("AVENGERS: DOOMSDAY EXPLAINED"),
  ctaAccentColor: z.string().default("#2EE59D"),
});

export type TobeyPart2VerticalShortProps = z.infer<typeof tobeyPart2VerticalShortSchema>;

export const TOBEY_PART2_DEFAULT_PROPS: TobeyPart2VerticalShortProps = {
  fps: TOBEY_PART2_FPS,
  includeEndCard: false,
  ctaStartFrame: TOBEY_PART2_CTA_START,
  ctaDurationFrames: TOBEY_PART2_CTA_FRAMES,
  audioSrc: "audio/tobey_part2_short/tobey_part2_short_master_vo.wav",
  bgmSrc: "audio/tobey_part2_short/bgm_dynamic_master.wav",
  bgmVolume: 0.46,
  watermarkText: DEFAULT_WATERMARK,
  watermarkOpacity: 0.36,
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "AVENGERS: DOOMSDAY EXPLAINED",
  ctaAccentColor: "#2EE59D",
};

export const calculateTobeyPart2Metadata: CalculateMetadataFunction<
  TobeyPart2VerticalShortProps
> = ({ props }) => {
  const fps = props.fps || TOBEY_PART2_FPS;
  const totalFrames = props.includeEndCard
    ? props.ctaStartFrame + props.ctaDurationFrames
    : TOBEY_PART2_STANDALONE_END;
  return {
    fps,
    durationInFrames: totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

/* ============================================================================
 * 1. WORD-LOCKED UPPERCASE KINETIC CAPTION BAR (y = 1360, x <= 896 < 910)
 * ============================================================================ */

const TobeyPart2CaptionBar: React.FC<{
  phrase: TobeyPart2CaptionChunk;
  hasImmediateFollower: boolean;
  frame: number;
  fps: number;
}> = ({ phrase, hasImmediateFollower, frame, fps }) => {
  const localF = Math.max(0, frame - phrase.startFrame);
  const totalSpan = Math.max(1, phrase.endFrame - phrase.startFrame);
  const pop = spring({
    frame: localF,
    fps,
    config: { damping: 18, stiffness: 270, mass: 0.7 },
    durationInFrames: 6,
  });
  const fadeOut = hasImmediateFollower
    ? 1
    : interpolate(localF, [Math.max(0, totalSpan - 3), totalSpan], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
  const activeIdx = Math.min(
    phrase.words.length - 1,
    Math.floor((localF / totalSpan) * phrase.words.length),
  );
  const yPos = phrase.y ?? 1360;

  return (
    <div
      style={{
        position: "absolute",
        left: 36,
        width: 860,
        top: yPos,
        transform: `translateY(-50%) scale(${(0.92 + 0.08 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 24,
        rowGap: 6,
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
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.04,
              letterSpacing: "0.015em",
              textTransform: "uppercase",
              color,
              WebkitTextStroke: "10px #0B0810",
              paintOrder: "stroke fill",
              textShadow: isAccent
                ? `0 10px 24px rgba(7, 8, 13, 0.94), 0 0 26px ${phrase.accentColor}88`
                : "0 10px 24px rgba(7, 8, 13, 0.94), 0 5px 0 #0B0810",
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

/* ============================================================================
 * 2. SHARED HELPER: FOREGROUND 1.30x GIRDER FRAMING
 * ============================================================================ */

const ForegroundGirderCorners: React.FC<{
  offsetX: number;
  offsetY: number;
  opacity?: number;
}> = ({ offsetX, offsetY, opacity = 0.86 }) => (
  <g transform={`translate(${offsetX.toFixed(1)} ${offsetY.toFixed(1)})`} opacity={opacity}>
    <polygon points="-240,-200 112,-200 -28,620 -240,860" fill="#04050A" />
    <polygon points="1320,2140 1320,1240 990,1520 960,2140" fill="#04050A" />
  </g>
);

const VaultForegroundChains: React.FC<{
  globalFrame: number;
  offsetX: number;
  offsetY: number;
}> = ({ globalFrame, offsetX, offsetY }) => (
  <g transform={`translate(${offsetX.toFixed(1)} ${offsetY.toFixed(1)})`} opacity={0.88}>
    {[86, 845].map((cx, idx) => {
      const sway = Math.sin(globalFrame * 0.055 + idx * 1.6) * 10;
      return (
        <g key={cx} transform={`translate(${cx} -120) rotate(${(sway * 0.28).toFixed(2)})`}>
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={1380}
            stroke="#030607"
            strokeWidth={24}
            strokeDasharray="46 18"
            strokeLinecap="round"
          />
          <line
            x1={6}
            y1={0}
            x2={6}
            y2={1380}
            stroke="#2EE59D"
            strokeWidth={4}
            strokeDasharray="46 18"
            opacity={0.48}
          />
        </g>
      );
    })}
  </g>
);

/* ============================================================================
 * 3. 24-SHOT PURE-CODE SVG SCENE RENDERER (1080x1920 NATIVE)
 * ============================================================================ */

const TobeyPart2ShotScene: React.FC<{
  shot: TobeyPart2Shot;
  energyPulse: number;
}> = ({ shot, energyPulse }) => {
  const uid = sanitizeId(useId());
  const localFrame = useCurrentFrame();
  const globalFrame = shot.startFrame + localFrame;
  const dur = Math.max(1, shot.durationFrames - 1);
  const progress = interpolate(localFrame, [0, dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  const camScale = interpolate(progress, [0, 1], [shot.scaleFrom, shot.scaleTo]);
  const camX = interpolate(progress, [0, 1], [shot.panXFrom, shot.panXTo]);
  const camY = interpolate(progress, [0, 1], [shot.panYFrom, shot.panYTo]);
  const shake =
    shot.impactFrame !== null
      ? computeImpactShake(localFrame, shot.impactFrame, {
          intensityPx: 13,
          durationFrames: 5,
          maxRotateDeg: 0.85,
        })
      : { x: 0, y: 0, rotateDeg: 0 };
  const punch =
    shot.flashFrame !== null
      ? computeSnapPunch(localFrame, shot.flashFrame, {
          peakScale: 1.07,
          durationFrames: 12,
          hitFrames: 4,
        })
      : { scale: 1, panX: 0, panY: 0, progress: 0, active: false };

  const whipCss = computeWhipCutTransform(
    localFrame,
    shot.whipDir,
    shot.shotType === "split_2" ? 0.35 : 1,
  );
  const lightAccent = LIGHT_HEX[shot.lightTone];
  const fgOffset = computeDepthPlaneOffset(camX, camY, "foreground");

  const lightCyan = computeDynamicLightVector(
    { x: 140, y: 340, tone: "cyan", intensity: 1.1 },
    455,
    720,
  );
  const lightAmber = computeDynamicLightVector(
    { x: 820, y: 360, tone: "amber", intensity: 1.05 },
    455,
    720,
  );
  const lightEmerald = computeDynamicLightVector(
    { x: 455, y: 260, tone: "emerald", intensity: 1 + energyPulse * 0.25 },
    455,
    720,
  );

  const renderContent = (): React.ReactNode => {
    switch (shot.id) {
      /* === BEAT 1: "Tobey Maguire doesn't need web-shooters..." === */
      case "p01_wrist_hook_macro": {
        const recoil = interpolate(localFrame, [0, 3, 14], [0, -8, -1.5], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const eject = interpolate(localFrame, [0, 12], [0.42, 0.96], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p01-bg-${uid}`} cx="44%" cy="42%" r="64%">
                <stop offset="0%" stopColor="#1B3A5C" />
                <stop offset="48%" stopColor="#0A1322" />
                <stop offset="100%" stopColor="#04070D" />
              </radialGradient>
              <radialGradient id={`p01-rim-${uid}`} cx="48%" cy="44%" r="36%">
                <stop offset="0%" stopColor="#38E8FF" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#04070D" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p01-bg-${uid})`} />
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p01-rim-${uid})`} />
            <g opacity={0.32}>
              <CurvedCrackedSpiderMask
                frame={globalFrame}
                x={510}
                y={605}
                scale={0.86}
                crackIntensity={0.62}
                emeraldSplit={0.22}
                rotationDeg={-6}
              />
            </g>
            <MechanicalWristRig
              frame={globalFrame}
              x={495}
              y={815}
              scale={1.06}
              rotationDeg={-15}
              recoilDeg={recoil}
              ejectProgress={eject}
              showTarget={true}
              targetPulse={1.15}
            />
            <ForegroundGirderCorners offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );
      }

      case "p02_armored_why_ots":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <CleanVerticalBugleSkyline frame={globalFrame} cameraX={camX} cameraY={camY} showGliders={true} />
            <g transform={`translate(${(fgOffset.x - 8).toFixed(1)} 0)`}>
              <MetallicSpiderManCast
                frame={globalFrame}
                x={300}
                y={845}
                scale={1.46}
                metallic={true}
                pose="block"
                commBlink={true}
                light={lightCyan}
              />
            </g>
            <NoirKineticReadout
              x={92}
              y={330}
              width={740}
              kicker="HARDWARE ANOMALY"
              headline="WEB-SHOOTERS?"
              subline="EARTH-96283 NEVER NEEDED THEM"
              accent="#38E8FF"
              localFrame={localFrame}
            />
          </svg>
        );

      case "p03_wearing_them_macro":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p03-bg-${uid}`} cx="44%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#4A0B18" />
                <stop offset="50%" stopColor="#120814" />
                <stop offset="100%" stopColor="#04050B" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p03-bg-${uid})`} />
            <MechanicalWristRig
              frame={globalFrame}
              x={475}
              y={765}
              scale={1.34}
              rotationDeg={-9}
              recoilDeg={-3}
              ejectProgress={0.58}
              showTarget={true}
              targetPulse={1.35}
            />
            <ForegroundGirderCorners offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );

      /* === BEAT 2: Organic vs Mechanical Comic Split === */
      case "p04_organic_vs_mech_split": {
        const topPanel = (
          <g>
            <defs>
              <linearGradient id={`p04-t-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2A1214" />
                <stop offset="62%" stopColor="#1A0C12" />
                <stop offset="100%" stopColor="#09060A" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={1380} fill={`url(#p04-t-${uid})`} />
            <OrganicWristRig
              frame={globalFrame}
              x={455}
              y={540}
              scale={0.94}
              rotationDeg={-10}
              ejectProgress={0.92}
              snapFailed={false}
            />
            <text
              x={64}
              y={322}
              fill="#FFAE42"
              fontFamily="JetBrainsMono, 'Courier New', monospace"
              fontSize={24}
              fontWeight={800}
              letterSpacing={2.6}
            >
              ORGANIC // EARTH-96283
            </text>
          </g>
        );
        const bottomPanel = (
          <g>
            <defs>
              <linearGradient id={`p04-b-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#0C223A" />
                <stop offset="62%" stopColor="#081222" />
                <stop offset="100%" stopColor="#04070D" />
              </linearGradient>
            </defs>
            <rect x={-220} y={620} width={1520} height={1540} fill={`url(#p04-b-${uid})`} />
            <MechanicalWristRig
              frame={globalFrame}
              x={465}
              y={1045}
              scale={0.94}
              rotationDeg={-10}
              ejectProgress={0.94}
              showTarget={false}
            />
            <text
              x={64}
              y={1210}
              fill="#38E8FF"
              fontFamily="JetBrainsMono, 'Courier New', monospace"
              fontSize={24}
              fontWeight={800}
              letterSpacing={2.6}
            >
              MECHANICAL // EARTH-1127
            </text>
          </g>
        );
        return (
          <NoirComicSplitPanel
            topPanel={topPanel}
            bottomPanel={bottomPanel}
            splitLeftY={790}
            splitRightY={680}
            gutterWidth={26}
            accentColor="#FFAE42"
            frame={globalFrame}
          />
        );
      }

      case "p05_canister_bolt_macro": {
        const recoil = interpolate(localFrame, [34, 38, 48], [0, -10, -2], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p05-bg-${uid}`} cx="48%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#163E5B" />
                <stop offset="56%" stopColor="#08121E" />
                <stop offset="100%" stopColor="#03060B" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p05-bg-${uid})`} />
            <MechanicalWristRig
              frame={globalFrame}
              x={510}
              y={765}
              scale={1.52}
              rotationDeg={-5}
              recoilDeg={recoil}
              ejectProgress={0.95}
              showTarget={true}
              targetPulse={1.25}
            />
            <ForegroundGirderCorners offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );
      }

      case "p06_wrists_hud_lock":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <CleanVerticalBugleSkyline frame={globalFrame} cameraX={camX} cameraY={camY} showGliders={false} />
            <g opacity={0.78}>
              <MechanicalWristRig
                frame={globalFrame}
                x={495}
                y={885}
                scale={0.96}
                rotationDeg={-18}
                ejectProgress={0.86}
                showTarget={true}
              />
            </g>
            <NoirKineticReadout
              x={74}
              y={400}
              width={760}
              kicker="WRIST HARDWARE DETECTED"
              headline="STEEL CANISTERS"
              subline="BOLTED OVER ORGANIC SUIT"
              accent="#38E8FF"
              localFrame={localFrame}
            />
          </svg>
        );

      /* === BEAT 3: Weekly Bugle Callback + Armored Action === */
      case "p07_weekly_bugle_low":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <CleanVerticalBugleSkyline
              frame={globalFrame}
              cameraX={camX}
              cameraY={camY}
              marqueeFocus={true}
              showGliders={true}
            />
            <g opacity={0.82}>
              <NoirPlanetEarth
                variant="1127"
                cx={740}
                cy={365}
                radius={110}
                frame={globalFrame}
                fractureProgress={0.9}
                energyPulse={energyPulse}
                rotationSpeed={-0.35}
              />
            </g>
            <NoirKineticReadout
              x={76}
              y={960}
              width={750}
              kicker="SKYLINE CALLBACK"
              headline="EARTH-1127"
              subline="NOT DAILY BUGLE // CONFIRMED"
              accent="#FFAE42"
              localFrame={localFrame}
            />
          </svg>
        );

      case "p08_mech_webs_action":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <CleanVerticalBugleSkyline frame={globalFrame} cameraX={camX} cameraY={camY} showGliders={true} />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={455}
              y={740}
              scale={1.32}
              metallic={true}
              pose="web_shoot"
              commBlink={true}
              light={lightCyan}
            />
            <g opacity={0.44}>
              <MechanicalWristRig
                frame={globalFrame}
                x={245}
                y={1045}
                scale={0.62}
                rotationDeg={-24}
                ejectProgress={1}
                showTarget={false}
              />
            </g>
          </svg>
        );

      /* === BEAT 4: Trauma Shutoff & Imposter Half-Shadow === */
      case "p09_trauma_mask_cu":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p09-bg-${uid}`} cx="44%" cy="38%" r="64%">
                <stop offset="0%" stopColor="#4C0A14" />
                <stop offset="56%" stopColor="#14070C" />
                <stop offset="100%" stopColor="#040409" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p09-bg-${uid})`} />
            {/* Faint background organic web-failure silhouette symbolizing trauma */}
            <g opacity={0.34 + 0.14 * Math.sin(globalFrame * 0.25)}>
              <OrganicWristRig
                frame={globalFrame}
                x={445}
                y={1030}
                scale={0.96}
                rotationDeg={-14}
                ejectProgress={0.8}
                snapFailed={true}
              />
            </g>
            <CurvedCrackedSpiderMask
              frame={globalFrame}
              x={445}
              y={650}
              scale={1.06}
              crackIntensity={0.9}
              emeraldSplit={0.15}
              gazeShift={-0.35}
              rotationDeg={-3}
            />
            <ForegroundGirderCorners offsetX={fgOffset.x} offsetY={fgOffset.y} opacity={0.78} />
          </svg>
        );

      case "p10_organic_shutoff": {
        const failSnap = interpolate(localFrame, [0, 12], [0.95, 0.48], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p10-bg-${uid}`} cx="46%" cy="44%" r="60%">
                <stop offset="0%" stopColor="#3B1A0D" />
                <stop offset="55%" stopColor="#140A0B" />
                <stop offset="100%" stopColor="#050408" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p10-bg-${uid})`} />
            <OrganicWristRig
              frame={globalFrame}
              x={455}
              y={765}
              scale={1.18}
              rotationDeg={-8}
              ejectProgress={failSnap}
              snapFailed={true}
            />
            <NoirKineticReadout
              x={78}
              y={1010}
              width={750}
              kicker="BIOLOGICAL FAILURE"
              headline="ORGANIC SHUTOFF"
              subline="POWERS // UNRESPONSIVE"
              accent="#FFAE42"
              localFrame={localFrame}
              strikethrough={true}
            />
          </svg>
        );
      }

      case "p11_imposter_half_shadow": {
        const gaze = interpolate(localFrame, [0, 26, 48], [-0.45, 0.35, 0.45], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p11-bg-${uid}`} cx="50%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#083B30" />
                <stop offset="54%" stopColor="#081418" />
                <stop offset="100%" stopColor="#030509" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p11-bg-${uid})`} />
            <CurvedCrackedSpiderMask
              frame={globalFrame}
              x={455}
              y={635}
              scale={1.0}
              crackIntensity={0.55}
              emeraldSplit={0.85}
              gazeShift={gaze}
              rotationDeg={2}
            />
            <NoirKineticReadout
              x={80}
              y={1000}
              width={750}
              kicker="IDENTITY: STATUS"
              headline="UNVERIFIED"
              subline="ARMORED SUIT // NOT 96283"
              accent="#2EE59D"
              localFrame={localFrame}
            />
          </svg>
        );
      }

      case "p12_not_peter_contrast": {
        const topPanel = (
          <g>
            <rect x={-220} y={-220} width={1520} height={1280} fill="#14182C" />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={445}
              y={525}
              scale={1.14}
              metallic={false}
              pose="block"
              light={lightAmber}
            />
          </g>
        );
        const bottomPanel = (
          <g>
            <rect x={-220} y={640} width={1520} height={1500} fill="#081422" />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={465}
              y={1010}
              scale={1.16}
              metallic={true}
              pose="block"
              commBlink={true}
              light={lightCyan}
            />
          </g>
        );
        return (
          <NoirComicSplitPanel
            topPanel={topPanel}
            bottomPanel={bottomPanel}
            splitLeftY={780}
            splitRightY={660}
            gutterWidth={26}
            accentColor="#38E8FF"
            frame={globalFrame}
          />
        );
      }

      /* === BEAT 5: Silence Drop #1 + Doom's Vault & Specimen #02 === */
      case "p13_doom_silence_drop": {
        const eyeLead = interpolate(localFrame, [0, 3, 28], [0, 1, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const slitSquint = interpolate(localFrame, [10, 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p13-bg-${uid}`} cx="44%" cy="44%" r="48%">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.34 + slitSquint * 0.16} />
                <stop offset="100%" stopColor="#020505" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill="#020505" />
            <rect width={1080} height={1920} fill={`url(#p13-bg-${uid})`} />
            <DoctorDoomCast
              frame={globalFrame}
              x={455}
              y={1145}
              scale={2.02}
              mode="masked"
              pose="menace"
              light={lightEmerald}
              gazeX={eyeLead * -4.2}
              gazeY={eyeLead * -1}
              eyeFlare={1.3 + eyeLead * 0.55}
              triggerFrame={shot.startFrame}
            />
            <g transform="translate(455 854)" opacity={0.48 + slitSquint * 0.48}>
              <ellipse cx={-89} cy={2} rx={24 + slitSquint * 12} ry={Math.max(2.2, 5.4 - slitSquint * 2.8)} fill="#A7F3D0" />
              <ellipse cx={89} cy={2} rx={24 + slitSquint * 12} ry={Math.max(2.2, 5.4 - slitSquint * 2.8)} fill="#A7F3D0" />
            </g>
          </svg>
        );
      }

      case "p14_vault_arch_entry":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <g opacity={0.55}>
              <StasisPodHero frame={globalFrame} hero="strange" x={165} y={840} scale={0.78} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="wolverine" x={755} y={840} scale={0.78} accent="#10B981" />
            </g>
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={820} scale={1.32} accent="#2EE59D" />
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );

      case "p15_doom_collector_34":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={true} />
            <g opacity={0.44}>
              <StasisPodHero frame={globalFrame} hero="spider_man" x={710} y={780} scale={0.96} accent="#2EE59D" />
            </g>
            <DoctorDoomCast
              frame={globalFrame}
              x={380}
              y={880}
              scale={1.34}
              mode="masked"
              pose="menace"
              light={lightEmerald}
              eyeFlare={1.25}
              triggerFrame={shot.startFrame}
            />
          </svg>
        );

      case "p16_cataloging_hud":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <g opacity={0.62}>
              <StasisPodHero frame={globalFrame} hero="strange" x={165} y={900} scale={0.72} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="wolverine" x={755} y={900} scale={0.72} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={880} scale={1.16} accent="#2EE59D" />
            </g>
            <NoirKineticReadout
              x={84}
              y={380}
              width={740}
              kicker="LATVERIA STASIS ARCHIVE"
              headline="CATALOGING SPECIMENS"
              subline="INDEX ACTIVE // 3 PODS LOGGED"
              accent="#2EE59D"
              localFrame={localFrame}
            />
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );

      case "p17_specimen_02_reveal":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={true} />
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={840} scale={1.34} accent="#2EE59D" />
          </svg>
        );

      case "p18_specimen_02_scan":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={955} scale={1.06} accent="#2EE59D" />
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
            <NoirKineticReadout
              x={120}
              y={420}
              width={660}
              kicker="SPECIMEN #02 // LOCKED"
              headline="SPECIMEN #02"
              subline="PETER PARKER (96283)"
              accent="#2EE59D"
              localFrame={localFrame}
            />
          </svg>
        );

      /* === BEAT 6: Silence Drop #2 + Pod #01 Obsidian Reveal === */
      case "p19_terrifying_question":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <DoctorDoomCast
              frame={globalFrame}
              x={510}
              y={960}
              scale={1.82}
              mode="masked"
              pose="menace"
              light={lightEmerald}
              gazeX={-3.8}
              eyeFlare={1.38}
              triggerFrame={shot.startFrame}
            />
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
          </svg>
        );

      case "p20_pod_01_dark_pan":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={true} />
            <Pod01ObsidianChamber
              frame={globalFrame}
              x={455}
              y={760}
              scale={1.22}
              fogOpacity={0.9}
              pulse={1.0 + energyPulse * 0.25}
            />
          </svg>
        );

      case "p21_pod_01_redacted":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p21-bg-${uid}`} cx="44%" cy="44%" r="58%">
                <stop offset="0%" stopColor="#3B0B14" />
                <stop offset="56%" stopColor="#081316" />
                <stop offset="100%" stopColor="#020506" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p21-bg-${uid})`} />
            <Pod01ObsidianChamber
              frame={globalFrame}
              x={455}
              y={695}
              scale={1.08}
              fogOpacity={0.82}
              pulse={1.22}
            />
            <NoirKineticReadout
              x={84}
              y={1040}
              width={740}
              kicker="VAULT RECORD SEALED"
              headline="POD #01 // REDACTED"
              subline="OCCUPANT: CLASSIFIED"
              accent="#FF3355"
              localFrame={localFrame}
            />
          </svg>
        );

      /* === BEAT 7: Authentic Part 1 Vault Rewind + Twin Crimson Clue Brackets === */
      case "p22_part1_rewind_flash":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <g opacity={0.62}>
              <StasisPodHero frame={globalFrame} hero="strange" x={165} y={840} scale={0.78} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="wolverine" x={755} y={840} scale={0.78} accent="#10B981" />
            </g>
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={820} scale={1.34} accent="#2EE59D" />
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
            <Part1RewindVHSOverlay localFrame={localFrame} durationFrames={10} label="<< PART 1 REWIND" />
          </svg>
        );

      case "p23_silhouette_bracket":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            <g opacity={0.78}>
              <StasisPodHero frame={globalFrame} hero="strange" x={165} y={840} scale={0.78} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="wolverine" x={755} y={840} scale={0.78} accent="#10B981" />
            </g>
            <g opacity={0.76}>
              <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={820} scale={1.34} accent="#2EE59D" />
            </g>
            <VaultForegroundChains globalFrame={globalFrame} offsetX={fgOffset.x} offsetY={fgOffset.y} />
            <CrimsonClueBracket
              x={70}
              y={620}
              width={195}
              height={420}
              label="STRANGE?"
              localFrame={localFrame}
              leaderToX={176}
              leaderToY={520}
            />
            <CrimsonClueBracket
              x={660}
              y={620}
              width={190}
              height={420}
              label="WOLVERINE?"
              localFrame={Math.max(0, localFrame - 4)}
              leaderToX={748}
              leaderToY={520}
            />
          </svg>
        );

      case "p24_pod01_pulse_tail": {
        const pulseBeat = 0.86 + 0.36 * Math.sin(localFrame * 0.24);
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`p24-bg-${uid}`} cx="44%" cy="42%" r="58%">
                <stop offset="0%" stopColor="#093E33" />
                <stop offset="56%" stopColor="#041112" />
                <stop offset="100%" stopColor="#010304" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#p24-bg-${uid})`} />
            <Pod01ObsidianChamber
              frame={globalFrame}
              x={455}
              y={740}
              scale={1.32}
              fogOpacity={0.78}
              pulse={pulseBeat}
            />
            {/* Sharp subtle ink vignette edge */}
            <rect x={0} y={0} width={1080} height={1920} fill="none" stroke={NOIR_INK_CONTOUR} strokeWidth={24} opacity={0.55} />
          </svg>
        );
      }
    }
  };

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        transform: `translate(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px) rotate(${shake.rotateDeg.toFixed(2)}deg) scale(${(camScale * punch.scale).toFixed(4)})`,
        transformOrigin: `${shot.focalX}px ${shot.focalY}px`,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: whipCss,
          transformOrigin: `${shot.focalX}px ${shot.focalY}px`,
        }}
      >
        {renderContent()}
      </div>

      {/* Deterministic atmospheric micro-life */}
      <AmbientWorldFX
        layers={shot.fxLayers}
        width={1080}
        height={1920}
        frame={globalFrame}
        color={lightAccent}
        energyPulse={energyPulse}
        cameraX={camX}
        cameraY={camY}
        focusX={shot.focalX}
        focusY={shot.focalY}
      />

      {/* Directional chiaroscuro rim vignette */}
      <NoirRimVignette
        tone={shot.lightTone}
        rimSide={shot.focalX < 460 ? "left" : "right"}
        vignetteOpacity={shot.id === "p13_doom_silence_drop" || shot.id === "p24_pod01_pulse_tail" ? 0.84 : 0.64}
        rimOpacity={0.28 + energyPulse * 0.14}
      />

      {/* Stepped ~12fps subtle film grain */}
      <NoirGrainBoilOverlay frame={globalFrame} opacity={0.045} />

      {/* Flash-safe inline <= 2f impact starburst */}
      {shot.flashFrame !== null && (
        <NoirImpactFlash
          frame={localFrame}
          triggerFrame={shot.flashFrame}
          durationFrames={2}
          cx={shot.focalX}
          cy={shot.focalY}
          color={lightAccent}
          opacity={0.78}
        />
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 4. MAIN 9:16 v3.0 NOIR SHORT COMPOSITION (STANDALONE DEFAULT: includeEndCard=false)
 * ============================================================================ */

export const TobeyPart2VerticalShort: React.FC<TobeyPart2VerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load TobeyPart2VerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const totalFrames = props.includeEndCard
    ? props.ctaStartFrame + props.ctaDurationFrames
    : TOBEY_PART2_STANDALONE_END;
  const isCtaActive = props.includeEndCard && frame >= props.ctaStartFrame;
  const energySample = sampleAudioEnergy(TOBEY_PART2_AUDIO_ENERGY, frame);
  const energyPulse = Math.max(energySample.rms, energySample.bass);

  const activeCaptionIndex = TOBEY_PART2_CAPTIONS.findIndex(
    (c) => frame >= c.startFrame && frame < c.endFrame,
  );
  const activeCaption = activeCaptionIndex >= 0 ? TOBEY_PART2_CAPTIONS[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < TOBEY_PART2_CAPTIONS.length
      ? TOBEY_PART2_CAPTIONS[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(
    activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070D", overflow: "hidden" }}>
      {/* Pre-mastered narration VO (-14.1 LUFS / -1.1 dBTP) */}
      {props.audioSrc.trim().length > 0 && (
        <Audio src={resolveMediaSrc(props.audioSrc)} volume={1.0} />
      )}

      {/* Dynamic BGM with dual silence drops (f666..f712 and f1084..f1151), sharp f0..10 in & f1416..1424 out */}
      {props.bgmSrc.trim().length > 0 && (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const minMult = 0.02 / Math.max(0.02, props.bgmVolume);
            const fadeIn = interpolate(f, [0, 10], [0.25 * props.bgmVolume, props.bgmVolume], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const silenceDrop1 = interpolate(
              f,
              [661, 666, 709, 713],
              [1, minMult, minMult, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const silenceDrop2 = interpolate(
              f,
              [1079, 1084, 1147, 1152],
              [1, minMult, minMult, 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const fadeOut = interpolate(
              f,
              [Math.max(0, totalFrames - 8), totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return fadeIn * silenceDrop1 * silenceDrop2 * fadeOut;
          }}
        />
      )}

      {/* 30 beat-locked SFX cues (hard ceiling <= 0.50) */}
      {TOBEY_PART2_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`tp2-sfx-${idx}-${cue.from}`}
          from={Math.max(0, cue.from)}
          durationInFrames={cue.durationInFrames}
          layout="none"
        >
          <Audio src={resolveMediaSrc(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* 24 Word-Locked Visual Shots (0..1424, fadeInFrames = 0 on p01 hook) */}
      {TOBEY_PART2_SHOTS.map((shot, idx) => {
        const isLast = idx === TOBEY_PART2_SHOTS.length - 1;
        const seqDur = isLast ? Math.max(shot.durationFrames, totalFrames - shot.startFrame) : shot.durationFrames;
        return (
          <Sequence key={shot.id} from={shot.startFrame} durationInFrames={seqDur}>
            <TobeyPart2ShotScene shot={shot} energyPulse={energyPulse} />
          </Sequence>
        );
      })}

      {/* Dark bottom gradient scrim starting at y = 1200 behind captions */}
      <NoirCaptionScrim startY={1200} maxOpacity={0.9} />

      {/* Ghosted SABLE EXPLAINS text-only watermark centered at y = 148 (hidden on end card) */}
      {!isCtaActive && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 148,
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
              opacity: props.watermarkOpacity,
              textShadow: "0 2px 6px rgba(10, 8, 16, 0.55)",
              whiteSpace: "nowrap",
            }}
          >
            {props.watermarkText}
          </span>
        </div>
      )}

      {/* Word-locked 62px uppercase stroked captions (zero black boxes, y = 1360, x <= 896) */}
      {!isCtaActive && activeCaption && (
        <TobeyPart2CaptionBar
          phrase={activeCaption}
          hasImmediateFollower={hasImmediateFollower}
          frame={frame}
          fps={fps}
        />
      )}

      {/* Optional CTA end card (OFF by default on standalone Part 2 Short!) */}
      {props.includeEndCard && (
        <Sequence from={props.ctaStartFrame} durationInFrames={props.ctaDurationFrames}>
          <LoreEndCardCTA
            durationFrames={props.ctaDurationFrames}
            headline={props.ctaHeadline}
            subtitle={props.ctaSubtitle}
            accentColor={props.ctaAccentColor}
            channelLabel={props.watermarkText}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
