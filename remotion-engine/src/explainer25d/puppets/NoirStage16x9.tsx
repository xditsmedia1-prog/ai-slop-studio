import React, { useId } from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AmbientWorldFX, type AmbientFXLayerId } from "./AmbientWorldFX";
import {
  NoirGrainBoilOverlay,
  NoirRimVignette,
  computeDepthPlaneOffset,
  computeImpactShake,
  computeSnapPunch,
} from "./noirMotionV2";
import {
  computeAnticipationEnvelope,
  computeDynamicLightVector,
  sampleAudioEnergy,
  type AudioEnergyProfile,
  type NoirLightRig,
} from "./noirShotKit";
import { clamp, computeShotCamera, type ShotCameraSpec } from "./puppetCraft";

export const NOIR_16X9_WIDTH = 1920;
export const NOIR_16X9_HEIGHT = 1080;

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. WIDESCREEN 16:9 GRAPHIC-NOVEL NOIR STAGE (4-PLANE PARALLAX + AUDIO-REACTIVE RIM)
 * ============================================================================ */

export interface NoirStage16x9Props {
  durationInFrames: number;
  shotCamera?: ShotCameraSpec;
  fadeInFrames?: number;
  backgroundColor?: string;
  lightRig?: NoirLightRig;
  subjectX?: number;
  subjectY?: number;
  energyProfile?: AudioEnergyProfile;
  impactTriggerFrame?: number;
  snapPunchTriggerFrame?: number;
  showGrain?: boolean;
  grainOpacity?: number;
  watermarkText?: string | null;
  watermarkOpacity?: number;
  hideWatermark?: boolean;
  fxLayers?: readonly AmbientFXLayerId[];
  farLayer?: React.ReactNode;
  midLayer?: React.ReactNode;
  foregroundLayer?: React.ReactNode;
  children?: React.ReactNode;
}

const DEFAULT_NOIR_16X9_CAMERA: ShotCameraSpec = {
  scaleFrom: 1.0,
  scaleTo: 1.06,
  panXFrom: -14,
  panXTo: 14,
  panYFrom: 6,
  panYTo: -6,
  creepAmpX: 4,
  creepAmpY: 3,
};

/**
 * Widescreen 1920x1080 Graphic-Novel Noir Stage (Track 1):
 * - Hard cuts (`fadeInFrames = 0`) by default
 * - `>= 180px` overscan bleed + `overflow: "visible"`
 * - 4-plane parallax (`0.45x` / `0.75x` / `1.0x` / `1.30x`)
 * - Single-source `NoirLightRig` + audio-energy reactive rim spill
 * - Optional 12fps stepped `NoirGrainBoilOverlay`
 * - Optional ghosted text-only `SABLE EXPLAINS` top watermark (`y = 50`, `opacity: 0.34`)
 */
export const NoirStage16x9: React.FC<NoirStage16x9Props> = ({
  durationInFrames,
  shotCamera = DEFAULT_NOIR_16X9_CAMERA,
  fadeInFrames = 0,
  backgroundColor = "#0A0911",
  lightRig = { x: 1620, y: 260, tone: "amber", intensity: 1 },
  subjectX = 960,
  subjectY = 540,
  energyProfile,
  impactTriggerFrame,
  snapPunchTriggerFrame,
  showGrain = true,
  grainOpacity = 0.045,
  watermarkText = DEFAULT_WATERMARK,
  watermarkOpacity = 0.34,
  hideWatermark = false,
  fxLayers,
  farLayer,
  midLayer,
  foregroundLayer,
  children,
}) => {
  const uid = sanitizeSvgId(useId());
  const frame = useCurrentFrame();
  const cam = computeShotCamera(frame, Math.max(2, durationInFrames), shotCamera);
  const shake =
    impactTriggerFrame !== undefined
      ? computeImpactShake(frame, impactTriggerFrame, { intensityPx: 11, durationFrames: 5 })
      : { x: 0, y: 0, rotateDeg: 0 };
  const punch =
    snapPunchTriggerFrame !== undefined
      ? computeSnapPunch(frame, snapPunchTriggerFrame, { peakScale: 1.14, durationFrames: 16, hitFrames: 5 })
      : { scale: 1, panX: 0, panY: 0, progress: 0, active: false };

  const energy = sampleAudioEnergy(energyProfile, frame);
  const light = computeDynamicLightVector(lightRig, subjectX, subjectY);
  const far = computeDepthPlaneOffset(cam.x, cam.y, "far");
  const mid = computeDepthPlaneOffset(cam.x, cam.y, "mid");
  const fg = computeDepthPlaneOffset(cam.x, cam.y, "foreground");

  const opacity = fadeInFrames > 0 ? clamp(frame / fadeInFrames, 0, 1) : 1;
  const reactiveRimOpacity = clamp(0.24 + energy.bass * 0.16 + energy.rms * 0.08, 0.2, 0.52);
  const combinedScale = cam.scale * punch.scale;
  const combinedX = cam.x + shake.x + punch.panX;
  const combinedY = cam.y + shake.y + punch.panY;
  const combinedRot = cam.tiltDeg + shake.rotateDeg;

  const fgBlurId = `noir16x9-fgblur-${uid}`;

  return (
    <AbsoluteFill style={{ backgroundColor, opacity, overflow: "hidden" }}>
      <svg
        width={NOIR_16X9_WIDTH}
        height={NOIR_16X9_HEIGHT}
        viewBox={`0 0 ${NOIR_16X9_WIDTH} ${NOIR_16X9_HEIGHT}`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          {foregroundLayer && (
            <filter id={fgBlurId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation={fg.blurPx} />
            </filter>
          )}
        </defs>

        {/* Overscan base backdrop (>= 180px bleed on every edge) */}
        <rect
          x={-220}
          y={-220}
          width={NOIR_16X9_WIDTH + 440}
          height={NOIR_16X9_HEIGHT + 440}
          fill={backgroundColor}
        />

        {/* Plane 1: Far (0.45x) */}
        {farLayer && (
          <g transform={`translate(${far.x.toFixed(2)} ${far.y.toFixed(2)})`}>{farLayer}</g>
        )}

        {/* Plane 2: Mid (0.75x) */}
        {midLayer && (
          <g transform={`translate(${mid.x.toFixed(2)} ${mid.y.toFixed(2)})`}>{midLayer}</g>
        )}

        {/* Plane 3: Hero (1.0x + camera / impact shake / snap punch) */}
        <g
          transform={`translate(${(960 + combinedX).toFixed(2)} ${(540 + combinedY).toFixed(2)}) rotate(${combinedRot.toFixed(3)}) scale(${combinedScale.toFixed(4)}) translate(-960 -540)`}
        >
          {children}
        </g>

        {/* Plane 4: Blurred Foreground Framing (1.30x) */}
        {foregroundLayer && (
          <g
            transform={`translate(${fg.x.toFixed(2)} ${fg.y.toFixed(2)})`}
            filter={`url(#${fgBlurId})`}
          >
            {foregroundLayer}
          </g>
        )}
      </svg>

      {fxLayers && fxLayers.length > 0 && (
        <AmbientWorldFX
          layers={fxLayers}
          width={NOIR_16X9_WIDTH}
          height={NOIR_16X9_HEIGHT}
          frame={frame}
          color={light.accentHex}
          energyPulse={energy.rms}
          planeMultiplier={0.75}
          cameraX={cam.x}
          cameraY={cam.y}
        />
      )}

      <NoirRimVignette
        tone={lightRig.tone ?? "amber"}
        rimSide={light.rimSide}
        rimOpacity={reactiveRimOpacity}
        vignetteOpacity={0.6}
      />

      {showGrain && <NoirGrainBoilOverlay frame={frame} opacity={grainOpacity} />}

      {!hideWatermark && watermarkText && watermarkOpacity > 0 && (
        <div
          style={{
            position: "absolute",
            top: 50,
            left: "50%",
            transform: "translateX(-50%)",
            fontFamily: "Inter, 'Segoe UI', system-ui, sans-serif",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "4px",
            color: "#FFFFFF",
            opacity: watermarkOpacity,
            textTransform: "uppercase",
            textShadow: "0 2px 8px rgba(7, 8, 13, 0.72)",
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          {watermarkText}
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 2. WIDESCREEN DIAGONAL 2-PANEL COMIC SPLIT (`NoirSplitPanel16x9`)
 * ============================================================================ */

export interface NoirSplitPanel16x9Props {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  /** Top X intersection of diagonal divider (default `1080`). */
  splitTopX?: number;
  /** Bottom X intersection of diagonal divider (default `840`). */
  splitBottomX?: number;
  gutterWidth?: number;
  accentColor?: string;
  frame?: number;
}

/**
 * Widescreen 1920x1080 diagonal 2-panel comic split for left-vs-right face-offs.
 */
export const NoirSplitPanel16x9: React.FC<NoirSplitPanel16x9Props> = ({
  leftPanel,
  rightPanel,
  splitTopX = 1080,
  splitBottomX = 840,
  gutterWidth = 28,
  accentColor = "#FDE047",
  frame: frameProp,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;
  const seamPulse = 0.72 + 0.28 * Math.sin(activeFrame * 0.36);

  const leftClipId = `noir16x9-left-${uid}`;
  const rightClipId = `noir16x9-right-${uid}`;
  const glowId = `noir16x9-sglow-${uid}`;

  return (
    <svg
      width={NOIR_16X9_WIDTH}
      height={NOIR_16X9_HEIGHT}
      viewBox={`0 0 ${NOIR_16X9_WIDTH} ${NOIR_16X9_HEIGHT}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", overflow: "visible" }}
    >
      <defs>
        <clipPath id={leftClipId}>
          <polygon points={`-220,-220 ${splitTopX},-220 ${splitBottomX},1300 -220,1300`} />
        </clipPath>
        <clipPath id={rightClipId}>
          <polygon points={`${splitTopX},-220 2140,-220 2140,1300 ${splitBottomX},1300`} />
        </clipPath>
        <filter id={glowId} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      <g clipPath={`url(#${leftClipId})`}>{leftPanel}</g>
      <g clipPath={`url(#${rightClipId})`}>{rightPanel}</g>

      <line x1={splitTopX} y1={-220} x2={splitBottomX} y2={1300} stroke="#0D1015" strokeWidth={gutterWidth} />
      <line
        x1={splitTopX}
        y1={-220}
        x2={splitBottomX}
        y2={1300}
        stroke={accentColor}
        strokeWidth={Math.max(4, gutterWidth * 0.36)}
        opacity={seamPulse}
        filter={`url(#${glowId})`}
      />
      <line x1={splitTopX} y1={-220} x2={splitBottomX} y2={1300} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.92} />
    </svg>
  );
};

/* ============================================================================
 * 3. ANGLED 3-PANEL COMIC STRIP (`NoirTriPanelStrip16x9`)
 * ============================================================================ */

export interface NoirTriPanelStrip16x9Props {
  panels: [React.ReactNode, React.ReactNode, React.ReactNode];
  /** Frame delay between sequential panel slams (default `7`). */
  staggerFrames?: number;
  startFrame?: number;
  /** Slant angle delta in pixels between top and bottom cuts (default `90`). */
  slantPx?: number;
  gutterWidth?: number;
  accentColor?: string;
  frame?: number;
}

/**
 * Angled 3-panel graphic-novel strip for simultaneous parallel timelines/multiverse beats,
 * with staggered `computeAnticipationEnvelope` reveals so panels slam in sequentially.
 */
export const NoirTriPanelStrip16x9: React.FC<NoirTriPanelStrip16x9Props> = ({
  panels,
  staggerFrames = 7,
  startFrame = 0,
  slantPx = 90,
  gutterWidth = 22,
  accentColor = "#38E8FF",
  frame: frameProp,
}) => {
  const uid = sanitizeSvgId(useId());
  const hookFrame = useCurrentFrame();
  const activeFrame = frameProp ?? hookFrame;

  const c1Top = 640 + slantPx * 0.5;
  const c1Bot = 640 - slantPx * 0.5;
  const c2Top = 1280 + slantPx * 0.5;
  const c2Bot = 1280 - slantPx * 0.5;

  const clipIds = [
    `noir-tri-0-${uid}`,
    `noir-tri-1-${uid}`,
    `noir-tri-2-${uid}`,
  ];

  const polygons = [
    `-220,-220 ${c1Top},-220 ${c1Bot},1300 -220,1300`,
    `${c1Top},-220 ${c2Top},-220 ${c2Bot},1300 ${c1Bot},1300`,
    `${c2Top},-220 2140,-220 2140,1300 ${c2Bot},1300`,
  ];

  return (
    <svg
      width={NOIR_16X9_WIDTH}
      height={NOIR_16X9_HEIGHT}
      viewBox={`0 0 ${NOIR_16X9_WIDTH} ${NOIR_16X9_HEIGHT}`}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", overflow: "visible" }}
    >
      <defs>
        {polygons.map((pts, idx) => (
          <clipPath key={clipIds[idx]} id={clipIds[idx]}>
            <polygon points={pts} />
          </clipPath>
        ))}
      </defs>

      {panels.map((node, idx) => {
        const trigger = startFrame + idx * Math.max(1, staggerFrames);
        const env = computeAnticipationEnvelope(activeFrame, trigger, {
          anticipationFrames: 2,
          attackFrames: 4,
          settleFrames: 6,
          pullback: 0.16,
          overshoot: 0.08,
        });
        const yOff = (1 - env) * (idx === 1 ? -110 : 110);
        const op = activeFrame < trigger ? 0 : clamp(0.4 + env * 0.65, 0, 1);
        return (
          <g
            key={clipIds[idx]}
            clipPath={`url(#${clipIds[idx]})`}
            opacity={op}
          >
            <g transform={`translate(0 ${yOff.toFixed(2)})`}>{node}</g>
          </g>
        );
      })}

      {/* Heavy #0D1015 angled comic gutters + glowing accent seam trim */}
      <line x1={c1Top} y1={-220} x2={c1Bot} y2={1300} stroke="#0D1015" strokeWidth={gutterWidth} />
      <line x1={c2Top} y1={-220} x2={c2Bot} y2={1300} stroke="#0D1015" strokeWidth={gutterWidth} />
      <line x1={c1Top} y1={-220} x2={c1Bot} y2={1300} stroke={accentColor} strokeWidth={4} opacity={0.85} />
      <line x1={c2Top} y1={-220} x2={c2Bot} y2={1300} stroke={accentColor} strokeWidth={4} opacity={0.85} />
    </svg>
  );
};
