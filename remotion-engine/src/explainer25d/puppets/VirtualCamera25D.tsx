import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import {
  type CameraDriftSpec,
  type CameraEasingName,
  type CameraKeyframe,
  type CameraState25D,
  FOREGROUND_SILHOUETTE_DEPTH,
  MIN_CAMERA_OVERSCAN_PX,
  type ParallaxDepthBand,
  computeParallaxPlaneTransform,
  evaluateCameraTimeline,
} from "./cameraCraft";

export interface VirtualCamera25DContextValue {
  camera: CameraState25D;
  frame: number;
  width: number;
  height: number;
  bgBlurPx: number;
  overscanPx: number;
}

const DEFAULT_CAMERA_CONTEXT: VirtualCamera25DContextValue = {
  camera: {
    x: 0,
    y: 0,
    zoom: 1,
    rotate: 0,
    activeSegmentIndex: 0,
    segmentProgress: 0,
    easedProgress: 0,
    easing: "aeSmoothGlide",
  },
  frame: 0,
  width: 1080,
  height: 1920,
  bgBlurPx: 0,
  overscanPx: 240,
};

const Camera25DContext = createContext<VirtualCamera25DContextValue>(DEFAULT_CAMERA_CONTEXT);

/** Hook exposing the live interpolated `CameraState25D` inside `<VirtualCamera25D>`. */
export const useVirtualCamera25D = (): VirtualCamera25DContextValue =>
  useContext(Camera25DContext);

const DEFAULT_AMBIENT_DRIFT: CameraDriftSpec = {
  ampX: 3.0,
  ampY: 2.5,
  ampZoom: 0.004,
  ampRotate: 0.1,
  speed: 0.026,
};

export interface VirtualCamera25DProps {
  /** Multi-keyframe camera timeline (`[{ frame, x, y, zoom, rotate?, easing? }]`). */
  keyframes: readonly CameraKeyframe[];
  /** Optional explicit frame override; defaults to Remotion `useCurrentFrame()`. */
  frame?: number;
  /** Logical stage width (default `1080` for 9:16 Shorts). */
  width?: number;
  /** Logical stage height (default `1920` for 9:16 Shorts). */
  height?: number;
  /** Default AE speed-graph easing curve when a keyframe omits `easing`. */
  defaultEasing?: CameraEasingName;
  /** Subtle ambient handheld breathing drift; pass `false` for locked keyframe moves. */
  drift?: CameraDriftSpec | false;
  /** Lower zoom safety bound (default `0.25`). */
  clampMinZoom?: number;
  /** Upper zoom safety bound (default `12`). */
  clampMaxZoom?: number;
  /** Optional stage backing fill preventing bright frame-edge flashes during deep zooms. */
  backgroundColor?: string;
  /** Subtle depth-of-field blur (typically `1.5–3px`) automatically applied to `depth="bg"` planes. */
  bgBlurPx?: number;
  /** Optional `1.35x` foreground silhouette layer (desk edge, foliage, arch pillar) with soft corner blur. */
  foregroundLayer?: React.ReactNode;
  /** Soft edge blur on `foregroundLayer` in px (default `3.5`). */
  foregroundBlurPx?: number;
  /** Enforced overscan bleed in px (`>= 160`, default `240`). */
  overscanPx?: number;
  /** Optional subtle pure-SVG directional whip-pan speed streaks. */
  motionStreak?: { strength: number; dir?: 1 | -1 };
  /** Screen-space overlay layer unaffected by camera moves (grain, captions, watermark). */
  overlay?: React.ReactNode;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * After Effects–style multi-plane 2.5D virtual camera stage.
 * Nest `<ParallaxPlane depth="bg" | "mid" | "hero" | "fg">` layers inside to gain
 * automatic depth separation on continuous zoom-ins, zoom-outs, pans, and match-dives.
 */
export const VirtualCamera25D: React.FC<VirtualCamera25DProps> = ({
  keyframes,
  frame,
  width = 1080,
  height = 1920,
  defaultEasing = "aeSmoothGlide",
  drift,
  clampMinZoom,
  clampMaxZoom,
  backgroundColor,
  bgBlurPx = 0,
  foregroundLayer,
  foregroundBlurPx = 3.5,
  overscanPx = 240,
  motionStreak,
  overlay,
  style,
  children,
}) => {
  const currentFrame = useCurrentFrame();
  const activeFrame = frame ?? currentFrame;
  const resolvedDrift = drift === false ? undefined : (drift ?? DEFAULT_AMBIENT_DRIFT);
  const safeOverscan = Math.max(MIN_CAMERA_OVERSCAN_PX, overscanPx);
  const safeBgBlur = Math.max(0, Math.min(4, bgBlurPx));

  const camera = useMemo(
    () =>
      evaluateCameraTimeline(activeFrame, keyframes, {
        defaultEasing,
        clampMinZoom,
        clampMaxZoom,
        drift: resolvedDrift,
      }),
    [activeFrame, keyframes, defaultEasing, clampMinZoom, clampMaxZoom, resolvedDrift]
  );

  const ctxValue = useMemo<VirtualCamera25DContextValue>(
    () => ({
      camera,
      frame: activeFrame,
      width,
      height,
      bgBlurPx: safeBgBlur,
      overscanPx: safeOverscan,
    }),
    [camera, activeFrame, width, height, safeBgBlur, safeOverscan]
  );

  const streakStrength = motionStreak?.strength ?? 0;

  return (
    <Camera25DContext.Provider value={ctxValue}>
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          backgroundColor,
          ...style,
        }}
      >
        {children}
        {foregroundLayer ? (
          <ParallaxPlane
            depth={FOREGROUND_SILHOUETTE_DEPTH}
            blurPx={Math.max(0, foregroundBlurPx)}
            zIndex={28}
          >
            {foregroundLayer}
          </ParallaxPlane>
        ) : null}
        {streakStrength > 0.04 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 31,
              opacity: Math.min(0.45, streakStrength * 0.34),
            }}
          >
            <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "100%", display: "block" }}>
              {[0.16, 0.29, 0.44, 0.58, 0.72, 0.84].map((ry, i) => {
                const y = ry * height;
                const dir = motionStreak?.dir ?? 1;
                const x1 = dir > 0 ? -60 + i * 110 : width + 60 - i * 110;
                const x2 = x1 + dir * (260 + (i % 3) * 140);
                return (
                  <line
                    key={`wk-${i}`}
                    x1={x1}
                    y1={y}
                    x2={x2}
                    y2={y}
                    stroke="#FFFDF8"
                    strokeWidth={3 + (i % 2) * 2.5}
                    strokeLinecap="round"
                    opacity={0.45 + (i % 3) * 0.14}
                  />
                );
              })}
            </svg>
          </div>
        ) : null}
        {overlay}
      </div>
    </Camera25DContext.Provider>
  );
};

export interface ParallaxPlaneProps {
  /** Depth band (`"bg": 0.55`, `"mid": 0.85`, `"hero": 1.0`, `"fg": 1.25`) or custom multiplier. */
  depth: ParallaxDepthBand | number;
  /** Optional per-plane optical depth-of-field blur in px (never uses full-screen frosted blur). */
  blurPx?: number;
  opacity?: number;
  pointerEvents?: "none" | "auto";
  /** Wraps children inside a full-stage `overflow: "visible"` `<svg>` by default. */
  asSvg?: boolean;
  zIndex?: number;
  /** Optional explicit camera override when mounting outside `<VirtualCamera25D>`. */
  cameraOverride?: Pick<CameraState25D, "x" | "y" | "zoom" | "rotate">;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Single depth plane driven by the enclosing `<VirtualCamera25D>`.
 * Pairs smoothly with pure-code SVG overscan backdrops and `PaperCutoutGroup` heroes.
 */
export const ParallaxPlane: React.FC<ParallaxPlaneProps> = ({
  depth,
  blurPx,
  opacity,
  pointerEvents = "none",
  asSvg = true,
  zIndex,
  cameraOverride,
  style,
  children,
}) => {
  const { camera, width, height, bgBlurPx } = useVirtualCamera25D();
  const activeCamera = cameraOverride ?? camera;
  const plane = computeParallaxPlaneTransform(activeCamera, depth);
  const resolvedBlur = blurPx ?? (depth === "bg" ? bgBlurPx : 0);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: plane.transform,
        filter: resolvedBlur && resolvedBlur > 0 ? `blur(${resolvedBlur.toFixed(2)}px)` : undefined,
        opacity,
        pointerEvents,
        zIndex,
        willChange: "transform",
        ...style,
      }}
    >
      {asSvg ? (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{
            width: "100%",
            height: "100%",
            display: "block",
            overflow: "visible",
          }}
        >
          {children}
        </svg>
      ) : (
        children
      )}
    </div>
  );
};
