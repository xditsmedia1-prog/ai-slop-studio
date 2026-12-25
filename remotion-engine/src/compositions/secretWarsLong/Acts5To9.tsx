import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { AmbientWorldFX } from "../../explainer25d/puppets/AmbientWorldFX";
import {
  PuppetStage16x9,
  WORLD_PALETTES_16X9,
} from "../../explainer25d/puppets/PuppetStage16x9";
import {
  SubBeatSequencer,
  type SubBeatSpec,
} from "../../explainer25d/puppets/SceneTransitionKit";
import { ParallaxPlane, VirtualCamera25D } from "../../explainer25d/puppets/VirtualCamera25D";
import {
  type CameraChoreographySegment,
  buildChoreographedCameraTrack,
  evaluateCameraBgBlur,
  evaluateCameraStreak,
} from "../../explainer25d/puppets/cameraCraft";
import { ShadowEdgeRect, WARM_INK } from "../../explainer25d/puppets/puppetCraft";
import {
  ACTS_5_TO_9_SUB_BEATS,
  SubBeatHero5To9,
  renderStandeeOverlay5To9,
} from "./ActSubBeats5To9";
import { LONG_HEIGHT, LONG_HORIZON_Y, LONG_WIDTH, type LongBlockSpec } from "./types";

/* ============================================================================
 * Acts5To9.tsx — Blocks 5.1..9.4 (20 blocks, 99 narration-synced sub-beats)
 * Visual Beat Density & Smooth Transition Overhaul (Step B):
 * - Every block subdivided into 4–6 sub-beats (`3.0–5.5s` VO pacing)
 * - Smooth pure-code SVG transitions via `SceneTransitionKit.tsx`:
 *   `PaperWipeTransition`, `WhipSlideTransition`, `ZoomDiveTransition`,
 *   `CardboardStandee3D` flips, and selective shock hard-cuts.
 * - True 4-plane parallax: bg (0.55x) + mid (0.85x) + hero (1.0x) + fg (1.32x, blur 3.0px)
 * - Continuity lock: Doom loses crown in 8.4b and stays crownless through 9.3!
 * - Zero opacity-crossfade ghosting, zero <Img>, zero Math.random(), zero backdropFilter.
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

function makeSubBeatCam(subBeatId: string, beatIndex: number, dur: number): CameraChoreographySegment[] {
  const d = Math.max(36, dur);
  switch (subBeatId) {
    case "5.4d":
    case "6.3e":
    case "7.2c":
    case "8.4d":
    case "9.3b":
      return [{ preset: "slowDreadCreep", startFrame: 0, durationFrames: d, fromZoom: 1.0, targetX: 0, targetY: -16, targetZoom: 1.1 }];
    case "6.3c":
    case "8.2b":
    case "8.4a":
      return [{ preset: "dutchShockSnap", startFrame: 0, durationFrames: d, targetX: 0, targetY: -12, targetZoom: 1.06, tiltSign: -1 }];
    case "9.4f":
      return [{ preset: "wideEstablish", startFrame: 0, durationFrames: d, targetX: -12, targetY: 0, targetZoom: 1.03 }];
    default: {
      const sign = beatIndex % 2 === 0 ? 1 : -1;
      return [
        {
          preset: "wideEstablish",
          startFrame: 0,
          durationFrames: d,
          targetX: sign * 22,
          targetY: beatIndex % 3 === 0 ? -12 : -4,
          targetZoom: 1.06,
        },
      ];
    }
  }
}

/** Act-specific mid-ground diorama architecture (0.85x parallax). */
const Acts5To9MidLayer: React.FC<{ act: number; blockId: string; frame: number; uid: string }> = ({
  act,
  blockId,
  frame,
  uid,
}) => {
  const lanternId = `ct-lt-${uid}`;
  if (act === 5 || act === 6) {
    return (
      <g opacity={0.62}>
        {[565, 1355].map((lx, i) => (
          <path
            key={`lanc-${i}`}
            d={`M ${lx - 38} ${LONG_HORIZON_Y - 12} L ${lx - 38} 345 Q ${lx} 255 ${lx + 38} 345 L ${lx + 38} ${LONG_HORIZON_Y - 12} Z`}
            fill="#3B4942"
            stroke="#CFA656"
            strokeWidth={3}
          />
        ))}
      </g>
    );
  }
  if (act === 7) {
    return (
      <g>
        <defs>
          <radialGradient id={lanternId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#E5BA68" stopOpacity={0.44} />
            <stop offset="60%" stopColor="#C4863A" stopOpacity={0.14} />
            <stop offset="100%" stopColor="#C4863A" stopOpacity={0} />
          </radialGradient>
        </defs>
        {[240, 355, 470, 585, 690].map((sy, i) => (
          <line key={`cs-${i}`} x1={-80} y1={sy} x2={2000} y2={sy} stroke="#1D2A2B" strokeWidth={2.4} opacity={0.34} />
        ))}
        <rect x={-120} y={195} width={2160} height={24} fill="#8A5738" stroke={WARM_INK} strokeWidth={3} />
        <line x1={-120} y1={202} x2={2040} y2={202} stroke="#C78A5B" strokeWidth={4} opacity={0.62} />
        {[260, 690, 1230, 1660].map((px, i) => (
          <rect key={`pf-${i}`} x={px - 10} y={187} width={20} height={40} rx={4} fill="#5C3B26" stroke={WARM_INK} strokeWidth={2.8} />
        ))}
        <g transform={`translate(960, ${(220 + Math.sin(frame * 0.04) * 3).toFixed(1)})`}>
          <line x1={0} y1={-40} x2={0} y2={58} stroke={WARM_INK} strokeWidth={4} />
          <circle cx={0} cy={88} r={220} fill={`url(#${lanternId})`} />
          <rect x={-22} y={56} width={44} height={56} rx={8} fill="#DFB062" stroke={WARM_INK} strokeWidth={3.4} />
          <ellipse cx={0} cy={84} rx={9} ry={14} fill="#FFF2C2" />
        </g>
      </g>
    );
  }
  if (act === 8) {
    return (
      <g opacity={0.58}>
        <path
          d={`M -60 ${LONG_HORIZON_Y - 12} L 260 ${LONG_HORIZON_Y - 68} L 540 ${LONG_HORIZON_Y - 26} L 890 ${LONG_HORIZON_Y - 82} L 1220 ${LONG_HORIZON_Y - 34} L 1560 ${LONG_HORIZON_Y - 76} L 1980 ${LONG_HORIZON_Y - 18}`}
          fill="none"
          stroke="#DFAC68"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.44 + Math.sin(frame * 0.08) * 0.14}
        />
      </g>
    );
  }
  if (blockId === "9.4") return null;
  return (
    <g>
      <polygon points="740,145 1180,145 1480,1080 560,1080" fill="#F0DFC2" opacity={0.14} />
      <path
        d={`M -160 -120 L 2080 -120 L 2080 ${LONG_HORIZON_Y + 4} L 1215 ${LONG_HORIZON_Y + 4} L 1215 395 A 255 255 0 0 0 705 395 L 705 ${LONG_HORIZON_Y + 4} L -160 ${LONG_HORIZON_Y + 4} Z`}
        fill="#4E4239"
        opacity={0.62}
      />
      <path
        d={`M 705 ${LONG_HORIZON_Y} L 705 395 A 255 255 0 0 1 1215 395 L 1215 ${LONG_HORIZON_Y}`}
        fill="none"
        stroke="#C7BBA4"
        strokeWidth={24}
      />
      <path
        d={`M 705 ${LONG_HORIZON_Y} L 705 395 A 255 255 0 0 1 1215 395 L 1215 ${LONG_HORIZON_Y}`}
        fill="none"
        stroke={WARM_INK}
        strokeWidth={4}
      />
      {[125, 1525].map((bx, idx) => (
        <g key={`lsh-${idx}`} transform={`translate(${bx}, 210)`}>
          <ShadowEdgeRect x={0} y={0} width={268} height={LONG_HORIZON_Y - 210} rx={8} fill="#4A3528" baseWidth={4} />
          {[112, 232, 352, 468].map((sy, r) => (
            <g key={`lr-${r}`}>
              <rect x={16} y={sy} width={236} height={14} rx={2} fill="#36241B" stroke={WARM_INK} strokeWidth={2} />
              {[24, 62, 102, 148, 194].map((kx, b) =>
                r === 1 && b === 2 ? (
                  <g key={`sc-${b}`} transform={`translate(${kx + 18}, ${sy - 20})`}>
                    <rect x={-16} y={-8} width={36} height={16} rx={7} fill="#E6DAC0" stroke={WARM_INK} strokeWidth={2.2} />
                    <rect x={-12} y={-24} width={36} height={16} rx={7} fill="#D9CBB0" stroke={WARM_INK} strokeWidth={2.2} />
                  </g>
                ) : (
                  <rect
                    key={`lb-${b}`}
                    x={kx}
                    y={sy - (48 + ((r * 11 + b * 9) % 26))}
                    width={28 + ((b + r) % 2) * 8}
                    height={48 + ((r * 11 + b * 9) % 26)}
                    rx={3}
                    fill={["#6E4842", "#4B6650", "#5C546B", "#9A7D4D", "#465E6E"][(b + r) % 5]}
                    stroke={WARM_INK}
                    strokeWidth={2.2}
                  />
                )
              )}
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

/** Blurred foreground framing silhouettes (1.32x parallax, blurPx: 3.0). */
const Acts5To9Foreground: React.FC<{ act: number }> = ({ act }) => {
  if (act === 5 || act === 6) {
    return (
      <g opacity={0.8}>
        <rect x={-160} y={-120} width={225} height={1320} fill="#2A2B26" />
        <rect x={1855} y={-120} width={225} height={1320} fill="#2A2B26" />
      </g>
    );
  }
  if (act === 7) {
    return (
      <g opacity={0.82}>
        <rect x={-160} y={-90} width={2240} height={130} fill="#211A15" />
        <rect x={-160} y={975} width={440} height={220} rx={12} fill="#1E1814" />
        <rect x={1660} y={975} width={440} height={220} rx={12} fill="#1E1814" />
      </g>
    );
  }
  if (act === 8) {
    return (
      <g opacity={0.86}>
        <path d="M -180 1180 L -180 790 L 35 880 L 160 1010 L 360 1180 Z" fill="#1F1518" />
        <path d="M 2100 1180 L 2100 760 L 1880 865 L 1750 995 L 1560 1180 Z" fill="#1F1518" />
      </g>
    );
  }
  return (
    <g opacity={0.82}>
      <rect x={-160} y={1000} width={2240} height={180} fill="#2A221C" />
      {[120, 310, 1610, 1800].map((bx, i) => (
        <rect key={`br-${i}`} x={bx} y={880} width={34} height={130} rx={6} fill="#362C24" />
      ))}
      <g fill="#2C3D2E">
        <ellipse cx={65} cy={125} rx={115} ry={46} transform="rotate(24 65 125)" />
        <ellipse cx={165} cy={82} rx={88} ry={34} transform="rotate(-12 165 82)" />
        <ellipse cx={1855} cy={135} rx={118} ry={48} transform="rotate(-22 1855 135)" />
        <ellipse cx={1750} cy={86} rx={85} ry={34} transform="rotate(14 1750 86)" />
      </g>
    </g>
  );
};

export const Acts5To9Renderer: React.FC<{
  block: LongBlockSpec;
  localFrame: number;
  globalFrame: number;
  isEndScreenActive: boolean;
}> = ({ block, localFrame, globalFrame, isEndScreenActive }) => {
  const uid = sanitizeId(useId());
  const dur = Math.max(48, block.endFrame - block.startFrame);
  const pal = WORLD_PALETTES_16X9[block.world];
  const beats: readonly SubBeatSpec[] = ACTS_5_TO_9_SUB_BEATS[block.id] ?? [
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
          const camTrack = buildChoreographedCameraTrack(
            makeSubBeatCam(beat.id, ctx.beatIndex, ctx.beatDuration),
            { overscanPx: 260, stageWidth: LONG_WIDTH }
          );
          const bgBlurPx =
            beat.id === "5.4d" || beat.id === "6.3e" || beat.id === "7.2c"
              ? 2.6
              : evaluateCameraBgBlur(ctx.beatFrame, camTrack.bgBlurSchedule);
          const motionStreak = evaluateCameraStreak(ctx.beatFrame, camTrack.motionStreakSchedule);
          const standeeOverlay = renderStandeeOverlay5To9(beat.id, ctx.beatFrame, globalFrame);

          return (
            <AbsoluteFill style={{ backgroundColor: pal.skyMid, overflow: "hidden" }}>
              <VirtualCamera25D
                keyframes={camTrack.keyframes}
                frame={ctx.beatFrame}
                width={LONG_WIDTH}
                height={LONG_HEIGHT}
                overscanPx={camTrack.overscanPx}
                bgBlurPx={bgBlurPx}
                motionStreak={motionStreak}
                backgroundColor={pal.skyMid}
                foregroundLayer={<Acts5To9Foreground act={block.act} />}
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
                      panXTo: ctx.beatIndex % 2 === 0 ? 12 : -12,
                      panYFrom: 0,
                      panYTo: 0,
                    }}
                    watermark={null}
                  >
                    <g />
                  </PuppetStage16x9>
                </ParallaxPlane>
                <ParallaxPlane depth="mid" zIndex={9}>
                  <Acts5To9MidLayer
                    act={block.act}
                    blockId={block.id}
                    frame={globalFrame}
                    uid={`${uid}-${beat.id}`}
                  />
                  {block.act === 8 ? (
                    <AmbientWorldFX
                      layers={["ember_drift", "ash_fall", "smoke_plumes"]}
                      width={LONG_WIDTH}
                      height={LONG_HEIGHT}
                      frame={globalFrame}
                      color="#DFAC68"
                      secondaryColor="#C9B8A4"
                      opacity={0.72}
                      planeMultiplier={0.75}
                    />
                  ) : null}
                </ParallaxPlane>
                <ParallaxPlane depth="hero" zIndex={14}>
                  <SubBeatHero5To9
                    subBeatId={beat.id}
                    beatFrame={ctx.beatFrame}
                    beatDuration={ctx.beatDuration}
                    globalFrame={globalFrame}
                    isEndScreenActive={isEndScreenActive}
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
