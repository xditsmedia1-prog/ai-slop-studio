import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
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
import { AnidoodleCanvas } from "../anidoodle/AnidoodleCanvas";
import { ANIDOODLE_REGISTRY, type ProceduralEngineId } from "../anidoodle/registry";
import { AgencyPaperCallout } from "../editorial/AgencyPaperCallout";
import { AubergineEditorialCard } from "../editorial/AubergineEditorialCard";
import { ClassicCaptions, type ClassicCaptionMode } from "../editorial/ClassicCaptions";
import { CobaltHandleBlock } from "../editorial/CobaltHandleBlock";
import { EditorialBrollPanel } from "../editorial/EditorialBrollPanel";
import { PeriwinkleTapeBlock } from "../editorial/PeriwinkleTapeBlock";
import { TalkingHeadFocalType } from "../editorial/TalkingHeadFocalType";
import { useGsapTimeline } from "../hooks/useGsapTimeline";
import { loadStudioFonts, resolvePalette, type EditorialPalette } from "../theme/palettes";
import type { EditorialCue, MasterProps } from "../types";

const interpolateFaceCenter = (faceTrack: MasterProps["faceTrack"], t: number): { cx: number; cy: number } => {
  if (!faceTrack.length) return { cx: 0.5, cy: 0.42 };
  if (t <= faceTrack[0].t) return { cx: faceTrack[0].cx, cy: faceTrack[0].cy };
  const last = faceTrack[faceTrack.length - 1];
  if (t >= last.t) return { cx: last.cx, cy: last.cy };
  for (let i = 0; i < faceTrack.length - 1; i++) {
    const a = faceTrack[i];
    const b = faceTrack[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(1e-4, b.t - a.t);
      const u = (t - a.t) / span;
      return {
        cx: a.cx + (b.cx - a.cx) * u,
        cy: a.cy + (b.cy - a.cy) * u,
      };
    }
  }
  return { cx: 0.5, cy: 0.42 };
};

const EditorialCueRenderer: React.FC<{
  cue: EditorialCue;
  palette: EditorialPalette;
  enableGsap?: boolean;
}> = ({ cue, palette, enableGsap = true }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Optional GSAP scrubbed subtlety (progress indicator / micro architectural motion)
  const gsapRef = useGsapTimeline<HTMLDivElement>(
    (tl, root) => {
      if (!enableGsap) return;
      tl.fromTo(
        root,
        { y: 18, opacity: 0.92 },
        { y: 0, opacity: 1, duration: 1, ease: "power2.out" }
      );
    },
    Math.min(20, durationInFrames),
    [enableGsap, cue.id]
  );

  const preset = cue.preset || "agency-paper";
  const exitStart = Math.max(12, durationInFrames - 8);
  const fadeOut = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (cue.kind === "anidoodle_cutaway") {
    const engId = (cue.proceduralStyle || "blueprint") as Exclude<ProceduralEngineId, "none">;
    const mod = ANIDOODLE_REGISTRY[engId] || ANIDOODLE_REGISTRY.blueprint;
    const pop = spring({ frame, fps, config: { damping: 18, stiffness: 170, mass: 0.7 } });
    return (
      <div
        ref={gsapRef}
        style={{
          width: 780,
          background: palette.surface,
          borderRadius: 20,
          padding: 18,
          boxShadow: "0 24px 60px rgba(0,0,0,0.22)",
          border: `3px solid ${palette.isDark ? "rgba(255,255,255,0.14)" : "#121212"}`,
          transform: `scale(${0.92 + 0.08 * pop})`,
          opacity: fadeOut,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, padding: "0 6px" }}>
          <span style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 16, fontWeight: 700, color: palette.accent }}>
            {mod.label.toUpperCase()} · {cue.headline.toUpperCase()}
          </span>
          <span style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 15, color: palette.sub }}>ANIDOODLE ENGINE</span>
        </div>
        <div style={{ width: "100%", height: 520, borderRadius: 12, overflow: "hidden", background: "#0F2942" }}>
          <AnidoodleCanvas film={mod.film} scale={0.75} startAtProgress={0.5} playbackRate={2.2} />
        </div>
      </div>
    );
  }

  if (cue.kind === "editorial_chart") {
    return (
      <div ref={gsapRef} style={{ opacity: fadeOut }}>
        <EditorialBrollPanel
          headline={cue.headline}
          subtext={cue.subtext}
          badgeText={cue.badgeText}
          palette={palette}
          kind="chart"
          compact={cue.layerMode === "overlay_top"}
        />
      </div>
    );
  }

  // Editorial reference typography lockup matching Desktop/asset refs
  const words = cue.subtext.split(/\s+/).filter(Boolean);
  const compact = cue.layerMode === "overlay_top";

  if (preset === "cobalt-handle") {
    return (
      <div ref={gsapRef} style={{ opacity: fadeOut }}>
        <CobaltHandleBlock
          topLine={words.slice(0, 2).join(" ") || "your message"}
          midLine={words.slice(2, 4).join(" ") || "deserves"}
          heroItalic={cue.headline.toLowerCase()}
          bgColor={palette.bg}
          inkColor={palette.ink}
          cobaltColor={palette.accent === "#D92D20" ? "#003EE5" : palette.accent}
          compact={compact}
        />
      </div>
    );
  }

  if (preset === "periwinkle-tape") {
    const l1 = words.slice(0, 3).join(" ");
    const l2 = words.slice(3, 6).join(" ") || cue.headline;
    return (
      <div ref={gsapRef} style={{ opacity: fadeOut }}>
        <PeriwinkleTapeBlock
          lines={[
            { text: l1 || "Visual sync beats", highlightWord: words[1] },
            { text: l2, highlightWord: cue.headline },
          ]}
          bgColor={palette.bg}
          inkColor={palette.ink}
          tapeColor={palette.accent === "#D92D20" ? "#9D92FF" : palette.accent}
          compact={compact}
        />
      </div>
    );
  }

  if (preset === "aubergine-print") {
    return (
      <div ref={gsapRef} style={{ opacity: fadeOut }}>
        <AubergineEditorialCard
          title={cue.headline}
          kicker={cue.badgeText || "KEY SIGNAL"}
          compact={compact}
        />
      </div>
    );
  }

  // Default: agency-paper (Ref: typography 3.png)
  return (
    <div ref={gsapRef} style={{ opacity: fadeOut }}>
      <AgencyPaperCallout
        topCapsLine1={words.slice(0, 2).join(" ") || "STOP"}
        topCapsLine2={words.slice(2, 4).join(" ") || "DOING THIS"}
        selectionLine={cue.subtext.slice(0, 28)}
        bottomLinePrefix="— FOCUS ON"
        circledFocus={cue.headline.toUpperCase()}
        bubbleText={cue.badgeText || "DON'T SKIP THIS."}
        marginNote={cue.noteText || "KEY POINT."}
        paperColor={palette.bg}
        inkColor={palette.ink}
        redInkColor={palette.accent}
        compact={compact}
      />
    </div>
  );
};

/**
 * Unified 4-Layer 2.5D Master Composition:
 *  Layer 1 (Bottom):   Reframed & face-tracked talking-head video (or matte editorial surface on full cutaways)
 *  Layer 2 (Middle-A): Motion graphics / Anidoodle / Reference editorial panels (behind speaker if alpha exists!)
 *  Layer 3 (Middle-B): Optional SAM 2.1 / GrabCut rotoscoped foreground presenter
 *  Layer 4 (Top HUD):  Editorial Focal Captions (Screenshot 2026-11-04) or clean classic captions
 */
export const MasterTalkingHead: React.FC<MasterProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const currentTime = frame / fps;

  const [fontHandle] = useState(() => delayRender("Load anti-slop fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const cfg = props.config || {};
  const paletteId = cfg.visualSystem?.palette || "agency-cream";
  const palette = resolvePalette(paletteId, cfg.visualSystem?.customPalette);
  const captionStyle = cfg.captions?.style || "FOCAL_REC";
  const captionAccent = cfg.captions?.accentColor || (paletteId === "aubergine-cream" ? "#DDFB52" : "#DDFB52");
  const showRecDot = cfg.captions?.showRecDot ?? true;
  const enableGsap = cfg.motionAndArt?.enableGsapScrub ?? true;

  // Dynamic Reframe transform if source video aspect != target aspect
  const srcRatio = props.sourceWidth / Math.max(1, props.sourceHeight);
  const dstRatio = width / Math.max(1, height);
  const needCrop = Math.abs(srcRatio - dstRatio) > 0.08;
  const faceCenter = interpolateFaceCenter(props.faceTrack || [], currentTime);
  const cropShiftX = needCrop ? (0.5 - faceCenter.cx) * 38 : 0;

  // Determine whether current frame sits inside a split-card or full graphic cue
  const activeCue = props.cues.find((c) => currentTime >= c.t && currentTime <= c.t + c.dur);
  const isSplitOrBehind = activeCue && activeCue.layerMode !== "overlay_top";

  return (
    <AbsoluteFill style={{ backgroundColor: palette.bg, overflow: "hidden" }}>
      {/* Subtle Paper Grain / Editorial Base Texture */}
      {cfg.visualSystem?.useFilmGrain !== false && (
        <AbsoluteFill
          style={{
            backgroundImage:
              "radial-gradient(rgba(0,0,0,0.03) 1px, transparent 0), radial-gradient(rgba(255,255,255,0.03) 1px, transparent 0)",
            backgroundSize: "18px 18px",
            backgroundPosition: "0 0, 9px 9px",
            pointerEvents: "none",
          }}
        />
      )}

      {/* LAYER 1: Main Talking-Head Footage */}
      {props.videoSrc ? (
        <AbsoluteFill
          style={{
            transform: `translateX(${cropShiftX}%) scale(${isSplitOrBehind && !props.speakerAlphaSrc ? 1.04 : 1})`,
          }}
        >
          <OffthreadVideo
            src={staticFile(props.videoSrc)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      ) : null}

      {/* Dimmer or Top Editorial Card Layer when Cue is active */}
      {props.cues.map((cue) => {
        const fromF = Math.max(0, Math.round(cue.t * fps));
        const durF = Math.max(15, Math.round(cue.dur * fps));
        const isTopOverlay = cue.layerMode === "overlay_top";
        return (
          <Sequence key={cue.id} from={fromF} durationInFrames={durF}>
            {!isTopOverlay && !props.speakerAlphaSrc && (
              <AbsoluteFill style={{ backgroundColor: palette.bg, opacity: 0.92 }} />
            )}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: isTopOverlay ? 95 : "38%",
                transform: isTopOverlay ? "scale(0.84)" : "translateY(-50%)",
                transformOrigin: "top center",
                display: "flex",
                justifyContent: "center",
                padding: "0 48px",
                zIndex: props.speakerAlphaSrc ? 18 : 30,
              }}
            >
              <EditorialCueRenderer cue={cue} palette={palette} enableGsap={enableGsap} />
            </div>
          </Sequence>
        );
      })}

      {/* LAYER 3: Optional 2.5D Rotoscoped Presenter Foreground Cutout */}
      {props.speakerAlphaSrc && (
        <AbsoluteFill style={{ zIndex: 25, transform: `translateX(${cropShiftX}%)` }}>
          <OffthreadVideo
            src={staticFile(props.speakerAlphaSrc)}
            muted
            transparent
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      )}

      {/* LAYER 4: Kinetic Captions & Focal Talking-Head Lockup */}
      {captionStyle === "FOCAL_REC" ? (
        <TalkingHeadFocalType
          phrases={props.phrases}
          currentTime={currentTime}
          yNorm={props.captionYNorm}
          accentColor={captionAccent}
          onLightSurface={Boolean(isSplitOrBehind && !palette.isDark && !props.speakerAlphaSrc)}
          showRecDot={showRecDot}
        />
      ) : (
        <ClassicCaptions
          words={props.words}
          currentTime={currentTime}
          styleMode={captionStyle as ClassicCaptionMode}
          yNorm={props.captionYNorm}
          accentColor={captionAccent}
        />
      )}
    </AbsoluteFill>
  );
};
