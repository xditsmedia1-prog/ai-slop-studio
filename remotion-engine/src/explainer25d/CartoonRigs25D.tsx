import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type BrowMood = "calm" | "narrow" | "angry" | "panicked";

export interface Doom25DRigProps {
  scale?: number;
  eyeX?: number;
  eyeY?: number;
  browMood?: BrowMood;
  eyeGlow?: number;
  breathSpeed?: number;
}

export const Doom25DRig: React.FC<Doom25DRigProps> = ({
  scale = 1,
  eyeX = 0,
  eyeY = 0,
  browMood = "calm",
  eyeGlow = 0.85,
  breathSpeed = 1,
}) => {
  const frame = useCurrentFrame();
  const t = (frame / 30) * breathSpeed;
  const breathY = Math.sin(t * 2.2) * 5;
  const headTilt = Math.sin(t * 1.1) * 1.4;

  const leftBrowRot = browMood === "angry" ? 16 : browMood === "narrow" ? 9 : 4;
  const rightBrowRot = -leftBrowRot;
  const eyeScaleY = browMood === "narrow" ? 0.65 : browMood === "angry" ? 0.78 : 1;

  return (
    <svg
      width={560 * scale}
      height={640 * scale}
      viewBox="0 0 560 640"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 26px 38px rgba(0,0,0,0.68))",
      }}
    >
      <defs>
        <linearGradient id="doomCloak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B5C45" />
          <stop offset="55%" stopColor="#113E2E" />
          <stop offset="100%" stopColor="#09241B" />
        </linearGradient>
        <linearGradient id="doomSteel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C8D1DC" />
          <stop offset="50%" stopColor="#94A0AE" />
          <stop offset="100%" stopColor="#5D6774" />
        </linearGradient>
        <linearGradient id="doomArmorDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3B4552" />
          <stop offset="100%" stopColor="#1B212A" />
        </linearGradient>
        <filter id="emeraldEyeGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g transform={`translate(0, ${breathY})`}>
        {/* Flowing Back Cloak */}
        <path
          d="M 110 270 Q 65 450 45 630 L 515 630 Q 495 450 450 270 Z"
          fill="#0B2A1F"
          stroke="#061812"
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Matte Armored Shoulders / Pauldrons */}
        <path
          d="M 105 305 Q 115 248 195 248 L 365 248 Q 445 248 455 305 L 470 430 L 90 430 Z"
          fill="url(#doomArmorDark)"
          stroke="#0C1016"
          strokeWidth={7}
          strokeLinejoin="round"
        />

        {/* Emerald Tunic Front + Mantle */}
        <path
          d="M 155 255 L 405 255 L 435 630 L 125 630 Z"
          fill="url(#doomCloak)"
          stroke="#071B14"
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* Subtle Tunic Shadow Fold */}
        <path d="M 280 280 L 280 625" stroke="#082118" strokeWidth={5} opacity={0.45} />

        {/* Twin Gold Cloak Clasps + Chain */}
        <path
          d="M 192 316 Q 280 356 368 316"
          fill="none"
          stroke="#C8A24A"
          strokeWidth={8}
          strokeDasharray="10 6"
          strokeLinecap="round"
        />
        <circle cx="188" cy="312" r="24" fill="#D4AF37" stroke="#5C4412" strokeWidth={6} />
        <circle cx="188" cy="312" r="10" fill="#9A7622" />
        <circle cx="372" cy="312" r="24" fill="#D4AF37" stroke="#5C4412" strokeWidth={6} />
        <circle cx="372" cy="312" r="10" fill="#9A7622" />

        {/* Head + Sculpted Hood Group */}
        <g transform={`translate(280, 175) rotate(${headTilt}) translate(-280, -175)`}>
          {/* Outer Emerald Hood Silhouette */}
          <path
            d="M 148 258 C 122 145 162 28 280 24 C 398 28 438 145 412 258 C 375 292 185 292 148 258 Z"
            fill="url(#doomCloak)"
            stroke="#061912"
            strokeWidth={8}
            strokeLinejoin="round"
          />
          {/* Deep Shadow Inside Hood */}
          <path
            d="M 176 244 C 158 152 192 66 280 64 C 368 66 402 152 384 244 C 350 274 210 274 176 244 Z"
            fill="#07120E"
          />

          {/* Brushed Matte-Silver Riveted Mask */}
          <path
            d="M 206 112 Q 280 94 354 112 L 362 194 Q 354 252 280 264 Q 206 252 198 194 Z"
            fill="url(#doomSteel)"
            stroke="#1C232B"
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Subtle Right-Side Mask Shadow Plane */}
          <path
            d="M 280 103 Q 318 104 354 112 L 362 194 Q 354 252 280 264 Z"
            fill="#0F141A"
            opacity={0.22}
          />

          {/* Recessed Dark Eye Cavities */}
          <path
            d="M 218 154 L 266 164 L 260 184 L 220 180 Z"
            fill="#0A0E12"
          />
          <path
            d="M 342 154 L 294 164 L 300 184 L 340 180 Z"
            fill="#0A0E12"
          />

          {/* Expressive Darting Emerald Eyes */}
          <g
            transform={`translate(${eyeX}, ${eyeY})`}
            filter="url(#emeraldEyeGlow)"
            opacity={eyeGlow}
          >
            <ellipse cx="242" cy="171" rx="11" ry={6 * eyeScaleY} fill="#34FFA9" />
            <ellipse cx="318" cy="171" rx="11" ry={6 * eyeScaleY} fill="#34FFA9" />
          </g>

          {/* Animated Metallic Brow Plates */}
          <rect
            x="212"
            y="142"
            width="58"
            height="14"
            rx="5"
            fill="#8A96A4"
            stroke="#1B2129"
            strokeWidth={4}
            transform={`rotate(${leftBrowRot}, 241, 149)`}
          />
          <rect
            x="290"
            y="142"
            width="58"
            height="14"
            rx="5"
            fill="#768290"
            stroke="#1B2129"
            strokeWidth={4}
            transform={`rotate(${rightBrowRot}, 319, 149)`}
          />

          {/* Mouth Grille + 5 Vertical Vents */}
          <rect
            x="236"
            y="206"
            width="88"
            height="38"
            rx="10"
            fill="#6C7785"
            stroke="#1B2129"
            strokeWidth={4}
          />
          {[249, 264, 280, 296, 311].map((vx) => (
            <rect key={vx} x={vx - 3} y="213" width="6" height="24" rx="3" fill="#10151C" />
          ))}

          {/* Perimeter Rivets */}
          {[
            [216, 126],
            [344, 126],
            [212, 204],
            [348, 204],
            [232, 246],
            [328, 246],
          ].map(([rx, ry], idx) => (
            <circle key={idx} cx={rx} cy={ry} r="4.5" fill="#DCE4EE" stroke="#2D3640" strokeWidth={2} />
          ))}
        </g>
      </g>
    </svg>
  );
};

export interface Sentinel25DRigProps {
  scale?: number;
  laserOpacity?: number;
}

export const Sentinel25DRig: React.FC<Sentinel25DRigProps> = ({
  scale = 1,
  laserOpacity = 0.75,
}) => {
  return (
    <svg
      width={360 * scale}
      height={460 * scale}
      viewBox="0 0 360 460"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 20px 30px rgba(0,0,0,0.65))",
      }}
    >
      <defs>
        <filter id="magentaGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Downward Plasma Beam */}
      {laserOpacity > 0 && (
        <polygon
          points="155,108 205,108 290,520 70,520"
          fill="#FF3B8D"
          opacity={0.14 * laserOpacity}
        />
      )}

      {/* Heavy Matte Torso & Pauldrons */}
      <path
        d="M 54 150 Q 64 106 122 106 L 238 106 Q 296 106 306 150 L 280 320 L 80 320 Z"
        fill="#2A243B"
        stroke="#110E1A"
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <rect x="112" y="142" width="136" height="96" rx="18" fill="#3D3358" stroke="#151122" strokeWidth={5} />
      {/* Chest Reactor Core */}
      <circle cx="180" cy="190" r="22" fill="#FF3B8D" filter="url(#magentaGlow)" />
      <circle cx="180" cy="190" r="10" fill="#FFD1E6" />

      {/* Arms */}
      <rect x="26" y="142" width="54" height="175" rx="24" fill="#231E32" stroke="#0F0C17" strokeWidth={6} />
      <rect x="280" y="142" width="54" height="175" rx="24" fill="#231E32" stroke="#0F0C17" strokeWidth={6} />

      {/* Sculpted Sentinel Helmet */}
      <path
        d="M 132 118 L 136 46 Q 180 18 224 46 L 228 118 Z"
        fill="#483D66"
        stroke="#130F1E"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <rect x="172" y="24" width="16" height="40" rx="6" fill="#2A243B" />
      {/* Glowing Magenta Eyes */}
      <g filter="url(#magentaGlow)">
        <rect x="148" y="76" width="24" height="10" rx="4" fill="#FF4797" />
        <rect x="188" y="76" width="24" height="10" rx="4" fill="#FF4797" />
      </g>
    </svg>
  );
};

export interface CrowdFigure25DProps {
  color?: string;
  eyeX?: number;
  eyeY?: number;
  panicked?: boolean;
  scale?: number;
}

export const CrowdFigure25D: React.FC<CrowdFigure25DProps> = ({
  color = "#2D3B4E",
  eyeX = 0,
  eyeY = -4,
  panicked = true,
  scale = 1,
}) => {
  return (
    <svg width={130 * scale} height={190 * scale} viewBox="0 0 130 190" style={{ overflow: "visible" }}>
      {/* Rounded Matte Body */}
      <path
        d="M 22 185 L 28 106 Q 65 86 102 106 L 108 185 Z"
        fill={color}
        stroke="#0B0F14"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      {/* Head */}
      <circle cx="65" cy="58" r="34" fill="#E8C6A8" stroke="#0B0F14" strokeWidth={6} />
      {/* Expressive Eyes */}
      <circle cx="53" cy="54" r="6.5" fill="#FFFFFF" />
      <circle cx="77" cy="54" r="6.5" fill="#FFFFFF" />
      <circle cx={53 + eyeX} cy={54 + eyeY} r="3.2" fill="#0B0F14" />
      <circle cx={77 + eyeX} cy={54 + eyeY} r="3.2" fill="#0B0F14" />
      {/* Panicked Brows & Gasping Mouth */}
      {panicked ? (
        <>
          <path d="M 43 43 L 58 38" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
          <path d="M 87 43 L 72 38" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
          <ellipse cx="65" cy="73" rx="7" ry="9" fill="#181214" />
        </>
      ) : (
        <path d="M 55 72 Q 65 77 75 72" fill="none" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
      )}
    </svg>
  );
};

export const UniverseIncursionDiagram: React.FC<{ progress: number }> = ({ progress }) => {
  const sep = interpolate(progress, [0, 0.72, 1], [340, 82, 68], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shockScale = interpolate(progress, [0.55, 1], [0.2, 1.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shockOpacity = interpolate(progress, [0.55, 0.75, 1], [0, 0.9, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {/* Background Multiverse Bubble Grid */}
      {[280, 620, 960, 1300, 1640].map((gx) =>
        [240, 540, 840].map((gy) => (
          <circle
            key={`${gx}-${gy}`}
            cx={gx}
            cy={gy}
            r={58}
            fill="none"
            stroke="#243447"
            strokeWidth={3}
            strokeDasharray="8 10"
            opacity={0.45}
          />
        ))
      )}

      {/* Left Earth-616 */}
      <g transform={`translate(${960 - sep}, 540)`}>
        <circle r="158" fill="#184C78" stroke="#7CC4FF" strokeWidth={7} />
        <path d="M -85 -45 Q -25 -95 45 -50 Q 75 10 15 65 Q -60 75 -95 15 Z" fill="#2F8E65" opacity={0.9} />
        <path d="M 55 -85 Q 115 -40 105 35 Q 65 55 45 10 Z" fill="#2F8E65" opacity={0.85} />
      </g>

      {/* Right Colliding Universe */}
      <g transform={`translate(${960 + sep}, 540)`}>
        <circle r="158" fill="#5D243C" stroke="#FF6B9D" strokeWidth={7} />
        <path d="M -70 -60 Q 10 -90 70 -30 Q 85 45 10 75 Q -75 40 -70 -60 Z" fill="#A63A5B" opacity={0.9} />
      </g>

      {/* Collision Shockwave */}
      <g transform={`translate(960, 540) scale(${shockScale})`} opacity={shockOpacity}>
        <circle r="130" fill="none" stroke="#FF4D5E" strokeWidth={10} />
        <circle r="185" fill="none" stroke="#FF4D5E" strokeWidth={4} strokeDasharray="16 12" />
      </g>
    </svg>
  );
};