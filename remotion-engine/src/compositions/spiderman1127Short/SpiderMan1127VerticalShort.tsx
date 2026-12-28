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
import {
  BattleworldDreadBackdrop,
  GoblinGliderSquad,
  GothicVaultBackdrop,
  SpiderManLensCrackFX,
  VerticalRuinedNYSkyline,
} from "./SpiderMan1127Sets";
import {
  SPIDERMAN_1127_AUDIO_ENERGY,
  SPIDERMAN_1127_CAPTIONS,
  SPIDERMAN_1127_CTA_FRAMES,
  SPIDERMAN_1127_CTA_START,
  SPIDERMAN_1127_FPS,
  SPIDERMAN_1127_SFX_CUES,
  SPIDERMAN_1127_SHOTS,
  SPIDERMAN_1127_STANDALONE_END,
  type SpiderManCaptionChunk,
  type SpiderManShot,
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

export const spiderMan1127VerticalShortSchema = z.object({
  fps: z.number().int().positive().max(120).default(SPIDERMAN_1127_FPS),
  includeEndCard: z.boolean().default(true),
  ctaStartFrame: z.number().int().positive().default(SPIDERMAN_1127_CTA_START),
  ctaDurationFrames: z.number().int().min(30).max(300).default(SPIDERMAN_1127_CTA_FRAMES),
  audioSrc: z.string().default("audio/spiderman_1127_short/spiderman_1127_short_master_vo.wav"),
  bgmSrc: z.string().default("audio/spiderman_1127_short/bgm_dynamic_master.wav"),
  bgmVolume: z.number().min(0).max(1).default(0.46),
  watermarkText: z.string().default(DEFAULT_WATERMARK),
  watermarkOpacity: z.number().min(0.1).max(0.8).default(0.36),
  ctaHeadline: z.string().default("WATCH THE FULL STORY"),
  ctaSubtitle: z.string().default("AVENGERS: DOOMSDAY EXPLAINED"),
  ctaAccentColor: z.string().default("#2EE59D"),
});

export type SpiderMan1127VerticalShortProps = z.infer<typeof spiderMan1127VerticalShortSchema>;

export const SPIDERMAN_1127_DEFAULT_PROPS: SpiderMan1127VerticalShortProps = {
  fps: SPIDERMAN_1127_FPS,
  includeEndCard: true,
  ctaStartFrame: SPIDERMAN_1127_CTA_START,
  ctaDurationFrames: SPIDERMAN_1127_CTA_FRAMES,
  audioSrc: "audio/spiderman_1127_short/spiderman_1127_short_master_vo.wav",
  bgmSrc: "audio/spiderman_1127_short/bgm_dynamic_master.wav",
  bgmVolume: 0.46,
  watermarkText: DEFAULT_WATERMARK,
  watermarkOpacity: 0.36,
  ctaHeadline: "WATCH THE FULL STORY",
  ctaSubtitle: "AVENGERS: DOOMSDAY EXPLAINED",
  ctaAccentColor: "#2EE59D",
};

export const calculateSpiderMan1127Metadata: CalculateMetadataFunction<
  SpiderMan1127VerticalShortProps
> = ({ props }) => {
  const fps = props.fps || SPIDERMAN_1127_FPS;
  const totalFrames = props.includeEndCard
    ? props.ctaStartFrame + props.ctaDurationFrames
    : SPIDERMAN_1127_STANDALONE_END;
  return {
    fps,
    durationInFrames: totalFrames,
    width: 1080,
    height: 1920,
    props,
  };
};

/* ============================================================================
 * 1. WORD-LOCKED UPPERCASE KINETIC CAPTION BAR (y = 1320..1410, x <= 910)
 *    - 62px heavy stroked uppercase white sans + 1 accent word, zero black box
 * ============================================================================ */

const SpiderManCaptionBar: React.FC<{
  phrase: SpiderManCaptionChunk;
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
        width: 860, // Strictly <= 910 right-rail safe zone (36 + 860 = 896)
        top: yPos,
        transform: `translateY(-50%) scale(${(0.92 + 0.08 * pop).toFixed(4)})`,
        opacity: fadeOut,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        columnGap: 26,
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
 * 2. SHOT-BY-SHOT PURE-CODE SVG SCENE RENDERER (1080x1920 NATIVE)
 * ============================================================================ */

const SpiderManShotScene: React.FC<{
  shot: SpiderManShot;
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
          intensityPx: 14,
          durationFrames: 5,
          maxRotateDeg: 0.9,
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
    { x: 160, y: 320, tone: "cyan", intensity: 1 },
    455,
    720,
  );
  const lightAmber = computeDynamicLightVector(
    { x: 840, y: 360, tone: "amber", intensity: 1 },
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
      case "b01_hook_macro_lenses":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`hk-bg-${uid}`} cx="43%" cy="38%" r="65%">
                <stop offset="0%" stopColor="#1D2D4C" />
                <stop offset="52%" stopColor="#0E1422" />
                <stop offset="100%" stopColor="#05070D" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#hk-bg-${uid})`} />
            {/* Sculpted metallic armored shoulders & thick neck anchoring macro mask smoothly into frame bottom */}
            <path
              d="M -120 1560 Q 120 1000 455 975 Q 790 1000 1040 1560 Z"
              fill="#121B2B"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={10}
            />
            <path
              d="M 455 975 Q 790 1000 1040 1560 L 455 1560 Z"
              fill="#070B13"
              opacity={0.62}
            />
            {/* Crimson shoulder yoke armor */}
            <path
              d="M 10 1320 Q 250 1060 455 1075 Q 660 1060 905 1320 L 760 1435 L 455 1380 L 150 1435 Z"
              fill="#5A0F14"
              opacity={0.78}
            />
            <path
              d="M 290 965 L 620 965 L 645 1105 Q 455 1165 265 1105 Z"
              fill="#3F0909"
              stroke={NOIR_INK_CONTOUR}
              strokeWidth={7}
            />
            <g transform="translate(455 735)">
              <MetallicSpiderManCast
                frame={globalFrame}
                x={0}
                y={0}
                scale={1.04}
                metallic={true}
                pose="macro_lenses"
                light={lightCyan}
              />
            </g>
            <SpiderManLensCrackFX frame={globalFrame} cx={380} cy={705} />
            {/* 1.30x foreground shattered edge framing */}
            <g transform={`translate(${fgOffset.x.toFixed(1)} ${fgOffset.y.toFixed(1)})`} opacity={0.86}>
              <polygon points="-240,-200 120,-200 -40,560 -240,780" fill="#04050A" />
              <polygon points="1320,2140 1320,1260 980,1520 960,2140" fill="#04050A" />
            </g>
          </svg>
        );

      case "b02_hud_96283_vs_1127":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <linearGradient id={`b2-sky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#070E1F" />
                <stop offset="56%" stopColor="#1B1328" />
                <stop offset="100%" stopColor="#06070D" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#b2-sky-${uid})`} />
            {/* Twin background planets framing the paradox readout */}
            <g opacity={0.88}>
              <NoirPlanetEarth
                variant="10005"
                cx={235}
                cy={915}
                radius={148}
                frame={globalFrame}
                fractureProgress={0}
                energyPulse={energyPulse * 0.4}
                rotationSpeed={0.35}
              />
              <NoirPlanetEarth
                variant="1127"
                cx={678}
                cy={955}
                radius={154}
                frame={globalFrame}
                fractureProgress={0.85}
                energyPulse={energyPulse}
                rotationSpeed={-0.45}
              />
            </g>
            {/* Jagged warning lightning tether between Earths */}
            <path
              d="M 382 900 L 448 935 L 424 985 L 516 945"
              fill="none"
              stroke="#FFAE42"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <NoirKineticReadout
              x={64}
              y={390}
              width={790}
              kicker="MULTIVERSE DESIGNATION"
              headline="96283 VS 1127"
              subline="RAIMI ORIGINAL  //  ARMORED ANOMALY"
              accent="#FFAE42"
              localFrame={localFrame}
              strikethrough={false}
            />
            {/* 1.30x foreground steel girder silhouette */}
            <g transform={`translate(${fgOffset.x.toFixed(1)} ${fgOffset.y.toFixed(1)})`} opacity={0.84}>
              <polygon points="-240,2140 -240,1220 90,1450 140,2140" fill="#04060B" />
              <polygon points="1030,-160 1120,-160 980,760 920,760" fill="#04060B" />
            </g>
          </svg>
        );

      case "b03_metallic_crouch":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX}
              cameraY={camY}
              showGliders={true}
            />
            {/* Off-center 3/4 crouched Spider-Man shifted cleanly inside x<=910 */}
            <g transform="translate(0 40)">
              <MetallicSpiderManCast
                frame={globalFrame}
                x={410}
                y={880}
                scale={1.32}
                metallic={true}
                pose="rooftop_crouch"
                commBlink={true}
                light={lightCyan}
              />
            </g>
          </svg>
        );

      case "b04_ots_earth_1127":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX}
              cameraY={camY}
              showGliders={true}
            />
            {/* Darkened foreground OTS Spider-Man shoulder silhouetted left */}
            <g transform={`translate(${(fgOffset.x - 10).toFixed(1)} 0)`} opacity={0.94}>
              <MetallicSpiderManCast
                frame={globalFrame}
                x={220}
                y={990}
                scale={1.48}
                metallic={true}
                pose="block"
                light={lightCyan}
              />
            </g>
            {/* Tactical Earth-1127 designation readout safely inside x<=910 */}
            <NoirKineticReadout
              x={108}
              y={330}
              width={760}
              kicker="TVA ANOMALY FILE"
              headline="EARTH-1127"
              subline="METALLIC SUIT  //  UNLISTED VARIANT"
              accent="#38E8FF"
              localFrame={localFrame}
              liveCounterPrefix="ERR-"
            />
          </svg>
        );

      case "b05_vertical_ny_skyline":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX * 1.4}
              cameraY={camY}
              marqueeFocus={false}
              showGliders={true}
            />
          </svg>
        );

      case "b06_marquee_approach":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX * 1.2}
              cameraY={camY}
              marqueeFocus={true}
              showGliders={false}
            />
            <NoirKineticReadout
              x={74}
              y={960}
              width={760}
              kicker="SKYLINE CLUE"
              headline="NOT DAILY BUGLE"
              subline="MARQUEE DISCREPANCY CONFIRMED"
              accent="#FFAE42"
              localFrame={localFrame}
              strikethrough={true}
            />
          </svg>
        );

      case "b07_weekly_bugle_macro":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX}
              cameraY={camY}
              marqueeFocus={true}
              showGliders={true}
            />
            {/* Ambient spotlight aura drawing eye directly to WEEKLY BUGLE */}
            <defs>
              <radialGradient id={`wb-spot-${uid}`} cx="44%" cy="32%" r="42%">
                <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#FFAE42" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={1080} height={1920} fill={`url(#wb-spot-${uid})`} />
            <NoirKineticReadout
              x={74}
              y={885}
              width={760}
              kicker="TIMELINE SIGNATURE"
              headline="NOT EARTH-96283"
              subline="DAILY BUGLE REPLACED // 1127"
              accent="#FF3355"
              localFrame={localFrame}
            />
          </svg>
        );

      case "b08_goblin_web_split": {
        const topPanel = (
          <g>
            <defs>
              <linearGradient id={`gs-top-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#071A14" />
                <stop offset="56%" stopColor="#261414" />
                <stop offset="100%" stopColor="#5C1F12" />
              </linearGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={1380} fill={`url(#gs-top-${uid})`} />
            {/* Burning skyline silhouette behind diving gliders */}
            <path d="M -220 960 L -60 660 L 120 710 L 260 520 L 420 690 L 580 560 L 760 720 L 940 540 L 1180 760 L 1300 960 Z" fill="#0B0F18" />
            <GoblinGliderSquad frame={globalFrame} count={3} diving={true} scale={1.06} originY={280} />
            {/* Falling pumpkin-bomb amber sparks */}
            {[160, 410, 680].map((bx, idx) => (
              <circle
                key={bx}
                cx={bx}
                cy={480 + ((globalFrame * 9 + idx * 90) % 240)}
                r={11}
                fill="#FFAE42"
                opacity={0.85}
              />
            ))}
          </g>
        );
        const bottomPanel = (
          <g>
            <defs>
              <linearGradient id={`gs-bot-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#122640" />
                <stop offset="65%" stopColor="#09101E" />
                <stop offset="100%" stopColor="#05070D" />
              </linearGradient>
            </defs>
            <rect x={-220} y={560} width={1520} height={1580} fill={`url(#gs-bot-${uid})`} />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={455}
              y={1095}
              scale={1.02}
              metallic={true}
              pose="web_shoot"
              light={lightEmerald}
            />
          </g>
        );
        return (
          <NoirComicSplitPanel
            topPanel={topPanel}
            bottomPanel={bottomPanel}
            splitLeftY={785}
            splitRightY={625}
            gutterWidth={28}
            accentColor="#2EE59D"
            frame={globalFrame}
          />
        );
      }

      case "b09_cloth_vs_armor_split": {
        const topPanel = (
          <g>
            <rect x={-220} y={-220} width={1520} height={1280} fill="#14182C" />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={435}
              y={520}
              scale={1.14}
              metallic={false}
              pose="block"
              light={lightAmber}
            />
            <text
              x={68}
              y={310}
              fill="#CBD5E1"
              fontFamily="monospace"
              fontSize={22}
              fontWeight={700}
              letterSpacing={3}
            >
              96283 // CLOTH SUIT
            </text>
          </g>
        );
        const bottomPanel = (
          <g>
            <rect x={-220} y={640} width={1520} height={1500} fill="#081322" />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={465}
              y={1010}
              scale={1.18}
              metallic={true}
              pose="swing"
              light={lightCyan}
            />
            <text
              x={68}
              y={1210}
              fill="#38E8FF"
              fontFamily="monospace"
              fontSize={22}
              fontWeight={700}
              letterSpacing={3}
            >
              1127 // WAR ARMOR
            </text>
          </g>
        );
        return (
          <NoirComicSplitPanel
            topPanel={topPanel}
            bottomPanel={bottomPanel}
            splitLeftY={760}
            splitRightY={920}
            gutterWidth={26}
            accentColor="#38E8FF"
            frame={globalFrame}
          />
        );
      }

      case "b10_armored_war_swing":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <VerticalRuinedNYSkyline
              frame={globalFrame}
              cameraX={camX}
              cameraY={camY}
              showGliders={true}
            />
            <MetallicSpiderManCast
              frame={globalFrame}
              x={420}
              y={740}
              scale={1.36}
              metallic={true}
              pose="swing"
              commBlink={true}
              light={lightCyan}
            />
          </svg>
        );

      case "b11_spell_healed_vortex": {
        const ringRot = globalFrame * 1.4;
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`sp-vort-${uid}`} cx="43%" cy="38%" r="58%">
                <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.62} />
                <stop offset="35%" stopColor="#D97706" stopOpacity={0.34} />
                <stop offset="72%" stopColor="#1E1032" />
                <stop offset="100%" stopColor="#06040A" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#sp-vort-${uid})`} />
            {/* Rotating Doctor Strange golden fracture rune rings */}
            <g transform="translate(455 680)">
              <circle
                r={295}
                fill="none"
                stroke="#FFAE42"
                strokeWidth={9}
                strokeDasharray="62 24 18 24"
                transform={`rotate(${ringRot.toFixed(1)})`}
                opacity={0.85}
              />
              <circle
                r={215}
                fill="none"
                stroke="#FDE047"
                strokeWidth={6}
                strokeDasharray="34 18"
                transform={`rotate(${(-ringRot * 1.35).toFixed(1)})`}
                opacity={0.92}
              />
              <polygon
                points="0,-168 145,84 -145,84"
                fill="none"
                stroke="#FEF08A"
                strokeWidth={4.5}
                transform={`rotate(${(ringRot * 0.6).toFixed(1)})`}
                opacity={0.78}
              />
              <polygon
                points="0,168 145,-84 -145,-84"
                fill="none"
                stroke="#FFAE42"
                strokeWidth={4.5}
                transform={`rotate(${(ringRot * 0.6).toFixed(1)})`}
                opacity={0.78}
              />
            </g>
            {/* Dark silhouette skyline floor at lowered horizon y=1420 */}
            <path d="M -220 1420 L 40 1240 L 180 1320 L 340 1160 L 540 1300 L 720 1190 L 920 1340 L 1300 1240 L 1300 2140 L -220 2140 Z" fill="#07050C" />
            <NoirKineticReadout
              x={74}
              y={1010}
              width={760}
              kicker="NO WAY HOME INCIDENT"
              headline="THE CURE SPELL"
              subline="OSBORN & OCTAVIUS HEALED"
              accent="#FDE047"
              localFrame={localFrame}
            />
          </svg>
        );
      }

      case "b12_branch_telemetry": {
        const forkDraw = interpolate(localFrame, [6, 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <rect x={-220} y={-220} width={1520} height={2360} fill="#050812" />
            {/* Sacred Timeline golden trunk forking into two branches */}
            <g transform="translate(455 820)">
              <path d="M -380 0 L -40 0" stroke="#FDE047" strokeWidth={18} strokeLinecap="round" opacity={0.85} />
              <path
                d={`M -40 0 Q ${120 * forkDraw} ${-20 * forkDraw} ${380 * forkDraw} ${-150 * forkDraw}`}
                fill="none"
                stroke="#38BDF8"
                strokeWidth={14}
                strokeLinecap="round"
              />
              <path
                d={`M -40 0 Q ${110 * forkDraw} ${38 * forkDraw} ${380 * forkDraw} ${165 * forkDraw}`}
                fill="none"
                stroke="#FF3355"
                strokeWidth={14}
                strokeLinecap="round"
              />
              <circle cx={-40} cy={0} r={24} fill="#FEF08A" stroke={NOIR_INK_CONTOUR} strokeWidth={6} />
              <text x={225} y={-188} textAnchor="middle" fill="#38BDF8" fontFamily="monospace" fontSize={26} fontWeight={700}>
                EARTH-96283
              </text>
              <text x={225} y={222} textAnchor="middle" fill="#FF3355" fontFamily="monospace" fontSize={26} fontWeight={700}>
                EARTH-1127
              </text>
            </g>
            <NoirKineticReadout
              x={64}
              y={340}
              width={790}
              kicker="TIMELINE FORK"
              headline="ORIGINAL VS HEALED"
              subline="TWO BRANCHES // ZERO ERASURE"
              accent="#38E8FF"
              localFrame={localFrame}
            />
            <g transform={`translate(${fgOffset.x.toFixed(1)} ${fgOffset.y.toFixed(1)})`} opacity={0.8}>
              <polygon points="-240,2140 -240,1260 60,1480 90,2140" fill="#03050B" />
              <polygon points="1320,2140 1320,1180 1000,1480 970,2140" fill="#03050B" />
            </g>
          </svg>
        );
      }

      case "b13_dual_earth_split": {
        const crackProg = interpolate(localFrame, [0, 34], [0.1, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`de-rift-${uid}`} cx="43%" cy="41%" r="58%">
                <stop offset="0%" stopColor="#FFAE42" stopOpacity={0.56} />
                <stop offset="48%" stopColor="#3B1020" />
                <stop offset="100%" stopColor="#07050E" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#de-rift-${uid})`} />
            {/* Deterministic starfield */}
            {Array.from({ length: 42 }).map((_, i) => (
              <circle
                key={i}
                cx={((i * 197 + 43) % 1160) - 60}
                cy={((i * 263 + 29) % 1500) - 80}
                r={1.3 + (i % 3) * 0.8}
                fill="#E2E8F0"
                opacity={0.4 + 0.5 * Math.sin(globalFrame * 0.08 + i)}
              />
            ))}
            {/* Stacked Vertical Dual-Earth Spheres (96283 clean top / 1127 fractured bottom) */}
            <NoirPlanetEarth
              variant="10005"
              cx={455}
              cy={420}
              radius={162}
              frame={globalFrame}
              fractureProgress={0}
              energyPulse={energyPulse * 0.4}
              rotationSpeed={0.45}
            />
            <NoirPlanetEarth
              variant="1127"
              cx={455}
              cy={852}
              radius={168}
              frame={globalFrame}
              fractureProgress={crackProg}
              energyPulse={energyPulse}
              rotationSpeed={-0.55}
            />
            {/* Jagged animated horizontal incursion crack with forked branches */}
            <g>
              <path
                d={`M ${455 - 400 * crackProg} 636 L 240 606 L 385 654 L 525 602 L 675 648 L ${455 + 400 * crackProg} 628 M 385 654 L 348 694 M 525 602 L 560 568`}
                fill="none"
                stroke="#FFAE42"
                strokeWidth={18}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.58}
              />
              <path
                d={`M ${455 - 400 * crackProg} 636 L 240 606 L 385 654 L 525 602 L 675 648 L ${455 + 400 * crackProg} 628 M 385 654 L 348 694 M 525 602 L 560 568`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            {/* Compact inline designation labels kept inside x<=910 */}
            <text x={82} y={430} fill="#60A5FA" fontFamily="Impact, sans-serif" fontSize={36} letterSpacing={2}>
              96283
            </text>
            <text x={82} y={862} fill="#FB923C" fontFamily="Impact, sans-serif" fontSize={36} letterSpacing={2}>
              1127
            </text>
            <NoirKineticReadout
              x={64}
              y={1054}
              width={790}
              kicker="BRANCH VERIFICATION"
              headline="ORIGINAL VS HEALED"
              subline="96283 INTACT  //  1127 FRACTURED"
              accent="#FDE047"
              localFrame={localFrame}
            />
          </svg>
        );
      }

      case "b14_earth_96283_peace":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`e96-bg-${uid}`} cx="43%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#1E3A8A" stopOpacity={0.62} />
                <stop offset="65%" stopColor="#091229" />
                <stop offset="100%" stopColor="#040712" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#e96-bg-${uid})`} />
            <NoirPlanetEarth
              variant="10005"
              cx={455}
              cy={640}
              radius={295}
              frame={globalFrame}
              fractureProgress={0}
              energyPulse={energyPulse * 0.5}
              rotationSpeed={0.5}
            />
            <NoirKineticReadout
              x={74}
              y={1020}
              width={760}
              kicker="BRANCH A // ORIGINAL"
              headline="EARTH-96283"
              subline="STATUS: PEACEFUL & STABLE"
              accent="#38BDF8"
              localFrame={localFrame}
            />
          </svg>
        );

      case "b15_earth_1127_incursion": {
        const frac = interpolate(localFrame, [0, 72], [0.35, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <defs>
              <radialGradient id={`e11-bg-${uid}`} cx="43%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#7C2D12" stopOpacity={0.68} />
                <stop offset="56%" stopColor="#1E0910" />
                <stop offset="100%" stopColor="#05040A" />
              </radialGradient>
            </defs>
            <rect x={-220} y={-220} width={1520} height={2360} fill={`url(#e11-bg-${uid})`} />
            <NoirPlanetEarth
              variant="1127"
              cx={455}
              cy={660}
              radius={310}
              frame={globalFrame}
              fractureProgress={frac}
              energyPulse={energyPulse}
              rotationSpeed={-0.65}
            />
            <NoirKineticReadout
              x={74}
              y={1020}
              width={760}
              kicker="BRANCH B // ABANDONED"
              headline="EARTH-1127"
              subline="STATUS: INCURSION COLLAPSE"
              accent="#FF3355"
              localFrame={localFrame}
            />
          </svg>
        );
      }

      case "b16_doom_battleworld":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <BattleworldDreadBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} />
            {/* Dying fractured Earth-1127 looming behind Doctor Doom */}
            <g opacity={0.78}>
              <NoirPlanetEarth
                variant="1127"
                cx={455}
                cy={430}
                radius={235}
                frame={globalFrame}
                fractureProgress={0.95}
                energyPulse={energyPulse}
                rotationSpeed={-0.4}
              />
            </g>
            {/* Towering backlit Doctor Doom rising over Battleworld */}
            <DoctorDoomCast
              frame={globalFrame}
              x={445}
              y={940}
              scale={1.34}
              mode="masked"
              pose="menace"
              light={lightEmerald}
              eyeFlare={1.25 + energyPulse * 0.35}
              triggerFrame={shot.startFrame}
            />
          </svg>
        );

      case "b17_doom_eyes_silence": {
        // 3f eye-lead: eyes shift sharply at f1116 (localFrame 32) ahead of "terrifying" at f1119 (localFrame 35)
        const eyeLead = interpolate(localFrame, [28, 32, 46], [0, 1, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const slitSquint = interpolate(localFrame, [32, 54], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <rect x={-220} y={-220} width={1520} height={2360} fill="#020605" />
            <defs>
              <radialGradient id={`dme-aura-${uid}`} cx="43%" cy="38%" r="44%">
                <stop offset="0%" stopColor="#10B981" stopOpacity={0.38 + slitSquint * 0.16} />
                <stop offset="100%" stopColor="#020605" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={1080} height={1920} fill={`url(#dme-aura-${uid})`} />
            {/* Extreme close-up of canonical DoctorDoomCast centered cleanly on emerald eye slits */}
            <DoctorDoomCast
              frame={globalFrame}
              x={455}
              y={1090}
              scale={2.48}
              mode="masked"
              pose="menace"
              light={lightEmerald}
              gazeX={eyeLead * -4.5}
              gazeY={eyeLead * -1}
              eyeFlare={1.35 + eyeLead * 0.6}
              triggerFrame={shot.startFrame}
            />
            {/* Razor-thin beveled emerald glint slashing horizontally as tension peaks on silence_drop */}
            <g transform="translate(455 726)" opacity={0.45 + slitSquint * 0.52}>
              <ellipse cx={-109} cy={2} rx={30 + slitSquint * 14} ry={Math.max(2.5, 6.5 - slitSquint * 3.5)} fill="#A7F3D0" />
              <ellipse cx={109} cy={2} rx={30 + slitSquint * 14} ry={Math.max(2.5, 6.5 - slitSquint * 3.5)} fill="#A7F3D0" />
            </g>
          </svg>
        );
      }

      case "b18a_vault_arch_reveal":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={false} />
            {/* Volumetric central hero spotlight behind classic Spider-Man pod */}
            <defs>
              <radialGradient id={`va-spot-${uid}`} cx="43%" cy="42%" r="36%">
                <stop offset="0%" stopColor="#2EE59D" stopOpacity={0.34} />
                <stop offset="100%" stopColor="#041110" stopOpacity={0} />
              </radialGradient>
            </defs>
            <rect width={1080} height={1920} fill={`url(#va-spot-${uid})`} />
            {/* Flanking shadowed dormant hero pods creating deep cathedral perspective */}
            <g opacity={0.55}>
              <StasisPodHero frame={globalFrame} hero="strange" x={165} y={840} scale={0.78} accent="#10B981" />
              <StasisPodHero frame={globalFrame} hero="wolverine" x={755} y={840} scale={0.78} accent="#10B981" />
            </g>
            {/* Hero reveal: classic red/blue Spider-Man floating in beveled emerald fluid glass */}
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={820} scale={1.34} accent="#2EE59D" />
            {/* 1.30x foreground swaying iron vault chains sweeping past over pods */}
            <g transform={`translate(${fgOffset.x.toFixed(1)} ${fgOffset.y.toFixed(1)})`} opacity={0.88}>
              {[86, 845].map((cx, idx) => {
                const sway = Math.sin(globalFrame * 0.055 + idx * 1.6) * 10;
                return (
                  <g key={cx} transform={`translate(${cx} -120) rotate(${(sway * 0.28).toFixed(2)})`}>
                    <line x1={0} y1={0} x2={0} y2={1380} stroke="#030607" strokeWidth={24} strokeDasharray="46 18" strokeLinecap="round" />
                    <line x1={6} y1={0} x2={6} y2={1380} stroke="#2EE59D" strokeWidth={4} strokeDasharray="46 18" opacity={0.48} />
                  </g>
                );
              })}
            </g>
          </svg>
        );

      case "b18b_vault_spidey_pod":
        return (
          <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <GothicVaultBackdrop frame={globalFrame} cameraX={camX} cameraY={camY} showChains={true} />
            <StasisPodHero frame={globalFrame} hero="spider_man" x={460} y={665} scale={1.48} accent="#2EE59D" />
            <NoirKineticReadout
              x={84}
              y={1048}
              width={740}
              kicker="DOOM'S STASIS VAULT"
              headline="SPECIMEN #02"
              subline="CLASSIC SUIT // CONTAINED"
              accent="#2EE59D"
              localFrame={localFrame}
            />
          </svg>
        );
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

      {/* Pure-code deterministic atmospheric micro-life (1080x1920 overscan) */}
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
        vignetteOpacity={shot.id === "b17_doom_eyes_silence" ? 0.84 : 0.64}
        rimOpacity={0.28 + energyPulse * 0.14}
      />

      {/* Stepped ~12fps subtle film grain */}
      <NoirGrainBoilOverlay frame={globalFrame} opacity={0.045} />

      {/* Native 9:16 flash-safe inline <= 2f impact starburst */}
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
 * 3. MAIN 9:16 v3.0 NOIR SHORT COMPOSITION
 * ============================================================================ */

export const SpiderMan1127VerticalShort: React.FC<SpiderMan1127VerticalShortProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load SpiderMan1127VerticalShort studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const totalFrames = props.includeEndCard
    ? props.ctaStartFrame + props.ctaDurationFrames
    : SPIDERMAN_1127_STANDALONE_END;
  const isCtaActive = props.includeEndCard && frame >= props.ctaStartFrame;
  const energySample = sampleAudioEnergy(SPIDERMAN_1127_AUDIO_ENERGY, frame);
  const energyPulse = Math.max(energySample.rms, energySample.bass);

  const activeCaptionIndex = SPIDERMAN_1127_CAPTIONS.findIndex(
    (c) => frame >= c.startFrame && frame < c.endFrame,
  );
  const activeCaption = activeCaptionIndex >= 0 ? SPIDERMAN_1127_CAPTIONS[activeCaptionIndex] : undefined;
  const nextCaption =
    activeCaptionIndex >= 0 && activeCaptionIndex + 1 < SPIDERMAN_1127_CAPTIONS.length
      ? SPIDERMAN_1127_CAPTIONS[activeCaptionIndex + 1]
      : undefined;
  const hasImmediateFollower = Boolean(
    activeCaption && nextCaption && nextCaption.startFrame - activeCaption.endFrame <= 6,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070D", overflow: "hidden" }}>
      {/* Pre-mastered narration VO (-14.0 LUFS / -1.1 dBTP) */}
      {props.audioSrc.trim().length > 0 && (
        <Audio src={resolveMediaSrc(props.audioSrc)} volume={1.0} />
      )}

      {/* Dynamic multi-mood BGM master with explicit 0.02 silence_drop on "And the terrifying part?" (f1110..f1156) */}
      {props.bgmSrc.trim().length > 0 && (
        <Audio
          src={resolveMediaSrc(props.bgmSrc)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 12], [0, props.bgmVolume], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const silenceMult = interpolate(
              f,
              [1105, 1110, 1152, 1160],
              [1, 0.02 / Math.max(0.02, props.bgmVolume), 0.02 / Math.max(0.02, props.bgmVolume), 1],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            const fadeOut = interpolate(
              f,
              [Math.max(0, totalFrames - 18), totalFrames],
              [1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            );
            return fadeIn * silenceMult * fadeOut;
          }}
        />
      )}

      {/* 25 beat-locked SFX cues (0.20..0.45, hard ceiling <= 0.50) */}
      {SPIDERMAN_1127_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`sm-sfx-${idx}-${cue.from}`}
          from={Math.max(0, cue.from)}
          durationInFrames={cue.durationInFrames}
          layout="none"
        >
          <Audio src={resolveMediaSrc(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* 19 Word-Locked Visual Shots (final vault pod persists softly behind end-card blur) */}
      {SPIDERMAN_1127_SHOTS.map((shot, idx) => {
        const isLast = idx === SPIDERMAN_1127_SHOTS.length - 1;
        const seqDur = isLast ? Math.max(shot.durationFrames, totalFrames - shot.startFrame) : shot.durationFrames;
        return (
          <Sequence key={shot.id} from={shot.startFrame} durationInFrames={seqDur}>
            <SpiderManShotScene shot={shot} energyPulse={energyPulse} />
          </Sequence>
        );
      })}

      {/* Dark bottom gradient scrim starting at y = 1200 behind captions */}
      <NoirCaptionScrim startY={1200} maxOpacity={0.9} />

      {/* Ghosted SABLE EXPLAINS text-only watermark centered at y = 148 (hidden on end card, zero box) */}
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

      {/* Word-locked 62px uppercase stroked captions (zero black boxes, y = 1360, x <= 910) */}
      {!isCtaActive && activeCaption && (
        <SpiderManCaptionBar
          phrase={activeCaption}
          hasImmediateFollower={hasImmediateFollower}
          frame={frame}
          fps={fps}
        />
      )}

      {/* Explicit Funnel End Card triggered right on "Watch the full Avengers: Doomsday..." (5.0s / 150f) */}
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
