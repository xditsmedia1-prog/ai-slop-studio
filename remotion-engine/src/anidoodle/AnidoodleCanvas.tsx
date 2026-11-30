import React, { useCallback, useEffect, useRef, useState } from "react";
import { continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import type { Ctx, Env, Layer } from "./core";
import { type Film, renderFrame, validate } from "./film";

const surface = (w: number, h: number): Layer => {
  const c =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement("canvas"), { width: w, height: h });
  return { canvas: c, ctx: c.getContext("2d") as unknown as Ctx } as Layer;
};

/**
 * Deterministic Anidoodle Film Canvas host adapter for Remotion 4.x.
 * Drives pure renderFrame(film, ctx, frame, env) strictly from useCurrentFrame().
 */
export const AnidoodleCanvas: React.FC<{
  film: Film;
  scale?: number;
  startAtProgress?: number;
  playbackRate?: number;
  loop?: boolean;
  style?: React.CSSProperties;
}> = ({ film, scale = 1, startAtProgress = 0.5, playbackRate = 2.0, loop = true, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const envRef = useRef<Env | null>(null);
  const [handle] = useState(() => delayRender(`anidoodle "${film.meta.title}"`));
  const done = useCallback(() => continueRender(handle), [handle]);

  const offsetFrames = Math.floor(film.meta.durationFrames * startAtProgress);
  const rawFilmFrame = Math.floor((frame / fps) * film.meta.fps * playbackRate) + offsetFrames;
  const targetFrame = loop
    ? rawFilmFrame % film.meta.durationFrames
    : Math.min(film.meta.durationFrames - 1, rawFilmFrame);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (!envRef.current) {
      const problems = validate(film);
      if (problems.length) throw new Error("anidoodle timeline: " + problems.join("; "));
      envRef.current = {
        W: film.meta.W,
        H: film.meta.H,
        scale,
        cache: new Map(),
        canvas: surface,
        image: () => undefined,
      };
    }
    const ctx = canvas.getContext("2d") as Ctx;
    renderFrame(film, ctx, targetFrame, envRef.current);
    ctx.getImageData(0, 0, 1, 1);
    done();
  }, [targetFrame, film, scale, done]);

  return (
    <canvas
      ref={ref}
      width={Math.round(film.meta.W * scale)}
      height={Math.round(film.meta.H * scale)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "contain",
        display: "block",
        ...style,
      }}
    />
  );
};
