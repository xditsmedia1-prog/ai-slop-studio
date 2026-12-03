import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

type Vec3 = [number, number, number];

const project = (v: Vec3, yaw: number, pitch: number, cx: number, cy: number, scale: number): [number, number, number] => {
  const cyaw = Math.cos(yaw), syaw = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = v[0] * cyaw - v[2] * syaw;
  const z1 = v[0] * syaw + v[2] * cyaw;
  const y2 = v[1] * cp - z1 * sp;
  const z2 = v[1] * sp + z1 * cp;
  const persp = 3.2 / (3.2 - z2 * 0.65);
  return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
};

// Procedural 3D helmet dome + flared neck guard + brow/cheek facets + triangular respirator grille
const HELMET_RINGS: Vec3[][] = (() => {
  const rings: Vec3[][] = [];
  const levels: Array<[number, number, number]> = [
    [-0.95, 0.25, 0.25],
    [-0.78, 0.56, 0.54],
    [-0.48, 0.78, 0.74],
    [-0.10, 0.86, 0.82],
    [0.25, 0.94, 0.88],
    [0.62, 1.18, 0.98],
    [0.92, 1.28, 1.05],
  ];
  for (const [y, rx, rz] of levels) {
    const pts: Vec3[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const flare = y > 0.2 && Math.sin(a) > 0.2 ? 0.78 : 1.0;
      pts.push([Math.cos(a) * rx * flare, y, Math.sin(a) * rz]);
    }
    rings.push(pts);
  }
  return rings;
})();

/**
 * Deterministic 3D Rotating Wireframe Schematic (Zero WebGL context flaking in headless renders).
 */
export const VaderWireframe3D: React.FC<{ accentColor?: string; label?: string; width?: number }> = ({
  accentColor = "#FF3B30",
  label = "LIFE SUPPORT · DIAGNOSTIC SCAN",
  width = 520,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const yaw = t * 1.15;
  const pitch = 0.18 * Math.sin(t * 1.3);
  const pulse = 0.55 + 0.45 * Math.sin(t * 5.2);

  const cx = 240, cy = 200, scale = 136;
  const projRings = HELMET_RINGS.map((ring) => ring.map((v) => project(v, yaw, pitch, cx, cy, scale)));

  // Triangular mask breather + ocular lenses in 3D space
  const eyes: [Vec3, Vec3][] = [
    [[-0.32, -0.02, 0.78], [-0.08, -0.02, 0.84]],
    [[0.08, -0.02, 0.84], [0.32, -0.02, 0.78]],
  ];
  const maskTri: Vec3[] = [
    [0, 0.08, 0.88],
    [-0.24, 0.56, 0.86],
    [0.24, 0.56, 0.86],
  ];

  return (
    <div
      style={{
        width,
        background: "rgba(10, 25, 44, 0.94)",
        border: "2.5px solid #4CC3FF",
        borderRadius: 14,
        padding: 20,
        boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "JetBrainsMono, monospace", fontSize: 14, color: "#7DD3FC", marginBottom: 8 }}>
        <span>{label}</span>
        <span style={{ color: accentColor }}>● ACTIVE PAIN</span>
      </div>
      <svg width="100%" viewBox="0 0 480 370" fill="none">
        {/* Blueprint grid */}
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={`gx${i}`} x1={i * 48} y1="0" x2={i * 48} y2="370" stroke="rgba(125,211,252,0.12)" strokeWidth="1" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`gy${i}`} x1="0" y1={i * 48} x2="480" y2={i * 48} stroke="rgba(125,211,252,0.12)" strokeWidth="1" />
        ))}

        {/* Horizontal latitude rings */}
        {projRings.map((ring, ri) => (
          <polygon
            key={`r${ri}`}
            points={ring.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ")}
            stroke="#5CD6FF"
            strokeWidth={ri === 4 || ri === 6 ? "2.1" : "1.2"}
            strokeOpacity={0.78}
            fill="none"
          />
        ))}

        {/* Vertical longitude ribs */}
        {Array.from({ length: 16 }).map((_, vi) => {
          const pts = projRings.map((r) => `${r[vi][0].toFixed(1)},${r[vi][1].toFixed(1)}`).join(" ");
          return <polyline key={`v${vi}`} points={pts} stroke="#38BDF8" strokeWidth="1.2" strokeOpacity={0.55} fill="none" />;
        })}

        {/* Glowing red visor + respirator triangle */}
        {eyes.map((seg, idx) => {
          const a = project(seg[0], yaw, pitch, cx, cy, scale);
          const b = project(seg[1], yaw, pitch, cx, cy, scale);
          return <line key={`eye${idx}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={accentColor} strokeWidth="6" strokeLinecap="round" opacity={pulse} />;
        })}
        <polygon
          points={maskTri.map((v) => {
            const p = project(v, yaw, pitch, cx, cy, scale);
            return `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
          }).join(" ")}
          stroke={accentColor}
          strokeWidth="2.5"
          fill="rgba(255,59,48,0.14)"
        />

        {/* Telemetry callout pins */}
        <circle cx="385" cy="96" r="5" fill={accentColor} opacity={pulse} />
        <line x1="330" y1="120" x2="385" y2="96" stroke={accentColor} strokeWidth="1.5" />
        <text x="394" y="100" fill="#F2EFE8" fontFamily="JetBrainsMono, monospace" fontSize="11">SYNTH GRAFTS</text>

        <circle cx="385" cy="296" r="5" fill={accentColor} opacity={pulse} />
        <line x1="310" y1="274" x2="385" y2="296" stroke={accentColor} strokeWidth="1.5" />
        <text x="394" y="300" fill="#F2EFE8" fontFamily="JetBrainsMono, monospace" fontSize="11">CHEST UNIT</text>
      </svg>
    </div>
  );
};
