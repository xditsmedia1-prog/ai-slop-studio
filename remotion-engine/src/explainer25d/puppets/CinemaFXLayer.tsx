import React, { useId } from "react";
import { interpolate, spring } from "remotion";
import { clamp } from "./puppetCraft";

export interface TimedCaptionLike {
  startFrame: number;
  endFrame: number;
  words: string[];
  accentWordIndex?: number;
}

export interface SpeechEnvelopeResult {
  active: boolean;
  amplitude: number;
  talkOpen: number;
  browLift: number;
  activeWordIndex: number;
  isAccentWord: boolean;
  waveformBars: number[];
}

/**
 * Deterministic per-frame speech-energy envelope computed directly from word-locked
 * Faster-Whisper caption spans. Drives reactive lip-sync (`talkOpen`), subtle brow lifts,
 * and control-room audio telemetry bars in zero extra passes (works identically on 1f stills
 * and full renders without runtime audio buffering).
 */
export const computeSpeechEnvelope = (
  frame: number,
  captions: readonly TimedCaptionLike[],
  fps = 30
): SpeechEnvelopeResult => {
  const restingBars = [0.14, 0.18, 0.12, 0.16, 0.12, 0.15];
  const chunk = captions.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!chunk || chunk.words.length === 0) {
    return {
      active: false,
      amplitude: 0,
      talkOpen: 0,
      browLift: 0,
      activeWordIndex: -1,
      isAccentWord: false,
      waveformBars: restingBars,
    };
  }

  const totalFrames = Math.max(1, chunk.endFrame - chunk.startFrame);
  const localF = Math.max(0, frame - chunk.startFrame);
  const weights = chunk.words.map((w) => Math.max(2, w.replace(/[^A-Z0-9]/gi, "").length));
  const totalWeight = Math.max(1, weights.reduce((acc, v) => acc + v, 0));

  let elapsedW = 0;
  let activeWordIndex = 0;
  let wordProgress = 0;
  const cursorWeight = (localF / totalFrames) * totalWeight;
  for (let i = 0; i < weights.length; i++) {
    const endW = elapsedW + weights[i];
    if (cursorWeight <= endW || i === weights.length - 1) {
      activeWordIndex = i;
      wordProgress = clamp((cursorWeight - elapsedW) / Math.max(1, weights[i]), 0, 1);
      break;
    }
    elapsedW = endW;
  }

  const activeWord = chunk.words[activeWordIndex] ?? "";
  const syllableCount = Math.max(1, Math.min(4, Math.ceil(activeWord.length / 3.2)));
  const syllableWave = Math.abs(Math.sin(wordProgress * syllableCount * Math.PI));
  const onsetFade = clamp(localF / 2, 0, 1);
  const tailFade = clamp((totalFrames - localF) / 2, 0, 1);
  const isAccentWord = chunk.accentWordIndex === activeWordIndex;
  const boost = isAccentWord ? 1.24 : 1.0;

  const tSec = frame / Math.max(1, fps);
  const microHarmonic = 0.78 + 0.22 * Math.sin(tSec * 28.0);
  const amplitude = clamp((0.28 + 0.62 * syllableWave) * boost * onsetFade * tailFade * microHarmonic, 0.08, 1);
  const talkOpen = clamp(amplitude * 0.86, 0.08, 0.88);
  const browLift = isAccentWord ? Number((amplitude * 2.4).toFixed(2)) : Number((amplitude * 0.8).toFixed(2));

  const waveformBars = [0, 1, 2, 3, 4, 5].map((bi) => {
    const phase = frame * 0.42 + bi * 1.15;
    const bar = clamp(0.18 + amplitude * (0.48 + 0.42 * Math.abs(Math.sin(phase))), 0.14, 1);
    return Number(bar.toFixed(3));
  });

  return {
    active: true,
    amplitude: Number(amplitude.toFixed(3)),
    talkOpen: Number(talkOpen.toFixed(3)),
    browLift,
    activeWordIndex,
    isAccentWord,
    waveformBars,
  };
};

export interface ImpactCueSpec {
  triggerFrame: number;
  type: "shock" | "glitch";
  durationFrames?: number;
  intensity?: number;
}

export interface ImpactFXState {
  shakeX: number;
  shakeY: number;
  shakeRotDeg: number;
  rgbSplitPx: number;
  flashOpacity: number;
  active: boolean;
}

/** Smooth spring overshoot pop-in helper for kinetic badges, screens, and alerts. */
export const springPopScale = (
  frame: number,
  triggerFrame: number,
  fps = 30,
  damping = 11,
  stiffness = 220
): number => {
  if (frame < triggerFrame) return 0;
  return spring({
    frame: frame - triggerFrame,
    fps,
    config: { damping, stiffness, mass: 0.75 },
  });
};

/**
 * Computes transient 3-5 frame camera impact shake + RGB chromatic aberration split
 * on shock cues without causing sustained multi-frame strobing.
 */
export const computeImpactFX = (frame: number, cues: readonly ImpactCueSpec[]): ImpactFXState => {
  let shakeX = 0;
  let shakeY = 0;
  let shakeRotDeg = 0;
  let rgbSplitPx = 0;
  let flashOpacity = 0;
  let active = false;

  for (const cue of cues) {
    const dur = clamp(Math.round(cue.durationFrames ?? 4), 3, 5);
    const localF = frame - cue.triggerFrame;
    if (localF < 0 || localF >= dur) continue;

    active = true;
    const t = localF / dur;
    const decay = Math.cos(t * Math.PI * 0.5);
    const mag = (cue.intensity ?? 1.0) * decay;
    const sign = localF % 2 === 0 ? 1 : -1;

    shakeX += sign * (6.5 * mag);
    shakeY += (localF % 3 === 1 ? -1 : 1) * (4.5 * mag);
    shakeRotDeg += sign * (0.45 * mag);

    if (cue.type === "glitch") {
      rgbSplitPx = Math.max(rgbSplitPx, 4.2 * decay * (cue.intensity ?? 1.0));
      flashOpacity = Math.max(flashOpacity, localF === 0 ? 0.16 * (cue.intensity ?? 1.0) : 0.05);
    } else {
      rgbSplitPx = Math.max(rgbSplitPx, 3.0 * decay * (cue.intensity ?? 1.0));
      flashOpacity = Math.max(flashOpacity, localF === 0 ? 0.12 * (cue.intensity ?? 1.0) : 0);
    }
  }

  return {
    shakeX: Number(shakeX.toFixed(2)),
    shakeY: Number(shakeY.toFixed(2)),
    shakeRotDeg: Number(shakeRotDeg.toFixed(3)),
    rgbSplitPx: Number(clamp(rgbSplitPx, 0, 6).toFixed(2)),
    flashOpacity: Number(clamp(flashOpacity, 0, 0.22).toFixed(3)),
    active,
  };
};

/** Lightweight chromatic-aberration RGB edge split & brief transient key flash (no full-screen blur). */
export const ChromaticGlitchOverlay: React.FC<{
  fx: ImpactFXState;
  flashColor?: string;
}> = ({ fx, flashColor = "#E0F2FE" }) => {
  if (!fx.active && fx.rgbSplitPx <= 0.2 && fx.flashOpacity <= 0.01) return null;
  const off = fx.rgbSplitPx;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 42 }}>
      {off > 0.2 ? (
        <>
          <div
            style={{
              position: "absolute",
              inset: 0,
              boxShadow: `inset ${off.toFixed(1)}px 0 0 rgba(239, 68, 68, 0.42), inset -${off.toFixed(1)}px 0 0 rgba(56, 189, 248, 0.42)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "27%",
              height: 18,
              backgroundColor: "rgba(56, 189, 248, 0.14)",
              transform: `translateX(${(off * 3.5).toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "68%",
              height: 14,
              backgroundColor: "rgba(239, 68, 68, 0.16)",
              transform: `translateX(-${(off * 3.2).toFixed(1)}px)`,
            }}
          />
        </>
      ) : null}
      {fx.flashOpacity > 0.01 ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: flashColor,
            opacity: fx.flashOpacity,
          }}
        />
      ) : null}
    </div>
  );
};

export interface ImpactFXProps {
  frame: number;
  cues: readonly ImpactCueSpec[];
  flashColor?: string;
  children: React.ReactNode;
}

export const ImpactFX: React.FC<ImpactFXProps> = ({ frame, cues, flashColor, children }) => {
  const fx = computeImpactFX(frame, cues);
  const transform = fx.active
    ? `translate(${fx.shakeX}px, ${fx.shakeY}px) rotate(${fx.shakeRotDeg}deg)`
    : undefined;
  return (
    <div style={{ width: "100%", height: "100%", transformOrigin: "50% 50%", transform }}>
      {children}
      <ChromaticGlitchOverlay fx={fx} flashColor={flashColor} />
    </div>
  );
};

export const cinemaMaterialIds = (uid: string) => ({
  metal: `cm-metal-${uid}`,
  metalStreaks: `cm-metal-pat-${uid}`,
  asphalt: `cm-asphalt-${uid}`,
  glass: `cm-glass-${uid}`,
  fabric: `cm-fabric-${uid}`,
});

/**
 * Lightweight reusable SVG material definitions:
 * brushed metal gradients/streaks, matte asphalt/concrete micro-grain,
 * diagonal glossy screen reflections, and soft fabric cel-shading gradient.
 */
export const CinemaMaterialDefs: React.FC<{
  uid: string;
  metalLight?: string;
  metalDark?: string;
}> = ({ uid, metalLight = "#475569", metalDark = "#1E293B" }) => {
  const ids = cinemaMaterialIds(uid);
  return (
    <defs>
      <linearGradient id={ids.metal} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={metalLight} />
        <stop offset="38%" stopColor="#334155" />
        <stop offset="62%" stopColor={metalLight} stopOpacity="0.92" />
        <stop offset="100%" stopColor={metalDark} />
      </linearGradient>
      <pattern id={ids.metalStreaks} width="24" height="24" patternUnits="userSpaceOnUse">
        <line x1="0" y1="5" x2="24" y2="5" stroke="rgba(255,255,255,0.045)" strokeWidth="1.2" />
        <line x1="0" y1="14" x2="24" y2="14" stroke="rgba(0,0,0,0.06)" strokeWidth="1.2" />
        <line x1="0" y1="21" x2="24" y2="21" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
      </pattern>
      <pattern id={ids.asphalt} width="26" height="26" patternUnits="userSpaceOnUse">
        <circle cx="5" cy="6" r="1.2" fill="rgba(255,255,255,0.038)" />
        <circle cx="17" cy="11" r="1.4" fill="rgba(2,6,23,0.08)" />
        <circle cx="9" cy="21" r="1.1" fill="rgba(255,255,255,0.028)" />
        <circle cx="22" cy="22" r="1.3" fill="rgba(2,6,23,0.06)" />
      </pattern>
      <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
        <stop offset="45%" stopColor="#E0F2FE" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={ids.fabric} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
        <stop offset="55%" stopColor="rgba(255,255,255,0)" />
        <stop offset="100%" stopColor="rgba(15,23,42,0.22)" />
      </linearGradient>
    </defs>
  );
};

/**
 * Diegetic colored bounce light cast from active screens, warning beacons,
 * plasma arcs, or streetlamps onto character faces, cheeks, and shoulders.
 */
export const RimLightOverlay: React.FC<{
  sourceX: number;
  sourceY: number;
  targetX?: number;
  targetY?: number;
  targetScale?: number;
  facingSide?: "left" | "right";
  color: string;
  intensity?: number;
  radius?: number;
}> = ({
  sourceX,
  sourceY,
  targetX,
  targetY,
  targetScale = 1.48,
  facingSide = "right",
  color,
  intensity = 0.72,
  radius = 340,
}) => {
  const uid = useId().replace(/:/g, "");
  const sideSign = facingSide === "right" ? 1 : -1;
  const clampedInt = clamp(intensity, 0, 1);

  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`rimSrc-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity={0.34 * clampedInt} />
          <stop offset="55%" stopColor={color} stopOpacity={0.12 * clampedInt} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`rimFace-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity={0.28 * clampedInt} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={sourceX} cy={sourceY} r={radius} fill={`url(#rimSrc-${uid})`} />
      {targetX !== undefined && targetY !== undefined ? (
        <g transform={`translate(${targetX.toFixed(1)}, ${targetY.toFixed(1)}) scale(${targetScale.toFixed(3)})`}>
          <ellipse cx={16 * sideSign} cy={-165} rx={115} ry={145} fill={`url(#rimFace-${uid})`} />
          <path
            d={`M ${(40 * sideSign).toFixed(1)} -234 Q ${(62 * sideSign).toFixed(1)} -194 ${(42 * sideSign).toFixed(1)} -150`}
            fill="none"
            stroke={color}
            strokeWidth={5.5}
            strokeLinecap="round"
            opacity={0.78 * clampedInt}
          />
          <path
            d={`M ${(32 * sideSign).toFixed(1)} -122 Q ${(54 * sideSign).toFixed(1)} -92 ${(46 * sideSign).toFixed(1)} -38`}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.68 * clampedInt}
          />
          <circle cx={(18 * sideSign).toFixed(1)} cy={-174} r={14} fill={color} opacity={0.18 * clampedInt} />
        </g>
      ) : null}
    </g>
  );
};

export type ForegroundDepthPreset =
  | "none"
  | "grocery_lane"
  | "car_cabin"
  | "hospital_corridor"
  | "port_railing"
  | "control_console"
  | "street_curb";

/**
 * 3-plane 2.5D parallax & optical depth stage:
 * - Background plane (`0.55x` parallax, `blur(2.4px)` subtle architectural softness)
 * - Midground plane (`1.0x`, razor-sharp hero & interactive prop staging)
 * - Foreground plane (`1.35x` parallax, `blur(4.5px)` dark foreground silhouette framing + motes)
 * Uses GPU-composited per-plane CSS blur without any full-screen `backdropFilter`.
 */
export const DepthStageLayer: React.FC<{
  cameraX: number;
  frame: number;
  stageWidth?: number;
  stageHeight?: number;
  foregroundPreset?: ForegroundDepthPreset;
  moteColor?: string;
  rainStreaks?: boolean;
  background: React.ReactNode;
  midground: React.ReactNode;
  foregroundExtra?: React.ReactNode;
}> = ({
  cameraX,
  frame,
  stageWidth = 1080,
  stageHeight = 1920,
  foregroundPreset = "none",
  moteColor = "#E2E8F0",
  rainStreaks = false,
  background,
  midground,
  foregroundExtra,
}) => {
  const bgX = cameraX * 0.55;
  const fgX = cameraX * 1.35;
  const isVertical = stageHeight > stageWidth;
  const vb = `0 0 ${stageWidth} ${stageHeight}`;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${bgX.toFixed(1)}px, 0, 0) scale(1.035)`,
          filter: "blur(2.2px)",
          pointerEvents: "none",
        }}
      >
        <svg viewBox={vb} style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
          {background}
        </svg>
      </div>

      <div style={{ position: "absolute", inset: 0 }}>
        <svg viewBox={vb} style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
          {midground}
        </svg>
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate3d(${fgX.toFixed(1)}px, 0, 0)`,
          filter: "blur(4.2px)",
          pointerEvents: "none",
          opacity: 0.9,
        }}
      >
        <svg viewBox={vb} style={{ width: "100%", height: "100%", display: "block", overflow: "visible" }}>
          {foregroundPreset === "grocery_lane" ? (
            <g fill="#020617" opacity={0.62}>
              <rect x={-140} y={stageHeight - 430} width={220} height={460} rx={24} />
              <rect x={stageWidth - 90} y={stageHeight - 360} width={210} height={420} rx={24} />
            </g>
          ) : foregroundPreset === "car_cabin" ? (
            <g fill="#020617" opacity={0.86}>
              <polygon points="-140,0 130,0 24,1420 -140,1420" />
              <polygon points={`${stageWidth + 140},0 ${stageWidth - 130},0 ${stageWidth - 24},1420 ${stageWidth + 140},1420`} />
              <path d={`M -140 ${stageHeight - 540} Q ${stageWidth * 0.5} ${stageHeight - 660} ${stageWidth + 140} ${stageHeight - 540} L ${stageWidth + 140} ${stageHeight + 120} L -140 ${stageHeight + 120} Z`} opacity={0.65} />
            </g>
          ) : foregroundPreset === "hospital_corridor" ? (
            <g fill="#020617" opacity={0.55}>
              <rect x={-120} y={-80} width={165} height={stageHeight + 160} />
              <rect x={stageWidth - 55} y={-80} width={175} height={stageHeight + 160} />
            </g>
          ) : foregroundPreset === "port_railing" ? (
            <g stroke="#020617" fill="#020617" opacity={0.68}>
              <rect x={-160} y={stageHeight - 340} width={stageWidth + 320} height={36} />
              {[80, 420, 760, 1000].map((px, idx) => (
                <rect key={`pr-${idx}`} x={px} y={stageHeight - 340} width={26} height={380} />
              ))}
            </g>
          ) : foregroundPreset === "control_console" ? (
            <g fill="#020617" opacity={0.68}>
              <path d={`M -140 ${stageHeight - 310} Q ${stageWidth * 0.5} ${stageHeight - 360} ${stageWidth + 140} ${stageHeight - 310} L ${stageWidth + 140} ${stageHeight + 140} L -140 ${stageHeight + 140} Z`} />
            </g>
          ) : foregroundPreset === "street_curb" ? (
            <g fill="#020617" opacity={0.6}>
              <rect x={-110} y={stageHeight - 580} width={150} height={640} rx={22} />
            </g>
          ) : null}

          {rainStreaks
            ? Array.from({ length: 12 }).map((_, i) => {
                const rx = ((i * 197 + frame * 11) % (stageWidth + 240)) - 120;
                const ry = ((i * 313 + frame * 34) % (stageHeight * 0.65));
                return (
                  <line
                    key={`rn-${i}`}
                    x1={rx}
                    y1={ry}
                    x2={rx - 22}
                    y2={ry + 78}
                    stroke="#93C5FD"
                    strokeWidth={3}
                    opacity={0.28}
                    strokeLinecap="round"
                  />
                );
              })
            : Array.from({ length: isVertical ? 8 : 10 }).map((_, i) => {
                const mx = ((i * 223 + frame * (1.2 + (i % 3) * 0.4)) % (stageWidth + 120)) - 60;
                const my = 240 + ((i * 191 + Math.sin(frame * 0.05 + i) * 35) % (stageHeight - 620));
                const mr = 4 + (i % 3) * 2.5;
                return <circle key={`mt-${i}`} cx={mx} cy={my} r={mr} fill={moteColor} opacity={0.24} />;
              })}
          {foregroundExtra}
        </svg>
      </div>
    </div>
  );
};

export interface BlackoutTimerSpec {
  clockText: string;
  statusText: string;
  accentColor: string;
  jumpProgress: number;
}

const getTimerForScene = (sceneId: string, localFrame: number): BlackoutTimerSpec => {
  const jumpProgress = clamp(1 - localFrame / 8, 0, 1);
  switch (sceneId) {
    case "hook_blackout":
      return {
        clockText: localFrame < 6 ? "00:00" : "00:01",
        statusText: localFrame < 6 ? "DROP" : "OFFLINE",
        accentColor: "#EF4444",
        jumpProgress,
      };
    case "minute_one_freeze":
      return { clockText: "00:01", statusText: "FREEZE", accentColor: "#FF6B6B", jumpProgress };
    case "hour_two_gridlock":
      return { clockText: "02:00", statusText: "OFFLINE", accentColor: "#F97316", jumpProgress };
    case "hour_eight_hospitals":
      return { clockText: "08:00", statusText: "OFFLINE", accentColor: "#38BDF8", jumpProgress };
    case "hour_eighteen_grid":
      return { clockText: "18:00", statusText: "GRID LOSS", accentColor: "#F59E0B", jumpProgress };
    case "hour_thirty_analog":
      return { clockText: "30:00", statusText: "ANALOG", accentColor: "#94A3B8", jumpProgress };
    case "hour_fortytwo_reboot": {
      const statusText = localFrame < 103 ? "REBOOTING" : localFrame < 159 ? "SURGE!" : "503 CRASH";
      const accentColor = localFrame < 103 ? "#34D399" : localFrame < 159 ? "#FACC15" : "#EF4444";
      return { clockText: "42:00", statusText, accentColor, jumpProgress };
    }
    case "closing_punch":
    default:
      return { clockText: "42:00+", statusText: "ONLINE", accentColor: "#34D399", jumpProgress };
  }
};

/**
 * Escalating dark-glass monospace timeline HUD anchored cleanly below the ghosted
 * SABLE EXPLAINS watermark (`y = 188`) and safely above all callout zones (`y >= 310`).
 */
export const BlackoutTimerHUD: React.FC<{
  sceneId: string;
  localFrame: number;
  y?: number;
}> = ({ sceneId, localFrame, y = 188 }) => {
  const spec = getTimerForScene(sceneId, localFrame);
  const pulse = 1 + interpolate(spec.jumpProgress, [0, 1], [0, 0.06], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glitchOff = spec.jumpProgress > 0.25 ? (localFrame % 2 === 0 ? 2 : -2) : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 44,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "7px 18px",
          borderRadius: 999,
          backgroundColor: "rgba(9, 13, 24, 0.72)",
          border: `1.5px solid ${spec.accentColor}66`,
          boxShadow: "0 6px 18px rgba(2, 6, 23, 0.45)",
          transform: `scale(${pulse.toFixed(3)})`,
        }}
      >
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: spec.accentColor,
            boxShadow: `0 0 10px ${spec.accentColor}`,
          }}
        />
        <span
          style={{
            fontFamily: "JetBrainsMono, GeistMono, monospace",
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: "#F8FAFC",
            textShadow:
              glitchOff !== 0
                ? `${glitchOff}px 0 rgba(239,68,68,0.8), ${-glitchOff}px 0 rgba(56,189,248,0.8)`
                : undefined,
          }}
        >
          {spec.clockText}
        </span>
        <span
          style={{
            fontFamily: "JetBrainsMono, GeistMono, monospace",
            fontSize: 16,
            fontWeight: 700,
            letterSpacing: "0.1em",
            color: spec.accentColor,
          }}
        >
          {spec.statusText}
        </span>
      </div>
    </div>
  );
};
