import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ACT_TITLES: Record<string, { index: string; title: string }> = {
  "02_act_1": { index: "act i", title: "the property tag" },
  "03_act_2": { index: "act ii", title: "the grooming trap" },
  "04_act_3": { index: "act iii", title: "the prophecy of grief" },
  "05_act_4": { index: "act iv", title: "the mirror on mustafar" },
  "06_climax": { index: "climax", title: "the living coffin" },
};

export type HighlightAccent = "crimson" | "amber" | "cyan" | "warm";

export type ExplanatoryHighlight =
  | {
      kind: "statPunch";
      atSec: number;
      dur?: number;
      bigText: string;
      subText: string;
      accent?: HighlightAccent;
      side?: "left" | "right";
    }
  | {
      kind: "thesisPunch";
      atSec: number;
      dur?: number;
      text: string;
      accent?: HighlightAccent;
    }
  | {
      kind: "thoughtIcon";
      atSec: number;
      dur?: number;
      icon: "bomb" | "heart_crack" | "warning" | "warmth" | "chain" | "crown";
      label: string;
      target3D: [number, number, number];
    }
  | {
      kind: "compareTag";
      atSec: number;
      dur?: number;
      leftTitle: string;
      leftSub: string;
      rightTitle: string;
      rightSub: string;
    };

export interface PointerCalloutHUDProps {
  shotId?: string;
  calloutLabel: string;
  calloutTag?: string;
  calloutSide?: "left" | "right";
  targetScreenPos: { x: number; y: number };
  initialTargetScreenPos?: { x: number; y: number };
  cameraMove: string;
  act: string;
  isFirstShotInAct?: boolean;
  localFrame?: number;
  showCaptions?: boolean;
  captionWords?: Array<{ word: string; start: number; end: number }>;
  captionHeroIndex?: number;
  highlights?: ExplanatoryHighlight[];
  thoughtScreenPositions?: Record<number, { x: number; y: number }>;
}

const ACCENT_HEX: Record<HighlightAccent, string> = {
  crimson: "#D92D20",
  amber: "#E89B2D",
  cyan: "#6EC5DB",
  warm: "#F5F2EB",
};

function renderHighlightSvgIcon(icon: "bomb" | "heart_crack" | "warning" | "warmth" | "chain" | "crown", color: string) {
  switch (icon) {
    case "bomb":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="10" cy="14" r="6" />
          <path d="M14.5 9.5L17 7M18.5 3.5L20 5M21 8.5h-2M15.5 3v2" />
        </svg>
      );
    case "heart_crack":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s-7.5-4.8-9.2-9.5C1.3 7.4 4.4 4 8.2 4c2 0 3.3 1 3.8 2 0.5-1 1.8-2 3.8-2 3.8 0 6.9 3.4 5.4 7.5C19.5 16.2 12 21 12 21z" />
          <path d="M12 6l-1.8 4 2.6 2.5L11 16.5" />
        </svg>
      );
    case "warning":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3L2 20h20L12 3z" />
          <path d="M12 10v4M12 17h.01" />
        </svg>
      );
    case "warmth":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
        </svg>
      );
    case "chain":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round">
          <path d="M9 15l6-6M11 7l2.5-2.5a3.5 3.5 0 0 1 5 5L16 12M13 17l-2.5 2.5a3.5 3.5 0 0 1-5-5L8 12" />
        </svg>
      );
    case "crown":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18h18M4 15l2-9 6 5 6-5 2 9H4z" />
        </svg>
      );
  }
}

export const PointerCalloutHUD: React.FC<PointerCalloutHUDProps> = ({
  shotId = "",
  calloutLabel,
  calloutTag = "",
  calloutSide,
  targetScreenPos,
  initialTargetScreenPos,
  cameraMove,
  act,
  isFirstShotInAct = false,
  localFrame,
  showCaptions = false,
  captionWords = [],
  captionHeroIndex = -1,
  highlights = [],
  thoughtScreenPositions = {},
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = localFrame ?? globalFrame;
  const localSec = frame / fps;
  const globalSec = globalFrame / fps;

  // 1) Kinetic Cold Open Hero Title ("03 TORTURE FLAWS", 0.4s..3.6s on shot_001)
  const isColdOpenTitleShot = shotId === "shot_001" && globalSec >= 0.35 && globalSec <= 3.7;
  const coldTitleReveal = interpolate(globalSec, [0.4, 0.72], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const coldTitleExit = interpolate(globalSec, [3.2, 3.65], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const coldTitleOpacity = isColdOpenTitleShot ? Math.min(coldTitleReveal, coldTitleExit) : 0;
  const coldRuleScale = interpolate(globalSec, [0.45, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 2) Locked-side Pointer Callout (f0-8 ring spring -> f4-14 arrow draw -> f8-16 slide -> exit @ 2.15s)
  const label = (calloutLabel || "").trim();
  const microTag = (calloutTag || "").trim().toUpperCase();
  const showPointer = label.length > 0 && localSec <= 2.15;

  const ringSpring = spring({ frame, fps, config: { damping: 12, stiffness: 240, mass: 0.7 } });
  const arrowDraw = frame >= 4 ? interpolate(frame, [4, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const textSlide = interpolate(frame, [5, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const textSlideEased = 1 - Math.pow(1 - textSlide, 3);
  const pillVisibleAlpha = interpolate(frame, [3, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const reverseExit = interpolate(localSec, [1.75, 2.15], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pointerAlpha = showPointer ? reverseExit : 0;

  const lockRefX = initialTargetScreenPos ? initialTargetScreenPos.x : targetScreenPos.x;
  const placeLeft = calloutSide ? calloutSide === "left" : lockRefX > 960;

  const tx = Math.max(180, Math.min(1740, targetScreenPos.x));
  const ty = Math.max(180, Math.min(920, targetScreenPos.y));

  const pillW = Math.max(230, label.length * 19 + 52);
  const pillH = microTag ? 76 : 56;
  const pillX = placeLeft
    ? Math.max(88, Math.min(620, tx - pillW - 150))
    : Math.max(1220, Math.min(1832 - pillW, tx + 150));
  const pillY = Math.max(130, Math.min(840, ty - 140));

  const arrowStartX = placeLeft ? pillX + pillW : pillX;
  const arrowStartY = pillY + pillH * 0.5;
  const ctrlX = (arrowStartX + tx) * 0.5;
  const ctrlY = Math.min(arrowStartY, ty) - 48;
  const pathD = `M ${arrowStartX} ${arrowStartY} Q ${ctrlX} ${ctrlY} ${tx} ${ty}`;
  const pathLen = 520;

  // 3) Brief horizontal chromatic streak ONLY at Mustafar rewind turn
  const isRewind = cameraMove === "vhs_rewind";
  const rewindFlash = isRewind && globalSec >= 46.15 && globalSec <= 46.95;
  const glitchOffset = rewindFlash ? Math.sin(globalFrame * 2.9) * 18 : 0;

  // 4) Minimal 1.5s Act opener title
  const actMeta = ACT_TITLES[act];
  const showActHeader = Boolean(isFirstShotInAct && actMeta && localSec <= 1.55);
  const actOpacity = showActHeader
    ? Math.min(
        interpolate(localSec, [0, 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        interpolate(localSec, [1.15, 1.55], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      )
    : 0;

  // 5) Word-synced kinetic explanatory highlights rendered cleanly in negative space
  const activeHighlights = highlights
    .map((hl, index) => ({ hl, index, dur: hl.dur ?? 2.35 }))
    .filter(({ hl, dur }) => globalSec >= hl.atSec && globalSec <= hl.atSec + dur);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {/* VHS rewind chromatic streak */}
      {rewindFlash && (
        <div style={{ position: "absolute", inset: 0 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 6px)",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: `${((globalFrame * 47) % 80) + 8}%`,
              left: 0,
              right: 0,
              height: 18,
              transform: `translateX(${glitchOffset}px)`,
              background: "linear-gradient(90deg, rgba(217,45,32,0.65), rgba(255,235,205,0.52), rgba(217,45,32,0.25))",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 48,
              right: 76,
              fontFamily: "JetBrainsMono, monospace",
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#FF3B2F",
              textShadow: "2px 0 0 rgba(255,210,120,0.65)",
            }}
          >
            ◀◀ REW
          </div>
        </div>
      )}

      {/* Cold Open title ("03 TORTURE FLAWS") */}
      {isColdOpenTitleShot && coldTitleOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 66,
            left: 84,
            opacity: coldTitleOpacity,
            transform: `translateY(${(1 - coldTitleReveal) * 18}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "InstrumentSans, Poppins, Inter, sans-serif",
              fontSize: 44,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.05,
              display: "flex",
              alignItems: "baseline",
              gap: 14,
              textShadow: "0 4px 20px rgba(0,0,0,0.85)",
            }}
          >
            <span style={{ color: "#D92D20" }}>03</span>
            <span style={{ color: "#F6F3EC" }}>TORTURE FLAWS</span>
          </div>
          <div
            style={{
              marginTop: 10,
              height: 3,
              width: 220,
              background: "#D92D20",
              transformOrigin: "left center",
              transform: `scaleX(${coldRuleScale})`,
              boxShadow: "0 2px 10px rgba(217,45,32,0.6)",
            }}
          />
        </div>
      )}

      {/* Minimal Act opener title */}
      {showActHeader && actMeta && actOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 64,
            left: 84,
            opacity: actOpacity,
            transform: `translateY(${(1 - actOpacity) * 10}px)`,
          }}
        >
          <div
            style={{
              fontFamily: "JetBrainsMono, monospace",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.14em",
              color: "#E89B2D",
              textShadow: "0 2px 10px rgba(0,0,0,0.85)",
            }}
          >
            {actMeta.index}
          </div>
          <div
            style={{
              fontFamily: "InstrumentSans, Poppins, Inter, sans-serif",
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "#F5F2EB",
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
              marginTop: 2,
            }}
          >
            {actMeta.title}
          </div>
        </div>
      )}

      {/* Word-synced Explanatory Highlight Overlays (statPunch, thesisPunch, thoughtIcon, compareTag) */}
      {activeHighlights.map(({ hl, index, dur }) => {
        const dt = globalSec - hl.atSec;
        const enter = interpolate(dt, [0, 0.24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const exit = interpolate(dt, [Math.max(0.3, dur - 0.3), dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const alpha = Math.min(enter, exit);
        if (alpha <= 0.01) return null;
        const enterEased = 1 - Math.pow(1 - enter, 3);

        if (hl.kind === "statPunch") {
          const accentColor = ACCENT_HEX[hl.accent ?? "crimson"];
          const isRight = (hl.side ?? "right") === "right";
          return (
            <div
              key={`hl-${index}`}
              style={{
                position: "absolute",
                top: 72,
                ...(isRight ? { right: 86, textAlign: "right" as const } : { left: 86, textAlign: "left" as const }),
                opacity: alpha,
                transform: `translateY(${(1 - enterEased) * 16}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "InstrumentSans, Poppins, Inter, sans-serif",
                  fontSize: 48,
                  fontWeight: 800,
                  letterSpacing: "-0.025em",
                  lineHeight: 0.98,
                  color: "#F6F3EC",
                  textShadow: "0 4px 22px rgba(10, 14, 24, 0.88)",
                }}
              >
                {hl.bigText}
              </div>
              <div
                style={{
                  marginTop: 6,
                  display: "inline-block",
                  fontFamily: "JetBrainsMono, monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: accentColor,
                  borderTop: `2px solid ${accentColor}`,
                  paddingTop: 5,
                  textShadow: "0 2px 10px rgba(10, 14, 24, 0.9)",
                }}
              >
                {hl.subText}
              </div>
            </div>
          );
        }

        if (hl.kind === "thesisPunch") {
          const accentColor = ACCENT_HEX[hl.accent ?? "amber"];
          return (
            <div
              key={`hl-${index}`}
              style={{
                position: "absolute",
                bottom: 96,
                left: 0,
                right: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                opacity: alpha,
                transform: `translateY(${(1 - enterEased) * 14}px)`,
              }}
            >
              <div
                style={{
                  fontFamily: "InstrumentSans, Poppins, Inter, sans-serif",
                  fontSize: 40,
                  fontWeight: 800,
                  letterSpacing: "0.02em",
                  color: "#F6F3EC",
                  textShadow: "0 4px 24px rgba(10, 14, 24, 0.92)",
                }}
              >
                {hl.text}
              </div>
              <div
                style={{
                  marginTop: 7,
                  height: 3,
                  width: 180,
                  background: accentColor,
                  transformOrigin: "center",
                  transform: `scaleX(${enterEased})`,
                  boxShadow: `0 2px 12px ${accentColor}`,
                }}
              />
            </div>
          );
        }

        if (hl.kind === "thoughtIcon") {
          const pos = thoughtScreenPositions[index] ?? { x: 1180, y: 310 };
          const bx = Math.max(120, Math.min(1580, pos.x + 65));
          const by = Math.max(110, Math.min(720, pos.y - 95));
          const iconCol = hl.icon === "warmth" || hl.icon === "crown" ? "#E89B2D" : "#FF4D3D";
          return (
            <div
              key={`hl-${index}`}
              style={{
                position: "absolute",
                left: bx,
                top: by,
                opacity: alpha,
                transform: `scale(${0.86 + enterEased * 0.14}) translateY(${(1 - enterEased) * 10}px)`,
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                background: "rgba(15, 20, 32, 0.78)",
                border: `1.5px solid ${iconCol}`,
                borderRadius: 999,
                padding: "8px 16px 8px 12px",
                backdropFilter: "blur(6px)",
                boxShadow: "0 8px 24px rgba(8, 12, 22, 0.55)",
              }}
            >
              {renderHighlightSvgIcon(hl.icon, iconCol)}
              <span
                style={{
                  fontFamily: "JetBrainsMono, monospace",
                  fontSize: 15,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#F5F2EB",
                }}
              >
                {hl.label}
              </span>
            </div>
          );
        }

        // compareTag (Act 2 psychological math beat)
        return (
          <div
            key={`hl-${index}`}
            style={{
              position: "absolute",
              top: 72,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: 28,
              opacity: alpha,
              transform: `translateY(${(1 - enterEased) * 14}px)`,
            }}
          >
            <div
              style={{
                background: "rgba(18, 24, 36, 0.80)",
                borderLeft: "3px solid #7CA7CF",
                borderRadius: 6,
                padding: "9px 18px",
                backdropFilter: "blur(6px)",
              }}
            >
              <div style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 13, fontWeight: 700, color: "#7CA7CF", letterSpacing: "0.1em" }}>
                {hl.leftTitle}
              </div>
              <div style={{ fontFamily: "InstrumentSans, Inter, sans-serif", fontSize: 23, fontWeight: 700, color: "#F5F2EB" }}>
                {hl.leftSub}
              </div>
            </div>
            <div
              style={{
                background: "rgba(24, 18, 16, 0.80)",
                borderLeft: "3px solid #E89B2D",
                borderRadius: 6,
                padding: "9px 18px",
                backdropFilter: "blur(6px)",
              }}
            >
              <div style={{ fontFamily: "JetBrainsMono, monospace", fontSize: 13, fontWeight: 700, color: "#E89B2D", letterSpacing: "0.1em" }}>
                {hl.rightTitle}
              </div>
              <div style={{ fontFamily: "InstrumentSans, Inter, sans-serif", fontSize: 23, fontWeight: 700, color: "#F5F2EB" }}>
                {hl.rightSub}
              </div>
            </div>
          </div>
        );
      })}

      {/* Kinetic Callout System */}
      {showPointer && pointerAlpha > 0.01 && (
        <>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: pointerAlpha }}>
            <defs>
              <filter id="hudShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#0b101b" floodOpacity="0.85" />
              </filter>
            </defs>
            {arrowDraw > 0.02 && (
              <path
                d={pathD}
                fill="none"
                stroke="#F5F2EB"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={pathLen * (1 - arrowDraw)}
                filter="url(#hudShadow)"
              />
            )}
            <g transform={`translate(${tx}, ${ty}) scale(${Math.max(0.01, ringSpring)})`}>
              <circle cx="0" cy="0" r="11" fill="none" stroke="#FF3B2F" strokeWidth="2.2" filter="url(#hudShadow)" />
              <circle cx="0" cy="0" r="4" fill="#F5F2EB" />
            </g>
          </svg>

          <div
            style={{
              position: "absolute",
              left: pillX,
              top: pillY,
              minWidth: pillW,
              opacity: pointerAlpha * pillVisibleAlpha,
              overflow: "hidden",
              borderRadius: 6,
            }}
          >
            <div
              style={{
                background: "rgba(14, 18, 28, 0.76)",
                borderLeft: "2px solid #D92D20",
                padding: microTag ? "10px 18px 11px 16px" : "10px 18px 10px 16px",
                transform: `translateY(${(1 - textSlideEased) * 32}px)`,
                backdropFilter: "blur(6px)",
              }}
            >
              {microTag && (
                <div
                  style={{
                    fontFamily: "JetBrainsMono, monospace",
                    fontSize: 14,
                    fontWeight: 600,
                    letterSpacing: "0.10em",
                    color: microTag.startsWith("FLAW") ? "#FF4D3D" : "#E89B2D",
                    marginBottom: 2,
                  }}
                >
                  {microTag}
                </div>
              )}
              <div
                style={{
                  fontFamily: "InstrumentSans, Poppins, Inter, sans-serif",
                  fontSize: 33,
                  fontWeight: 700,
                  lineHeight: 1.08,
                  letterSpacing: "-0.015em",
                  color: "#F5F2EB",
                }}
              >
                {label}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Optional captions — strictly OFF by default */}
      {showCaptions && captionWords.length > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 48,
            left: 160,
            right: 160,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "rgba(14,18,28,0.78)",
              padding: "10px 24px",
              borderRadius: 6,
              fontFamily: "InstrumentSans, Inter, sans-serif",
              fontSize: 30,
              color: "#F5F2EB",
            }}
          >
            {captionWords.map((w, idx) => (
              <span
                key={`${w.start}-${idx}`}
                style={{
                  color: idx === captionHeroIndex ? "#FFC83D" : globalSec >= w.start ? "#FFFFFF" : "rgba(255,255,255,0.48)",
                  fontWeight: idx === captionHeroIndex ? 700 : 400,
                  marginRight: 8,
                }}
              >
                {w.word}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
