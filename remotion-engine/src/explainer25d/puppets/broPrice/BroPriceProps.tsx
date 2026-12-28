import React, { useId } from "react";
import { clamp, popOvershoot } from "../puppetCraft";
import {
  BRO_CORAL,
  BRO_CREAM,
  BRO_CYAN,
  BRO_GOLD,
  BRO_GREEN,
  BRO_INK,
  BRO_VIOLET,
} from "./BroPriceLightingFX";

/* ============================================================================
 * BroPriceProps.tsx — 11 Oversized, Sculpted 2D Cartoon Comedy Showpiece Props
 * - Heroic 520–680px stage presence (ZERO tiny clip-art, ZERO basic boxes!)
 * - Multi-layer cel shading, specular highlights, heavy #1A1026 ink contours,
 *   animated secondary motion, useId()-scoped gradients & clipPaths.
 * - 100% FUNNY & ZERO GORE: zero realistic medical anatomy, zero dark gore.
 * ============================================================================ */

function safeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/* ============================================================================
 * 1. LOTTERY BARCODE TAG PROP (Beat 1 Hook — slapped onto Bro's forehead!)
 * ============================================================================ */
export interface LotteryBarcodeTagPropProps {
  x: number;
  y: number;
  scale?: number;
  rotationDeg?: number;
  frame: number;
  showLaser?: boolean;
  laserProgress?: number; // 0..1 vertical sweep
}

const BARCODE_WIDTHS = [4, 2, 6, 3, 2, 5, 4, 2, 7, 2, 3, 5, 2, 4, 6, 2, 3, 4, 2, 6, 3, 2, 5, 4, 2, 3, 6, 2];

export const LotteryBarcodeTagProp: React.FC<LotteryBarcodeTagPropProps> = ({
  x,
  y,
  scale = 1,
  rotationDeg = -7,
  frame,
  showLaser = false,
  laserProgress = 0,
}) => {
  const uid = safeId(useId());
  const goldId = `lt-g-${uid}`;
  const clipId = `lt-c-${uid}`;
  const shimmerX = -220 + ((frame * 0.045 - Math.floor(frame * 0.045)) * 680);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF6B3" />
          <stop offset="45%" stopColor="#FFD84D" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x={-165} y={-92} width={330} height={184} rx={20} />
        </clipPath>
      </defs>

      {/* Extruded comic shadow */}
      <rect x={-157} y={-82} width={330} height={184} rx={20} fill={BRO_INK} opacity={0.78} />

      {/* Main glowing gold lottery sticker ticket */}
      <rect x={-165} y={-92} width={330} height={184} rx={20} fill={`url(#${goldId})`} stroke={BRO_INK} strokeWidth={7} />

      {/* Specular diagonal gleam */}
      <g clipPath={`url(#${clipId})`}>
        <polygon
          points={`${shimmerX - 40},-110 ${shimmerX + 26},-110 ${shimmerX - 44},110 ${shimmerX - 110},110`}
          fill="#FFFFFF"
          opacity={0.44}
        />
      </g>

      {/* Inner perforated border */}
      <rect x={-150} y={-78} width={300} height={156} rx={12} fill="none" stroke="#92400E" strokeWidth={3.2} strokeDasharray="10 6" />

      {/* Punched hanging eyelet */}
      <circle cx={-136} cy={0} r={12} fill={BRO_INK} stroke={BRO_CREAM} strokeWidth={3.5} />

      {/* Top banner ribbon */}
      <rect x={-110} y={-68} width={226} height={36} rx={10} fill={BRO_CORAL} stroke={BRO_INK} strokeWidth={4} />
      <text x={3} y={-49} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={22} fontWeight={900} fill="#FFFFFF" letterSpacing="0.04em">
        LOTTERY TICKET
      </text>

      {/* Big price ??? */}
      <text x={8} y={-2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, Anton, sans-serif" fontSize={44} fontWeight={900} fill={BRO_INK}>
        PRICE: ???
      </text>

      {/* Crisp barcode strip */}
      <rect x={-106} y={24} width={222} height={46} rx={6} fill="#FFFFFF" stroke={BRO_INK} strokeWidth={3.5} />
      {(() => {
        let bx = -94;
        return BARCODE_WIDTHS.map((bw, idx) => {
          const xCur = bx;
          bx += bw + 3.2;
          if (idx % 2 === 1) return null;
          return <rect key={`bc-${idx}`} x={xCur} y={30} width={bw + 1.2} height={34} fill={BRO_INK} />;
        });
      })()}

      {/* Sweeping red laser barcode scanner beam */}
      {showLaser ? (
        <g>
          <line
            x1={-154}
            y1={-76 + clamp(laserProgress, 0, 1) * 150}
            x2={154}
            y2={-76 + clamp(laserProgress, 0, 1) * 150}
            stroke="#FF1E42"
            strokeWidth={10}
            strokeLinecap="round"
            opacity={0.45}
          />
          <line
            x1={-154}
            y1={-76 + clamp(laserProgress, 0, 1) * 150}
            x2={154}
            y2={-76 + clamp(laserProgress, 0, 1) * 150}
            stroke="#FFF1F2"
            strokeWidth={4}
            strokeLinecap="round"
          />
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 2. KIDNEY HOUSE-KEY PROP (Beat 2 — zero gore! Mini-bungalow on gold house key)
 * ============================================================================ */
export const KidneyHouseProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const uid = safeId(useId());
  const keyGold = `kh-g-${uid}`;
  const bob = Math.sin(frame * 0.11) * 9;
  const puffT = frame * 0.04 - Math.floor(frame * 0.04);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={keyGold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5A5" />
          <stop offset="50%" stopColor="#FFD84D" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Floor shadow */}
      <ellipse cx={0} cy={225 - bob * 0.6} rx={215} ry={34} fill={BRO_INK} opacity={0.38} />

      {/* GIANT ORNATE GOLDEN HOUSE KEY (tilted diagonal showpiece) */}
      <g transform="translate(0, 108) rotate(-5)">
        {/* Key teeth */}
        <path
          d="M 105 26 L 235 26 L 235 76 L 198 76 L 198 52 L 166 52 L 166 84 L 122 84 L 122 48 L 105 48 Z"
          fill={`url(#${keyGold})`}
          stroke={BRO_INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {/* Key shaft */}
        <rect x={-95} y={-22} width={365} height={54} rx={16} fill={`url(#${keyGold})`} stroke={BRO_INK} strokeWidth={7} />
        <rect x={-70} y={-10} width={316} height={14} rx={6} fill="#FFFBEB" opacity={0.55} />
        {/* Oversized heart/clover bow */}
        <circle cx={-155} cy={6} r={96} fill={`url(#${keyGold})`} stroke={BRO_INK} strokeWidth={7} />
        <circle cx={-155} cy={6} r={52} fill="#064E3B" stroke={BRO_INK} strokeWidth={7} />
        <text x={-155} y={10} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={52} fontWeight={900} fill={BRO_GOLD}>
          $
        </text>
      </g>

      {/* LUXURY MINI-BUNGALOW PERCHED ON THE GOLDEN KEY */}
      <g transform="translate(36, -34)">
        {/* Animated cartoon chimney smoke rings */}
        {[0, 1, 2].map((i) => {
          const p = (puffT + i * 0.33) % 1;
          return (
            <circle
              key={`cp-${i}`}
              cx={118 + p * 36}
              cy={-165 - p * 82}
              r={14 + p * 18}
              fill="#F8FAFC"
              stroke={BRO_INK}
              strokeWidth={3.5}
              opacity={(1 - p) * 0.85}
            />
          );
        })}
        {/* Chimney */}
        <rect x={92} y={-168} width={44} height={74} rx={6} fill="#991B1B" stroke={BRO_INK} strokeWidth={6} />
        {/* Cute manicured bushes flanking house */}
        <ellipse cx={-152} cy={88} rx={52} ry={40} fill="#10B981" stroke={BRO_INK} strokeWidth={6} />
        <ellipse cx={162} cy={88} rx={54} ry={42} fill="#059669" stroke={BRO_INK} strokeWidth={6} />
        <ellipse cx={-136} cy={76} rx={22} ry={14} fill="#6EE7B7" opacity={0.6} />

        {/* Main cream bungalow body */}
        <rect x={-138} y={-44} width={276} height={160} rx={10} fill="#FFFBEB" stroke={BRO_INK} strokeWidth={7} />
        {/* Lower stone wainscoting */}
        <rect x={-138} y={84} width={276} height={32} fill="#D6D3D1" stroke={BRO_INK} strokeWidth={5} />

        {/* Pitched terracotta roof */}
        <polygon
          points="-176,-34 0,-172 176,-34"
          fill="#EA580C"
          stroke={BRO_INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <polygon points="-148,-40 0,-152 0,-40" fill="#FB923C" opacity={0.42} />

        {/* Dormer round window */}
        <circle cx={0} cy={-96} r={28} fill="#7DD3FC" stroke={BRO_INK} strokeWidth={6} />
        <line x1={0} y1={-124} x2={0} y2={-68} stroke={BRO_INK} strokeWidth={4} />
        <line x1={-28} y1={-96} x2={28} y2={-96} stroke={BRO_INK} strokeWidth={4} />

        {/* Arched luxury front door */}
        <path d="M -34 116 L -34 26 Q 0 -10 34 26 L 34 116 Z" fill="#92400E" stroke={BRO_INK} strokeWidth={6} />
        <circle cx={18} cy={72} r={6} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={2.5} />

        {/* Glowing warm windows */}
        {[-88, 88].map((wx, i) => (
          <g key={`hw-${i}`}>
            <rect x={wx - 28} y={-2} width={56} height={60} rx={8} fill="#FEF08A" stroke={BRO_INK} strokeWidth={5.5} />
            <line x1={wx} y1={-2} x2={wx} y2={58} stroke={BRO_INK} strokeWidth={4} />
            <line x1={wx - 28} y1={28} x2={wx + 28} y2={28} stroke={BRO_INK} strokeWidth={4} />
          </g>
        ))}

        {/* Sold / Golden "$" sign badge in front yard */}
        <g transform="translate(-142, 42) rotate(-12)">
          <rect x={-38} y={-22} width={76} height={44} rx={8} fill={BRO_GREEN} stroke={BRO_INK} strokeWidth={5} />
          <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={20} fontWeight={900} fill={BRO_INK}>
            PAID!
          </text>
        </g>
      </g>
    </g>
  );
};

/* ============================================================================
 * 3. MILLIONAIRE HEART PROP (Beat 3 — plump cartoon heart + gold shades + crown)
 * ============================================================================ */
export const MillionaireHeartProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  crownDropProgress?: number; // 0..1
}> = ({ x, y, scale = 1, frame, crownDropProgress = 1 }) => {
  const uid = safeId(useId());
  const hGrad = `mh-g-${uid}`;
  const beat = 1 + Math.pow(Math.max(0, Math.sin(frame * 0.24)), 4) * 0.1;
  const crownDrop = (1 - clamp(crownDropProgress, 0, 1)) * -210;
  const glintPos = -110 + ((frame * 0.05 - Math.floor(frame * 0.05)) * 220);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={hGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF758F" />
          <stop offset="48%" stopColor="#FF2E54" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
      </defs>

      {/* Expanding golden wealth rings */}
      {[0, 1].map((ri) => {
        const p = (frame * 0.025 + ri * 0.5) % 1;
        return (
          <circle
            key={`wr-${ri}`}
            cx={0}
            cy={10}
            r={165 + p * 175}
            fill="none"
            stroke={BRO_GOLD}
            strokeWidth={7 * (1 - p) + 1.5}
            opacity={(1 - p) * 0.65}
          />
        );
      })}

      {/* Main heartbeat squash-stretch group */}
      <g transform={`scale(${beat.toFixed(3)}, ${(2 - beat).toFixed(3)})`}>
        {/* Heavy drop shadow */}
        <path
          d="M 0 186 C -210 66 -265 -112 -140 -174 C -68 -208 -18 -164 0 -116 C 18 -164 68 -208 140 -174 C 265 -112 210 66 0 186 Z"
          fill={BRO_INK}
          transform="translate(10, 12)"
          opacity={0.72}
        />
        {/* Plump cartoon red heart */}
        <path
          d="M 0 186 C -210 66 -265 -112 -140 -174 C -68 -208 -18 -164 0 -116 C 18 -164 68 -208 140 -174 C 265 -112 210 66 0 186 Z"
          fill={`url(#${hGrad})`}
          stroke={BRO_INK}
          strokeWidth={9}
          strokeLinejoin="round"
        />
        {/* Glossy specular crescent */}
        <path d="M -164 -102 Q -146 -156 -82 -148" fill="none" stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" opacity={0.55} />
        <circle cx={-180} cy={-48} r={11} fill="#FFFFFF" opacity={0.55} />

        {/* Cool reflective gold-rimmed sunglasses */}
        <g transform="translate(0, -24)">
          <line x1={-168} y1={-16} x2={168} y2={-16} stroke={BRO_GOLD} strokeWidth={12} strokeLinecap="round" />
          {[-76, 76].map((lx, i) => (
            <g key={`sg-${i}`} transform={`translate(${lx}, 0)`}>
              <path d="M -62 -24 L 62 -24 Q 68 48 0 54 Q -68 48 -62 -24 Z" fill="#0F172A" stroke={BRO_GOLD} strokeWidth={10} strokeLinejoin="round" />
              {/* Diagonal lens glint */}
              <polygon
                points={`${Math.max(-52, Math.min(28, glintPos * 0.4 - 16))},-20 ${Math.max(-36, Math.min(44, glintPos * 0.4 + 4))},-20 ${Math.max(-52, Math.min(20, glintPos * 0.4 - 32))},44 ${Math.max(-58, Math.min(8, glintPos * 0.4 - 44))},44`}
                fill="#FFFFFF"
                opacity={0.48}
              />
              <path d="M -62 -24 L 62 -24 Q 68 48 0 54 Q -68 48 -62 -24 Z" fill="none" stroke={BRO_INK} strokeWidth={4} />
            </g>
          ))}
        </g>

        {/* Confident millionaire smirk */}
        <path d="M -42 84 Q 0 116 48 76" fill="none" stroke={BRO_INK} strokeWidth={10} strokeLinecap="round" />
      </g>

      {/* Tilted miniature royal gold crown dropping in */}
      <g transform={`translate(76, ${(-182 + crownDrop).toFixed(1)}) rotate(18)`}>
        <path
          d="M -76 34 L -94 -48 L -38 -6 L 0 -64 L 38 -6 L 94 -48 L 76 34 Z"
          fill={BRO_GOLD}
          stroke={BRO_INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <rect x={-76} y={24} width={152} height={24} rx={8} fill="#F59E0B" stroke={BRO_INK} strokeWidth={6} />
        <circle cx={0} cy={-6} r={12} fill={BRO_CYAN} stroke={BRO_INK} strokeWidth={4} />
        <circle cx={-46} cy={4} r={9} fill={BRO_CORAL} stroke={BRO_INK} strokeWidth={3.5} />
        <circle cx={46} cy={4} r={9} fill={BRO_GREEN} stroke={BRO_INK} strokeWidth={3.5} />
      </g>
    </g>
  );
};

/* ============================================================================
 * 4. PARTY CUP + 50% OFF RUBBER STAMP + DAMAGED GOODS (Beat 4 Liver gag)
 * ============================================================================ */
export const PartyCupDiscountProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  stampFrame?: number;
  hazardFrame?: number;
}> = ({ x, y, scale = 1, frame, stampFrame = 999, hazardFrame = 999 }) => {
  const sway = Math.sin(frame * 0.16) * 6;
  const stampPop = frame < stampFrame ? 0 : popOvershoot(frame, stampFrame, 7);
  const hazPop = frame < hazardFrame ? 0 : popOvershoot(frame, hazardFrame, 8);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* Floating sloshing crimson party cup */}
      <g transform={`rotate(${(10 + sway).toFixed(1)})`}>
        {/* Curly striped straw */}
        <path d="M 14 -68 L 42 -175 Q 68 -210 102 -178 Q 124 -152 88 -134" fill="none" stroke="#F472B6" strokeWidth={18} strokeLinecap="round" />
        <path d="M 14 -68 L 42 -175 Q 68 -210 102 -178 Q 124 -152 88 -134" fill="none" stroke={BRO_INK} strokeWidth={4} strokeDasharray="16 14" strokeLinecap="round" />
        {/* Cup body */}
        <polygon points="-78,-68 78,-68 54,110 -54,110" fill="#EF4444" stroke={BRO_INK} strokeWidth={7} strokeLinejoin="round" />
        {/* Iconic white party cup ridges */}
        <line x1={-66} y1={-12} x2={66} y2={-12} stroke="#FFFFFF" strokeWidth={7} opacity={0.55} />
        <line x1={-60} y1={42} x2={60} y2={42} stroke="#FFFFFF" strokeWidth={5} opacity={0.45} />
        {/* Foamy bubbly rim */}
        <ellipse cx={0} cy={-68} rx={82} ry={22} fill="#FEF08A" stroke={BRO_INK} strokeWidth={7} />
        {[-38, -8, 22, 46].map((bx, i) => (
          <circle
            key={`fb-${i}`}
            cx={bx}
            cy={-78 - Math.abs(Math.sin(frame * 0.14 + i)) * 22}
            r={12 + (i % 2) * 6}
            fill="#FFFFFF"
            stroke={BRO_INK}
            strokeWidth={4}
          />
        ))}
      </g>

      {/* Heavy slanted red rubber 50% OFF stamp */}
      {stampPop > 0.01 ? (
        <g transform={`translate(-18, 24) rotate(-14) scale(${stampPop.toFixed(3)})`}>
          <rect x={-215} y={-76} width={430} height={152} rx={18} fill="#FFFFFF" stroke="#DC2626" strokeWidth={13} />
          <rect x={-196} y={-58} width={392} height={116} rx={10} fill="none" stroke="#DC2626" strokeWidth={5} strokeDasharray="18 8" />
          <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, Anton, sans-serif" fontSize={78} fontWeight={900} fill="#DC2626">
            50% OFF
          </text>
        </g>
      ) : null}

      {/* Yellow/black hazard tag: DAMAGED GOODS */}
      {hazPop > 0.01 ? (
        <g transform={`translate(20, 165) rotate(6) scale(${hazPop.toFixed(3)})`}>
          <rect x={-192} y={-36} width={384} height={72} rx={12} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={7} />
          <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={36} fontWeight={900} fill={BRO_INK} letterSpacing="0.03em">
            DAMAGED GOODS
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 5. SMOKING LUNGS GAG PROP (Beat 5 — ZERO GORE! Puffy cloud lungs + smoke + USED + crash)
 * ============================================================================ */
export const SmokingLungsGagProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  usedTagFrame?: number;
  crashFrame?: number;
}> = ({ x, y, scale = 1, frame, usedTagFrame = 20, crashFrame = 50 }) => {
  const uid = safeId(useId());
  const lungGrad = `sl-g-${uid}`;
  // Rhythmic comical coughing inflate/deflate pulse
  const cough = 1 + Math.sin(frame * 0.28) * 0.06;
  const tagPop = frame < usedTagFrame ? 0 : popOvershoot(frame, usedTagFrame, 9);
  const tagSway = Math.sin((frame - usedTagFrame) * 0.14) * 7;
  const crashProg = frame < crashFrame ? 0 : clamp((frame - crashFrame) / 14, 0, 1);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={lungGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="60%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
      </defs>

      {/* Stylized rising layered dark-grey cartoon smoke clouds (zero gore!) */}
      {Array.from({ length: 7 }).map((_, i) => {
        const p = (frame * 0.022 + i * 0.14) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const sx = side * (72 + p * 84) + Math.sin(frame * 0.08 + i * 1.9) * 26;
        const sy = -110 - p * 270;
        const r = 42 + p * 46;
        return (
          <g key={`sm-${i}`} transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`} opacity={(1 - p * 0.85) * 0.92}>
            <circle cx={0} cy={0} r={r} fill={i % 2 === 0 ? "#475569" : "#64748B"} stroke={BRO_INK} strokeWidth={5} />
            <circle cx={-r * 0.25} cy={-r * 0.24} r={r * 0.42} fill="#CBD5E1" opacity={0.32} />
          </g>
        );
      })}

      {/* Twin puffy cloud-shaped stylized cartoon lungs (cute icon silhouette!) */}
      <g transform={`scale(${cough.toFixed(3)}, ${(2 - cough).toFixed(3)})`}>
        {/* Cute smooth rounded windpipe fork */}
        <path d="M -18 -182 L 18 -182 L 18 -96 Q 60 -86 92 -56 L 72 -32 Q 40 -60 0 -64 Q -40 -60 -72 -32 L -92 -56 Q -60 -86 -18 -96 Z" fill="#CBD5E1" stroke={BRO_INK} strokeWidth={7} strokeLinejoin="round" />
        {/* Left & Right cloud-puff lobes */}
        {[-1, 1].map((s) => (
          <g key={`lg-${s}`} transform={`translate(${s * 124}, 24) scale(${s}, 1)`}>
            <path
              d="M -28 -118 C 36 -140 120 -96 122 2 C 134 94 74 146 0 132 C -76 144 -102 74 -78 -14 C -74 -74 -58 -108 -28 -118 Z"
              fill={`url(#${lungGrad})`}
              stroke={BRO_INK}
              strokeWidth={8}
              strokeLinejoin="round"
            />
            {/* Soft puffy comic highlight */}
            <path d="M -18 -88 Q 48 -92 66 -32" fill="none" stroke="#E2E8F0" strokeWidth={12} strokeLinecap="round" opacity={0.45} />
            {/* Cute X-coughing cartoon eyes on each lung puff */}
            <g transform="translate(18, 12)">
              <path d="M -18 -10 L -2 6 M -2 -10 L -18 6" stroke={BRO_INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M 16 -10 L 32 6 M 32 -10 L 16 6" stroke={BRO_INK} strokeWidth={6} strokeLinecap="round" />
              <ellipse cx={7} cy={30} rx={12} ry={8} fill="#1E293B" />
            </g>
          </g>
        ))}
      </g>

      {/* Swinging bright yellow USED hanging price tag */}
      {tagPop > 0.01 ? (
        <g transform={`translate(-14, 122) rotate(${tagSway.toFixed(1)}) scale(${tagPop.toFixed(3)})`}>
          <line x1={-32} y1={-56} x2={-98} y2={26} stroke={BRO_CREAM} strokeWidth={6} strokeLinecap="round" />
          <path d="M -108 -8 L 108 -8 L 108 86 L -108 86 L -132 39 Z" fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={7} strokeLinejoin="round" />
          <circle cx={-102} cy={39} r={10} fill={BRO_INK} stroke={BRO_CREAM} strokeWidth={3} />
          <text x={8} y={42} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, Anton, sans-serif" fontSize={54} fontWeight={900} fill={BRO_INK}>
            USED
          </text>
        </g>
      ) : null}

      {/* Jagged neon-red stock crash arrow slicing down */}
      {crashProg > 0.01 ? (
        <g>
          <polyline
            points="-265,-165 -115,-85 -55,-125 65,12 125,-28 245,148"
            fill="none"
            stroke={BRO_INK}
            strokeWidth={32}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={760}
            strokeDashoffset={(760 * (1 - crashProg)).toFixed(1)}
          />
          <polyline
            points="-265,-165 -115,-85 -55,-125 65,12 125,-28 245,148"
            fill="none"
            stroke={BRO_CORAL}
            strokeWidth={20}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={760}
            strokeDashoffset={(760 * (1 - crashProg)).toFixed(1)}
          />
          {crashProg > 0.72 ? (
            <polygon points="200,156 278,196 270,108" fill={BRO_CORAL} stroke={BRO_INK} strokeWidth={7} strokeLinejoin="round" />
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 6. COBWEB BRAIN COLLECTOR BOX PROP (Beat 6 — Mint in Box + cobweb + cute spider)
 * ============================================================================ */
export const CobwebBrainBoxProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  spiderProgress?: number; // 0..1 rappel down
  sealFrame?: number;
}> = ({ x, y, scale = 1, frame, spiderProgress = 0, sealFrame = 999 }) => {
  const uid = safeId(useId());
  const brainGrad = `cb-bg-${uid}`;
  const glassClip = `cb-gc-${uid}`;
  const sealPop = frame < sealFrame ? 0 : popOvershoot(frame, sealFrame, 9);
  const glareX = -260 + ((frame * 0.032 - Math.floor(frame * 0.032)) * 780);
  const spiderY = -195 + clamp(spiderProgress, 0, 1) * 265 + Math.sin(frame * 0.14) * 8;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={brainGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="50%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#DB2777" />
        </linearGradient>
        <clipPath id={glassClip}>
          <rect x={-196} y={-110} width={392} height={310} rx={24} />
        </clipPath>
      </defs>

      {/* Outer toy blister packaging cardboard backing */}
      <rect x={-232} y={-258} width={476} height={518} rx={30} fill={BRO_INK} transform="translate(10, 12)" opacity={0.76} />
      <rect x={-238} y={-266} width={476} height={518} rx={30} fill="#F8FAFC" stroke={BRO_INK} strokeWidth={8} />

      {/* Retail peg hanger punch hole */}
      <rect x={-46} y={-246} width={92} height={24} rx={12} fill="#2E2118" stroke={BRO_INK} strokeWidth={5} />

      {/* Red-gold Collector Edition header */}
      <rect x={-216} y={-208} width={432} height={74} rx={16} fill="#DC2626" stroke={BRO_INK} strokeWidth={6} />
      <text x={0} y={-172} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={31} fontWeight={900} fill={BRO_GOLD} letterSpacing="0.04em">
        COLLECTOR EDITION
      </text>

      {/* Velvet inner display tray */}
      <rect x={-196} y={-110} width={392} height={310} rx={24} fill="#312E81" stroke={BRO_INK} strokeWidth={6} />

      {/* Cute vibrant bubblegum-pink cartoon squiggle brain (100% toy-cute, zero gore!) */}
      <g transform="translate(0, 44)">
        <ellipse cx={0} cy={92} rx={118} ry={18} fill={BRO_INK} opacity={0.42} />
        <path
          d="M -112 24 C -144 -14 -128 -78 -76 -84 C -68 -132 0 -142 20 -106 C 68 -136 132 -98 118 -40 C 156 -4 134 68 82 72 C 58 106 -16 106 -36 74 C -88 94 -128 66 -112 24 Z"
          fill={`url(#${brainGrad})`}
          stroke={BRO_INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        {/* Clean cartoon squiggle coils */}
        <path d="M -78 -36 Q -42 -66 -16 -32 Q -38 2 -68 -4" fill="none" stroke={BRO_INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M 18 -64 Q 58 -76 74 -34 Q 42 -12 18 -34" fill="none" stroke={BRO_INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M -46 34 Q 0 6 44 38 Q 22 68 -24 58" fill="none" stroke={BRO_INK} strokeWidth={6} strokeLinecap="round" />
        {/* Tiny cute sparkling highlight */}
        <ellipse cx={-56} cy={-64} rx={22} ry={10} fill="#FFFFFF" opacity={0.62} transform="rotate(-24 -56 -64)" />
        {/* Tiny happy pristine badge sparkle */}
        <circle cx={68} cy={-56} r={10} fill="#FFFFFF" opacity={0.78} />
      </g>

      {/* Glossy transparent plastic dome glare sweep */}
      <g clipPath={`url(#${glassClip})`}>
        <polygon
          points={`${glareX - 55},-125 ${glareX + 25},-125 ${glareX - 75},215 ${glareX - 155},215`}
          fill="#FFFFFF"
          opacity={0.28}
        />
      </g>

      {/* Detailed silk cartoon cobweb across top corners */}
      <g transform="translate(-194, -108)" opacity={0.9}>
        {[0, 0.25, 0.5, 0.78, 1.05, 1.35].map((a, i) => (
          <line key={`ws-${i}`} x1={0} y1={0} x2={(Math.cos(a) * 145).toFixed(1)} y2={(Math.sin(a) * 145).toFixed(1)} stroke="#F8FAFC" strokeWidth={3.5} />
        ))}
        {[46, 86, 126].map((r, i) => (
          <path key={`wr-${i}`} d={`M ${r} 0 Q ${(r * 0.68).toFixed(1)} ${(r * 0.34).toFixed(1)} ${(r * 0.55).toFixed(1)} ${(r * 0.64).toFixed(1)} Q ${(r * 0.24).toFixed(1)} ${(r * 0.85).toFixed(1)} 0 ${r}`} fill="none" stroke="#F8FAFC" strokeWidth={2.8} />
        ))}
      </g>

      {/* Cute tiny cartoon spider rappelling smoothly down a silk thread inside the glass rim */}
      {spiderProgress > 0.02 ? (
        <g transform={`translate(116, ${spiderY.toFixed(1)})`}>
          <line x1={0} y1={-110 - spiderY} x2={0} y2={-16} stroke="#F8FAFC" strokeWidth={3.2} />
          {/* 6 little wiggly legs */}
          {[-1, 1].map((s) =>
            [-12, 0, 12].map((ly, li) => (
              <path
                key={`sp-${s}-${li}`}
                d={`M ${s * 14} ${ly * 0.5} Q ${s * 30} ${ly - 8} ${s * 38} ${ly + 10 + Math.sin(frame * 0.35 + li) * 3}`}
                fill="none"
                stroke={BRO_INK}
                strokeWidth={4.5}
                strokeLinecap="round"
              />
            ))
          )}
          <circle cx={0} cy={0} r={20} fill={BRO_INK} stroke="#F8FAFC" strokeWidth={2.5} />
          {/* Cute big friendly cartoon eyes */}
          <circle cx={-6} cy={-2} r={5.5} fill="#FFFFFF" />
          <circle cx={6} cy={-2} r={5.5} fill="#FFFFFF" />
          <circle cx={-5} cy={-2} r={2.4} fill={BRO_INK} />
          <circle cx={7} cy={-2} r={2.4} fill={BRO_INK} />
        </g>
      ) : null}

      {/* Mint green collector seal: NEVER USED — MINT IN BOX */}
      {sealPop > 0.01 ? (
        <g transform={`translate(16, 198) rotate(-4) scale(${sealPop.toFixed(3)})`}>
          <rect x={-196} y={-40} width={392} height={80} rx={16} fill={BRO_GREEN} stroke={BRO_INK} strokeWidth={7} />
          <text x={0} y={-10} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={30} fontWeight={900} fill={BRO_INK}>
            NEVER USED
          </text>
          <text x={0} y={20} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={20} fontWeight={900} fill="#064E3B" letterSpacing="0.06em">
            MINT IN BOX
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 7. GOLDEN MARROW BONE PROP (Beat 7 Re-hook — $23M vault centerpiece!)
 * ============================================================================ */
export const GoldenMarrowBoneProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
}> = ({ x, y, scale = 1, frame }) => {
  const uid = safeId(useId());
  const bg = `gb-g-${uid}`;
  const bob = Math.sin(frame * 0.12) * 10;
  const tilt = -14 + Math.sin(frame * 0.08) * 3.5;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${(y + bob).toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="35%" stopColor="#FFD84D" />
          <stop offset="72%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Concentric golden shockwave rings */}
      {[0, 1].map((i) => {
        const p = (frame * 0.03 + i * 0.5) % 1;
        return (
          <circle key={`gr-${i}`} cx={0} cy={0} r={140 + p * 210} fill="none" stroke={BRO_GOLD} strokeWidth={8 * (1 - p) + 1.5} opacity={(1 - p) * 0.72} />
        );
      })}

      {/* Massive gleaming comic-book golden bone */}
      <g transform={`rotate(${tilt.toFixed(2)})`}>
        {/* Heavy dark outline silhouette shadow */}
        <path
          d="M -180 -44 C -244 -116 -308 -12 -240 24 C -292 96 -208 148 -164 68 L 164 68 C 208 148 292 96 240 24 C 308 -12 244 -116 180 -44 Z"
          fill={BRO_INK}
          transform="translate(10, 14)"
          opacity={0.78}
        />
        <path
          d="M -180 -44 C -244 -116 -308 -12 -240 24 C -292 96 -208 148 -164 68 L 164 68 C 208 148 292 96 240 24 C 308 -12 244 -116 180 -44 Z"
          fill={`url(#${bg})`}
          stroke={BRO_INK}
          strokeWidth={10}
          strokeLinejoin="round"
        />
        {/* Gleaming white-gold top ridge */}
        <rect x={-165} y={-24} width={330} height={24} rx={12} fill="#FFFBEB" opacity={0.68} />
        {/* Vault core glowing marrow bar */}
        <rect x={-96} y={8} width={192} height={22} rx={11} fill="#F97316" opacity={0.55 + Math.sin(frame * 0.25) * 0.2} />
      </g>

      {/* Orbiting 4-point diamond star sparkles */}
      {[0, 1, 2, 3].map((s) => {
        const ang = (frame * 0.045) + (s * Math.PI) * 0.5;
        const sx = Math.cos(ang) * 265;
        const sy = Math.sin(ang) * 145;
        const sc = 0.72 + Math.sin(frame * 0.2 + s * 1.4) * 0.28;
        return (
          <path
            key={`bs-${s}`}
            d="M 0 -28 L 8 -8 L 28 0 L 8 8 L 0 28 L -8 8 L -28 0 L -8 -8 Z"
            transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) scale(${sc.toFixed(2)})`}
            fill="#FFFBEB"
            stroke={BRO_INK}
            strokeWidth={3.5}
          />
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 8. SPINNING NEON DNA HELIX PROP (Beat 8 — 560px tall 3D-illusion rotating helix)
 * ============================================================================ */
export const SpinningNeonDnaProp: React.FC<{
  x: number;
  y: number;
  height?: number;
  frame: number;
}> = ({ x, y, height = 560, frame }) => {
  const rungs = 13;
  const halfH = height * 0.5;
  const ampX = 148;
  const speed = frame * 0.095;

  const nodes = Array.from({ length: rungs }).map((_, i) => {
    const t = i / (rungs - 1);
    const py = -halfH + t * height;
    const phase = t * Math.PI * 3.1 + speed;
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);
    const x1 = sinP * ampX;
    const x2 = -sinP * ampX;
    const frontIsA = cosP >= 0;
    return { i, py, x1, x2, cosP, frontIsA };
  });

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}>
      {/* Ambient glowing helix spine halo */}
      <ellipse cx={0} cy={0} rx={195} ry={halfH * 0.92} fill={BRO_CYAN} opacity={0.14} />

      {/* Back-layer nodes + rungs (depth sorted cleanly!) */}
      {nodes.map((n) => {
        const depthScale = 0.78 + Math.abs(n.cosP) * 0.36;
        const barCol = n.i % 2 === 0 ? BRO_CYAN : BRO_GOLD;
        return (
          <g key={`dn-${n.i}`}>
            <line
              x1={n.x1.toFixed(1)}
              y1={n.py.toFixed(1)}
              x2={n.x2.toFixed(1)}
              y2={n.py.toFixed(1)}
              stroke={BRO_INK}
              strokeWidth={18}
              strokeLinecap="round"
            />
            <line
              x1={n.x1.toFixed(1)}
              y1={n.py.toFixed(1)}
              x2={n.x2.toFixed(1)}
              y2={n.py.toFixed(1)}
              stroke={barCol}
              strokeWidth={10}
              strokeLinecap="round"
            />
            {n.frontIsA ? (
              <>
                <circle cx={n.x2.toFixed(1)} cy={n.py.toFixed(1)} r={20 * depthScale} fill="#F59E0B" stroke={BRO_INK} strokeWidth={5.5} />
                <circle cx={n.x1.toFixed(1)} cy={n.py.toFixed(1)} r={24 * depthScale} fill={BRO_CYAN} stroke={BRO_INK} strokeWidth={6} />
                <circle cx={(n.x1 - 7).toFixed(1)} cy={(n.py - 7).toFixed(1)} r={7 * depthScale} fill="#FFFFFF" opacity={0.75} />
              </>
            ) : (
              <>
                <circle cx={n.x1.toFixed(1)} cy={n.py.toFixed(1)} r={20 * depthScale} fill="#0891B2" stroke={BRO_INK} strokeWidth={5.5} />
                <circle cx={n.x2.toFixed(1)} cy={n.py.toFixed(1)} r={24 * depthScale} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={6} />
                <circle cx={(n.x2 - 7).toFixed(1)} cy={(n.py - 7).toFixed(1)} r={7 * depthScale} fill="#FFFFFF" opacity={0.75} />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

/* ============================================================================
 * 9. AUCTION PADDLES PROP (Beat 10 — ₹1 CR bro discount vs ₹10 CR)
 * ============================================================================ */
export const AuctionPaddlesProp: React.FC<{
  frame: number;
  leftEnterFrame: number;
  rightEnterFrame: number;
}> = ({ frame, leftEnterFrame, rightEnterFrame }) => {
  const leftPop = frame < leftEnterFrame ? 0 : popOvershoot(frame, leftEnterFrame, 9);
  const rightPop = frame < rightEnterFrame ? 0 : popOvershoot(frame, rightEnterFrame, 9);
  const bobL = Math.sin(frame * 0.16) * 8;
  const bobR = Math.sin(frame * 0.19 + 1.4) * 10;

  return (
    <g>
      {leftPop > 0.01 ? (
        <g transform={`translate(305, ${(690 + bobL).toFixed(1)}) rotate(-12) scale(${leftPop.toFixed(3)})`}>
          {/* Wooden handle */}
          <rect x={-16} y={96} width={32} height={148} rx={10} fill="#92400E" stroke={BRO_INK} strokeWidth={6} />
          {/* Emerald-gold paddle */}
          <circle cx={0} cy={0} r={118} fill="#10B981" stroke={BRO_INK} strokeWidth={8} />
          <circle cx={0} cy={0} r={99} fill="none" stroke={BRO_GOLD} strokeWidth={5} strokeDasharray="16 8" />
          <text x={0} y={-10} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={48} fontWeight={900} fill="#FFFFFF">
            ₹1 CR
          </text>
          <rect x={-108} y={22} width={216} height={34} rx={17} fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={4} />
          <text x={0} y={40} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={12.5} fontWeight={900} fill={BRO_INK} letterSpacing="0.02em">
            (BRO DISCOUNT)
          </text>
        </g>
      ) : null}

      {rightPop > 0.01 ? (
        <g transform={`translate(775, ${(635 + bobR).toFixed(1)}) rotate(12) scale(${rightPop.toFixed(3)})`}>
          <rect x={-16} y={104} width={32} height={164} rx={10} fill="#78350F" stroke={BRO_INK} strokeWidth={6} />
          <circle cx={0} cy={0} r={126} fill="#E11D48" stroke={BRO_INK} strokeWidth={8} />
          <circle cx={0} cy={0} r={108} fill="none" stroke={BRO_GOLD} strokeWidth={5.5} strokeDasharray="18 8" />
          <text x={0} y={2} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={45} fontWeight={900} fill={BRO_GOLD}>
            ₹10 CR
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 10. GIANT $45,000,000 RECEIPT PROP (Exact itemized sum === $45,000,000!)
 * ============================================================================ */
export interface ReceiptLineItem {
  label: string;
  amount: number;
  display: string;
  tag?: string;
}

export const RECEIPT_LINE_ITEMS: readonly ReceiptLineItem[] = [
  { label: "KIDNEY", amount: 262_000, display: "$262,000" },
  { label: "HEART", amount: 1_000_000, display: "$1,000,000" },
  { label: "LIVER (50% OFF)", amount: 275_000, display: "$275,000" },
  { label: "LUNGS (USED)", amount: 0, display: "$0" },
  { label: "BRAIN (MINT)", amount: 0, display: "$0" },
  { label: "BONE MARROW", amount: 23_000_000, display: "$23,000,000" },
  { label: "DNA", amount: 10_000_000, display: "$10,000,000" },
  { label: "SKIN, BLOOD & MISC", amount: 10_463_000, display: "$10,463,000" },
];

export function computeReceiptTotal(): number {
  return RECEIPT_LINE_ITEMS.reduce((acc, item) => acc + item.amount, 0);
}

export const GiantReceipt45MProp: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  unrollProgress?: number; // 0..1
  stampFrame?: number;
}> = ({ x, y, scale = 1, frame, unrollProgress = 1, stampFrame = 20 }) => {
  const uid = safeId(useId());
  const clipId = `rc-c-${uid}`;
  const w = 560;
  const h = 716;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const revH = Math.max(40, clamp(unrollProgress, 0, 1) * (h + 24));
  const stampPop = frame < stampFrame ? 0 : popOvershoot(frame, stampFrame, 8);

  // Serrated zigzag top/bottom thermal receipt path
  const zigPts: string[] = [`M ${-hw} ${-hh + 14}`];
  for (let i = 0; i <= 18; i++) {
    zigPts.push(`L ${(-hw + (i / 18) * w).toFixed(1)} ${-hh + (i % 2 === 0 ? 14 : 0)}`);
  }
  zigPts.push(`L ${hw} ${hh - 14}`);
  for (let i = 18; i >= 0; i--) {
    zigPts.push(`L ${(-hw + (i / 18) * w).toFixed(1)} ${hh - (i % 2 === 0 ? 14 : 0)}`);
  }
  zigPts.push("Z");
  const receiptPath = zigPts.join(" ");

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      <defs>
        <clipPath id={clipId}>
          <rect x={-hw - 20} y={-hh - 20} width={w + 40} height={revH + 20} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <path d={receiptPath} fill={BRO_INK} transform="translate(10, 12)" opacity={0.72} />
        <path d={receiptPath} fill="#FFFDF5" stroke={BRO_INK} strokeWidth={7} strokeLinejoin="round" />

        {/* Receipt header */}
        <text x={0} y={-hh + 62} textAnchor="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={36} fontWeight={900} fill={BRO_INK} letterSpacing="0.04em">
          BRO-MART VALUATION
        </text>
        <line x1={-hw + 32} y1={-hh + 88} x2={hw - 32} y2={-hh + 88} stroke={BRO_INK} strokeWidth={4} strokeDasharray="12 8" />

        {/* 8 Exact mathematically-verified itemized lines */}
        {RECEIPT_LINE_ITEMS.map((item, idx) => {
          const ly = -hh + 132 + idx * 44;
          const isZero = item.amount === 0;
          const isBig = item.amount >= 10_000_000;
          return (
            <g key={`rl-${idx}`}>
              <text
                x={-hw + 34}
                y={ly}
                textAnchor="start"
                fontFamily="JetBrainsMono, ArchivoBlack, monospace"
                fontSize={22}
                fontWeight={900}
                fill={isZero ? "#64748B" : BRO_INK}
              >
                {item.label}
              </text>
              <text
                x={hw - 34}
                y={ly}
                textAnchor="end"
                fontFamily="JetBrainsMono, ArchivoBlack, monospace"
                fontSize={23}
                fontWeight={900}
                fill={isZero ? BRO_CORAL : isBig ? "#065F46" : BRO_INK}
              >
                {item.display}
              </text>
            </g>
          );
        })}

        <line x1={-hw + 32} y1={hh - 216} x2={hw - 32} y2={hh - 216} stroke={BRO_INK} strokeWidth={5} />
        <text x={-hw + 34} y={hh - 178} textAnchor="start" fontFamily="ArchivoBlack, sans-serif" fontSize={26} fontWeight={900} fill="#64748B">
          TOTAL DUE
        </text>
        <text x={hw - 34} y={hh - 178} textAnchor="end" fontFamily="ArchivoBlack, sans-serif" fontSize={28} fontWeight={900} fill={BRO_INK}>
          $45,000,000
        </text>
      </g>

      {/* Blazing Gold GRAND SLAM Stamp sitting cleanly below line 8! */}
      {stampPop > 0.01 ? (
        <g transform={`translate(0, ${hh - 88}) rotate(-4) scale(${stampPop.toFixed(3)})`}>
          <rect x={-268} y={-68} width={536} height={136} rx={22} fill={BRO_INK} transform="translate(6, 8)" />
          <rect x={-268} y={-68} width={536} height={136} rx={22} fill={BRO_GOLD} stroke={BRO_CORAL} strokeWidth={10} />
          <text x={0} y={-22} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, sans-serif" fontSize={28} fontWeight={900} fill={BRO_CORAL} letterSpacing="0.1em">
            TOTAL
          </text>
          <text x={0} y={24} textAnchor="middle" dominantBaseline="middle" fontFamily="ArchivoBlack, Anton, sans-serif" fontSize={64} fontWeight={900} fill={BRO_INK}>
            $45,000,000
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 11. SHARE ARROW CALLOUT PROP (Beat 13 — curved x=580..900 strictly <= 910!)
 * ============================================================================ */
export const ShareArrowCalloutProp: React.FC<{
  frame: number;
  enterFrame?: number;
}> = ({ frame, enterFrame = 10 }) => {
  const pop = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 10);
  if (pop <= 0.01) return null;
  const bounce = Math.sin((frame - enterFrame) * 0.25) * 10;

  return (
    <g transform={`translate(${bounce.toFixed(1)}, 0) opacity(${clamp(pop, 0, 1).toFixed(2)})`}>
      {/* Thick bold dark-outlined curved arrow pointing rightward toward Share rail (strictly <= x=900) */}
      <path
        d="M 595 458 Q 745 450 860 545"
        fill="none"
        stroke={BRO_INK}
        strokeWidth={34}
        strokeLinecap="round"
      />
      <path
        d="M 595 458 Q 745 450 860 545"
        fill="none"
        stroke={BRO_GOLD}
        strokeWidth={20}
        strokeLinecap="round"
      />
      {/* Animated pulsing inner chevron light streaks */}
      <path
        d="M 595 458 Q 745 450 860 545"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray="24 38"
        strokeDashoffset={(-frame * 6).toFixed(1)}
        opacity={0.85}
      />
      {/* Bold cartoon arrowhead locked at x <= 900 pointing right-down toward Share button */}
      <polygon
        points="822,556 894,578 872,504"
        fill={BRO_GOLD}
        stroke={BRO_INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
    </g>
  );
};
