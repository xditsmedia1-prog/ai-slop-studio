import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import { PaperGrainOverlay } from "./PaperCraftPrimitives";
import {
  BlackPantherGauntletRig,
  BurgerGodDoomRig,
  BurgerMilesRig,
  MakerRig,
  PhoenixCyclopsRig,
  ReedRichardsRig,
  SheriffStrangeRig,
  ThanosRig,
} from "./SecretWarsLongCastRigs";
import { resolveActingState, type ResolvedActingState } from "./puppetActing";
import { WARM_INK } from "./puppetCraft";

/* ============================================================================
 * SecretWarsLongThumbs.tsx — 100% Pure-Code 2D Cartoon Vector Thumbnails (v2)
 * Detailed cel-shaded 2D graphic-novel cartoon matching the video's exact cast:
 *   - SecretWarsLongThumbA: "he won."            (Sculpted seated Doom on cracked
 *     marble throne over panoramic Battleworld + 5 REAL studio hero rigs recoiling!)
 *   - SecretWarsLongThumbB: "before / page one." (Closer low-angle throne crop)
 *   - SecretWarsLongThumbC: "his / weakness."    (Continuous gothic vault spotlight
 *     on detailed foil cheeseburger + real BurgerGodDoomRig staring solemnly!)
 * Zero AI rasters, zero tilt (0 deg), zero rainbow word-art, zero template copy.
 * ============================================================================ */

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function posedState(
  expression: Parameters<typeof resolveActingState>[1][number]["expression"],
  seed: number,
  overrides: Partial<ResolvedActingState> = {}
): ResolvedActingState {
  const base = resolveActingState(
    12,
    [{ atFrame: 0, expression, torsoLeanDeg: 0, gesture: "openExplain", transitionFrames: 4 }],
    seed
  );
  return {
    ...base,
    blink: false,
    handMotionScale: 0,
    hipBounceY: 0,
    bodyShiftX: 0,
    ...overrides,
  };
}

const STARS_DET: Array<[number, number, number, number]> = Array.from({ length: 48 }).map((_, i) => [
  ((i * 197 + 53) * 37) % 1920,
  ((i * 127 + 23) * 29) % 520,
  i % 7 === 0 ? 2.8 : i % 3 === 0 ? 2.0 : 1.3,
  i % 5 === 0 ? 0.65 : 0.34,
]);

/* ----------------------------------------------------------------------------
 * Detailed 2D Cartoon Panoramic Battleworld Backdrop
 * ---------------------------------------------------------------------------- */
const BattleworldPanorama2D: React.FC<{ uid: string }> = ({ uid }) => {
  const skyId = `bw-sky-${uid}`;
  const mistId = `bw-mst-${uid}`;
  const throneAuraId = `bw-au-${uid}`;

  return (
    <g>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#120F26" />
          <stop offset="38%" stopColor="#231D46" />
          <stop offset="68%" stopColor="#3B315E" />
          <stop offset="92%" stopColor="#2A4455" />
          <stop offset="100%" stopColor="#1C2935" />
        </linearGradient>
        <radialGradient id={throneAuraId} cx="64%" cy="38%" r="34%">
          <stop offset="0%" stopColor="#10B981" stopOpacity={0.34} />
          <stop offset="52%" stopColor="#0D9488" stopOpacity={0.12} />
          <stop offset="100%" stopColor="#120F26" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={mistId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#34D399" stopOpacity={0} />
          <stop offset="55%" stopColor="#6EE7B7" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#1A2730" stopOpacity={0.36} />
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={1920} height={1080} fill={`url(#${skyId})`} />
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#${throneAuraId})`} />

      {/* Crisp twinkling stars */}
      {STARS_DET.map(([sx, sy, sr, so], i) => (
        <circle key={`bw-st-${i}`} cx={sx} cy={sy} r={sr} fill="#EFE9DB" opacity={so} />
      ))}

      {/* Soft curved layered 2D comic storm clouds (zero boxy clipped edges!) */}
      <g fill="#2C254B" opacity={0.72}>
        <path d="M -80 390 Q 90 295 270 335 Q 445 255 620 328 Q 760 285 920 368 Q 970 405 900 420 L -80 420 Z" />
        <path d="M 1140 340 Q 1320 235 1510 295 Q 1685 215 1860 282 Q 1960 265 2010 320 L 2010 420 L 1120 420 Z" />
      </g>
      <g fill="#453A68" opacity={0.46}>
        <path d="M -40 435 Q 170 365 390 405 Q 585 330 810 412 L 850 470 L -40 470 Z" />
        <path d="M 1340 418 Q 1540 345 1735 395 Q 1890 345 2010 400 L 2010 480 L 1320 480 Z" />
      </g>

      {/* Distant stitched Battleworld horizon strip */}
      <polygon points="0,560 180,525 420,548 670,518 960,542 1350,515 1640,545 1920,512 1920,1080 0,1080" fill="#233242" />

      {/* LEFT DOMAIN: Detailed Frozen Glacial Peaks */}
      <g stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round">
        <polygon points="-20,695 95,468 188,582 292,410 418,595 516,508 640,668 640,775 -20,775" fill="#54739A" />
        <polygon points="95,468 134,538 78,596 36,620" fill="#D4E5F5" stroke="none" />
        <polygon points="292,410 344,508 266,560 206,588" fill="#E3EFF9" stroke="none" />
        <polygon points="516,508 548,568 488,598" fill="#C4D8EC" stroke="none" />
        <polygon points="-20,730 140,602 288,660 468,574 662,664 780,726 780,820 -20,820" fill="#38506B" />
        <polygon points="140,602 204,644 92,688" fill="#8FB0CF" stroke="none" opacity={0.78} />
        <polygon points="468,574 522,626 402,650" fill="#8FB0CF" stroke="none" opacity={0.72} />
      </g>

      {/* Distant Gothic Castle Spires silhouette */}
      <g fill="#1D2A38" stroke="#141E29" strokeWidth={2}>
        <path d="M 652 640 L 666 502 L 680 640 Z M 696 645 L 708 542 L 720 645 Z M 636 645 L 736 645 L 736 592 L 718 592 L 718 610 L 690 610 L 690 578 L 660 578 L 660 610 L 636 610 Z" />
        <path d="M 1490 628 L 1504 510 L 1518 628 Z M 1532 632 L 1544 540 L 1556 632 Z M 1474 635 L 1572 635 L 1572 586 L 1474 586 Z" />
      </g>

      {/* RIGHT DOMAIN: Stepped Arid Desert Mesas & Canyons */}
      <g stroke={WARM_INK} strokeWidth={2.6} strokeLinejoin="round">
        <polygon points="1340,685 1480,562 1620,570 1692,516 1838,510 1940,558 1940,800 1340,800" fill="#5D413C" />
        <polygon points="1480,562 1620,570 1606,596 1468,588" fill="#A67452" stroke="none" />
        <polygon points="1692,516 1838,510 1826,544 1678,552" fill="#B5805B" stroke="none" />
        <polygon points="1420,765 1595,638 1745,648 1865,582 1940,590 1940,940 1420,940" fill="#432E2D" />
        <polygon points="1595,638 1745,648 1720,678 1580,672" fill="#926349" stroke="none" opacity={0.85} />
        <path d="M 1520 715 L 1790 708 M 1620 760 L 1900 748" stroke="#2D1D1E" strokeWidth={3} fill="none" />
      </g>

      {/* Glowing emerald Battleworld patchwork seams */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="235,722 392,684 536,696 678,650 842,668" stroke="#10B981" strokeWidth={13} opacity={0.3} />
        <polyline points="235,722 392,684 536,696 678,650 842,668" stroke="#6EE7B7" strokeWidth={3.5} opacity={0.9} />
        <polyline points="1505,698 1645,738 1785,716 1898,782" stroke="#10B981" strokeWidth={13} opacity={0.28} />
        <polyline points="1505,698 1645,738 1785,716 1898,782" stroke="#6EE7B7" strokeWidth={3.5} opacity={0.88} />
      </g>

      {/* Soft mist + valley ground */}
      <rect x={0} y={580} width={1920} height={320} fill={`url(#${mistId})`} />
      <polygon points="0,785 450,745 960,795 1480,740 1920,775 1920,1080 0,1080" fill="#2A2636" stroke={WARM_INK} strokeWidth={3} />
    </g>
  );
};

/* ----------------------------------------------------------------------------
 * Colossal Cracked White-Marble Throne + Sculpted 2D Seated God Emperor Doom
 * (Refined proportions, draped knee folds, forward-seated boots, zero box outline!)
 * ---------------------------------------------------------------------------- */
const SeatedGodDoomOnThrone2D: React.FC<{ x: number; y: number; scale?: number; uid: string }> = ({
  x,
  y,
  scale = 1,
  uid,
}) => {
  const cloakGrad = `gd-cl-${uid}`;
  const cloakShade = `gd-cs-${uid}`;
  const maskGrad = `gd-mk-${uid}`;
  const marbleGrad = `gd-mb-${uid}`;
  const stoneGrad = `gd-st-${uid}`;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={cloakGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBF6EA" />
          <stop offset="56%" stopColor="#E6DECB" />
          <stop offset="100%" stopColor="#C1B6A0" />
        </linearGradient>
        <linearGradient id={cloakShade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#D6CCB6" />
          <stop offset="100%" stopColor="#ACA18B" />
        </linearGradient>
        <linearGradient id={maskGrad} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#CFD6DD" />
          <stop offset="48%" stopColor="#9DA6AF" />
          <stop offset="100%" stopColor="#5F6973" />
        </linearGradient>
        <linearGradient id={marbleGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F4EFE4" />
          <stop offset="58%" stopColor="#DBD3C2" />
          <stop offset="100%" stopColor="#AAA08D" />
        </linearGradient>
        <linearGradient id={stoneGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4B4656" />
          <stop offset="100%" stopColor="#231E2A" />
        </linearGradient>
      </defs>

      {/* Jagged stepped stone dais descending toward foreground */}
      <g stroke={WARM_INK} strokeWidth={4.5} strokeLinejoin="round">
        <polygon points="-500,425 -405,155 -280,82 280,82 435,165 555,425" fill={`url(#${stoneGrad})`} />
        {[0, 1, 2, 3, 4, 5, 6].map((st) => {
          const sy = 86 + st * 44;
          const sw = 276 + st * 39;
          return (
            <g key={`step-${st}`}>
              <polygon
                points={`${-sw},${sy} ${sw},${sy} ${sw + 22},${sy + 18} ${-sw - 22},${sy + 18}`}
                fill={st % 2 === 0 ? "#6C6575" : "#5F5868"}
              />
              <rect x={-sw - 22} y={sy + 18} width={(sw + 22) * 2} height={26} fill={st % 2 === 0 ? "#3E3847" : "#342F3C"} />
              <path
                d={`M ${-sw * 0.52} ${sy + 18} L ${-sw * 0.52} ${sy + 44} M 0 ${sy + 18} L 0 ${sy + 44} M ${sw * 0.52} ${sy + 18} L ${sw * 0.52} ${sy + 44}`}
                stroke={WARM_INK}
                strokeWidth={2.4}
                opacity={0.72}
              />
            </g>
          );
        })}
      </g>

      {/* --- COLOSSAL CRACKED WHITE-MARBLE THRONE --- */}
      <g stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round">
        <rect x={-268} y={54} width={536} height={38} rx={4} fill="#BDB4A2" />
        <path
          d="M -212 62 L -212 -408 Q -212 -518 0 -552 Q 212 -518 212 -408 L 212 62 Z"
          fill={`url(#${marbleGrad})`}
        />
        <path
          d="M -158 40 L -158 -390 Q -158 -466 0 -494 Q 158 -466 158 -390 L 158 40 Z"
          fill="#ECE6D9"
          strokeWidth={3.8}
        />
        {/* Side right marble shadow bevel */}
        <path d="M 155 -402 Q 192 -460 194 58 L 212 58 L 212 -408 Q 212 -506 116 -534 Z" fill="#9E9482" stroke="none" opacity={0.44} />
        <rect x={-246} y={-442} width={44} height={502} rx={4} fill="#CFC7B6" />
        <rect x={202} y={-442} width={44} height={502} rx={4} fill="#CFC7B6" />
        <circle cx={-224} cy={-460} r={22} fill="#E3B34C" />
        <circle cx={224} cy={-460} r={22} fill="#E3B34C" />
        <polygon points="0,-464 24,-424 0,-384 -24,-424" fill="#10B981" strokeWidth={4} />
        <polygon points="0,-450 12,-424 0,-400 -12,-424" fill="#A7F3D0" stroke="none" opacity={0.72} />
        <path d="M -112 -495 L -82 -402 L -128 -318 L -96 -250" fill="none" stroke={WARM_INK} strokeWidth={4.2} />
        <path d="M 124 -240 L 146 -170 L 116 -105" fill="none" stroke={WARM_INK} strokeWidth={3.6} />

        {/* Carved armrest blocks */}
        <rect x={-266} y={-88} width={88} height={154} rx={6} fill="#C6BEAD" />
        <rect x={178} y={-88} width={88} height={154} rx={6} fill="#C6BEAD" />
        <rect x={-284} y={-112} width={114} height={32} rx={8} fill="#EBE5D8" />
        <rect x={170} y={-112} width={114} height={32} rx={8} fill="#EBE5D8" />
        <rect x={-244} y={-62} width={44} height={102} rx={3} fill="none" stroke="#8F8574" strokeWidth={3} />
        <rect x={200} y={-62} width={44} height={102} rx={3} fill="none" stroke="#8F8574" strokeWidth={3} />
      </g>

      {/* --- SCULPTED SEATED 2D CARTOON GOD EMPEROR DOOM --- */}
      <g stroke={WARM_INK} strokeLinejoin="round" strokeLinecap="round">
        {/* Ground contact shadow on dais step */}
        <ellipse cx={0} cy={132} rx={124} ry={16} fill="#14101C" stroke="none" opacity={0.45} />

        {/* Seated forward-draped boots resting cleanly on the plinth step */}
        <path d="M -100 32 L -46 32 L -42 120 L -96 120 Z" fill="#636D77" strokeWidth={4.2} />
        <path d="M -104 106 Q -72 100 -42 108 L -38 130 Q -78 142 -116 126 Z" fill="#7D8791" strokeWidth={4.2} />
        <path d="M 46 32 L 100 32 L 96 120 L 42 120 Z" fill="#4E5760" strokeWidth={4.2} />
        <path d="M 42 108 Q 72 100 104 106 L 116 126 Q 78 142 38 130 Z" fill="#68727C" strokeWidth={4.2} />

        {/* Sculpted draped ivory cloak pooling gracefully down over bent knees */}
        <path
          d="M -132 -166 Q -162 -46 -138 66 Q -72 90 0 84 Q 72 90 138 66 Q 162 -46 132 -166 Z"
          fill={`url(#${cloakShade})`}
          strokeWidth={4.5}
        />
        {/* Lit draped lap panel with organic knee fold shadows */}
        <path
          d="M -96 -62 L 96 -62 Q 124 -8 106 86 Q 58 102 0 72 Q -58 102 -106 86 Q -124 -8 -96 -62 Z"
          fill={`url(#${cloakGrad})`}
          strokeWidth={4.5}
        />
        <path d="M -52 -42 Q -68 18 -54 78 M 52 -42 Q 68 18 54 78" fill="none" stroke="#ABA08B" strokeWidth={4} />
        <path d="M -26 -30 Q -12 22 0 64 Q 12 22 26 -30" fill="none" stroke="#B8AD97" strokeWidth={3.6} />

        {/* Deep green Latverian sash + leather belt with gold buckle */}
        <path d="M -24 -188 L -18 70 L 18 70 L 24 -188 Z" fill="#284A3B" strokeWidth={3.8} />
        <path d="M -7 -188 L -5 68 L 5 68 L 7 -188 Z" fill="#D9AB44" stroke="none" opacity={0.9} />
        <rect x={-86} y={-78} width={172} height={24} rx={5} fill="#3A2F2A" strokeWidth={4} />
        <rect x={-24} y={-83} width={48} height={34} rx={5} fill="#E3B34C" strokeWidth={4} />
        <rect x={-10} y={-73} width={20} height={14} rx={2} fill="#3A2F2A" strokeWidth={2.5} />

        {/* Tapered heroic ivory upper torso & shoulder mantle */}
        <path d="M -126 -184 Q 0 -224 126 -184 L 94 -70 Q 0 -58 -94 -70 Z" fill={`url(#${cloakGrad})`} strokeWidth={4.8} />
        <path d="M -86 -178 L -72 -76 M 86 -178 L 72 -76" fill="none" stroke="#B5AA95" strokeWidth={3.6} />

        {/* Draped curved steel-armored arms resting confidently on armrests */}
        <path d="M -118 -168 Q -176 -150 -208 -108 L -180 -80 Q -152 -112 -102 -128 Z" fill="#7D8791" strokeWidth={4.4} />
        <path d="M -258 -118 L -198 -118 L -186 -78 Q -224 -68 -260 -84 Z" fill="#9AA4AE" strokeWidth={4.2} />
        <path d="M -242 -110 L -240 -82 M -224 -110 L -222 -80 M -208 -110 L -206 -80" stroke={WARM_INK} strokeWidth={3} />
        <ellipse cx={-122} cy={-166} rx={34} ry={24} fill="#9EA8B2" strokeWidth={4.4} />
        <ellipse cx={-130} cy={-174} rx={15} ry={8} fill="#E2E8F0" stroke="none" opacity={0.55} />

        <path d="M 118 -168 Q 176 -150 208 -108 L 180 -80 Q 152 -112 102 -128 Z" fill="#636D77" strokeWidth={4.4} />
        <path d="M 198 -118 L 258 -118 L 260 -84 Q 224 -68 186 -78 Z" fill="#818B95" strokeWidth={4.2} />
        <path d="M 208 -110 L 206 -80 M 224 -110 L 222 -80 M 242 -110 L 240 -82" stroke={WARM_INK} strokeWidth={3} />
        <ellipse cx={122} cy={-166} rx={34} ry={24} fill="#88929C" strokeWidth={4.4} />
        <ellipse cx={114} cy={-174} rx={15} ry={8} fill="#CBD5E1" stroke="none" opacity={0.5} />

        {/* Gold circular cloak clasps & chest chain */}
        <path d="M -68 -184 Q 0 -132 68 -184" fill="none" stroke="#E3B34C" strokeWidth={9} />
        <path d="M -68 -184 Q 0 -132 68 -184" fill="none" stroke={WARM_INK} strokeWidth={2.5} strokeDasharray="6 8" />
        <circle cx={-70} cy={-186} r={18} fill="#E3B34C" strokeWidth={4} />
        <circle cx={70} cy={-186} r={18} fill="#E3B34C" strokeWidth={4} />
        <circle cx={-70} cy={-186} r={7.5} fill="#10B981" strokeWidth={2.5} />
        <circle cx={70} cy={-186} r={7.5} fill="#10B981" strokeWidth={2.5} />

        {/* Sculpted draped ivory hood */}
        <path
          d="M -88 -216 Q -94 -340 0 -362 Q 94 -340 88 -216 Q 74 -176 0 -168 Q -74 -176 -88 -216 Z"
          fill={`url(#${cloakGrad})`}
          strokeWidth={4.8}
        />
        <path d="M -66 -224 Q -68 -318 0 -330 Q 68 -318 66 -224 Q 56 -188 0 -184 Q -56 -188 -66 -224 Z" fill="#17201E" strokeWidth={4} />
        <path d="M -78 -258 Q -58 -322 0 -344 Q 58 -322 78 -258" fill="none" stroke="#B5AA95" strokeWidth={3.5} />

        {/* Detailed brushed-steel faceplate mask */}
        <path
          d="M -50 -246 L -46 -302 Q 0 -314 46 -302 L 50 -246 Q 42 -198 0 -190 Q -42 -198 -50 -246 Z"
          fill={`url(#${maskGrad})`}
          strokeWidth={4.2}
        />
        <path d="M -44 -276 Q 0 -264 44 -276 L 40 -290 Q 0 -280 -40 -290 Z" fill="#4E5760" strokeWidth={2.5} />
        <path d="M -8 -270 L 8 -270 L 12 -236 L -12 -236 Z" fill="#BCC5CE" stroke={WARM_INK} strokeWidth={2.6} />
        <polygon points="-42,-248 -18,-242 -14,-218 -36,-222" fill="#5D6670" stroke="none" opacity={0.48} />
        <rect x={-30} y={-228} width={60} height={26} rx={6} fill="#363D44" strokeWidth={3.2} />
        {[-18, -9, 0, 9, 18].map((gx) => (
          <line key={`gr-${gx}`} x1={gx} y1={-224} x2={gx} y2={-206} stroke="#14181D" strokeWidth={3.4} />
        ))}
        <circle cx={-38} cy={-264} r={2.6} fill="#241726" stroke="none" />
        <circle cx={38} cy={-264} r={2.6} fill="#241726" stroke="none" />
        <circle cx={-36} cy={-216} r={2.6} fill="#241726" stroke="none" />
        <circle cx={36} cy={-216} r={2.6} fill="#241726" stroke="none" />

        {/* Cold narrow glowing pale-emerald eyes glaring down */}
        <polygon points="-34,-268 -11,-259 -14,-249 -32,-255" fill="#34D399" stroke={WARM_INK} strokeWidth={2.4} />
        <polygon points="34,-268 11,-259 14,-249 32,-255" fill="#34D399" stroke={WARM_INK} strokeWidth={2.4} />
        <polygon points="-28,-264 -14,-259 -16,-254 -26,-257" fill="#ECFDF5" stroke="none" />
        <polygon points="28,-264 14,-259 16,-254 26,-257" fill="#ECFDF5" stroke="none" />
      </g>
    </g>
  );
};

/* ----------------------------------------------------------------------------
 * 5 REAL Studio Hero Rigs Recoiling Below the Steps (Zero Stick Figures!)
 * ---------------------------------------------------------------------------- */
const FrightenedRealCast2D: React.FC = () => {
  const reedAct = posedState("shocked", 11, { torsoLeanDeg: -10, headTiltDeg: -6, gazeX: 4, gazeY: -2 });
  const pantherAct = posedState("worried", 13, { torsoLeanDeg: 8, headTiltDeg: -5, gazeX: 4, gazeY: -2 });
  const strangeAct = posedState("shocked", 17, { torsoLeanDeg: -9, headTiltDeg: -4, gazeX: 4, gazeY: -2 });
  const thanosAct = posedState("shocked", 19, { torsoLeanDeg: 10, headTiltDeg: -6, gazeX: 4, gazeY: -2 });
  const milesAct = posedState("shocked", 23, { torsoLeanDeg: -8, headTiltDeg: -4, gazeX: 4, gazeY: -2 });

  return (
    <g>
      {/* Jagged rocky foreground ledge */}
      <polygon points="-20,865 190,822 480,838 690,910 760,1085 -20,1085" fill="#231D2D" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points="190,822 480,838 438,866 164,852" fill="#3D354A" opacity={0.82} />

      {/* Back row heroes recoiling upward toward Doom's throne */}
      <g transform="translate(278, 768) rotate(-7)">
        <ReedRichardsRig
          x={0}
          y={0}
          scale={0.6}
          frame={12}
          acting={reedAct}
          sad
          leftGesture="dramaticStop"
          rightGesture="dramaticStop"
        />
      </g>

      <g transform="translate(598, 756) rotate(-8)">
        <SheriffStrangeRig x={0} y={0} scale={0.58} frame={12} acting={strangeAct} />
      </g>

      <g transform="translate(432, 812) rotate(6)">
        <BlackPantherGauntletRig x={0} y={0} scale={0.58} frame={12} acting={pantherAct} />
      </g>

      <g transform="translate(795, 838) rotate(11)">
        <ThanosRig
          x={0}
          y={0}
          scale={0.52}
          frame={12}
          acting={thanosAct}
          shockEyes
          mouthOpen
          leftGesture="dramaticStop"
          rightGesture="dramaticStop"
        />
      </g>

      <g transform="translate(152, 875) rotate(-5)">
        <BurgerMilesRig
          x={0}
          y={0}
          scale={0.56}
          frame={12}
          acting={milesAct}
          holdingBurger={false}
          leftGesture="dramaticStop"
          rightGesture="dramaticStop"
          showShadow
        />
      </g>

      {/* Dark rocky corner frame anchor on bottom-right for clean YouTube duration badge */}
      <polygon points="1540,940 1690,825 1825,865 1940,765 1940,1095 1470,1095" fill="#17131E" stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round" />
      <polygon points="1690,825 1825,865 1785,895 1665,862" fill="#322B3D" opacity={0.7} />
    </g>
  );
};

const StylizedPlanetGlobe: React.FC<{
  cx: number;
  cy: number;
  r: number;
  clipId: string;
  glowColor: string;
  oceanColor: string;
  landColor: string;
  landAlt: string;
  rotDeg?: number;
}> = ({ cx, cy, r, clipId, glowColor, oceanColor, landColor, landAlt, rotDeg = 0 }) => (
  <g transform={`translate(${cx}, ${cy})`}>
    <defs>
      <clipPath id={clipId}>
        <circle cx={0} cy={0} r={r} />
      </clipPath>
    </defs>
    <circle cx={0} cy={0} r={r + 18} fill={glowColor} opacity={0.18} />
    <circle cx={0} cy={0} r={r} fill={oceanColor} stroke={WARM_INK} strokeWidth={5} />
    <g clipPath={`url(#${clipId})`} transform={`rotate(${rotDeg})`}>
      <path
        d={`M ${(-r * 0.78).toFixed(1)} ${(-r * 0.25).toFixed(1)} C ${(-r * 0.65).toFixed(1)} ${(-r * 0.68).toFixed(1)}, ${(-r * 0.16).toFixed(1)} ${(-r * 0.72).toFixed(1)}, ${(-r * 0.08).toFixed(1)} ${(-r * 0.36).toFixed(1)} C ${(-r * 0.02).toFixed(1)} ${(-r * 0.12).toFixed(1)}, ${(-r * 0.32).toFixed(1)} ${(-r * 0.02).toFixed(1)}, ${(-r * 0.24).toFixed(1)} ${(r * 0.22).toFixed(1)} C ${(-r * 0.16).toFixed(1)} ${(r * 0.45).toFixed(1)}, ${(-r * 0.48).toFixed(1)} ${(r * 0.56).toFixed(1)}, ${(-r * 0.66).toFixed(1)} ${(r * 0.36).toFixed(1)} C ${(-r * 0.88).toFixed(1)} ${(r * 0.18).toFixed(1)}, ${(-r * 0.86).toFixed(1)} ${(-r * 0.05).toFixed(1)}, ${(-r * 0.78).toFixed(1)} ${(-r * 0.25).toFixed(1)} Z`}
        fill={landColor}
        opacity={0.9}
      />
      <path
        d={`M ${(r * 0.16).toFixed(1)} ${(-r * 0.58).toFixed(1)} C ${(r * 0.56).toFixed(1)} ${(-r * 0.64).toFixed(1)}, ${(r * 0.82).toFixed(1)} ${(-r * 0.28).toFixed(1)}, ${(r * 0.68).toFixed(1)} ${(r * 0.08).toFixed(1)} C ${(r * 0.54).toFixed(1)} ${(r * 0.42).toFixed(1)}, ${(r * 0.36).toFixed(1)} ${(r * 0.64).toFixed(1)}, ${(r * 0.12).toFixed(1)} ${(r * 0.46).toFixed(1)} C ${(r * 0.02).toFixed(1)} ${(r * 0.32).toFixed(1)}, ${(r * 0.22).toFixed(1)} ${(r * 0.02).toFixed(1)}, ${(r * 0.12).toFixed(1)} ${(-r * 0.24).toFixed(1)} C ${(r * 0.04).toFixed(1)} ${(-r * 0.4).toFixed(1)}, ${(r * 0.02).toFixed(1)} ${(-r * 0.52).toFixed(1)}, ${(r * 0.16).toFixed(1)} ${(-r * 0.58).toFixed(1)} Z`}
        fill={landAlt}
        opacity={0.9}
      />
      <ellipse cx={-r * 0.24} cy={-r * 0.36} rx={r * 0.26} ry={r * 0.06} fill="#FFFFFF" opacity={0.28} />
      <ellipse cx={r * 0.34} cy={r * 0.22} rx={r * 0.22} ry={r * 0.055} fill="#FFFFFF" opacity={0.24} />
      <circle cx={-r * 0.22} cy={-r * 0.22} r={r * 1.15} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.08} opacity={0.14} />
      <path
        d={`M ${(-r * 0.95).toFixed(1)} ${(r * 0.35).toFixed(1)} Q ${(r * 0.1).toFixed(1)} ${(r * 0.65).toFixed(1)} ${(r * 0.95).toFixed(1)} ${(-r * 0.35).toFixed(1)} L ${r} ${r} L ${-r} ${r} Z`}
        fill="#0F1026"
        opacity={0.28}
      />
    </g>
    <circle cx={0} cy={0} r={r} fill="none" stroke={glowColor} strokeWidth={3.5} opacity={0.55} />
  </g>
);

/* ----------------------------------------------------------------------------
 * VARIANT A (PRIMARY): "they already lost" — Tony Explains-Style 7-Hero Lineup
 * 4 floating Earth globes, twilight violet sky + matte mountains, 3-prong rounded
 * white bracket arrow, smooth vertical depth scrim, clean 0-deg white sans.
 * (Black Panther flipped on left-front so Infinity Gauntlet clears Reed cleanly!)
 * ---------------------------------------------------------------------------- */
export const SecretWarsLongThumbA: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const skyId = `ta-sky-${uid}`;
  const scrimId = `ta-scrim-${uid}`;
  const botId = `ta-bot-${uid}`;
  const shadowId = `ta-sh-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load ThumbA fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const backMaker = posedState("smug", 11, { gazeX: 2 });
  const backMiles = posedState("worried", 13, { gazeX: 2 });
  const backCyclops = posedState("stern", 17, { gazeX: -2 });
  const backThanos = posedState("stern", 19, { gazeX: -2 });

  const heroPanther = posedState("stern", 23, { gazeX: 1 });
  const heroReed = posedState("worried", 29, { gazeX: 0, browTiltLeftDeg: -10, browTiltRightDeg: 10 });
  const heroStrange = posedState("stern", 31, { gazeX: -1 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#16102C", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#140F2B" />
            <stop offset="44%" stopColor="#2E2257" />
            <stop offset="72%" stopColor="#633E68" />
            <stop offset="92%" stopColor="#9A6058" />
            <stop offset="100%" stopColor="#5D3A46" />
          </linearGradient>
          <linearGradient id={scrimId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#18102D" stopOpacity={0} />
            <stop offset="35%" stopColor="#18102D" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#18102D" stopOpacity={0.44} />
          </linearGradient>
          <linearGradient id={botId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F0B1F" stopOpacity={0} />
            <stop offset="100%" stopColor="#0F0B1F" stopOpacity={0.36} />
          </linearGradient>
          <filter id={shadowId} x="-10%" y="-15%" width="120%" height="145%">
            <feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#0B0718" floodOpacity="0.62" />
          </filter>
        </defs>

        {/* Twilight violet-dusk sky */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${skyId})`} />

        {/* Subtle crisp stars */}
        <g>
          {STARS_DET.map(([sx, sy, sr, so], i) => (
            <circle key={`ta-st-${i}`} cx={sx} cy={sy} r={sr} fill="#F4EFE6" opacity={so} />
          ))}
        </g>

        {/* 4 Floating Earth globes framing the arrow prongs cleanly */}
        <StylizedPlanetGlobe cx={215} cy={375} r={126} clipId={`ta-p1-${uid}`} glowColor="#93C5FD" oceanColor="#4B78B4" landColor="#6FA872" landAlt="#84B882" rotDeg={-18} />
        <StylizedPlanetGlobe cx={705} cy={352} r={118} clipId={`ta-p2-${uid}`} glowColor="#C4B5FD" oceanColor="#5278BC" landColor="#72A66E" landAlt="#95B87A" rotDeg={26} />
        <StylizedPlanetGlobe cx={1215} cy={352} r={118} clipId={`ta-p3-${uid}`} glowColor="#C4B5FD" oceanColor="#4D74B2" landColor="#70A36D" landAlt="#8FB57A" rotDeg={-42} />
        <StylizedPlanetGlobe cx={1705} cy={375} r={126} clipId={`ta-p4-${uid}`} glowColor="#FCA5A5" oceanColor="#4A72A8" landColor="#6DA06D" landAlt="#9B9A6E" rotDeg={14} />

        {/* Distant layered matte mountain ridge */}
        <polygon points="0,810 190,660 390,775 615,635 840,765 1090,645 1310,770 1565,640 1790,760 1920,700 1920,1080 0,1080" fill="#3D2645" opacity={0.78} />
        <polygon points="0,875 290,765 560,850 960,745 1340,840 1660,755 1920,845 1920,1080 0,1080" fill="#2A1A32" opacity={0.86} />

        {/* Back row: 4 flanking characters (smaller, pushed back) */}
        <MakerRig x={150} y={962} scale={1.42} frame={12} acting={backMaker} />
        <BurgerMilesRig
          x={405}
          y={952}
          scale={1.48}
          frame={12}
          acting={backMiles}
          holdingBurger={false}
          leftGesture="openExplain"
          rightGesture="openExplain"
          showShadow={false}
        />
        <PhoenixCyclopsRig x={1515} y={952} scale={1.46} frame={12} flare={false} acting={backCyclops} />
        <ThanosRig
          x={1738}
          y={985}
          scale={1.18}
          frame={12}
          acting={backThanos}
          leftGesture="openExplain"
          rightGesture="openExplain"
        />

        {/* Smooth vertical atmospheric depth scrim (zero hard horizontal edge) */}
        <rect x={0} y={420} width={1920} height={660} fill={`url(#${scrimId})`} />

        {/* Front trio: 3 bigger, brighter central heroes staring straight at viewer */}
        <g transform="translate(605, 965)">
          <g transform="scale(-1, 1)">
            <BlackPantherGauntletRig x={0} y={0} scale={1.86} frame={12} acting={heroPanther} />
          </g>
        </g>
        <SheriffStrangeRig x={1315} y={962} scale={1.84} frame={12} acting={heroStrange} />
        <ReedRichardsRig
          x={960}
          y={950}
          scale={1.92}
          frame={12}
          acting={heroReed}
          sad
          leftGesture="openExplain"
          rightGesture="openExplain"
        />

        {/* Gentle full-width lower vignette anchoring torso crops & timestamp corner */}
        <rect x={0} y={840} width={1920} height={240} fill={`url(#${botId})`} />

        {/* Sleek white rounded 3-prong bracket arrow pointing straight at the 3 front heroes */}
        <g filter={`url(#${shadowId})`} fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
          <line x1={960} y1={194} x2={960} y2={420} />
          <path d="M 960 226 Q 960 256 924 256 L 641 256 Q 605 256 605 292 L 605 420" />
          <path d="M 960 226 Q 960 256 996 256 L 1279 256 Q 1315 256 1315 292 L 1315 440" />
          <polyline points="577,390 605,426 633,390" />
          <polyline points="932,390 960,426 988,390" />
          <polyline points="1287,410 1315,446 1343,410" />
        </g>

        {/* Clean lowercase grotesque sans (0-deg level, zero cartoon stroke) */}
        <text
          x={960}
          y={136}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="Poppins, Inter, sans-serif"
          fontSize={148}
          fontWeight={800}
          letterSpacing={-3}
          fill="#FFFFFF"
          filter={`url(#${shadowId})`}
        >
          they already lost
        </text>
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.07} fiberOpacity={0.05} frame={12} vignetteOpacity={0.28} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------------------
 * VARIANT B: "before / page one." — Closer Low-Angle Dramatic Throne Crop
 * ---------------------------------------------------------------------------- */
export const SecretWarsLongThumbB: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `tb-sh-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load ThumbB fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#120F26", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <filter id={shadowId} x="-15%" y="-25%" width="130%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="#070511" floodOpacity="0.85" />
          </filter>
        </defs>
        <BattleworldPanorama2D uid={uid} />
        <SeatedGodDoomOnThrone2D x={1275} y={640} scale={1.12} uid={uid} />
        <g transform="translate(22, 16)">
          <FrightenedRealCast2D />
        </g>
        <g fontFamily="Poppins, Inter, sans-serif" fontSize={122} fontWeight={800} letterSpacing={-3} fill="#FFFFFF" filter={`url(#${shadowId})`}>
          <text x={116} y={200}>before</text>
          <text x={116} y={322}>page one.</text>
        </g>
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.08} fiberOpacity={0.05} frame={12} vignetteOpacity={0.24} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------------------
 * VARIANT C: "his / weakness." — Detailed 2D Cartoon Gothic Vault Burger Twist
 * Single unbroken room — spotlight foil cheeseburger vs real BurgerGodDoomRig!
 * ---------------------------------------------------------------------------- */
export const SecretWarsLongThumbC: React.FC = () => {
  const uid = sanitizeSvgId(useId());
  const wallId = `tc-wl-${uid}`;
  const spotId = `tc-sp-${uid}`;
  const glowId = `tc-gl-${uid}`;
  const shadowId = `tc-sh-${uid}`;
  const [fontHandle] = useState(() => delayRender("Load ThumbC fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const doomStare = posedState("stern", 31, { gazeX: -3, torsoLeanDeg: 0, headTiltDeg: -3 });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1718", overflow: "hidden" }}>
      <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id={wallId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C1618" />
            <stop offset="65%" stopColor="#162626" />
            <stop offset="100%" stopColor="#0E1517" />
          </linearGradient>
          <linearGradient id={spotId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity={0.44} />
            <stop offset="65%" stopColor="#F59E0B" stopOpacity={0.15} />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.03} />
          </linearGradient>
          <radialGradient id={glowId} cx="48%" cy="68%" r="24%">
            <stop offset="0%" stopColor="#FDE047" stopOpacity={0.48} />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity={0} />
          </radialGradient>
          <filter id={shadowId} x="-15%" y="-25%" width="130%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="16" floodColor="#040809" floodOpacity="0.88" />
          </filter>
        </defs>

        {/* Single continuous gothic stone vault chamber with subtle masonry joints */}
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${wallId})`} />
        <g stroke="#0C1314" strokeWidth={2.5} opacity={0.45}>
          {[140, 260, 380, 500, 620, 740].map((ly) => (
            <line key={`br-${ly}`} x1={0} y1={ly} x2={1920} y2={ly} />
          ))}
        </g>

        {/* Receding gothic stone arches & pillars */}
        <g stroke={WARM_INK} strokeWidth={4} strokeLinejoin="round">
          <path d="M 1110 880 L 1110 355 Q 1110 155 1375 110 Q 1640 155 1640 355 L 1640 880 Z" fill="#1F3234" />
          <path d="M 1165 880 L 1165 375 Q 1165 215 1375 178 Q 1585 215 1585 375 L 1585 880 Z" fill="#2A4447" />
          {/* Left receding gothic wall & ribbed pillar */}
          <path d="M 0 0 L 420 0 L 420 960 L 0 960 Z" fill="#111E20" />
          <path d="M 390 960 L 390 340 Q 390 120 670 60 L 670 0 L 340 0 L 340 960 Z" fill="#19282A" />
          <rect x={125} y={120} width={96} height={820} fill="#1B2C2E" />
          <rect x={110} y={110} width={126} height={38} rx={4} fill="#25393B" />
          <rect x={1650} y={0} width={270} height={1080} fill="#101B1D" />
          <rect x={1620} y={96} width={120} height={920} fill="#182729" />
          <polygon points="0,855 1920,855 1920,1080 0,1080" fill="#1B2628" />
          <path d="M 0 915 L 1920 915 M 0 995 L 1920 995 M 320 855 L 120 1080 M 720 855 L 620 1080 M 1180 855 L 1280 1080 M 1580 855 L 1790 1080" stroke="#0E1517" strokeWidth={4} fill="none" />
        </g>

        {/* REAL studio BurgerGodDoomRig looming solemnly inside misty archway! */}
        <BurgerGodDoomRig
          x={1375}
          y={585}
          scale={1.06}
          frame={12}
          acting={doomStare}
          leftGesture="openExplain"
          rightGesture="openExplain"
          visorGlow
          showShadow
        />

        {/* Warm golden spotlight beam pouring straight onto the cheeseburger pedestal */}
        <polygon points="755,0 1075,0 1320,1080 510,1080" fill={`url(#${spotId})`} />
        <rect x={0} y={0} width={1920} height={1080} fill={`url(#${glowId})`} />

        {/* Subtle drifting golden dust motes + wispy steam curls */}
        {[
          [825, 360, 4], [945, 425, 3], [885, 510, 4.5], [1005, 560, 3.2],
          [795, 595, 3.5], [965, 305, 2.8], [1065, 485, 3.8], [860, 445, 2.6],
        ].map(([dx, dy, dr], i) => (
          <circle key={`mote-${i}`} cx={dx} cy={dy} r={dr} fill="#FDE68A" opacity={0.72} />
        ))}
        <g fill="none" stroke="#FDE68A" strokeWidth={5} strokeLinecap="round" opacity={0.34}>
          <path d="M 860 580 Q 838 540 864 495" />
          <path d="M 940 572 Q 964 528 936 485" />
        </g>

        {/* Cracked stone pedestal + giant detailed 2D cartoon foil cheeseburger */}
        <g transform="translate(915, 755)" stroke={WARM_INK} strokeWidth={5} strokeLinejoin="round">
          <polygon points="-275,92 275,92 315,135 -315,135" fill="#6E706A" />
          <rect x={-315} y={135} width={630} height={42} fill="#464844" />
          <rect x={-268} y={177} width={536} height={180} fill="#363936" />
          <path d="M -140 96 L -120 135 M 115 112 L 152 162 M 12 178 L 28 240" fill="none" stroke={WARM_INK} strokeWidth={4} />

          <g transform="translate(0, -18) scale(1.08)">
            {/* Multi-facet cel-shaded crinkled foil wrapper */}
            <polygon points="-215,28 -145,-34 -88,6 -22,-22 52,-12 128,-46 218,18 175,88 -175,88" fill="#B6C0C9" />
            <polygon points="-145,-34 -88,6 -112,56 -175,88 -215,28" fill="#DCE4EB" />
            <polygon points="128,-46 218,18 175,88 102,48" fill="#8C97A3" />
            <polygon points="-22,-22 52,-12 24,48 -42,42" fill="#EBF0F5" />
            {/* Bottom bun */}
            <path d="M -126 36 L 126 36 Q 130 78 96 86 L -96 86 Q -130 78 -126 36 Z" fill="#C98A42" />
            {/* Seared patty & melted cheddar drips */}
            <rect x={-136} y={-10} width={272} height={48} rx={20} fill="#5C3122" />
            <path d="M -132 -10 L 132 -10 L 118 22 L 74 8 L 28 38 L -18 12 L -74 34 L -116 14 Z" fill="#F5A623" />
            <path d="M -112 -4 L -70 22 M 8 -2 L 30 28" stroke="#FDE047" strokeWidth={4} strokeLinecap="round" opacity={0.65} />
            {/* Crisp lettuce wave */}
            <path d="M -142 -16 Q -108 -36 -74 -16 Q -36 -38 0 -16 Q 36 -38 74 -16 Q 112 -36 144 -16 Q 116 -2 78 -8 Q 38 6 0 -10 Q -40 4 -80 -8 Q -114 2 -142 -16 Z" fill="#46A150" />
            {/* Plump toasted sesame bun top + gloss arc */}
            <path d="M -134 -18 Q -136 -118 0 -122 Q 136 -118 134 -18 Z" fill="#D9913F" />
            <path d="M -94 -82 Q -46 -110 22 -106" fill="none" stroke="#F6CE88" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
            {[
              [-76, -68], [-42, -92], [-4, -76], [36, -94], [74, -68],
              [-16, -48], [28, -50], [-62, -42], [68, -40],
            ].map(([sx, sy], i) => (
              <ellipse key={`ss-${i}`} cx={sx} cy={sy} rx={9} ry={5} fill="#F9E9C6" strokeWidth={2.5} transform={`rotate(${i % 2 === 0 ? -18 : 18} ${sx} ${sy})`} />
            ))}
          </g>
        </g>

        {/* Clean 0-degree horizontal 2-line white editorial headline */}
        <g fontFamily="Poppins, Inter, sans-serif" fontSize={118} fontWeight={800} letterSpacing={-3} fill="#FFFFFF" filter={`url(#${shadowId})`}>
          <text x={112} y={208}>his</text>
          <text x={112} y={326}>weakness.</text>
        </g>
      </svg>
      <PaperGrainOverlay width={1920} height={1080} grainOpacity={0.08} fiberOpacity={0.05} frame={12} vignetteOpacity={0.22} mode="html" zIndex={20} />
    </AbsoluteFill>
  );
};
