import React, { useEffect, useId, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { loadStudioFonts } from "../../theme/palettes";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import {
  DoctorDoomCast,
  LokiCameoCast,
  StarkSolutionsTonyCast,
  SteveRogersCast,
  ThorCast,
} from "./DoomsdayExplainedCast";

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

export const DOOMSDAY_EXPLAINED_THUMB_SAFE_ZONE = {
  xMin: 1620,
  yMin: 900,
} as const;

export const DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT = "GOD EMPEROR";

export interface DoomsdayExplainedThumbProps {
  variant?: "stark_split" | "god_emperor";
}

/* ============================================================================
 * REUSABLE VOLUMETRIC FLAME PLUME (BLURRED BLOOM + TEARDROP CORE + WHITE HEART)
 * ============================================================================ */

const VolumetricFlameCluster: React.FC<{
  cx: number;
  baseY: number;
  scale?: number;
  uid: string;
  keyId: string;
  tiltDeg?: number;
}> = ({ cx, baseY, scale = 1, uid, keyId, tiltDeg = 0 }) => (
  <g transform={`translate(${cx} ${baseY}) rotate(${tiltDeg}) scale(${scale})`} key={keyId}>
    {/* Soft ambient orange firelight glow */}
    <ellipse cx={0} cy={-95} rx={125} ry={130} fill="#FF6B1A" opacity={0.34} filter={`url(#ft-glow-${uid})`} />
    {/* Outer sculpted orange-red flame tongues */}
    <path
      d="M -68 18 C -88 -58 -48 -128 -26 -178 C -14 -128 -6 -160 8 -232 C 28 -164 52 -136 56 -96 C 68 -130 82 -144 76 -92 C 94 -34 78 22 46 28 Q 0 38 -46 28 Z"
      fill={`url(#ft-flame-o-${uid})`}
    />
    {/* Mid golden flame layer */}
    <path
      d="M -42 16 C -52 -42 -26 -88 -8 -144 C 4 -98 20 -122 24 -168 C 36 -112 52 -78 44 -26 C 40 2 24 18 0 20 Q -26 18 -42 16 Z"
      fill={`url(#ft-flame-y-${uid})`}
    />
    {/* White-hot combustion core */}
    <path
      d="M -20 12 C -22 -24 -8 -58 4 -88 C 16 -56 26 -28 18 10 Q 0 18 -20 12 Z"
      fill="#FFFCE0"
      opacity={0.94}
    />
  </g>
);

/* ============================================================================
 * VARIANT A (DEFAULT): 3.3M-VIEW "broken" STYLE SPLIT-FACE DOOM OVER BURNING CASTLE
 * - Zero sunburst stripes, zero flat boxes, zero watermark
 * - Soft-3D rounded Doom hood + half-iron-mask (emerald laser eye flare) /
 *   half-scarred unmasked Tony Stark face catching warm firelight bounce
 * - Rich depth-of-field blurred burning Latverian fortress + volumetric smoke + embers
 * - Bold rounded lowercase white "stark?" hook + thin curved hand-drawn arrow
 * ============================================================================ */

const StarkSplitBurningCastleThumb: React.FC = () => {
  const uid = sanitizeId(useId());

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        {/* Rich twilight indigo-purple -> fiery amber-orange horizon sky */}
        <linearGradient id={`st-sky-${uid}`} x1="0%" y1="0%" x2="22%" y2="100%">
          <stop offset="0%" stopColor="#0D0A24" />
          <stop offset="34%" stopColor="#2A1647" />
          <stop offset="64%" stopColor="#6E2448" />
          <stop offset="86%" stopColor="#D9531E" />
          <stop offset="100%" stopColor="#FF9F2E" />
        </linearGradient>
        <radialGradient id={`st-fire-horizon-${uid}`} cx="68%" cy="62%" r="48%">
          <stop offset="0%" stopColor="#FFE17D" stopOpacity={0.82} />
          <stop offset="34%" stopColor="#FF6B1A" stopOpacity={0.56} />
          <stop offset="72%" stopColor="#7C1D1D" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#1B1033" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`st-fire-left-${uid}`} cx="14%" cy="76%" r="36%">
          <stop offset="0%" stopColor="#FF9D2E" stopOpacity={0.65} />
          <stop offset="50%" stopColor="#C2410C" stopOpacity={0.25} />
          <stop offset="100%" stopColor="#0D0A24" stopOpacity={0} />
        </radialGradient>

        {/* Flame gradients */}
        <linearGradient id={`ft-flame-o-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FFF7B2" />
          <stop offset="28%" stopColor="#FFAE2B" />
          <stop offset="68%" stopColor="#EA4314" />
          <stop offset="100%" stopColor="#8F1818" stopOpacity={0.78} />
        </linearGradient>
        <linearGradient id={`ft-flame-y-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="48%" stopColor="#FFE56B" />
          <stop offset="100%" stopColor="#FF881B" />
        </linearGradient>

        {/* Soft depth-of-field & glow filters */}
        <filter id={`ft-glow-${uid}`} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="24" />
        </filter>
        <filter id={`st-dof-${uid}`} x="-12%" y="-12%" width="124%" height="124%">
          <feGaussianBlur stdDeviation="1.3" />
        </filter>
        <filter id={`st-smoke-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="30" />
        </filter>
        <filter id={`st-eye-bloom-${uid}`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id={`st-eye-core-${uid}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="4.5" />
        </filter>
        <filter id={`st-soft-shadow-${uid}`} x="-18%" y="-18%" width="136%" height="136%">
          <feGaussianBlur stdDeviation="14" />
        </filter>

        {/* Sculpted soft-3D Doom Hood & Cloak gradients */}
        <linearGradient id={`st-hood-${uid}`} x1="8%" y1="4%" x2="94%" y2="86%">
          <stop offset="0%" stopColor="#3B6E52" />
          <stop offset="32%" stopColor="#265038" />
          <stop offset="68%" stopColor="#1A3A28" />
          <stop offset="100%" stopColor="#11281B" />
        </linearGradient>
        <linearGradient id={`st-hood-rim-r-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFD27A" stopOpacity={0.95} />
          <stop offset="55%" stopColor="#FF8524" stopOpacity={0.8} />
          <stop offset="100%" stopColor="#9A3412" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id={`st-hood-rim-l-${uid}`} x1="0%" y1="0%" x2="100%" y2="80%">
          <stop offset="0%" stopColor="#7DA0C4" stopOpacity={0.62} />
          <stop offset="65%" stopColor="#3E5C50" stopOpacity={0.22} />
          <stop offset="100%" stopColor="#11281B" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`st-cloak-${uid}`} x1="12%" y1="0%" x2="92%" y2="100%">
          <stop offset="0%" stopColor="#2F5E44" />
          <stop offset="46%" stopColor="#1E412D" />
          <stop offset="100%" stopColor="#0C1C14" />
        </linearGradient>

        {/* Tactile Gold Clasp */}
        <radialGradient id={`st-gold-${uid}`} cx="34%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="36%" stopColor="#E6B242" />
          <stop offset="76%" stopColor="#9E6A16" />
          <stop offset="100%" stopColor="#4A2E07" />
        </radialGradient>

        {/* Sculpted Brushed-Steel Left Half-Mask */}
        <linearGradient id={`st-steel-${uid}`} x1="0%" y1="0%" x2="100%" y2="90%">
          <stop offset="0%" stopColor="#DCE4EE" />
          <stop offset="28%" stopColor="#98A6B5" />
          <stop offset="68%" stopColor="#5D6978" />
          <stop offset="100%" stopColor="#2E3642" />
        </linearGradient>
        <linearGradient id={`st-steel-side-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1E252E" stopOpacity={0.68} />
          <stop offset="40%" stopColor="#9FB0C2" stopOpacity={0.14} />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.28} />
        </linearGradient>

        {/* Soft-3D Subsurface-Shaded Right Scarred Tony-Doom Face */}
        <radialGradient id={`st-skin-${uid}`} cx="58%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#F5BD92" />
          <stop offset="42%" stopColor="#D6875B" />
          <stop offset="78%" stopColor="#9B5035" />
          <stop offset="100%" stopColor="#542419" />
        </radialGradient>
        <radialGradient id={`st-scar-glow-${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="#7A1822" stopOpacity={0.78} />
          <stop offset="55%" stopColor="#9E2A2B" stopOpacity={0.5} />
          <stop offset="100%" stopColor="#C2410C" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`st-emerald-glow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D1FAE5" stopOpacity={1} />
          <stop offset="32%" stopColor="#34FF78" stopOpacity={0.9} />
          <stop offset="68%" stopColor="#059669" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#059669" stopOpacity={0} />
        </radialGradient>

        {/* Clipped face oval for inner shading & scar blending */}
        <clipPath id={`st-face-clip-${uid}`}>
          <path d="M -212 -140 C -222 -305 222 -305 212 -140 L 204 72 C 194 185 110 248 0 264 C -110 248 -194 185 -204 72 Z" />
        </clipPath>
        <clipPath id={`st-left-mask-clip-${uid}`}>
          <path d="M -230 -320 L 2 -320 L -14 -92 L 16 -44 L -10 88 L 10 144 L -6 290 L -230 290 Z" />
        </clipPath>
        <clipPath id={`st-right-skin-clip-${uid}`}>
          <path d="M 2 -320 L 240 -320 L 240 290 L -6 290 L 10 144 L -10 88 L 16 -44 L -14 -92 Z" />
        </clipPath>

        {/* Soft bottom vignette to keep YouTube duration corner quiet */}
        <linearGradient id={`st-br-vig-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="45%" stopColor="#090710" stopOpacity={0} />
          <stop offset="100%" stopColor="#090710" stopOpacity={0.78} />
        </linearGradient>
      </defs>

      {/* ==================== 1. TWILIGHT SKY & ATMOSPHERIC FIRE GLOW ==================== */}
      <rect width={1920} height={1080} fill={`url(#st-sky-${uid})`} />
      <rect width={1920} height={1080} fill={`url(#st-fire-horizon-${uid})`} />
      <rect width={1920} height={1080} fill={`url(#st-fire-left-${uid})`} />

      {/* Subtle distant stars in upper indigo sky */}
      {Array.from({ length: 28 }).map((_, i) => {
        const sx = (i * 197 + 61) % 1880;
        const sy = (i * 89 + 29) % 410;
        return (
          <circle
            key={`star-${i}`}
            cx={sx}
            cy={sy}
            r={1.1 + (i % 3) * 0.8}
            fill="#EDE9FE"
            opacity={0.25 + (i % 4) * 0.14}
          />
        );
      })}

      {/* Faint emerald multiverse crack far top-left */}
      <g opacity={0.48} filter={`url(#st-eye-core-${uid})`}>
        <path
          d="M 160 -20 L 210 110 L 175 190 L 235 305 M 210 110 L 270 155"
          fill="none"
          stroke="#34D399"
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>

      {/* Soft distant smoky twilight clouds */}
      <g filter={`url(#st-smoke-${uid})`} opacity={0.45}>
        <ellipse cx={260} cy={290} rx={360} ry={110} fill="#3B255E" />
        <ellipse cx={1260} cy={380} rx={440} ry={130} fill="#4C224A" />
        <ellipse cx={1540} cy={560} rx={380} ry={145} fill="#2A1728" />
        <ellipse cx={960} cy={590} rx={320} ry={115} fill="#3A1C2A" />
      </g>

      {/* ==================== 2. SOFT-DOF BURNING LATVERIAN FORTRESS ==================== */}
      <g filter={`url(#st-dof-${uid})`}>
        {/* Distant shadowy mountain ridges */}
        <path
          d="M -40 760 L 160 560 L 380 650 L 960 590 L 1220 500 L 1480 600 L 1760 470 L 1960 610 L 1960 1100 L -40 1100 Z"
          fill="#1D122A"
          opacity={0.78}
        />

        {/* LEFT burning wall & small guard tower behind Doom's left shoulder */}
        <g>
          <rect x={-20} y={640} width={340} height={460} fill="#3E303C" />
          <path d="M 40 640 L 120 490 L 200 640 Z" fill="#2A1C29" />
          {[0, 46, 92, 138, 184, 230].map((bx) => (
            <rect key={`lb-${bx}`} x={bx} y={618} width={28} height={32} fill="#4A3A48" />
          ))}
          <rect x={95} y={710} width={44} height={82} rx={22} fill="#FFAE2B" />
          <rect x={215} y={725} width={34} height={68} rx={17} fill="#FF7B1A" />
          <VolumetricFlameCluster cx={120} baseY={655} scale={0.86} uid={uid} keyId="lf1" tiltDeg={-8} />
          <VolumetricFlameCluster cx={238} baseY={680} scale={0.62} uid={uid} keyId="lf2" tiltDeg={10} />
        </g>

        {/* RIGHT iconic burning stone fortress (gabled keep towers + golden banners + roaring flames) */}
        <g>
          {/* Curtain wall */}
          <rect x={1080} y={690} width={860} height={410} fill="#5C4440" />
          {/* Warm orange fire-washed wall face */}
          <rect x={1080} y={690} width={860} height={410} fill="#FF8C2E" opacity={0.18} />
          {/* Subtle masonry stone texture blocks */}
          <g fill="#422E2D" opacity={0.44}>
            {[
              [1140, 740, 62, 24], [1230, 768, 52, 22], [1340, 735, 70, 26], [1480, 780, 64, 22],
              [1620, 745, 58, 24], [1740, 790, 72, 26], [1180, 845, 68, 24], [1390, 860, 56, 22],
              [1540, 875, 66, 24], [1790, 870, 58, 22],
            ].map(([mx, my, mw, mh], i) => (
              <rect key={`ms-${i}`} x={mx} y={my} width={mw} height={mh} rx={3} />
            ))}
          </g>

          {/* Left keep tower */}
          <rect x={1155} y={548} width={185} height={540} fill="#6E5047" />
          <polygon points="1132,548 1248,430 1364,548" fill="#2A1D2C" />
          {[1160, 1208, 1256, 1304].map((tx) => (
            <rect key={`t1b-${tx}`} x={tx} y={532} width={30} height={28} fill="#7B5B4F" />
          ))}
          <path d="M 1226 655 L 1226 610 Q 1248 584 1270 610 L 1270 655 Z" fill="#FFE066" />
          <path d="M 1226 655 L 1226 610 Q 1248 584 1270 610 L 1270 655 Z" fill="#FF6B1A" opacity={0.35} />
          {/* Tall forest-green Latverian war banner hanging on tower */}
          <polygon points="1220,710 1276,710 1276,845 1248,875 1220,845" fill="#18472F" stroke="#D9A842" strokeWidth={4} />

          {/* Main right keep tower */}
          <rect x={1520} y={505} width={255} height={585} fill="#684A42" />
          <rect x={1650} y={505} width={125} height={585} fill="#362426" opacity={0.58} />
          <polygon points="1488,505 1648,358 1808,505" fill="#231828" />
          {[1524, 1580, 1636, 1692, 1744].map((tx) => (
            <rect key={`t2b-${tx}`} x={tx} y={488} width={34} height={30} fill="#7D5A4E" />
          ))}
          {/* Twin blazing arched castle windows */}
          <path d="M 1572 628 L 1572 572 Q 1598 542 1624 572 L 1624 628 Z" fill="#FFF09A" />
          <path d="M 1666 628 L 1666 572 Q 1692 542 1718 572 L 1718 628 Z" fill="#FFAE2B" />
          {/* Hanging green & gold banner */}
          <polygon points="1614,705 1682,705 1682,855 1648,890 1614,855" fill="#143D28" stroke="#D9A842" strokeWidth={4.5} />
          {/* Heavy arched wooden castle gate */}
          <path d="M 1378 1090 L 1378 880 Q 1435 812 1492 880 L 1492 1090 Z" fill="#241514" />
          <path d="M 1396 1090 L 1396 890 Q 1435 836 1474 890 L 1474 1090 Z" fill="#FF7B1A" opacity={0.42} />

          {/* Roaring stylized layered flames engulfing the battlements */}
          <VolumetricFlameCluster cx={1145} baseY={692} scale={0.78} uid={uid} keyId="rf1" tiltDeg={-6} />
          <VolumetricFlameCluster cx={1252} baseY={565} scale={1.14} uid={uid} keyId="rf2" tiltDeg={4} />
          <VolumetricFlameCluster cx={1418} baseY={706} scale={1.26} uid={uid} keyId="rf3" tiltDeg={-5} />
          <VolumetricFlameCluster cx={1575} baseY={518} scale={1.08} uid={uid} keyId="rf4" tiltDeg={6} />
          <VolumetricFlameCluster cx={1708} baseY={534} scale={0.86} uid={uid} keyId="rf5" tiltDeg={10} />
          <VolumetricFlameCluster cx={1855} baseY={695} scale={0.74} uid={uid} keyId="rf6" tiltDeg={-8} />
        </g>

        {/* Billowing atmospheric fire-lit smoke curling above fortress */}
        <g filter={`url(#st-smoke-${uid})`} opacity={0.56}>
          <ellipse cx={1210} cy={435} rx={165} ry={78} fill="#593232" />
          <ellipse cx={1425} cy={495} rx={190} ry={95} fill="#3B252E" />
          <ellipse cx={1620} cy={325} rx={210} ry={92} fill="#2A1C2A" />
          <ellipse cx={1795} cy={465} rx={165} ry={85} fill="#201522" />
        </g>
      </g>

      {/* Dark quiet foreground ground silhouette (keeps bottom-right timestamp area clean) */}
      <rect x={0} y={965} width={1920} height={115} fill="#100B14" opacity={0.68} />
      <rect x={0} y={0} width={1920} height={1080} fill={`url(#st-br-vig-${uid})`} />

      {/* ==================== 3. HERO: SOFT-3D SPLIT-FACE DOCTOR DOOM ==================== */}
      <g transform="translate(690 610)">
        {/* Warm orange castle bounce shadow cast behind hood */}
        <ellipse
          cx={0}
          cy={-16}
          rx={405}
          ry={470}
          fill="#FF7B1A"
          opacity={0.28}
          filter={`url(#ft-glow-${uid})`}
        />

        {/* Broad sculpted green cloak & padded rounded shoulders anchoring bottom edge */}
        <path
          d="M -468 510 C -452 245 -352 130 -185 88 L 185 88 C 352 130 452 245 468 510 Z"
          fill={`url(#st-cloak-${uid})`}
          stroke="#0D1712"
          strokeWidth={11}
          strokeLinejoin="round"
        />
        {/* Soft draped fabric fold shadows */}
        <path
          d="M -295 168 Q -242 330 -268 505 M 295 168 Q 242 330 268 505 M -150 230 Q -120 380 -132 505 M 150 230 Q 120 380 132 505"
          fill="none"
          stroke="#09130E"
          strokeWidth={22}
          strokeLinecap="round"
          opacity={0.42}
        />
        {/* Warm fiery rim highlight along right shoulder edge */}
        <path
          d="M 192 94 C 344 136 440 245 456 492"
          fill="none"
          stroke={`url(#st-hood-rim-r-${uid})`}
          strokeWidth={14}
          strokeLinecap="round"
        />
        {/* Cool twilight sky rim along left shoulder edge */}
        <path
          d="M -192 94 C -344 136 -440 245 -456 492"
          fill="none"
          stroke={`url(#st-hood-rim-l-${uid})`}
          strokeWidth={12}
          strokeLinecap="round"
        />

        {/* Heavy armored collar band & draped antique-gold chain */}
        <path
          d="M -204 118 Q 0 218 204 118 L 218 225 Q 0 326 -218 225 Z"
          fill="#1B2229"
          stroke="#0C1116"
          strokeWidth={9}
        />
        <path
          d="M -195 210 Q 0 318 195 210"
          fill="none"
          stroke="#4A2E07"
          strokeWidth={34}
          strokeLinecap="round"
        />
        <path
          d="M -195 210 Q 0 318 195 210"
          fill="none"
          stroke="#D4A034"
          strokeWidth={20}
          strokeDasharray="30 14"
          strokeLinecap="round"
        />
        <path
          d="M -195 204 Q 0 310 195 204"
          fill="none"
          stroke="#FFF0A8"
          strokeWidth={6}
          strokeDasharray="24 20"
          strokeLinecap="round"
          opacity={0.78}
        />

        {/* Twin sculpted 3D antique-gold cloak clasps */}
        {[-212, 212].map((cx) => (
          <g key={`clasp-${cx}`} transform={`translate(${cx} 206)`}>
            <circle r={68} fill="#0D1510" opacity={0.48} transform="translate(0 10)" />
            <circle r={62} fill={`url(#st-gold-${uid})`} stroke="#2B1B05" strokeWidth={8} />
            <circle r={42} fill="none" stroke="#FFF0A8" strokeWidth={4} opacity={0.62} />
            <circle r={24} fill="#143D28" stroke="#6E4B10" strokeWidth={5} />
            <path d="M -26 -24 Q -6 -40 20 -30" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.58} />
          </g>
        ))}

        {/* Deep Rounded Sculpted Outer Hood (iconic chunky animated aesthetic!) */}
        <path
          d="M -312 162 C -364 -138 -314 -452 -8 -494 C 304 -452 364 -138 312 162 C 258 214 148 232 0 232 C -148 232 -258 214 -312 162 Z"
          fill={`url(#st-hood-${uid})`}
          stroke="#0C1711"
          strokeWidth={12}
          strokeLinejoin="round"
        />
        {/* Sculpted glowing orange fire rim along hood right peak & side */}
        <path
          d="M 12 -486 C 288 -446 350 -142 302 152"
          fill="none"
          stroke={`url(#st-hood-rim-r-${uid})`}
          strokeWidth={15}
          strokeLinecap="round"
        />
        {/* Soft cool twilight rim along hood left peak */}
        <path
          d="M -18 -486 C -288 -444 -348 -140 -302 150"
          fill="none"
          stroke={`url(#st-hood-rim-l-${uid})`}
          strokeWidth={11}
          strokeLinecap="round"
        />
        {/* Dark velvety recessed inner cowl cavity */}
        <path
          d="M -242 142 C -280 -106 -236 -372 0 -408 C 236 -372 280 -106 242 142 C 184 188 94 202 0 202 C -94 202 -184 188 -242 142 Z"
          fill="#0B1112"
          stroke="#09100E"
          strokeWidth={8}
        />
        {/* Soft inner emerald light spilling onto left hood lining */}
        <ellipse
          cx={-188}
          cy={-110}
          rx={62}
          ry={145}
          fill="#2EE59D"
          opacity={0.28}
          filter={`url(#ft-glow-${uid})`}
        />
        {/* Soft inner firelight spilling onto right hood lining */}
        <ellipse
          cx={192}
          cy={-96}
          rx={56}
          ry={145}
          fill="#FF9D2E"
          opacity={0.26}
          filter={`url(#ft-glow-${uid})`}
        />

        {/* Soft chin & hood-brow ambient occlusion inside cowl */}
        <g transform="translate(0 -66)">
          {/* ====== LEFT HALF: CRACKED BRUSHED-STEEL IRON MASK ====== */}
          <g clipPath={`url(#st-left-mask-clip-${uid})`}>
            <path
              d="M -212 -140 C -222 -305 222 -305 212 -140 L 204 72 C 194 185 110 248 0 264 C -110 248 -194 185 -204 72 Z"
              fill={`url(#st-steel-${uid})`}
              stroke="#12171F"
              strokeWidth={10}
            />
            {/* Brushed specular vertical sheen across iron cheek */}
            <path
              d="M -212 -140 C -222 -305 222 -305 212 -140 L 204 72 C 194 185 110 248 0 264 Z"
              fill={`url(#st-steel-side-${uid})`}
            />
            {/* Sculpted cheek bevel plane & brow crest */}
            <polygon points="-196,-116 -10,-72 -18,-30 -184,-64" fill="#3B4552" opacity={0.55} />
            <path d="M -190 -118 L -14 -76" stroke="#F1F5F9" strokeWidth={5} opacity={0.72} strokeLinecap="round" />
            <path d="M -168 38 L -126 118 M -144 26 L -102 106" stroke="#1E242D" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
            {/* Steel rivets */}
            <circle cx={-158} cy={-168} r={10} fill="#334155" stroke="#E2E8F0" strokeWidth={2.5} />
            <circle cx={-166} cy={142} r={9} fill="#334155" stroke="#CBD5E1" strokeWidth={2} />
            {/* Recessed iron mouth grille */}
            <polygon points="-108,82 14,82 10,206 -94,206" fill="#0B0F14" stroke="#1E252F" strokeWidth={8} />
            {[-78, -50, -22, 4].map((gx) => (
              <line key={`mg-${gx}`} x1={gx} y1={94} x2={gx * 0.92} y2={194} stroke="#8B99A8" strokeWidth={8} strokeLinecap="round" />
            ))}
            {/* Sharp recessed left eye socket */}
            <polygon
              points="-168,-58 -24,-28 -36,12 -156,-4"
              fill="#02140A"
              stroke="#121820"
              strokeWidth={9}
              strokeLinejoin="round"
            />
            {/* Soft green bounce light sweeping cheek below eye */}
            <ellipse cx={-92} cy={18} rx={96} ry={48} fill="#34FF78" opacity={0.28} filter={`url(#st-eye-bloom-${uid})`} />
            {/* Intense glowing emerald laser eye slit */}
            <polygon points="-146,-38 -42,-20 -48,-6 -140,-18" fill="#4ADE80" filter={`url(#st-eye-core-${uid})`} />
            <polygon points="-138,-32 -50,-17 -54,-9 -134,-20" fill="#ECFFF5" />
          </g>

          {/* ====== RIGHT HALF: SCARRED UNMASKED TONY STARK FACE ====== */}
          <g clipPath={`url(#st-right-skin-clip-${uid})`}>
            <path
              d="M -212 -140 C -222 -305 222 -305 212 -140 L 204 72 C 194 185 110 248 0 264 C -110 248 -194 185 -204 72 Z"
              fill={`url(#st-skin-${uid})`}
              stroke="#2D1510"
              strokeWidth={9}
            />
            {/* Organic soft warm crimson-orange burn / scar tissue across cheekbone & jaw */}
            <ellipse cx={72} cy={52} rx={98} ry={118} fill={`url(#st-scar-glow-${uid})`} />
            <path
              d="M 18 -134 Q 56 -96 42 -42 Q 72 -6 56 58 Q 88 106 66 178"
              fill="none"
              stroke="#7A1822"
              strokeWidth={24}
              strokeLinecap="round"
              opacity={0.48}
            />
            <path
              d="M 24 -128 Q 58 -92 44 -40 Q 74 -4 58 58 Q 86 104 66 168"
              fill="none"
              stroke="#B53336"
              strokeWidth={9}
              strokeLinecap="round"
              opacity={0.68}
            />
            <path
              d="M 54 -18 Q 92 22 118 8 M 74 44 Q 112 68 144 48 M 36 104 Q 76 124 98 112"
              fill="none"
              stroke="#6E1920"
              strokeWidth={5.5}
              strokeLinecap="round"
              opacity={0.62}
            />
            {/* Warm orange firelight rim glow along right cheek & jaw */}
            <path
              d="M 204 -86 L 198 68 C 186 168 122 226 32 252"
              fill="none"
              stroke="#FFB060"
              strokeWidth={10}
              opacity={0.65}
              strokeLinecap="round"
            />
            {/* Swept dark hair tucked naturally under hood brim */}
            <path
              d="M -18 -278 C 102 -282 228 -244 218 -102 C 184 -150 132 -184 72 -172 C 42 -166 14 -174 -12 -184 Z"
              fill="#1E1412"
            />
            <path d="M 38 -204 Q 112 -228 188 -178" fill="none" stroke="#5E463B" strokeWidth={8} strokeLinecap="round" opacity={0.68} />
            {/* Intense narrowed furrowed eyebrow */}
            <path
              d="M 14 -82 Q 86 -108 168 -80 L 160 -52 Q 86 -74 16 -52 Z"
              fill="#231614"
              stroke="#120A08"
              strokeWidth={4}
              strokeLinejoin="round"
            />
            {/* Expressive fierce sculpted human eye with sclera, iris, catchlight */}
            <path
              d="M 24 -22 Q 92 -66 162 -24 Q 94 24 24 -22 Z"
              fill="#F8FAFC"
              stroke="#1C100E"
              strokeWidth={8}
              strokeLinejoin="round"
            />
            <circle cx={90} cy={-22} r={26} fill="#3F2418" />
            <circle cx={90} cy={-22} r={13} fill="#0F0908" />
            <circle cx={78} cy={-32} r={7.5} fill="#FFFFFF" />
            <circle cx={102} cy={-12} r={3.5} fill="#FFCC99" opacity={0.75} />
            {/* Sculpted nose bridge */}
            <path d="M 4 -24 L 22 44 L 4 62" fill="none" stroke="#5A281D" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 16 -12 L 26 36" fill="none" stroke="#FFD6AE" strokeWidth={4} strokeLinecap="round" opacity={0.55} />
            {/* Trimmed dark Stark mustache & goatee + grim mouth */}
            <path d="M 0 112 Q 48 100 94 120 L 88 136 Q 48 122 0 130 Z" fill="#1E1412" />
            <path d="M 2 146 Q 42 138 78 148" fill="none" stroke="#2D1210" strokeWidth={8} strokeLinecap="round" />
            <path d="M 0 176 C 32 178 62 192 78 232 L 2 256 Z" fill="#1C1210" />
            {/* Subtle warm lower lip shadow */}
            <path d="M 10 162 Q 36 170 60 162" fill="none" stroke="#B55C48" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
          </g>

          {/* ====== JAGGED CRACKED SEAM DIVIDING IRON MASK FROM SKIN ====== */}
          <path
            d="M 2 -278 L -14 -92 L 16 -44 L -10 88 L 10 144 L -6 264"
            fill="none"
            stroke="#0F1419"
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -2 -276 L -18 -92 L 11 -44 L -14 88 L 5 144 L -10 262"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth={4.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.85}
          />
          {/* Subtle drop shadow from hood brow across top of forehead */}
          <path
            d="M -236 -124 C -222 -305 222 -305 236 -124 L 222 -224 C 138 -368 -138 -368 -222 -224 Z"
            fill="#070B0C"
            opacity={0.56}
          />

          {/* ====== BLAZING NEON-EMERALD ANAMORPHIC LASER EYE FLARE (kept cleanly on masked half!) ====== */}
          <g transform="translate(-108 -20)">
            <ellipse cx={-12} cy={0} rx={118} ry={66} fill={`url(#st-emerald-glow-${uid})`} filter={`url(#st-eye-bloom-${uid})`} opacity={0.78} />
            <ellipse cx={-18} cy={0} rx={138} ry={14} fill="#34FF78" opacity={0.62} filter={`url(#st-eye-core-${uid})`} />
            <ellipse cx={-8} cy={0} rx={72} ry={5.5} fill="#FFFFFF" opacity={0.96} />
          </g>
        </g>
      </g>

      {/* ==================== 4. FLOATING BOKEH EMBER SPARKS ==================== */}
      {[
        [1080, 620, 6, 0.85], [1160, 480, 4.5, 0.72], [1295, 360, 5.5, 0.78], [1480, 415, 7, 0.82],
        [1630, 290, 5, 0.65], [1740, 420, 6.5, 0.78], [1035, 390, 4.5, 0.62], [1190, 740, 5, 0.88],
        [240, 560, 5.5, 0.7], [340, 320, 4, 0.56], [1360, 595, 6, 0.8], [1515, 665, 5, 0.85],
        [980, 795, 6, 0.76], [1845, 540, 5, 0.6], [130, 420, 5, 0.68], [1085, 225, 4, 0.52],
      ].map(([ex, ey, er, op], idx) => (
        <g key={`emb-${idx}`} opacity={op}>
          <circle cx={ex} cy={ey} r={er * 2.4} fill="#FF9D2E" opacity={0.32} />
          <circle cx={ex} cy={ey} r={er} fill="#FFF2A6" />
        </g>
      ))}

      {/* ==================== 5. ICONIC 1-WORD HOOK ("stark?") + CURVED WHITE ARROW ==================== */}
      <g>
        <text
          x={1450}
          y={278}
          textAnchor="middle"
          fontFamily="Poppins, Montserrat, Inter, 'Arial Black', sans-serif"
          fontSize={214}
          fontWeight={800}
          letterSpacing={-5}
          fill="#090714"
          opacity={0.48}
          filter={`url(#st-soft-shadow-${uid})`}
          transform="translate(0 12)"
        >
          {DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT}
        </text>
        <text
          x={1450}
          y={278}
          textAnchor="middle"
          fontFamily="Poppins, Montserrat, Inter, 'Arial Black', sans-serif"
          fontSize={214}
          fontWeight={800}
          letterSpacing={-5}
          fill="#FFFFFF"
        >
          {DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT}
        </text>

        {/* Smooth tapered hand-drawn curved white arrow pointing to Tony's scarred right eye/cheek */}
        <path
          d="M 1250 326 C 1175 432 1085 496 972 528"
          fill="none"
          stroke="#090714"
          strokeWidth={18}
          strokeLinecap="round"
          opacity={0.4}
          transform="translate(0 6)"
        />
        <path
          d="M 1250 326 C 1175 432 1085 496 972 528"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={12}
          strokeLinecap="round"
        />
        <path
          d="M 1016 486 L 964 530 L 1030 546"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
};

/* ============================================================================
 * VARIANT B: "GOD EMPEROR" ENSEMBLE LINEUP OVER FRACTURED BATTLEWORLD EARTH
 * (A/B variant matching the second uploaded reference style!)
 * ============================================================================ */

const GodEmperorLineupThumb: React.FC = () => {
  const uid = sanitizeId(useId());

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      <defs>
        <radialGradient id={`ge-bg-${uid}`} cx="50%" cy="46%" r="64%">
          <stop offset="0%" stopColor="#14532D" />
          <stop offset="48%" stopColor="#072818" />
          <stop offset="100%" stopColor="#030A08" />
        </radialGradient>
        <radialGradient id={`ge-orb-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#4ADE80" stopOpacity={0.92} />
          <stop offset="70%" stopColor="#10B981" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
        </radialGradient>
        <filter id={`ge-glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id={`ge-botvig-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="68%" stopColor="#020706" stopOpacity={0} />
          <stop offset="100%" stopColor="#020706" stopOpacity={0.62} />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#ge-bg-${uid})`} />

      {/* Massive glowing Battleworld planet behind Doom */}
      <g opacity={0.86}>
        <NoirPlanetEarth
          variant="battleworld"
          cx={960}
          cy={355}
          radius={520}
          frame={18}
          fractureProgress={0.85}
          energyPulse={0.6}
          rotationSpeed={0}
        />
      </g>

      {/* Crackling emerald lightning arcs framing left and right */}
      <g filter={`url(#ge-glow-${uid})`} opacity={0.78}>
        <path d="M 110 -40 L 185 180 L 125 320 L 210 540 M 1790 -40 L 1715 190 L 1780 340 L 1690 560" fill="none" stroke="#22C55E" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M 110 -40 L 185 180 L 125 320 L 210 540 M 1790 -40 L 1715 190 L 1780 340 L 1690 560" fill="none" stroke="#D1FAE5" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />

      {/* Horizontal Ensemble Cast Lineup (depth ordered outer -> center, zero face overlaps) */}
      <LokiCameoCast frame={18} x={180} y={845} scale={1.48} alive={true} />
      <SteveRogersCast frame={18} x={535} y={805} scale={1.12} variant="gladiator" />
      <ThorCast frame={18} x={1385} y={805} scale={1.12} pose="wrench" odinforce={true} />
      <StarkSolutionsTonyCast frame={18} x={1720} y={805} scale={1.12} eyesOpen={1} visorGlint={false} />
      <DoctorDoomCast frame={18} x={960} y={735} scale={1.34} mode="god_emperor" pose="blast" eyeFlare={1.55} />

      {/* Blazing green energy orb hovering cleanly beside Doom's shoulder (zero mask overlap!) */}
      <g transform="translate(682 702)">
        <circle r={116} fill={`url(#ge-orb-${uid})`} filter={`url(#ge-glow-${uid})`} />
        <circle r={34} fill="#FFFFFF" opacity={0.95} />
        <ellipse rx={78} ry={18} fill="none" stroke="#A7F3D0" strokeWidth={5} transform="rotate(-18)" />
        <ellipse rx={70} ry={16} fill="none" stroke="#4ADE80" strokeWidth={4} transform="rotate(24)" />
      </g>

      <rect width={1920} height={1080} fill={`url(#ge-botvig-${uid})`} />

      {/* Bold tilted top-center "GOD EMPEROR" headline */}
      <g transform="translate(960 172) rotate(-3)">
        <text
          x={0}
          y={10}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
          fontSize={164}
          fontWeight={900}
          letterSpacing={4}
          fill="#030706"
          stroke="#030706"
          strokeWidth={36}
          strokeLinejoin="round"
        >
          GOD EMPEROR
        </text>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
          fontSize={164}
          fontWeight={900}
          letterSpacing={4}
          fill="#FFFFFF"
          stroke="#050809"
          strokeWidth={18}
          strokeLinejoin="round"
        >
          GOD EMPEROR
        </text>
        <text
          x={0}
          y={0}
          textAnchor="middle"
          fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
          fontSize={164}
          fontWeight={900}
          letterSpacing={4}
          fill="#FFFFFF"
        >
          GOD EMPEROR
        </text>
      </g>
    </svg>
  );
};

/**
 * High-CTR 1920x1080 coded YouTube Thumbnail for "Avengers: Doomsday Explained".
 * Defaults to `god_emperor` (chosen 5-hero ensemble lineup over Battleworld Earth),
 * with optional `stark_split` A/B variant.
 * Zero watermarks, clear bottom-right duration safe corner (x >= 1620, y >= 900),
 * 100% pure-code deterministic SVG with useId() scoping.
 */
export const DoomsdayExplainedThumb: React.FC<DoomsdayExplainedThumbProps> = ({
  variant = "god_emperor",
}) => {
  const [fontHandle] = useState(() => delayRender("Load DoomsdayExplainedThumb studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090F", overflow: "hidden" }}>
      {variant === "stark_split" ? <StarkSplitBurningCastleThumb /> : <GodEmperorLineupThumb />}
    </AbsoluteFill>
  );
};

export const DoomsdayExplainedGodEmperorThumb: React.FC = () => (
  <DoomsdayExplainedThumb variant="god_emperor" />
);

/**
 * Matching 9:16 Vertical Reels / Shorts Cover (1080x1920, 1f) for "Avengers: Doomsday Explained":
 * - Stacked GOD EMPEROR ensemble framed safely inside Instagram's 3:4 center grid crop (y = 240..1680)
 * - Fractured emerald Battleworld Earth behind + crackling neon-green lightning borders
 * - God Emperor Doom hero center + glowing green orb + flanking Loki, Steve, Thor & Tony
 * - Zero watermarks, 100% pure-code SVG with useId() scoping
 */
export const DoomsdayExplainedCoverVertical: React.FC = () => {
  const uid = sanitizeId(useId());
  const [fontHandle] = useState(() => delayRender("Load DoomsdayExplainedCoverVertical studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#030A08", overflow: "hidden" }}>
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <radialGradient id={`gev-bg-${uid}`} cx="50%" cy="46%" r="64%">
            <stop offset="0%" stopColor="#14532D" />
            <stop offset="52%" stopColor="#072818" />
            <stop offset="100%" stopColor="#020806" />
          </radialGradient>
          <radialGradient id={`gev-orb-${uid}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="32%" stopColor="#4ADE80" stopOpacity={0.95} />
            <stop offset="70%" stopColor="#10B981" stopOpacity={0.36} />
            <stop offset="100%" stopColor="#10B981" stopOpacity={0} />
          </radialGradient>
          <filter id={`gev-glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
          <linearGradient id={`gev-bot-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="76%" stopColor="#020706" stopOpacity={0} />
            <stop offset="100%" stopColor="#020706" stopOpacity={0.82} />
          </linearGradient>
        </defs>

        <rect width={1080} height={1920} fill={`url(#gev-bg-${uid})`} />

        {/* Glowing fractured Battleworld Earth filling upper/mid backdrop */}
        <g opacity={0.86}>
          <NoirPlanetEarth
            variant="battleworld"
            cx={540}
            cy={740}
            radius={430}
            frame={18}
            fractureProgress={0.9}
            energyPulse={0.62}
            rotationSpeed={0}
          />
        </g>

        {/* Jagged neon-green lightning bolts framing left & right edges */}
        <g filter={`url(#gev-glow-${uid})`} opacity={0.82}>
          <path
            d="M 55 120 L 118 420 L 66 640 L 135 980 M 1025 140 L 962 430 L 1018 665 L 948 1000"
            fill="none"
            stroke="#22C55E"
            strokeWidth={18}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <path
          d="M 55 120 L 118 420 L 66 640 L 135 980 M 1025 140 L 962 430 L 1018 665 L 948 1000"
          fill="none"
          stroke="#D1FAE5"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hero Upper Tier: God Emperor Doom centered with blazing green orb beside shoulder */}
        <DoctorDoomCast frame={18} x={540} y={1020} scale={1.18} mode="god_emperor" pose="blast" eyeFlare={1.6} />
        <g transform="translate(278 965)">
          <circle r={112} fill={`url(#gev-orb-${uid})`} filter={`url(#gev-glow-${uid})`} />
          <circle r={32} fill="#FFFFFF" opacity={0.96} />
          <ellipse rx={76} ry={18} fill="none" stroke="#A7F3D0" strokeWidth={5} transform="rotate(-18)" />
          <ellipse rx={68} ry={16} fill="none" stroke="#4ADE80" strokeWidth={4} transform="rotate(24)" />
        </g>

        {/* Ensemble Lower Tier (all 4 allies crisp, readable, zero face overlap, inside IG 3:4 crop!) */}
        <LokiCameoCast frame={18} x={150} y={1450} scale={1.08} alive={true} />
        <SteveRogersCast frame={18} x={410} y={1445} scale={0.86} variant="gladiator" />
        <ThorCast frame={18} x={675} y={1445} scale={0.86} pose="wrench" odinforce={true} />
        <StarkSolutionsTonyCast frame={18} x={930} y={1445} scale={0.86} eyesOpen={1} visorGlint={false} />

        <rect width={1080} height={1920} fill={`url(#gev-bot-${uid})`} />

        {/* Stacked bold tilted "GOD / EMPEROR" headline cleanly inside IG 3:4 grid safe zone (y >= 285) */}
        <g transform="translate(540 420) rotate(-3)">
          {[
            { sw: 36, f: "#030706", dy: 10 },
            { sw: 18, f: "#050809", dy: 0 },
            { sw: 0, f: "#FFFFFF", dy: 0 },
          ].map((l, idx) => (
            <g key={idx}>
              <text
                x={0}
                y={-52 + l.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={138}
                fontWeight={900}
                letterSpacing={4}
                fill={l.f}
                stroke={l.sw > 0 ? l.f : undefined}
                strokeWidth={l.sw > 0 ? l.sw : undefined}
                strokeLinejoin="round"
              >
                GOD
              </text>
              <text
                x={0}
                y={82 + l.dy}
                textAnchor="middle"
                fontFamily="ArchivoBlack, Anton, Impact, 'Arial Black', sans-serif"
                fontSize={132}
                fontWeight={900}
                letterSpacing={3}
                fill={l.sw === 0 ? "#4ADE80" : l.f}
                stroke={l.sw > 0 ? l.f : undefined}
                strokeWidth={l.sw > 0 ? l.sw : undefined}
                strokeLinejoin="round"
              >
                EMPEROR
              </text>
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
