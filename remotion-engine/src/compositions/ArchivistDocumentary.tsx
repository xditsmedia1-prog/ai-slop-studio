import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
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
import { ANIDOODLE_REGISTRY } from "../anidoodle/registry";
import { ArchivistStickman, type StickmanPose } from "../editorial/ArchivistStickman";
import { VaderToon3D, pickToonVariant } from "../editorial/VaderToon3D";
import { loadStudioFonts } from "../theme/palettes";

export interface DocScene {
  id: string;
  t: number;
  dur: number;
  mode: string;
  chapter: string;
  title: string;
  subtitle: string;
  pose: string;
  stamp: string;
  theme: string;
}

export interface DocPhrase {
  start: number;
  end: number;
  text: string;
  heroWord: string;
  heroIndex: number;
  words: Array<{ word: string; start: number; end: number }>;
}

export interface ArchivistDocProps {
  projectTitle?: string;
  audioSrc?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInSeconds?: number;
  scenes?: DocScene[];
  phrases?: DocPhrase[];
}

const SceneStage: React.FC<{ scene: DocScene; index: number }> = ({ scene, index }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Punchy 0.45s entrance + varied fast mid-shot camera grammar (pull-out / whip-pan / bounded push-in) with safe margins
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 190, mass: 0.72 } });
  const moveKind = index % 4;
  const midPush =
    moveKind === 0
      ? interpolate(frame, [10, 22], [1.13, 0.98], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : moveKind === 1
        ? 1.0
        : moveKind === 2
          ? interpolate(frame, [10, 22], [0.91, 1.07], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : interpolate(frame, [10, 22], [1.08, 0.97], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const midGlide =
    moveKind === 0
      ? interpolate(frame, [10, 23], [-24, 24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : moveKind === 1
        ? interpolate(frame, [10, 22], [-88, 76], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : moveKind === 2
          ? interpolate(frame, [10, 23], [20, -20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : interpolate(frame, [10, 22], [44, -44], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const midLift =
    moveKind === 2
      ? interpolate(frame, [10, 22], [22, -14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : moveKind === 3
        ? interpolate(frame, [10, 22], [-18, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        : 0;
  const spotSweep = interpolate(frame, [10, 24], [index % 2 === 0 ? -18 : 18, index % 2 === 0 ? 18 : -18], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const driftX = Math.sin((frame / fps) * 1.4 + index) * 12;
  const driftY = Math.cos((frame / fps) * 1.1 + index) * 8;

  const isPaper = scene.theme === "paper";
  const isBlueprint = scene.theme === "blueprint";
  const bg = isPaper ? "#ECEBE6" : isBlueprint ? "#0B2036" : "#111317";
  const ink = isPaper ? "#121212" : "#F3EFE6";
  const sub = isPaper ? "#54524C" : "#B0ABA0";
  const accent = isBlueprint ? "#5CD6FF" : "#D92D20";

  const drawProgress = interpolate(frame, [2, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stampPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 11, stiffness: 260 } });
  const scanY = ((frame * 14) % 1080);

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      {/* Animated Parallax Evidence Grid / Architectural Rules (breaks flat dead backgrounds) */}
      <AbsoluteFill
        style={{
          backgroundImage: isPaper
            ? "linear-gradient(rgba(18,18,18,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(18,18,18,0.08) 1px, transparent 1px)"
            : "linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          backgroundPosition: `${midGlide * 1.2 + driftX * 1.8}px ${midLift + driftY * 1.8}px`,
          pointerEvents: "none",
        }}
      />

      {/* Full-bleed Anidoodle Canvas backdrop when in full_blueprint mode */}
      {scene.mode === "full_blueprint" && (
        <AbsoluteFill style={{ opacity: 0.48, transform: `scale(${1.04 * midPush}) translate(${driftX * 0.6}px, ${driftY * 0.6}px)` }}>
          <AnidoodleCanvas film={ANIDOODLE_REGISTRY.blueprint.film} scale={1.15} startAtProgress={0.35} playbackRate={2.4} />
        </AbsoluteFill>
      )}

      {/* Dramatic moving spotlight cone */}
      {!isPaper && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              scene.mode === "closeup_stickman"
                ? `radial-gradient(circle at ${50 + spotSweep + driftX * 0.35}% 44%, rgba(255,214,153,0.28) 0%, rgba(17,19,23,0.92) 56%)`
                : `radial-gradient(circle at ${60 + spotSweep + driftX * 0.3}% 45%, rgba(217,45,32,0.20) 0%, rgba(17,19,23,0.88) 64%)`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Animated Chapter Pill (only animates in on Act start / stamp scenes, no locked header bar) */}
      {scene.stamp && (
        <div
          style={{
            position: "absolute",
            top: 38,
            left: 68,
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontFamily: "JetBrainsMono, monospace",
            fontSize: 17,
            letterSpacing: "0.08em",
            color: ink,
            opacity: enter,
            transform: `translateX(${(1 - enter) * -30}px)`,
            zIndex: 10,
          }}
        >
          <span style={{ width: 11, height: 11, borderRadius: 99, background: accent, display: "inline-block" }} />
          <span style={{ fontWeight: 700 }}>{scene.chapter}</span>
        </div>
      )}

      {/* Distinct Camera Layout per Mode */}
      <AbsoluteFill
        style={{
          transform: `translate(${midGlide + driftX * 0.4}px, ${midLift + driftY * 0.4}px) scale(${midPush})`,
          padding: "104px 168px 162px",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 48,
        }}
      >
        {scene.mode === "closeup_stickman" ? (
          /* MODE 1: Dramatic Close-up Archivist Stickman + Big Red-Ink Callout */
          <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 64 }}>
            <div style={{ transform: `translateY(${(1 - enter) * 40}px)` }}>
              <ArchivistStickman pose={(scene.pose as StickmanPose) || "somber"} inkColor={ink} accentColor={accent} scale={1.56} />
            </div>
            <div style={{ maxWidth: 840, transform: `translateX(${(1 - enter) * 45}px)` }}>
              {scene.stamp && (
                <div
                  style={{
                    display: "inline-block",
                    background: accent,
                    color: "#FFFFFF",
                    fontFamily: "JetBrainsMono, monospace",
                    fontWeight: 700,
                    fontSize: 20,
                    padding: "7px 16px",
                    borderRadius: 6,
                    marginBottom: 18,
                    transform: `rotate(-2deg) scale(${stampPop})`,
                  }}
                >
                  {scene.stamp}
                </div>
              )}
              <div style={{ fontFamily: "ArchivoBlack, Inter, sans-serif", fontSize: 88, lineHeight: 0.92, color: ink, letterSpacing: "-0.04em" }}>
                {scene.title}
              </div>
              <svg width="520" height="20" viewBox="0 0 520 20" style={{ marginTop: 14 }}>
                <path
                  d="M4 12 Q 180 3, 350 13 T 514 8"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray="540"
                  strokeDashoffset={540 * (1 - drawProgress)}
                />
              </svg>
              <div style={{ marginTop: 16, fontFamily: "Lora, Georgia, serif", fontSize: 34, color: sub, lineHeight: 1.35 }}>
                {scene.subtitle}
              </div>
            </div>
          </div>
        ) : scene.mode === "wireframe_3d_hero" ? (
          /* MODE 2: Full Hero 3D Cel-Shaded Cartoon Prop + Stickman */
          <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 44 }}>
            <div style={{ transform: `translateY(${(1 - enter) * 28}px)` }}>
              <VaderToon3D
                width={630}
                accentColor="#FF3B30"
                label={scene.chapter}
                variant={pickToonVariant(scene.title, scene.subtitle)}
              />
            </div>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ fontFamily: "ArchivoBlack, Inter, sans-serif", fontSize: 78, lineHeight: 0.94, color: ink, letterSpacing: "-0.035em" }}>
                {scene.title}
              </div>
              <div style={{ marginTop: 18, fontFamily: "Lora, Georgia, serif", fontSize: 32, color: sub, lineHeight: 1.35 }}>
                {scene.subtitle}
              </div>
              <div style={{ marginTop: 22, alignSelf: "flex-end" }}>
                <ArchivistStickman pose={(scene.pose as StickmanPose) || "pointer"} inkColor={ink} accentColor={accent} scale={0.92} />
              </div>
            </div>
          </div>
        ) : scene.mode === "comparison_split" ? (
          /* MODE 3: Two-Column Psychological Comparison + Stickman Anchor */
          <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 44 }}>
            <ArchivistStickman pose="dossier" inkColor={ink} accentColor={accent} scale={1.15} />
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, transform: `translateY(${(1 - enter) * 28}px)` }}>
              <div style={{ background: "#FFFFFF", border: "3px solid #121212", borderRadius: 12, padding: 38, boxShadow: "10px 10px 0 #121212" }}>
                <div style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 16, color: "#003EE5", fontWeight: 700 }}>CONTROL &amp; FEAR</div>
                <div style={{ fontFamily: "ArchivoBlack, sans-serif", fontSize: 48, color: "#121212", marginTop: 10 }}>WARNING LABELS</div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 24, color: "#555", marginTop: 14 }}>Suspicion · Strict discipline · Zero emotional shelter</div>
              </div>
              <div style={{ background: "#1B1E24", border: "3px solid #D92D20", borderRadius: 12, padding: 38, boxShadow: "10px 10px 0 #D92D20" }}>
                <div style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 16, color: "#FF6B5B", fontWeight: 700 }}>THE GROOMING TRAP</div>
                <div style={{ fontFamily: "ArchivoBlack, sans-serif", fontSize: 48, color: "#F2EFE8", marginTop: 10 }}>UNCONDITIONAL WARMTH</div>
                <div style={{ fontFamily: "Inter, sans-serif", fontSize: 24, color: "#B8B2A6", marginTop: 14 }}>{scene.subtitle}</div>
              </div>
            </div>
          </div>
        ) : (
          /* MODE 4: Editorial Dossier Card / Blueprint Overlay / VHS Rewind */
          <>
            <div style={{ width: 320, display: "flex", justifyContent: "center", transform: `translateX(${(1 - enter) * -36}px)` }}>
              <ArchivistStickman pose={(scene.pose as StickmanPose) || "dossier"} inkColor={ink} accentColor={accent} scale={1.32} />
            </div>
            <div
              style={{
                flex: 1,
                background: isPaper ? "#FFFFFF" : "rgba(16, 22, 32, 0.88)",
                border: `3.5px solid ${isPaper ? "#121212" : accent}`,
                borderRadius: 14,
                padding: "54px 58px",
                boxShadow: isPaper ? "14px 14px 0 rgba(18,18,18,0.92)" : "0 26px 70px rgba(0,0,0,0.55)",
                position: "relative",
                transform: `translateY(${(1 - enter) * 32}px) rotate(${index % 2 === 0 ? -0.6 : 0.6}deg)`,
              }}
            >
              {scene.stamp && (
                <div
                  style={{
                    position: "absolute",
                    top: -24,
                    right: 40,
                    background: accent,
                    color: "#FFFFFF",
                    fontFamily: "JetBrainsMono, monospace",
                    fontWeight: 700,
                    fontSize: 22,
                    padding: "9px 20px",
                    borderRadius: 6,
                    transform: `rotate(-3deg) scale(${stampPop})`,
                    boxShadow: "0 10px 26px rgba(217,45,32,0.4)",
                  }}
                >
                  {scene.stamp}
                </div>
              )}
              <div style={{ fontFamily: "ArchivoBlack, Inter, sans-serif", fontSize: 88, lineHeight: 0.93, color: ink, letterSpacing: "-0.035em" }}>
                {scene.title}
              </div>
              <svg width="480" height="20" viewBox="0 0 480 20" style={{ marginTop: 16 }}>
                <path
                  d="M4 12 Q 160 3, 320 13 T 474 8"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray="500"
                  strokeDashoffset={500 * (1 - drawProgress)}
                />
              </svg>
              <div style={{ marginTop: 20, fontFamily: "Lora, Georgia, serif", fontSize: 36, color: sub, lineHeight: 1.35 }}>
                {scene.subtitle}
              </div>
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* Moving VHS Rewind Scanline Bar */}
      {scene.mode === "vhs_rewind" && (
        <AbsoluteFill
          style={{
            background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 6px)",
            pointerEvents: "none",
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: scanY, height: 14, background: "rgba(255,255,255,0.22)" }} />
          <div style={{ position: "absolute", top: 42, right: 70, fontFamily: "JetBrainsMono, monospace", fontSize: 28, fontWeight: 700, color: "#FF3B30" }}>
            ◀◀ REW
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const ArchivistDocumentary: React.FC<ArchivistDocProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const [fontHandle] = useState(() => delayRender("Load documentary fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const scenes = props.scenes || [];
  const phrases = props.phrases || [];
  const activeScene = scenes.find((s) => t >= s.t && t < s.t + s.dur) || scenes[scenes.length - 1];
  const isLight = activeScene?.theme === "paper";
  const activePhrase = phrases.find((p) => t >= p.start && t <= p.end + 0.12);

  return (
    <AbsoluteFill style={{ backgroundColor: "#111317" }}>
      {props.audioSrc && <Audio src={staticFile(props.audioSrc)} />}

      {scenes.map((sc, idx) => {
        const fromF = Math.max(0, Math.round(sc.t * fps));
        const durF = Math.max(15, Math.round(sc.dur * fps));
        return (
          <Sequence key={sc.id} from={fromF} durationInFrames={durF}>
            <SceneStage scene={sc} index={idx} />
          </Sequence>
        );
      })}

      {/* Clean Documentary Lower-Third Captions */}
      {activePhrase && (
        <div
          style={{
            position: "absolute",
            bottom: 48,
            left: 120,
            right: 120,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 50,
          }}
        >
          <div
            style={{
              background: isLight ? "rgba(18,18,18,0.93)" : "rgba(10,12,16,0.90)",
              padding: "14px 30px",
              borderRadius: 8,
              border: "1px solid rgba(255,255,255,0.14)",
              fontFamily: "Lora, Georgia, serif",
              fontSize: 34,
              lineHeight: 1.3,
              color: "#F6F3EC",
              textAlign: "center",
              boxShadow: "0 12px 34px rgba(0,0,0,0.45)",
            }}
          >
            {activePhrase.words.map((w, idx) => {
              const spoken = t >= w.start;
              const isHero = idx === activePhrase.heroIndex;
              return (
                <span
                  key={`${w.start}-${idx}`}
                  style={{
                    color: isHero ? "#FFD23F" : spoken ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                    fontWeight: isHero ? 700 : 400,
                    marginRight: 9,
                  }}
                >
                  {w.word}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
