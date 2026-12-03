import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ACT_TITLES: Record<string, { index: string; title: string }> = {
  "02_act_1": { index: "act i", title: "the property tag" },
  "03_act_2": { index: "act ii", title: "the grooming trap" },
  "04_act_3": { index: "act iii", title: "the prophecy of grief" },
  "05_act_4": { index: "act iv", title: "the mirror on mustafar" },
  "06_climax": { index: "climax", title: "the living coffin" },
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
}

/**
 * Kinetic 2D SVG pointer overlay above the full-bleed 3D canvas:
 *  - Locked callout side (left/right) from frame 0 so arrows never flip/teleport mid-shot
 *  - Choreography: spring target ring (f0-8) -> strokeDashoffset arrow draw (f4-14) -> clipped slide-up text (f8-18) -> clean exit
 *  - Upper-left kinetic Cold Open title ("03 TORTURE FLAWS") on shot_001 (0.4s-3.6s)
 *  - Horizontal chromatic VHS rewind streak ONLY at t=46.2s..46.95s during cameraMove === "vhs_rewind"
 *  - Minimal 1.5s Act title fade at Act boundaries
 */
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

  // 2) Locked-side Pointer Callout (f0-8 ring spring -> f4-14 arrow draw -> f8-18 clipped label slide -> exit @ 1.9s)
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

  // Lock callout side strictly at frame 0 (or explicit calloutSide) so label never teleports across center
  const lockRefX = initialTargetScreenPos ? initialTargetScreenPos.x : targetScreenPos.x;
  const placeLeft = calloutSide ? calloutSide === "left" : lockRefX > 960;

  // Safe clamped target dot coordinates inside viewport margins
  const tx = Math.max(180, Math.min(1740, targetScreenPos.x));
  const ty = Math.max(180, Math.min(920, targetScreenPos.y));

  // Position pill cleanly away from target and clear of center face column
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

  // 3) Brief horizontal chromatic streak / VHS rewind flash ONLY at Mustafar rewind turn (t=46.2s..46.95s)
  const isRewind = cameraMove === "vhs_rewind";
  const rewindFlash = isRewind && globalSec >= 46.15 && globalSec <= 46.95;
  const glitchOffset = rewindFlash ? Math.sin(globalFrame * 2.9) * 18 : 0;

  // 4) Minimal 1.5s Act title fade ONLY at Act boundaries (02_act_1..06_climax)
  const actMeta = ACT_TITLES[act];
  const showActHeader = Boolean(isFirstShotInAct && actMeta && localSec <= 1.55);
  const actOpacity = showActHeader
    ? Math.min(
        interpolate(localSec, [0, 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        interpolate(localSec, [1.15, 1.55], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      )
    : 0;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      {/* VHS rewind chromatic horizontal streak & tracking lines triggered at t=46.2s */}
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

      {/* Upper-left kinetic Cold Open title ("03 TORTURE FLAWS", 0.4s-3.6s) */}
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

      {/* Minimal 1.5s Act opener title */}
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

      {/* Kinetic Callout System: spring ring + 2.5px curved arrow + dark scrim pill with 2px crimson bar */}
      {showPointer && pointerAlpha > 0.01 && (
        <>
          <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, opacity: pointerAlpha }}>
            <defs>
              <filter id="hudShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000000" floodOpacity="0.85" />
              </filter>
            </defs>
            {/* 2.5px curved arrow drawn via strokeDashoffset (hidden until f4 so no detached arc appears on frame 0) */}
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
            {/* Spring-popped target ring (f0-8) */}
            <g transform={`translate(${tx}, ${ty}) scale(${Math.max(0.01, ringSpring)})`}>
              <circle cx="0" cy="0" r="11" fill="none" stroke="#FF3B2F" strokeWidth="2.2" filter="url(#hudShadow)" />
              <circle cx="0" cy="0" r="4" fill="#F5F2EB" />
            </g>
          </svg>

          {/* Clipped slide-up callout pill scrim */}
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
                background: "rgba(10, 12, 16, 0.74)",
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
              background: "rgba(14,15,19,0.78)",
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
