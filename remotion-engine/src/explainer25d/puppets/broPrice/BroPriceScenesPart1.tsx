import React from "react";
import { AbsoluteFill } from "remotion";
import {
  PaperWipeTransition,
  WhipSlideTransition,
  ZoomDiveTransition,
  computeImpactShake,
} from "../SceneTransitionKit";
import { ParallaxPlane, VirtualCamera25D } from "../VirtualCamera25D";
import { type CameraKeyframe } from "../cameraCraft";
import { clamp, popOvershoot } from "../puppetCraft";
import {
  VERTICAL_CANVAS,
  VERTICAL_SAFE,
  clampElementToZoomSafe,
} from "../verticalLayoutSpec";
import {
  BRO_CORAL,
  BRO_CYAN,
  BRO_GOLD,
  BRO_GREEN,
  BRO_INK,
  BroEnvironmentBackdrop,
  type BroEnvId,
  CinematicRimGlow,
  FloatingDepthParticles,
  KineticPriceTagPop,
  RunningMoneyOdometer,
  ScreenHeaderBadge,
  VolumetricSpotlightCone,
} from "./BroPriceLightingFX";
import {
  CobwebBrainBoxProp,
  GoldenMarrowBoneProp,
  KidneyHouseProp,
  LotteryBarcodeTagProp,
  MillionaireHeartProp,
  PartyCupDiscountProp,
  SmokingLungsGagProp,
} from "./BroPriceProps";
import { CartoonBroRig } from "./BroPriceRigs";

/* ============================================================================
 * BroPriceScenesPart1.tsx — Beats 1–7 (Hook -> $23M Marrow Re-Hook)
 * - 4 active depth planes: bg 0.50x / mid 0.85x / hero 1.00x / fg 1.40x
 * - Heroic fill: solo characters 600–680px tall; props 540–660px wide
 * - Micro-events every 0.8–1.5s synced directly to Whisper `microBeats`
 * - Strict verticalLayoutSpec.ts centering (x=540, [170..910], feetY<=1275)
 * - Hybrid-ready `backdropImageSrc?: string` slot on every scene wrapper
 * ============================================================================ */

export type BroPriceSceneId =
  | "01_hook_lottery"
  | "02_kidney_house"
  | "03_heart_millionaire"
  | "04_liver_discount"
  | "05_lungs_smoke"
  | "06_brain_cobweb"
  | "07_rehook_marrow"
  | "08_dna_ten_mil"
  | "09_built_different"
  | "10_debate_sell_keep"
  | "11_already_calculated"
  | "12_total_45m"
  | "13_share_bro_running"
  | "14_sister_cliffhanger";

export interface BroPriceSceneWindow {
  id: BroPriceSceneId;
  env: BroEnvId;
  startFrame: number;
  endFrame: number;
  backdropImageSrc?: string;
}

export interface BroPriceMicroBeats {
  lottery_ticket?: number;
  price_yet?: number;
  boom?: number;
  millionaire?: number;
  fifty_pct?: number;
  damaged_goods?: number;
  smoked?: number;
  value_crashed?: number;
  zero_demand?: number;
  never_used?: number;
  bone_marrow?: number;
  twenty_three_mil?: number;
  ten_mil?: number;
  built_different?: number;
  one_crore?: number;
  ten_crore?: number;
  already_calculated?: number;
  forty_five_mil?: number;
  share?: number;
  your_sister?: number;
}

/** Local trigger helper relative to scene start with graceful fallback. */
export const relTrigger = (
  abs: number | undefined,
  sceneStart: number,
  fallbackLocal: number,
  dur: number
): number => {
  if (typeof abs === "number" && Number.isFinite(abs)) {
    const r = abs - sceneStart;
    if (r >= 0 && r < dur - 4) return r;
  }
  return clamp(fallbackLocal, 0, Math.max(1, dur - 6));
};

/** Plush cartoon couch mid-ground prop for Beat 1 Living Room (raised 22px clear of captions). */
const LivingRoomSofaMid: React.FC<{ frame: number }> = ({ frame }) => (
  <g transform="translate(565, 1082)">
    {/* Floor shadow */}
    <ellipse cx={0} cy={170} rx={360} ry={34} fill={BRO_INK} opacity={0.44} />
    {/* Back cushion */}
    <rect x={-320} y={-155} width={640} height={190} rx={42} fill="#7C3AED" stroke={BRO_INK} strokeWidth={7} />
    <line x1={-105} y1={-148} x2={-105} y2={26} stroke="#5B21B6" strokeWidth={6} />
    <line x1={105} y1={-148} x2={105} y2={26} stroke="#5B21B6" strokeWidth={6} />
    {/* Seat cushions */}
    <rect x={-335} y={14} width={670} height={106} rx={30} fill="#8B5CF6" stroke={BRO_INK} strokeWidth={7} />
    {/* Armrests */}
    <rect x={-368} y={-48} width={72} height={175} rx={28} fill="#6D28D9" stroke={BRO_INK} strokeWidth={7} />
    <rect x={296} y={-48} width={72} height={175} rx={28} fill="#6D28D9" stroke={BRO_INK} strokeWidth={7} />
    {/* Wooden legs */}
    <rect x={-305} y={118} width={28} height={46} rx={6} fill="#92400E" stroke={BRO_INK} strokeWidth={5} />
    <rect x={277} y={118} width={28} height={46} rx={6} fill="#92400E" stroke={BRO_INK} strokeWidth={5} />
    {/* Scattered snack chip bag on couch corner */}
    <g transform={`translate(245, -18) rotate(${(18 + Math.sin(frame * 0.04) * 2).toFixed(1)})`}>
      <rect x={-36} y={-42} width={72} height={84} rx={10} fill="#F97316" stroke={BRO_INK} strokeWidth={5} />
      <rect x={-26} y={-18} width={52} height={34} rx={6} fill={BRO_GOLD} />
    </g>
  </g>
);

export const renderBroPricePart1Scene = (
  scene: BroPriceSceneWindow,
  localFrame: number,
  globalFrame: number,
  micro: BroPriceMicroBeats
): React.ReactNode | null => {
  const dur = Math.max(24, scene.endFrame - scene.startFrame);
  const heroFeetY = VERTICAL_SAFE.stageBand.heroFeetY; // 1275
  const cx = VERTICAL_CANVAS.centerX; // 540

  switch (scene.id) {
    /* ======================================================================
     * BEAT 1 — 01_hook_lottery (3 hard-angle sub-shots: <= 2.8s each, fadeIn=0)
     *   0.00s–1.60s (f0..f47):   Tight 1.30x close-up on Narrator + GET RICH?
     *   1.60s–4.37s (f48..f130): Wide sofa reveal (shoes raised 22px clear!)
     *   4.37s–7.07s (f131..f212): Impact punch-in on LOTTERY TICKET + laser
     * ====================================================================== */
    case "01_hook_lottery": {
      const revealWideF = 48; // 1.60s ("look at your useless bro")
      const slapF = relTrigger(micro.lottery_ticket, scene.startFrame, Math.round(dur * 0.44), dur);
      const laserF = relTrigger(micro.price_yet, scene.startFrame, Math.round(dur * 0.72), dur);
      const isTightOpen = localFrame < revealWideF;
      const shake = computeImpactShake(localFrame, slapF, 14, 15);
      const tagPop = localFrame < slapF ? 0 : popOvershoot(localFrame, slapF, 7);
      const laserProg = localFrame < laserF ? 0 : (localFrame - laserF) / Math.max(12, dur - laserF - 4);
      const snapFlashOp =
        localFrame >= slapF && localFrame < slapF + 6
          ? (1 - (localFrame - slapF) / 6) * 0.48
          : localFrame >= revealWideF && localFrame < revealWideF + 4
            ? (1 - (localFrame - revealWideF) / 4) * 0.34
            : 0;

      const keyframes: CameraKeyframe[] = isTightOpen
        ? [
            { frame: 0, x: -8, y: -32, zoom: 1.30, rotate: -1.4, easing: "aeSnapZoom" },
            { frame: revealWideF - 1, x: 4, y: -44, zoom: 1.38, rotate: 0.6, easing: "aeMicroSettle" },
          ]
        : [
            { frame: revealWideF, x: 0, y: -12, zoom: 1.0, rotate: 0, easing: "aeSnapZoom" },
            { frame: slapF - 1, x: 10, y: -24, zoom: 1.06, rotate: -0.5, easing: "aeSmoothGlide" },
            { frame: slapF, x: 34, y: -56, zoom: 1.22, rotate: -1.2, easing: "aeSnapZoom" },
            { frame: dur, x: 38, y: -64, zoom: 1.26, rotate: 0.5, easing: "aeMicroSettle" },
          ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor={isTightOpen ? "#1B1536" : "#201B3B"}
          overscanPx={280}
          bgBlurPx={isTightOpen ? 2.4 : 0.8}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="cash" layer="fg" frame={globalFrame} count={isTightOpen ? 10 : 7} seed={3} opacity={0.82} />
            </svg>
          }
          foregroundBlurPx={2.6}
          overlay={
            <>
              <RunningMoneyOdometer valueText="???" tone="gold" frame={globalFrame} label="BRO VALUE" />
              <ScreenHeaderBadge
                text={localFrame >= slapF ? "WALKING LOTTERY!" : "GET RICH?"}
                y={308}
                fill={localFrame >= slapF ? BRO_GOLD : BRO_GREEN}
                textColor={BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={50}
              />
              {snapFlashOp > 0.02 ? (
                <AbsoluteFill style={{ backgroundColor: "#FFF6B3", opacity: snapFlashOp, pointerEvents: "none", zIndex: 35 }} />
              ) : null}
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="living_room_spot" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>

          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone
              originX={isTightOpen ? 540 : 565}
              targetX={isTightOpen ? 540 : 565}
              topSpread={isTightOpen ? 130 : 110}
              bottomSpread={isTightOpen ? 560 : 520}
              color={isTightOpen ? "#4ADE80" : "#FFE58F"}
              opacity={isTightOpen ? 0.36 : 0.34}
              frame={globalFrame}
            />
            {!isTightOpen ? <LivingRoomSofaMid frame={globalFrame} /> : null}
          </ParallaxPlane>

          <ParallaxPlane depth={1.0} zIndex={12}>
            {isTightOpen ? (
              <g>
                <CinematicRimGlow x={cx} y={845} radiusX={390} radiusY={420} tone="emerald" opacity={0.82} pulseFrame={globalFrame} />
                {/* Punchy close-up opener: Narrator Bro leaning right into lens */}
                <CartoonBroRig
                  variant="narrator"
                  pose="pointRight"
                  brow="cocky"
                  mouth="openLaugh"
                  x={cx - 10}
                  y={heroFeetY - 22}
                  scale={1.12}
                  facing="right"
                  frame={globalFrame}
                  seed={3}
                  gazeX={2}
                />
              </g>
            ) : (
              <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)}) rotate(${shake.rotateDeg.toFixed(2)} 540 960)`}>
                <CinematicRimGlow x={600} y={818} radiusX={380} radiusY={400} tone="gold" opacity={localFrame >= slapF ? 0.85 : 0.45} pulseFrame={globalFrame} />

                {/* Useless Bro slouching cluelessly on raised plush sofa (clear of HIS PRICE!) */}
                <CartoonBroRig
                  variant="bro"
                  pose="couchSlouch"
                  brow={localFrame >= slapF ? "worried" : "neutral"}
                  mouth={localFrame >= slapF ? "shockO" : "chew"}
                  x={655}
                  y={heroFeetY - 67}
                  scale={1.02}
                  facing="left"
                  frame={globalFrame}
                  seed={11}
                  gazeX={localFrame >= laserF ? -4 : -2}
                />

                {/* Narrator Bro leaning in from left pointing straight at Useless Bro */}
                <CartoonBroRig
                  variant="narrator"
                  pose={localFrame >= slapF ? "slapTag" : "pointRight"}
                  brow={localFrame >= slapF ? "cocky" : "raised"}
                  mouth={localFrame >= slapF ? "openLaugh" : "grin"}
                  x={305}
                  y={heroFeetY - 62}
                  scale={1.0}
                  facing="right"
                  frame={globalFrame}
                  seed={3}
                  gazeX={6}
                />

                {/* Giant glowing LOTTERY TICKET slapped across Useless Bro's forehead */}
                {tagPop > 0.01 ? (
                  <LotteryBarcodeTagProp
                    x={635}
                    y={562}
                    scale={tagPop * 1.0}
                    rotationDeg={-7}
                    frame={globalFrame}
                    showLaser={localFrame >= laserF}
                    laserProgress={laserProg}
                  />
                ) : null}
              </g>
            )}
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 2 — 02_kidney_house ($262,000 HOUSE MONEY)
     * ====================================================================== */
    case "02_kidney_house": {
      const boomF = relTrigger(micro.boom, scene.startFrame, Math.round(dur * 0.34), dur);
      const shake = computeImpactShake(localFrame, boomF, 14, 16);
      const housePop = popOvershoot(localFrame, 0, 10);
      const tagPos = clampElementToZoomSafe(665, 1065, 380, 150, 1.16);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 12, zoom: 1.0, rotate: 0, easing: "aeSnapZoom" },
        { frame: boomF, x: 0, y: -12, zoom: 1.11, rotate: -0.9, easing: "aeSnapZoom" },
        { frame: dur, x: 14, y: -24, zoom: 1.16, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#064E3B"
          overscanPx={240}
          bgBlurPx={0.9}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="cash" layer="fg" frame={globalFrame} count={8} seed={7} opacity={0.82} />
            </svg>
          }
          foregroundBlurPx={2.6}
          overlay={
            <>
              <RunningMoneyOdometer valueText={localFrame >= boomF ? "$262,000" : "$0"} tone="green" frame={globalFrame} />
              <ScreenHeaderBadge text="KIDNEY" y={308} fill={BRO_GREEN} textColor={BRO_INK} frame={localFrame} enterFrame={0} baseFontSize={54} />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="emerald_vault" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={120} bottomSpread={580} color="#A7F3D0" opacity={0.32} frame={globalFrame} />
            <FloatingDepthParticles theme="sparkles" layer="bg" frame={globalFrame} count={14} seed={12} opacity={0.62} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)}) rotate(${shake.rotateDeg.toFixed(2)} 540 820)`}>
              <CinematicRimGlow x={cx} y={810} radiusX={390} radiusY={370} tone="emerald" opacity={0.86} pulseFrame={globalFrame} />
              <KidneyHouseProp x={cx} y={780} scale={1.16 * housePop} frame={globalFrame} />
              <KineticPriceTagPop
                x={tagPos.x}
                y={tagPos.y}
                priceText="$262,000"
                subLabel="HOUSE MONEY"
                fill={BRO_GOLD}
                accentColor={BRO_GREEN}
                rotationDeg={-5}
                frame={localFrame}
                enterFrame={boomF}
                maxWidth={430}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 3 — 03_heart_millionaire ($1,000,000 MILLIONAIRE MODE)
     * ====================================================================== */
    case "03_heart_millionaire": {
      const milF = relTrigger(micro.millionaire, scene.startFrame, Math.round(dur * 0.34), dur);
      const shake = computeImpactShake(localFrame, milF, 14, 15);
      const crownDrop = clamp((localFrame - Math.max(0, milF - 8)) / 10, 0, 1);
      const tagPos = clampElementToZoomSafe(540, 1110, 440, 150, 1.05);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: -32, zoom: 1.22, rotate: 1.1, easing: "aeSnapZoom" },
        { frame: milF, x: 0, y: 0, zoom: 1.08, rotate: 0, easing: "aeSmoothGlide" },
        { frame: dur, x: 0, y: 8, zoom: 1.02, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#4C0519"
          overscanPx={240}
          bgBlurPx={1.0}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="cash" layer="fg" frame={globalFrame} count={9} seed={21} opacity={0.8} />
            </svg>
          }
          foregroundBlurPx={2.6}
          overlay={
            <>
              <RunningMoneyOdometer valueText={localFrame >= milF ? "$1,262,000" : "$262,000"} tone="gold" frame={globalFrame} />
              <ScreenHeaderBadge text="HEART" y={308} fill={BRO_GOLD} textColor={BRO_INK} frame={localFrame} enterFrame={0} baseFontSize={54} />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="ruby_vip" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={260} targetX={540} topSpread={100} bottomSpread={480} color="#FFD84D" opacity={0.28} frame={globalFrame} seed={19} />
            <VolumetricSpotlightCone originX={820} targetX={540} topSpread={100} bottomSpread={480} color="#FB7185" opacity={0.26} frame={globalFrame} seed={29} />
            <FloatingDepthParticles theme="sparkles" layer="bg" frame={globalFrame} count={14} seed={22} opacity={0.68} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={800} radiusX={395} radiusY={395} tone="ruby" opacity={0.9} pulseFrame={globalFrame} />
              <MillionaireHeartProp x={cx} y={790} scale={1.16} frame={globalFrame} crownDropProgress={crownDrop} />
              <KineticPriceTagPop
                x={tagPos.x}
                y={tagPos.y}
                priceText="$1,000,000"
                subLabel="MILLIONAIRE MODE"
                fill={BRO_GOLD}
                accentColor={BRO_CORAL}
                rotationDeg={3}
                frame={localFrame}
                enterFrame={milF}
                maxWidth={480}
                showString={false}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 4 — 04_liver_discount (3 crisp sub-shots: <= 2.4s each!)
     *   local 0..33:  Wide club establish ($550,000, sneakers clear of caption)
     *   local 34..72: Tight 1.34x cutaway punch onto swirly dizzy eyes + cup
     *   local 73..143: Wide crimson snap for 50% OFF slam + DAMAGED GOODS
     * ====================================================================== */
    case "04_liver_discount": {
      const stampF = relTrigger(micro.fifty_pct, scene.startFrame, Math.round(dur * 0.51), dur);
      const hazF = relTrigger(micro.damaged_goods, scene.startFrame, Math.round(dur * 0.84), dur);
      const cutInF = 34; // ~11.83s ("drinks every weekend")
      const isTightCut = localFrame >= cutInF && localFrame < stampF;
      const isStamped = localFrame >= stampF;
      const shake = computeImpactShake(localFrame, stampF, 16, 20);
      const tagPos = clampElementToZoomSafe(540, 520, 390, 140, 1.12);
      const cutFlashOp =
        localFrame >= stampF && localFrame < stampF + 5
          ? (1 - (localFrame - stampF) / 5) * 0.44
          : localFrame >= cutInF && localFrame < cutInF + 3
            ? (1 - (localFrame - cutInF) / 3) * 0.28
            : 0;

      const keyframes: CameraKeyframe[] = isTightCut
        ? [
            { frame: cutInF, x: -12, y: -115, zoom: 1.34, rotate: 2.0, easing: "aeSnapZoom" },
            { frame: stampF - 1, x: 8, y: -128, zoom: 1.42, rotate: -1.6, easing: "aeMicroSettle" },
          ]
        : [
            { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
            { frame: cutInF - 1, x: 0, y: -10, zoom: 1.05, rotate: -0.6, easing: "aeSmoothGlide" },
            { frame: stampF, x: 0, y: -14, zoom: 1.08, rotate: -1.6, easing: "aeSnapZoom" },
            { frame: dur, x: 0, y: -22, zoom: 1.13, rotate: 0.9, easing: "aeMicroSettle" },
          ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor={isStamped ? "#3B0A18" : "#24104A"}
          overscanPx={280}
          bgBlurPx={isTightCut ? 2.4 : 1.1}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="partyStreamers" layer="fg" frame={globalFrame} count={8} seed={31} opacity={0.8} />
            </svg>
          }
          foregroundBlurPx={2.6}
          overlay={
            <>
              <RunningMoneyOdometer
                valueText={isStamped ? "$1,537,000" : "$1,812,000"}
                tone={isStamped ? "crash" : "gold"}
                frame={globalFrame}
              />
              <ScreenHeaderBadge
                text={isTightCut ? "EVERY WEEKEND!" : "LIVER"}
                y={308}
                fill={isStamped ? BRO_CORAL : isTightCut ? BRO_GOLD : "#C084FC"}
                textColor={isStamped ? "#FFFFFF" : BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={isTightCut ? 44 : 54}
              />
              {cutFlashOp > 0.02 ? (
                <AbsoluteFill
                  style={{
                    backgroundColor: isStamped ? "#FF4D5E" : "#F472B6",
                    opacity: cutFlashOp,
                    pointerEvents: "none",
                    zIndex: 35,
                  }}
                />
              ) : null}
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="party_club" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone
              originX={540}
              targetX={540}
              topSpread={isTightCut ? 160 : 130}
              bottomSpread={isTightCut ? 480 : 580}
              color={isStamped ? "#FF4D5E" : isTightCut ? "#FBBF24" : "#F472B6"}
              opacity={isStamped ? 0.44 : 0.34}
              frame={globalFrame}
            />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)}) rotate(${shake.rotateDeg.toFixed(2)} 540 860)`}>
              <CinematicRimGlow
                x={cx}
                y={isTightCut ? 770 : 850}
                radiusX={370}
                radiusY={410}
                tone={isStamped ? "crimson" : isTightCut ? "gold" : "royalViolet"}
                opacity={0.88}
                pulseFrame={globalFrame}
              />

              {/* Oversized dizzy Bro swaying happily (raised 20px higher clear of DAMAGED GOODS!) */}
              <CartoonBroRig
                variant="bro"
                pose="dizzyParty"
                brow="worried"
                mouth={isStamped ? "shockO" : "openLaugh"}
                x={520}
                y={heroFeetY - 45}
                scale={1.02}
                frame={globalFrame}
                seed={17}
                swirlyEyes
              />

              {/* Party cup + slamming 50% OFF rubber stamp + DAMAGED GOODS hazard tag */}
              <PartyCupDiscountProp
                x={555}
                y={905}
                scale={0.98}
                frame={globalFrame}
                stampFrame={scene.startFrame + stampF}
                hazardFrame={scene.startFrame + hazF}
              />

              {!isTightCut ? (
                <KineticPriceTagPop
                  x={tagPos.x}
                  y={tagPos.y}
                  priceText={isStamped ? "$275,000" : "$550,000"}
                  strikeOldText={isStamped ? "$550,000" : undefined}
                  fill={isStamped ? BRO_CORAL : BRO_GOLD}
                  textColor={isStamped ? "#FFFFFF" : BRO_INK}
                  rotationDeg={-3}
                  frame={localFrame}
                  enterFrame={4}
                  maxWidth={360}
                  showString={false}
                />
              ) : null}
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 5 — 05_lungs_smoke (ZERO GORE! Cloud lungs + smoke + USED + crash)
     * ====================================================================== */
    case "05_lungs_smoke": {
      const smokeF = relTrigger(micro.smoked, scene.startFrame, Math.round(dur * 0.28), dur);
      const crashF = relTrigger(micro.value_crashed, scene.startFrame, Math.round(dur * 0.62), dur);
      const shake = computeImpactShake(localFrame, crashF, 15, 18);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 12, zoom: 1.02, rotate: -0.6, easing: "aeSmoothGlide" },
        { frame: crashF, x: 0, y: -8, zoom: 1.12, rotate: -1.8, easing: "aeSnapZoom" },
        { frame: dur, x: 0, y: -16, zoom: 1.18, rotate: -2.2, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#1E293B"
          overscanPx={260}
          bgBlurPx={1.2}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="smoke" layer="fg" frame={globalFrame} count={8} seed={41} opacity={0.86} />
              {localFrame >= crashF ? (
                <FloatingDepthParticles theme="crashArrows" layer="fg" frame={globalFrame} count={6} seed={45} opacity={0.78} />
              ) : null}
            </svg>
          }
          foregroundBlurPx={3.0}
          overlay={
            <>
              <RunningMoneyOdometer
                valueText={localFrame >= crashF ? "CRASH! $0" : "$1,537,000"}
                tone={localFrame >= crashF ? "crash" : "gold"}
                frame={globalFrame}
              />
              <ScreenHeaderBadge
                text={localFrame >= crashF ? "VALUE CRASHED!" : "LUNGS"}
                y={308}
                fill={localFrame >= crashF ? BRO_CORAL : "#94A3B8"}
                textColor={localFrame >= crashF ? "#FFFFFF" : BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={50}
              />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="smoky_amber" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={140} bottomSpread={640} color="#FDE68A" opacity={0.28} frame={globalFrame} seed={44} />
            <FloatingDepthParticles theme="smoke" layer="bg" frame={globalFrame} count={9} seed={43} opacity={0.62} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)}) rotate(${shake.rotateDeg.toFixed(2)} 540 820)`}>
              <CinematicRimGlow x={cx} y={800} radiusX={390} radiusY={370} tone={localFrame >= crashF ? "crimson" : "smokyAmber"} opacity={0.8} pulseFrame={globalFrame} />

              <SmokingLungsGagProp
                x={cx}
                y={765}
                scale={1.06}
                frame={globalFrame}
                usedTagFrame={scene.startFrame + smokeF}
                crashFrame={scene.startFrame + crashF}
              />

              {/* Narrator peeking cleanly at bottom-left corner clear of captions */}
              <CartoonBroRig
                variant="narrator"
                pose="idle"
                brow="annoyed"
                mouth="deadpan"
                x={255}
                y={heroFeetY - 62}
                scale={0.62}
                facing="right"
                frame={globalFrame}
                seed={5}
                squint={0.45}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 6 — 06_brain_cobweb (Collector Box + cobweb + cute spider + $0 NEVER USED)
     * ====================================================================== */
    case "06_brain_cobweb": {
      const zeroF = relTrigger(micro.zero_demand, scene.startFrame, Math.round(dur * 0.25), dur);
      const neverF = relTrigger(micro.never_used, scene.startFrame, Math.round(dur * 0.56), dur);
      const spiderProg = clamp((localFrame - Math.max(0, zeroF - 10)) / 36, 0, 1);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 8, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
        { frame: neverF, x: 0, y: -12, zoom: 1.14, rotate: 0.4, easing: "aeSmoothGlide" },
        { frame: dur, x: 18, y: -26, zoom: 1.24, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#2E2118"
          overscanPx={280}
          bgBlurPx={2.6}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="cobweb" layer="fg" frame={globalFrame} opacity={0.82} />
            </svg>
          }
          foregroundBlurPx={2.0}
          overlay={
            <>
              <RunningMoneyOdometer valueText="$0 — MINT" tone="crash" frame={globalFrame} label="BRAIN VALUE" />
              <ScreenHeaderBadge
                text={localFrame >= zeroF ? "ZERO DEMAND" : "BRAIN"}
                y={308}
                fill={localFrame >= zeroF ? "#F472B6" : BRO_GOLD}
                textColor={BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={50}
              />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="attic_museum" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={260} targetX={540} topSpread={120} bottomSpread={540} color="#FDE68A" opacity={0.34} frame={globalFrame} moteCount={16} seed={53} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <CinematicRimGlow x={cx} y={785} radiusX={370} radiusY={390} tone="smokyAmber" opacity={0.62} pulseFrame={globalFrame} />
            <CobwebBrainBoxProp
              x={cx}
              y={775}
              scale={1.04}
              frame={globalFrame}
              spiderProgress={spiderProg}
              sealFrame={scene.startFrame + neverF}
            />
            <KineticPriceTagPop
              x={315}
              y={1140}
              priceText="$0"
              fill={BRO_CORAL}
              textColor="#FFFFFF"
              rotationDeg={-8}
              frame={localFrame}
              enterFrame={Math.max(4, zeroF - 4)}
              maxWidth={240}
            />
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 7 — 07_rehook_marrow (INSTANT ROYAL VAULT FLIP -> $23,000,000!)
     * ====================================================================== */
    case "07_rehook_marrow": {
      const boneF = relTrigger(micro.bone_marrow, scene.startFrame, Math.round(dur * 0.28), dur);
      const mil23F = relTrigger(micro.twenty_three_mil, scene.startFrame, Math.round(dur * 0.6), dur);
      const isNarratorHold = localFrame < boneF;
      const shake = computeImpactShake(localFrame, mil23F, 18, 22);
      const flashOp = localFrame >= mil23F && localFrame < mil23F + 7 ? (1 - (localFrame - mil23F) / 7) * 0.55 : 0;

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 20, zoom: 1.0, rotate: 0, easing: "aeSnapZoom" },
        { frame: Math.max(8, boneF - 1), x: 0, y: -35, zoom: 1.28, rotate: -1.4, easing: "aeSnapZoom" },
        { frame: boneF, x: 0, y: 0, zoom: 1.26, rotate: 0, easing: "aeSnapZoom" },
        { frame: mil23F, x: 0, y: -8, zoom: 1.02, rotate: 0, easing: "aeSnapZoom" },
        { frame: dur, x: 0, y: -12, zoom: 1.12, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#1E1B4B"
          overscanPx={260}
          bgBlurPx={isNarratorHold ? 2.4 : 0.8}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="embers" layer="fg" frame={globalFrame} count={11} seed={67} opacity={0.86} />
            </svg>
          }
          foregroundBlurPx={2.2}
          overlay={
            <>
              <RunningMoneyOdometer
                valueText={localFrame >= mil23F ? "$24,537,000" : "$1,537,000"}
                tone="gold"
                frame={globalFrame}
              />
              <ScreenHeaderBadge
                text={isNarratorHold ? "HOLD UP!" : "BONE MARROW"}
                y={308}
                fill={BRO_GOLD}
                textColor={BRO_INK}
                frame={localFrame}
                enterFrame={isNarratorHold ? 0 : boneF}
                baseFontSize={50}
              />
              {flashOp > 0.02 ? (
                <AbsoluteFill style={{ backgroundColor: "#FFF3A1", opacity: flashOp, pointerEvents: "none", zIndex: 35 }} />
              ) : null}
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="royal_gold_vault" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={150} bottomSpread={640} color="#FFD84D" opacity={0.36} frame={globalFrame} seed={61} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              {isNarratorHold ? (
                <>
                  <CinematicRimGlow x={cx} y={840} radiusX={370} radiusY={410} tone="royalViolet" opacity={0.86} pulseFrame={globalFrame} />
                  <CartoonBroRig
                    variant="narrator"
                    pose="snapFingers"
                    brow="raised"
                    mouth="shockO"
                    x={cx}
                    y={heroFeetY}
                    scale={1.08}
                    frame={globalFrame}
                    seed={9}
                  />
                </>
              ) : (
                <>
                  <CinematicRimGlow x={cx} y={785} radiusX={420} radiusY={420} tone="gold" opacity={0.94} pulseFrame={globalFrame} />
                  <GoldenMarrowBoneProp x={cx} y={765} scale={1.16} frame={globalFrame} />
                  <KineticPriceTagPop
                    x={cx}
                    y={1090}
                    priceText="$23,000,000"
                    subLabel="JACKPOT!"
                    fill={BRO_GOLD}
                    accentColor={BRO_CYAN}
                    rotationDeg={-3}
                    frame={localFrame}
                    enterFrame={mil23F}
                    maxWidth={560}
                    showString={false}
                  />
                </>
              )}
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    default:
      return null;
  }
};

/** Helper routing transitions between Part 1 & Part 2 cleanly with zero opacity double-exposure. */
export const wrapBroPriceTransition = (
  sceneId: BroPriceSceneId,
  localFrame: number,
  outgoingNode: React.ReactNode | null,
  incomingNode: React.ReactNode
): React.ReactNode => {
  if (!outgoingNode || sceneId === "01_hook_lottery") return incomingNode;
  switch (sceneId) {
    case "02_kidney_house":
    case "03_heart_millionaire":
    case "04_liver_discount":
    case "09_built_different":
    case "13_share_bro_running": {
      const dur = 7;
      if (localFrame >= dur) return incomingNode;
      return <WhipSlideTransition progress={(localFrame + 1) / (dur + 1)} outgoing={outgoingNode} incoming={incomingNode} direction="left" width={1080} height={1920} />;
    }
    case "06_brain_cobweb": {
      const dur = 8;
      if (localFrame >= dur) return incomingNode;
      return <WhipSlideTransition progress={(localFrame + 1) / (dur + 1)} outgoing={outgoingNode} incoming={incomingNode} direction="right" width={1080} height={1920} />;
    }
    case "05_lungs_smoke":
    case "10_debate_sell_keep": {
      const dur = 9;
      if (localFrame >= dur) return incomingNode;
      return <PaperWipeTransition progress={(localFrame + 1) / (dur + 1)} outgoing={outgoingNode} incoming={incomingNode} direction="left" width={1080} height={1920} seed={sceneId.length * 7} />;
    }
    case "08_dna_ten_mil": {
      const dur = 8;
      if (localFrame >= dur) return incomingNode;
      return <ZoomDiveTransition progress={(localFrame + 1) / (dur + 1)} outgoing={outgoingNode} incoming={incomingNode} origin="50% 42%" peakScale={1.46} width={1080} height={1920} accentRingColor="#FFD84D" />;
    }
    // Hard pattern-interrupt shock cuts
    case "07_rehook_marrow":
    case "11_already_calculated":
    case "12_total_45m":
    case "14_sister_cliffhanger":
    default:
      return incomingNode;
  }
};
