import React, { useId } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  DoomFullBodyRig25D,
  DoomPortraitRig25D,
  ThanosSnapRig25D,
} from "./ThanosAndDoomRigs";
import {
  CaptainMarvelRig25D,
  CyclopsRig25D,
  DoctorStrangeRig25D,
  HulkRig25D,
  LokiRig25D,
  SamCapRig25D,
  ScarletWitchRig25D,
  SentinelRig25D,
} from "./MarvelRoster25D";

const INK = "#0D1015";

/** Self-contained 2.5D Parallax Camera Stage (zero external Camera25D prop drift) */
export const Stage25D: React.FC<{
  bg?: string;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  durationInFrames: number;
  fadeInFrames?: number;
  fadeOutFrames?: number;
  children: React.ReactNode;
}> = ({
  bg = "#10161D",
  zoomFrom = 1.0,
  zoomTo = 1.05,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  durationInFrames,
  fadeInFrames = 10,
  fadeOutFrames = 10,
  children,
}) => {
  const uid = useId().replace(/:/g, "");
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panX = interpolate(frame, [0, durationInFrames], [panXFrom, panXTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const panY = interpolate(frame, [0, durationInFrames], [panYFrom, panYTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeIn =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], { extrapolateRight: "clamp" })
      : 1;
  const fadeOut =
    fadeOutFrames > 0
      ? interpolate(frame, [durationInFrames - fadeOutFrames, durationInFrames], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: bg,
        position: "relative",
        overflow: "hidden",
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{
          transform: `translate3d(${panX}px, ${panY}px, 0) scale(${zoom})`,
          transformOrigin: "center center",
        }}
      >
        <defs>
          <radialGradient id={`spot-${uid}`} cx="50%" cy="18%" r="65%">
            <stop offset="0%" stopColor="rgba(186, 230, 253, 0.10)" />
            <stop offset="55%" stopColor="rgba(56, 189, 248, 0.025)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
          </radialGradient>
          <radialGradient id={`vig-${uid}`} cx="50%" cy="50%" r="72%">
            <stop offset="48%" stopColor="rgba(4, 7, 11, 0)" />
            <stop offset="84%" stopColor="rgba(4, 7, 11, 0.24)" />
            <stop offset="100%" stopColor="rgba(3, 5, 9, 0.48)" />
          </radialGradient>
        </defs>
        {children}
        {/* Subtle Cinematic Top-Center Atmospheric Spotlight & Radial Depth Vignette */}
        <rect width={1920} height={1080} fill={`url(#spot-${uid})`} style={{ pointerEvents: "none" }} />
        <rect width={1920} height={1080} fill={`url(#vig-${uid})`} style={{ pointerEvents: "none" }} />
      </svg>
    </div>
  );
};

/** Safe-zone editorial badge (strictly stays >= y=132, never overflows or pokes eyes) */
export const EditorialBadge: React.FC<{
  x: number;
  y: number;
  kicker?: string;
  label: string;
  accent?: string;
  align?: "left" | "center" | "right";
}> = ({ x, y, kicker, label, accent = "#10B981", align = "left" }) => {
  const safeY = Math.max(132, y);
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const w = Math.max(
    320,
    Math.round(label.length * 24) + 84,
    kicker ? Math.round(kicker.length * 14) + 72 : 0,
  );
  const boxX = align === "center" ? x - w / 2 : align === "right" ? x - w : x;

  return (
    <g transform={`translate(0, ${(1 - enter) * 14})`} opacity={enter}>
      <rect
        x={boxX}
        y={safeY}
        width={w}
        height={kicker ? 86 : 62}
        rx={10}
        fill="rgba(10, 14, 20, 0.88)"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth={2}
      />
      <rect x={boxX} y={safeY} width={7} height={kicker ? 86 : 62} rx={3} fill={accent} />
      {kicker && (
        <text
          x={boxX + 24}
          y={safeY + 28}
          fontFamily="JetBrains Mono, monospace"
          fontSize={16}
          fontWeight={700}
          letterSpacing="0.14em"
          fill={accent}
        >
          {kicker.toUpperCase()}
        </text>
      )}
      <text
        x={boxX + 24}
        y={safeY + (kicker ? 66 : 42)}
        fontFamily="Inter, sans-serif"
        fontSize={30}
        fontWeight={800}
        letterSpacing="-0.02em"
        fill="#F8FAFC"
      >
        {label}
      </text>
    </g>
  );
};

/** Subtle floating atmospheric ash / embers layer */
export const EmberParticles25D: React.FC<{ color?: string; count?: number }> = ({
  color = "#F59E0B",
  count = 24,
}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: count }).map((_, i) => {
        const px = ((i * 197 + frame * (0.9 + (i % 4) * 0.35)) % 2040) - 60;
        const py = 1120 - ((i * 131 + frame * (1.4 + (i % 3) * 0.6)) % 1200);
        const r = 2 + (i % 4);
        return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={0.25 + (i % 5) * 0.12} />;
      })}
    </g>
  );
};

/** 1. Shattering Multiverse Timelines -> Patchwork Battleworld Reconstruction */
export const BattleworldReconstruction25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const shatter = interpolate(localFrame, [0, 125], [0, 1], { extrapolateRight: "clamp" });
  const weld = interpolate(localFrame, [130, 320], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const seamPulse = 0.6 + Math.sin(localFrame * 0.16) * 0.4;

  const shards = [
    { startX: -620, startY: -360, rot: -48, path: "M -220 -160 L -40 -220 L 20 -80 L -150 -20 Z", fill: "#2E473B" },
    { startX: 600, startY: -320, rot: 42, path: "M -30 -220 L 185 -140 L 130 15 L 15 -78 Z", fill: "#4B3B2B" },
    { startX: -680, startY: 120, rot: -32, path: "M -245 -22 L -145 -18 L -80 120 L -210 110 Z", fill: "#334155" },
    { startX: 650, startY: 160, rot: 36, path: "M 18 -74 L 136 18 L 225 40 L 175 165 L 40 96 Z", fill: "#3F4E3C" },
    { startX: -240, startY: 520, rot: -26, path: "M -140 122 L 38 98 L 95 225 L -105 228 Z", fill: "#475569" },
    { startX: 280, startY: 540, rot: 28, path: "M 42 98 L 178 164 L 98 228 Z", fill: "#283D3B" },
    { startX: 0, startY: -540, rot: 18, path: "M -146 -18 L 18 -76 L 40 96 L -82 122 Z", fill: "#1F513E" },
  ];

  return (
    <g>
      <defs>
        <radialGradient id="bwGlow" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#12382B" />
          <stop offset="65%" stopColor="#0D151C" />
          <stop offset="100%" stopColor="#080C11" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#bwGlow)" />

      {/* Cracking MCU-Style Timeline Branches (Phase 1) */}
      <g opacity={interpolate(localFrame, [115, 165], [1, 0.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>
        {[-210, -110, 0, 110, 210].map((dy, idx) => {
          const splitX = 960 + shatter * (idx % 2 === 0 ? 180 : -180);
          return (
            <g key={idx}>
              <path
                d={`M 0 ${540 + dy} Q 480 ${540 + dy * 0.3} ${splitX - shatter * 70} ${540 + dy * 0.6}`}
                fill="none"
                stroke={idx === 2 ? "#38BDF8" : "#F59E0B"}
                strokeWidth={idx === 2 ? 12 : 6}
              />
              <path
                d={`M ${splitX + shatter * 70} ${540 + dy * 0.6} Q 1440 ${540 + dy * 1.1} 1920 ${540 + dy}`}
                fill="none"
                stroke={idx === 2 ? "#EF4444" : "#FBBF24"}
                strokeWidth={idx === 2 ? 10 : 5}
                strokeDasharray="24 10"
              />
            </g>
          );
        })}
      </g>

      {/* Salvaged Earth Fragments Welding Into Patchwork Battleworld (Phase 2) */}
      <g transform="translate(960, 560)">
        <circle cx={0} cy={0} r={265} fill="rgba(16, 185, 129, 0.14)" opacity={weld} />
        <circle
          cx={0}
          cy={0}
          r={246}
          fill="#0B1D19"
          stroke="#10B981"
          strokeWidth={5}
          opacity={interpolate(weld, [0.45, 0.95], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
        {shards.map((s, idx) => {
          const t = interpolate(weld, [idx * 0.06, Math.min(1, 0.55 + idx * 0.06)], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const ease = 1 - Math.pow(1 - t, 3);
          const tx = s.startX * (1 - ease);
          const ty = s.startY * (1 - ease);
          const r = s.rot * (1 - ease);
          return (
            <g key={idx} transform={`translate(${tx}, ${ty}) rotate(${r})`} opacity={interpolate(weld, [0, 0.15], [0, 1], { extrapolateRight: "clamp" })}>
              <path d={s.path} fill={s.fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {/* Glowing Emerald Weld Seam */}
              <path
                d={s.path}
                fill="none"
                stroke="#34D399"
                strokeWidth={3.5}
                opacity={ease > 0.85 ? seamPulse : 0.25}
              />
            </g>
          );
        })}

        {/* Five Orbital Pillars Locking Around Battleworld */}
        {weld > 0.72 &&
          [0, 72, 144, 216, 288].map((deg, idx) => {
            const rad = ((deg + localFrame * 0.35) * Math.PI) / 180;
            const px = Math.cos(rad) * 320;
            const py = Math.sin(rad) * 320;
            return (
              <g key={idx} opacity={interpolate(weld, [0.72, 0.95], [0, 1], { extrapolateRight: "clamp" })}>
                <line x1={0} y1={0} x2={px} y2={py} stroke="#10B981" strokeWidth={3} strokeDasharray="10 8" opacity={0.55} />
                <circle cx={px} cy={py} r={16} fill="#10B981" stroke="#ECFDF5" strokeWidth={3} />
              </g>
            );
          })}
      </g>
      <EmberParticles25D color="#34D399" count={22} />
    </g>
  );
};

/** 2. Target #1 — Hulk Underground Bunker + Glowing Green Latverian Floor Sigils */
export const UndergroundBunkerScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const morph = interpolate(localFrame, [65, 195], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const sigilGlow = interpolate(localFrame, [200, 290], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const flicker = Math.sin(localFrame * 1.7) > 0.75 ? 0.5 : 1;

  return (
    <g>
      {/* Concrete Blast Bunker Wall & Steel Ribs */}
      <rect width={1920} height={1080} fill="#161D24" />
      {[180, 480, 780, 1140, 1440, 1740].map((rx) => (
        <rect key={rx} x={rx} y={0} width={54} height={780} fill="#1F2933" stroke={INK} strokeWidth={4} />
      ))}
      {/* Blast Door Arch Behind Hulk */}
      <rect x={680} y={180} width={560} height={600} rx={24} fill="#25303B" stroke={INK} strokeWidth={7} />
      <rect x={720} y={220} width={480} height={560} rx={12} fill="#1A232B" stroke="#334155" strokeWidth={4} />
      {/* Flickering Overhead Industrial Lamps */}
      {[520, 960, 1400].map((lx) => (
        <g key={lx} opacity={flicker}>
          <rect x={lx - 70} y={24} width={140} height={24} rx={6} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
          <polygon points={`${lx - 60},48 ${lx + 60},48 ${lx + 190},780 ${lx - 190},780`} fill="rgba(186, 230, 253, 0.06)" />
        </g>
      ))}
      {/* Bunker Concrete Floor */}
      <polygon points="0,780 1920,780 1920,1080 0,1080" fill="#1D262F" stroke={INK} strokeWidth={6} />

      {/* Glowing Green Latverian Trap Sigils Etching on the Floor */}
      <g transform="translate(960, 880)" opacity={sigilGlow}>
        <ellipse cx={0} cy={0} rx={420} ry={108} fill="rgba(16, 185, 129, 0.16)" stroke="#10B981" strokeWidth={7} />
        <ellipse
          cx={0}
          cy={0}
          rx={330}
          ry={82}
          fill="none"
          stroke="#34D399"
          strokeWidth={4}
          strokeDasharray="24 12"
        />
        {/* Rising Emerald Containment Beams */}
        {[-320, -160, 0, 160, 320].map((bx, i) => (
          <line
            key={i}
            x1={bx}
            y1={0}
            x2={bx}
            y2={-620 * sigilGlow}
            stroke="#10B981"
            strokeWidth={5}
            opacity={0.35}
          />
        ))}
      </g>

      {/* Banner Morphing Into Hulk */}
      <HulkRig25D x={960} y={640} scale={1.15} morphProgress={morph} trapped={sigilGlow > 0.35} />

      {/* Doom Stepping Into Foreground Left */}
      <DoomFullBodyRig25D
        x={interpolate(localFrame, [0, 180], [210, 340], { extrapolateRight: "clamp" })}
        y={730}
        scale={1.08}
        mode="stride"
      />
      <EditorialBadge x={1820} y={144} kicker="TARGET 01 // -2 MILES" label="HULK: KINETIC BATTERY" accent="#22C55E" align="right" />
    </g>
  );
};

/** 3. Target #2 — Mount Wundagore Rubble + Scarlet Witch Chaos Binding */
export const WundagoreRubbleScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const rubbleLift = interpolate(localFrame, [20, 160], [0, 1], { extrapolateRight: "clamp" });
  const bind = interpolate(localFrame, [245, 340], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const rocks = [
    { x: 640, y: 740, dx: -140, dy: -260, r: 44 },
    { x: 820, y: 780, dx: -90, dy: -320, r: 52 },
    { x: 1100, y: 770, dx: 110, dy: -310, r: 48 },
    { x: 1290, y: 740, dx: 160, dy: -240, r: 42 },
    { x: 480, y: 780, dx: -120, dy: -220, r: 36 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id="wundSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26131C" />
          <stop offset="60%" stopColor="#1B131C" />
          <stop offset="100%" stopColor="#110E14" />
        </linearGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#wundSky)" />
      {/* Broken Temple Pillars */}
      <polygon points="0,1080 280,380 540,1080" fill="#231B26" stroke={INK} strokeWidth={5} />
      <polygon points="1380,1080 1650,340 1920,1080" fill="#231B26" stroke={INK} strokeWidth={5} />
      <rect x={0} y={810} width={1920} height={270} fill="#1B1620" stroke={INK} strokeWidth={5} />

      {/* Scarlet Witch Rising Out of Rubble */}
      <ScarletWitchRig25D
        x={960}
        y={interpolate(rubbleLift, [0, 1], [760, 560])}
        scale={1.15}
        boundProgress={bind}
      />

      {/* Levitating Mount Wundagore Boulders */}
      {rocks.map((rk, idx) => (
        <g
          key={idx}
          transform={`translate(${rk.x + rk.dx * rubbleLift}, ${rk.y + rk.dy * rubbleLift}) rotate(${rubbleLift * (idx % 2 === 0 ? -38 : 34)})`}
        >
          <polygon
            points={`${-rk.r},0 ${-rk.r * 0.5},${-rk.r * 0.8} ${rk.r * 0.7},${-rk.r * 0.6} ${rk.r},${rk.r * 0.4} 0,${rk.r * 0.85}`}
            fill="#3B3140"
            stroke={INK}
            strokeWidth={5}
          />
          <polygon
            points={`${-rk.r},0 ${-rk.r * 0.5},${-rk.r * 0.8} ${rk.r * 0.7},${-rk.r * 0.6} ${rk.r},${rk.r * 0.4} 0,${rk.r * 0.85}`}
            fill="none"
            stroke={bind > 0.3 ? "#10B981" : "#EF4444"}
            strokeWidth={3}
            opacity={0.75}
          />
        </g>
      ))}
      <EmberParticles25D color={bind > 0.4 ? "#10B981" : "#EF4444"} count={22} />
      <EditorialBadge x={110} y={144} kicker="TARGET 02 // MOUNT WUNDAGORE" label="SCARLET WITCH: BOUND CHAOS" accent="#EF4444" />
    </g>
  );
};

/** 4. Target #3 — Captain Marvel Absorbing & Siphoning Cosmic Incursion Energy */
export const CosmicIncursionScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const siphon = interpolate(localFrame, [40, 220], [0, 1], { extrapolateRight: "clamp" });
  return (
    <g>
      <rect width={1920} height={1080} fill="#141828" />
      {/* Colliding Cosmic Incursion Horizon */}
      <circle cx={960} cy={540} r={460} fill="rgba(245, 158, 11, 0.08)" />
      {[260, 360, 470].map((r, i) => (
        <circle
          key={i}
          cx={960}
          cy={540}
          r={r + Math.sin(localFrame * 0.14 + i) * 14}
          fill="none"
          stroke={i === 1 ? "#FACC15" : "#F97316"}
          strokeWidth={4}
          strokeDasharray="28 16"
          opacity={0.45}
        />
      ))}
      {/* Emerald Containment Siphon Beams Converging */}
      {[-520, 520].map((dx, i) => (
        <path
          key={i}
          d={`M ${960 + dx} 540 Q ${960 + dx * 0.4} ${540 + (i === 0 ? -120 : 120)} 960 540`}
          fill="none"
          stroke="#10B981"
          strokeWidth={10 * siphon}
          strokeDasharray="24 12"
          opacity={0.85}
        />
      ))}
      <CaptainMarvelRig25D x={960} y={580} scale={1.2} binaryPower={1} />
      <EditorialBadge x={110} y={144} kicker="TARGET 03 // STATUS: TAKEN" label="CAPTAIN MARVEL: COSMIC CORE" accent="#FACC15" />
      <EmberParticles25D color="#FACC15" count={26} />
    </g>
  );
};

/** 5. Target #4 — Sanctum Sanctorum Mirror Emergence + Latverian Green Portal Breach */
export const SanctumBreachScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const portalOpen = interpolate(localFrame, [175, 250], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const seamMap = interpolate(localFrame, [285, 360], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      <rect width={1920} height={1080} fill="#1A171C" />
      {/* Iconic Sanctum Sanctorum Circular Rose Window */}
      <g transform="translate(960, 440)" opacity={0.42}>
        <circle cx={0} cy={0} r={340} fill="#2A2029" stroke="#D9A73E" strokeWidth={12} />
        <path d="M 0 -340 L 0 340 M -340 0 L 340 0" stroke="#D9A73E" strokeWidth={10} />
        <path d="M -220 -220 Q 0 -80 220 -220 M -220 220 Q 0 80 220 220" fill="none" stroke="#D9A73E" strokeWidth={10} />
      </g>
      <rect x={0} y={820} width={1920} height={260} fill="#22191C" stroke={INK} strokeWidth={5} />

      {/* Jagged Green Latverian Portal Ripping Open Behind Strange */}
      {portalOpen > 0.02 && (
        <g transform={`translate(1310, 560) scale(${portalOpen})`}>
          <ellipse cx={0} cy={0} rx={210} ry={310} fill="rgba(16, 185, 129, 0.25)" />
          <ellipse cx={0} cy={0} rx={165} ry={265} fill="#072219" stroke="#34D399" strokeWidth={10} strokeDasharray="32 10" />
          <DoomFullBodyRig25D x={0} y={40} scale={0.95} mode="stride" flipX />
        </g>
      )}

      {/* Doctor Strange Emerging From Mirror Ripples Left */}
      <g opacity={0.45}>
        {[1, 2, 3].map((ring) => (
          <ellipse
            key={ring}
            cx={620}
            cy={600}
            rx={110 + ring * 45}
            ry={190 + ring * 45}
            fill="none"
            stroke="#38BDF8"
            strokeWidth={3}
            strokeDasharray="16 10"
          />
        ))}
      </g>
      <DoctorStrangeRig25D x={640} y={620} scale={1.15} casting />

      {/* Multiversal Seam Map Overlay on "map to the seams" */}
      {seamMap > 0.05 && (
        <g opacity={seamMap * 0.85}>
          <path d="M 160 320 L 580 420 L 960 280 L 1460 400 L 1780 260" fill="none" stroke="#F59E0B" strokeWidth={4} strokeDasharray="12 8" />
          {[160, 580, 960, 1460, 1780].map((nx, i) => (
            <circle key={i} cx={nx} cy={[320, 420, 280, 400, 260][i]} r={12} fill="#FCD34D" />
          ))}
        </g>
      )}
      <EditorialBadge x={110} y={144} kicker="TARGET 04 // SANCTUM BREACH" label="DR. STRANGE: SEAM MAP" accent="#F59E0B" />
    </g>
  );
};

/** 6. Target #5 — Loki Beyond Time Holding Yggdrasil */
export const YggdrasilThroneScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  return (
    <g>
      <defs>
        <radialGradient id="yggBg" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#0E3829" />
          <stop offset="65%" stopColor="#0C171B" />
          <stop offset="100%" stopColor="#070B10" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="url(#yggBg)" />

      {/* Luminous Multiverse Tree Branches Fanning Out Behind Loki */}
      {[-340, -220, -110, 0, 110, 220, 340].map((dx, i) => (
        <path
          key={i}
          d={`M 960 720 C ${960 + dx * 0.4} 500 ${960 + dx * 1.4} 280 ${960 + dx * 2.4} ${40 + Math.sin(localFrame * 0.06 + i) * 24}`}
          fill="none"
          stroke={i % 2 === 0 ? "#10B981" : "#FACC15"}
          strokeWidth={i === 3 ? 12 : 6}
          opacity={0.7}
        />
      ))}
      <LokiRig25D x={960} y={620} scale={1.2} holdingBranches />
      <EditorialBadge x={110} y={144} kicker="TARGET 05 // END OF TIME" label="LOKI: TIMELINE ANCHOR" accent="#10B981" />
      <EmberParticles25D color="#34D399" count={28} />
    </g>
  );
};

/** 7. Act 3 — Sam Cap vs. Cyclops Clash Amid Lit Atmospheric Fires & Sentinels */
export const BattleClashScene25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const sparkPulse = 0.7 + Math.abs(Math.sin(localFrame * 0.9)) * 0.4;
  return (
    <g>
      <defs>
        <linearGradient id="fireSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2A1B24" />
          <stop offset="55%" stopColor="#4A251B" />
          <stop offset="100%" stopColor="#1E181D" />
        </linearGradient>
      </defs>
      {/* Warm Lit Contrast Sky — Never Pitch Black */}
      <rect width={1920} height={1080} fill="url(#fireSky)" />
      {/* Background Ruined Skyline & Orange Glow */}
      <path
        d="M 0 780 L 140 520 L 260 520 L 290 660 L 490 480 L 620 480 L 660 710 L 1220 680 L 1320 490 L 1520 510 L 1600 660 L 1780 460 L 1920 540 L 1920 1080 L 0 1080 Z"
        fill="#241A21"
        stroke={INK}
        strokeWidth={5}
      />
      {/* Descending Sentinels Overhead (clear of wide upper-left EditorialBadge) */}
      <SentinelRig25D x={1100} y={305 + Math.sin(localFrame * 0.08) * 18} scale={0.78} thrusterOn />
      <SentinelRig25D x={1600} y={245 + Math.cos(localFrame * 0.09) * 16} scale={0.55} thrusterOn />

      {/* Ground Battlefield */}
      <rect x={0} y={840} width={1920} height={240} fill="#291E23" stroke={INK} strokeWidth={5} />

      {/* Cyclops (Right, flipped left) Firing Ruby Optic Blast Directly Into Sam Cap's Raised Shield */}
      <CyclopsRig25D x={1440} y={670} scale={1.15} flipX firingBeam beamLength={670} />
      <SamCapRig25D x={510} y={670} scale={1.15} blocking />

      {/* Deflection Sparks Bursting & Ricocheting Off Front Rim of Raised Vibranium Shield */}
      <g transform="translate(672, 536)" opacity={sparkPulse}>
        <circle cx={0} cy={0} r={58} fill="rgba(254, 240, 138, 0.42)" />
        <circle cx={0} cy={0} r={24} fill="#FEF9C3" opacity={0.92} />
        {[-125, -80, -45, 42, 78, 125].map((deg, idx) => {
          const len = 105 + ((idx * 29 + localFrame * 7) % 45);
          return (
            <line
              key={deg}
              x1={0}
              y1={0}
              x2={Math.cos((deg * Math.PI) / 180) * len}
              y2={Math.sin((deg * Math.PI) / 180) * len}
              stroke={idx % 2 === 0 ? "#FEF08A" : "#FCA5A5"}
              strokeWidth={6}
              strokeLinecap="round"
            />
          );
        })}
        {[0, 1, 2, 3, 4].map((sp) => {
          const t = ((localFrame * 0.16 + sp * 0.22) % 1);
          const ang = ((-65 + sp * 32) * Math.PI) / 180;
          const dist = 45 + t * 145;
          return (
            <circle
              key={`ric-${sp}`}
              cx={Math.cos(ang) * dist}
              cy={Math.sin(ang) * dist}
              r={4.5 * (1 - t * 0.5)}
              fill="#FEF08A"
              opacity={1 - t}
            />
          );
        })}
      </g>
      <EmberParticles25D color="#FB923C" count={34} />
      <EditorialBadge x={80} y={136} kicker="THE DISTRACTION" label="HEROES BURNING THEIR OWN STRENGTH" accent="#F97316" />
    </g>
  );
};

/** 8. Act 4 — Sharp Diagonal Doom vs. Thanos Split + 50% Cosmic Dust Dissolve */
export const DoomVsThanosSplit25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const dust = interpolate(localFrame, [175, 340], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g>
      <defs>
        <clipPath id="doomHalf">
          <polygon points="0,0 1070,0 850,1080 0,1080" />
        </clipPath>
        <clipPath id="thanosHalf">
          <polygon points="1070,0 1920,0 1920,1080 850,1080" />
        </clipPath>
      </defs>

      {/* Left Diagonal Half — Emerald Lit Doom */}
      <g clipPath="url(#doomHalf)">
        <rect width={1920} height={1080} fill="#0F2620" />
        <DoomPortraitRig25D x={470} y={590} scale={1.15} mood="narrow" magicGlow={0.75} />
        <EditorialBadge x={90} y={144} kicker="RECONSTRUCTION" label="DOCTOR DOOM" accent="#10B981" />
      </g>

      {/* Right Diagonal Half — Purple Lit Thanos + 50% Population Dissolving to Dust */}
      <g clipPath="url(#thanosHalf)">
        <rect width={1920} height={1080} fill="#231630" />
        <ThanosSnapRig25D x={1440} y={560} scale={0.96} stonesCount={6} snapProgress={0.55} damageProgress={0.2} />
        {/* Cosmic Crowd Silhouettes (50% Dissolving to Dust on Thanos's Side) */}
        <g transform="translate(1060, 880)">
          {Array.from({ length: 12 }).map((_, i) => {
            const isHalfDusted = i % 2 === 1;
            const px = i * 68;
            const op = isHalfDusted ? Math.max(0, 1 - dust * 1.4) : 0.85;
            return (
              <g key={i} transform={`translate(${px}, 0)`}>
                <g opacity={op}>
                  <circle cx={0} cy={-56} r={14} fill="#E9D5FF" />
                  <path d="M -18 -36 L 18 -36 L 22 44 L -22 44 Z" fill="#C084FC" />
                </g>
                {isHalfDusted && dust > 0.05 && (
                  <g opacity={Math.sin(Math.min(1, dust) * Math.PI)}>
                    {[0, 1, 2, 3, 4].map((p) => (
                      <circle
                        key={p}
                        cx={dust * (60 + p * 28)}
                        cy={-40 + p * 18 - dust * 75}
                        r={3.5}
                        fill="#E9D5FF"
                      />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
        </g>
        <EditorialBadge x={1820} y={144} kicker="50% SUBTRACTION" label="THANOS" accent="#A855F7" align="right" />
      </g>

      {/* Crisp Diagonal Divider & VS Badge */}
      <line x1={1070} y1={0} x2={850} y2={1080} stroke="#F8FAFC" strokeWidth={8} />
      <circle cx={960} cy={540} r={54} fill="#0B1016" stroke="#F8FAFC" strokeWidth={6} />
      <text x={960} y={554} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={36} fontWeight={900} fill="#F8FAFC">
        VS
      </text>
    </g>
  );
};

/** 9. Gothic Latverian Castle Throne Hall Backdrop (Reusable for Adult-in-Room & Finale) */
export const LatverianThroneHallBackdrop25D: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="castleBg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#122126" />
        <stop offset="65%" stopColor="#17242A" />
        <stop offset="100%" stopColor="#0E151B" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#castleBg)" />

    {/* Tall Emerald Stained-Glass Gothic Windows */}
    {[340, 960, 1580].map((wx, idx) => (
      <g key={idx}>
        <path
          d={`M ${wx - 120} 760 L ${wx - 120} 260 Q ${wx} 80 ${wx + 120} 260 L ${wx + 120} 760 Z`}
          fill="rgba(16, 185, 129, 0.14)"
          stroke="#2E444D"
          strokeWidth={12}
        />
        <line x1={wx} y1={165} x2={wx} y2={760} stroke="#2E444D" strokeWidth={6} />
        <line x1={wx - 115} y1={420} x2={wx + 115} y2={420} stroke="#2E444D" strokeWidth={6} />
      </g>
    ))}

    {/* Fluted Marble Pillars */}
    {[110, 620, 1300, 1810].map((px) => (
      <g key={px}>
        <rect x={px - 44} y={0} width={88} height={920} fill="#23303A" stroke={INK} strokeWidth={6} />
        <rect x={px - 22} y={0} width={16} height={920} fill="#31414E" opacity={0.6} />
      </g>
    ))}

    {/* Lavish Elevated Latverian Iron & Gold Throne */}
    <g transform="translate(960, 480)">
      <path d="M -110 150 L -128 -160 L -64 -220 L 0 -170 L 64 -220 L 128 -160 L 110 150 Z" fill="#2A333E" stroke={INK} strokeWidth={7} />
      <path d="M -84 125 L -96 -128 L 0 -164 L 96 -128 L 84 125 Z" fill="#144530" stroke="#D9A73E" strokeWidth={5} />
      <rect x={-140} y={84} width={280} height={44} rx={8} fill="#3B4654" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);

/** 10. Finale — Doom Climbing Ash-Covered Stone Stairs & Seating on the Throne */
export const AshStairsToThrone25D: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const climbProgress = interpolate(localFrame, [0, 310], [0, 1], { extrapolateRight: "clamp" });
  const isSeated = localFrame >= 325;
  const doomX = isSeated ? 960 : interpolate(climbProgress, [0, 1], [620, 960]);
  const doomY = isSeated ? 470 : interpolate(climbProgress, [0, 1], [860, 500]);
  const doomScale = isSeated ? 0.92 : interpolate(climbProgress, [0, 1], [1.15, 0.92]);

  return (
    <g>
      <LatverianThroneHallBackdrop25D />

      {/* Ash-Covered Monumental Stone Staircase */}
      {[0, 1, 2, 3, 4, 5].map((step) => {
        const y = 635 + step * 72;
        const w = 540 + step * 160;
        return (
          <g key={step}>
            <rect x={960 - w / 2} y={y} width={w} height={74} fill={step % 2 === 0 ? "#2D3640" : "#252D36"} stroke={INK} strokeWidth={5} />
            {/* Drifting Ash Lip */}
            <rect x={960 - w / 2 + 12} y={y + 4} width={w - 24} height={10} fill="#94A3B8" opacity={0.28} />
          </g>
        );
      })}

      {/* Fallen Hero Relics Resting on the Ash Steps */}
      {/* Cracked Vibranium Shield Edge (Left Step) */}
      <g transform="translate(560, 880) rotate(-18) scale(0.55)">
        <path d="M -70 0 A 70 70 0 0 1 70 0 Z" fill="#991B1B" stroke={INK} strokeWidth={6} />
        <path d="M -46 0 A 46 46 0 0 1 46 0 Z" fill="#CBD5E1" stroke={INK} strokeWidth={4} />
      </g>
      {/* Broken Sentinel Helm (Right Step) */}
      <g transform="translate(1370, 910) rotate(22) scale(0.55)">
        <polygon points="-50,20 -36,-42 44,-34 52,20" fill="#5B21B6" stroke={INK} strokeWidth={6} />
        <rect x={-24} y={-16} width={48} height={10} fill="#713F12" />
      </g>

      {/* Full-Body Doom Climbing Stairs -> Taking the Throne */}
      <DoomFullBodyRig25D
        x={doomX}
        y={doomY}
        scale={doomScale}
        mode={isSeated ? "throne_sit" : "climb_stairs"}
      />
      <EmberParticles25D color="#CBD5E1" count={32} />
    </g>
  );
};