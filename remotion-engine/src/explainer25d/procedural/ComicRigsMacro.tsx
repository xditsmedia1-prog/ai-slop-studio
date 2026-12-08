import React, {useId} from 'react';
import {noise2D} from '@remotion/noise';
import {evolvePath} from '@remotion/paths';
import {interpolate, useCurrentFrame} from 'remotion';

const INK = '#07080D';

const STONE_SPECS = [
  {id: 'power', cx: 816, cy: 500, rx: 22, ry: 28, color: '#A855F7', core: '#F3E8FF', vx: -420, vy: -280, rot: -145},
  {id: 'space', cx: 888, cy: 482, rx: 22, ry: 30, color: '#3B82F6', core: '#DBEAFE', vx: -210, vy: -390, rot: -95},
  {id: 'reality', cx: 966, cy: 480, rx: 23, ry: 31, color: '#EF4444', core: '#FEE2E2', vx: 40, vy: -420, rot: 75},
  {id: 'soul', cx: 1044, cy: 492, rx: 21, ry: 28, color: '#F97316', core: '#FFEDD5', vx: 310, vy: -330, rot: 140},
  {id: 'mind', cx: 928, cy: 585, rx: 32, ry: 36, color: '#FACC15', core: '#FEF9C3', vx: 380, vy: 180, rot: 205},
] as const;

/**
 * Shared Act-0-grade cel-shaded Doctor Doom faceplate (2-tone brushed steel planes,
 * heavy brow bar, 4 cheek rivets, vertical breather slats, volumetric emerald eyes).
 */
export const CelDoomFaceplate: React.FC<{
  scale?: number;
  skewY?: number;
  eyeColor?: string;
  glowColor?: string;
}> = ({scale = 1, skewY = 0, eyeColor = '#10B981', glowColor = '#A7F3D0'}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <g transform={`scale(${scale}) skewY(${skewY})`}>
      <defs>
        <linearGradient id={`celSteelL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`celSteelR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="65%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <polygon
        points="0,-96 -68,-56 -62,28 -35,82 0,94 35,82 62,28 68,-56"
        fill={`url(#celSteelL-${uid})`}
        stroke={INK}
        strokeWidth={4.5}
        strokeLinejoin="round"
      />
      <polygon points="0,-96 68,-56 62,28 35,82 0,94" fill={`url(#celSteelR-${uid})`} opacity={0.92} />
      <polygon points="-64,-52 -10,-86 -6,-18 -56,22" fill="#F1F5F9" opacity={0.28} />
      <polygon
        points="-70,-44 -28,-32 0,-28 28,-32 70,-44 66,-62 0,-50 -66,-62"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={3.5}
      />
      <polygon points="0,-30 -9,14 0,20 9,14" fill="#475569" stroke={INK} strokeWidth={2.2} />
      <polygon points="-54,-30 -13,-21 -17,-8 -50,-14" fill="#04060A" stroke={INK} strokeWidth={2.5} />
      <polygon points="54,-30 13,-21 17,-8 50,-14" fill="#04060A" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={-32} cy={-18} rx={22} ry={10} fill={eyeColor} opacity={0.45} />
      <polygon points="-45,-22 -19,-17 -21,-13 -43,-17" fill={eyeColor} />
      <ellipse cx={-32} cy={-18} rx={9} ry={2.5} fill="#ECFDF5" />
      <ellipse cx={32} cy={-18} rx={22} ry={10} fill={eyeColor} opacity={0.45} />
      <polygon points="45,-22 19,-17 21,-13 43,-17" fill={eyeColor} />
      <ellipse cx={32} cy={-18} rx={9} ry={2.5} fill="#ECFDF5" />
      <line x1={-68} y1={-18} x2={68} y2={-18} stroke={glowColor} strokeWidth={1.6} opacity={0.68} />
      {[
        [-52, 6],
        [-47, 28],
        [52, 6],
        [47, 28],
      ].map(([rx, ry], idx) => (
        <circle key={idx} cx={rx} cy={ry} r={2.6} fill="#CBD5E1" stroke={INK} strokeWidth={1.6} />
      ))}
      <polygon points="-29,31 29,31 24,66 -24,66" fill="#0F172A" stroke={INK} strokeWidth={3} />
      {[-17, -8.5, 0, 8.5, 17].map((gx) => (
        <rect key={gx} x={gx - 2.2} y={36} width={4.4} height={25} rx={1.2} fill="#040609" stroke="#334155" strokeWidth={1} />
      ))}
    </g>
  );
};

/**
 * 5. DoomMaskMacroRig: Tight, dramatic dark-comic EXTREME CLOSE-UP of God Emperor Doom's
 * heavy shadowed hood folds and sharp angled metallic iron faceplate, with volumetric emerald
 * eye-slits that ignite with lens-flare glow and sweeping top-left crimson rim light.
 */
export const DoomMaskMacroRig: React.FC<{
  eyeIgniteProgress?: number;
  rimColor?: string;
}> = ({eyeIgniteProgress = 1, rimColor = '#F43F5E'}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const eyeP = Math.max(0, Math.min(1, eyeIgniteProgress));
  const flicker = 0.88 + Math.sin(frame * 0.45) * 0.12;
  const microBreath = Math.sin(frame * 0.06) * 4;

  return (
    <g transform={`translate(960, ${560 + microBreath})`}>
      <defs>
        <linearGradient id={`steelL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={`steelR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="65%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <radialGradient id={`eyeFlare-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="32%" stopColor="#34D399" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#10B981" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d="M -680 620 L -560 -180 C -500 -520 -260 -680 0 -700 C 260 -680 500 -520 560 -180 L 680 620 Z"
        fill="#0D1117"
        stroke={INK}
        strokeWidth={10}
      />
      <path
        d="M -560 580 C -490 -160 -390 -520 -60 -650 C -280 -490 -370 -140 -420 580 Z"
        fill="#1E293B"
        opacity={0.72}
      />
      <path
        d="M -530 140 C -485 -220 -350 -520 -35 -648"
        fill="none"
        stroke={rimColor}
        strokeWidth={6}
        opacity={0.75}
      />
      <path
        d="M -390 560 C -350 -100 -280 -450 0 -520 C 280 -450 350 -100 390 560 Z"
        fill="#05070B"
      />

      <polygon
        points="0,-410 -290,-240 -265,120 -150,350 0,395 150,350 265,120 290,-240"
        fill={`url(#steelL-${uid})`}
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <polygon
        points="0,-410 290,-240 265,120 150,350 0,395"
        fill={`url(#steelR-${uid})`}
        opacity={0.92}
      />
      <polygon points="-275,-225 -45,-365 -22,-80 -238,95" fill="#E2E8F0" opacity={0.28} />
      <path d="M -290 -240 L -265 120 L -150 350" fill="none" stroke={rimColor} strokeWidth={4.5} opacity={0.72} />

      <polygon
        points="-302,-195 -120,-138 0,-118 120,-138 302,-195 288,-262 0,-212 -288,-262"
        fill="#1E293B"
        stroke={INK}
        strokeWidth={7}
      />
      <polygon points="0,-126 -38,62 0,88 38,62" fill="#475569" stroke={INK} strokeWidth={4} />

      <polygon points="-226,-132 -54,-92 -72,-36 -212,-62" fill="#04060A" stroke={INK} strokeWidth={5} />
      <polygon points="226,-132 54,-92 72,-36 212,-62" fill="#04060A" stroke={INK} strokeWidth={5} />

      {eyeP > 0.02 && (
        <g opacity={eyeP * flicker}>
          <ellipse cx={-136} cy={-82} rx={155 * eyeP} ry={78 * eyeP} fill={`url(#eyeFlare-${uid})`} />
          <polygon points="-192,-96 -82,-76 -92,-58 -184,-74" fill="#10B981" />
          <ellipse cx={-136} cy={-78} rx={36 * eyeP} ry={9} fill="#ECFDF5" />
          <line x1={-310 * eyeP} y1={-78} x2={40 * eyeP} y2={-78} stroke="#A7F3D0" strokeWidth={3.5} opacity={0.75} />

          <ellipse cx={136} cy={-82} rx={155 * eyeP} ry={78 * eyeP} fill={`url(#eyeFlare-${uid})`} />
          <polygon points="192,-96 82,-76 92,-58 184,-74" fill="#10B981" />
          <ellipse cx={136} cy={-78} rx={36 * eyeP} ry={9} fill="#ECFDF5" />
          <line x1={-40 * eyeP} y1={-78} x2={310 * eyeP} y2={-78} stroke="#A7F3D0" strokeWidth={3.5} opacity={0.75} />
        </g>
      )}

      {[
        [-228, 22],
        [-208, 118],
        [228, 22],
        [208, 118],
      ].map(([rx, ry], idx) => (
        <circle key={idx} cx={rx} cy={ry} r={9} fill="#94A3B8" stroke={INK} strokeWidth={3.5} />
      ))}

      <polygon
        points="-126,132 126,132 104,282 -104,282"
        fill="#0F172A"
        stroke={INK}
        strokeWidth={6}
      />
      {[-76, -38, 0, 38, 76].map((gx) => (
        <rect key={gx} x={gx - 9} y={152} width={18} height={110} rx={4} fill="#040609" stroke="#334155" strokeWidth={2} />
      ))}
    </g>
  );
};

/**
 * 6. TactileTriggerMacro: Extreme close-up of a dark armored hand gripping a brutalist crimson-lit
 * antimatter detonator trigger with pulsing LEDs, micro-tremor tension, and reflection streaks.
 */
export const TactileTriggerMacro: React.FC<{
  thumbPressProgress?: number;
  tremorAmp?: number;
}> = ({thumbPressProgress = 0.5, tremorAmp = 2.8}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const tp = Math.max(0, Math.min(1, thumbPressProgress));
  const jitterX = Math.sin(frame * 0.72) * tremorAmp;
  const jitterY = Math.cos(frame * 0.91) * (tremorAmp * 0.65);
  const pulse = 0.65 + Math.sin(frame * 0.32) * 0.35;
  const thumbShiftY = interpolate(tp, [0, 1], [-36, 16]);

  return (
    <g transform={`translate(${960 + jitterX}, ${590 + jitterY})`}>
      <defs>
        <radialGradient id={`btnGlow-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="30%" stopColor="#FB7185" />
          <stop offset="68%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`metalCase-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0B0F17" />
        </linearGradient>
      </defs>

      <ellipse cx={0} cy={-70} rx={440} ry={340} fill="rgba(220, 38, 38, 0.22)" opacity={pulse} />

      <polygon
        points="-230,-175 230,-175 275,540 -275,540"
        fill={`url(#metalCase-${uid})`}
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
      />
      <polygon points="-210,-156 -135,-156 -205,520 -252,520" fill="#94A3B8" opacity={0.14} />
      <polygon points="165,-156 210,-156 252,520 205,520" fill="#020408" opacity={0.45} />

      <rect x={-186} y={-142} width={372} height={38} rx={4} fill="#0F172A" stroke="#334155" strokeWidth={3} />
      {[-158, -132, -106].map((lx, idx) => (
        <circle
          key={lx}
          cx={lx}
          cy={-123}
          r={6.5}
          fill={idx === 2 ? '#EF4444' : '#FACC15'}
          opacity={idx === 2 ? pulse : 0.85}
        />
      ))}
      <text
        x={166}
        y={-117}
        textAnchor="end"
        fontFamily="JetBrains Mono, Consolas, monospace"
        fontSize={14}
        fontWeight={800}
        letterSpacing="0.16em"
        fill="#FCA5A5"
      >
        ARMED // 08:00
      </text>

      <circle cx={0} cy={18} r={118} fill="#090D14" stroke="#475569" strokeWidth={8} />
      <circle cx={0} cy={18} r={92} fill="#7F1D1D" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={18} r={145} fill={`url(#btnGlow-${uid})`} opacity={0.55 * pulse} />
      <circle cx={0} cy={18} r={74} fill="#EF4444" stroke="#FCA5A5" strokeWidth={4} />
      <ellipse cx={-22} cy={-8} rx={26} ry={14} fill="#FECACA" opacity={0.45} transform="rotate(-24 -22 -8)" />

      {[108, 178, 248].map((fy, idx) => (
        <g key={idx}>
          <path
            d={`M -340 ${fy - 12} C -290 ${fy - 28} -225 ${fy - 26} -192 ${fy - 16} L -192 ${fy + 30} C -228 ${fy + 34} -295 ${fy + 30} -340 ${fy + 22} Z`}
            fill="#1E293B"
            stroke={INK}
            strokeWidth={7}
          />
          <path
            d={`M -310 ${fy - 14} C -265 ${fy - 22} -218 ${fy - 20} -196 ${fy - 12}`}
            fill="none"
            stroke="#FB7185"
            strokeWidth={2.5}
            opacity={0.5}
          />
        </g>
      ))}

      <g transform={`translate(95, ${thumbShiftY}) rotate(-26)`}>
        <path
          d="M 54 110 L 295 320 L 210 470 L -26 245 Z"
          fill="#0F172A"
          stroke={INK}
          strokeWidth={8}
        />
        <path
          d="M 130 205 L 55 96 C 22 44 -48 16 -92 42 C -124 64 -106 118 -54 158 L 52 246 Z"
          fill="#273142"
          stroke={INK}
          strokeWidth={8}
          strokeLinejoin="round"
        />
        <path
          d="M -90 44 C -46 18 22 46 56 96 L 122 192"
          fill="none"
          stroke="#FB7185"
          strokeWidth={4}
          opacity={0.78}
        />
        <polygon points="-58,64 -16,44 12,86 -32,108" fill="#475569" stroke={INK} strokeWidth={4} />
        <line x1={8} y1={122} x2={52} y2={98} stroke="#64748B" strokeWidth={4} strokeLinecap="round" />
      </g>
    </g>
  );
};

/**
 * 8. GauntletShatterMacro: Towering armored gold Infinity Gauntlet macro shot
 * gripping 6 faceted Infinity Stones against a crimson storm.
 */
export const GauntletShatterMacro: React.FC<{
  shatterProgress?: number;
  skyFlash?: number;
}> = ({shatterProgress = 0, skyFlash = 0}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, shatterProgress));

  const quakeAmp =
    s > 0.05 && s < 0.88
      ? Math.sin(Math.min(1, s * 1.15) * Math.PI) * 20
      : 0;
  const shakeX = quakeAmp > 0.2 ? noise2D('g-sx', frame * 1.7, 0.2) * quakeAmp : 0;
  const shakeY = quakeAmp > 0.2 ? noise2D('g-sy', frame * 1.9, 0.8) * quakeAmp : 0;
  const gripClench = interpolate(s, [0, 0.22, 1], [0, 12, 5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const timeFlicker =
    s < 0.15
      ? 1
      : s > 0.72
      ? 0
      : Math.max(0, (Math.sin(frame * 1.9) * 0.5 + 0.5) * (1 - (s - 0.15) / 0.57));

  const shockR = s > 0.08 ? interpolate(s, [0.08, 0.9], [20, 760], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const shockOp = s > 0.08 ? interpolate(s, [0.08, 0.25, 0.9], [0, 0.9, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  return (
    <g transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
      <defs>
        <radialGradient id={`gauntletAura-${uid}`} cx="50%" cy="46%" r="58%">
          <stop offset="0%" stopColor={s > 0.1 ? '#FDE047' : '#DC2626'} stopOpacity={0.38 + s * 0.25} />
          <stop offset="48%" stopColor="#7F1D1D" stopOpacity={0.28} />
          <stop offset="100%" stopColor="#07080D" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`goldPlate-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="32%" stopColor="#D97706" />
          <stop offset="68%" stopColor="#78350F" />
          <stop offset="100%" stopColor="#1C1917" />
        </linearGradient>
        <linearGradient id={`goldRim-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#451A03" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill={`url(#gauntletAura-${uid})`} />
      {skyFlash > 0.01 && (
        <rect width={1920} height={1080} fill="#BAE6FD" opacity={Math.min(0.45, skyFlash)} />
      )}

      {Array.from({length: 26}).map((_, i) => {
        const px = (i * 197 + frame * (0.9 + (i % 3) * 0.4)) % 1920;
        const py = 140 + ((i * 131 + noise2D('g-dust', i, frame * 0.01) * 160) % 800);
        const op = 0.16 + ((i * 7) % 10) * 0.03;
        return <circle key={i} cx={px} cy={py} r={1.8 + (i % 3)} fill="#FDE68A" opacity={op} />;
      })}

      <g transform={`translate(930, ${220 - gripClench * 1.4})`}>
        <circle cx={0} cy={0} r={240} fill="none" stroke="#EF4444" strokeWidth={3} opacity={0.45 - s * 0.35} />
        <circle cx={0} cy={0} r={220} fill="rgba(185, 28, 28, 0.18)" opacity={1 - s * 0.85} />
      </g>

      <g transform={`translate(0, ${28 - gripClench * 0.6})`}>
        <path
          d="M 650 1120 L 705 700 L 760 545 L 1110 555 L 1180 730 L 1270 1120 Z"
          fill="#09080D"
          stroke={`url(#goldPlate-${uid})`}
          strokeWidth={6}
        />
        <path
          d="M 730 740 L 820 670 L 940 725 L 1065 675 L 1145 755 L 1185 975 L 700 975 Z"
          fill={`url(#goldPlate-${uid})`}
          stroke="#09080D"
          strokeWidth={5}
          opacity={0.94}
        />
        {[835, 938, 1042].map((fx, i) => (
          <line key={i} x1={fx} y1={720} x2={fx + (i - 1) * 24} y2={960} stroke="#09080D" strokeWidth={4} opacity={0.65} />
        ))}
        <path
          d="M 760 565 L 825 655 L 940 700 L 1060 655 L 1105 565 L 1030 515 L 835 515 Z"
          fill="#14110F"
          stroke={`url(#goldRim-${uid})`}
          strokeWidth={5}
        />

        {[
          {x: 782, y: 452, w: 60, h: 122, tilt: -14},
          {x: 856, y: 412, w: 64, h: 142, tilt: -5},
          {x: 938, y: 406, w: 66, h: 148, tilt: 3},
          {x: 1020, y: 428, w: 60, h: 132, tilt: 11},
        ].map((fg, idx) => (
          <g
            key={idx}
            transform={`translate(${fg.x}, ${fg.y + gripClench * (idx % 2 === 0 ? 0.55 : 0.75)}) rotate(${fg.tilt})`}
          >
            <path
              d={`M ${-fg.w * 0.46} ${fg.h * 0.45} L ${-fg.w * 0.5} ${-fg.h * 0.35} C ${-fg.w * 0.4} ${-fg.h * 0.58} ${fg.w * 0.4} ${-fg.h * 0.58} ${fg.w * 0.5} ${-fg.h * 0.35} L ${fg.w * 0.46} ${fg.h * 0.45} Z`}
              fill={`url(#goldPlate-${uid})`}
              stroke="#09080D"
              strokeWidth={4.5}
            />
            <line x1={-fg.w * 0.38} y1={-fg.h * 0.14} x2={fg.w * 0.38} y2={-fg.h * 0.14} stroke="#FEF3C7" strokeWidth={2.5} opacity={0.78} />
            <line x1={-fg.w * 0.38} y1={fg.h * 0.14} x2={fg.w * 0.38} y2={fg.h * 0.14} stroke="#09080D" strokeWidth={4} />
          </g>
        ))}

        <g transform={`translate(1152, ${638 + gripClench * 0.4}) rotate(22)`}>
          <rect
            x={-38}
            y={-82}
            width={76}
            height={158}
            rx={24}
            fill={`url(#goldPlate-${uid})`}
            stroke="#09080D"
            strokeWidth={5}
          />
          <ellipse cx={-2} cy={-26} rx={22} ry={28} fill="#052E16" stroke="#F59E0B" strokeWidth={4} />
          {timeFlicker > 0.02 && (
            <ellipse cx={-2} cy={-26} rx={16} ry={22} fill="#10B981" opacity={timeFlicker} />
          )}
          {timeFlicker > 0.15 && (
            <ellipse cx={-6} cy={-33} rx={6} ry={8} fill="#D1FAE5" opacity={timeFlicker * 0.9} />
          )}
        </g>

        <path
          d="M 762 496 L 838 468 L 938 464 L 1038 478 L 1110 518 L 1072 645 L 936 680 L 792 640 Z"
          fill="#1B140C"
          stroke="#F59E0B"
          strokeWidth={4}
        />

        {STONE_SPECS.map((st) => {
          const intact = s < 0.12;
          const fracture = Math.max(0, (s - 0.12) / 0.88);
          return (
            <g key={st.id}>
              <ellipse cx={st.cx} cy={st.cy} rx={st.rx + 5} ry={st.ry + 5} fill="#07080D" stroke="#F59E0B" strokeWidth={3.5} />
              {intact ? (
                <g transform={`translate(${st.cx}, ${st.cy})`}>
                  <ellipse cx={0} cy={0} rx={st.rx} ry={st.ry} fill={st.color} />
                  <polygon points={`0,${-st.ry + 4} ${st.rx - 5},0 0,${st.ry - 4} ${-st.rx + 5},0`} fill={st.core} opacity={0.75} />
                </g>
              ) : (
                <>
                  <path
                    d={`M ${st.cx} ${st.cy} L ${st.cx + st.vx * 0.35} ${st.cy + st.vy * 0.35}`}
                    stroke={st.core}
                    strokeWidth={3.5}
                    opacity={Math.max(0, 1 - fracture * 1.15)}
                  />
                  {Array.from({length: 7}).map((_, k) => {
                    const angle = (k / 7) * Math.PI * 2 + st.rot * 0.02;
                    const dist = fracture * (240 + (k % 3) * 145);
                    const tx = st.cx + Math.cos(angle) * dist + st.vx * fracture * 0.48;
                    const ty = st.cy + Math.sin(angle) * dist + st.vy * fracture * 0.48;
                    const shardOp = interpolate(fracture, [0, 0.25, 1], [1, 0.95, 0.14], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    return (
                      <g
                        key={k}
                        transform={`translate(${tx.toFixed(1)}, ${ty.toFixed(1)}) rotate(${(st.rot + k * 52) * fracture})`}
                        opacity={shardOp}
                      >
                        <polygon
                          points="0,-24 14,2 -2,20 -15,-4"
                          fill={st.color}
                          stroke={st.core}
                          strokeWidth={2}
                        />
                      </g>
                    );
                  })}
                </>
              )}
            </g>
          );
        })}
      </g>

      {shockR > 25 && (
        <g>
          <circle cx={930} cy={520} r={shockR} fill="none" stroke="#FEF08A" strokeWidth={6} opacity={shockOp} />
          <circle cx={930} cy={520} r={shockR * 0.72} fill="none" stroke="#EF4444" strokeWidth={3.5} opacity={shockOp * 0.75} />
        </g>
      )}
    </g>
  );
};

/**
 * 11. LifeRaftHullSplitMacro: Tearing sci-fi starship bulkhead with beveled armor
 * plates, hazard chevrons, molten orange-white shear edges, Future Foundation cel-shaded
 * Reed Richards reaching across, and Sue Storm bracing a cracking psionic shield inside a
 * bolted viewport.
 */
export const LifeRaftHullSplitMacro: React.FC<{
  splitProgress?: number;
  reachProgress?: number;
}> = ({splitProgress = 0.5, reachProgress = 0.6}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(1, splitProgress));
  const r = Math.max(0, Math.min(1, reachProgress));

  const crackGap = interpolate(s, [0, 1], [8, 340], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const jitterX = s > 0.08 ? noise2D('raft-jx', frame * 1.4, 0) * (5 + s * 13) : 0;
  const jitterY = s > 0.08 ? noise2D('raft-jy', frame * 1.6, 1) * (5 + s * 13) : 0;
  const glassCrack = evolvePath(
    Math.min(1, 0.4 + s * 0.6),
    'M -95 -105 L -18 -20 L 72 48 M 78 -98 L -4 -6 L -84 96 M -110 24 L 8 6 L 98 -18',
  );
  const strobeOp = 0.42 + Math.sin(frame * 0.35) * 0.38;

  return (
    <g transform={`translate(${jitterX.toFixed(1)}, ${jitterY.toFixed(1)})`}>
      <defs>
        <linearGradient id={`hullMetalL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="48%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <linearGradient id={`hullMetalR-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#05080F" />
        </linearGradient>
        <radialGradient id={`whiteAbyss-${uid}`} cx="50%" cy="50%" r="54%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
          <stop offset="35%" stopColor="#FEF08A" stopOpacity={0.9} />
          <stop offset="72%" stopColor="#38BDF8" stopOpacity={0.38} />
          <stop offset="100%" stopColor="#0284C7" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`ffSuitWhite-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`sueSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8D8C2" />
          <stop offset="65%" stopColor="#DDA684" />
          <stop offset="100%" stopColor="#9E694C" />
        </linearGradient>
        <linearGradient id={`sueHair-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="#04070D" />
      <rect x={820 - crackGap * 0.45} y={0} width={280 + crackGap * 0.9} height={1080} fill="#FFFFFF" opacity={0.55 + s * 0.45} />
      <ellipse cx={960} cy={540} rx={420 + crackGap * 1.9} ry={840} fill={`url(#whiteAbyss-${uid})`} opacity={0.78 + s * 0.22} />
      <polygon points="940,540 80,20 80,1060" fill="#FFFFFF" opacity={0.14 + s * 0.16} />
      <polygon points="980,540 1840,40 1840,1040" fill="#E0F2FE" opacity={0.12 + s * 0.14} />

      <g transform={`translate(${(-crackGap * 0.46).toFixed(1)}, ${(crackGap * 0.06).toFixed(1)}) rotate(${-s * 3.0} 480 540)`}>
        <path
          d="M -120 -40 L 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120 L -120 1120 Z"
          fill={`url(#hullMetalL-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <polygon points="-80,220 945,220 935,280 -80,280" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <polygon points="-80,760 920,760 945,830 -80,830" fill="#0F172A" stroke={INK} strokeWidth={4} />
        <rect x={165} y={-40} width={44} height={1160} fill="#1E293B" stroke={INK} strokeWidth={4} />
        <rect x={540} y={-40} width={32} height={1160} fill="#0F172A" stroke={INK} strokeWidth={3.5} />
        {Array.from({length: 12}).map((_, i) => (
          <polygon
            key={i}
            points={`${220 + i * 56},232 ${248 + i * 56},232 ${234 + i * 56},268 ${206 + i * 56},268`}
            fill={i % 2 === 0 ? '#FACC15' : '#090D16'}
          />
        ))}
        <text x={245} y={336} fill="#94A3B8" fontSize={20} fontWeight={900} letterSpacing="0.2em" fontFamily="JetBrains Mono, monospace">
          LIFE RAFT // HULL-01
        </text>
        <rect x={225} y={850} width={410} height={54} rx={8} fill="#090D16" stroke={INK} strokeWidth={4} />
        <rect x={242} y={863} width={376} height={28} rx={4} fill="#EF4444" opacity={strobeOp} />

        <path d="M 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120" fill="none" stroke="#F97316" strokeWidth={14} opacity={0.78} />
        <path d="M 1010 -40 L 940 240 L 1030 470 L 910 730 L 990 1120" fill="none" stroke="#FFFFFF" strokeWidth={6} />
      </g>

      <g transform={`translate(${(crackGap * 0.5).toFixed(1)}, ${(-crackGap * 0.05).toFixed(1)}) rotate(${s * 3.4} 1440 540)`}>
        <path
          d="M 1045 -40 L 2040 -40 L 2040 1120 L 1015 1120 L 945 730 L 1065 470 L 975 240 Z"
          fill={`url(#hullMetalR-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <polygon points="985,220 1980,220 1980,280 995,280" fill="#090D16" stroke={INK} strokeWidth={4} />
        <polygon points="975,760 1980,760 1980,830 985,830" fill="#090D16" stroke={INK} strokeWidth={4} />
        {Array.from({length: 10}).map((_, i) => (
          <polygon
            key={i}
            points={`${1080 + i * 56},774 ${1108 + i * 56},774 ${1094 + i * 56},816 ${1066 + i * 56},816`}
            fill={i % 2 === 0 ? '#FACC15' : '#090D16'}
          />
        ))}
        <path d="M 1045 -40 L 975 240 L 1065 470 L 945 730 L 1015 1120" fill="none" stroke="#F97316" strokeWidth={14} opacity={0.75} />
        <path d="M 1045 -40 L 975 240 L 1065 470 L 945 730 L 1015 1120" fill="none" stroke="#FFFFFF" strokeWidth={6} />

        <g transform="translate(1335, 535)">
          <polygon
            points="-155,-185 155,-185 190,-150 190,150 155,185 -155,185 -190,150 -190,-150"
            fill="#1E293B"
            stroke={INK}
            strokeWidth={7}
          />
          <polygon
            points="-135,-162 135,-162 162,-135 162,135 135,162 -135,162 -162,135 -162,-135"
            fill="#0B2942"
            stroke="#38BDF8"
            strokeWidth={4}
          />
          {[
            [-156, -150],
            [156, -150],
            [-156, 150],
            [156, 150],
            [0, -172],
            [0, 172],
          ].map(([bx, by], i) => (
            <circle key={i} cx={bx} cy={by} r={7} fill="#94A3B8" stroke={INK} strokeWidth={2.5} />
          ))}

          <g transform="translate(24, 24) scale(1.08)">
            <path
              d="M -28 -96 C 14 -128 74 -112 94 -62 C 110 -22 104 42 96 146 L -34 146 Z"
              fill="#A16207"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -66 146 C -58 84 -38 42 -6 34 L 58 34 C 82 54 96 92 102 146 Z"
              fill={`url(#ffSuitWhite-${uid})`}
              stroke={INK}
              strokeWidth={5}
            />
            <polygon points="-24,42 18,42 42,146 -12,146" fill="#0F172A" />
            <path
              d="M -38 -18 C -44 -58 -22 -94 16 -96 C 52 -96 76 -68 72 -24 C 68 18 42 44 12 44 C -18 44 -36 16 -38 -18 Z"
              fill={`url(#sueSkin-${uid})`}
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -38 -24 C -46 -72 -14 -106 32 -104 C 68 -102 88 -66 84 -10 C 66 -28 48 -54 16 -56 C -12 -58 -26 -38 -38 -24 Z"
              fill={`url(#sueHair-${uid})`}
              stroke={INK}
              strokeWidth={4}
            />
            <ellipse cx={-12} cy={-24} rx={8} ry={5} fill="#FFFFFF" stroke={INK} strokeWidth={2} />
            <circle cx={-15} cy={-24} r={3.5} fill="#0284C7" />
            <path d="M -26 -36 L -2 -32" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
            <path d="M -18 14 C -10 12 -2 12 2 16" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />

            <path
              d="M -46 98 L -102 44 L -116 -12 L -94 -22 L -76 22 L -32 52 Z"
              fill={`url(#ffSuitWhite-${uid})`}
              stroke={INK}
              strokeWidth={4}
            />
          </g>

          <polygon
            points="-135,-162 135,-162 162,-135 162,135 135,162 -135,162 -162,135 -162,-135"
            fill="rgba(56, 189, 248, 0.2)"
          />
          <polygon points="-136,-48 -90,-78 -44,-48 -44,12 -90,42 -136,12" fill="rgba(125, 211, 252, 0.16)" stroke="#7DD3FC" strokeWidth={3} opacity={0.85} />
          <path
            d="M -154 -148 L -98 -68 L -148 24 M -140 144 L -78 88 L -116 32 M 152 -136 L 106 -52 L 146 42"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.8}
            strokeDasharray={glassCrack.strokeDasharray}
            strokeDashoffset={glassCrack.strokeDashoffset}
          />
        </g>
      </g>

      <g transform={`translate(${(585 + r * 245).toFixed(1)}, 560)`}>
        <path
          d="M -1120 -58 L -160 -42 L -148 44 L -1120 68 Z"
          fill={`url(#ffSuitWhite-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <polygon points="-1120,12 -152,4 -148,44 -1120,68" fill="#0F172A" />
        <line x1={-340} y1={-46} x2={-335} y2={52} stroke={INK} strokeWidth={4} />
        <line x1={-620} y1={-50} x2={-614} y2={58} stroke={INK} strokeWidth={4} />
        <rect x={-166} y={-48} width={44} height={96} rx={6} fill="#1E293B" stroke={INK} strokeWidth={5} />
        <path
          d="M -124 -44 C -82 -52 -32 -66 28 -54 L 62 -48 C 72 -42 66 -30 46 -30 L 2 -30 L 98 -18 C 110 -14 108 0 92 2 L 6 -4 L 90 16 C 100 20 96 34 80 34 L -4 14 L 50 44 C 58 50 52 64 34 60 L -42 26 C -76 34 -102 38 -124 42 Z"
          fill="#1E293B"
          stroke={INK}
          strokeWidth={5.5}
          strokeLinejoin="round"
        />
        <path
          d="M 28 -54 L 62 -48 M 98 -18 C 110 -14 108 0 92 2 M 90 16 C 100 20 96 34 80 34 M 50 44 C 58 50 52 64 34 60"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      </g>

      {s > 0.15 &&
        Array.from({length: 22}).map((_, i) => {
          const sx = 960 + noise2D('raft-sx', i, frame * 0.08) * (160 + crackGap * 0.7);
          const sy = 120 + ((i * 61 + frame * 3.5) % 840);
          return <line key={i} x1={sx} y1={sy} x2={sx + (i % 2 === 0 ? 18 : -18)} y2={sy - 10} stroke="#FEF08A" strokeWidth={2.8} opacity={0.9} />;
        })}
    </g>
  );
};

/**
 * 14. DoomVsThanosClimaxSilhouette: Tight chest-up / 3/4 dark graphic-novel clash.
 * Seamless white-hooded Doom drives a sculpted steel-armored punch through purple/gold armored Thanos
 * as a feathered golden thermal blast exposes an anatomical skull locked inside Thanos's helmet,
 * 4 cervical vertebrae, and shattered rib-spine dissolving into ash.
 */
export const DoomVsThanosClimaxSilhouette: React.FC<{
  progress?: number;
}> = ({progress = 0.5}) => {
  const uid = useId().replace(/:/g, '');
  const frame = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));

  const strikeP = interpolate(p, [0, 0.38, 0.55], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const impactGlow = interpolate(p, [0.34, 0.48, 0.85], [0, 1, 0.48], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const spineReveal = interpolate(p, [0.44, 0.65, 1], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const shakeAmp = p >= 0.36 && p <= 0.68 ? Math.sin(((p - 0.36) / 0.32) * Math.PI) * 24 : 0;
  const shakeX = shakeAmp > 0.2 ? noise2D('climax-x', frame * 1.8, 0.1) * shakeAmp : 0;
  const shakeY = shakeAmp > 0.2 ? noise2D('climax-y', frame * 2.0, 0.9) * shakeAmp : 0;

  return (
    <g transform={`translate(${shakeX.toFixed(1)}, ${shakeY.toFixed(1)})`}>
      <defs>
        <radialGradient id={`ashBlast-${uid}`} cx="52%" cy="54%" r="58%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.42 + impactGlow * 0.58} />
          <stop offset="44%" stopColor="#EA580C" stopOpacity={0.48} />
          <stop offset="100%" stopColor="#07060A" stopOpacity={1} />
        </radialGradient>
        <radialGradient id={`xrayBurst-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset="42%" stopColor="#FEF08A" stopOpacity={0.86} />
          <stop offset="76%" stopColor="#F97316" stopOpacity={0.36} />
          <stop offset="100%" stopColor="#EA580C" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`clashWhiteL-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="58%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
        <linearGradient id={`clashSteel-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <linearGradient id={`thanosPurple-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7E22CE" />
          <stop offset="55%" stopColor="#4C1D95" />
          <stop offset="100%" stopColor="#1E1B4B" />
        </linearGradient>
        <linearGradient id={`thanosGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="52%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <linearGradient id={`thanosSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="55%" stopColor="#6B21A8" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>

      <rect width={1920} height={1080} fill="#08060B" />
      <rect width={1920} height={1080} fill={`url(#ashBlast-${uid})`} />

      <g opacity={0.34 + impactGlow * 0.42}>
        {[
          'M -60 220 L 1040 590',
          'M -60 460 L 980 610',
          'M 1980 180 L 1060 580',
          'M 1980 420 L 1080 620',
          'M 1980 860 L 1050 660',
          'M -60 880 L 940 650',
        ].map((d, i) => (
          <path key={i} d={d} stroke="#FEF08A" strokeWidth={3 + (i % 2) * 2} strokeLinecap="round" />
        ))}
      </g>
      <polygon points="0,930 1920,930 1920,1080 0,1080" fill="#060509" stroke="#EA580C" strokeWidth={3} />

      {/* LEFT: CHEST-UP GOD EMPEROR DOOM */}
      <g transform={`translate(${(540 + strikeP * 110).toFixed(1)}, 700)`}>
        <path
          d={`M -62 -255 C -230 -230 -395 -120 ${-480 - strikeP * 40} 380 L -160 380 L -45 -80 Z`}
          fill={`url(#clashWhiteL-${uid})`}
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        <path d="M -390 360 C -315 110 -240 -60 -95 -205" fill="none" stroke="#64748B" strokeWidth={6} />

        <path
          d="M -140 380 L -150 -80 C -132 -168 -76 -212 -12 -224 L 88 -212 C 142 -184 172 -102 182 380 Z"
          fill={`url(#clashWhiteL-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <path d="M 10 -216 L 182 380 L -15 380 Z" fill="#94A3B8" opacity={0.62} />
        <circle cx={-66} cy={-168} r={24} fill={`url(#thanosGold-${uid})`} stroke={INK} strokeWidth={4.5} />
        <circle cx={-66} cy={-168} r={8} fill="#10B981" stroke={INK} strokeWidth={2.5} />

        <g transform="translate(8, -242) rotate(5)">
          <path
            d="M -104 68 C -112 -46 -82 -142 0 -164 C 82 -142 112 -46 104 68 C 72 88 -72 88 -104 68 Z"
            fill={`url(#clashWhiteL-${uid})`}
            stroke={INK}
            strokeWidth={6.5}
          />
          <path d="M -70 46 C -68 -44 -48 -114 0 -132 C 48 -114 68 -44 70 46 Z" fill="#05070B" />
          <g transform="translate(8, -44)">
            <CelDoomFaceplate scale={0.86} skewY={-4} eyeColor="#10B981" glowColor="#A7F3D0" />
          </g>
        </g>

        <g transform={`translate(${40 + strikeP * 78}, -72)`}>
          <path
            d="M -95 -62 C -75 -112 20 -118 65 -68 L 48 22 L -78 22 Z"
            fill={`url(#clashWhiteL-${uid})`}
            stroke={INK}
            strokeWidth={6}
          />
          <path
            d="M 12 -38 L 195 -48 L 285 -34 L 292 24 L 185 38 L 8 28 Z"
            fill={`url(#clashSteel-${uid})`}
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <polygon points="195,-48 285,-34 292,24 185,38" fill="#475569" stroke={INK} strokeWidth={5} />
          <line x1={120} y1={-40} x2={114} y2={32} stroke={INK} strokeWidth={4.5} />
        </g>
      </g>

      {/* RIGHT: STAGGERING PURPLE-AND-GOLD THANOS WITH FEATHERED THERMAL X-RAY BLAST */}
      <g transform="translate(1310, 695) rotate(8)">
        <path
          d="M -210 420 L -235 -70 C -195 -168 -105 -208 -20 -218 L 110 -206 C 195 -172 245 -85 268 420 Z"
          fill={`url(#thanosPurple-${uid})`}
          stroke={INK}
          strokeWidth={7}
        />
        <path
          d="M -236 -54 C -205 -158 -126 -208 -42 -218 L -32 -118 L -184 -42 Z"
          fill={`url(#thanosGold-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <path
          d="M 244 -48 C 218 -152 142 -202 52 -214 L 46 -112 L 196 -36 Z"
          fill={`url(#thanosGold-${uid})`}
          stroke={INK}
          strokeWidth={6}
        />
        <polygon points="-140,-105 140,-105 108,28 -108,28" fill={`url(#thanosGold-${uid})`} stroke={INK} strokeWidth={5.5} />

        {/* Unmistakable Thanos Head at (-8, -288) */}
        <g transform="translate(-8, -288)">
          <path d="M -54 78 L -46 18 L 52 18 L 62 78 Z" fill={`url(#thanosSkin-${uid})`} stroke={INK} strokeWidth={5} />
          <path
            d="M -56 -22 C -60 -78 -24 -116 14 -112 C 52 -108 76 -74 72 -18 C 68 38 42 74 4 76 C -32 76 -52 38 -56 -22 Z"
            fill={`url(#thanosSkin-${uid})`}
            stroke={INK}
            strokeWidth={6}
          />
          <path d="M 10 -110 C 52 -106 76 -74 72 -18 C 68 38 42 74 4 76 Z" fill="#3B0764" opacity={0.45} />
          <path
            d="M -62 -28 L -66 -92 L -18 -124 L 36 -122 L 78 -86 L 76 -26 C 48 -42 22 -52 0 -48 L -14 -88 L -28 -46 C -42 -42 -54 -36 -62 -28 Z"
            fill={`url(#thanosGold-${uid})`}
            stroke={INK}
            strokeWidth={5.5}
          />
          <rect x={-16} y={-122} width={22} height={74} fill="#FEF08A" stroke={INK} strokeWidth={3.5} />
          <polygon points="-32,12 14,10 12,26 -30,28" fill="#F8FAFC" stroke={INK} strokeWidth={3.5} />
          {[-20, -10, 0].map((tx) => (
            <line key={tx} x1={tx} y1={11} x2={tx} y2={27} stroke={INK} strokeWidth={2.5} />
          ))}
          {[-22, -11, 0, 11].map((cx) => (
            <line key={cx} x1={cx} y1={38} x2={cx} y2={68} stroke="#2E1065" strokeWidth={3} strokeLinecap="round" />
          ))}
          <polygon points="-40,-24 -16,-16 -22,-8 -40,-14" fill="#FDE047" />
          <polygon points="8,-18 34,-28 32,-18 10,-10" fill="#FDE047" />
        </g>

        {/* FEATHERED GOLDEN THERMAL X-RAY SHOCKWAVE + ALIGNED CRANIUM, CERVICAL SPINE & RIBCAGE */}
        {spineReveal > 0.04 && (
          <g transform="translate(-26, -34)" opacity={spineReveal}>
            <ellipse cx={-12} cy={-110} rx={185} ry={245} fill={`url(#xrayBurst-${uid})`} />

            {/* Detailed Dark-Comic Cranium Skull Locked Squarely Inside Thanos's Helmet */}
            <g transform="translate(18, -254) rotate(-2)">
              <path
                d="M -36 -18 C -42 -56 -14 -82 14 -80 C 44 -78 60 -48 54 -14 C 50 4 40 14 38 34 L -18 34 C -20 14 -32 4 -36 -18 Z"
                fill="#FFFBEB"
                stroke={INK}
                strokeWidth={4}
              />
              <polygon points="-18,-32 -2,-26 -6,-16 -18,-20" fill="#1E1B4B" />
              <polygon points="34,-30 16,-24 20,-14 32,-18" fill="#1E1B4B" />
              <polygon points="6,-10 12,4 0,4" fill="#1E1B4B" />
              <path d="M -12 18 L 32 18 M -4 12 L -4 26 M 6 12 L 6 26 M 16 12 L 16 26 M 26 12 L 26 26" stroke={INK} strokeWidth={2.5} />
            </g>

            {/* 4 Cervical Spine Vertebrae Bridging Skull Base to Thoracic Ribcage */}
            {[-210, -180, -150, -120].map((cy, idx) => {
              const cx = 14 - idx * 4;
              return (
                <g key={cy} transform={`translate(${cx}, ${cy})`}>
                  <polygon points="-12,-9 16,-9 19,10 -15,10" fill="#FEF3C7" stroke={INK} strokeWidth={3} />
                  <line x1={-6} y1={0} x2={12} y2={0} stroke={INK} strokeWidth={2} />
                </g>
              );
            })}

            {/* Thoracic Spine + Shattering Ribcage Arches */}
            {[0, 1, 2, 3, 4].map((rb) => (
              <g key={rb} transform={`translate(${rb * 6}, ${-82 + rb * 30})`}>
                <path
                  d="M -4 0 C -58 4 -78 18 -64 32 M 12 0 C 66 4 86 18 72 32"
                  fill="none"
                  stroke="#FFFBEB"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <path
                  d="M -4 0 C -58 4 -78 18 -64 32 M 12 0 C 66 4 86 18 72 32"
                  fill="none"
                  stroke={INK}
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                <polygon points="-10,-10 18,-10 22,12 -14,12" fill="#FEF3C7" stroke={INK} strokeWidth={3} />
              </g>
            ))}
          </g>
        )}
      </g>

      {impactGlow > 0.04 && (
        <g transform="translate(1035, 628)" opacity={impactGlow}>
          <polygon
            points="0,-165 24,-42 158,-92 52,-8 190,34 42,28 112,148 10,48 -38,162 -28,36 -152,72 -44,-4 -146,-82 -24,-34"
            fill="#FFFFFF"
            stroke="#F59E0B"
            strokeWidth={4}
          />
          <polygon
            points="0,-95 16,-24 92,-52 30,-4 110,18 24,18 65,86 6,28 -22,94 -16,22 -88,42 -26,-2 -84,-48 -14,-20"
            fill="#FEF08A"
          />
        </g>
      )}

      {Array.from({length: 34}).map((_, i) => {
        const px = 420 + ((i * 119 + frame * (2.6 + (i % 4) * 0.7)) % 1360);
        const py = 120 + ((i * 89 + noise2D('ash-e', i, frame * 0.015) * 190) % 720);
        return <line key={i} x1={px} y1={py} x2={px + 14} y2={py - 6} stroke={i % 2 === 0 ? '#FEF08A' : '#F97316'} strokeWidth={2.8} opacity={0.72} />;
      })}
    </g>
  );
};
