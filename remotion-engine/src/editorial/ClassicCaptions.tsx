import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import type { WordItem } from "../types";

export type ClassicCaptionMode = "MINIMAL" | "SOFT" | "WORDCUT" | "MARKER" | "GLOW_BOX" | "HORMOZI";

export const ClassicCaptions: React.FC<{
  words: WordItem[];
  currentTime: number;
  styleMode: ClassicCaptionMode;
  yNorm?: number;
  accentColor?: string;
}> = ({ words, currentTime, styleMode, yNorm = 0.73, accentColor = "#FFE600" }) => {
  const { fps, height } = useVideoConfig();
  if (!words.length) return null;

  let curIdx = words.findIndex((w) => currentTime >= w.start && currentTime <= w.end);
  if (curIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (words[i].end < currentTime && currentTime - words[i].end <= 0.45) {
        curIdx = i;
        break;
      }
    }
  }
  if (curIdx === -1) return null;

  const isSingle = styleMode === "HORMOZI";
  const winStart = isSingle ? curIdx : Math.max(0, curIdx - 1);
  const winEnd = isSingle ? curIdx : Math.min(words.length - 1, curIdx + 1);
  const slice = words.slice(winStart, winEnd + 1);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: Math.round(height * yNorm),
        transform: "translateY(-50%)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexWrap: "wrap",
        gap: styleMode === "GLOW_BOX" ? 18 : 14,
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      {slice.map((w, idx) => {
        const absIdx = winStart + idx;
        const isActive = absIdx === curIdx;
        const localF = Math.max(0, Math.round((currentTime - w.start) * fps));
        const pop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 210, mass: 0.5 } });

        if (styleMode === "HORMOZI") {
          return (
            <span
              key={absIdx}
              style={{
                fontFamily: "Anton, Impact, sans-serif",
                fontSize: 94,
                textTransform: "uppercase",
                color: accentColor,
                WebkitTextStroke: "8px #000000",
                paintOrder: "stroke fill",
                textShadow: "0 10px 26px rgba(0,0,0,0.75)",
                transform: `scale(${0.86 + 0.18 * pop})`,
              }}
            >
              {w.word}
            </span>
          );
        }

        if (styleMode === "MARKER") {
          return (
            <span key={absIdx} style={{ position: "relative", padding: "6px 14px", display: "inline-block" }}>
              {isActive && (
                <span
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: "6% -4px",
                    background: accentColor,
                    transform: "rotate(-1.5deg)",
                    borderRadius: 4,
                  }}
                />
              )}
              <span
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontFamily: "Inter, sans-serif",
                  fontSize: 64,
                  fontWeight: 800,
                  color: isActive ? "#111111" : "#FFFFFF",
                  textShadow: isActive ? "none" : "0 4px 16px rgba(0,0,0,0.85)",
                }}
              >
                {w.word}
              </span>
            </span>
          );
        }

        if (styleMode === "GLOW_BOX") {
          return (
            <span
              key={absIdx}
              style={{
                fontFamily: "Inter, Poppins, sans-serif",
                fontSize: 60,
                fontWeight: 700,
                padding: isActive ? "8px 20px" : "8px 6px",
                borderRadius: 14,
                color: isActive ? "#111111" : "#FFFFFF",
                background: isActive ? accentColor : "rgba(18, 18, 20, 0.55)",
                textShadow: isActive ? "none" : "0 3px 12px rgba(0,0,0,0.85)",
                transform: `scale(${isActive ? 1.04 : 0.96})`,
              }}
            >
              {w.word}
            </span>
          );
        }

        // MINIMAL / SOFT / WORDCUT
        const alpha = styleMode === "MINIMAL" ? (isActive ? 1 : 0.45) : interpolate(localF, [0, 4], [0.2, 1], { extrapolateRight: "clamp" });
        return (
          <span
            key={absIdx}
            style={{
              fontFamily: "InstrumentSans, Inter, sans-serif",
              fontSize: styleMode === "WORDCUT" ? 72 : 58,
              fontWeight: isActive ? 800 : 500,
              color: isActive && styleMode === "WORDCUT" ? accentColor : "#FFFFFF",
              opacity: alpha,
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
              borderBottom: isActive && styleMode === "MINIMAL" ? `4px solid ${accentColor}` : "none",
              paddingBottom: 2,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
