import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export type DoomMood = "calm" | "narrow" | "angry" | "smug" | "grief";
export type DoomFullBodyMode = "stride" | "climb_stairs" | "throne_sit" | "command";

const INK = "#0D1015";
const STONE_COLORS = ["#3B82F6", "#A855F7", "#EF4444", "#F59E0B", "#10B981", "#FACC15"];

export interface ThanosSnapRigProps {
  stonesCount?: number;
  snapProgress?: number; // 0 -> 1 (flash + finger snap)
  damageProgress?: number; // 0 -> 1 (scorch cracks + grimace + smoke)
  scale?: number;
  x?: number;
  y?: number;
}

export const ThanosSnapRig25D: React.FC<ThanosSnapRigProps> = ({
  stonesCount = 6,
  snapProgress = 0,
  damageProgress = 0,
  scale = 1,
  x = 0,
  y = 0,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 3.5;
  const shakeX =
    damageProgress > 0.05 && damageProgress < 0.92
      ? Math.sin(frame * 2.1) * 4.5 * (1 - damageProgress * 0.4)
      : 0;
  const shakeY =
    damageProgress > 0.05 && damageProgress < 0.92
      ? Math.cos(frame * 1.9) * 3.0 * (1 - damageProgress * 0.4)
      : 0;

  const armLift = interpolate(snapProgress, [0, 0.45, 1], [12, -16, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const snapFlash = interpolate(snapProgress, [0.35, 0.5, 0.85], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const wince = interpolate(damageProgress, [0, 0.35], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g transform={`translate(${x + shakeX}, ${y + breathe + shakeY}) scale(${scale})`}>
      {/* Ambient aura behind Titan */}
      <ellipse
        cx={0}
        cy={-20}
        rx={250}
        ry={270}
        fill={damageProgress > 0.2 ? "rgba(239, 68, 68, 0.14)" : "rgba(139, 92, 246, 0.14)"}
      />

      {/* Massive Gold War Pauldrons & Chestplate */}
      <path
        d="M -215 110 C -220 20 -150 -30 -95 -38 L 95 -38 C 155 -30 220 20 215 110 L 185 270 L -185 270 Z"
        fill="#27203A"
        stroke={INK}
        strokeWidth={6}
      />
      {/* Left & Right Gold Shoulder Armor */}
      <path
        d="M -218 85 C -235 12 -170 -54 -92 -52 L -68 25 C -120 35 -170 68 -218 85 Z"
        fill="#D4A33E"
        stroke={INK}
        strokeWidth={6}
      />
      <path
        d="M -190 52 C -195 14 -148 -24 -96 -26 L -85 4 C -126 12 -162 34 -190 52 Z"
        fill="#EFC764"
        opacity={0.75}
      />
      <path
        d="M 218 85 C 235 12 170 -54 92 -52 L 68 25 C 120 35 170 68 218 85 Z"
        fill="#C69330"
        stroke={INK}
        strokeWidth={6}
      />
      {/* Central Gold Breastplate */}
      <path
        d="M -112 -28 L 112 -28 L 138 118 L 0 165 L -138 118 Z"
        fill="#C89432"
        stroke={INK}
        strokeWidth={6}
      />
      <path
        d="M -84 -10 L 84 -10 L 98 92 L 0 130 L -98 92 Z"
        fill="#8A611C"
        stroke={INK}
        strokeWidth={4}
      />
      <path d="M -52 12 L 52 12 L 42 78 L 0 98 L -42 78 Z" fill="#E3B955" opacity={0.8} />

      {/* Thick Neck */}
      <path
        d="M -54 -84 L 54 -84 L 68 -18 L -68 -18 Z"
        fill="#6D4B82"
        stroke={INK}
        strokeWidth={5}
      />
      <path d="M -22 -78 L -18 -26 M 22 -78 L 18 -26" stroke="#4D3260" strokeWidth={5} />

      {/* Sculpted Titan Head */}
      <path
        d="M -78 -175 C -82 -246 82 -246 78 -175 L 82 -102 C 82 -60 44 -34 0 -30 C -44 -34 -82 -60 -82 -102 Z"
        fill="#835E99"
        stroke={INK}
        strokeWidth={6}
      />
      {/* Left Rim Highlight on Skull */}
      <path
        d="M -68 -176 C -68 -226 12 -236 32 -220 C -22 -218 -46 -192 -52 -136 Z"
        fill="#A47EC0"
        opacity={0.55}
      />
      {/* Heavy Brow Ridge */}
      <path
        d={`M -68 ${-160 + wince * 6} Q 0 ${-144 + wince * 10} 68 ${-160 + wince * 6} L 64 -138 Q 0 -132 -64 -138 Z`}
        fill="#66457A"
        stroke={INK}
        strokeWidth={4}
      />

      {/* Eyes */}
      <g transform={`translate(0, ${wince * 3})`}>
        <ellipse cx={-30} cy={-140} rx={16} ry={Math.max(4, 9 - wince * 5)} fill="#181224" />
        <ellipse cx={30} cy={-140} rx={16} ry={Math.max(4, 9 - wince * 5)} fill="#181224" />
        <circle cx={-28} cy={-140} r={4.5} fill={damageProgress > 0.3 ? "#FDE047" : "#93C5FD"} />
        <circle cx={28} cy={-140} r={4.5} fill={damageProgress > 0.3 ? "#FDE047" : "#93C5FD"} />
      </g>

      {/* Nose & Furrowed Cheeks */}
      <path d="M -8 -134 L -14 -102 L 0 -96 L 14 -102 L 8 -134" fill="#6D4B82" stroke={INK} strokeWidth={3.5} />

      {/* Mouth (Grimace on damage) */}
      {damageProgress > 0.25 ? (
        <path
          d="M -34 -74 Q 0 -86 34 -74 L 28 -58 Q 0 -66 -28 -58 Z"
          fill="#22152E"
          stroke={INK}
          strokeWidth={4}
        />
      ) : (
        <path d="M -30 -72 Q 0 -66 30 -72" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      )}
      {damageProgress > 0.25 && (
        <path d="M -24 -68 L 24 -68" stroke="#E5E7EB" strokeWidth={4} strokeDasharray="7 4" />
      )}

      {/* Iconic Vertical Chin Ridges */}
      <path
        d="M -32 -56 L -28 -36 M -16 -54 L -15 -33 M 0 -54 L 0 -32 M 16 -54 L 15 -33 M 32 -56 L 28 -36"
        stroke="#4D3260"
        strokeWidth={4}
        strokeLinecap="round"
      />

      {/* Scorch / Gamma Burn Cracks Spreading Across Left Side on Damage */}
      {damageProgress > 0.05 && (
        <g opacity={Math.min(1, damageProgress * 1.25)}>
          <path
            d="M 28 -118 L 54 -94 L 40 -72 L 64 -48 L 52 -12 L 96 32 L 144 10"
            fill="none"
            stroke="#1F1016"
            strokeWidth={7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 28 -118 L 54 -94 L 40 -72 L 64 -48 L 52 -12 L 96 32 L 144 10"
            fill="none"
            stroke="#FB923C"
            strokeWidth={3}
            strokeDasharray="160"
            strokeDashoffset={160 * (1 - damageProgress)}
          />
          <path
            d="M 48 -84 L 74 -86 M 56 -56 L 82 -52 M 72 8 L 118 -8"
            fill="none"
            stroke="#FDE047"
            strokeWidth={2.5}
          />
        </g>
      )}

      {/* Articulated Right Forearm & Infinity Gauntlet */}
      <g transform={`translate(185, ${10 + armLift}) rotate(${interpolate(snapProgress, [0, 0.5, 1], [-8, -22, -14])})`}>
        {/* Gauntlet Cuff */}
        <path
          d="M -46 112 L -56 -12 L 56 -12 L 46 112 Z"
          fill={damageProgress > 0.45 ? "#7C5B2B" : "#D4A33E"}
          stroke={INK}
          strokeWidth={6}
        />
        <path d="M -34 94 L -38 4 L 38 4 L 34 94 Z" fill="#9E7022" opacity={0.65} />

        {/* Gauntlet Hand / Knuckle Plate */}
        <path
          d="M -52 -12 L -58 -86 C -58 -108 58 -108 58 -86 L 52 -12 Z"
          fill={damageProgress > 0.45 ? "#8C652D" : "#E5B952"}
          stroke={INK}
          strokeWidth={6}
        />

        {/* Articulated Fingers (Thumb & Middle Pinch for Snap) */}
        <path
          d={
            snapProgress > 0.45
              ? "M -48 -86 L -54 -144 L -32 -148 L -26 -86 Z"
              : "M -48 -86 L -44 -148 L -22 -148 L -24 -86 Z"
          }
          fill="#D4A33E"
          stroke={INK}
          strokeWidth={5}
        />
        <path
          d={
            snapProgress > 0.45
              ? "M -20 -92 L -16 -138 L 8 -134 L 4 -92 Z"
              : "M -20 -92 L -18 -158 L 6 -158 L 4 -92 Z"
          }
          fill="#E5B952"
          stroke={INK}
          strokeWidth={5}
        />
        <path d="M 10 -90 L 14 -148 L 36 -144 L 32 -90 Z" fill="#D4A33E" stroke={INK} strokeWidth={5} />
        <path d="M 36 -84 L 44 -128 L 60 -122 L 52 -84 Z" fill="#C4912F" stroke={INK} strokeWidth={5} />
        {/* Thumb */}
        <path
          d={
            snapProgress > 0.45
              ? "M -52 -32 L -12 -98 L 8 -82 L -32 -12 Z"
              : "M -52 -24 L -88 -74 L -68 -90 L -34 -42 Z"
          }
          fill="#E5B952"
          stroke={INK}
          strokeWidth={5}
        />

        {/* Six Infinity Stones */}
        {[
          { cx: -36, cy: -86, r: 9 },
          { cx: -12, cy: -90, r: 9.5 },
          { cx: 14, cy: -89, r: 9.5 },
          { cx: 38, cy: -82, r: 8.5 },
          { cx: -50, cy: -52, r: 9 },
          { cx: 0, cy: -48, r: 15 },
        ].map((st, idx) => {
          const active = idx < stonesCount;
          const pulse = 1 + Math.sin(frame * 0.25 + idx) * 0.14;
          return (
            <g key={idx}>
              <circle cx={st.cx} cy={st.cy} r={st.r + 3} fill="#4B3412" stroke={INK} strokeWidth={2.5} />
              {active && (
                <>
                  <circle
                    cx={st.cx}
                    cy={st.cy}
                    r={st.r * 1.9 * pulse}
                    fill={STONE_COLORS[idx]}
                    opacity={0.35}
                  />
                  <circle cx={st.cx} cy={st.cy} r={st.r} fill={STONE_COLORS[idx]} stroke="#FFF" strokeWidth={1.5} />
                </>
              )}
            </g>
          );
        })}

        {/* Gauntlet Structural Fracture Lines */}
        {damageProgress > 0.2 && (
          <g opacity={damageProgress}>
            <path
              d="M -32 -22 L -6 -48 L 18 -18 L 36 -54 M -22 36 L 6 12 L 26 54"
              fill="none"
              stroke="#1C1917"
              strokeWidth={5}
            />
            <path
              d="M -32 -22 L -6 -48 L 18 -18 L 36 -54 M -22 36 L 6 12 L 26 54"
              fill="none"
              stroke="#F97316"
              strokeWidth={2.2}
            />
          </g>
        )}

        {/* Snap Energy Flash Burst */}
        {snapFlash > 0.02 && (
          <g transform="translate(-8, -110)" opacity={snapFlash}>
            <circle cx={0} cy={0} r={220 * snapFlash} fill="#FEF08A" opacity={0.45} />
            <circle cx={0} cy={0} r={110 * snapFlash} fill="#FFFFFF" opacity={0.9} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1={0}
                y1={0}
                x2={Math.cos((deg * Math.PI) / 180) * 260 * snapFlash}
                y2={Math.sin((deg * Math.PI) / 180) * 260 * snapFlash}
                stroke="#FFFFFF"
                strokeWidth={7}
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
      </g>
    </g>
  );
};

export interface UnmaskedVictorRigProps {
  scarProgress?: number; // 0 = clean face, 1 = half-face crimson burn scar
  griefProgress?: number; // 0 = stoic, 1 = grieving eyes + fading child silhouette
  maskSealProgress?: number; // 0 = unmasked, 1 = iron mask descended and locked
  scale?: number;
  x?: number;
  y?: number;
}

export const UnmaskedVictorRig25D: React.FC<UnmaskedVictorRigProps> = ({
  scarProgress = 0,
  griefProgress = 0,
  maskSealProgress = 0,
  scale = 1,
  x = 0,
  y = 0,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.07) * 3;
  const eyeX = Math.sin(frame * 0.045) * 2.5 * (1 - griefProgress * 0.7);
  const eyeY = griefProgress * 4;
  const maskY = interpolate(maskSealProgress, [0, 0.85, 1], [-360, -6, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const maskOpacity = interpolate(maskSealProgress, [0, 0.15, 0.4], [0, 0.85, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const clampFlash = interpolate(maskSealProgress, [0.85, 0.94, 1], [0, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
      {/* Dark Latverian Emerald Cloak & Hood Framing */}
      <path
        d="M -220 265 L -185 45 C -165 -140 -128 -250 0 -264 C 128 -250 165 -140 185 45 L 220 265 Z"
        fill="#133A2A"
        stroke={INK}
        strokeWidth={6}
      />
      <path
        d="M -150 60 C -132 -118 -96 -222 0 -234 C 96 -222 132 -118 150 60 L 128 265 L -128 265 Z"
        fill="#0B2219"
        stroke={INK}
        strokeWidth={5}
      />

      {/* Armored Collar & Gold Cloak Clasps */}
      <path d="M -138 68 L 138 68 L 164 265 L -164 265 Z" fill="#3B424D" stroke={INK} strokeWidth={6} />
      <path d="M -88 76 L 88 76 L 76 190 L -76 190 Z" fill="#232932" stroke={INK} strokeWidth={4} />
      <circle cx={-105} cy={92} r={22} fill="#D4A33E" stroke={INK} strokeWidth={5} />
      <circle cx={105} cy={92} r={22} fill="#D4A33E" stroke={INK} strokeWidth={5} />
      <path d="M -84 94 Q 0 124 84 94" fill="none" stroke="#EAB308" strokeWidth={6} />

      {/* Neck */}
      <path d="M -42 -16 L 42 -16 L 52 72 L -52 72 Z" fill="#C49272" stroke={INK} strokeWidth={5} />

      {/* Unmasked Victor Face (RDJ-inspired sculpted jawline, dark swept hair, goatee) */}
      <path
        d="M -86 -124 C -88 -204 88 -204 86 -124 L 80 -44 C 74 4 38 34 0 38 C -38 34 -74 4 -80 -44 Z"
        fill="#DFAF8E"
        stroke={INK}
        strokeWidth={6}
      />
      {/* Cheekbone Contour & Warm Rim Light */}
      <path
        d="M -78 -118 C -72 -184 12 -192 26 -184 C -26 -178 -56 -144 -60 -62 Z"
        fill="#F0C7A9"
        opacity={0.55}
      />
      {/* Swept Dark Hair */}
      <path
        d="M -92 -118 C -98 -196 -42 -224 8 -220 C 64 -216 98 -182 92 -114 C 78 -148 44 -168 6 -166 C -34 -164 -72 -148 -92 -118 Z"
        fill="#1F1B1D"
        stroke={INK}
        strokeWidth={5}
      />
      <path d="M -54 -198 C -18 -204 28 -198 58 -172" fill="none" stroke="#3D3539" strokeWidth={5} />

      {/* Expressive Eyes & Grief Eyelids */}
      <g>
        <ellipse cx={-34} cy={-96} rx={16} ry={10} fill="#F8FAFC" stroke={INK} strokeWidth={3} />
        <ellipse cx={34} cy={-96} rx={16} ry={10} fill="#F8FAFC" stroke={INK} strokeWidth={3} />
        <circle cx={-34 + eyeX} cy={-96 + eyeY} r={5.5} fill="#2A1D17" />
        <circle cx={34 + eyeX} cy={-96 + eyeY} r={5.5} fill="#2A1D17" />
        <circle cx={-32 + eyeX} cy={-98 + eyeY} r={1.8} fill="#FFFFFF" />
        <circle cx={36 + eyeX} cy={-98 + eyeY} r={1.8} fill="#FFFFFF" />
        {/* Heavy Grief Upper Eyelids */}
        <path
          d={`M -52 ${-108 + griefProgress * 8} L -16 ${-104 + griefProgress * 6} L -16 -112 L -52 -112 Z`}
          fill="#C49272"
        />
        <path
          d={`M 16 ${-104 + griefProgress * 6} L 52 ${-108 + griefProgress * 8} L 52 -112 L 16 -112 Z`}
          fill="#C49272"
        />
        {/* Brows */}
        <path
          d={`M -54 ${-114 - griefProgress * 4} Q -34 ${-124 - griefProgress * 6} -12 ${-112 + griefProgress * 5}`}
          fill="none"
          stroke="#1C1917"
          strokeWidth={6}
          strokeLinecap="round"
        />
        <path
          d={`M 12 ${-112 + griefProgress * 5} Q 34 ${-124 - griefProgress * 6} 54 ${-114 - griefProgress * 4}`}
          fill="none"
          stroke="#1C1917"
          strokeWidth={6}
          strokeLinecap="round"
        />
      </g>

      {/* Nose & Sculpted Goatee / Mustache */}
      <path d="M 0 -98 L -8 -58 L 6 -54" fill="none" stroke="#9A6C50" strokeWidth={4} strokeLinecap="round" />
      <path
        d="M -32 -32 C -22 -42 22 -42 32 -32 L 26 -14 C 18 -24 -18 -24 -26 -14 Z"
        fill="#221D1E"
        stroke={INK}
        strokeWidth={2.5}
      />
      <path
        d="M -34 -22 L -28 22 C -12 36 12 36 28 22 L 34 -22 L 22 -14 L 18 14 C 8 22 -8 22 -18 14 L -22 -14 Z"
        fill="#221D1E"
      />
      <path d="M -20 -20 Q 0 -16 20 -20" fill="none" stroke="#5A372B" strokeWidth={3.5} strokeLinecap="round" />

      {/* Half-Face Contoured Crimson Burn Scar (Organic shading tucked along cheekbone/jaw/brow edges, clear of pupil) */}
      {scarProgress > 0.02 && (
        <g opacity={Math.min(1, scarProgress)}>
          <path
            d="M 26 -144 C 52 -140 76 -118 82 -86 L 78 -30 C 66 4 44 26 18 32 C 26 2 34 -24 38 -52 C 50 -64 56 -82 50 -98 C 44 -116 32 -128 26 -144 Z"
            fill="#6B1418"
            opacity={0.72}
          />
          <path
            d="M 46 -128 C 66 -116 76 -94 78 -62 C 74 -30 58 2 32 22 C 42 -6 46 -32 52 -56 C 60 -78 58 -104 46 -128 Z"
            fill="#991B1B"
            opacity={0.62}
          />
          <path
            d="M 48 -72 C 58 -58 62 -38 50 -16 C 44 -4 36 8 28 18"
            fill="none"
            stroke="#450A0A"
            strokeWidth={3.5}
            strokeLinecap="round"
            opacity={0.8}
          />
          <path
            d="M 52 -126 C 64 -114 70 -96 68 -78"
            fill="none"
            stroke="#450A0A"
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.75}
          />
        </g>
      )}

      {/* Grieving Memory Silhouette of Lost Child Fading in Foreground */}
      {griefProgress > 0.1 && maskSealProgress < 0.7 && (
        <g
          transform={`translate(178, ${48 - griefProgress * 18})`}
          opacity={griefProgress * (1 - maskSealProgress * 1.2) * 0.88}
        >
          <ellipse cx={0} cy={-26} rx={92} ry={118} fill="rgba(251, 191, 36, 0.16)" />
          <ellipse cx={0} cy={-30} rx={58} ry={84} fill="rgba(253, 230, 138, 0.14)" />
          {/* Soft Tousled Hair + Head Silhouette */}
          <path
            d="M -24 -90 C -26 -116 26 -116 24 -90 C 28 -104 16 -120 -2 -118 C -20 -116 -28 -104 -24 -90 Z"
            fill="#FDE68A"
            opacity={0.72}
          />
          <ellipse cx={0} cy={-86} rx={19} ry={22} fill="#FEF3C7" opacity={0.82} />
          {/* Defined Child Neck */}
          <rect x={-7} y={-66} width={14} height={14} rx={4} fill="#FEF3C7" opacity={0.74} />
          {/* Small Child Shoulders, Torso & Outstretched Arms */}
          <path
            d="M -26 -46 C -26 -54 26 -54 26 -46 L 24 44 L -24 44 Z"
            fill="#FDE68A"
            opacity={0.72}
          />
          <path
            d="M -25 -46 L -44 -2 C -46 6 -36 12 -32 4 L -18 -30 Z"
            fill="#FDE68A"
            opacity={0.62}
          />
          <path
            d="M 25 -46 L 44 -4 C 46 4 36 10 32 2 L 18 -30 Z"
            fill="#FDE68A"
            opacity={0.62}
          />
          {/* Small Legs Fading Into Golden Mist */}
          <rect x={-18} y={40} width={13} height={36} rx={6} fill="#FDE68A" opacity={0.42} />
          <rect x={5} y={40} width={13} height={36} rx={6} fill="#FDE68A" opacity={0.42} />
          {/* Dissolving light particles */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((p) => {
            const py = -104 + p * 22 - ((frame * 1.15 + p * 17) % 68);
            const px = Math.sin(p * 2.1 + frame * 0.05) * 48;
            return <circle key={p} cx={px} cy={py} r={2.5 + (p % 3)} fill="#FEF3C7" opacity={0.7} />;
          })}
        </g>
      )}

      {/* Descending Riveted Iron Mask Sealing Shut */}
      {maskSealProgress > 0.01 && (
        <g transform={`translate(0, ${maskY})`} opacity={maskOpacity}>
          <path
            d="M -90 -138 C -88 -206 88 -206 90 -138 L 84 -32 L 46 36 L -46 36 L -84 -32 Z"
            fill="#7D8794"
            stroke={INK}
            strokeWidth={6}
          />
          {/* Angular Steel Planes */}
          <path d="M 0 -188 L 86 -134 L 78 -34 L 42 30 L 0 34 Z" fill="#5C6673" opacity={0.8} />
          <path d="M -82 -132 L -14 -178 L -10 -46 L -74 -34 Z" fill="#A2ACB8" opacity={0.45} />
          {/* Brow Armor Plate */}
          <path
            d="M -86 -116 L 0 -100 L 86 -116 L 82 -136 L 0 -122 L -82 -136 Z"
            fill="#4B5563"
            stroke={INK}
            strokeWidth={4}
          />
          {/* Deep Eye Slits + Igniting Emerald Eyes */}
          <polygon points="-64,-104 -18,-96 -22,-82 -60,-88" fill="#090D12" stroke={INK} strokeWidth={3} />
          <polygon points="64,-104 18,-96 22,-82 60,-88" fill="#090D12" stroke={INK} strokeWidth={3} />
          {maskSealProgress > 0.72 && (
            <>
              <ellipse
                cx={-40}
                cy={-93}
                rx={12}
                ry={4.5}
                fill="#10B981"
                opacity={interpolate(maskSealProgress, [0.72, 0.95], [0, 1], { extrapolateRight: "clamp" })}
              />
              <ellipse
                cx={40}
                cy={-93}
                rx={12}
                ry={4.5}
                fill="#10B981"
                opacity={interpolate(maskSealProgress, [0.72, 0.95], [0, 1], { extrapolateRight: "clamp" })}
              />
            </>
          )}
          {/* Rivets & Ventilated Mouth Grille */}
          {[-72, -68, 68, 72].map((rx, i) => (
            <circle key={i} cx={rx} cy={i % 2 === 0 ? -62 : -22} r={4.5} fill="#CBD5E1" stroke={INK} strokeWidth={2} />
          ))}
          <rect x={-44} y={-32} width={88} height={38} rx={6} fill="#374151" stroke={INK} strokeWidth={4} />
          {[-30, -15, 0, 15, 30].map((gx) => (
            <rect key={gx} x={gx - 3.5} y={-26} width={7} height={26} rx={2} fill="#0F172A" />
          ))}

          {/* Seal Lock Flash */}
          {clampFlash > 0.05 && (
            <g opacity={clampFlash}>
              <line x1={-120} y1={-92} x2={120} y2={-92} stroke="#34D399" strokeWidth={4} />
              <circle cx={-82} cy={-44} r={14} fill="#34D399" opacity={0.7} />
              <circle cx={82} cy={-44} r={14} fill="#34D399" opacity={0.7} />
            </g>
          )}
        </g>
      )}
    </g>
  );
};

export interface DoomPortraitRigProps {
  mood?: DoomMood;
  eyeX?: number;
  eyeY?: number;
  magicGlow?: number; // 0 -> 1
  scale?: number;
  x?: number;
  y?: number;
}

export const DoomPortraitRig25D: React.FC<DoomPortraitRigProps> = ({
  mood = "calm",
  eyeX,
  eyeY,
  magicGlow = 0.45,
  scale = 1,
  x = 0,
  y = 0,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.08) * 4;
  const autoEyeX = eyeX ?? Math.sin(frame * 0.06) * 4;
  const autoEyeY = eyeY ?? Math.cos(frame * 0.04) * 1.5;
  const capeSway = Math.sin(frame * 0.06) * 8;
  const browSlope = mood === "angry" ? 9 : mood === "narrow" ? 5 : mood === "grief" ? -4 : 2;
  const eyeRy = mood === "narrow" ? 3.5 : mood === "angry" ? 5 : 4.5;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${scale})`}>
      {/* Emerald Back Rim Glow */}
      <ellipse
        cx={0}
        cy={-20}
        rx={230}
        ry={255}
        fill={`rgba(16, 185, 129, ${0.12 + magicGlow * 0.14})`}
      />

      {/* Flowing Cloak Shoulders */}
      <path
        d={`M ${-225 - capeSway} 270 L -198 48 C -184 -128 -140 -266 0 -278 C 140 -266 184 -128 198 48 L ${225 + capeSway} 270 Z`}
        fill="#144530"
        stroke={INK}
        strokeWidth={6}
      />
      {/* Highlight Fold on Left Hood Edge */}
      <path
        d="M -182 54 C -166 -122 -124 -250 -4 -264 C -96 -236 -136 -112 -148 54 Z"
        fill="#1E6546"
        opacity={0.75}
      />
      {/* Deep Shadowed Hood Interior */}
      <path
        d="M -140 58 C -126 -110 -86 -222 0 -234 C 86 -222 126 -110 140 58 L 112 180 L -112 180 Z"
        fill="#071711"
        stroke={INK}
        strokeWidth={5}
      />

      {/* Armored Torso & Tunic */}
      <path d="M -154 78 L 154 78 L 182 270 L -182 270 Z" fill="#475569" stroke={INK} strokeWidth={6} />
      <path d="M -90 88 L 90 88 L 76 270 L -76 270 Z" fill="#144530" stroke={INK} strokeWidth={5} />
      {/* Gold Cloak Medallions & Chain */}
      <circle cx={-114} cy={104} r={24} fill="#D9A73E" stroke={INK} strokeWidth={5} />
      <circle cx={-114} cy={104} r={11} fill="#8C6419" />
      <circle cx={114} cy={104} r={24} fill="#D9A73E" stroke={INK} strokeWidth={5} />
      <circle cx={114} cy={104} r={11} fill="#8C6419" />
      <path d="M -90 108 Q 0 146 90 108" fill="none" stroke="#FACC15" strokeWidth={6} strokeDasharray="10 4" />

      {/* Sculpted Riveted Iron Mask */}
      <path
        d="M -94 -128 C -92 -204 92 -204 94 -128 L 86 -20 L 46 52 L -46 52 L -86 -20 Z"
        fill="#8893A2"
        stroke={INK}
        strokeWidth={6}
      />
      <path d="M 0 -184 L 88 -124 L 80 -22 L 42 46 L 0 50 Z" fill="#5B6675" />
      <path d="M -84 -122 L -16 -174 L -10 -30 L -76 -22 Z" fill="#B6C1CE" opacity={0.45} />

      {/* Brow Plate */}
      <path
        d={`M -90 ${-110 - browSlope * 0.4} L 0 ${-94 + browSlope} L 90 ${-110 - browSlope * 0.4} L 86 -134 L 0 ${-116 + browSlope * 0.5} L -86 -134 Z`}
        fill="#475569"
        stroke={INK}
        strokeWidth={4}
      />

      {/* Deep Eye Cavities + Glowing Emerald Pupils */}
      <polygon
        points={`-68,${-98 - browSlope * 0.3} -18,${-90 + browSlope * 0.7} -22,-74 -64,-82`}
        fill="#080B10"
        stroke={INK}
        strokeWidth={3.5}
      />
      <polygon
        points={`68,${-98 - browSlope * 0.3} 18,${-90 + browSlope * 0.7} 22,-74 64,-82`}
        fill="#080B10"
        stroke={INK}
        strokeWidth={3.5}
      />
      <ellipse cx={-42 + autoEyeX} cy={-86 + autoEyeY} rx={12} ry={eyeRy} fill="#10B981" />
      <ellipse cx={-42 + autoEyeX} cy={-86 + autoEyeY} rx={5.5} ry={eyeRy * 0.55} fill="#A7F3D0" />
      <ellipse cx={42 + autoEyeX} cy={-86 + autoEyeY} rx={12} ry={eyeRy} fill="#10B981" />
      <ellipse cx={42 + autoEyeX} cy={-86 + autoEyeY} rx={5.5} ry={eyeRy * 0.55} fill="#A7F3D0" />

      {/* Nose Bridge & Rivets */}
      <path d="M -12 -92 L 0 -46 L 12 -92" fill="none" stroke="#334155" strokeWidth={4} />
      {[-74, -68, 68, 74].map((rx, i) => (
        <circle key={i} cx={rx} cy={i % 2 === 0 ? -56 : -14} r={4.5} fill="#CBD5E1" stroke={INK} strokeWidth={2} />
      ))}

      {/* Ventilated Mouth Grille */}
      <rect x={-46} y={-20} width={92} height={44} rx={7} fill="#334155" stroke={INK} strokeWidth={4.5} />
      {[-32, -16, 0, 16, 32].map((gx) => (
        <rect key={gx} x={gx - 3.5} y={-13} width={7} height={30} rx={2} fill="#090D12" />
      ))}

      {/* Connected Raised Armored Forearm/Gauntlet Holding Layered Glowing Emerald Sigil */}
      {magicGlow > 0.55 && (
        <g>
          {/* Upper Arm Emerging Cleanly From Right Shoulder */}
          <path
            d="M 142 104 L 184 182 L 154 202 L 116 140 Z"
            fill="#334155"
            stroke={INK}
            strokeWidth={5.5}
          />
          {/* Articulated Armored Forearm Rising Smoothly Upward */}
          <path
            d="M 152 198 L 196 184 L 204 102 L 166 96 Z"
            fill="#64748B"
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <path d="M 168 184 L 188 178 L 194 114 L 174 110 Z" fill="#94A3B8" opacity={0.45} />
          {/* Armored Gauntlet Palm & Curled Fingers */}
          <ellipse cx={184} cy={92} rx={22} ry={18} fill="#475569" stroke={INK} strokeWidth={4.5} />
          <path d="M 164 88 C 166 70 198 70 202 88" fill="none" stroke={INK} strokeWidth={4} />

          {/* Layered Glowing Emerald Arcane Sigil Ring Held Over Palm */}
          <g transform={`translate(184, 52)`}>
            <circle cx={0} cy={0} r={54 + Math.sin(frame * 0.2) * 6} fill="rgba(16, 185, 129, 0.24)" />
            <circle cx={0} cy={0} r={34} fill="rgba(16, 185, 129, 0.16)" />
            <circle
              cx={0}
              cy={0}
              r={42}
              fill="none"
              stroke="#34D399"
              strokeWidth={3.5}
              strokeDasharray="16 8"
              transform={`rotate(${frame * 2.2})`}
            />
            <polygon
              points="0,-32 28,16 -28,16"
              fill="none"
              stroke="#A7F3D0"
              strokeWidth={2.5}
              transform={`rotate(${-frame * 1.6})`}
              opacity={0.85}
            />
            <circle cx={0} cy={0} r={12} fill="#6EE7B7" opacity={0.82} />
          </g>
        </g>
      )}
    </g>
  );
};

export interface DoomFullBodyRigProps {
  mode?: DoomFullBodyMode;
  scale?: number;
  x?: number;
  y?: number;
  flipX?: boolean;
}

export const DoomFullBodyRig25D: React.FC<DoomFullBodyRigProps> = ({
  mode = "stride",
  scale = 1,
  x = 0,
  y = 0,
  flipX = false,
}) => {
  const frame = useCurrentFrame();
  const walkCycle = frame * 0.14;
  const stepA = mode === "stride" || mode === "climb_stairs" ? Math.sin(walkCycle) : 0;
  const stepB = mode === "stride" || mode === "climb_stairs" ? Math.sin(walkCycle + Math.PI) : 0;
  const bob = mode === "throne_sit" ? Math.sin(frame * 0.06) * 2 : Math.abs(Math.sin(walkCycle)) * -8;
  const capeBillow = Math.sin(frame * 0.1) * 20;

  return (
    <g transform={`translate(${x}, ${y + bob}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Ground Contact Shadow */}
      {mode !== "throne_sit" && <ellipse cx={0} cy={225} rx={78} ry={16} fill="rgba(0,0,0,0.45)" />}

      {/* Billowing Full-Length Emerald Cloak with Hood-to-Shoulder Mantle Flow */}
      <path
        d={`M -66 -136 C -106 -16 ${-138 - capeBillow} 122 ${-124 - capeBillow * 1.2} 214 L ${118 + capeBillow * 0.6} 214 C ${130 + capeBillow * 0.4} 118 96 -16 66 -136 Z`}
        fill="#0F3525"
        stroke={INK}
        strokeWidth={6}
      />
      <path
        d={`M -62 -118 C -92 -28 ${-110 - capeBillow * 0.8} 92 ${-98 - capeBillow} 206 L -62 206 C -72 98 -56 -12 -36 -112 Z`}
        fill="#174D36"
        opacity={0.55}
      />

      {/* Articulated Armored Legs */}
      {mode === "throne_sit" ? (
        <g>
          {/* Seated Armored Thighs & Shins */}
          <path d="M -52 54 L -78 134 L -68 218 L -28 218 L -24 134 L -12 54 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <path d="M 52 54 L 78 134 L 68 218 L 28 218 L 24 134 L 12 54 Z" fill="#334155" stroke={INK} strokeWidth={5} />
          <rect x={-74} y={200} width={52} height={24} rx={8} fill="#1E293B" stroke={INK} strokeWidth={5} />
          <rect x={22} y={200} width={52} height={24} rx={8} fill="#1E293B" stroke={INK} strokeWidth={5} />
        </g>
      ) : (
        <g>
          {/* Back Leg */}
          <g transform={`translate(-22, 58) rotate(${stepB * (mode === "climb_stairs" ? 26 : 18)})`}>
            <path d="M -18 0 L 18 0 L 14 90 L -14 90 Z" fill="#334155" stroke={INK} strokeWidth={5} />
            <g transform={`translate(0, 84) rotate(${mode === "climb_stairs" ? Math.max(0, -stepB * 30) : Math.max(0, -stepB * 14)})`}>
              <path d="M -15 0 L 15 0 L 18 76 L -18 76 Z" fill="#475569" stroke={INK} strokeWidth={5} />
              <path d="M -18 64 L 28 64 L 32 84 L -20 84 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            </g>
          </g>
          {/* Front Leg */}
          <g transform={`translate(22, 58) rotate(${stepA * (mode === "climb_stairs" ? 26 : 18)})`}>
            <path d="M -18 0 L 18 0 L 14 90 L -14 90 Z" fill="#475569" stroke={INK} strokeWidth={5} />
            <g transform={`translate(0, 84) rotate(${mode === "climb_stairs" ? Math.max(0, -stepA * 30) : Math.max(0, -stepA * 14)})`}>
              <path d="M -15 0 L 15 0 L 18 76 L -18 76 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
              <path d="M -18 64 L 28 64 L 32 84 L -20 84 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            </g>
          </g>
        </g>
      )}

      {/* Imposing Broader Torso Armor, Pauldron Caps & Tunic Skirt */}
      <path d="M -72 -118 L 72 -118 L 54 34 L -54 34 Z" fill="#475569" stroke={INK} strokeWidth={5.5} />
      <path d="M -54 -114 L 10 -114 L 4 28 L -42 28 Z" fill="#94A3B8" opacity={0.28} />
      <path d="M -46 -110 L 46 -110 L 58 102 L -58 102 Z" fill="#165339" stroke={INK} strokeWidth={5} />
      <path d="M 0 -106 L 0 98" stroke="#0C3121" strokeWidth={4} opacity={0.55} />
      {/* Sculpted Shoulder Pauldrons */}
      <path d="M -84 -92 C -88 -124 -44 -130 -36 -96 L -58 -78 Z" fill="#64748B" stroke={INK} strokeWidth={4.5} />
      <path d="M 84 -92 C 88 -124 44 -130 36 -96 L 58 -78 Z" fill="#475569" stroke={INK} strokeWidth={4.5} />
      <rect x={-52} y={24} width={104} height={18} rx={4} fill="#5C3D24" stroke={INK} strokeWidth={4} />
      <rect x={-14} y={20} width={28} height={26} rx={4} fill="#D9A73E" stroke={INK} strokeWidth={4} />

      {/* Articulated Arms */}
      {mode === "command" ? (
        <>
          <g transform="translate(-68, -100) rotate(130)">
            <path d="M -14 0 L 14 0 L 12 96 L -12 96 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={104} r={24} fill="rgba(16,185,129,0.4)" />
          </g>
          <g transform="translate(68, -100) rotate(-130)">
            <path d="M -14 0 L 14 0 L 12 96 L -12 96 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={104} r={24} fill="rgba(16,185,129,0.4)" />
          </g>
        </>
      ) : (
        <>
          <g transform={`translate(-66, -100) rotate(${mode === "throne_sit" ? 28 : 12 - stepA * 14})`}>
            <path d="M -14 0 L 14 0 L 12 96 L -12 96 Z" fill="#64748B" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={98} r={13} fill="#475569" stroke={INK} strokeWidth={4} />
          </g>
          <g transform={`translate(66, -100) rotate(${mode === "throne_sit" ? -28 : -12 - stepB * 14})`}>
            <path d="M -14 0 L 14 0 L 12 96 L -12 96 Z" fill="#475569" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={98} r={13} fill="#334155" stroke={INK} strokeWidth={4} />
          </g>
        </>
      )}

      {/* Gold Cloak Clasps */}
      <circle cx={-52} cy={-98} r={12} fill="#D9A73E" stroke={INK} strokeWidth={3.5} />
      <circle cx={52} cy={-98} r={12} fill="#D9A73E" stroke={INK} strokeWidth={3.5} />

      {/* Hood & Iron Mask Head */}
      <g transform="translate(0, -158)">
        <path
          d="M -56 42 C -62 -22 -46 -68 0 -74 C 46 -68 62 -22 56 42 Z"
          fill="#165339"
          stroke={INK}
          strokeWidth={5}
        />
        <path
          d="M -32 -26 C -32 -54 32 -54 32 -26 L 28 16 L 14 36 L -14 36 L -28 16 Z"
          fill="#8893A2"
          stroke={INK}
          strokeWidth={4.5}
        />
        <ellipse cx={-13} cy={-12} rx={6} ry={2.6} fill="#10B981" />
        <ellipse cx={13} cy={-12} rx={6} ry={2.6} fill="#10B981" />
        <rect x={-16} y={8} width={32} height={15} rx={3} fill="#334155" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};