import React, { useId } from "react";
import { clamp, isBlinking } from "../puppetCraft";
import { BRO_CORAL, BRO_CREAM, BRO_GOLD, BRO_GREEN, BRO_INK } from "./BroPriceLightingFX";

/* ============================================================================
 * BroPriceRigs.tsx — Bold 2D Cartoon Same-Bro Character Engine
 * Thick #1A1026 4.5–5.5px ink outlines, 2-tone cel shading, rim highlights,
 * oversized expressive eyes (lidded blink + swirly party eyes + eye dart),
 * 6 eyebrow shapes, 7 lip-sync/reaction mouths, articulated arms/hands, and
 * full figure-8 sprint cycle w/ kicking dust clouds.
 * Origin `(0, 0)` = bottom center of planted sneakers (`feetY = 1275`).
 * Height at `scale = 1.0` ≈ `620px` (fills 64–78% of stage cleanly!).
 * ============================================================================ */

export type BroVariant = "narrator" | "bro" | "sister";
export type BroPose =
  | "idle"
  | "pointRight"
  | "pointLeft"
  | "slapTag"
  | "snapFingers"
  | "squintLean"
  | "couchSlouch"
  | "cluelessBlink"
  | "dizzyParty"
  | "heroCapePose"
  | "nervousSweat"
  | "franticSprint"
  | "chaseTag"
  | "sisterGlare";

export type BroBrowShape = "neutral" | "raised" | "angry" | "worried" | "cocky" | "annoyed";
export type BroMouthShape = "grin" | "openLaugh" | "shockO" | "deadpan" | "chew" | "scream" | "smirk";

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

const VARIANT_PALETTES: Readonly<
  Record<
    BroVariant,
    {
      skin: string;
      skinShade: string;
      hair: string;
      hairHi: string;
      top: string;
      topShade: string;
      sleeve: string;
      sleeveShade: string;
      accent: string;
      pants: string;
      pantsShade: string;
      shoe: string;
      rim: string;
    }
  >
> = {
  narrator: {
    skin: "#EAB38B",
    skinShade: "#D18D62",
    hair: "#241628",
    hairHi: "#4E355E",
    top: "#0F9EA8",
    topShade: "#0B6E78",
    sleeve: "#FFD84D",
    sleeveShade: "#D9A419",
    accent: "#FFD84D",
    pants: "#1F2937",
    pantsShade: "#111827",
    shoe: "#FF4D5E",
    rim: "#7FFFD4",
  },
  bro: {
    skin: "#EAB38B",
    skinShade: "#D18D62",
    hair: "#2A1B2E",
    hairHi: "#563D62",
    top: "#949CAC",
    topShade: "#6E7688",
    sleeve: "#949CAC",
    sleeveShade: "#6E7688",
    accent: "#CBD5E1",
    pants: "#334155",
    pantsShade: "#1E293B",
    shoe: "#F8FAFC",
    rim: "#FFE49C",
  },
  sister: {
    skin: "#EBB791",
    skinShade: "#CE8F66",
    hair: "#20112A",
    hairHi: "#6D3C7A",
    top: "#8B2252",
    topShade: "#5E1436",
    sleeve: "#A21CAF",
    sleeveShade: "#6B21A8",
    accent: "#FFD84D",
    pants: "#1E1B4B",
    pantsShade: "#0F0D2E",
    shoe: "#F472B6",
    rim: "#F0ABFC",
  },
};

const renderEyebrow = (
  shape: BroBrowShape,
  side: "L" | "R",
  color: string
) => {
  const s = side === "L" ? -1 : 1;
  const cx = s * 32;
  const base = -34;
  switch (shape) {
    case "raised":
      return (
        <path
          d={`M ${cx - 19} ${base - 12} Q ${cx} ${base - 24} ${cx + 19} ${base - 11}`}
          fill="none"
          stroke={color}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
      );
    case "angry":
      return (
        <line
          x1={cx - s * 18}
          y1={base + 4}
          x2={cx + s * 18}
          y2={base - 10}
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
        />
      );
    case "worried":
      return (
        <line
          x1={cx - s * 18}
          y1={base - 12}
          x2={cx + s * 18}
          y2={base + 2}
          stroke={color}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
      );
    case "cocky":
      return side === "L" ? (
        <path
          d={`M ${cx - 18} ${base - 2} Q ${cx} ${base - 6} ${cx + 18} ${base + 2}`}
          fill="none"
          stroke={color}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
      ) : (
        <path
          d={`M ${cx - 18} ${base - 10} Q ${cx} ${base - 26} ${cx + 18} ${base - 14}`}
          fill="none"
          stroke={color}
          strokeWidth={8.5}
          strokeLinecap="round"
        />
      );
    case "annoyed":
      return (
        <line
          x1={cx - 19}
          y1={side === "L" ? base - 2 : base - 4}
          x2={cx + 19}
          y2={side === "L" ? base + 5 : base + 4}
          stroke={color}
          strokeWidth={9}
          strokeLinecap="round"
        />
      );
    case "neutral":
    default:
      return (
        <path
          d={`M ${cx - 17} ${base - 4} Q ${cx} ${base - 8} ${cx + 17} ${base - 3}`}
          fill="none"
          stroke={color}
          strokeWidth={8}
          strokeLinecap="round"
        />
      );
  }
};

const renderMouth = (shape: BroMouthShape, frame: number) => {
  switch (shape) {
    case "grin":
      return (
        <g>
          <path
            d="M -30 28 Q 0 58 32 24 Z"
            fill="#5C1329"
            stroke={BRO_INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -25 29 Q 0 38 27 26 L 23 36 Q 0 42 -22 36 Z" fill="#FFFFFF" />
        </g>
      );
    case "openLaugh": {
      const bounce = Math.sin(frame * 0.45) * 3;
      return (
        <g>
          <path
            d={`M -34 22 Q 0 ${74 + bounce} 34 22 Q 0 32 -34 22 Z`}
            fill="#5C1329"
            stroke={BRO_INK}
            strokeWidth={4.5}
            strokeLinejoin="round"
          />
          <path d="M -26 25 Q 0 34 26 25 L 22 34 Q 0 38 -22 34 Z" fill="#FFFFFF" />
          <ellipse cx={0} cy={49 + bounce * 0.4} rx={16} ry={9} fill="#FB7185" />
        </g>
      );
    }
    case "shockO":
      return (
        <g>
          <ellipse cx={0} cy={38} rx={18} ry={22} fill="#5C1329" stroke={BRO_INK} strokeWidth={4.5} />
          <ellipse cx={0} cy={47} rx={11} ry={7} fill="#FB7185" />
        </g>
      );
    case "scream": {
      const wob = Math.sin(frame * 0.6) * 2.5;
      return (
        <g>
          <path
            d={`M -28 24 Q 0 ${16 + wob} 28 24 Q 34 ${62 + wob} 0 ${64 + wob} Q -34 ${62 + wob} -28 24 Z`}
            fill="#4C0519"
            stroke={BRO_INK}
            strokeWidth={4.8}
            strokeLinejoin="round"
          />
          <path d="M -22 28 Q 0 24 22 28 L 20 36 L -20 36 Z" fill="#FFFFFF" />
          <ellipse cx={0} cy={52 + wob * 0.4} rx={14} ry={8} fill="#FB7185" />
        </g>
      );
    }
    case "chew": {
      const chew = Math.sin(frame * 0.42);
      return (
        <g transform={`translate(${(chew * 5).toFixed(1)}, ${(Math.abs(chew) * 2).toFixed(1)})`}>
          <path d="M -22 34 Q 0 42 24 31" fill="none" stroke={BRO_INK} strokeWidth={5.5} strokeLinecap="round" />
          <circle cx={26} cy={27} r={7} fill="#EAB38B" stroke={BRO_INK} strokeWidth={3} />
          {/* tiny chip corner peeking out */}
          <polygon points="-8,35 -18,43 -4,44" fill="#FBBF24" stroke={BRO_INK} strokeWidth={2.5} />
        </g>
      );
    }
    case "smirk":
      return (
        <path
          d="M -18 35 Q 8 42 28 24"
          fill="none"
          stroke={BRO_INK}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      );
    case "deadpan":
    default:
      return (
        <line
          x1={-22}
          y1={36}
          x2={22}
          y2={34}
          stroke={BRO_INK}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      );
  }
};

export interface CartoonBroRigProps {
  variant: BroVariant;
  pose?: BroPose;
  brow?: BroBrowShape;
  mouth?: BroMouthShape;
  x?: number;
  y?: number;
  scale?: number;
  facing?: "right" | "left";
  frame: number;
  seed?: number;
  gazeX?: number;
  gazeY?: number;
  squint?: number;
  swirlyEyes?: boolean;
  showSweat?: boolean;
  showCape?: boolean;
  showChipBag?: boolean;
  showForSaleTag?: boolean;
  headTiltDeg?: number;
  bodyTiltDeg?: number;
  squashX?: number;
  squashY?: number;
  opacity?: number;
}

export const CartoonBroRig: React.FC<CartoonBroRigProps> = ({
  variant,
  pose = "idle",
  brow,
  mouth,
  x = 0,
  y = 0,
  scale = 1,
  facing = "right",
  frame,
  seed = 1,
  gazeX = 0,
  gazeY = 0,
  squint = 0,
  swirlyEyes = false,
  showSweat = false,
  showCape = false,
  showChipBag = false,
  showForSaleTag = false,
  headTiltDeg = 0,
  bodyTiltDeg = 0,
  squashX = 1,
  squashY = 1,
  opacity = 1,
}) => {
  const uid = safeId(useId());
  const headClipId = `br-hc-${uid}`;
  const torsoGradId = `br-tg-${uid}`;
  const pal = VARIANT_PALETTES[variant];

  const isRunning = pose === "franticSprint" || pose === "chaseTag";
  const isSlouch = pose === "couchSlouch";
  const isDizzy = pose === "dizzyParty";
  const isCape = showCape || pose === "heroCapePose";
  const isSister = variant === "sister";
  const flip = facing === "left" ? -1 : 1;

  const autoBlink = isBlinking(frame, seed * 29 + 7) && !swirlyEyes && !isDizzy;
  const resolvedBrow: BroBrowShape =
    brow ??
    (isSister
      ? "annoyed"
      : isDizzy
        ? "worried"
        : pose === "nervousSweat" || pose === "franticSprint"
          ? "worried"
          : pose === "squintLean"
            ? "cocky"
            : pose === "couchSlouch" || pose === "cluelessBlink"
              ? "neutral"
              : "raised");

  const resolvedMouth: BroMouthShape =
    mouth ??
    (isSister
      ? "deadpan"
      : pose === "franticSprint"
        ? "scream"
        : pose === "couchSlouch" || pose === "heroCapePose"
          ? "chew"
          : pose === "dizzyParty"
            ? "grin"
            : pose === "nervousSweat"
              ? "shockO"
              : pose === "squintLean"
                ? "smirk"
                : pose === "pointRight" || pose === "pointLeft" || pose === "chaseTag"
                  ? "openLaugh"
                  : "grin");

  // Living breathing, bob, and high-energy sprint cycle
  const breathe = Math.sin(frame * 0.085 + seed) * (isRunning ? 10 : 4);
  const runPhase = frame * 0.56 + seed;
  const legL = isRunning ? Math.sin(runPhase) * 48 : 0;
  const legR = isRunning ? Math.sin(runPhase + Math.PI) * 48 : 0;
  const armSwingL = isRunning ? Math.sin(runPhase + Math.PI) * 44 : 0;
  const armSwingR = isRunning ? Math.sin(runPhase) * 44 : 0;
  const runBounce = isRunning ? Math.abs(Math.sin(runPhase)) * 18 : 0;

  const autoBodyTilt =
    bodyTiltDeg +
    (pose === "franticSprint"
      ? 18
      : pose === "chaseTag"
        ? 14
        : pose === "dizzyParty"
          ? Math.sin(frame * 0.14) * 7
          : pose === "couchSlouch"
            ? -8
            : pose === "squintLean"
              ? 6
              : Math.sin(frame * 0.06 + seed) * 1.4);

  const autoHeadTilt =
    headTiltDeg +
    (isDizzy ? Math.sin(frame * 0.18) * 10 : Math.sin(frame * 0.075 + seed * 1.4) * 2.5);

  const hipY = isSlouch ? -185 : -205;
  const shoulderY = isSlouch ? -388 : -408;
  const headY = shoulderY - 96;

  // Arm angle presets [leftArmDeg, rightArmDeg]
  let lArmDeg = 16;
  let rArmDeg = -18;
  let lForeDeg = 18;
  let rForeDeg = -22;
  if (pose === "pointRight") {
    lArmDeg = 28;
    lForeDeg = -34;
    rArmDeg = -88;
    rForeDeg = -6;
  } else if (pose === "pointLeft") {
    lArmDeg = 88;
    lForeDeg = 8;
    rArmDeg = -26;
    rForeDeg = 32;
  } else if (pose === "slapTag") {
    lArmDeg = 20;
    rArmDeg = -112 + Math.sin(frame * 0.25) * 6;
    rForeDeg = 18;
  } else if (pose === "snapFingers") {
    lArmDeg = 32;
    lForeDeg = -46;
    rArmDeg = -124;
    rForeDeg = 28;
  } else if (pose === "couchSlouch") {
    lArmDeg = 28;
    lForeDeg = -36;
    rArmDeg = -54;
    rForeDeg = -76 + Math.sin(frame * 0.4) * 12;
  } else if (pose === "dizzyParty") {
    lArmDeg = 64 + Math.sin(frame * 0.18) * 14;
    lForeDeg = -28;
    rArmDeg = -64 - Math.sin(frame * 0.18) * 12;
    rForeDeg = -32;
  } else if (pose === "heroCapePose") {
    lArmDeg = 52;
    lForeDeg = -96;
    rArmDeg = -52;
    rForeDeg = 88;
  } else if (pose === "nervousSweat") {
    lArmDeg = 46;
    lForeDeg = -82;
    rArmDeg = -42;
    rForeDeg = 76;
  } else if (pose === "franticSprint") {
    lArmDeg = 115 + armSwingL * 0.6;
    lForeDeg = -60;
    rArmDeg = -118 + armSwingR * 0.6;
    rForeDeg = 62;
  } else if (pose === "chaseTag") {
    lArmDeg = 80 + armSwingL * 0.5;
    lForeDeg = -48;
    rArmDeg = -128;
    rForeDeg = 10;
  } else if (pose === "sisterGlare") {
    lArmDeg = 42;
    lForeDeg = -118;
    rArmDeg = -42;
    rForeDeg = 118;
  }

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${(scale * flip).toFixed(3)}, ${scale.toFixed(3)})`}
      opacity={clamp(opacity, 0, 1)}
    >
      <defs>
        <clipPath id={headClipId}>
          <circle cx={0} cy={0} r={88} />
        </clipPath>
        <linearGradient id={torsoGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.top} />
          <stop offset="68%" stopColor={pal.top} />
          <stop offset="100%" stopColor={pal.topShade} />
        </linearGradient>
      </defs>

      {/* Grounded contact shadow ellipse */}
      <ellipse
        cx={0}
        cy={6}
        rx={isRunning ? 102 : 90}
        ry={20}
        fill={BRO_INK}
        opacity={isRunning ? 0.36 : 0.44}
      />

      {/* Running kicking dust puffs behind sneakers */}
      {isRunning ? (
        <g>
          {[0, 1, 2].map((d) => {
            const p = ((frame * 0.25 + d * 0.33) % 1);
            const dx = -88 - p * 115;
            const dy = -16 - p * 32;
            const r = 18 + p * 26;
            return (
              <circle
                key={`dst-${d}`}
                cx={dx.toFixed(1)}
                cy={dy.toFixed(1)}
                r={r.toFixed(1)}
                fill="#F8FAFC"
                stroke={BRO_INK}
                strokeWidth={3.2}
                opacity={(1 - p) * 0.85}
              />
            );
          })}
        </g>
      ) : null}

      {/* Main articulated squash-and-stretch body wrapper */}
      <g
        transform={`translate(0, ${(-runBounce).toFixed(1)}) rotate(${autoBodyTilt.toFixed(2)}) scale(${squashX.toFixed(3)}, ${squashY.toFixed(3)})`}
      >
        {/* Hero billowing red towel cape behind Useless Bro */}
        {isCape ? (
          <g transform={`translate(-22, ${shoulderY + 26})`}>
            <path
              d={`M -18 -8 Q ${-145 - Math.sin(frame * 0.22) * 28} ${120 + Math.cos(frame * 0.18) * 18} ${-205 + Math.sin(frame * 0.26) * 22} 310 Q -85 ${335 + Math.sin(frame * 0.2) * 16} 35 290 Q 105 160 66 -8 Z`}
              fill="#DC2626"
              stroke={BRO_INK}
              strokeWidth={5.5}
              strokeLinejoin="round"
            />
            <path
              d={`M -12 8 Q -110 130 -150 285 Q -95 296 -42 280 Q -24 140 16 14 Z`}
              fill="#F87171"
              opacity={0.45}
            />
            {/* Gold towel safety-pin clasp */}
            <circle cx={0} cy={4} r={10} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={3.5} />
          </g>
        ) : null}

        {/* Figure-8 motion blur streaks behind frantic sprint legs */}
        {isRunning ? (
          <ellipse cx={-6} cy={-86} rx={96} ry={46} fill="none" stroke={BRO_GOLD} strokeWidth={6} strokeDasharray="34 22" opacity={0.58} transform={`rotate(${(frame * 26).toFixed(0)} -6 -86)`} />
        ) : null}

        {/* LEGS & SNEAKERS */}
        {[
          { sx: -34, ang: legL, key: "L" },
          { sx: 34, ang: legR, key: "R" },
        ].map(({ sx, ang, key }) => {
          const couchBend = isSlouch ? (key === "L" ? -32 : -18) : 0;
          return (
            <g
              key={key}
              transform={`translate(${sx}, ${hipY}) rotate(${(ang + couchBend).toFixed(1)})`}
            >
              {/* Tapered leg */}
              <path
                d="M -24 0 L 24 0 L 18 164 L -20 164 Z"
                fill={key === "L" ? pal.pantsShade : pal.pants}
                stroke={BRO_INK}
                strokeWidth={5.2}
                strokeLinejoin="round"
              />
              {/* Chunky cartoon sneaker */}
              <g transform={`translate(${isSlouch ? 10 : 6}, 162)`}>
                <path
                  d="M -30 0 Q -32 32 -20 38 L 46 38 Q 62 34 56 14 L 22 0 Z"
                  fill={pal.shoe}
                  stroke={BRO_INK}
                  strokeWidth={5}
                  strokeLinejoin="round"
                />
                <path d="M -22 27 L 54 27 L 52 38 L -20 38 Z" fill={BRO_CREAM} stroke={BRO_INK} strokeWidth={3.2} />
                <line x1={8} y1={8} x2={28} y2={16} stroke={BRO_INK} strokeWidth={3.2} strokeLinecap="round" />
              </g>
            </g>
          );
        })}

        {/* BACK (LEFT) ARM */}
        <g transform={`translate(-76, ${shoulderY + 26 + breathe * 0.4}) rotate(${lArmDeg.toFixed(1)})`}>
          <path d="M -22 -14 Q 0 -24 22 -14 L 18 96 L -18 96 Z" fill={pal.sleeveShade} stroke={BRO_INK} strokeWidth={5.2} strokeLinejoin="round" />
          <circle cx={0} cy={92} r={19} fill={pal.sleeveShade} stroke={BRO_INK} strokeWidth={4.8} />
          <g transform={`translate(0, 92) rotate(${lForeDeg.toFixed(1)})`}>
            <path d="M -17 -6 L 17 -6 L 14 82 L -14 82 Z" fill={pal.sleeveShade} stroke={BRO_INK} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={0} cy={88} r={22} fill={pal.skinShade} stroke={BRO_INK} strokeWidth={4.8} />
          </g>
        </g>

        {/* TORSO (Hoodie / Varsity Jacket) */}
        <g transform={`translate(0, ${breathe.toFixed(1)})`}>
          <path
            d="M -88 -396 Q 0 -418 88 -396 L 98 -196 Q 0 -178 -98 -196 Z"
            fill={`url(#${torsoGradId})`}
            stroke={BRO_INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          {/* Crisp rim highlight along upper left shoulder edge */}
          <path
            d="M -78 -384 Q -86 -295 -88 -212"
            fill="none"
            stroke={pal.rim}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.72}
          />
          {/* Hoodie pocket / varsity trim */}
          {variant === "narrator" ? (
            <>
              <rect x={-96} y={-216} width={192} height={24} rx={8} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={4} />
              <line x1={0} y1={-392} x2={0} y2={-216} stroke={BRO_INK} strokeWidth={4} />
              <circle cx={38} cy={-330} r={24} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={4} />
              <text x={38} y={-328} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={28} fontWeight={900} fill={BRO_INK}>
                $
              </text>
              {/* Drawstrings */}
              <path d="M -18 -384 Q -24 -340 -16 -312" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
              <path d="M 18 -384 Q 24 -340 16 -312" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
            </>
          ) : variant === "bro" ? (
            <>
              {/* Rumpled hoodie crease lines + kangaroo pocket + chip crumbs */}
              <path d="M -54 -276 L 54 -276 L 68 -206 L -68 -206 Z" fill={pal.topShade} stroke={BRO_INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -42 -334 Q -12 -320 -4 -338" fill="none" stroke={BRO_INK} strokeWidth={3.2} strokeLinecap="round" opacity={0.45} />
              <path d="M 24 -312 Q 48 -304 62 -318" fill="none" stroke={BRO_INK} strokeWidth={3.2} strokeLinecap="round" opacity={0.45} />
              {/* Orange snack crumbs */}
              <circle cx={-26} cy={-318} r={4.5} fill="#F97316" stroke={BRO_INK} strokeWidth={1.6} />
              <circle cx={16} cy={-292} r={3.8} fill="#FBBF24" stroke={BRO_INK} strokeWidth={1.6} />
              <circle cx={32} cy={-310} r={3.2} fill="#F97316" />
              {/* Uneven drawstrings */}
              <path d="M -18 -386 Q -22 -348 -14 -322" fill="none" stroke={BRO_CREAM} strokeWidth={4.5} strokeLinecap="round" />
              <path d="M 18 -386 Q 28 -362 20 -344" fill="none" stroke={BRO_CREAM} strokeWidth={4.5} strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Sister's sleek cropped jacket lapels & belt */}
              <polygon points="-28,-398 0,-320 28,-398" fill="#1E1B4B" stroke={BRO_INK} strokeWidth={4} />
              <rect x={-94} y={-224} width={188} height={24} rx={6} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={4} />
              <rect x={-20} y={-229} width={40} height={34} rx={6} fill="#FDE68A" stroke={BRO_INK} strokeWidth={3.8} />
            </>
          )}
          {/* Hood bunched behind neck */}
          <path d="M -52 -394 Q 0 -428 52 -394 L 38 -378 L -38 -378 Z" fill={pal.topShade} stroke={BRO_INK} strokeWidth={4.5} />
        </g>

        {/* FRONT (RIGHT) ARM + PROPS */}
        <g transform={`translate(76, ${shoulderY + 26 + breathe * 0.4}) rotate(${rArmDeg.toFixed(1)})`}>
          <path d="M -22 -14 Q 0 -24 22 -14 L 18 96 L -18 96 Z" fill={pal.sleeve} stroke={BRO_INK} strokeWidth={5.2} strokeLinejoin="round" />
          <circle cx={0} cy={92} r={19} fill={pal.sleeve} stroke={BRO_INK} strokeWidth={4.8} />
          <path d="M -14 0 L -14 82" fill="none" stroke={pal.rim} strokeWidth={4.5} strokeLinecap="round" opacity={0.55} />
          <g transform={`translate(0, 92) rotate(${rForeDeg.toFixed(1)})`}>
            <path d="M -17 -6 L 17 -6 L 14 82 L -14 82 Z" fill={pal.sleeve} stroke={BRO_INK} strokeWidth={5} strokeLinejoin="round" />
            {/* Wrist / expressive cartoon hand */}
            <circle cx={0} cy={88} r={22} fill={pal.skin} stroke={BRO_INK} strokeWidth={4.8} />
            {pose === "pointRight" || pose === "pointLeft" ? (
              <rect x={-6} y={96} width={15} height={34} rx={7} fill={pal.skin} stroke={BRO_INK} strokeWidth={4} />
            ) : null}
            {/* Chip bag held by Useless Bro (always forward-readable even when mirrored!) */}
            {showChipBag ? (
              <g transform={`translate(4, 114) rotate(${isSlouch ? 18 : -16}) scale(${flip}, 1)`}>
                <path d="M -38 -48 Q 0 -58 38 -48 L 44 48 Q 0 58 -44 48 Z" fill="#F97316" stroke={BRO_INK} strokeWidth={4.5} />
                <rect x={-32} y={-22} width={64} height={42} rx={8} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={3} />
                <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={18} fontWeight={900} fill={BRO_CORAL}>
                  CHIPS
                </text>
              </g>
            ) : null}
            {/* Giant FOR SALE — $45M price tag waved upright by Narrator in Beat 13 chase */}
            {showForSaleTag ? (
              <g transform={`translate(18, 122) rotate(${-(rArmDeg + rForeDeg + autoBodyTilt).toFixed(1)}) rotate(-12)`}>
                <path d="M -98 -48 L 106 -48 L 106 48 L -98 48 L -126 0 Z" fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={5.5} strokeLinejoin="round" />
                <circle cx={-94} cy={0} r={10} fill={BRO_INK} stroke={BRO_CREAM} strokeWidth={3} />
                <text x={10} y={-14} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={26} fontWeight={900} fill={BRO_CORAL}>
                  FOR SALE
                </text>
                <text x={10} y={20} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={31} fontWeight={900} fill={BRO_INK}>
                  $45M
                </text>
              </g>
            ) : null}
            {/* Snap sparkles for Beat 7 snapFingers */}
            {pose === "snapFingers" ? (
              <g transform="translate(0, 106)">
                {[0, 1, 2, 3].map((s) => {
                  const ang = ((s * 90 + 45) * Math.PI) / 180;
                  const dist = 28 + Math.sin(frame * 0.4) * 8;
                  return (
                    <line
                      key={`sn-${s}`}
                      x1={(Math.cos(ang) * 16).toFixed(1)}
                      y1={(Math.sin(ang) * 16).toFixed(1)}
                      x2={(Math.cos(ang) * dist).toFixed(1)}
                      y2={(Math.sin(ang) * dist).toFixed(1)}
                      stroke={BRO_GOLD}
                      strokeWidth={6}
                      strokeLinecap="round"
                    />
                  );
                })}
              </g>
            ) : null}
          </g>
        </g>

        {/* NECK BRIDGE */}
        <rect x={-24} y={shoulderY - 26} width={48} height={42} rx={12} fill={pal.skinShade} stroke={BRO_INK} strokeWidth={5} />

        {/* HEAD GROUP */}
        <g transform={`translate(0, ${(headY + breathe * 0.85).toFixed(1)}) rotate(${autoHeadTilt.toFixed(2)})`}>
          {/* Sister ponytail silhouette behind head */}
          {isSister ? (
            <g transform={`translate(-76, -34) rotate(${(-14 + Math.sin(frame * 0.12) * 5).toFixed(1)})`}>
              <path d="M 0 0 Q -76 28 -86 150 Q -36 168 -14 110 Q -2 48 16 14 Z" fill={pal.hair} stroke={BRO_INK} strokeWidth={5} strokeLinejoin="round" />
              <ellipse cx={8} cy={8} rx={18} ry={12} fill={BRO_CORAL} stroke={BRO_INK} strokeWidth={4} />
            </g>
          ) : null}

          {/* Ears */}
          <ellipse cx={-86} cy={6} rx={18} ry={24} fill={pal.skinShade} stroke={BRO_INK} strokeWidth={5} />
          <ellipse cx={86} cy={6} rx={18} ry={24} fill={pal.skin} stroke={BRO_INK} strokeWidth={5} />

          {/* Main stylized bold cartoon head */}
          <circle cx={0} cy={0} r={88} fill={pal.skin} stroke={BRO_INK} strokeWidth={5.5} />
          {/* Cel-shade crescent clipped cleanly inside head */}
          <g clipPath={`url(#${headClipId})`}>
            <path d="M -92 40 Q -6 106 94 22 L 98 96 L -98 96 Z" fill={pal.skinShade} opacity={0.55} />
            <ellipse cx={-48} cy={-38} rx={26} ry={40} fill="#FFFFFF" opacity={0.18} />
          </g>
          <circle cx={0} cy={0} r={88} fill="none" stroke={BRO_INK} strokeWidth={5.5} />

          {/* Hair */}
          {variant === "narrator" ? (
            <path
              d="M -88 -12 Q -96 -96 -16 -108 Q 52 -128 84 -70 Q 108 -54 88 -14 Q 64 -52 24 -48 Q -8 -74 -52 -52 Q -74 -44 -88 -12 Z"
              fill={pal.hair}
              stroke={BRO_INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
          ) : variant === "bro" ? (
            /* Messy bedhead silhouette */
            <path
              d="M -90 -10 Q -114 -68 -66 -88 Q -84 -124 -28 -106 Q 6 -140 36 -104 Q 90 -126 84 -74 Q 112 -52 88 -10 Q 58 -50 18 -46 Q -24 -68 -56 -46 Q -78 -36 -90 -10 Z"
              fill={pal.hair}
              stroke={BRO_INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
          ) : (
            /* Sister sleek parted hair */
            <path
              d="M -88 -6 Q -94 -94 0 -102 Q 94 -94 88 -6 Q 68 -52 14 -56 Q -42 -58 -88 -6 Z"
              fill={pal.hair}
              stroke={BRO_INK}
              strokeWidth={5.2}
              strokeLinejoin="round"
            />
          )}
          {/* Hair specular rim highlight */}
          <path d="M -46 -78 Q -6 -98 34 -78" fill="none" stroke={pal.hairHi} strokeWidth={7} strokeLinecap="round" opacity={0.85} />

          {/* EYES */}
          {[-30, 30].map((ex, i) => {
            if (autoBlink) {
              return (
                <path
                  key={`eb-${i}`}
                  d={`M ${ex - 20} -4 Q ${ex} 10 ${ex + 20} -4`}
                  fill="none"
                  stroke={BRO_INK}
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              );
            }
            if (swirlyEyes || isDizzy) {
              const rot = (frame * 14 * (i === 0 ? 1 : -1)) % 360;
              return (
                <g key={`esw-${i}`} transform={`translate(${ex}, -4)`}>
                  <circle cx={0} cy={0} r={24} fill="#FFFFFF" stroke={BRO_INK} strokeWidth={4.5} />
                  <g transform={`rotate(${rot})`}>
                    <path
                      d="M 0 0 C 8 -8 16 2 8 12 C -2 20 -16 10 -12 -6 C -8 -18 14 -20 18 -6"
                      fill="none"
                      stroke={BRO_INK}
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                  </g>
                </g>
              );
            }
            const lidH = isSister ? 0.42 : clamp(squint, 0, 0.68);
            const eyeRx = 23;
            const eyeRy = 25 * (1 - lidH * 0.45);
            return (
              <g key={`ey-${i}`} transform={`translate(${ex}, -4)`}>
                <ellipse cx={0} cy={0} rx={eyeRx} ry={eyeRy} fill="#FFFFFF" stroke={BRO_INK} strokeWidth={4.5} />
                {/* Directional pupil */}
                <circle
                  cx={clamp(gazeX, -8, 8)}
                  cy={clamp(gazeY, -6, 6)}
                  r={10.5}
                  fill={BRO_INK}
                />
                {/* Glossy dual catchlights */}
                <circle cx={clamp(gazeX, -8, 8) - 4} cy={clamp(gazeY, -6, 6) - 4} r={4} fill="#FFFFFF" />
                <circle cx={clamp(gazeX, -8, 8) + 4} cy={clamp(gazeY, -6, 6) + 3} r={2} fill="#FFFFFF" />
                {/* Upper eyelid shaping for annoyed / deadpan / sister side-eye */}
                {lidH > 0.08 ? (
                  <path
                    d={`M ${-eyeRx - 2} ${-eyeRy + 2} Q 0 ${-eyeRy + 16 * lidH} ${eyeRx + 2} ${-eyeRy + 4} L ${eyeRx + 2} ${-eyeRy - 12} L ${-eyeRx - 2} ${-eyeRy - 12} Z`}
                    fill={pal.skin}
                    stroke={BRO_INK}
                    strokeWidth={3.8}
                  />
                ) : null}
              </g>
            );
          })}

          {/* Expressive tapered eyebrows */}
          {renderEyebrow(resolvedBrow, "L", pal.hair)}
          {renderEyebrow(resolvedBrow, "R", pal.hair)}

          {/* Subtle nose arc */}
          <path d="M -2 8 Q 10 18 -3 22" fill="none" stroke={BRO_INK} strokeWidth={4} strokeLinecap="round" opacity={0.62} />

          {/* Warm cheek blush dots */}
          <ellipse cx={-56} cy={22} rx={12} ry={6.5} fill="#FF6B81" opacity={0.28} />
          <ellipse cx={56} cy={22} rx={12} ry={6.5} fill="#FF6B81" opacity={0.28} />

          {/* Animated reaction / lip-sync mouth */}
          {renderMouth(resolvedMouth, frame)}

          {/* Giant cartoon panic sweat drop */}
          {showSweat || pose === "nervousSweat" || pose === "franticSprint" ? (
            <g transform={`translate(88, ${(-38 + (frame * 0.04 - Math.floor(frame * 0.04)) * 24).toFixed(1)})`}>
              <path
                d="M 0 -22 C 16 0 18 22 0 24 C -18 22 -16 0 0 -22 Z"
                fill="#38BDF8"
                stroke={BRO_INK}
                strokeWidth={4}
              />
              <ellipse cx={-4} cy={8} rx={4} ry={8} fill="#E0F2FE" />
            </g>
          ) : null}
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * CARTOON POCKET CALCULATOR PROP (for Beat 11 "already calculated")
 * ============================================================================ */
export const CartoonCalculatorProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const glow = 0.72 + Math.sin(frame * 0.25) * 0.28;
  return (
    <g transform={`translate(${x}, ${y}) rotate(12) scale(${scale})`}>
      <rect x={-124} y={-158} width={248} height={316} rx={26} fill={BRO_INK} transform="translate(8, 10)" />
      <rect x={-124} y={-158} width={248} height={316} rx={26} fill="#334155" stroke={BRO_INK} strokeWidth={6} />
      <rect x={-98} y={-128} width={196} height={74} rx={12} fill="#0F2E1D" stroke={BRO_INK} strokeWidth={4.5} />
      <text
        x={0}
        y={-88}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="JetBrainsMono, ArchivoBlack, monospace"
        fontSize={22}
        fontWeight={900}
        fill={BRO_GREEN}
        opacity={glow}
      >
        ₹10,00,00,000
      </text>
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3].map((col) => {
          const isOp = col === 3;
          const isEq = row === 2 && col === 3;
          return (
            <rect
              key={`k-${row}-${col}`}
              x={-98 + col * 52}
              y={-30 + row * 56}
              width={40}
              height={42}
              rx={9}
              fill={isEq ? BRO_GOLD : isOp ? BRO_CORAL : "#E2E8F0"}
              stroke={BRO_INK}
              strokeWidth={3.8}
            />
          );
        })
      )}
    </g>
  );
};
