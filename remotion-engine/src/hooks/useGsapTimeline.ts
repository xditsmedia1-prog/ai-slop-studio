import { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import gsap from "gsap";

/**
 * Deterministic GSAP timeline controller strictly locked to Remotion's useCurrentFrame().
 * Initializes a PAUSED GSAP timeline and scrubs its progress per frame so parallel headless
 * Chromium workers never desync or drift on wall-clock rAF.
 */
export const useGsapTimeline = <T extends HTMLElement = HTMLDivElement>(
  buildTimeline: (tl: gsap.core.Timeline, root: T) => void,
  durationInFrames?: number,
  deps: React.DependencyList = []
) => {
  const scopeRef = useRef<T>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const frame = useCurrentFrame();
  const { durationInFrames: compDur } = useVideoConfig();
  const total = Math.max(1, durationInFrames ?? compDur);

  useEffect(() => {
    const el = scopeRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      buildTimeline(tl, el);
      tlRef.current = tl;
    }, scopeRef);
    return () => {
      ctx.revert();
      tlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    if (tlRef.current) {
      const progress = Math.min(1, Math.max(0, frame / total));
      tlRef.current.progress(progress);
    }
  }, [frame, total]);

  return scopeRef;
};
