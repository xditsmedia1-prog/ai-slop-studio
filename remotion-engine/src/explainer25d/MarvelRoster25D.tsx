import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

const INK = "#0D1015";

export type ConduitId = "hulk" | "wanda" | "marvel" | "strange" | "loki";

export interface RigPlacement {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
}

/** 1. Bruce Banner -> Hulk (supports morphProgress 0..1 for underground bunker scene) */
export const HulkRig25D: React.FC<RigPlacement & { morphProgress?: number; trapped?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  morphProgress = 1,
  trapped = false,
}) => {
  const frame = useCurrentFrame();
  const rageShake = trapped ? Math.sin(frame * 1.4) * 2.5 : 0;
  const breathe = Math.sin(frame * 0.12) * 4;
  const bulk = interpolate(morphProgress, [0, 1], [0.76, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const skin = morphProgress > 0.45 ? "#3E8E41" : "#D6A888";
  const skinDark = morphProgress > 0.45 ? "#26632A" : "#B08264";
  const shirtFill = morphProgress > 0.45 ? "#4C1D95" : "#475569";

  return (
    <g transform={`translate(${x + rageShake}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Gamma Aura */}
      {morphProgress > 0.35 && (
        <ellipse
          cx={0}
          cy={-10}
          rx={155 * bulk}
          ry={175 * bulk}
          fill="rgba(34, 197, 94, 0.18)"
        />
      )}

      {/* Massive Hunched Shoulders & Chest */}
      <g transform={`scale(${bulk}, ${bulk})`}>
        <path
          d="M -150 50 C -164 -42 -112 -102 -54 -108 L 54 -108 C 112 -102 164 -42 150 50 L 122 185 L -122 185 Z"
          fill={skin}
          stroke={INK}
          strokeWidth={6}
        />
        {/* Muscular Bent/Braced Legs & Grounded Bare Feet Below Torn Shorts */}
        <g>
          <path d="M -98 176 L -42 176 L -48 228 L -108 228 Z" fill={skin} stroke={INK} strokeWidth={5.5} />
          <path d="M 42 176 L 98 176 L 108 228 L 48 228 Z" fill={skin} stroke={INK} strokeWidth={5.5} />
          <path d="M -112 224 L -46 224 L -40 244 L -126 244 C -128 232 -120 224 -112 224 Z" fill={skinDark} stroke={INK} strokeWidth={5} />
          <path d="M 46 224 L 112 224 C 120 224 128 232 126 244 L 40 244 Z" fill={skinDark} stroke={INK} strokeWidth={5} />
          <path d="M -100 178 L -42 178 L -44 196 L -102 196 Z" fill={shirtFill} opacity={0.45} />
          <path d="M 42 178 L 100 178 L 102 196 L 44 196 Z" fill={shirtFill} opacity={0.45} />
        </g>

        {/* Pectoral & Trap Shading */}
        <path d="M -98 -18 Q -46 18 -4 -4 M 98 -18 Q 46 18 4 -4" fill="none" stroke={skinDark} strokeWidth={6} />
        <path d="M -112 110 L 112 110 L 124 185 L -124 185 Z" fill={shirtFill} stroke={INK} strokeWidth={5} />

        {/* Muscular Neck Connecting Traps Into Jawline */}
        <path d="M -42 -112 L 42 -112 L 54 -84 L -54 -84 Z" fill={skinDark} stroke={INK} strokeWidth={5} />

        {/* Articulated Roaring Arms */}
        <g transform={`translate(-138, -22) rotate(${trapped ? -38 + Math.sin(frame * 0.25) * 6 : -14})`}>
          <path d="M -34 0 L 34 0 L 28 132 L -28 132 Z" fill={skin} stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={140} r={34} fill={skinDark} stroke={INK} strokeWidth={6} />
        </g>
        <g transform={`translate(138, -22) rotate(${trapped ? 38 - Math.sin(frame * 0.25) * 6 : 14})`}>
          <path d="M -34 0 L 34 0 L 28 132 L -28 132 Z" fill={skin} stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={140} r={34} fill={skinDark} stroke={INK} strokeWidth={6} />
        </g>

        {/* Sculpted Head & Thick Brow (connected cleanly into traps) */}
        <g transform="translate(0, -124)">
          <path
            d="M -62 -36 C -64 -92 64 -92 62 -36 L 56 34 C 46 58 -46 58 -56 34 Z"
            fill={skin}
            stroke={INK}
            strokeWidth={6}
          />
          {/* Wild Dark Hair */}
          <path
            d="M -66 -42 C -74 -102 -20 -116 14 -110 C 56 -104 74 -84 66 -40 L 48 -62 L 24 -54 L 0 -68 L -28 -56 L -48 -62 Z"
            fill="#171717"
            stroke={INK}
            strokeWidth={5}
          />
          {/* Heavy Angry Brows */}
          <path d="M -46 -26 L -8 -14 M 46 -26 L 8 -14" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <ellipse cx={-24} cy={-10} rx={10} ry={5} fill={morphProgress > 0.45 ? "#BBF7D0" : "#F8FAFC"} />
          <ellipse cx={24} cy={-10} rx={10} ry={5} fill={morphProgress > 0.45 ? "#BBF7D0" : "#F8FAFC"} />
          <circle cx={-24} cy={-10} r={3.5} fill="#052E16" />
          <circle cx={24} cy={-10} r={3.5} fill="#052E16" />
          {/* Roaring Mouth */}
          <path
            d={morphProgress > 0.45 ? "M -34 14 Q 0 4 34 14 L 28 38 Q 0 46 -28 38 Z" : "M -22 24 Q 0 20 22 24"}
            fill={morphProgress > 0.45 ? "#1F090D" : "none"}
            stroke={INK}
            strokeWidth={4.5}
          />
          {morphProgress > 0.45 && (
            <path d="M -26 20 L 26 20 M -22 33 L 22 33" stroke="#F8FAFC" strokeWidth={5} strokeDasharray="7 3" />
          )}
        </g>
      </g>
    </g>
  );
};

/** 2. Wanda Maximoff / Scarlet Witch (Tiara + swirling Chaos Magic hex spheres) */
export const ScarletWitchRig25D: React.FC<RigPlacement & { boundProgress?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  boundProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.09) * 8;
  const hairWave = Math.sin(frame * 0.11) * 10;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Crimson Chaos Aura */}
      <ellipse cx={0} cy={-20} rx={170} ry={200} fill="rgba(220, 38, 38, 0.20)" />

      {/* Flowing Auburn Hair Backdrop */}
      <path
        d={`M -78 -164 C -118 -72 ${-124 - hairWave} 32 ${-98 - hairWave} 126 L ${98 + hairWave} 126 C ${124 + hairWave} 32 118 -72 78 -164 Z`}
        fill="#7C2D12"
        stroke={INK}
        strokeWidth={6}
      />

      {/* Crimson Coat & Corset Torso */}
      <path d="M -78 -26 L 78 -26 L 108 190 L -108 190 Z" fill="#7F1D1D" stroke={INK} strokeWidth={6} />
      <path d="M -46 -24 L 46 -24 L 56 112 L -56 112 Z" fill="#450A0A" stroke={INK} strokeWidth={4.5} />
      <path d="M -42 12 L 0 38 L 42 12 M -46 56 L 0 82 L 46 56" fill="none" stroke="#DC2626" strokeWidth={4} />

      {/* Articulated Spell-Casting Arms + Chaos Orbs */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 76}, -8) rotate(${side * (-26 + Math.sin(frame * 0.14) * 6)})`}>
          <path d="M -16 0 L 16 0 L 12 104 L -12 104 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
          <g transform="translate(0, 118)">
            <circle cx={0} cy={0} r={34 + Math.sin(frame * 0.25) * 5} fill="rgba(239, 68, 68, 0.35)" />
            <circle cx={0} cy={0} r={16} fill="#EF4444" stroke="#FCA5A5" strokeWidth={3} />
            <circle
              cx={0}
              cy={0}
              r={28}
              fill="none"
              stroke="#F87171"
              strokeWidth={3}
              strokeDasharray="10 6"
              transform={`rotate(${frame * 3 * side})`}
            />
          </g>
        </g>
      ))}

      {/* Shaded Neck Connecting Chin to Collar */}
      <path d="M -18 -56 L 18 -56 L 26 -20 L -26 -20 Z" fill="#DFB294" stroke={INK} strokeWidth={4.5} />
      <path d="M -16 -52 Q 0 -42 16 -52 L 18 -38 Q 0 -30 -18 -38 Z" fill="#B98768" opacity={0.55} />

      {/* Face & Iconic Scarlet Witch Crown */}
      <g transform="translate(0, -84)">
        <path d="M -52 -36 C -52 -88 52 -88 52 -36 L 44 26 C 30 52 -30 52 -44 26 Z" fill="#F3CBB0" stroke={INK} strokeWidth={5.5} />
        {/* Glowing Crimson Eyes */}
        <ellipse cx={-20} cy={-8} rx={11} ry={5.5} fill="#EF4444" />
        <ellipse cx={20} cy={-8} rx={11} ry={5.5} fill="#EF4444" />
        <circle cx={-20} cy={-8} r={3} fill="#FEE2E2" />
        <circle cx={20} cy={-8} r={3} fill="#FEE2E2" />
        <path d="M -34 -20 L -8 -16 M 34 -20 L 8 -16" stroke="#450A0A" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M -14 22 Q 0 18 14 22" fill="none" stroke="#991B1B" strokeWidth={4} strokeLinecap="round" />

        {/* Sculpted Crimson Tiara */}
        <path
          d="M -58 -36 L -48 -84 L -26 -50 L 0 -98 L 26 -50 L 48 -84 L 58 -36 L 34 -22 L 0 -38 L -34 -22 Z"
          fill="#B91C1C"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        <path d="M -28 -36 L 0 -74 L 28 -36" fill="none" stroke="#F87171" strokeWidth={3} />
      </g>

      {/* Doom's Emerald Runic Binding Chains when boundProgress > 0 */}
      {boundProgress > 0.05 && (
        <g opacity={boundProgress}>
          <ellipse
            cx={0}
            cy={20}
            rx={142}
            ry={48}
            fill="none"
            stroke="#10B981"
            strokeWidth={7}
            strokeDasharray="18 10"
            transform={`rotate(${-14 + frame * 1.2})`}
          />
          <ellipse
            cx={0}
            cy={20}
            rx={142}
            ry={48}
            fill="none"
            stroke="#34D399"
            strokeWidth={5}
            strokeDasharray="14 8"
            transform={`rotate(${16 - frame * 1.4})`}
          />
        </g>
      )}
    </g>
  );
};

/** 3. Carol Danvers / Captain Marvel (Hala Star Suit + Blazing Binary Aura) */
export const CaptainMarvelRig25D: React.FC<RigPlacement & { binaryPower?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  binaryPower = 1,
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.11) * 7;
  const corona = 1 + Math.sin(frame * 0.25) * 0.08;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Blazing Binary Corona */}
      <circle cx={0} cy={-25} r={175 * corona} fill={`rgba(250, 204, 21, ${0.18 * binaryPower})`} />
      <circle cx={0} cy={-25} r={118 * corona} fill={`rgba(249, 115, 22, ${0.22 * binaryPower})`} />

      {/* Red/Blue/Gold Tactical Suit */}
      <path d="M -78 -24 L 78 -24 L 96 188 L -96 188 Z" fill="#1D4ED8" stroke={INK} strokeWidth={6} />
      <path d="M -78 -24 L 78 -24 L 58 76 L 0 112 L -58 76 Z" fill="#DC2626" stroke={INK} strokeWidth={5} />
      {/* Gold Hala 8-Point Star Emblem */}
      <polygon
        points="0,-4 10,20 34,20 14,34 22,58 0,44 -22,58 -14,34 -34,20 -10,20"
        fill="#FACC15"
        stroke={INK}
        strokeWidth={3.5}
      />
      {/* Gold Waist Sash */}
      <path d="M -68 106 L 68 106 L 74 128 L -74 128 Z" fill="#DC2626" stroke={INK} strokeWidth={4} />

      {/* Photon-Charged Arms */}
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 76}, -12) rotate(${side * -18})`}>
          <path d="M -18 0 L 18 0 L 14 108 L -14 108 Z" fill="#DC2626" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={112} r={28 * corona} fill="#FDE047" opacity={0.65 * binaryPower} />
          <circle cx={0} cy={112} r={16} fill="#FFFFFF" stroke="#F59E0B" strokeWidth={4} />
        </g>
      ))}

      {/* Shaded Neck Connecting Chin to Suit Collar */}
      <path d="M -18 -56 L 18 -56 L 26 -18 L -26 -18 Z" fill="#DDA986" stroke={INK} strokeWidth={4.5} />
      <path d="M -16 -52 Q 0 -42 16 -52 L 18 -38 Q 0 -30 -18 -38 Z" fill="#B67F5C" opacity={0.5} />

      {/* Head & Blazing Binary Hair */}
      <g transform="translate(0, -84)">
        <path
          d={`M -56 -16 C -86 -72 -58 -122 0 ${-132 - Math.sin(frame * 0.2) * 8} C 58 -122 86 -72 56 -16 Z`}
          fill="#FACC15"
          stroke="#F97316"
          strokeWidth={5}
        />
        <path d="M -48 -32 C -48 -80 48 -80 48 -32 L 42 26 C 28 50 -28 50 -42 26 Z" fill="#F2C9A8" stroke={INK} strokeWidth={5.5} />
        {/* Blazing White-Gold Eyes */}
        <ellipse cx={-18} cy={-8} rx={11} ry={5} fill="#FEF08A" />
        <ellipse cx={18} cy={-8} rx={11} ry={5} fill="#FEF08A" />
        <path d="M -32 -20 L -6 -16 M 32 -20 L 6 -16" stroke="#92400E" strokeWidth={4.5} strokeLinecap="round" />
        <path d="M -14 22 L 14 22" stroke="#9A3412" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** 4. Doctor Strange (High-collared Cloak of Levitation + Rotating Eldritch Mandalas) */
export const DoctorStrangeRig25D: React.FC<RigPlacement & { casting?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  casting = true,
}) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.08) * 5;
  const collarSway = Math.sin(frame * 0.09) * 5;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Iconic High-Collared Cloak of Levitation */}
      <path
        d={`M ${-116 - collarSway} -128 L -148 190 L 148 190 L ${116 + collarSway} -128 C 88 -196 42 -186 24 -124 L -24 -124 C -42 -186 -88 -196 ${-116 - collarSway} -128 Z`}
        fill="#991B1B"
        stroke={INK}
        strokeWidth={6}
      />
      <path
        d="M -104 -122 C -82 -174 -46 -168 -28 -116 L -92 48 Z"
        fill="#DC2626"
        opacity={0.55}
      />

      {/* Sanctum Navy Tunic & Eye of Agamotto */}
      <path d="M -78 -26 L 78 -26 L 94 190 L -94 190 Z" fill="#1E3A5F" stroke={INK} strokeWidth={6} />
      <path d="M -52 -24 L 52 96 M 52 -24 L -52 96" stroke="#0F172A" strokeWidth={12} />

      {/* Articulated Sorcerer Sleeves & Casting Hands */}
      {[-1, 1].map((side) => (
        <g key={`arm-${side}`} transform={`translate(${side * 76}, -12) rotate(${side * -26})`}>
          <path d="M -16 0 L 16 0 L 13 84 L -13 84 Z" fill="#1E3A5F" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={88} r={14} fill="#E8BEA0" stroke={INK} strokeWidth={4} />
        </g>
      ))}

      <circle cx={0} cy={22} r={20} fill="#D9A73E" stroke={INK} strokeWidth={4.5} />
      <ellipse cx={0} cy={22} rx={11} ry={6} fill="#10B981" />

      {/* Shaded Neck */}
      <path d="M -19 -54 L 19 -54 L 27 -20 L -27 -20 Z" fill="#D5A686" stroke={INK} strokeWidth={4.5} />
      <path d="M -17 -50 Q 0 -40 17 -50 L 19 -36 Q 0 -28 -19 -36 Z" fill="#A9795B" opacity={0.55} />

      {/* Head with Silver Temples & Goatee */}
      <g transform="translate(0, -82)">
        <path d="M -48 -36 C -48 -88 48 -88 48 -36 L 42 28 C 28 54 -28 54 -42 28 Z" fill="#E8BEA0" stroke={INK} strokeWidth={5.5} />
        <path
          d="M -52 -42 C -54 -96 54 -96 52 -42 C 34 -68 -34 -68 -52 -42 Z"
          fill="#1E293B"
          stroke={INK}
          strokeWidth={5}
        />
        {/* Silver Temples */}
        <path d="M -50 -46 L -38 -62 M 50 -46 L 38 -62" stroke="#CBD5E1" strokeWidth={7} strokeLinecap="round" />
        {/* Sharp Eyes */}
        <ellipse cx={-18} cy={-10} rx={10} ry={5} fill="#F8FAFC" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={18} cy={-10} rx={10} ry={5} fill="#F8FAFC" stroke={INK} strokeWidth={2.5} />
        <circle cx={-18} cy={-10} r={3.5} fill="#0F172A" />
        <circle cx={18} cy={-10} r={3.5} fill="#0F172A" />
        <path d="M -32 -22 L -6 -18 M 32 -22 L 6 -18" stroke="#1E293B" strokeWidth={4.5} strokeLinecap="round" />
        {/* Goatee */}
        <path d="M -18 16 L 18 16 L 10 42 L 0 48 L -10 42 Z" fill="#1E293B" />
      </g>

      {/* Rotating Golden Eldritch Mandalas */}
      {casting && (
        <>
          {[-108, 108].map((mx, idx) => (
            <g key={idx} transform={`translate(${mx}, 46) rotate(${frame * (idx === 0 ? 2.8 : -2.8)})`}>
              <circle cx={0} cy={0} r={48} fill="rgba(245, 158, 11, 0.16)" stroke="#F59E0B" strokeWidth={3.5} />
              <rect x={-32} y={-32} width={64} height={64} fill="none" stroke="#FCD34D" strokeWidth={2.5} />
              <rect
                x={-32}
                y={-32}
                width={64}
                height={64}
                fill="none"
                stroke="#F59E0B"
                strokeWidth={2.5}
                transform="rotate(45)"
              />
              <circle cx={0} cy={0} r={16} fill="none" stroke="#FEF3C7" strokeWidth={2.5} />
            </g>
          ))}
        </>
      )}
    </g>
  );
};

/** 5. Loki, God of Stories (Curved Golden Horns + Emerald Robes gripping Yggdrasil) */
export const LokiRig25D: React.FC<RigPlacement & { holdingBranches?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  holdingBranches = true,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.07) * 3.5;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <ellipse cx={0} cy={-20} rx={165} ry={190} fill="rgba(16, 185, 129, 0.16)" />

      {/* Regal Emerald Cloak & Tunic */}
      <path d="M -112 -22 L 112 -22 L 146 190 L -146 190 Z" fill="#064E3B" stroke={INK} strokeWidth={6} />
      <path d="M -64 -22 L 64 -22 L 54 190 L -54 190 Z" fill="#065F46" stroke={INK} strokeWidth={5} />
      <path d="M -46 -18 L 0 42 L 46 -18" fill="none" stroke="#D9A73E" strokeWidth={6} />
      <path d="M 0 42 L 0 185" stroke="#D9A73E" strokeWidth={5} />

      {/* Outstretched Hands Gripping Luminous Timeline Strands */}
      {holdingBranches && (
        <>
          {[-1, 1].map((side) => (
            <g key={side} transform={`translate(${side * 96}, 26)`}>
              <path
                d={`M 0 0 C ${side * 44} -40 ${side * 90} -110 ${side * 165} -185`}
                fill="none"
                stroke="#34D399"
                strokeWidth={8}
                opacity={0.85}
              />
              <path
                d={`M 0 0 C ${side * 58} -10 ${side * 110} -50 ${side * 185} -92`}
                fill="none"
                stroke="#FACC15"
                strokeWidth={5}
                opacity={0.78}
              />
              <circle cx={0} cy={0} r={18} fill="#E7C2A3" stroke={INK} strokeWidth={4} />
              <circle cx={0} cy={0} r={26 + Math.sin(frame * 0.2) * 4} fill="rgba(52, 211, 153, 0.35)" />
            </g>
          ))}
        </>
      )}

      {/* Shaded Neck Connecting Chin to Emerald Collar */}
      <path d="M -18 -54 L 18 -54 L 25 -16 L -25 -16 Z" fill="#D4AA8A" stroke={INK} strokeWidth={4.5} />
      <path d="M -16 -50 Q 0 -40 16 -50 L 18 -36 Q 0 -28 -18 -36 Z" fill="#A87E5F" opacity={0.55} />

      {/* Head, Dark Swept Hair & Iconic Curved Golden Horns */}
      <g transform="translate(0, -84)">
        <path d="M -56 -22 C -64 16 -52 54 -36 66 L 36 66 C 52 54 64 16 56 -22 Z" fill="#111827" stroke={INK} strokeWidth={5} />
        <path d="M -46 -34 C -46 -84 46 -84 46 -34 L 40 28 C 26 52 -26 52 -40 28 Z" fill="#E7C2A3" stroke={INK} strokeWidth={5.5} />
        <ellipse cx={-17} cy={-8} rx={9.5} ry={5} fill="#A7F3D0" stroke={INK} strokeWidth={2.5} />
        <ellipse cx={17} cy={-8} rx={9.5} ry={5} fill="#A7F3D0" stroke={INK} strokeWidth={2.5} />
        <circle cx={-17} cy={-8} r={3} fill="#064E3B" />
        <circle cx={17} cy={-8} r={3} fill="#064E3B" />
        <path d="M -30 -20 L -6 -16 M 30 -20 L 6 -16" stroke="#111827" strokeWidth={4} strokeLinecap="round" />
        <path d="M -14 22 Q 0 26 14 22" fill="none" stroke="#78350F" strokeWidth={3.5} strokeLinecap="round" />

        {/* Sculpted Golden Horned Crown */}
        <path
          d="M -48 -42 L 48 -42 L 38 -62 L 0 -54 L -38 -62 Z"
          fill="#EAB308"
          stroke={INK}
          strokeWidth={4.5}
        />
        <path
          d="M -36 -56 C -86 -82 -106 -142 -68 -182 C -78 -134 -56 -96 -18 -62 Z"
          fill="#FACC15"
          stroke={INK}
          strokeWidth={5}
        />
        <path
          d="M 36 -56 C 86 -82 106 -142 68 -182 C 78 -134 56 -96 18 -62 Z"
          fill="#FACC15"
          stroke={INK}
          strokeWidth={5}
        />
      </g>
    </g>
  );
};

/** 6. Thor (Crimson Cape, Asgardian Armor & Lightning-Charged Stormbreaker) */
export const ThorRig25D: React.FC<RigPlacement & { lightning?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  lightning = true,
}) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame * 0.09) * 3.5;
  const boltOpacity = lightning ? 0.55 + Math.abs(Math.sin(frame * 0.6)) * 0.45 : 0;

  return (
    <g transform={`translate(${x}, ${y + breathe}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Crimson Asgardian Cape */}
      <path d="M -108 -36 L -144 190 L 144 190 L 108 -36 Z" fill="#991B1B" stroke={INK} strokeWidth={6} />
      {/* Armored Torso + 6 Metallic Chest Discs */}
      <path d="M -92 -32 L 92 -32 L 82 188 L -82 188 Z" fill="#1E293B" stroke={INK} strokeWidth={6} />
      {[
        [-34, 8], [34, 8], [-38, 56], [38, 56], [-32, 104], [32, 104],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={16} fill="#94A3B8" stroke={INK} strokeWidth={4} />
      ))}

      {/* Left Articulated Armored Arm */}
      <g transform="translate(-92, -18) rotate(14)">
        <path d="M -17 0 L 17 0 L 15 98 L -15 98 Z" fill="#475569" stroke={INK} strokeWidth={5} />
        <rect x={-17} y={76} width={34} height={24} rx={5} fill="#334155" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={106} r={16} fill="#E8C09E" stroke={INK} strokeWidth={4.5} />
      </g>

      {/* Raised Arm + Stormbreaker */}
      <g transform={`translate(94, -18) rotate(${-24 + Math.sin(frame * 0.16) * 6})`}>
        <path d="M -18 0 L 18 0 L 16 102 L -16 102 Z" fill="#475569" stroke={INK} strokeWidth={5} />
        <rect x={-7} y={-110} width={14} height={220} rx={5} fill="#78350F" stroke={INK} strokeWidth={4} />
        <path d="M -44 -114 L 38 -122 L 46 -76 L -38 -84 Z" fill="#CBD5E1" stroke={INK} strokeWidth={5} />
        {lightning && (
          <path
            d="M 10 -128 L -28 -68 L 16 -46 L -34 18 L 20 56"
            fill="none"
            stroke="#38BDF8"
            strokeWidth={5}
            opacity={boltOpacity}
          />
        )}
      </g>

      {/* Shaded Neck Connecting Thor's Jaw to Collar */}
      <path d="M -20 -58 L 20 -58 L 28 -24 L -28 -24 Z" fill="#D4AA86" stroke={INK} strokeWidth={4.5} />

      {/* Blonde Hair, Beard & Lightning Eyes */}
      <g transform="translate(0, -86)">
        <path d="M -60 -36 C -68 18 -62 56 -48 76 L 48 76 C 62 56 68 18 60 -36 Z" fill="#CA8A04" stroke={INK} strokeWidth={5} />
        <path d="M -48 -36 C -48 -86 48 -86 48 -36 L 42 28 C 28 52 -28 52 -42 28 Z" fill="#E8C09E" stroke={INK} strokeWidth={5.5} />
        <path d="M -44 10 C -34 54 34 54 44 10 L 34 26 L -34 26 Z" fill="#A16207" stroke={INK} strokeWidth={3.5} />
        <ellipse cx={-18} cy={-10} rx={10} ry={4.5} fill={lightning ? "#7DD3FC" : "#F8FAFC"} />
        <ellipse cx={18} cy={-10} rx={10} ry={4.5} fill={lightning ? "#7DD3FC" : "#F8FAFC"} />
        <path d="M -32 -22 L -6 -16 M 32 -22 L 6 -16" stroke="#854D0E" strokeWidth={5} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** 7. Sam Wilson / Captain America (Exo-7 Wings + Vibranium Shield) */
export const SamCapRig25D: React.FC<RigPlacement & { blocking?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  blocking = false,
}) => {
  const frame = useCurrentFrame();
  const wingFlap = Math.sin(frame * 0.1) * 5;
  const braceShake = blocking ? Math.sin(frame * 2.2) * 3 : 0;

  return (
    <g transform={`translate(${x + braceShake}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Mechanical Exo-7 Vibranium Wings */}
      <g transform={`rotate(${-wingFlap})`}>
        <path d="M -48 -24 L -230 -122 L -208 -52 L -174 -48 L -150 4 L -54 22 Z" fill="#94A3B8" stroke={INK} strokeWidth={5.5} />
        <path d="M -68 -16 L -204 -94 L -186 -54 L -68 -2 Z" fill="#DC2626" opacity={0.85} />
      </g>
      <g transform={`rotate(${wingFlap})`}>
        <path d="M 48 -24 L 230 -122 L 208 -52 L 174 -48 L 150 4 L 54 22 Z" fill="#94A3B8" stroke={INK} strokeWidth={5.5} />
        <path d="M 68 -16 L 204 -94 L 186 -54 L 68 -2 Z" fill="#DC2626" opacity={0.85} />
      </g>

      {/* Captain America Tactical Suit */}
      <path d="M -78 -24 L 78 -24 L 84 188 L -84 188 Z" fill="#1D4ED8" stroke={INK} strokeWidth={6} />
      <path d="M -78 -24 L 78 -24 L 52 54 L -52 54 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5} />
      <polygon points="0,-6 6,12 24,12 10,22 15,38 0,28 -15,38 -10,22 -24,12 -6,12" fill="#1D4ED8" />
      <rect x={-56} y={76} width={112} height={16} fill="#DC2626" />
      <rect x={-56} y={102} width={112} height={16} fill="#F8FAFC" />

      {/* Left Bracing Arm */}
      <g transform="translate(-78, -14) rotate(18)">
        <path d="M -16 0 L 16 0 L 14 98 L -14 98 Z" fill="#1D4ED8" stroke={INK} strokeWidth={5} />
        <rect x={-16} y={72} width={32} height={24} rx={5} fill="#DC2626" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={104} r={14} fill="#1E293B" stroke={INK} strokeWidth={4} />
      </g>

      {/* Right Arm (Tucked cleanly behind raised shield at face level when blocking) */}
      <g transform={blocking ? "translate(62, -24) rotate(-152)" : "translate(78, -14) rotate(-16)"}>
        <path d="M -16 0 L 16 0 L 14 98 L -14 98 Z" fill="#1D4ED8" stroke={INK} strokeWidth={5} />
        <rect x={-16} y={72} width={32} height={24} rx={5} fill="#DC2626" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={104} r={14} fill="#1E293B" stroke={INK} strokeWidth={4} />
      </g>

      {/* Shaded Neck */}
      <path d="M -18 -54 L 18 -54 L 25 -18 L -25 -18 Z" fill="#5D3724" stroke={INK} strokeWidth={4.5} />

      {/* Head with Red Flight Goggles */}
      <g transform="translate(0, -82)">
        <path d="M -46 -32 C -46 -80 46 -80 46 -32 L 42 26 C 28 50 -28 50 -42 26 Z" fill="#6F442E" stroke={INK} strokeWidth={5.5} />
        <path d="M -48 -36 C -48 -84 48 -84 48 -36 L 34 -46 L -34 -46 Z" fill="#F8FAFC" stroke={INK} strokeWidth={4} />
        {/* Red Visor Goggles */}
        <path d="M -44 -20 L 44 -20 L 38 4 L 8 4 L 0 -4 L -8 4 L -38 4 Z" fill="#DC2626" stroke={INK} strokeWidth={4} />
        <path d="M -32 -12 L -10 -12 M 10 -12 L 32 -12" stroke="#FCA5A5" strokeWidth={3} />
        <path d="M -14 24 L 14 24" stroke="#2D1910" strokeWidth={4} strokeLinecap="round" />
      </g>

      {/* Iconic Vibranium Shield (Raised to Visor/Face Level When Blocking Cyclops's Blast) */}
      <g transform={blocking ? "translate(96, -112) scale(1.08)" : "translate(96, 58) scale(0.92)"}>
        <circle cx={0} cy={0} r={74} fill="#DC2626" stroke={INK} strokeWidth={6} />
        <circle cx={0} cy={0} r={54} fill="#F8FAFC" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={38} fill="#DC2626" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={24} fill="#1D4ED8" stroke={INK} strokeWidth={3.5} />
        <polygon points="0,-18 5,-5 18,-5 8,3 12,16 0,8 -12,16 -8,3 -18,-5 -5,-5" fill="#F8FAFC" />
      </g>
    </g>
  );
};

/** 8. Cyclops (Blue/Gold X-Men Suit + Animated Ruby-Quartz Optic Blast) */
export const CyclopsRig25D: React.FC<RigPlacement & { firingBeam?: boolean; beamLength?: number }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  firingBeam = false,
  beamLength = 520,
}) => {
  const frame = useCurrentFrame();
  const recoil = firingBeam ? Math.sin(frame * 2.4) * 3 : 0;

  return (
    <g transform={`translate(${x - recoil}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Classic Blue & Gold X-Men Suit */}
      <path d="M -78 -24 L 78 -24 L 86 188 L -86 188 Z" fill="#1E3A8A" stroke={INK} strokeWidth={6} />
      {/* Gold Cross-Chest Harness & X-Buckle */}
      <path d="M -72 -24 L 78 134 M -76 112 L 76 112" stroke="#EAB308" strokeWidth={18} />
      <circle cx={0} cy={52} r={22} fill="#DC2626" stroke={INK} strokeWidth={4} />
      <path d="M -11 41 L 11 63 M 11 41 L -11 63" stroke="#FACC15" strokeWidth={5} />

      {/* Articulated Arms (Left braced, Right raised near visor temple when firing) */}
      <g transform="translate(-78, -14) rotate(18)">
        <path d="M -16 0 L 16 0 L 14 96 L -14 96 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} />
        <rect x={-16} y={70} width={32} height={24} rx={5} fill="#EAB308" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={104} r={14} fill="#EAB308" stroke={INK} strokeWidth={4} />
      </g>
      <g transform={firingBeam ? "translate(76, -18) rotate(162)" : "translate(78, -14) rotate(-16)"}>
        <path d="M -16 0 L 16 0 L 14 96 L -14 96 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5} />
        <rect x={-16} y={70} width={32} height={24} rx={5} fill="#EAB308" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={104} r={14} fill="#EAB308" stroke={INK} strokeWidth={4} />
      </g>

      {/* Shaded Blue Cowl Neck */}
      <path d="M -18 -54 L 18 -54 L 26 -18 L -26 -18 Z" fill="#172E6E" stroke={INK} strokeWidth={4.5} />

      {/* Head with Blue Cowl & Ruby-Quartz Visor (aligned with Sam Cap's raised shield height) */}
      <g transform="translate(0, -102)">
        <path d="M -48 -34 C -48 -84 48 -84 48 -34 L 42 28 C 28 52 -28 52 -42 28 Z" fill="#1E3A8A" stroke={INK} strokeWidth={5.5} />
        {/* Exposed Hair Tuft & Jaw */}
        <path d="M -42 -58 C -24 -94 34 -94 46 -56 C 24 -70 -18 -70 -42 -58 Z" fill="#713F12" stroke={INK} strokeWidth={4} />
        <path d="M -38 4 L 38 4 L 34 28 C 20 50 -20 50 -34 28 Z" fill="#E8C09E" stroke={INK} strokeWidth={4} />
        <path d="M -16 24 L 16 24" stroke="#451A03" strokeWidth={4} strokeLinecap="round" />

        {/* Gold-Framed Ruby Visor */}
        <rect x={-52} y={-24} width={104} height={24} rx={8} fill="#EAB308" stroke={INK} strokeWidth={4.5} />
        <rect x={-44} y={-18} width={88} height={12} rx={4} fill="#EF4444" />
        <rect x={-38} y={-15} width={76} height={5} rx={2} fill="#FCA5A5" />

        {/* Pulsing Ruby Optic Blast Beam */}
        {firingBeam && (
          <g transform="translate(46, -12)">
            <rect
              x={0}
              y={-22 - Math.sin(frame * 1.6) * 5}
              width={beamLength}
              height={44 + Math.sin(frame * 1.6) * 10}
              rx={16}
              fill="rgba(239, 68, 68, 0.35)"
            />
            <rect x={0} y={-12} width={beamLength} height={24} rx={8} fill="#EF4444" />
            <rect x={0} y={-5} width={beamLength} height={10} rx={4} fill="#FEF2F2" />
          </g>
        )}
      </g>
    </g>
  );
};

/** 9. Magneto (Crimson Helmet, Purple Cape & Levitating Crushed Sentinel Metal) */
export const MagnetoRig25D: React.FC<RigPlacement> = ({ x = 0, y = 0, scale = 1, flipX = false }) => {
  const frame = useCurrentFrame();
  const hover = Math.sin(frame * 0.08) * 7;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${flipX ? -scale : scale}, ${scale})`}>
      <path d="M -112 -30 L -150 190 L 150 190 L 112 -30 Z" fill="#581C87" stroke={INK} strokeWidth={6} />
      <path d="M -82 -24 L 82 -24 L 88 188 L -88 188 Z" fill="#991B1B" stroke={INK} strokeWidth={6} />
      <path d="M -78 -24 L 78 -24 L 62 34 L -62 34 Z" fill="#6B21A8" stroke={INK} strokeWidth={5} />

      {/* Articulated Arms Commanding Magnetic Shards */}
      {[-1, 1].map((side) => (
        <g key={`mag-arm-${side}`} transform={`translate(${side * 78}, -14) rotate(${side * (-44 + Math.sin(frame * 0.12) * 5)})`}>
          <path d="M -16 0 L 16 0 L 13 96 L -13 96 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
          <rect x={-16} y={70} width={32} height={24} rx={5} fill="#581C87" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={104} r={14} fill="#6B21A8" stroke={INK} strokeWidth={4} />
        </g>
      ))}

      {/* Levitating Crushed Steel Shards */}
      {[-140, 145].map((sx, idx) => (
        <g key={idx} transform={`translate(${sx}, ${-20 + Math.sin(frame * 0.14 + idx * 2) * 14}) rotate(${frame * 1.4 * (idx === 0 ? 1 : -1)})`}>
          <polygon points="-24,-18 28,-12 18,22 -26,14" fill="#64748B" stroke={INK} strokeWidth={4} />
          <circle cx={0} cy={0} r={34} fill="none" stroke="#C084FC" strokeWidth={2.5} strokeDasharray="8 6" />
        </g>
      ))}

      {/* Shaded Neck */}
      <path d="M -18 -54 L 18 -54 L 26 -18 L -26 -18 Z" fill="#CFA688" stroke={INK} strokeWidth={4.5} />

      {/* Iconic Crimson Magneto Helmet */}
      <g transform="translate(0, -82)">
        <path d="M -46 -34 C -46 -80 46 -80 46 -34 L 40 28 C 26 52 -26 52 -40 28 Z" fill="#E4BEA2" stroke={INK} strokeWidth={5} />
        <path
          d="M -56 -32 C -58 -98 58 -98 56 -32 L 50 32 L 26 24 L 32 -16 L 12 -22 L 0 -8 L -12 -22 L -32 -16 L -26 24 L -50 32 Z"
          fill="#B91C1C"
          stroke={INK}
          strokeWidth={5.5}
        />
        <ellipse cx={-16} cy={-4} rx={8} ry={4} fill="#F8FAFC" />
        <ellipse cx={16} cy={-4} rx={8} ry={4} fill="#F8FAFC" />
        <circle cx={-16} cy={-4} r={3} fill="#0F172A" />
        <circle cx={16} cy={-4} r={3} fill="#0F172A" />
      </g>
    </g>
  );
};

/** 10. Reed & Sue (Fantastic Four Duo with Faceted Cyan Force Field) */
export const ReedAndSueRig25D: React.FC<RigPlacement & { shieldActive?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  shieldActive = true,
}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame * 0.14) * 0.04;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Reed Richards (Left) */}
      <g transform="translate(-72, 0)">
        <g transform="translate(-52, -10) rotate(20)">
          <path d="M -13 0 L 13 0 L 11 82 L -11 82 Z" fill="#2563EB" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={88} r={12} fill="#E8BEA0" stroke={INK} strokeWidth={3.5} />
        </g>
        <g transform="translate(52, -10) rotate(-14)">
          <path d="M -13 0 L 13 0 L 11 82 L -11 82 Z" fill="#2563EB" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={88} r={12} fill="#E8BEA0" stroke={INK} strokeWidth={3.5} />
        </g>
        <path d="M -54 -18 L 54 -18 L 62 170 L -62 170 Z" fill="#2563EB" stroke={INK} strokeWidth={5.5} />
        <path d="M -54 -18 L 54 -18 L 40 16 L -40 16 Z" fill="#F8FAFC" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={46} r={19} fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
        <text x={0} y={54} textAnchor="middle" fontSize={24} fontWeight={900} fill="#1D4ED8">
          4
        </text>
        <path d="M -14 -44 L 14 -44 L 20 -14 L -20 -14 Z" fill="#D5A686" stroke={INK} strokeWidth={4} />
        <g transform="translate(0, -64)">
          <path d="M -38 -26 C -38 -68 38 -68 38 -26 L 34 22 C 20 42 -20 42 -34 22 Z" fill="#E8BEA0" stroke={INK} strokeWidth={5} />
          <path d="M -40 -34 C -42 -74 42 -74 40 -34 C 24 -54 -24 -54 -40 -34 Z" fill="#334155" stroke={INK} strokeWidth={4} />
          <path d="M -38 -36 L -28 -48 M 38 -36 L 28 -48" stroke="#E2E8F0" strokeWidth={5} strokeLinecap="round" />
          <circle cx={-13} cy={-6} r={3.5} fill="#0F172A" />
          <circle cx={13} cy={-6} r={3.5} fill="#0F172A" />
        </g>
      </g>

      {/* Sue Storm (Right) */}
      <g transform="translate(72, 10)">
        <g transform="translate(-46, -10) rotate(16)">
          <path d="M -12 0 L 12 0 L 10 78 L -10 78 Z" fill="#2563EB" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={84} r={11} fill="#F3CBB0" stroke={INK} strokeWidth={3.5} />
        </g>
        <g transform="translate(46, -12) rotate(-42)">
          <path d="M -12 0 L 12 0 L 10 78 L -10 78 Z" fill="#2563EB" stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={84} r={12} fill="#BAE6FD" stroke="#38BDF8" strokeWidth={3.5} />
        </g>
        <path d="M -48 -18 L 48 -18 L 56 160 L -56 160 Z" fill="#2563EB" stroke={INK} strokeWidth={5.5} />
        <path d="M -48 -18 L 48 -18 L 36 16 L -36 16 Z" fill="#F8FAFC" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={44} r={18} fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
        <text x={0} y={52} textAnchor="middle" fontSize={22} fontWeight={900} fill="#1D4ED8">
          4
        </text>
        <path d="M -13 -42 L 13 -42 L 18 -14 L -18 -14 Z" fill="#DFB294" stroke={INK} strokeWidth={4} />
        <g transform="translate(0, -60)">
          <path d="M -48 -32 C -58 20 -46 56 -32 66 L 32 66 C 46 56 58 20 48 -32 Z" fill="#FDE047" stroke={INK} strokeWidth={4.5} />
          <path d="M -36 -24 C -36 -64 36 -64 36 -24 L 30 22 C 18 40 -18 40 -30 22 Z" fill="#F3CBB0" stroke={INK} strokeWidth={5} />
          <circle cx={-12} cy={-6} r={3.5} fill="#0284C7" />
          <circle cx={12} cy={-6} r={3.5} fill="#0284C7" />
        </g>
      </g>

      {/* Translucent Invisible Woman Force Field Dome */}
      {shieldActive && (
        <g transform={`scale(${pulse})`}>
          <ellipse
            cx={0}
            cy={10}
            rx={178}
            ry={165}
            fill="rgba(56, 189, 248, 0.14)"
            stroke="#38BDF8"
            strokeWidth={5}
          />
          <ellipse
            cx={0}
            cy={10}
            rx={162}
            ry={148}
            fill="none"
            stroke="#BAE6FD"
            strokeWidth={2}
            strokeDasharray="16 12"
          />
        </g>
      )}
    </g>
  );
};

/** 11. Towering Mark-X Sentinel Robot */
export const SentinelRig25D: React.FC<RigPlacement & { thrusterOn?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  flipX = false,
  thrusterOn = true,
}) => {
  const frame = useCurrentFrame();
  const hover = thrusterOn ? Math.sin(frame * 0.18) * 6 : 0;
  const flameH = 44 + Math.sin(frame * 0.9) * 14;

  return (
    <g transform={`translate(${x}, ${y + hover}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Massive Purple/Magenta Armored Chest */}
      <path d="M -112 -74 L 112 -74 L 84 96 L -84 96 Z" fill="#4C1D95" stroke={INK} strokeWidth={6} />
      <path d="M -94 -64 L 94 -64 L 74 34 L -74 34 Z" fill="#BE185D" stroke={INK} strokeWidth={5} />
      {/* Glowing Chest Core */}
      <polygon points="0,-42 28,-12 0,18 -28,-12" fill="#FDE047" stroke={INK} strokeWidth={4} />
      {/* Armored Arms */}
      <path d="M -112 -64 L -158 58 L -116 68 L -84 -24 Z" fill="#5B21B6" stroke={INK} strokeWidth={6} />
      <path d="M 112 -64 L 158 58 L 116 68 L 84 -24 Z" fill="#5B21B6" stroke={INK} strokeWidth={6} />
      <circle cx={-138} cy={72} r={20} fill="#FACC15" stroke={INK} strokeWidth={4} />
      <circle cx={138} cy={72} r={20} fill="#FACC15" stroke={INK} strokeWidth={4} />

      {/* Mechanical Legs + Boot Thrusters */}
      <rect x={-72} y={96} width={48} height={96} rx={6} fill="#3B0764" stroke={INK} strokeWidth={6} />
      <rect x={24} y={96} width={48} height={96} rx={6} fill="#3B0764" stroke={INK} strokeWidth={6} />
      {thrusterOn && (
        <>
          <polygon points={`-66,192 -30,192 -48,${192 + flameH}`} fill="#F97316" />
          <polygon points={`-58,192 -38,192 -48,${192 + flameH * 0.65}`} fill="#FEF08A" />
          <polygon points={`30,192 66,192 48,${192 + flameH}`} fill="#F97316" />
          <polygon points={`38,192 58,192 48,${192 + flameH * 0.65}`} fill="#FEF08A" />
        </>
      )}

      {/* Iconic Sentinel Head + Glowing Yellow Optic Slit */}
      <g transform="translate(0, -124)">
        <path d="M -52 -42 L 52 -42 L 46 38 L 20 52 L -20 52 L -46 38 Z" fill="#6D28D9" stroke={INK} strokeWidth={6} />
        <path d="M -58 -16 L -58 -48 L -34 -36 M 58 -16 L 58 -48 L 34 -36" fill="#BE185D" stroke={INK} strokeWidth={5} />
        <rect x={-36} y={-10} width={72} height={16} rx={4} fill="#FEF08A" stroke={INK} strokeWidth={3.5} />
        <rect x={-26} y={24} width={52} height={10} rx={3} fill="#1E1B4B" />
      </g>
    </g>
  );
};

/** 12. Containment Prism Pod for the 5 Verified Conduits */
const CONDUIT_META: Record<ConduitId, { label: string; sub: string; accent: string }> = {
  hulk: { label: "HULK", sub: "KINETIC BATTERY", accent: "#22C55E" },
  wanda: { label: "SCARLET WITCH", sub: "CHAOS PROBABILITY", accent: "#EF4444" },
  marvel: { label: "CAPTAIN MARVEL", sub: "COSMIC ENERGY", accent: "#FACC15" },
  strange: { label: "DR. STRANGE", sub: "SEAM NAVIGATOR", accent: "#F59E0B" },
  loki: { label: "LOKI", sub: "MULTIVERSE ANCHOR", accent: "#10B981" },
};

export const ConduitPod25D: React.FC<{
  id: ConduitId;
  x?: number;
  y?: number;
  scale?: number;
  captured?: boolean;
  showSub?: boolean;
}> = ({ id, x = 0, y = 0, scale = 1, captured = true, showSub = false }) => {
  const frame = useCurrentFrame();
  const meta = CONDUIT_META[id];
  const floatY = Math.sin(frame * 0.08 + x * 0.01) * 5;

  return (
    <g transform={`translate(${x}, ${y + floatY}) scale(${scale})`}>
      {/* Prism Glass Containment Cylinder */}
      <rect
        x={-84}
        y={-114}
        width={168}
        height={210}
        rx={22}
        fill="rgba(10, 20, 18, 0.88)"
        stroke={captured ? "#10B981" : meta.accent}
        strokeWidth={4.5}
      />
      <rect
        x={-74}
        y={-104}
        width={148}
        height={162}
        rx={14}
        fill="rgba(15, 23, 42, 0.72)"
        stroke={meta.accent}
        strokeWidth={2}
        opacity={0.8}
      />
      {/* Top & Bottom Metal Endcaps */}
      <rect x={-92} y={-124} width={184} height={18} rx={6} fill="#334155" stroke={INK} strokeWidth={4} />
      <rect x={-92} y={84} width={184} height={20} rx={6} fill="#334155" stroke={INK} strokeWidth={4} />

      {/* Clipped Character Portrait Inside Prism */}
      <defs>
        <clipPath id={`podClip-${id}`}>
          <rect x={-72} y={-102} width={144} height={160} rx={12} />
        </clipPath>
      </defs>
      <g clipPath={`url(#podClip-${id})`}>
        <g transform="translate(0, 12) scale(0.42)">
          {id === "hulk" && <HulkRig25D trapped={captured} />}
          {id === "wanda" && <ScarletWitchRig25D boundProgress={captured ? 0.6 : 0} />}
          {id === "marvel" && <CaptainMarvelRig25D binaryPower={0.85} />}
          {id === "strange" && <DoctorStrangeRig25D casting={false} />}
          {id === "loki" && <LokiRig25D holdingBranches={false} />}
        </g>
      </g>

      {/* Clean Label Footer */}
      <text
        x={0}
        y={130}
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontSize={20}
        fontWeight={800}
        letterSpacing="0.06em"
        fill="#F8FAFC"
      >
        {meta.label}
      </text>
      {showSub && (
        <text
          x={0}
          y={152}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize={13}
          fontWeight={700}
          letterSpacing="0.08em"
          fill={meta.accent}
        >
          {meta.sub}
        </text>
      )}
    </g>
  );
};