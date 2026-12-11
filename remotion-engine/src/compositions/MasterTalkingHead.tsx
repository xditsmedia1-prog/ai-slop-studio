import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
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
import { HookSlamOverlay } from "../editorial/HookSlamOverlay";
import { PeriwinkleTapeBlock } from "../editorial/PeriwinkleTapeBlock";
import { ProceduralCueScene } from "../editorial/ProceduralCueScene";
import { TalkingHeadFocalType } from "../editorial/TalkingHeadFocalType";
import { computeCueFadeOut, computeCueFrameRange } from "../editorial/cueTiming";
import { computeCoverReframe } from "../editorial/reframeMath";
import { useGsapTimeline } from "../hooks/useGsapTimeline";
import { loadStudioFonts, resolvePalette, type EditorialPalette } from "../theme/palettes";
import type { EditorialCue, MasterProps, PhraseItem } from "../types";

const MAX_SPLIT_5050_WORDS_PER_GROUP = 4;

/**
 * In split_5050 mode, split any 3-line focal phrase (both topKicker and subTrail)
 * or oversized phrase into <=2-line sub-groups so a 3rd line never drops across
 * the y = 960 divider onto light speaker backgrounds.
 */
export function capSplit5050FocalPhrases(phrases: PhraseItem[]): PhraseItem[] {
  const out: PhraseItem[] = [];

  const pushChunked = (chunkWords: PhraseItem["words"], heroIdx: number) => {
    const clean = chunkWords.filter((w) => w.word.trim().length > 0);
    if (clean.length === 0) return;

    if (clean.length <= MAX_SPLIT_5050_WORDS_PER_GROUP) {
      const clampedHero = Math.min(clean.length - 1, Math.max(0, heroIdx));
      out.push({
        start: clean[0].start,
        end: clean[clean.length - 1].end,
        text: clean.map((w) => w.word).join(" "),
        heroWord: clean[clampedHero].word,
        heroIndex: clampedHero,
        words: clean,
      });
      return;
    }

    for (let i = 0; i < clean.length; i += MAX_SPLIT_5050_WORDS_PER_GROUP) {
      const slice = clean.slice(i, i + MAX_SPLIT_5050_WORDS_PER_GROUP);
      const localHero = heroIdx >= i && heroIdx < i + slice.length ? heroIdx - i : 0;
      if (localHero > 0 && localHero < slice.length - 1) {
        pushChunked(slice.slice(0, localHero + 1), localHero);
        pushChunked(slice.slice(localHero + 1), 0);
      } else {
        out.push({
          start: slice[0].start,
          end: slice[slice.length - 1].end,
          text: slice.map((w) => w.word).join(" "),
          heroWord: slice[localHero].word,
          heroIndex: localHero,
          words: slice,
        });
      }
    }
  };

  for (const phrase of phrases) {
    const words = phrase.words.filter((w) => w.word.trim().length > 0);
    if (words.length === 0) {
      out.push(phrase);
      continue;
    }
    const hIdx = Math.min(words.length - 1, Math.max(0, phrase.heroIndex));
    if (hIdx > 0 && hIdx < words.length - 1) {
      pushChunked(words.slice(0, hIdx + 1), hIdx);
      pushChunked(words.slice(hIdx + 1), 0);
    } else {
      pushChunked(words, hIdx);
    }
  }

  return out;
}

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

export const EditorialCueRenderer: React.FC<{
  cue: EditorialCue;
  palette: EditorialPalette;
  enableGsap?: boolean;
  hasVideo?: boolean;
}> = ({ cue, palette, enableGsap = true, hasVideo = false }) => {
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
  const fadeOut = computeCueFadeOut(frame, durationInFrames);

  if (cue.kind === "procedural_scene") {
    const isFullCanvas =
      !hasVideo || cue.layerMode === "behind_speaker" || cue.layerMode === "split_5050";

    if (isFullCanvas) {
      const sceneMode = cue.layerMode === "split_5050" && hasVideo ? "split_top" : "full_916";
      return (
        <AbsoluteFill style={{ opacity: fadeOut }}>
          <ProceduralCueScene sceneId={cue.sceneId || "doom_macro"} mode={sceneMode} />
        </AbsoluteFill>
      );
    }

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
            {(cue.sceneId || "doom_macro").toUpperCase()} · {cue.headline.toUpperCase()}
          </span>
          <span style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 15, color: palette.sub }}>2.5D RIG</span>
        </div>
        <div style={{ position: "relative", width: "100%", height: 520, borderRadius: 12, overflow: "hidden", background: "#07090E" }}>
          <ProceduralCueScene sceneId={cue.sceneId || "doom_macro"} mode="card" />
        </div>
      </div>
    );
  }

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
          compact={cue.layerMode === "overlay_top" || cue.layerMode === "split_5050"}
        />
      </div>
    );
  }

  // Editorial reference typography lockup matching Desktop/asset refs
  const words = cue.subtext.split(/\s+/).filter(Boolean);
  const compact = cue.layerMode === "overlay_top" || cue.layerMode === "split_5050";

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
 *  Layer 1 (Bottom):   Cover-reframed & face-tracked talking-head video (full 9:16 or bottom 1080x960 in split_5050)
 *  Layer 2 (Middle-A): Motion graphics / Anidoodle / Procedural 2.5D scenes / Reference editorial panels
 *  Layer 3 (Middle-B): Optional SAM 2.1 / GrabCut rotoscoped foreground presenter
 *  Layer 4 (Top HUD):  Optional Frame-0 Hook Slam + Focal Captions (anchored 32px above the split_5050 seam)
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
  const captionAccent = cfg.captions?.accentColor || "#DDFB52";
  const showRecDot = cfg.captions?.showRecDot ?? true;
  const enableGsap = cfg.motionAndArt?.enableGsapScrub ?? true;

  const hasVideo = Boolean(props.videoSrc);
  const activeCue = props.cues.find((c) => currentTime >= c.t && currentTime <= c.t + c.dur);
  const isSplit5050 = Boolean(hasVideo && activeCue?.layerMode === "split_5050");
  const isSplitOrBehind = Boolean(activeCue && activeCue.layerMode !== "overlay_top");

  const halfHeight = Math.round(height / 2);
  const videoTargetHeight = isSplit5050 ? halfHeight : height;
  const faceCenter = interpolateFaceCenter(props.faceTrack || [], currentTime);
  const reframe = computeCoverReframe({
    srcWidth: props.sourceWidth,
    srcHeight: props.sourceHeight,
    dstWidth: width,
    dstHeight: videoTargetHeight,
    cx: faceCenter.cx,
    cy: faceCenter.cy,
    targetX: 0.5,
    targetY: isSplit5050 ? 0.46 : 0.42,
  });
  const objectPosition = `${reframe.objectPositionX}% ${reframe.objectPositionY}%`;

  const videoBoxStyle: React.CSSProperties = {
    position: "absolute",
    left: 0,
    top: isSplit5050 ? halfHeight : 0,
    width,
    height: videoTargetHeight,
    overflow: "hidden",
    transform:
      !isSplit5050 && isSplitOrBehind && !props.speakerAlphaSrc ? "scale(1.04)" : undefined,
  };

  const effectiveCaptionYNorm = isSplit5050 ? (halfHeight - 84) / height : props.captionYNorm;
  const effectivePhrases = isSplit5050 ? capSplit5050FocalPhrases(props.phrases) : props.phrases;
  const hookDurationFrames = Math.min(75, Math.max(1, Math.round(props.durationInSeconds * fps)));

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

      {/* LAYER 1: Main Talking-Head Footage (Cover-aware objectPosition reframing) */}
      {props.videoSrc ? (
        <div style={videoBoxStyle}>
          <OffthreadVideo
            src={staticFile(props.videoSrc)}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition,
            }}
          />
        </div>
      ) : null}

      {/* LAYER 2: Editorial Cues, 50/50 Top Visuals & Faceless 9:16 Procedural Scenes */}
      {props.cues.map((cue) => {
        const { fromF, durF } = computeCueFrameRange(cue.t, cue.dur, fps);
        const isTopOverlay = cue.layerMode === "overlay_top";
        const isCueSplit5050 = hasVideo && cue.layerMode === "split_5050";
        const isFullProcedural =
          cue.kind === "procedural_scene" && (!hasVideo || cue.layerMode === "behind_speaker");

        if (isCueSplit5050) {
          return (
            <Sequence key={cue.id} from={fromF} durationInFrames={durF}>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width,
                  height: halfHeight,
                  overflow: "hidden",
                  backgroundColor: cue.kind === "procedural_scene" ? "#07090E" : palette.bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: cue.kind === "procedural_scene" ? 0 : "48px 48px 80px",
                  boxSizing: "border-box",
                  zIndex: 20,
                }}
              >
                <EditorialCueRenderer
                  cue={cue}
                  palette={palette}
                  enableGsap={enableGsap}
                  hasVideo={hasVideo}
                />
              </div>
              {/* Crisp editorial seam line at y = 50% */}
              <div
                style={{
                  position: "absolute",
                  top: halfHeight - 1,
                  left: 0,
                  right: 0,
                  height: 3,
                  backgroundColor: palette.accent,
                  opacity: 0.9,
                  zIndex: 35,
                  pointerEvents: "none",
                }}
              />
            </Sequence>
          );
        }

        if (isFullProcedural) {
          return (
            <Sequence key={cue.id} from={fromF} durationInFrames={durF}>
              <AbsoluteFill style={{ zIndex: props.speakerAlphaSrc ? 18 : 20 }}>
                <EditorialCueRenderer
                  cue={cue}
                  palette={palette}
                  enableGsap={enableGsap}
                  hasVideo={hasVideo}
                />
              </AbsoluteFill>
            </Sequence>
          );
        }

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
              <EditorialCueRenderer
                cue={cue}
                palette={palette}
                enableGsap={enableGsap}
                hasVideo={hasVideo}
              />
            </div>
          </Sequence>
        );
      })}

      {/* LAYER 3: Optional 2.5D Rotoscoped Presenter Foreground Cutout */}
      {props.speakerAlphaSrc && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: isSplit5050 ? halfHeight : 0,
            width,
            height: videoTargetHeight,
            overflow: "hidden",
            zIndex: 25,
          }}
        >
          <OffthreadVideo
            src={staticFile(props.speakerAlphaSrc)}
            muted
            transparent
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition,
            }}
          />
        </div>
      )}

      {/* LAYER 4A: Optional Frame-0 (0..75f) Hook Slam inside 9:16 Safe Margins */}
      {props.hookSlam && (
        <Sequence from={0} durationInFrames={hookDurationFrames}>
          <HookSlamOverlay hookSlam={props.hookSlam} palette={palette} />
        </Sequence>
      )}

      {/* LAYER 4B: Kinetic Captions & Focal Talking-Head Lockup */}
      {captionStyle === "FOCAL_REC" ? (
        <TalkingHeadFocalType
          phrases={effectivePhrases}
          currentTime={currentTime}
          yNorm={effectiveCaptionYNorm}
          accentColor={captionAccent}
          onLightSurface={Boolean(
            isSplitOrBehind &&
              !isSplit5050 &&
              !palette.isDark &&
              !props.speakerAlphaSrc &&
              activeCue?.kind !== "procedural_scene"
          )}
          showRecDot={showRecDot}
        />
      ) : (
        <ClassicCaptions
          words={props.words}
          currentTime={currentTime}
          styleMode={captionStyle as ClassicCaptionMode}
          yNorm={effectiveCaptionYNorm}
          accentColor={captionAccent}
        />
      )}
    </AbsoluteFill>
  );
};
