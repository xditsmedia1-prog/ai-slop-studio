import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import {
  PuppetStage16x9,
  WORLD_PALETTES_16X9,
} from "../../explainer25d/puppets/PuppetStage16x9";
import {
  SubBeatSequencer,
  type SubBeatSpec,
  buildShotFraming,
  computeImpactShake,
} from "../../explainer25d/puppets/SceneTransitionKit";
import { ParallaxPlane, VirtualCamera25D } from "../../explainer25d/puppets/VirtualCamera25D";
import { ShadowEdgeRect, WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import {
  ACTS_0_TO_4_SUB_BEATS,
  SubBeatHero0To4,
  getShotFraming0To4,
  renderStandeeOverlay0To4,
} from "./ActSubBeats0To4";
import { LONG_HEIGHT, LONG_HORIZON_Y, LONG_WIDTH, type LongBlockSpec } from "./types";

/* ============================================================================
 * Acts0To4.tsx — Blocks 0.1..4.4 (20 blocks, 96 narration-synced sub-beats)
 * Rover Explains v2.4.0 Master Pass:
 * - Routed through `SubBeatSequencer` + alternating AE shot framing presets
 * - 4-plane parallax: bg (0.55x) + mid (0.85x) + hero (1.0x) + fg (1.35x, blur 3.0px)
 * - Ground-rumble `computeImpactShake` on 0.1b, 0.3b, 1.3d, 3.3b, 4.1b, 4.3b
 * - Zero opacity-crossfade ghosting, zero <Img>, zero Math.random(), zero backdropFilter
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Act-specific mid-ground diorama architecture (0.85x parallax). */
const Acts0To4MidLayer: React.FC<{ act: number; subBeatId: string; frame: number; uid: string }> = ({
  act,
  subBeatId,
  frame,
  uid,
}) => {
  const breachId = `lr-br-${uid}`;
  if (act <= 1) {
    return (
      <g opacity={0.86}>
        {[-40, 1730].map((sx, idx) => (
          <g key={`arch-sh-${idx}`} transform={`translate(${sx}, 178)`}>
            <ShadowEdgeRect x={0} y={0} width={220} height={LONG_HORIZON_Y - 178} rx={6} fill="#504335" baseWidth={3.4} />
            {[105, 225, 345, 465].map((sy, r) => (
              <g key={`sr-${r}`}>
                <rect x={14} y={sy} width={192} height={14} rx={2} fill="#3B3126" stroke={WARM_INK} strokeWidth={2} />
                {[22, 54, 88, 128, 162].map((bx, b) => (
                  <rect
                    key={`bk-${b}`}
                    x={bx}
                    y={sy - (44 + ((r * 7 + b * 13) % 28))}
                    width={24 + ((b + r) % 2) * 8}
                    height={44 + ((r * 7 + b * 13) % 28)}
                    rx={3}
                    fill={["#7A5B48", "#5B6E5C", "#6E5A6C", "#8C764D", "#4F6270"][(b + r) % 5]}
                    stroke={WARM_INK}
                    strokeWidth={2}
                  />
                ))}
              </g>
            ))}
          </g>
        ))}
        {[340, 1580].map((mx, i) => (
          <g key={`fm-${i}`} transform={`translate(${mx}, ${(330 + Math.sin(frame * 0.025 + i * 2) * 10).toFixed(1)})`} opacity={0.42}>
            <polygon points="0,-78 26,-44 26,64 0,88 -26,64 -26,-44" fill="#9E8F76" stroke={WARM_INK} strokeWidth={2.4} />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g>
      <defs>
        <radialGradient id={breachId} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#F8F4EA" stopOpacity={0.95} />
          <stop offset="48%" stopColor="#CBDCE8" stopOpacity={0.62} />
          <stop offset="100%" stopColor="#5D7491" stopOpacity={0.08} />
        </radialGradient>
      </defs>
      <path
        d="M -60 220 Q 420 155 860 265 T 1980 190"
        fill="none"
        stroke="#C9A159"
        strokeWidth={2.4}
        strokeDasharray="20 18"
        opacity={0.28}
      />
      {subBeatId === "4.3b" || subBeatId === "4.3c" ? (
        <g>
          <polygon points="1030,150 1850,80 1850,920 1030,860" fill={`url(#${breachId})`} opacity={0.48} />
          <g transform="translate(1320, 480)">
            <ShadowEdgeRect x={-268} y={-288} width={536} height={576} rx={58} fill="#364152" baseWidth={5} />
            <rect x={-232} y={-252} width={464} height={504} rx={42} fill={`url(#${breachId})`} stroke={WARM_INK} strokeWidth={4.5} />
            <g fill="none" stroke="#FAF6EC" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.92}>
              <path d="M -226 -140 L -145 -85 L -165 -30 M -145 -85 L -95 -125" />
              <path d="M 226 -195 L 155 -112 L 195 -48 M 155 -112 L 118 -155" />
              <path d="M -226 165 L -150 118 L -115 170" />
              <path d="M 226 140 L 145 90 L 165 162" />
            </g>
            {[-210, -140, -70, 0, 70, 140, 210].map((rx, i) => (
              <React.Fragment key={`hr-${i}`}>
                <circle cx={rx} cy={-270} r={5} fill="#7B8798" stroke={WARM_INK} strokeWidth={1.8} />
                <circle cx={rx} cy={270} r={5} fill="#7B8798" stroke={WARM_INK} strokeWidth={1.8} />
              </React.Fragment>
            ))}
            {[
              [-245, -185, 22, -24],
              [255, -135, 28, 36],
              [-280, 75, 20, 18],
              [268, 120, 24, -42],
              [-190, -295, 18, 54],
              [210, 280, 22, -18],
            ].map(([sx, sy, sz, rot], idx) => (
              <polygon
                key={`shd-${idx}`}
                points={`0,${-sz} ${sz * 0.7},${sz * 0.2} ${-sz * 0.5},${sz * 0.8}`}
                fill="#E8F1F6"
                stroke={WARM_INK}
                strokeWidth={2.2}
                opacity={0.88}
                transform={`translate(${sx}, ${(sy + Math.sin(frame * 0.05 + idx) * 10).toFixed(1)}) rotate(${rot + frame * 0.15})`}
              />
            ))}
          </g>
        </g>
      ) : (
        <g opacity={0.44}>
          <circle cx={960} cy={430} r={340} fill="none" stroke="#8FA8C2" strokeWidth={2.2} strokeDasharray="16 14" />
          <circle cx={960} cy={430} r={425} fill="none" stroke="#C9A159" strokeWidth={1.8} strokeDasharray="10 22" />
        </g>
      )}
    </g>
  );
};

/** Blurred foreground framing silhouettes (1.35x parallax, blurPx: 3.0). */
const Acts0To4Foreground: React.FC<{ act: number }> = ({ act }) => {
  if (act <= 1) {
    return (
      <g opacity={0.82}>
        <path d="M -180 990 L 380 1015 L 430 1180 L -180 1180 Z" fill="#2A2018" />
        <rect x={-130} y={895} width={220} height={115} rx={8} fill="#3C2F23" transform="rotate(-8 -20 950)" />
        <path d="M 1560 1020 L 2100 985 L 2100 1180 L 1520 1180 Z" fill="#2A2018" />
      </g>
    );
  }
  return (
    <g opacity={0.78}>
      <path d="M -180 -120 L 130 -120 L 65 240 L 10 560 L -180 680 Z" fill="#1C1B24" />
      <path d="M 2100 -120 L 1800 -120 L 1860 280 L 1940 620 L 2100 720 Z" fill="#1C1B24" />
      <path d="M -180 1005 L 340 1030 L 380 1180 L -180 1180 Z" fill="#181620" />
      <path d="M 1580 1030 L 2100 1000 L 2100 1180 L 1540 1180 Z" fill="#181620" />
    </g>
  );
};

export const Acts0To4Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
}> = ({ block, localFrame, globalFrame }) => {
  const uid = sanitizeId(useId());
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const beats: readonly SubBeatSpec[] = ACTS_0_TO_4_SUB_BEATS[block.id] ?? [
    { id: `${block.id}a`, startFrac: 0, endFrac: 1, transition: "hard_cut" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: pal.skyMid, overflow: "hidden" }}>
      <SubBeatSequencer
        localFrame={localFrame}
        blockDuration={dur}
        beats={beats}
        width={LONG_WIDTH}
        height={LONG_HEIGHT}
        renderBeat={(beat, ctx) => {
          const spec = getShotFraming0To4(beat.id, ctx.beatIndex);
          const framing = buildShotFraming(spec.preset, ctx.beatDuration, {
            focusX: spec.focusX,
            focusY: spec.focusY,
            truckDir: spec.truckDir,
            tiltSign: spec.tiltSign,
          });
          const shake =
            beat.id === "0.1b"
              ? computeImpactShake(ctx.beatFrame, 2, 16, 16)
              : beat.id === "0.3b" || beat.id === "4.1b"
                ? computeImpactShake(ctx.beatFrame, 8, 22, 12)
                : beat.id === "1.3d" || beat.id === "3.3b"
                  ? computeImpactShake(ctx.beatFrame, 0, 26, 22)
                  : beat.id === "4.3b"
                    ? computeImpactShake(ctx.beatFrame, 4, 24, 18)
                    : { x: 0, y: 0, rotateDeg: 0, active: false };
          const standeeOverlay = renderStandeeOverlay0To4(beat.id, ctx.beatFrame, globalFrame);

          return (
            <AbsoluteFill
              style={{
                backgroundColor: pal.skyMid,
                overflow: "hidden",
                transform: shake.active
                  ? `translate3d(${shake.x}px, ${shake.y}px, 0) rotate(${shake.rotateDeg}deg)`
                  : undefined,
              }}
            >
              <VirtualCamera25D
                keyframes={framing.keyframes}
                frame={ctx.beatFrame}
                width={LONG_WIDTH}
                height={LONG_HEIGHT}
                overscanPx={framing.overscanPx}
                bgBlurPx={framing.bgBlurPx}
                backgroundColor={pal.skyMid}
                foregroundLayer={<Acts0To4Foreground act={block.act} />}
                foregroundBlurPx={3.0}
              >
                <ParallaxPlane depth="bg" asSvg={false} zIndex={4}>
                  <PuppetStage16x9
                    world={block.world}
                    horizonY={LONG_HORIZON_Y}
                    durationInFrames={Math.max(24, ctx.beatDuration)}
                    shotCamera={{
                      scaleFrom: 1.0,
                      scaleTo: 1.03,
                      panXFrom: 0,
                      panXTo: ctx.beatIndex % 2 === 0 ? -16 : 16,
                      panYFrom: 0,
                      panYTo: 0,
                    }}
                    watermark={null}
                  >
                    <g />
                  </PuppetStage16x9>
                </ParallaxPlane>
                <ParallaxPlane depth="mid" zIndex={9}>
                  <Acts0To4MidLayer
                    act={block.act}
                    subBeatId={beat.id}
                    frame={globalFrame}
                    uid={`${uid}-${beat.id}`}
                  />
                </ParallaxPlane>
                <ParallaxPlane depth="hero" zIndex={14}>
                  <SubBeatHero0To4
                    subBeatId={beat.id}
                    beatFrame={ctx.beatFrame}
                    beatDuration={ctx.beatDuration}
                    globalFrame={globalFrame}
                    uidSeed={`${uid}-${beat.id}`}
                  />
                </ParallaxPlane>
              </VirtualCamera25D>
              {standeeOverlay}
            </AbsoluteFill>
          );
        }}
      />
    </AbsoluteFill>
  );
};
