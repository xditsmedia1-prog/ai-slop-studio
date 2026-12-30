import React, { useId } from "react";
import { PaperCutoutGroup } from "../PaperCraftPrimitives";
import { WARM_INK } from "../puppetCraft";
import { TSB_CHARACTER_COLORS, tsbHash, tsbSanitizeId } from "./tsbTypes";

/* ============================================================================
 * tsbProps.tsx — Ultra-Detailed Pure-Code SVG Storytelling Hero Props
 * Inspired by IMG_2705 (steaming mug, creased Polaroid, poster) & IMG_2706
 * (handwritten napkin note). Zero basic placeholder rectangles!
 * ============================================================================ */

export interface YellowUmbrellaPropProps {
  x?: number;
  y?: number;
  scale?: number;
  tiltDeg?: number;
  frame?: number;
  dripping?: boolean;
  /** Flip horizontal handle direction */
  flipX?: boolean;
  showShadow?: boolean;
  /** "center" keeps dome near (0,0); "handle" locks the wooden J-handle grip exactly at (0,0)! */
  anchor?: "center" | "handle";
}

/** Signature canary-mustard umbrella with curved ribs, wood J-handle, sheen & falling droplets. */
export const YellowUmbrellaProp: React.FC<YellowUmbrellaPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  tiltDeg = 0,
  frame = 0,
  dripping = true,
  flipX = false,
  showShadow = true,
  anchor = "center",
}) => {
  const uid = tsbSanitizeId(useId());
  const canopyId = `yu-can-${uid}`;
  const U = TSB_CHARACTER_COLORS.umbrella;
  const sx = flipX ? -scale : scale;
  const sway = Math.sin(frame * 0.06) * 1.4;
  const anchorDy = anchor === "handle" ? -120 : 0;

  return (
    <g transform={`translate(${x} ${y}) rotate(${(tiltDeg + sway).toFixed(2)}) scale(${sx} ${scale}) translate(0 ${anchorDy})`}>
      <defs>
        <linearGradient id={canopyId} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor={U.lit} />
          <stop offset="48%" stopColor={U.top} />
          <stop offset="100%" stopColor={U.shade} />
        </linearGradient>
      </defs>
      <PaperCutoutGroup enableRim={true} enableShadow={showShadow} rimWidth={1.8} shadowDy={6}>
        {/* Brass shaft & curved J-handle */}
        <line x1={0} y1={-155} x2={0} y2={132} stroke={WARM_INK} strokeWidth={15} strokeLinecap="round" />
        <line x1={0} y1={-155} x2={0} y2={132} stroke="#8D7C69" strokeWidth={7} strokeLinecap="round" />
        <path
          d="M 0 132 C 0 166 42 166 42 134 C 42 122 33 118 28 124"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={18}
          strokeLinecap="round"
        />
        <path
          d="M 0 132 C 0 166 42 166 42 134 C 42 122 33 118 28 124"
          fill="none"
          stroke={U.handle}
          strokeWidth={10}
          strokeLinecap="round"
        />
        {/* Inner dark underside shadow */}
        <ellipse cx={0} cy={-30} rx={165} ry={24} fill={U.inner} stroke={WARM_INK} strokeWidth={4.5} />
        {/* Brass top ferrule */}
        <path
          d="M -6 -160 L 0 -184 L 6 -160 Z"
          fill="#E5C878"
          stroke={WARM_INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
        {/* Sculpted scalloped dome */}
        <path
          d="M -172 -26 C -162 -118 -88 -166 0 -166 C 88 -166 162 -118 172 -26 Q 128 -44 86 -24 Q 44 -44 0 -24 Q -44 -44 -86 -24 Q -128 -44 -172 -26 Z"
          fill={`url(#${canopyId})`}
          stroke={WARM_INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Rib panel seams */}
        <path
          d="M 0 -165 C -46 -134 -80 -86 -86 -24 M 0 -165 C 46 -134 80 -86 86 -24 M 0 -165 L 0 -24"
          fill="none"
          stroke={WARM_INK}
          strokeWidth={3.2}
          opacity={0.55}
        />
        {/* Curved wet specular gloss highlight */}
        <path
          d="M -126 -72 C -106 -116 -64 -144 -18 -150 C -50 -132 -84 -102 -102 -64 Z"
          fill="#FFF8DF"
          opacity={0.62}
        />
        <ellipse cx={-48} cy={-124} rx={18} ry={6} fill="#FFFFFF" opacity={0.48} transform="rotate(-28 -48 -124)" />
        {/* Side water beads clinging to canopy edge */}
        <circle cx={-166} cy={-26} r={4.2} fill="#CBE9FA" />
        <circle cx={166} cy={-24} r={4.5} fill="#CBE9FA" />
        <circle cx={-86} cy={-22} r={3.6} fill="#CBE9FA" />
        <circle cx={86} cy={-22} r={3.8} fill="#CBE9FA" />
      </PaperCutoutGroup>

      {/* Falling animated drips off umbrella tips */}
      {dripping &&
        [-168, -86, 86, 168].map((dx, i) => {
          const p = ((frame * 1.4 + i * 17) % 36) / 36;
          const dy = -18 + p * 110;
          return (
            <ellipse
              key={`ud-${i}`}
              cx={dx}
              cy={dy.toFixed(1)}
              rx={3.2}
              ry={7.5}
              fill="#D4EEFC"
              opacity={((1 - p) * 0.82).toFixed(2)}
            />
          );
        })}
    </g>
  );
};

export interface HotChocolateCupsPropProps {
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  twoCups?: boolean;
}

/** Steaming twin kraft-paper hot-chocolate cups (echo of IMG_2705's iconic hot-chocolate motif!). */
export const HotChocolateCupsProp: React.FC<HotChocolateCupsPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  frame = 0,
  twoCups = true,
}) => {
  const renderCup = (ox: number, oy: number, rot: number, ph: number) => (
    <g transform={`translate(${ox} ${oy}) rotate(${rot})`}>
      {/* Rising translucent animated steam ribbons */}
      {[-18, 2, 22].map((sx, i) => {
        const t = ((frame * 0.045 + ph + i * 0.33) % 1);
        const sy = -102 - t * 92;
        const wx = Math.sin(frame * 0.09 + i * 2 + ph * 4) * 9;
        return (
          <path
            key={`stm-${i}`}
            d={`M ${sx} ${sy + 48} Q ${sx + wx} ${sy + 24} ${sx - wx * 0.6} ${sy}`}
            fill="none"
            stroke="#FFF9EC"
            strokeWidth={6}
            strokeLinecap="round"
            opacity={((1 - t) * 0.56).toFixed(2)}
          />
        );
      })}
      {/* Tapered paper cup body */}
      <path
        d="M -46 -68 L -34 62 Q 0 70 34 62 L 46 -68 Z"
        fill="#F3EDE0"
        stroke={WARM_INK}
        strokeWidth={4.6}
        strokeLinejoin="round"
      />
      {/* Corrugated kraft sleeve */}
      <path
        d="M -42 -26 L -38 30 Q 0 37 38 30 L 42 -26 Q 0 -19 -42 -26 Z"
        fill="#C69467"
        stroke={WARM_INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
      {/* Tiny drawn heart on sleeve */}
      <path
        d="M 0 11 C -13 2 -14 -9 -5 -10 C -1 -10 0 -6 0 -6 C 0 -6 1 -10 5 -10 C 14 -9 13 2 0 11 Z"
        fill="#CC6A63"
      />
      {/* Lid rim & dome */}
      <rect x={-52} y={-82} width={104} height={16} rx={6} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={4.4} />
      <path
        d="M -46 -82 L -42 -95 Q 0 -100 42 -95 L 46 -82 Z"
        fill="#EDE6D8"
        stroke={WARM_INK}
        strokeWidth={4.2}
      />
      {/* Highlight strip */}
      <path d="M -30 -56 L -22 50" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.48} />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={1.8}>
        {twoCups ? (
          <>
            {renderCup(-56, 6, -5, 0)}
            {renderCup(56, 0, 4, 0.5)}
          </>
        ) : (
          renderCup(0, 0, 0, 0.2)
        )}
      </PaperCutoutGroup>
    </g>
  );
};

export interface BurntToastPlatePropProps {
  x?: number;
  y?: number;
  scale?: number;
  slideProgress?: number;
  frame?: number;
}

/** Ceramic café plate with toast lying FLAT in 3/4 perspective on the tabletop! */
export const BurntToastPlateProp: React.FC<BurntToastPlatePropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  slideProgress = 0,
  frame = 0,
}) => {
  const uid = tsbSanitizeId(useId());
  const goldId = `bt-g-${uid}`;
  const slideX = slideProgress * 135;
  const butterGlow = 0.8 + Math.sin(frame * 0.08) * 0.2;

  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5D38E" />
          <stop offset="100%" stopColor="#D69C4E" />
        </linearGradient>
      </defs>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={1.8}>
        {/* Ground contact shadow on oak tabletop */}
        <ellipse cx={0} cy={28} rx={228} ry={46} fill="#361E14" opacity={0.34} />
        {/* Flat oval ceramic plate lying cleanly in 3/4 table perspective */}
        <ellipse cx={0} cy={14} rx={220} ry={58} fill="#D9CFBD" stroke={WARM_INK} strokeWidth={5} />
        <ellipse cx={0} cy={7} rx={176} ry={42} fill="#F5EFE3" stroke={WARM_INK} strokeWidth={3.2} opacity={0.94} />

        {/* Flat isometric BURNT toast slice (left — Maya's crunchy half!) */}
        <g transform="translate(-88 0) rotate(-3)">
          {/* Thick crust side wall */}
          <path d="M -86 10 L -68 -16 L 66 -22 L 88 8 L 88 22 L -86 24 Z" fill="#321F18" stroke={WARM_INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Flat foreshortened top surface */}
          <polygon points="-86,10 -66,-24 64,-28 88,8" fill="#5D3D2F" stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
          <ellipse cx={-18} cy={-6} rx={30} ry={10} fill="#2D1C15" opacity={0.85} />
          <ellipse cx={30} cy={-12} rx={24} ry={8} fill="#271711" opacity={0.8} />
          <ellipse cx={10} cy={1} rx={20} ry={6} fill="#36211A" opacity={0.75} />
          <path
            d={`M -18 ${-34 - (frame % 26) * 1.4} Q -8 ${-56 - (frame % 26) * 1.4} -20 ${-74 - (frame % 26) * 1.4}`}
            fill="none"
            stroke="#DFD5CC"
            strokeWidth={4}
            strokeLinecap="round"
            opacity={(1 - (frame % 26) / 26) * 0.55}
          />
        </g>

        {/* Flat isometric GOLDEN buttered toast slice (slides smoothly toward Leo!) */}
        <g transform={`translate(${(86 + slideX).toFixed(1)} 4) rotate(${(2 + slideProgress * 3).toFixed(1)})`}>
          {/* Crust thickness edge */}
          <path d="M -86 10 L -68 -16 L 66 -22 L 88 8 L 88 22 L -86 24 Z" fill="#8C582A" stroke={WARM_INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* Flat golden top surface */}
          <polygon points="-86,10 -66,-24 64,-28 88,8" fill={`url(#${goldId})`} stroke={WARM_INK} strokeWidth={4.2} strokeLinejoin="round" />
          {/* Flat melting pat of butter */}
          <polygon points="-24,-10 18,-14 28,2 -14,6" fill="#FFF3B8" stroke="#CFA446" strokeWidth={2.5} strokeLinejoin="round" />
          <ellipse cx={4} cy={-2} rx={34} ry={9} fill="#F7DC79" opacity={0.55 * butterGlow} />
          <path
            d={`M 0 ${-34 - (frame % 28) * 1.2} Q 10 ${-54 - (frame % 28) * 1.2} -4 ${-74 - (frame % 28) * 1.2}`}
            fill="none"
            stroke="#FFE5A3"
            strokeWidth={4.5}
            strokeLinecap="round"
            opacity={(1 - (frame % 28) / 28) * 0.65}
          />
        </g>
        {[-124, -40, 28, 118, 92].map((cx, i) => (
          <circle key={`cr-${i}`} cx={cx} cy={28 + (i % 3) * 5} r={3.2 + (i % 2) * 1.5} fill={i < 2 ? "#4A2E23" : "#C98D46"} />
        ))}
      </PaperCutoutGroup>
    </g>
  );
};

export interface PhotoBoothStripPropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotateDeg?: number;
  /** Which year label prints on the bottom border */
  ageLabel?: string;
  /** Masking tape corners (IMG_2705 tactile style!) */
  showTape?: boolean;
  /** Optional tiny yellow sticky note taped onto bottom frame */
  withNote?: boolean;
}

/** 4-frame vertical cardstock photo-booth strip — Leo grins at lens, Maya stares at Leo! */
export const PhotoBoothStripProp: React.FC<PhotoBoothStripPropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotateDeg = 0,
  ageLabel = "AGE 17",
  showTape = false,
  withNote = false,
}) => {
  const bgs = ["#D8C5B8", "#B6CBD2", "#E2CEB0", "#C9B6C4"];
  const leoTilts = [-4, 6, -7, 2];

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={false} enableShadow={true} shadowDx={5} shadowDy={10} shadowBlur={6}>
        {/* Cream cardstock strip */}
        <rect x={-76} y={-230} width={152} height={460} rx={6} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={4.5} />
        {/* 4 mini portraits */}
        {bgs.map((bg, i) => {
          const fy = -212 + i * 102;
          return (
            <g key={`pb-${i}`}>
              <rect x={-60} y={fy} width={120} height={90} rx={4} fill={bg} stroke={WARM_INK} strokeWidth={3} />
              {/* Maya slightly behind, looking RIGHT at Leo (never at lens!) */}
              <g transform={`translate(-22 ${fy + 58}) rotate(${i % 2 === 0 ? -4 : 4})`}>
                <ellipse cx={0} cy={18} rx={22} ry={18} fill={TSB_CHARACTER_COLORS.maya.cardigan} stroke={WARM_INK} strokeWidth={2.5} />
                <circle cx={-10} cy={-26} r={10} fill={TSB_CHARACTER_COLORS.maya.hair} stroke={WARM_INK} strokeWidth={2.4} />
                <circle cx={0} cy={-10} r={18} fill={TSB_CHARACTER_COLORS.maya.skin} stroke={WARM_INK} strokeWidth={2.6} />
                <path d="M -18 -14 C -16 -32 16 -32 18 -14 C 10 -22 -10 -22 -18 -14 Z" fill={TSB_CHARACTER_COLORS.maya.hair} />
                {/* Soft blush */}
                <ellipse cx={8} cy={-6} rx={5} ry={3} fill="#E98E90" opacity={0.55} />
                {/* Sideways loving eyes toward Leo */}
                <circle cx={4} cy={-10} r={2.5} fill={WARM_INK} />
                <circle cx={12} cy={-10} r={2.5} fill={WARM_INK} />
                <path d="M 1 -1 Q 6 3 11 -1" fill="none" stroke={WARM_INK} strokeWidth={2.1} strokeLinecap="round" />
              </g>
              {/* Leo foreground goofy smiling straight at lens */}
              <g transform={`translate(24 ${fy + 62}) rotate(${leoTilts[i]})`}>
                <ellipse cx={0} cy={18} rx={25} ry={19} fill={TSB_CHARACTER_COLORS.leo.hoodie} stroke={WARM_INK} strokeWidth={2.6} />
                <circle cx={0} cy={-10} r={20} fill={TSB_CHARACTER_COLORS.leo.skin} stroke={WARM_INK} strokeWidth={2.8} />
                <path d="M -20 -14 C -18 -34 18 -34 20 -14 C 12 -22 -4 -20 -14 -24 Z" fill={TSB_CHARACTER_COLORS.leo.hair} />
                <circle cx={-6} cy={-11} r={2.6} fill={WARM_INK} />
                <circle cx={6} cy={-11} r={2.6} fill={WARM_INK} />
                {i === 2 ? (
                  <path d="M -8 -2 Q 0 11 8 -2 Z" fill="#FFFFFF" stroke={WARM_INK} strokeWidth={2} />
                ) : (
                  <path d="M -7 -1 Q 0 6 7 -1" fill="none" stroke={WARM_INK} strokeWidth={2.3} strokeLinecap="round" />
                )}
              </g>
            </g>
          );
        })}
        {/* Age stamp bottom */}
        <text
          x={0}
          y={216}
          textAnchor="middle"
          fill="#6C5A52"
          fontFamily="'Montserrat', sans-serif"
          fontSize={16}
          fontWeight={800}
          letterSpacing={2}
        >
          {ageLabel}
        </text>
        {/* Masking tape corners */}
        {showTape && (
          <>
            <rect x={-90} y={-244} width={52} height={20} rx={2} fill="#DEC79A" opacity={0.86} transform="rotate(-24 -64 -234)" stroke="#B59B69" strokeWidth={1.5} />
            <rect x={38} y={-244} width={52} height={20} rx={2} fill="#DEC79A" opacity={0.86} transform="rotate(24 64 -234)" stroke="#B59B69" strokeWidth={1.5} />
          </>
        )}
        {/* Optional folded yellow note taped onto the last strip */}
        {withNote && (
          <g transform="translate(26 118) rotate(8)">
            <rect x={-52} y={-42} width={104} height={84} rx={4} fill="#F8DC73" stroke={WARM_INK} strokeWidth={3.5} />
            <rect x={-20} y={-52} width={40} height={16} fill="#DEC79A" opacity={0.9} />
            <line x1={-34} y1={-14} x2={34} y2={-14} stroke="#8D7336" strokeWidth={3} strokeLinecap="round" />
            <line x1={-34} y1={4} x2={26} y2={4} stroke="#8D7336" strokeWidth={3} strokeLinecap="round" />
            <line x1={-34} y1={22} x2={16} y2={22} stroke="#8D7336" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
      </PaperCutoutGroup>
    </g>
  );
};

export interface PhotoStripFanPropProps {
  x?: number;
  y?: number;
  scale?: number;
  fanProgress: number;
}

/** 14 cascading photo-booth strips fanning outward ("age 10 to 18"!). */
export const PhotoStripFanProp: React.FC<PhotoStripFanPropProps> = ({
  x = 540,
  y = 820,
  scale = 1,
  fanProgress,
}) => {
  const count = 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {Array.from({ length: count }).map((_, i) => {
        const frac = i / (count - 1);
        const angle = (frac - 0.5) * 112 * fanProgress;
        const rad = (angle * Math.PI) / 180;
        const dist = (60 + tsbHash(i * 19) * 50) * fanProgress;
        const ox = Math.sin(rad) * dist * 1.45;
        const oy = -Math.cos(rad) * dist * 0.45 + Math.abs(frac - 0.5) * 85;
        const age = Math.round(10 + frac * 8);
        return (
          <PhotoBoothStripProp
            key={`fan-${i}`}
            x={ox}
            y={oy}
            scale={0.78}
            rotateDeg={angle}
            ageLabel={`AGE ${age}`}
            showTape={false}
            withNote={i === count - 1}
          />
        );
      })}
    </g>
  );
};

export interface SoakedEnvelopePropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotateDeg?: number;
  openProgress?: number;
  frame?: number;
}

/** Rain-darkened kraft envelope with water stains, flapping tear-open top & peeking yellow note. */
export const SoakedEnvelopeProp: React.FC<SoakedEnvelopePropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  rotateDeg = -4,
  openProgress = 0,
  frame = 0,
}) => {
  const flapFlip = 1 - openProgress * 2;
  const noteRise = openProgress * 118;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={2} shadowDy={10}>
        {/* Back inside envelope cavity */}
        <rect x={-190} y={-115} width={380} height={230} rx={10} fill="#B89B75" stroke={WARM_INK} strokeWidth={5} />

        {/* Peeking folded yellow note rising on tear */}
        {openProgress > 0.05 && (
          <g transform={`translate(0 ${(-noteRise).toFixed(1)}) rotate(${(openProgress * 3).toFixed(1)})`}>
            <rect x={-142} y={-90} width={284} height={190} rx={6} fill="#F9DF7A" stroke={WARM_INK} strokeWidth={4.5} />
            <line x1={-104} y1={-46} x2={98} y2={-46} stroke="#8D7336" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
            <line x1={-104} y1={-14} x2={82} y2={-14} stroke="#8D7336" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
            <line x1={-104} y1={18} x2={64} y2={18} stroke="#8D7336" strokeWidth={5} strokeLinecap="round" opacity={0.65} />
          </g>
        )}

        {/* Front cream-kraft body */}
        <path
          d="M -190 -115 L 0 18 L 190 -115 L 190 115 L -190 115 Z"
          fill="#E5D1B3"
          stroke={WARM_INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {/* Rain-soaked darker blotches */}
        <ellipse cx={-124} cy={-44} rx={68} ry={46} fill="#9C8465" opacity={0.52} />
        <ellipse cx={136} cy={62} rx={58} ry={44} fill="#8F775A" opacity={0.48} />
        <ellipse cx={18} cy={88} rx={74} ry={28} fill="#9F8768" opacity={0.38} />
        {/* Bottom fold seams */}
        <path d="M -190 115 L -26 0 M 190 115 L 26 0" fill="none" stroke={WARM_INK} strokeWidth={3.4} opacity={0.42} />
        {/* Handwritten "LEO" in slightly bled ink */}
        <text
          x={0}
          y={72}
          textAnchor="middle"
          fill="#4A3A3A"
          fontFamily="'Caveat', 'Fredoka', cursive"
          fontSize={52}
          fontWeight={700}
          opacity={0.78}
        >
          For Leo
        </text>
        {/* Top triangular flap hinging up */}
        <g transform={`translate(0 -115) scale(1 ${flapFlip.toFixed(3)})`}>
          <path
            d="M -190 0 L 0 132 L 190 0 Z"
            fill={flapFlip >= 0 ? "#D8C09B" : "#B89B75"}
            stroke={WARM_INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          {flapFlip >= 0 && (
            <circle cx={0} cy={112} r={22} fill="#CC6A63" stroke={WARM_INK} strokeWidth={3.5} />
          )}
        </g>
        {/* Dripping raindrop clinging to bottom edge */}
        <ellipse
          cx={-118}
          cy={122 + (frame % 32) * 2.2}
          rx={5}
          ry={9}
          fill="#CBE7F8"
          opacity={Math.max(0, 1 - (frame % 32) / 32)}
        />
      </PaperCutoutGroup>
    </g>
  );
};

export interface YellowNoteCardPropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotateDeg?: number;
  lines: readonly string[];
  accentLine?: string;
}

/** Tactile taped yellow handwritten letter note (IMG_2706 napkin aesthetic!). */
export const YellowNoteCardProp: React.FC<YellowNoteCardPropProps> = ({
  x = 540,
  y = 775,
  scale = 1,
  rotateDeg = -2,
  lines,
  accentLine,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})`}>
    <PaperCutoutGroup enableRim={false} enableShadow={true} shadowDx={7} shadowDy={12} shadowBlur={8}>
      <rect x={-260} y={-230} width={520} height={460} rx={8} fill="#F8DC73" stroke={WARM_INK} strokeWidth={5.5} />
      {/* Subtle ruled paper lines */}
      {[-150, -90, -30, 30, 90, 150].map((ly) => (
        <line key={ly} x1={-228} y1={ly} x2={228} y2={ly} stroke="#C7A648" strokeWidth={2.2} opacity={0.48} />
      ))}
      {/* Curled corner fold shadow */}
      <path d="M 200 230 L 260 170 L 260 230 Z" fill="#D5B24A" />
      <path d="M 200 230 L 200 170 L 260 170 Z" fill="#FDE99B" stroke={WARM_INK} strokeWidth={3.5} strokeLinejoin="round" />
      {/* Top masking tape */}
      <rect x={-76} y={-250} width={152} height={34} rx={3} fill="#E6D5B0" opacity={0.88} stroke="#B59E6E" strokeWidth={2.4} transform="rotate(-2)" />
      {/* Hand-lettered text lines */}
      {lines.map((ln, i) => {
        const yPos = -96 + i * 62;
        return (
          <text
            key={`yl-${i}`}
            x={0}
            y={yPos}
            textAnchor="middle"
            fill={WARM_INK}
            fontFamily="'Fredoka', 'Montserrat', sans-serif"
            fontSize={38}
            fontWeight={700}
          >
            {ln}
          </text>
        );
      })}
      {accentLine && (
        <text
          x={0}
          y={152}
          textAnchor="middle"
          fill="#B64949"
          fontFamily="'Fredoka', 'Montserrat', sans-serif"
          fontSize={34}
          fontWeight={700}
        >
          {accentLine}
        </text>
      )}
    </PaperCutoutGroup>
  </g>
);

export interface BoardingPassPropProps {
  x?: number;
  y?: number;
  scale?: number;
  rotateDeg?: number;
  stampScale?: number;
}

/** Authentic perforated airport ticket ("FLIGHT 412 · GATE 6 · 9:05 PM"). */
export const BoardingPassProp: React.FC<BoardingPassPropProps> = ({
  x = 540,
  y = 785,
  scale = 1,
  rotateDeg = -4,
  stampScale = 1,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})`}>
    <PaperCutoutGroup enableRim={false} enableShadow={true} shadowDx={8} shadowDy={14} shadowBlur={8}>
      <path
        d="M -290 -150 L 290 -150 L 290 -24 A 24 24 0 0 0 290 24 L 290 150 L -290 150 L -290 24 A 24 24 0 0 0 -290 -24 Z"
        fill="#F6EFE1"
        stroke={WARM_INK}
        strokeWidth={5.5}
      />
      <rect x={-290} y={-150} width={580} height={68} rx={4} fill="#365475" stroke={WARM_INK} strokeWidth={4.5} />
      <text x={-250} y={-105} fill="#FFF8EA" fontFamily="'Montserrat', sans-serif" fontSize={30} fontWeight={800} letterSpacing={3}>
        BOARDING PASS
      </text>
      {/* Plane icon */}
      <path d="M 218 -118 L 254 -118 L 266 -112 L 254 -106 L 218 -106 L 204 -90 L 194 -90 L 202 -106 L 184 -106 L 176 -98 L 170 -98 L 175 -112 L 170 -126 L 176 -126 L 184 -118 L 202 -118 L 194 -134 L 204 -134 Z" fill="#F2C14E" />
      <line x1={120} y1={-82} x2={120} y2={150} stroke={WARM_INK} strokeWidth={3} strokeDasharray="10 8" opacity={0.5} />
      <text x={-250} y={-28} fill="#7B6A5E" fontFamily="'Montserrat', sans-serif" fontSize={20} fontWeight={700} letterSpacing={2}>FLIGHT</text>
      <text x={-250} y={24} fill={WARM_INK} fontFamily="'Montserrat', sans-serif" fontSize={54} fontWeight={900}>412</text>
      <text x={-70} y={-28} fill="#7B6A5E" fontFamily="'Montserrat', sans-serif" fontSize={20} fontWeight={700} letterSpacing={2}>GATE</text>
      <text x={-70} y={24} fill="#B84B47" fontFamily="'Montserrat', sans-serif" fontSize={54} fontWeight={900}>6</text>
      <text x={-250} y={76} fill="#7B6A5E" fontFamily="'Montserrat', sans-serif" fontSize={20} fontWeight={700} letterSpacing={2}>BOARDING</text>
      <text x={-250} y={122} fill={WARM_INK} fontFamily="'Montserrat', sans-serif" fontSize={46} fontWeight={900}>9:05 PM</text>
      {/* Crisp barcode right stub */}
      {[152, 162, 168, 178, 188, 194, 206, 214, 224, 232, 244, 256].map((bx, i) => (
        <rect key={`bc-${i}`} x={bx} y={-44} width={i % 3 === 0 ? 6 : 3.5} height={154} fill={WARM_INK} />
      ))}
      {/* Red rubber "TONIGHT" stamp placed cleanly in open right slot (zero overlap with 6 or 9:05!) */}
      <g transform={`translate(34 64) rotate(-9) scale(${(stampScale * 0.72).toFixed(3)})`}>
        <rect x={-96} y={-28} width={192} height={56} rx={8} fill="#F6EFE1" fillOpacity={0.86} stroke="#C84646" strokeWidth={6} opacity={0.95} />
        <text x={0} y={10} textAnchor="middle" fill="#C84646" fontFamily="'Montserrat', sans-serif" fontSize={26} fontWeight={900} letterSpacing={2} opacity={0.95}>
          TONIGHT
        </text>
      </g>
    </PaperCutoutGroup>
  </g>
);

export interface PhoneClockPropProps {
  x?: number;
  y?: number;
  scale?: number;
  timeText?: string;
  subText?: string;
  rotateDeg?: number;
  frame?: number;
}

/** Glowing rain-beaded smartphone showing urgent time ("8:24" / "8:00"). */
export const PhoneClockProp: React.FC<PhoneClockPropProps> = ({
  x = 540,
  y = 785,
  scale = 1,
  timeText = "8:24",
  subText = "BOARDING 9:05 PM",
  rotateDeg = 5,
  frame = 0,
}) => {
  const pulse = 0.8 + Math.sin(frame * 0.16) * 0.2;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotateDeg}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={2} shadowDy={12}>
        {/* Phone body */}
        <rect x={-136} y={-250} width={272} height={500} rx={36} fill="#252A38" stroke={WARM_INK} strokeWidth={6} />
        {/* Screen glow */}
        <rect x={-118} y={-228} width={236} height={456} rx={24} fill="#1E2C47" stroke="#4D668E" strokeWidth={3} />
        <rect x={-44} y={-216} width={88} height={18} rx={9} fill="#101521" />
        {/* Big glowing time */}
        <text x={0} y={-68} textAnchor="middle" fill="#D0E7FF" fontFamily="'Montserrat', sans-serif" fontSize={24} fontWeight={700} letterSpacing={2}>
          RAINING · 8 PM
        </text>
        <text x={0} y={14} textAnchor="middle" fill="#FFFDF5" fontFamily="'Montserrat', sans-serif" fontSize={86} fontWeight={900}>
          {timeText}
        </text>
        {/* Red alert card */}
        <rect x={-98} y={62} width={196} height={68} rx={14} fill="#B84B47" opacity={pulse} />
        <text x={0} y={104} textAnchor="middle" fill="#FFF9EA" fontFamily="'Montserrat', sans-serif" fontSize={20} fontWeight={800}>
          {subText}
        </text>
        {/* Rain beads sitting on phone screen */}
        <circle cx={-66} cy={-144} r={6} fill="#BCE2FA" opacity={0.78} />
        <circle cx={78} cy={-26} r={5} fill="#BCE2FA" opacity={0.7} />
        <circle cx={-48} cy={176} r={7} fill="#BCE2FA" opacity={0.76} />
        <rect x={-46} y={206} width={92} height={6} rx={3} fill="#DDE7F4" opacity={0.55} />
      </PaperCutoutGroup>
    </g>
  );
};

export interface AirportSuitcasePropProps {
  x?: number;
  y?: number;
  scale?: number;
}

/** Pastel dusty-terracotta rolling carry-on suitcase with travel stickers. */
export const AirportSuitcaseProp: React.FC<AirportSuitcasePropProps> = ({
  x = 0,
  y = 0,
  scale = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={1.8}>
      <path d="M -26 -246 L -26 -130 M 26 -246 L 26 -130" stroke={WARM_INK} strokeWidth={11} strokeLinecap="round" />
      <rect x={-36} y={-258} width={72} height={18} rx={7} fill="#362F38" stroke={WARM_INK} strokeWidth={4} />
      <circle cx={-56} cy={12} r={14} fill="#2A2630" stroke={WARM_INK} strokeWidth={4} />
      <circle cx={56} cy={12} r={14} fill="#2A2630" stroke={WARM_INK} strokeWidth={4} />
      <rect x={-78} y={-140} width={156} height={148} rx={22} fill="#C67B6A" stroke={WARM_INK} strokeWidth={5} />
      {[-42, 0, 42].map((rx) => (
        <line key={rx} x1={rx} y1={-120} x2={rx} y2={-12} stroke="#9E5748" strokeWidth={5} strokeLinecap="round" />
      ))}
      <rect x={-48} y={-106} width={44} height={26} rx={4} fill="#F2C14E" stroke={WARM_INK} strokeWidth={2.5} transform="rotate(-12 -26 -93)" />
      <circle cx={42} cy={-44} r={16} fill="#7CA89B" stroke={WARM_INK} strokeWidth={2.5} />
    </PaperCutoutGroup>
  </g>
);

export interface WallClockPropProps {
  x?: number;
  y?: number;
  scale?: number;
  hour?: number;
  minute?: number;
}

/** Analog station clock ("8:00" / "8:12"). */
export const WallClockProp: React.FC<WallClockPropProps> = ({
  x = 540,
  y = 660,
  scale = 1,
  hour = 8,
  minute = 0,
}) => {
  const minAng = minute * 6;
  const hrAng = ((hour % 12) + minute / 60) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <PaperCutoutGroup enableRim={true} enableShadow={true} rimWidth={2}>
        <circle cx={0} cy={0} r={170} fill="#364454" stroke={WARM_INK} strokeWidth={7} />
        <circle cx={0} cy={0} r={146} fill="#F6EFE1" stroke={WARM_INK} strokeWidth={4} />
        {Array.from({ length: 12 }).map((_, i) => {
          const ang = (i * 30 * Math.PI) / 180;
          const major = i % 3 === 0;
          return (
            <line
              key={`tk-${i}`}
              x1={(Math.sin(ang) * (major ? 108 : 120)).toFixed(1)}
              y1={(-Math.cos(ang) * (major ? 108 : 120)).toFixed(1)}
              x2={(Math.sin(ang) * 134).toFixed(1)}
              y2={(-Math.cos(ang) * 134).toFixed(1)}
              stroke={WARM_INK}
              strokeWidth={major ? 7 : 3.5}
              strokeLinecap="round"
            />
          );
        })}
        <g transform={`rotate(${hrAng})`}>
          <line x1={0} y1={14} x2={0} y2={-78} stroke={WARM_INK} strokeWidth={11} strokeLinecap="round" />
        </g>
        <g transform={`rotate(${minAng})`}>
          <line x1={0} y1={18} x2={0} y2={-114} stroke="#B84B47" strokeWidth={7} strokeLinecap="round" />
        </g>
        <circle cx={0} cy={0} r={12} fill="#F2C14E" stroke={WARM_INK} strokeWidth={4} />
      </PaperCutoutGroup>
    </g>
  );
};

/** Single steaming kraft-paper hot-chocolate cup for independent left/right hand sockets! */
export const SingleHotChocolateCupProp: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  frame?: number;
  phase?: number;
}> = ({ x = 0, y = 0, scale = 1, frame = 0, phase = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <HotChocolateCupsProp x={0} y={0} scale={0.78} frame={frame + Math.round(phase * 10)} twoCups={false} />
  </g>
);

/** Gravity-tumbled white earbuds with floor bounce onto shiny terminal floor tiles! */
export const FallingEarbudsProp: React.FC<{
  progress: number;
  floorY?: number;
}> = ({ progress, floorY = 1135 }) => {
  const solveDrop = (delay: number, startX: number, driftX: number, spinSign: number) => {
    const raw = Math.max(0, Math.min(1, (progress - delay) / (1 - delay)));
    // Gravity fall (0..0.68) + soft elastic bounce (0.68..1.0)
    let y: number;
    let rot: number;
    if (raw < 0.68) {
      const t = raw / 0.68;
      y = 590 + (floorY - 590) * (t * t);
      rot = spinSign * t * 145;
    } else {
      const t = (raw - 0.68) / 0.32;
      y = floorY - Math.sin(t * Math.PI) * 58;
      rot = spinSign * (145 + t * 40);
    }
    const x = startX + driftX * raw;
    return { x, y, rot };
  };
  const left = solveDrop(0, 445, -36, -1);
  const right = solveDrop(0.08, 635, 42, 1);
  return (
    <g>
      {[left, right].map((eb, i) => (
        <g key={`eb-${i}`}>
          {/* Floor contact shadow */}
          <ellipse cx={eb.x} cy={floorY + 12} rx={30} ry={8} fill="#1A1520" opacity={0.32 * progress} />
          <g transform={`translate(${eb.x.toFixed(1)} ${eb.y.toFixed(1)}) rotate(${eb.rot.toFixed(1)})`}>
            <rect x={-14} y={-22} width={28} height={82} rx={14} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={5} />
            <circle cx={-10} cy={-24} r={22} fill="#FFFFFF" stroke={WARM_INK} strokeWidth={5} />
          </g>
        </g>
      ))}
    </g>
  );
};
