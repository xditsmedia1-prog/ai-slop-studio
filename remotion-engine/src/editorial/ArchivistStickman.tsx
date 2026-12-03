import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type StickmanPose = "dossier" | "pointer" | "stamp" | "rewind" | "somber" | "shocked" | "warm";

interface ArchivistStickmanProps {
  pose?: StickmanPose;
  inkColor?: string;
  accentColor?: string;
  scale?: number;
}

/**
 * Modular SVG Archivist/Detective Stickman Host.
 * Crisp ink lines + trench coat & tie silhouette + blinking eyes + expressive pose arms.
 */
export const ArchivistStickman: React.FC<ArchivistStickmanProps> = ({
  pose = "dossier",
  inkColor = "#F2EFE8",
  accentColor = "#D92D20",
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130, mass: 0.8 } });
  const breathe = Math.sin((frame / fps) * 2.4) * 2.5;
  const blinkCycle = frame % 110;
  const eyeScaleY = blinkCycle >= 104 && blinkCycle <= 108 ? 0.12 : 1;

  // Expressive arm angles & mouth shapes per pose
  const isShocked = pose === "shocked";
  const isSomber = pose === "somber";
  const isWarm = pose === "warm";
  const isPoint = pose === "pointer" || pose === "rewind";
  const isStamp = pose === "stamp";

  const rightArmAngle = isPoint ? -58 + Math.sin(frame * 0.15) * 4 : isStamp ? -25 + Math.sin(frame * 0.35) * 18 : isShocked ? -115 : isWarm ? -35 : -12;
  const leftArmAngle = isShocked ? 115 : isSomber ? 8 : pose === "dossier" ? 28 : 16;
  const headTilt = isSomber ? 7 : isShocked ? -5 : isWarm ? -3 : 0;

  return (
    <div
      style={{
        transform: `scale(${scale * (0.94 + 0.06 * enter)}) translateY(${breathe}px)`,
        transformOrigin: "bottom center",
        display: "inline-block",
      }}
    >
      <svg width="260" height="360" viewBox="0 0 260 360" fill="none">
        {/* Soft floor shadow */}
        <ellipse cx="130" cy="342" rx="64" ry="10" fill="rgba(0,0,0,0.32)" />

        {/* Legs */}
        <path d="M112 246 L104 334 M148 246 L156 334" stroke={inkColor} strokeWidth="7" strokeLinecap="round" />

        {/* Trench Coat Torso */}
        <path
          d="M94 128 L166 128 L180 256 L80 256 Z"
          fill={inkColor === "#121212" ? "#1E2226" : "#22262B"}
          stroke={inkColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />
        {/* Lapels + Detective Tie */}
        <path d="M112 128 L130 165 L148 128" stroke={inkColor} strokeWidth="4" fill="none" />
        <path d="M130 146 L124 205 L130 218 L136 205 Z" fill={accentColor} />

        {/* Left Arm */}
        <g transform={`translate(94, 140) rotate(${leftArmAngle})`}>
          <path d="M0 0 L-26 56 L-14 78" stroke={inkColor} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {pose === "dossier" && (
            <rect x="-36" y="64" width="38" height="28" rx="3" fill="#D8C8A8" stroke="#121212" strokeWidth="2.5" />
          )}
        </g>

        {/* Right Arm + Prop */}
        <g transform={`translate(166, 140) rotate(${rightArmAngle})`}>
          <path d="M0 0 L34 42 L54 22" stroke={inkColor} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          {isPoint && (
            <line x1="52" y1="22" x2="108" y2="-10" stroke={accentColor} strokeWidth="4.5" strokeLinecap="round" />
          )}
          {isStamp && (
            <g transform="translate(48, 8)">
              <rect x="-12" y="0" width="28" height="14" rx="2" fill={accentColor} stroke={inkColor} strokeWidth="2" />
              <line x1="2" y1="-10" x2="2" y2="0" stroke={inkColor} strokeWidth="4" />
            </g>
          )}
        </g>

        {/* Head */}
        <g transform={`translate(130, 82) rotate(${headTilt})`}>
          <circle cx="0" cy="0" r="42" fill={inkColor === "#121212" ? "#F7F5EF" : "#16191D"} stroke={inkColor} strokeWidth="6" />
          {/* Fedora / Archivist Hair Silhouette */}
          <path d="M-46 -18 L46 -18" stroke={inkColor} strokeWidth="5" strokeLinecap="round" />
          <path d="M-30 -18 L-22 -44 L22 -44 L30 -18 Z" fill={inkColor === "#121212" ? "#22262B" : "#252930"} stroke={inkColor} strokeWidth="4" strokeLinejoin="round" />

          {/* Eyes */}
          <g transform={`translate(-14, -2) scale(1, ${eyeScaleY})`}>
            <ellipse cx="0" cy="0" rx="5.5" ry={isShocked ? 8 : 6} fill={inkColor} />
          </g>
          <g transform={`translate(14, -2) scale(1, ${eyeScaleY})`}>
            <ellipse cx="0" cy="0" rx="5.5" ry={isShocked ? 8 : 6} fill={inkColor} />
          </g>

          {/* Eyebrows */}
          {isSomber ? (
            <path d="M-24 -11 L-6 -15 M24 -11 L6 -15" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          ) : isShocked ? (
            <path d="M-24 -17 L-6 -19 M24 -17 L6 -19" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          ) : (
            <path d="M-23 -13 L-5 -13 M5 -13 L23 -13" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          )}

          {/* Mouth */}
          {isShocked ? (
            <ellipse cx="0" cy="18" rx="7" ry="9" stroke={inkColor} strokeWidth="3.5" />
          ) : isSomber ? (
            <path d="M-12 22 Q0 14 12 22" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          ) : isWarm ? (
            <path d="M-12 15 Q0 24 12 15" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          ) : (
            <path d="M-10 18 L10 18" stroke={inkColor} strokeWidth="3.5" strokeLinecap="round" />
          )}
        </g>
      </svg>
    </div>
  );
};
