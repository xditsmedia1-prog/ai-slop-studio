import React, { useId } from "react";
import { AbsoluteFill } from "remotion";
import { AmbientWorldFX } from "../../explainer25d/puppets/AmbientWorldFX";
import {
  type ColorWorldId16x9,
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
  ACTS_5_TO_9_SUB_BEATS,
  SubBeatHero5To9,
  getShotFraming5To9,
  renderStandeeOverlay5To9,
} from "./ActSubBeats5To9";
import { LONG_HEIGHT, LONG_HORIZON_Y, LONG_WIDTH, type LongBlockSpec } from "./types";

/* ============================================================================
 * Acts5To9.tsx — Blocks 5.1..9.4 (20 blocks, 99 narration-synced sub-beats)
 * Rover Explains v2.4.0 Master Pass:
 * - Alternating AE shot framing presets (`buildShotFraming`) + rack-focus `bgBlurPx`
 * - Heavy `computeImpactShake` on Ben marching (`8.1b`/`8.1c`), Cyclops snap (`6.3c`),
 *   Thanos spine rip (`8.2b`), Gauntlet clash (`8.3a`/`8.3b`), Maker slice (`8.4a`)
 * - Cosmic starfield override for `9.1*` (rebuilding universes — NO Latverian shelves!)
 * - Continuity lock: Doom drops crown in `8.4b` and stays crownless through `9.3`
 * - Zero opacity-crossfade ghosting, zero <Img>, zero Math.random(), zero backdropFilter
 * ============================================================================ */

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Act-specific mid-ground diorama architecture (0.85x parallax). */
const Acts5To9MidLayer: React.FC<{
  act: number;
  blockId: string;
  subBeatId: string;
  frame: number;
  uid: string;
}> = ({ act, blockId, subBeatId, frame, uid }) => {
  const lanternId = `ct-lt-${uid}`;
  const nebulaId = `nb-gl-${uid}`;

  // Block 9.1 (Multiverse Rebirth): DEEP COSMIC STARFIELD + pastel nebula clouds (NOT Victor's library!)
  if (blockId === "9.1" || subBeatId.startsWith("9.1")) {
    return (
      <g>
        <defs>
          <radialGradient id={nebulaId} cx="50%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#7C56A8" stopOpacity={0.44} />
            <stop offset="48%" stopColor="#3B628A" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#241F35" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect x={-260} y={-200} width={2440} height={1480} fill={`url(#${nebulaId})`} />
        <ellipse cx={420} cy={285} rx={340} ry={160} fill="#68B894" opacity={0.14} />
        <ellipse cx={1480} cy={315} rx={360} ry={175} fill="#C26487" opacity={0.16} />
        {Array.from({ length: 34 }).map((_, i) => {
          const sx = ((i * 197 + 80) % 2100) - 90;
          const sy = ((i * 131 + 40) % 860) - 20;
          const r = 2 + (i % 4) * 1.4;
          const tw = 0.52 + Math.sin(frame * 0.08 + i * 1.7) * 0.34;
          return <circle key={`cs9-${i}`} cx={sx} cy={sy} r={r} fill="#FAF4E6" opacity={tw.toFixed(2)} />;
        })}
        <circle cx={960} cy={440} r={330} fill="none" stroke="#E5C675" strokeWidth={2.5} strokeDasharray="16 14" opacity={0.34} />
        <circle cx={960} cy={440} r={435} fill="none" stroke="#76E4F7" strokeWidth={2} strokeDasharray="10 22" opacity={0.26} />
      </g>
    );
  }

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
  // Block 9.2–9.3: Latverian arched balcony study with warm sunrise shafts & oak bookshelves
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

/** Blurred foreground framing silhouettes (1.35x parallax, blurPx: 3.0). */
const Acts5To9Foreground: React.FC<{ act: number; blockId: string }> = ({ act, blockId }) => {
  if (blockId === "9.1") {
    // Floating soft cosmic dust silhouettes for rebirth sequence
    return (
      <g opacity={0.44} fill="#E5C675">
        <circle cx={90} cy={180} r={24} />
        <circle cx={1820} cy={220} r={30} />
        <circle cx={140} cy={940} r={38} fill="#76E4F7" />
        <circle cx={1780} cy={910} r={34} fill="#C26487" />
      </g>
    );
  }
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
  // Cosmic starfield override for Block 9.1 (rebuilding universes — keeps 9.3a Latveria reveal fresh!)
  const resolvedWorld: ColorWorldId16x9 = block.id === "9.1" ? "cosmic_creation" : block.world;
  const pal = WORLD_PALETTES_16X9[resolvedWorld];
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
          const spec = getShotFraming5To9(beat.id, ctx.beatIndex);
          const framing = buildShotFraming(spec.preset, ctx.beatDuration, {
            focusX: spec.focusX,
            focusY: spec.focusY,
            truckDir: spec.truckDir,
            tiltSign: spec.tiltSign,
          });
          // Heavy deterministic ground-rumble / impact camera shakes on physical action beats!
          const stompPeriod = 14;
          const stompLocal = ctx.beatFrame - Math.floor(ctx.beatFrame / stompPeriod) * stompPeriod;
          const shake =
            beat.id === "8.1b" || beat.id === "8.1c"
              ? computeImpactShake(stompLocal, 0, 10, 11)
              : beat.id === "8.2b"
                ? computeImpactShake(ctx.beatFrame, 0, 24, 22)
                : beat.id === "6.3c" || beat.id === "8.4a"
                  ? computeImpactShake(ctx.beatFrame, 0, 18, 16)
                  : beat.id === "8.3a" || beat.id === "8.3b"
                    ? computeImpactShake(ctx.beatFrame, 2, 16, 13)
                    : { x: 0, y: 0, rotateDeg: 0, active: false };
          const standeeOverlay = renderStandeeOverlay5To9(beat.id, ctx.beatFrame, globalFrame);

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
                foregroundLayer={<Acts5To9Foreground act={block.act} blockId={block.id} />}
                foregroundBlurPx={3.0}
              >
                <ParallaxPlane depth="bg" asSvg={false} zIndex={4}>
                  <PuppetStage16x9
                    world={resolvedWorld}
                    horizonY={LONG_HORIZON_Y}
                    durationInFrames={Math.max(24, ctx.beatDuration)}
                    shotCamera={{
                      scaleFrom: 1.0,
                      scaleTo: 1.03,
                      panXFrom: 0,
                      panXTo: ctx.beatIndex % 2 === 0 ? 16 : -16,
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
                    subBeatId={beat.id}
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
