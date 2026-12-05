import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Doom25DRig } from "./CartoonRigs25D";
import { HeroCapsule25D, HeroFigure25D, type HeroId } from "./HeroRigs25D";

export const CastleSkyBackdrop: React.FC<{
  topColor?: string;
  bottomColor?: string;
  moonColor?: string;
}> = ({
  topColor = "#17332C",
  bottomColor = "#070C10",
  moonColor = "#245949",
}) => (
  <svg width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <radialGradient id="castleSkyGrad" cx="50%" cy="32%" r="70%">
        <stop offset="0%" stopColor={topColor} />
        <stop offset="100%" stopColor={bottomColor} />
      </radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#castleSkyGrad)" />
    <circle cx="960" cy="340" r="240" fill={moonColor} opacity={0.28} />
    {/* Distant Gothic Spires & Parapet */}
    <path
      d="M 0 1080 L 0 600 L 140 600 L 195 250 L 250 600 L 420 600 L 460 440 L 500 600 L 1420 600 L 1460 430 L 1500 600 L 1660 600 L 1720 220 L 1780 600 L 1920 600 L 1920 1080 Z"
      fill="#090F14"
    />
  </svg>
);

export const FrontBackDoorSplit: React.FC<{ progress: number }> = ({ progress }) => {
  const frame = useCurrentFrame();
  // Keep Doom strictly left of x=1380 center so floating HeroCapsule25D arc on his right stays clean
  const doomLeft = interpolate(progress, [0.1, 0.95], [970, 1085], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const podBob = Math.sin(frame * 0.14) * 9;

  const frontHeroes: HeroId[] = ["ironman", "wolverine", "reed", "sue"];
  const collectedArc: Array<{
    hero: HeroId;
    color: string;
    label: string;
    x: number;
    y: number;
  }> = [
    { hero: "loki", color: "#34FFA9", label: "LOKI", x: 1470, y: 270 },
    { hero: "hulk", color: "#4ADE80", label: "HULK", x: 1620, y: 235 },
    { hero: "strange", color: "#38BDF8", label: "STRANGE", x: 1755, y: 345 },
    { hero: "wanda", color: "#FF3B5C", label: "WANDA", x: 1500, y: 525 },
    { hero: "cap_marvel", color: "#F5C451", label: "MARVEL", x: 1675, y: 535 },
  ];

  return (
    <div style={{ position: "relative", width: 1920, height: 1080 }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Left Side: Chaotic Front Door */}
        <rect x="0" y="0" width="956" height="1080" fill="#171019" />
        <rect
          x="260"
          y="250"
          width="400"
          height="620"
          rx="24"
          fill="#2C1320"
          stroke="#FF4D5E"
          strokeWidth={8}
        />
        <text
          x="460"
          y="215"
          textAnchor="middle"
          fill="#FF4D5E"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={800}
          fontSize={38}
          letterSpacing="0.08em"
        >
          FRONT DOOR
        </text>
        {/* Chaotic Laser Sparks */}
        <line x1="290" y1="360" x2="620" y2="510" stroke="#FF4D5E" strokeWidth={6} opacity={0.6} />
        <line x1="610" y1="340" x2="310" y2="560" stroke="#F5C451" strokeWidth={5} opacity={0.55} />

        {/* Heavy Matte Divider Wall */}
        <rect x="944" y="0" width="32" height="1080" fill="#06080B" />

        {/* Right Side: Quiet Emerald Back Door */}
        <rect x="976" y="0" width="944" height="1080" fill="#0A1412" />
        <rect
          x="1055"
          y="250"
          width="320"
          height="620"
          rx="24"
          fill="#0D2A21"
          stroke="#34FFA9"
          strokeWidth={8}
        />
        <text
          x="1215"
          y="215"
          textAnchor="middle"
          fill="#34FFA9"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={800}
          fontSize={38}
          letterSpacing="0.08em"
        >
          BACK DOOR
        </text>

        {/* Faint emerald tether lines from Doom's right hand toward floating pods */}
        {collectedArc.map((pod, idx) => (
          <line
            key={`line-${idx}`}
            x1={doomLeft + 340}
            y1={640}
            x2={pod.x + 50}
            y2={pod.y + 62 + podBob * (idx % 2 === 0 ? 1 : -1)}
            stroke={pod.color}
            strokeWidth={3}
            strokeDasharray="10 10"
            opacity={0.42}
          />
        ))}
      </svg>

      {/* Left crowd: Recognizable HeroFigure25D figures staring up in alarm */}
      {frontHeroes.map((hero, idx) => (
        <div
          key={hero}
          style={{
            position: "absolute",
            left: 145 + idx * 158,
            top: 678 + Math.sin(frame * 0.2 + idx) * 6,
          }}
        >
          <HeroFigure25D hero={hero} scale={0.86} mood="panicked" eyeY={-4} />
        </div>
      ))}

      {/* Doom calmly walking out of Back Door (left of floating capsule arc) */}
      <div
        style={{
          position: "absolute",
          left: doomLeft,
          top: 390,
        }}
      >
        <Doom25DRig scale={0.76} browMood="calm" eyeX={4} />
      </div>

      {/* Floating arc of HeroCapsule25D pods to Doom's right */}
      {collectedArc.map((pod, idx) => (
        <div
          key={pod.hero}
          style={{
            position: "absolute",
            left: pod.x,
            top: pod.y + podBob * (idx % 2 === 0 ? 1 : -1),
          }}
        >
          <HeroCapsule25D hero={pod.hero} accentColor={pod.color} label={pod.label} scale={0.58} mood="panicked" />
        </div>
      ))}
    </div>
  );
};

export const ThanosGauntletVisual: React.FC<{
  mode: "intact" | "crack" | "blueprint" | "scatter";
  progress: number;
}> = ({ mode, progress }) => {
  const frame = useCurrentFrame();
  const stones = [
    { x: 860, y: 470, c: "#A855F7", dx: -360, dy: -220 },
    { x: 925, y: 455, c: "#38BDF8", dx: -180, dy: -290 },
    { x: 990, y: 460, c: "#FF3B5C", dx: 210, dy: -260 },
    { x: 1055, y: 480, c: "#FB923C", dx: 370, dy: -160 },
    { x: 955, y: 555, c: "#F5C451", dx: -270, dy: 240 },
    { x: 825, y: 585, c: "#4ADE80", dx: 290, dy: 230 },
  ];

  const shake =
    mode === "crack" && progress > 0.25
      ? Math.sin(frame * 1.9) * interpolate(progress, [0.25, 0.9], [10, 2], { extrapolateRight: "clamp" })
      : 0;

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {/* Blueprint grid if blueprint/scatter */}
      {(mode === "blueprint" || mode === "scatter") && (
        <g opacity={0.28}>
          {[240, 480, 720, 960, 1200, 1440, 1680].map((gx) => (
            <line key={gx} x1={gx} y1={0} x2={gx} y2={1080} stroke="#38BDF8" strokeWidth={2} />
          ))}
          {[180, 360, 540, 720, 900].map((gy) => (
            <line key={gy} x1={0} y1={gy} x2={1920} y2={gy} stroke="#38BDF8" strokeWidth={2} />
          ))}
        </g>
      )}

      {/* Dashed Timeline Rails for scatter mode */}
      {mode === "scatter" && (
        <g opacity={0.45}>
          {[250, 540, 820].map((ty) => (
            <line
              key={ty}
              x1={120}
              y1={ty}
              x2={1800}
              y2={ty}
              stroke="#94A3B8"
              strokeWidth={4}
              strokeDasharray="16 14"
            />
          ))}
        </g>
      )}

      {/* Stylized Matte Golden Gauntlet */}
      <g transform={`translate(${shake}, 0)`}>
        {/* Forearm Cuff */}
        <path
          d="M 840 650 L 1080 650 L 1110 920 L 810 920 Z"
          fill="#B68B2E"
          stroke="#2A1D07"
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* Hand & Knuckles */}
        <rect
          x="830"
          y="430"
          width="260"
          height="240"
          rx="42"
          fill="#D4A63E"
          stroke="#2A1D07"
          strokeWidth={8}
        />
        {/* Fingers */}
        {[845, 905, 965, 1025].map((fx, i) => (
          <rect
            key={i}
            x={fx}
            y={275 + (i === 0 || i === 3 ? 28 : 0)}
            width="52"
            height="175"
            rx="24"
            fill="#C79934"
            stroke="#2A1D07"
            strokeWidth={7}
          />
        ))}
        {/* Thumb */}
        <rect
          x="765"
          y="505"
          width="88"
          height="135"
          rx="32"
          fill="#C79934"
          stroke="#2A1D07"
          strokeWidth={7}
          transform="rotate(-24, 810, 570)"
        />

        {/* Red Energy Cracks */}
        {(mode === "crack" || mode === "blueprint") && (
          <g
            stroke="#FF3B5C"
            strokeWidth={7}
            strokeLinecap="round"
            opacity={interpolate(progress, [0, 0.35], [0.2, 1], { extrapolateRight: "clamp" })}
          >
            <path d="M 955 555 L 910 660 L 975 745 L 930 880" fill="none" />
            <path d="M 955 555 L 1035 640 L 1015 790" fill="none" />
            <path d="M 880 475 L 940 530 L 1040 490" fill="none" />
          </g>
        )}

        {/* Six Infinity Stones */}
        {stones.map((st, idx) => {
          const scatterP =
            mode === "scatter"
              ? interpolate(progress, [0.1, 0.85], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 0;
          const sx = st.x + st.dx * scatterP;
          const sy = st.y + st.dy * scatterP;
          return (
            <g key={idx} transform={`translate(${sx}, ${sy})`}>
              <ellipse rx="24" ry="30" fill={st.c} stroke="#140E05" strokeWidth={5} />
              <ellipse cx="-6" cy="-8" rx="6" ry="9" fill="#FFFFFF" opacity={0.45} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

export const FamilyPortraitWallVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const reedOpacity = interpolate(progress, [0.2, 0.75], [1, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const franklinGlow = interpolate(progress, [0.25, 0.8], [0.25, 0.95], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: 1920, height: 1080 }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Dark Castle Stone Wall */}
        <rect width="1920" height="1080" fill="#10151B" />
        {[180, 360, 540, 720, 900].map((y) => (
          <line key={y} x1="0" y1={y} x2="1920" y2={y} stroke="#19212B" strokeWidth={4} />
        ))}

        {/* Ornate Framed Family Portrait */}
        <rect
          x="520"
          y="130"
          width="880"
          height="580"
          rx="18"
          fill="#222B38"
          stroke="#B68B2E"
          strokeWidth={24}
        />
        <rect x="556" y="166" width="808" height="508" fill="#182534" />

        {/* Young Franklin Gold Aura */}
        <circle cx="960" cy="500" r="150" fill="#F5C451" opacity={0.25 * franklinGlow} />
      </svg>

      {/* Reed Richards (Left — fading out) */}
      <div style={{ position: "absolute", left: 615, top: 325, opacity: reedOpacity }}>
        <HeroFigure25D hero="reed" scale={1.25} mood="calm" />
      </div>

      {/* Sue Storm (Right) */}
      <div style={{ position: "absolute", left: 1080, top: 335, opacity: 0.78 }}>
        <HeroFigure25D hero="sue" scale={1.22} mood="calm" />
      </div>

      {/* Young Franklin Richards (Center — Golden Spark Highlight) */}
      <div style={{ position: "absolute", left: 862, top: 412 }}>
        <HeroFigure25D hero="franklin" scale={1.08} mood="calm" eyeY={-2} />
        <div
          style={{
            position: "absolute",
            left: 84,
            top: 185,
            width: 34,
            height: 34,
            borderRadius: "50%",
            backgroundColor: "#F5C451",
            boxShadow: "0 0 28px #F5C451",
            opacity: franklinGlow,
          }}
        />
      </div>

      {/* Doom Foreground Silhouette Looking Up */}
      <div style={{ position: "absolute", left: 160, top: 520 }}>
        <Doom25DRig scale={0.95} eyeX={5} eyeY={-3} browMood="narrow" />
      </div>
    </div>
  );
};

export const ConduitDossierVisual: React.FC<{
  conduit: "franklin" | "wanda" | "strange" | "hulk";
  progress: number;
}> = ({ conduit, progress }) => {
  const frame = useCurrentFrame();
  const rot = frame * 1.4;
  const heroFloat = Math.sin(frame * 0.1) * 8;

  if (conduit === "franklin") {
    const stitchGap = interpolate(progress, [0.15, 0.85], [220, 48], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div style={{ position: "relative", width: 1920, height: 1080 }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <circle cx="960" cy="540" r="320" fill="#F5C451" opacity={0.14} />
          <circle cx={960 - stitchGap} cy={540} r="130" fill="#1D4B6E" stroke="#F5C451" strokeWidth={7} />
          <circle cx={960 + stitchGap} cy={540} r="130" fill="#2A5B47" stroke="#F5C451" strokeWidth={7} />
          <g transform={`translate(960, 540) rotate(${rot})`}>
            <circle r="118" fill="none" stroke="#FFF4CC" strokeWidth={5} opacity={0.75} />
            <ellipse rx="210" ry="74" fill="none" stroke="#F5C451" strokeWidth={6} strokeDasharray="24 14" />
            <ellipse rx="210" ry="74" fill="none" stroke="#FFF0B8" strokeWidth={4} transform="rotate(60)" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 825, top: 375 + heroFloat }}>
          <HeroFigure25D hero="franklin" scale={1.5} mood="calm" />
        </div>
      </div>
    );
  }

  if (conduit === "wanda") {
    const chainClose = interpolate(progress, [0.3, 0.85], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return (
      <div style={{ position: "relative", width: 1920, height: 1080 }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <circle cx="960" cy="540" r="310" fill="#FF3B5C" opacity={0.14} />
          <g transform={`translate(960, 540) rotate(${rot * 0.7})`}>
            <polygon
              points="0,-240 208,-120 208,120 0,240 -208,120 -208,-120"
              fill="none"
              stroke="#FF3B5C"
              strokeWidth={10}
            />
            <polygon
              points="0,-165 142,-82 142,82 0,165 -142,82 -142,-82"
              fill="rgba(255,59,92,0.16)"
              stroke="#FF8096"
              strokeWidth={6}
            />
          </g>
          <g opacity={chainClose} stroke="#34FFA9" strokeWidth={10} strokeDasharray="22 14">
            <line x1="600" y1="240" x2="1320" y2="840" />
            <line x1="1320" y1="240" x2="600" y2="840" />
            <circle cx="960" cy="540" r="285" fill="none" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 825, top: 375 + heroFloat }}>
          <HeroFigure25D hero="wanda" scale={1.5} mood="angry" />
        </div>
      </div>
    );
  }

  if (conduit === "strange") {
    return (
      <div style={{ position: "relative", width: 1920, height: 1080 }}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <g stroke="#38BDF8" strokeWidth={4} opacity={0.45} fill="none">
            <path d="M 160 540 Q 520 300 960 540 T 1760 420" />
            <path d="M 160 640 Q 560 760 960 540 T 1760 700" />
            <path d="M 240 320 Q 620 440 960 540 T 1680 280" />
          </g>
          <g transform={`translate(960, 540) rotate(${rot})`}>
            <circle r="245" fill="none" stroke="#38BDF8" strokeWidth={9} />
            <circle r="190" fill="none" stroke="#F5C451" strokeWidth={6} strokeDasharray="18 12" />
            <rect x="-160" y="-160" width="320" height="320" fill="none" stroke="#38BDF8" strokeWidth={7} />
            <rect
              x="-160"
              y="-160"
              width="320"
              height="320"
              fill="none"
              stroke="#F5C451"
              strokeWidth={6}
              transform="rotate(45)"
            />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 825, top: 375 + heroFloat }}>
          <HeroFigure25D hero="strange" scale={1.5} mood="calm" />
        </div>
      </div>
    );
  }

  // Hulk Kinetic Battery Core
  const wallX = interpolate(progress, [0, 0.5, 1], [340, 440, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 1 + Math.sin(frame * 0.25) * 0.08;
  return (
    <div style={{ position: "relative", width: 1920, height: 1080 }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <rect x={0} y={140} width={wallX} height={800} rx={20} fill="#1A212B" stroke="#080B0F" strokeWidth={8} />
        <rect x={1920 - wallX} y={140} width={wallX} height={800} rx={20} fill="#1A212B" stroke="#080B0F" strokeWidth={8} />
        <g transform={`translate(960, 540) scale(${pulse})`}>
          <circle r="240" fill="#4ADE80" opacity={0.18} />
          <circle r="175" fill="none" stroke="#4ADE80" strokeWidth={12} strokeDasharray="28 16" />
          <circle r="130" fill="#19522B" stroke="#F5C451" strokeWidth={8} opacity={0.7} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 816, top: 360 + heroFloat }}>
        <HeroFigure25D hero="hulk" scale={1.6} mood="angry" />
      </div>
    </div>
  );
};

export const LivingGauntletMatrix: React.FC<{
  progress: number;
  mode?: "collecting" | "conduits";
}> = ({ progress, mode = "collecting" }) => {
  const frame = useCurrentFrame();
  const lock = interpolate(progress, [0.1, 0.75], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const floatBob = Math.sin(frame * 0.1) * 7;

  const nodes: Array<{ hero: HeroId; x: number; y: number; label: string; color: string }> =
    mode === "conduits"
      ? [
          { hero: "franklin", x: 255, y: 185, label: "FRANKLIN", color: "#F5C451" },
          { hero: "wanda", x: 1510, y: 185, label: "SCARLET WITCH", color: "#FF3B5C" },
          { hero: "strange", x: 255, y: 615, label: "DR. STRANGE", color: "#38BDF8" },
          { hero: "hulk", x: 1510, y: 615, label: "HULK / SENTRY", color: "#4ADE80" },
        ]
      : [
          { hero: "loki", x: 145, y: 215, label: "LOKI", color: "#34FFA9" },
          { hero: "wanda", x: 195, y: 605, label: "WANDA", color: "#FF3B5C" },
          { hero: "cap_marvel", x: 1275, y: 155, label: "CAP. MARVEL", color: "#F5C451" },
          { hero: "strange", x: 1575, y: 270, label: "STRANGE", color: "#38BDF8" },
          { hero: "hulk", x: 1515, y: 615, label: "HULK", color: "#4ADE80" },
        ];

  const podScale = mode === "conduits" ? 0.92 : 0.84;

  return (
    <div style={{ position: "relative", width: 1920, height: 1080 }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Energy tether lines locking into center Doom */}
        {nodes.map((n, i) => (
          <line
            key={i}
            x1={n.x + 74 * podScale}
            y1={n.y + 88 * podScale}
            x2={960}
            y2={540}
            stroke={n.color}
            strokeWidth={7}
            strokeDasharray="18 10"
            opacity={lock}
          />
        ))}
        <circle cx="960" cy="540" r="215" fill="none" stroke="#34FFA9" strokeWidth={4} strokeDasharray="12 12" opacity={0.35 * lock} />
      </svg>

      {/* Center Doom */}
      <div style={{ position: "absolute", left: 680, top: 230 }}>
        <Doom25DRig scale={1.0} browMood="narrow" eyeGlow={1} />
      </div>

      {/* Hero Containment Pods */}
      {nodes.map((n, i) => (
        <div
          key={n.hero}
          style={{
            position: "absolute",
            left: n.x,
            top: n.y + floatBob * (i % 2 === 0 ? 1 : -1),
          }}
        >
          <HeroCapsule25D
            hero={n.hero}
            accentColor={n.color}
            label={n.label}
            scale={podScale}
            mood="panicked"
          />
        </div>
      ))}
    </div>
  );
};

export const ChessTrapVisual: React.FC<{
  mode: "collision" | "fires" | "smoke_pluck";
  progress: number;
}> = ({ mode, progress }) => {
  const frame = useCurrentFrame();
  const collideX = interpolate(progress, [0, 0.7], [0, 135], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const smokeSplit = interpolate(progress, [0.1, 0.85], [0, 420], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "relative", width: 1920, height: 1080 }}>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {/* Tilted Matte Obsidian Chessboard */}
        <polygon
          points="260,640 1660,640 1840,980 80,980"
          fill="#121821"
          stroke="#34FFA9"
          strokeWidth={6}
        />
        {[460, 700, 960, 1220, 1460].map((gx) => (
          <line key={gx} x1={gx} y1={640} x2={gx + (gx - 960) * 0.25} y2={980} stroke="#1F3B36" strokeWidth={4} />
        ))}
        {[720, 800, 890].map((gy) => (
          <line key={gy} x1={180} y1={gy} x2={1740} y2={gy} stroke="#1F3B36" strokeWidth={4} />
        ))}

        {mode === "collision" && (
          <circle
            cx="960"
            cy="580"
            r={38 + Math.sin(frame * 0.5) * 14}
            fill="#F5C451"
            opacity={interpolate(progress, [0.4, 0.7], [0, 0.85], { extrapolateLeft: "clamp" })}
          />
        )}

        {mode === "fires" && (
          <>
            {[380, 960, 1520].map((fx, i) => (
              <g key={i} transform={`translate(${fx}, ${620 + Math.sin(frame * 0.3 + i) * 12})`}>
                <path
                  d="M 0 -130 Q 65 -40 42 50 Q 0 85 -42 50 Q -65 -40 0 -130 Z"
                  fill="#F97316"
                  stroke="#7C2D12"
                  strokeWidth={6}
                />
                <path d="M 0 -65 Q 28 -10 18 35 Q 0 55 -18 35 Q -28 -10 0 -65 Z" fill="#FDE047" />
              </g>
            ))}
            <rect x="610" y="120" width="700" height="34" rx="17" fill="#131C24" stroke="#34FFA9" strokeWidth={4} />
            <rect
              x="616"
              y="126"
              width={688 * Math.min(1, progress)}
              height="22"
              rx="11"
              fill="#34FFA9"
            />
            <text
              x="960"
              y="100"
              textAnchor="middle"
              fill="#34FFA9"
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={800}
              fontSize={30}
            >
              DOOM BUYING TIME
            </text>
          </>
        )}

        {mode === "smoke_pluck" && (
          <>
            <ellipse cx={640 - smokeSplit} cy="620" rx="460" ry="260" fill="#1C242E" opacity={0.88} />
            <ellipse cx={1280 + smokeSplit} cy="620" rx="460" ry="260" fill="#1C242E" opacity={0.88} />
          </>
        )}
      </svg>

      {mode === "collision" && (
        <>
          <div style={{ position: "absolute", left: 425 + collideX, top: 445 }}>
            <HeroFigure25D hero="ironman" scale={1.08} mood="angry" eyeX={4} />
          </div>
          <div style={{ position: "absolute", left: 1255 - collideX, top: 445 }}>
            <HeroFigure25D hero="wolverine" scale={1.08} mood="angry" eyeX={-4} />
          </div>
        </>
      )}

      {mode === "smoke_pluck" && (
        <>
          <div style={{ position: "absolute", left: 680, top: 175 }}>
            <Doom25DRig scale={1.02} browMood="narrow" eyeGlow={1} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 892,
              top: 635 - progress * 125,
            }}
          >
            <HeroCapsule25D hero="strange" accentColor="#38BDF8" label="STRANGE" scale={0.8} mood="panicked" />
          </div>
        </>
      )}
    </div>
  );
};

export const PressureCardsVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cards = [
    { num: "01", title: "GUILT", color: "#38BDF8", delay: 6 },
    { num: "02", title: "FAMILY", color: "#F5C451", delay: 42 },
    { num: "03", title: "FEAR", color: "#FF3B5C", delay: 78 },
  ];

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {cards.map((c, idx) => {
        const p = spring({
          frame: frame - c.delay,
          fps,
          config: { damping: 14, stiffness: 120 },
        });
        const cx = 420 + idx * 540;
        const cy = interpolate(p, [0, 1], [-240, 560]);
        return (
          <g key={c.num} opacity={p}>
            {/* Puppet String From Top */}
            <line x1={cx} y1={0} x2={cx} y2={cy - 170} stroke="#34FFA9" strokeWidth={5} strokeDasharray="10 8" />
            <rect
              x={cx - 190}
              y={cy - 170}
              width="380"
              height="340"
              rx="26"
              fill="#111821"
              stroke={c.color}
              strokeWidth={8}
            />
            <text
              x={cx}
              y={cy - 55}
              textAnchor="middle"
              fill={c.color}
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={800}
              fontSize={38}
            >
              {c.num}
            </text>
            <text
              x={cx}
              y={cy + 45}
              textAnchor="middle"
              fill="#F4F6F8"
              fontFamily="Inter, system-ui, sans-serif"
              fontWeight={900}
              fontSize={58}
            >
              {c.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const GriefEgoLockVisual: React.FC<{ progress: number }> = ({ progress }) => {
  const rot = interpolate(progress, [0, 1], [-45, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clampDist = interpolate(progress, [0, 0.7], [160, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {/* Left Interlocking Ring: GRIEF */}
      <g transform={`translate(${790 - clampDist}, 540) rotate(${rot})`}>
        <circle r="270" fill="none" stroke="#38BDF8" strokeWidth={18} strokeDasharray="44 16" opacity={0.75} />
        <text
          x="-210"
          y="14"
          textAnchor="middle"
          fill="#38BDF8"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={900}
          fontSize={44}
        >
          GRIEF
        </text>
      </g>
      {/* Right Interlocking Ring: EGO */}
      <g transform={`translate(${1130 + clampDist}, 540) rotate(${-rot})`}>
        <circle r="270" fill="none" stroke="#F5C451" strokeWidth={18} strokeDasharray="44 16" opacity={0.75} />
        <text
          x="210"
          y="14"
          textAnchor="middle"
          fill="#F5C451"
          fontFamily="Inter, system-ui, sans-serif"
          fontWeight={900}
          fontSize={44}
        >
          EGO
        </text>
      </g>
      {/* Center Doom Sealed Behind Iron */}
      <g transform="translate(680, 210)">
        <Doom25DRig scale={1.0} browMood="narrow" eyeGlow={0.95} />
      </g>
    </svg>
  );
};