import React from "react";

export type HeroId =
  | "loki"
  | "hulk"
  | "strange"
  | "wanda"
  | "cap_marvel"
  | "franklin"
  | "reed"
  | "sue"
  | "wolverine"
  | "ironman";

export type HeroMood = "calm" | "angry" | "panicked" | "smug";

export interface HeroFigure25DProps {
  hero: HeroId;
  scale?: number;
  eyeX?: number;
  eyeY?: number;
  mood?: HeroMood;
}

const FaceExpressions: React.FC<{
  eyeX: number;
  eyeY: number;
  mood: HeroMood;
  eyeColor?: string;
  scleraColor?: string;
  yOffset?: number;
}> = ({
  eyeX,
  eyeY,
  mood,
  eyeColor = "#0B0F14",
  scleraColor = "#FFFFFF",
  yOffset = 0,
}) => (
  <g transform={`translate(0, ${yOffset})`}>
    {/* Eyes */}
    <circle cx="77" cy="92" r="6.2" fill={scleraColor} />
    <circle cx="103" cy="92" r="6.2" fill={scleraColor} />
    <circle cx={77 + eyeX} cy={92 + eyeY} r="3.1" fill={eyeColor} />
    <circle cx={103 + eyeX} cy={92 + eyeY} r="3.1" fill={eyeColor} />

    {/* Brows */}
    {mood === "angry" && (
      <>
        <path d="M 67 80 L 84 85" stroke="#0B0F14" strokeWidth={4.2} strokeLinecap="round" />
        <path d="M 113 80 L 96 85" stroke="#0B0F14" strokeWidth={4.2} strokeLinecap="round" />
        <path d="M 79 111 Q 90 105 101 111" fill="none" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
      </>
    )}
    {mood === "panicked" && (
      <>
        <path d="M 67 83 L 82 77" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
        <path d="M 113 83 L 98 77" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
        <ellipse cx="90" cy="111" rx="7" ry="8.5" fill="#181214" />
      </>
    )}
    {mood === "smug" && (
      <>
        <path d="M 67 82 L 83 84" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
        <path d="M 97 82 L 113 78" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
        <path d="M 80 109 Q 93 115 103 106" fill="none" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
      </>
    )}
    {mood === "calm" && (
      <>
        <path d="M 68 82 L 83 82" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
        <path d="M 97 82 L 112 82" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
        <path d="M 81 110 Q 90 113 99 110" fill="none" stroke="#0B0F14" strokeWidth={3.8} strokeLinecap="round" />
      </>
    )}
  </g>
);

export const HeroFigure25D: React.FC<HeroFigure25DProps> = ({
  hero,
  scale = 1,
  eyeX = 0,
  eyeY = 0,
  mood = "calm",
}) => {
  return (
    <svg
      width={180 * scale}
      height={220 * scale}
      viewBox="0 0 180 220"
      style={{
        overflow: "visible",
        filter: "drop-shadow(0px 10px 18px rgba(0,0,0,0.55))",
      }}
    >
      {/* ================= LOKI ================= */}
      {hero === "loki" && (
        <g>
          {/* Dark Emerald Cloak */}
          <path d="M 30 214 L 44 134 Q 90 118 136 134 L 150 214 Z" fill="#114632" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          {/* Black/Gold Asgardian Armor Chest */}
          <path d="M 52 214 L 58 136 Q 90 124 122 136 L 128 214 Z" fill="#182226" stroke="#0B0F14" strokeWidth={5} />
          <path d="M 64 138 L 90 170 L 116 138" fill="none" stroke="#D4AF37" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="90" cy="170" r="8" fill="#34FFA9" stroke="#5C4412" strokeWidth={3} />
          {/* Slicked Dark Hair Back */}
          <path d="M 52 88 Q 50 124 64 134 L 116 134 Q 130 124 128 88 Z" fill="#12161C" stroke="#0B0F14" strokeWidth={5} />
          {/* Head */}
          <circle cx="90" cy="94" r="33" fill="#E9CBB2" stroke="#0B0F14" strokeWidth={6} />
          {/* Iconic Curved Golden Horned Crown */}
          <path
            d="M 60 76 C 48 48 36 22 46 14 C 55 24 62 46 72 68 L 108 68 C 118 46 125 24 134 14 C 144 22 132 48 120 76 Z"
            fill="#D4AF37"
            stroke="#3D2C09"
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <rect x="61" y="64" width="58" height="14" rx="5" fill="#E3C154" stroke="#3D2C09" strokeWidth={4.5} />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} />
        </g>
      )}

      {/* ================= HULK ================= */}
      {hero === "hulk" && (
        <g>
          {/* Massive Hulking Green Traps & Shoulders */}
          <path
            d="M 12 214 L 22 126 Q 90 96 158 126 L 168 214 Z"
            fill="#2E8B47"
            stroke="#0B0F14"
            strokeWidth={7}
            strokeLinejoin="round"
          />
          {/* Pectoral Line */}
          <path d="M 54 176 Q 90 186 126 176" fill="none" stroke="#1E5F30" strokeWidth={5} strokeLinecap="round" />
          {/* Heavy Square-Jawed Green Head */}
          <rect x="52" y="54" width="76" height="76" rx="26" fill="#3BA656" stroke="#0B0F14" strokeWidth={6.5} />
          {/* Jagged Messy Black Hair */}
          <path
            d="M 50 76 L 56 48 L 72 58 L 86 42 L 102 56 L 118 46 L 130 74 Q 112 62 90 66 Q 68 62 50 76 Z"
            fill="#11161A"
            stroke="#0B0F14"
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood === "calm" ? "angry" : mood} scleraColor="#E9FCEB" />
        </g>
      )}

      {/* ================= DOCTOR STRANGE ================= */}
      {hero === "strange" && (
        <g>
          {/* High Flared Crimson Cloak of Levitation Collar */}
          <path
            d="M 28 214 L 36 124 L 26 76 L 62 98 L 118 98 L 154 76 L 144 124 L 152 214 Z"
            fill="#B81D33"
            stroke="#0B0F14"
            strokeWidth={6}
            strokeLinejoin="round"
          />
          {/* Navy Sorcerer Tunic */}
          <path d="M 48 214 L 54 134 Q 90 122 126 134 L 132 214 Z" fill="#1C3D6E" stroke="#0B0F14" strokeWidth={5.5} />
          {/* Golden Eye of Agamotto Medallion */}
          <ellipse cx="90" cy="164" rx="18" ry="12" fill="#D4AF37" stroke="#3D2C09" strokeWidth={4} />
          <circle cx="90" cy="164" r="6" fill="#34FFA9" />
          {/* Head */}
          <circle cx="90" cy="94" r="33" fill="#E6C3A5" stroke="#0B0F14" strokeWidth={6} />
          {/* Dark Hair + Signature White Temples */}
          <path d="M 56 88 Q 58 52 90 52 Q 122 52 124 88 Q 108 72 90 74 Q 72 72 56 88 Z" fill="#1A1D24" stroke="#0B0F14" strokeWidth={5} />
          <path d="M 55 82 Q 60 88 64 94" stroke="#DCE4EE" strokeWidth={6} strokeLinecap="round" />
          <path d="M 125 82 Q 120 88 116 94" stroke="#DCE4EE" strokeWidth={6} strokeLinecap="round" />
          {/* Goatee */}
          <path d="M 80 116 Q 90 126 100 116" fill="none" stroke="#1A1D24" strokeWidth={5} strokeLinecap="round" />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} />
        </g>
      )}

      {/* ================= SCARLET WITCH (WANDA) ================= */}
      {hero === "wanda" && (
        <g>
          {/* Flowing Auburn Hair Back */}
          <path
            d="M 44 102 Q 34 156 46 184 L 134 184 Q 146 156 136 102 Q 134 52 90 52 Q 46 52 44 102 Z"
            fill="#6E241C"
            stroke="#0B0F14"
            strokeWidth={6}
          />
          {/* Crimson Suit */}
          <path d="M 44 214 L 52 136 Q 90 122 128 136 L 136 214 Z" fill="#9E1B34" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <path d="M 68 134 L 90 170 L 112 134" fill="#591020" stroke="#0B0F14" strokeWidth={4} />
          {/* Chaos Energy Orbs at Sides */}
          <circle cx="34" cy="176" r="11" fill="#FF3B5C" opacity={0.85} />
          <circle cx="146" cy="176" r="11" fill="#FF3B5C" opacity={0.85} />
          {/* Head */}
          <circle cx="90" cy="94" r="32" fill="#ECCBB2" stroke="#0B0F14" strokeWidth={6} />
          {/* Iconic Scarlet Witch Crown/Tiara */}
          <path
            d="M 58 78 L 62 44 L 78 62 L 90 36 L 102 62 L 118 44 L 122 78 Q 90 70 58 78 Z"
            fill="#E11D48"
            stroke="#2B070E"
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} eyeColor="#D91641" />
        </g>
      )}

      {/* ================= CAPTAIN MARVEL ================= */}
      {hero === "cap_marvel" && (
        <g>
          {/* Golden Swept Hair Back */}
          <path
            d="M 52 94 Q 42 136 52 152 L 128 152 Q 138 136 128 94 Q 126 48 90 48 Q 54 48 52 94 Z"
            fill="#EAB308"
            stroke="#0B0F14"
            strokeWidth={5.5}
          />
          {/* Navy & Crimson Kree Suit */}
          <path d="M 42 214 L 50 134 Q 90 120 130 134 L 138 214 Z" fill="#1D3E78" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <path d="M 50 134 L 90 156 L 130 134 L 132 160 L 90 176 L 48 160 Z" fill="#C81E3A" stroke="#0B0F14" strokeWidth={4} />
          {/* Bold Golden Starburst Emblem */}
          <polygon
            points="90,145 95,157 108,158 98,166 101,179 90,171 79,179 82,166 72,158 85,157"
            fill="#FACC15"
            stroke="#3D2C09"
            strokeWidth={3}
          />
          {/* Head */}
          <circle cx="90" cy="94" r="32" fill="#ECCBB2" stroke="#0B0F14" strokeWidth={6} />
          {/* Swept Blonde Fringe */}
          <path d="M 58 84 Q 76 54 116 68 Q 100 72 86 78 Q 72 78 58 84 Z" fill="#FACC15" stroke="#0B0F14" strokeWidth={4.5} />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} scleraColor="#FEF08A" />
        </g>
      )}

      {/* ================= FRANKLIN RICHARDS ================= */}
      {hero === "franklin" && (
        <g transform="translate(0, 12)">
          <path d="M 50 202 L 56 138 Q 90 126 124 138 L 130 202 Z" fill="#2B72B8" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <circle cx="90" cy="166" r="15" fill="#F4F6F8" stroke="#0B0F14" strokeWidth={3.5} />
          <text x="90" y="172" textAnchor="middle" fill="#1B4978" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={18}>4</text>
          <circle cx="90" cy="96" r="30" fill="#EBC8AA" stroke="#0B0F14" strokeWidth={6} />
          <path d="M 60 88 Q 66 56 94 58 Q 118 60 120 88 Q 102 74 88 76 Q 72 74 60 88 Z" fill="#F5C451" stroke="#0B0F14" strokeWidth={4.5} />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} yOffset={3} />
        </g>
      )}

      {/* ================= REED RICHARDS ================= */}
      {hero === "reed" && (
        <g>
          <path d="M 42 214 L 48 134 Q 90 120 132 134 L 138 214 Z" fill="#1E4C7A" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <circle cx="90" cy="168" r="16" fill="#F4F6F8" stroke="#0B0F14" strokeWidth={3.5} />
          <text x="90" y="175" textAnchor="middle" fill="#1E4C7A" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={20}>4</text>
          <circle cx="90" cy="94" r="33" fill="#E6C3A5" stroke="#0B0F14" strokeWidth={6} />
          <path d="M 57 86 Q 60 52 90 52 Q 120 52 123 86 Q 106 72 90 73 Q 74 72 57 86 Z" fill="#473325" stroke="#0B0F14" strokeWidth={5} />
          {/* Signature Silver Temples */}
          <path d="M 56 80 L 63 92" stroke="#E2E8F0" strokeWidth={6} strokeLinecap="round" />
          <path d="M 124 80 L 117 92" stroke="#E2E8F0" strokeWidth={6} strokeLinecap="round" />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} />
        </g>
      )}

      {/* ================= SUE STORM ================= */}
      {hero === "sue" && (
        <g>
          <path d="M 48 96 Q 40 144 52 162 L 128 162 Q 140 144 132 96 Q 128 50 90 50 Q 52 50 48 96 Z" fill="#E5C158" stroke="#0B0F14" strokeWidth={5.5} />
          <path d="M 44 214 L 50 136 Q 90 122 130 136 L 136 214 Z" fill="#2563A6" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <circle cx="90" cy="168" r="16" fill="#F4F6F8" stroke="#0B0F14" strokeWidth={3.5} />
          <text x="90" y="175" textAnchor="middle" fill="#2563A6" fontFamily="Inter, sans-serif" fontWeight={900} fontSize={20}>4</text>
          <circle cx="90" cy="94" r="32" fill="#ECCBB2" stroke="#0B0F14" strokeWidth={6} />
          <path d="M 58 84 Q 78 60 120 76 Q 102 74 88 78 Q 72 78 58 84 Z" fill="#F3D36B" stroke="#0B0F14" strokeWidth={4.5} />
          <FaceExpressions eyeX={eyeX} eyeY={eyeY} mood={mood} />
        </g>
      )}

      {/* ================= WOLVERINE ================= */}
      {hero === "wolverine" && (
        <g>
          <path d="M 38 214 L 46 132 Q 90 118 134 132 L 142 214 Z" fill="#D9A825" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          <path d="M 46 132 L 66 154 L 44 166 Z M 134 132 L 114 154 L 136 166 Z" fill="#18335C" stroke="#0B0F14" strokeWidth={4} />
          {/* Yellow Cowl */}
          <circle cx="90" cy="94" r="33" fill="#EAB308" stroke="#0B0F14" strokeWidth={6} />
          {/* Sharp Swept-Up Black Mask Wings */}
          <path d="M 60 92 L 34 46 L 78 76 L 74 96 Z" fill="#12161C" stroke="#0B0F14" strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 120 92 L 146 46 L 102 76 L 106 96 Z" fill="#12161C" stroke="#0B0F14" strokeWidth={4.5} strokeLinejoin="round" />
          {/* Exposed Jaw */}
          <path d="M 66 106 Q 90 132 114 106 Z" fill="#E4BE9F" stroke="#0B0F14" strokeWidth={4} />
          {/* White Mask Eyes */}
          <polygon points="68,85 84,89 72,95" fill="#FFFFFF" />
          <polygon points="112,85 96,89 108,95" fill="#FFFFFF" />
          <path d="M 79 114 L 101 114" stroke="#0B0F14" strokeWidth={4} strokeLinecap="round" />
        </g>
      )}

      {/* ================= IRON MAN ================= */}
      {hero === "ironman" && (
        <g>
          <path d="M 38 214 L 46 132 Q 90 118 134 132 L 142 214 Z" fill="#B91C1C" stroke="#0B0F14" strokeWidth={6} strokeLinejoin="round" />
          {/* Arc Reactor */}
          <circle cx="90" cy="166" r="16" fill="#38BDF8" stroke="#0B0F14" strokeWidth={4.5} />
          <circle cx="90" cy="166" r="7" fill="#E0F2FE" />
          {/* Red Helmet + Gold Faceplate */}
          <rect x="57" y="56" width="66" height="76" rx="24" fill="#B91C1C" stroke="#0B0F14" strokeWidth={6} />
          <path d="M 67 68 L 113 68 L 117 112 L 104 126 L 76 126 L 63 112 Z" fill="#EAB308" stroke="#0B0F14" strokeWidth={4.5} strokeLinejoin="round" />
          {/* Glowing Cyan Eye Slits */}
          <rect x="70" y="88" width="16" height="7" rx="3" fill="#7DD3FC" />
          <rect x="94" y="88" width="16" height="7" rx="3" fill="#7DD3FC" />
          <line x1="78" y1="114" x2="102" y2="114" stroke="#451A03" strokeWidth={4} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export interface HeroCapsule25DProps {
  hero: HeroId;
  accentColor: string;
  label?: string;
  scale?: number;
  mood?: HeroMood;
}

/**
 * Matte glowing containment pod displaying a recognizable hero figure inside —
 * replaces bare colored dots whenever Doom is collecting/binding heroes.
 */
export const HeroCapsule25D: React.FC<HeroCapsule25DProps> = ({
  hero,
  accentColor,
  label,
  scale = 1,
  mood = "panicked",
}) => (
  <div
    style={{
      width: 170 * scale,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 8 * scale,
    }}
  >
    <div
      style={{
        width: 158 * scale,
        height: 178 * scale,
        borderRadius: 34 * scale,
        backgroundColor: "rgba(12, 18, 26, 0.9)",
        border: `${Math.max(3, 6 * scale)}px solid ${accentColor}`,
        boxShadow: `0 0 ${24 * scale}px ${accentColor}55`,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        overflow: "hidden",
        paddingTop: 10 * scale,
      }}
    >
      <HeroFigure25D hero={hero} scale={0.76 * scale} mood={mood} />
    </div>
    {label && (
      <div
        style={{
          color: "#F4F6F8",
          fontFamily: "Inter, system-ui, sans-serif",
          fontWeight: 800,
          fontSize: Math.max(15, 22 * scale),
          letterSpacing: "0.05em",
          textShadow: "0 4px 12px rgba(0,0,0,0.85)",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
    )}
  </div>
);