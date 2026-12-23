import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import {
  type CameraDriftSpec,
  type CameraEasingName,
  type CameraKeyframe,
  type CameraState25D,
  type ParallaxDepthBand,
  computeParallaxPlaneTransform,
  evaluateCameraTimeline,
} from "./cameraCraft";

export interface VirtualCamera25DContextValue {
  camera: CameraState25D;
  frame: number;
  width: number;
  height: number;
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
  overlay,
  style,
  children,
}) => {
  const currentFrame = useCurrentFrame();
  const activeFrame = frame ?? currentFrame;
  const resolvedDrift = drift === false ? undefined : (drift ?? DEFAULT_AMBIENT_DRIFT);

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
    () => ({ camera, frame: activeFrame, width, height }),
    [camera, activeFrame, width, height]
  );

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
  const { camera, width, height } = useVirtualCamera25D();
  const activeCamera = cameraOverride ?? camera;
  const plane = computeParallaxPlaneTransform(activeCamera, depth);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transformOrigin: "50% 50%",
        transform: plane.transform,
        filter: blurPx && blurPx > 0 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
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
