import React, { useId } from "react";
import { SplitPinJoint } from "./PaperCraftPrimitives";
import {
  WARM_INK,
  clamp,
  getShadowOffsetProps,
  popOvershoot,
} from "./puppetCraft";

/* ============================================================================
 * flat-vector-puppet-studio v2.2.0 — Paper-Cut Deadpan Visual Gag & Cutaway Kit
 * Built on warm ink (#241726), two-layer cardstock shading, useId() scoping,
 * popOvershoot reveals, and built-in 9:16 right-rail safe clamping (x <= 910).
 * ============================================================================ */

export const SHORTS_SAFE_RAIL_X = 910;
export const SHORTS_SAFE_TOP_Y = 200;
export const SHORTS_SAFE_BOTTOM_Y = 1280;

function sanitizeSvgId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function wrapShortLines(text: string, maxCharsPerLine: number, maxLines = 2): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [""];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (candidate.length <= maxCharsPerLine || lines.length >= maxLines - 1) {
      if (candidate.length > maxCharsPerLine && lines.length < maxLines - 1) {
        lines.push(current);
        current = words[i];
      } else {
        current = candidate;
      }
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Computes safe clamped coordinates for `DeadpanReactionCallout` so neither the
 * bubble body nor tail ever leaks into the YouTube Shorts right rail (`x > 910`)
 * or overlaps top watermark (`y < 200`) / bottom captions (`y > 1280`).
 */
export const clampReactionCalloutBounds = (
  x: number,
  y: number,
  width: number,
  height: number,
  stageMode: "9x16" | "16x9" = "9x16"
): { cx: number; cy: number; rightEdge: number; topEdge: number; bottomEdge: number } => {
  const hw = width * 0.5;
  const hh = height * 0.5;

  const strokePad = 6;
  const minX = stageMode === "9x16" ? 56 + hw : 80 + hw;
  const maxX = stageMode === "9x16" ? SHORTS_SAFE_RAIL_X - hw - strokePad : 1840 - hw - strokePad;
  const minY = stageMode === "9x16" ? SHORTS_SAFE_TOP_Y + hh : 100 + hh;
  const maxY = stageMode === "9x16" ? SHORTS_SAFE_BOTTOM_Y - hh : 960 - hh;

  const cx = Number(clamp(x, minX, Math.max(minX, maxX)).toFixed(1));
  const cy = Number(clamp(y, minY, Math.max(minY, maxY)).toFixed(1));
  return {
    cx,
    cy,
    rightEdge: Number((cx + hw).toFixed(1)),
    topEdge: Number((cy - hh).toFixed(1)),
    bottomEdge: Number((cy + hh).toFixed(1)),
  };
};

/* ============================================================================
 * 1. STICKY NOTE GAG (`StickyNoteGag`)
 * Tilted pastel cardstock note + translucent masking tape + curled bottom-right
 * corner shadow + crisp bold <= 4-word dry punchline (zero clipping).
 * ============================================================================ */

export type StickyNoteTone = "butter" | "mint" | "peach" | "sky" | "lavender";

const STICKY_TONES: Readonly<Record<StickyNoteTone, { base: string; shade: string; curl: string }>> = {
  butter: { base: "#F4E493", shade: "#DFC861", curl: "#EBD674" },
  mint: { base: "#C3E0C6", shade: "#9BC4A0", curl: "#B0D2B4" },
  peach: { base: "#F4C9B1", shade: "#DCA587", curl: "#E9B79B" },
  sky: { base: "#C2DCE8", shade: "#99BED0", curl: "#AECEDB" },
  lavender: { base: "#DDD0E8", shade: "#B9A5CB", curl: "#CEBCDC" },
};

export interface StickyNoteGagProps {
  x: number;
  y: number;
  text: string;
  tone?: StickyNoteTone;
  rotationDeg?: number;
  width?: number;
  height?: number;
  frame?: number;
  enterFrame?: number;
  subLabel?: string;
}

export const StickyNoteGag: React.FC<StickyNoteGagProps> = ({
  x,
  y,
  text,
  tone = "butter",
  rotationDeg = -6,
  width = 340,
  height = 220,
  frame = 0,
  enterFrame = 0,
  subLabel,
}) => {
  const uid = sanitizeSvgId(useId());
  const gradId = `sn-g-${uid}`;
  const shadowId = `sn-s-${uid}`;
  const palette = STICKY_TONES[tone];

  // Clamp to <= 4 words as specified for dry punchline clarity.
  const clippedWords = text.trim().split(/\s+/).filter(Boolean).slice(0, 4).join(" ");
  const lines = wrapShortLines(clippedWords.toUpperCase(), 11, 2);
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const fontSize = Math.round(clamp((width - 42) / (longest * 0.62), 30, 50));

  const reveal = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 12);
  if (reveal <= 0.01) return null;

  const hw = width * 0.5;
  const hh = height * 0.5;
  const curl = 34;
  const safeSway = Math.sin(frame * 0.045) * 0.8;
  const rot = rotationDeg + safeSway;

  const bodyPath = [
    `M ${-hw} ${-hh}`,
    `L ${hw} ${-hh}`,
    `L ${hw} ${hh - curl}`,
    `Q ${hw - curl * 0.25} ${hh - curl * 0.2} ${hw - curl} ${hh}`,
    `L ${-hw} ${hh}`,
    "Z",
  ].join(" ");

  const curlFlapPath = [
    `M ${hw} ${hh - curl}`,
    `Q ${hw - curl * 0.55} ${hh - curl * 0.72} ${hw - curl} ${hh - curl + 6}`,
    `Q ${hw - curl * 0.72} ${hh - curl * 0.3} ${hw - curl} ${hh}`,
    `Q ${hw - curl * 0.22} ${hh - curl * 0.18} ${hw} ${hh - curl}`,
    "Z",
  ].join(" ");

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${reveal.toFixed(3)})`}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFDF5" stopOpacity={0.34} />
          <stop offset="50%" stopColor={palette.base} stopOpacity={0} />
          <stop offset="100%" stopColor={palette.shade} stopOpacity={0.35} />
        </linearGradient>
        <filter id={shadowId} x="-22%" y="-22%" width="144%" height="150%">
          <feDropShadow dx="5" dy="9" stdDeviation="6" floodColor="#1A121C" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Curled corner deep contact shadow peeking beneath lifted flap */}
      <path
        d={`M ${hw - curl - 2} ${hh + 2} Q ${hw - 6} ${hh + 9} ${hw + 5} ${hh - curl + 12} L ${hw} ${hh - curl} Z`}
        fill="#241726"
        opacity={0.34}
      />

      {/* Base cardstock body */}
      <path
        d={bodyPath}
        fill={palette.base}
        stroke={WARM_INK}
        strokeWidth={4}
        strokeLinejoin="round"
        filter={`url(#${shadowId})`}
      />
      <path d={bodyPath} fill={`url(#${gradId})`} pointerEvents="none" />

      {/* Subtle inner ruled lines for authentic sticky-pad feel */}
      <line
        x1={-hw + 22}
        y1={hh - 26}
        x2={hw - curl - 16}
        y2={hh - 26}
        stroke={WARM_INK}
        strokeOpacity={0.1}
        strokeWidth={2}
      />

      {/* Curled bottom-right paper corner flap */}
      <path
        d={curlFlapPath}
        fill={palette.curl}
        stroke={WARM_INK}
        strokeWidth={3.2}
        strokeLinejoin="round"
      />

      {/* Semi-translucent masking-tape strip at top center */}
      <g transform={`translate(0, ${-hh + 2}) rotate(2.5)`}>
        <polygon
          points="-56,-14 54,-16 58,15 -52,17"
          fill="#F4EDE0"
          fillOpacity={0.78}
          stroke="#C2B49A"
          strokeWidth={1.8}
        />
        <line x1={-46} y1={-9} x2={44} y2={-11} stroke="#FFFFFF" strokeOpacity={0.62} strokeWidth={2.2} />
      </g>

      {/* Punchline text (centered, generous inner margins, zero clipping) */}
      {lines.map((line, idx) => {
        const lineOffset = (idx - (lines.length - 1) * 0.5) * (fontSize * 1.15);
        const yPos = lineOffset + (subLabel ? -6 : 6);
        return (
          <text
            key={`sn-l-${idx}`}
            x={0}
            y={yPos}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
            fontSize={fontSize}
            fontWeight={900}
            fill={WARM_INK}
            letterSpacing="0.02em"
          >
            {line}
          </text>
        );
      })}

      {subLabel ? (
        <text
          x={0}
          y={hh - 32}
          textAnchor="middle"
          fontFamily="'Archivo', 'Segoe UI', sans-serif"
          fontSize={22}
          fontWeight={900}
          fill="#5A3F2B"
          letterSpacing="0.06em"
        >
          {subLabel.toUpperCase()}
        </text>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 2. RED PEN CROSSOUT GAG (`RedPenCrossoutGag`)
 * Cardstock claim strip + animated hand-drawn red marker strikethrough
 * + angled rubber-stamp replacement ("ACTUALLY...", "NOPE", "NOT EVEN CLOSE").
 * ============================================================================ */

export interface RedPenCrossoutGagProps {
  x: number;
  y: number;
  wrongClaim: string;
  stampText?: string;
  width?: number;
  height?: number;
  frame?: number;
  enterFrame?: number;
  strikeStartFrame?: number;
  stampStartFrame?: number;
}

export const RedPenCrossoutGag: React.FC<RedPenCrossoutGagProps> = ({
  x,
  y,
  wrongClaim,
  stampText = "NOPE",
  width = 560,
  height = 228,
  frame = 0,
  enterFrame = 0,
  strikeStartFrame,
  stampStartFrame,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `rp-sh-${uid}`;

  const enterScale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 10);
  if (enterScale <= 0.01) return null;

  const sStart = strikeStartFrame ?? enterFrame + 4;
  const stStart = stampStartFrame ?? sStart + 7;

  const strikeProg1 = clamp((frame - sStart) / 6, 0, 1);
  const strikeProg2 = clamp((frame - (sStart + 2)) / 5, 0, 1);
  const stampScale = frame < stStart ? 0 : popOvershoot(frame, stStart, 10);

  const hw = width * 0.5;
  const hh = height * 0.5;
  const claimSize = Math.round(clamp((width - 64) / Math.max(4, wrongClaim.length * 0.62), 32, 54));
  const stampSize = Math.round(clamp(320 / Math.max(4, stampText.length * 0.62), 28, 46));
  const stampW = Math.max(210, Math.min(width - 36, stampText.length * stampSize * 0.72 + 54));

  const strikeLen1 = width - 48;
  const strikeLen2 = width - 72;
  const shadow = getShadowOffsetProps(4, 1.95, 0.85, WARM_INK);

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${enterScale.toFixed(3)})`}>
      <defs>
        <filter id={shadowId} x="-18%" y="-30%" width="136%" height="165%">
          <feDropShadow dx="4" dy="8" stdDeviation="6" floodColor="#1A121C" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Bottom-right warm ink shadow underlay */}
      <rect
        x={-hw + shadow.dx}
        y={-hh + shadow.dy}
        width={width}
        height={height}
        rx={12}
        fill={WARM_INK}
        filter={`url(#${shadowId})`}
      />

      {/* Crisp cream cardstock strip */}
      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={12}
        fill="#F6EFE1"
        stroke={WARM_INK}
        strokeWidth={4.2}
      />

      {/* Tape tabs anchoring card */}
      <rect
        x={-hw + 14}
        y={-hh - 8}
        width={48}
        height={18}
        rx={2}
        fill="#E9DEC8"
        fillOpacity={0.85}
        stroke="#BFA98A"
        strokeWidth={1.6}
        transform="rotate(-5)"
      />

      {/* Wrong claim label */}
      <text
        x={0}
        y={-hh + 38}
        textAnchor="middle"
        fontFamily="'Archivo', 'Segoe UI', sans-serif"
        fontSize={22}
        fontWeight={900}
        fill="#6D584B"
        letterSpacing="0.1em"
      >
        WHAT WE ASSUMED
      </text>
      <text
        x={0}
        y={-8}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={claimSize}
        fontWeight={900}
        fill={WARM_INK}
      >
        {wrongClaim.toUpperCase()}
      </text>

      {/* Animated double-stroke red felt-tip marker crossout (crisp yet legible beneath) */}
      {strikeProg1 > 0.01 ? (
        <path
          d={`M ${(-hw + 32).toFixed(1)} 4 Q -18 -16 ${(hw - 32).toFixed(1)} -12`}
          fill="none"
          stroke="#C83E37"
          strokeWidth={8.5}
          strokeLinecap="round"
          opacity={0.92}
          strokeDasharray={strikeLen1}
          strokeDashoffset={(strikeLen1 * (1 - strikeProg1)).toFixed(1)}
        />
      ) : null}
      {strikeProg2 > 0.01 ? (
        <path
          d={`M ${(-hw + 44).toFixed(1)} -17 Q 12 -3 ${(hw - 40).toFixed(1)} 4`}
          fill="none"
          stroke="#E05B52"
          strokeWidth={5.2}
          strokeLinecap="round"
          opacity={0.82}
          strokeDasharray={strikeLen2}
          strokeDashoffset={(strikeLen2 * (1 - strikeProg2)).toFixed(1)}
        />
      ) : null}

      {/* Angled rubber-stamp replacement tucked cleanly below crossed-out claim */}
      {stampScale > 0.01 ? (
        <g
          transform={`translate(${(hw * 0.2).toFixed(1)}, ${(hh * 0.72).toFixed(1)}) rotate(-6) scale(${stampScale.toFixed(3)})`}
        >
          <rect
            x={-stampW * 0.5}
            y={-36}
            width={stampW}
            height={72}
            rx={10}
            fill="#F9EFEA"
            stroke="#B42D28"
            strokeWidth={6}
          />
          <rect
            x={-stampW * 0.5 + 8}
            y={-28}
            width={stampW - 16}
            height={56}
            rx={5}
            fill="none"
            stroke="#B42D28"
            strokeWidth={2.6}
            strokeDasharray="10 4"
          />
          <text
            x={0}
            y={2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
            fontSize={stampSize}
            fontWeight={900}
            fill="#B42D28"
            letterSpacing="0.05em"
          >
            {stampText.toUpperCase()}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 3. MINI WHITEBOARD GAG (`MiniWhiteboardGag`)
 * Pop-in paper-cut diagram board with either:
 * - `"comparison"`: 2-item ironic comparison
 * - `"chart"`: escalating arrow curve chart
 * ============================================================================ */

export interface WhiteboardComparisonItem {
  label: string;
  value: string;
  heightRatio: number; // 0..1
  color?: string;
}

export interface MiniWhiteboardGagProps {
  x: number;
  y: number;
  title: string;
  mode?: "comparison" | "chart";
  leftItem?: WhiteboardComparisonItem;
  rightItem?: WhiteboardComparisonItem;
  chartLabelStart?: string;
  chartLabelEnd?: string;
  width?: number;
  height?: number;
  frame?: number;
  enterFrame?: number;
  rotationDeg?: number;
}

export const MiniWhiteboardGag: React.FC<MiniWhiteboardGagProps> = ({
  x,
  y,
  title,
  mode = "chart",
  leftItem = { label: "PLAN", value: "100%", heightRatio: 0.85, color: "#5C8F78" },
  rightItem = { label: "REALITY", value: "12%", heightRatio: 0.2, color: "#C84B46" },
  chartLabelStart = "STEP 1",
  chartLabelEnd = "OH NO",
  width = 480,
  height = 300,
  frame = 0,
  enterFrame = 0,
  rotationDeg = 2,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `wb-sh-${uid}`;

  const scale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 12);
  if (scale <= 0.01) return null;

  const drawT = clamp((frame - enterFrame - 2) / 14, 0, 1);
  const hw = width * 0.5;
  const hh = height * 0.5;

  const plotTop = -hh + 62;
  const plotBot = hh - 58;
  const plotH = Math.max(60, plotBot - plotTop);

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <filter id={shadowId} x="-18%" y="-20%" width="136%" height="145%">
          <feDropShadow dx="5" dy="9" stdDeviation="6.5" floodColor="#1A121C" floodOpacity="0.34" />
        </filter>
      </defs>

      {/* Outer timber frame */}
      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={16}
        fill="#A97D56"
        stroke={WARM_INK}
        strokeWidth={4.5}
        filter={`url(#${shadowId})`}
      />

      {/* Crisp dry-erase board face */}
      <rect
        x={-hw + 12}
        y={-hh + 12}
        width={width - 24}
        height={height - 26}
        rx={9}
        fill="#FBF8F0"
        stroke={WARM_INK}
        strokeWidth={2.4}
      />

      {/* Brass corner tack pins */}
      <SplitPinJoint cx={-hw + 24} cy={-hh + 24} radius={4} variant="brass" />
      <SplitPinJoint cx={hw - 24} cy={-hh + 24} radius={4} variant="brass" />

      {/* Title bar + dry-erase underline */}
      <text
        x={0}
        y={-hh + 44}
        textAnchor="middle"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={30}
        fontWeight={900}
        fill={WARM_INK}
        letterSpacing="0.04em"
      >
        {title.toUpperCase()}
      </text>
      <line
        x1={-hw + 38}
        y1={-hh + 50}
        x2={hw - 38}
        y2={-hh + 50}
        stroke="#2E6478"
        strokeWidth={3}
        strokeLinecap="round"
        opacity={0.7}
      />

      {mode === "comparison" ? (
        <g>
          {/* Dashed center divider */}
          <line
            x1={0}
            y1={plotTop + 4}
            x2={0}
            y2={plotBot + 16}
            stroke="#9B9082"
            strokeWidth={2.5}
            strokeDasharray="7 6"
          />
          {[
            { item: leftItem, cx: -hw * 0.44 },
            { item: rightItem, cx: hw * 0.44 },
          ].map(({ item, cx }, idx) => {
            const barH = Math.max(18, clamp(item.heightRatio, 0.1, 1) * (plotH - 36) * drawT);
            return (
              <g key={`wb-c-${idx}`} transform={`translate(${cx.toFixed(1)}, 0)`}>
                <rect
                  x={-44}
                  y={plotBot - barH}
                  width={88}
                  height={barH}
                  rx={6}
                  fill={item.color ?? (idx === 0 ? "#5C8F78" : "#C84B46")}
                  stroke={WARM_INK}
                  strokeWidth={3.2}
                />
                <text
                  x={0}
                  y={plotBot - barH - 14}
                  textAnchor="middle"
                  fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
                  fontSize={28}
                  fontWeight={900}
                  fill={WARM_INK}
                >
                  {item.value}
                </text>
                <text
                  x={0}
                  y={plotBot + 28}
                  textAnchor="middle"
                  fontFamily="'Archivo', 'Segoe UI', sans-serif"
                  fontSize={24}
                  fontWeight={900}
                  fill="#3B2E2B"
                >
                  {item.label.toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          {/* Subtle grid lines */}
          {[0.25, 0.55, 0.85].map((g, i) => {
            const gy = plotTop + g * plotH;
            return (
              <line
                key={`wb-g-${i}`}
                x1={-hw + 42}
                y1={gy}
                x2={hw - 42}
                y2={gy}
                stroke="#DCD4C2"
                strokeWidth={2}
              />
            );
          })}
          {/* Axes */}
          <path
            d={`M ${-hw + 42} ${plotTop + 8} L ${-hw + 42} ${plotBot} L ${hw - 38} ${plotBot}`}
            fill="none"
            stroke={WARM_INK}
            strokeWidth={3.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Escalating curved arrow */}
          <path
            d={`M ${-hw + 58} ${plotBot - 14} Q -30 ${plotBot - 18} 32 ${plotBot - 48} T ${hw - 58} ${plotTop + 18}`}
            fill="none"
            stroke="#C84B46"
            strokeWidth={7.5}
            strokeLinecap="round"
            strokeDasharray={360}
            strokeDashoffset={(360 * (1 - drawT)).toFixed(1)}
          />
          {drawT > 0.72 ? (
            <path
              d={`M ${hw - 80} ${plotTop + 15} L ${hw - 55} ${plotTop + 16} L ${hw - 66} ${plotTop + 40}`}
              fill="none"
              stroke="#C84B46"
              strokeWidth={7}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}
          <text
            x={-hw + 104}
            y={plotBot + 28}
            textAnchor="middle"
            fontFamily="'Archivo', 'Segoe UI', sans-serif"
            fontSize={22}
            fontWeight={900}
            fill="#3B2E2B"
          >
            {chartLabelStart.toUpperCase()}
          </text>
          <text
            x={hw - 102}
            y={plotBot + 28}
            textAnchor="middle"
            fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
            fontSize={25}
            fontWeight={900}
            fill="#C84B46"
          >
            {chartLabelEnd.toUpperCase()}
          </text>
        </g>
      )}

      {/* Marker tray + two resting dry-erase markers */}
      <rect
        x={-hw + 36}
        y={hh - 14}
        width={width - 72}
        height={13}
        rx={4}
        fill="#7C5A3E"
        stroke={WARM_INK}
        strokeWidth={2.6}
      />
      <rect x={-52} y={hh - 21} width={44} height={9} rx={3} fill="#C84B46" stroke={WARM_INK} strokeWidth={2} />
      <rect x={12} y={hh - 21} width={44} height={9} rx={3} fill="#2E6478" stroke={WARM_INK} strokeWidth={2} />
    </g>
  );
};

/* ============================================================================
 * 4. DEADPAN REACTION CALLOUT (`DeadpanReactionCallout`)
 * Comic side-eye / thought bubble with built-in 9:16 safe-zone clamping:
 * `rightEdge <= 910`, `topEdge >= 200`, `bottomEdge <= 1280`.
 * ============================================================================ */

export interface DeadpanReactionCalloutProps {
  x: number;
  y: number;
  text: string;
  tailSide?: "left" | "right";
  variant?: "thought" | "speech";
  width?: number;
  height?: number;
  stageMode?: "9x16" | "16x9";
  frame?: number;
  enterFrame?: number;
}

export const DeadpanReactionCallout: React.FC<DeadpanReactionCalloutProps> = ({
  x,
  y,
  text,
  tailSide = "left",
  variant = "thought",
  width = 370,
  height = 140,
  stageMode = "9x16",
  frame = 0,
  enterFrame = 0,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `dr-sh-${uid}`;

  const scale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 10);
  if (scale <= 0.01) return null;

  const clamped = clampReactionCalloutBounds(x, y, width, height, stageMode);
  const hw = width * 0.5;
  const hh = height * 0.5;
  const dir = tailSide === "left" ? -1 : 1;

  const lines = wrapShortLines(text.trim().toUpperCase(), 14, 2);
  const longest = Math.max(1, ...lines.map((l) => l.length));
  const fontSize = Math.round(clamp((width - 44) / (longest * 0.62), 28, 42));

  return (
    <g
      transform={`translate(${clamped.cx}, ${clamped.cy}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <filter id={shadowId} x="-22%" y="-25%" width="144%" height="160%">
          <feDropShadow dx="4" dy="7" stdDeviation="5" floodColor="#1A121C" floodOpacity="0.34" />
        </filter>
      </defs>

      {variant === "thought" ? (
        <g>
          <circle
            cx={dir * (hw * 0.56)}
            cy={hh + 18}
            r={11}
            fill="#F9F4E8"
            stroke={WARM_INK}
            strokeWidth={3.6}
          />
          <circle
            cx={dir * (hw * 0.72)}
            cy={hh + 36}
            r={6.5}
            fill="#F9F4E8"
            stroke={WARM_INK}
            strokeWidth={3.2}
          />
        </g>
      ) : (
        <path
          d={`M ${dir * (hw * 0.25)} ${hh - 6} L ${dir * (hw * 0.62)} ${hh + 28} L ${dir * (hw * 0.52)} ${hh - 6} Z`}
          fill="#F9F4E8"
          stroke={WARM_INK}
          strokeWidth={3.8}
          strokeLinejoin="round"
        />
      )}

      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={hh * 0.76}
        fill="#F9F4E8"
        stroke={WARM_INK}
        strokeWidth={4.2}
        filter={`url(#${shadowId})`}
      />
      {/* Subtle cardstock inner highlight rim */}
      <rect
        x={-hw + 7}
        y={-hh + 7}
        width={width - 14}
        height={height - 14}
        rx={(hh - 7) * 0.72}
        fill="none"
        stroke="#E5DCC7"
        strokeWidth={2}
      />

      {lines.map((line, idx) => (
        <text
          key={`dr-l-${idx}`}
          x={0}
          y={(idx - (lines.length - 1) * 0.5) * (fontSize * 1.12) + 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
          fontSize={fontSize}
          fontWeight={900}
          fill={WARM_INK}
          letterSpacing="0.03em"
        >
          {line}
        </text>
      ))}
    </g>
  );
};

/* ============================================================================
 * 5. AWKWARD SILENCE BEAT (`AwkwardSilenceBeat`)
 * Animated falling sweat drop + subtle comedic stillness/pulse beat marks.
 * Pure deterministic phase (zero modulo frame strobes).
 * ============================================================================ */

export interface AwkwardSilenceBeatProps {
  x: number;
  y: number;
  frame: number;
  triggerFrame?: number;
  scale?: number;
  showEllipsisChip?: boolean;
}

export const AwkwardSilenceBeat: React.FC<AwkwardSilenceBeatProps> = ({
  x,
  y,
  frame,
  triggerFrame = 0,
  scale = 1,
  showEllipsisChip = true,
}) => {
  const local = Math.max(0, frame - triggerFrame);
  // Smooth continuous drop fall cycle without `%` operator.
  const cycleLen = 42;
  const rawPhase = local / cycleLen;
  const frac = rawPhase - Math.floor(rawPhase);
  const dropY = frac * 34;
  const dropOpacity = frac < 0.8 ? clamp(local / 4, 0, 1) : clamp((1 - frac) / 0.2, 0, 1);
  const stretch = 1 + Math.sin(frac * Math.PI) * 0.24;
  const tickPulse = 0.72 + Math.sin(local * 0.16) * 0.24;

  return (
    <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) scale(${scale.toFixed(3)})`}>
      {/* Animated cardstock sweat drop */}
      <g
        transform={`translate(0, ${dropY.toFixed(1)}) scale(${(1 / Math.sqrt(stretch)).toFixed(3)}, ${stretch.toFixed(3)})`}
        opacity={dropOpacity.toFixed(3)}
      >
        <path
          d="M 0 -24 Q 16 -2 15 11 A 15 15 0 1 1 -15 11 Q -16 -2 0 -24 Z"
          fill="#8AC7DB"
          stroke={WARM_INK}
          strokeWidth={3.6}
          strokeLinejoin="round"
        />
        <path
          d="M -5 -4 Q -9 6 -5 13"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3.2}
          strokeLinecap="round"
          opacity={0.85}
        />
      </g>

      {/* Comedic stillness beat ticks */}
      <g opacity={tickPulse.toFixed(3)} stroke={WARM_INK} strokeWidth={4.2} strokeLinecap="round">
        <line x1={26} y1={-32} x2={42} y2={-42} />
        <line x1={32} y1={-14} x2={52} y2={-16} />
        <line x1={28} y1={4} x2={45} y2={12} />
      </g>

      {/* Subtle cream ellipsis pause badge */}
      {showEllipsisChip ? (
        <g transform="translate(86, -42)">
          <rect
            x={-40}
            y={-22}
            width={80}
            height={44}
            rx={22}
            fill="#F6EFE1"
            stroke={WARM_INK}
            strokeWidth={3.6}
          />
          {[0, 1, 2].map((i) => {
            const active = Math.sin(local * 0.22 - i * 1.1) > 0.1;
            return (
              <circle
                key={`dot-${i}`}
                cx={(i - 1) * 18}
                cy={active ? -2 : 1}
                r={5.2}
                fill={WARM_INK}
                opacity={active ? 1 : 0.42}
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

/* ============================================================================
 * 6. CUTAWAY EVIDENCE CARD (`CutawayEvidenceCard`)
 * Tactile paper-cut dossier / receipt / fact card for 10–12 min 16:9 YouTube
 * essays and 9:16 mid-beat reveals.
 * ============================================================================ */

export interface EvidenceRow {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface CutawayEvidenceCardProps {
  x: number;
  y: number;
  badgeText?: string;
  headline: string;
  rows: readonly EvidenceRow[];
  variant?: "dossier" | "receipt" | "fact";
  width?: number;
  frame?: number;
  enterFrame?: number;
  rotationDeg?: number;
  footerNote?: string;
}

export const CutawayEvidenceCard: React.FC<CutawayEvidenceCardProps> = ({
  x,
  y,
  badgeText = "EXHIBIT A",
  headline,
  rows,
  variant = "dossier",
  width = 510,
  frame = 0,
  enterFrame = 0,
  rotationDeg = -2.2,
  footerNote,
}) => {
  const uid = sanitizeSvgId(useId());
  const shadowId = `ev-sh-${uid}`;

  const scale = frame < enterFrame ? 0 : popOvershoot(frame, enterFrame, 12);
  if (scale <= 0.01) return null;

  const rowCount = Math.max(1, rows.length);
  const rowH = 56;
  const height = 172 + rowCount * rowH + (footerNote ? 40 : 0);
  const hw = width * 0.5;
  const hh = height * 0.5;

  const cardBg =
    variant === "receipt" ? "#FAF7F0" : variant === "fact" ? "#EFE8D6" : "#EFE0BE";
  const accentColor =
    variant === "receipt" ? "#2E6478" : variant === "fact" ? "#5E8B6E" : "#B9443A";

  return (
    <g
      transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotationDeg.toFixed(2)}) scale(${scale.toFixed(3)})`}
    >
      <defs>
        <filter id={shadowId} x="-18%" y="-18%" width="136%" height="142%">
          <feDropShadow dx="5" dy="9" stdDeviation="6.5" floodColor="#1A121C" floodOpacity="0.36" />
        </filter>
      </defs>

      {/* Dossier folder tab on top-left */}
      {variant === "dossier" ? (
        <path
          d={`M ${-hw + 14} ${-hh + 4} L ${-hw + 26} ${-hh - 26} L ${-hw + 158} ${-hh - 26} L ${-hw + 174} ${-hh + 4} Z`}
          fill="#DECBA0"
          stroke={WARM_INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      ) : null}

      {/* Main cardstock card */}
      <rect
        x={-hw}
        y={-hh}
        width={width}
        height={height}
        rx={variant === "receipt" ? 4 : 12}
        fill={cardBg}
        stroke={WARM_INK}
        strokeWidth={4.4}
        filter={`url(#${shadowId})`}
      />

      {/* Brass fastener brad */}
      <SplitPinJoint cx={hw - 28} cy={-hh + 26} radius={5.2} variant="brass" showSlot />

      {/* Header badge stamp */}
      <rect
        x={-hw + 24}
        y={-hh + 22}
        width={Math.min(265, badgeText.length * 16.5 + 38)}
        height={40}
        rx={8}
        fill={accentColor}
        stroke={WARM_INK}
        strokeWidth={3}
      />
      <text
        x={-hw + 24 + Math.min(265, badgeText.length * 16.5 + 38) * 0.5}
        y={-hh + 43}
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={21}
        fontWeight={900}
        fill="#FFFDF8"
        letterSpacing="0.06em"
      >
        {badgeText.toUpperCase()}
      </text>

      {/* Headline */}
      <text
        x={-hw + 24}
        y={-hh + 104}
        textAnchor="start"
        fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
        fontSize={Math.round(clamp((width - 54) / Math.max(8, headline.length * 0.64), 28, 38))}
        fontWeight={900}
        fill={WARM_INK}
      >
        {headline.toUpperCase()}
      </text>
      <line
        x1={-hw + 24}
        y1={-hh + 124}
        x2={hw - 24}
        y2={-hh + 124}
        stroke={WARM_INK}
        strokeWidth={3.6}
        strokeDasharray={variant === "receipt" ? "8 5" : undefined}
      />

      {/* Evidence rows */}
      {rows.map((row, idx) => {
        const ry = -hh + 162 + idx * rowH;
        return (
          <g key={`ev-r-${idx}`}>
            {row.highlight ? (
              <rect
                x={-hw + 18}
                y={ry - 24}
                width={width - 36}
                height={46}
                rx={8}
                fill={accentColor}
                opacity={0.2}
              />
            ) : null}
            <text
              x={-hw + 26}
              y={ry}
              textAnchor="start"
              dominantBaseline="middle"
              fontFamily="'Archivo', 'Segoe UI', sans-serif"
              fontSize={25}
              fontWeight={900}
              fill="#3F302A"
            >
              {row.label.toUpperCase()}
            </text>
            <text
              x={hw - 26}
              y={ry}
              textAnchor="end"
              dominantBaseline="middle"
              fontFamily="'Archivo Black', 'Archivo', 'Segoe UI', sans-serif"
              fontSize={26}
              fontWeight={900}
              fill={row.highlight ? accentColor : WARM_INK}
            >
              {row.value.toUpperCase()}
            </text>
            {idx < rows.length - 1 ? (
              <line
                x1={-hw + 24}
                y1={ry + 28}
                x2={hw - 24}
                y2={ry + 28}
                stroke={WARM_INK}
                strokeOpacity={0.18}
                strokeWidth={2}
              />
            ) : null}
          </g>
        );
      })}

      {footerNote ? (
        <text
          x={0}
          y={hh - 24}
          textAnchor="middle"
          fontFamily="'Archivo', 'Segoe UI', sans-serif"
          fontSize={20}
          fontWeight={900}
          fill="#5C4A3D"
          letterSpacing="0.06em"
        >
          {footerNote.toUpperCase()}
        </text>
      ) : null}
    </g>
  );
};
