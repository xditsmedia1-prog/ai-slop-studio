import React from "react";
import { AbsoluteFill } from "remotion";
import { computeImpactShake } from "../SceneTransitionKit";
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
  CinematicRimGlow,
  FloatingDepthParticles,
  KineticPriceTagPop,
  RunningMoneyOdometer,
  ScreenHeaderBadge,
  VolumetricSpotlightCone,
} from "./BroPriceLightingFX";
import {
  AuctionPaddlesProp,
  GiantReceipt45MProp,
  ShareArrowCalloutProp,
  SpinningNeonDnaProp,
} from "./BroPriceProps";
import { CartoonBroRig, CartoonCalculatorProp } from "./BroPriceRigs";
import {
  type BroPriceMicroBeats,
  type BroPriceSceneWindow,
  relTrigger,
  renderBroPricePart1Scene,
  wrapBroPriceTransition,
} from "./BroPriceScenesPart1";

/* ============================================================================
 * BroPriceScenesPart2.tsx — Beats 8–14 (DNA $10M -> Running Bro -> Sister Cliffhanger)
 * Plus unified `BroPriceSceneRenderer` routing all 14 beats with clean
 * pure-code SceneTransitionKit transitions (zero opacity crossfade ghosting!).
 * ============================================================================ */

export const renderBroPricePart2Scene = (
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
     * BEAT 8 — 08_dna_ten_mil (560px Spinning Neon DNA Helix + $10,000,000)
     * ====================================================================== */
    case "08_dna_ten_mil": {
      const tenF = relTrigger(micro.ten_mil, scene.startFrame, Math.round(dur * 0.36), dur);
      const shake = computeImpactShake(localFrame, tenF, 14, 15);
      const tagPos = clampElementToZoomSafe(540, 1110, 480, 150, 1.12);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 26, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
        { frame: tenF, x: 0, y: -12, zoom: 1.1, rotate: -0.6, easing: "aeSnapZoom" },
        { frame: dur, x: 0, y: -38, zoom: 1.18, rotate: 0.4, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#082F49"
          overscanPx={240}
          bgBlurPx={1.0}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="sparkles" layer="fg" frame={globalFrame} count={10} seed={71} opacity={0.82} />
            </svg>
          }
          foregroundBlurPx={2.2}
          overlay={
            <>
              <RunningMoneyOdometer valueText={localFrame >= tenF ? "$34,537,000" : "$24,537,000"} tone="cyan" frame={globalFrame} />
              <ScreenHeaderBadge text="DNA" y={308} fill={BRO_CYAN} textColor={BRO_INK} frame={localFrame} enterFrame={0} baseFontSize={54} />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="cyber_teal_lab" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={140} bottomSpread={600} color="#22D3EE" opacity={0.32} frame={globalFrame} seed={72} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={800} radiusX={370} radiusY={430} tone="neonCyan" opacity={0.86} pulseFrame={globalFrame} />
              <SpinningNeonDnaProp x={cx} y={780} height={560} frame={globalFrame} />
              <KineticPriceTagPop
                x={tagPos.x}
                y={tagPos.y}
                priceText="+$10,000,000"
                subLabel="LIMITED EDITION"
                fill={BRO_GOLD}
                accentColor={BRO_CYAN}
                rotationDeg={3}
                frame={localFrame}
                enterFrame={tenF}
                maxWidth={540}
                showString={false}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 9 — 09_built_different (Epic sunset cape hero chewing chip!)
     * ====================================================================== */
    case "09_built_different": {
      const builtF = relTrigger(micro.built_different, scene.startFrame, Math.round(dur * 0.34), dur);
      const shake = computeImpactShake(localFrame, builtF, 12, 12);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: -38, zoom: 1.26, rotate: 0, easing: "aeEaseInOut" },
        { frame: builtF, x: 0, y: -12, zoom: 1.09, rotate: 0, easing: "aeSmoothGlide" },
        { frame: dur, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#D94646"
          overscanPx={260}
          bgBlurPx={0.4}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="sparkles" layer="fg" frame={globalFrame} count={11} seed={81} opacity={0.86} />
            </svg>
          }
          foregroundBlurPx={2.0}
          overlay={
            <>
              <RunningMoneyOdometer valueText="$34,537,000+" tone="gold" frame={globalFrame} />
              <ScreenHeaderBadge
                text="BUILT DIFFERENT"
                y={308}
                fill={BRO_GOLD}
                textColor={BRO_INK}
                frame={localFrame}
                enterFrame={Math.max(0, builtF - 6)}
                baseFontSize={50}
                maxWidth={700}
              />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="sunset_godrays" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={180} bottomSpread={720} color="#FFFBEB" opacity={0.34} frame={globalFrame} seed={82} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={840} radiusX={420} radiusY={440} tone="gold" opacity={0.94} pulseFrame={globalFrame} />

              {/* Orbiting mini gold crowns around Bro's clueless head */}
              {[0, 1, 2].map((ci) => {
                const ang = globalFrame * 0.05 + (ci * Math.PI * 2) / 3;
                const ox = cx + Math.cos(ang) * 245;
                const oy = 690 + Math.sin(ang) * 58;
                return (
                  <g key={`oc-${ci}`} transform={`translate(${ox.toFixed(1)}, ${oy.toFixed(1)}) scale(0.75)`}>
                    <polygon points="-28,16 -34,-18 -14,-2 0,-26 14,-2 34,-18 28,16" fill={BRO_GOLD} stroke={BRO_INK} strokeWidth={5} strokeLinejoin="round" />
                  </g>
                );
              })}

              {/* Heroic Useless Bro with billowing red towel cape chewing a chip */}
              <CartoonBroRig
                variant="bro"
                pose="heroCapePose"
                brow="neutral"
                mouth="chew"
                x={cx}
                y={heroFeetY - 35}
                scale={1.05}
                frame={globalFrame}
                seed={23}
                showCape
                showChipBag
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 10 — 10_debate_sell_keep (3 crisp sub-shots: <= 1.5s each!)
     *   local 0..38:   Wide auction establish + SELL OR KEEP? marquee
     *   local 39..79:  Tight 1.32x close-up onto nervously sweating Bro!
     *   local 80..123: Snap back wide as ₹1 CR (33.1s) & ₹10 CR (34.0s) shoot up
     * ====================================================================== */
    case "10_debate_sell_keep": {
      const cr1F = relTrigger(micro.one_crore, scene.startFrame, Math.round(dur * 0.65), dur);
      const cr10F = relTrigger(micro.ten_crore, scene.startFrame, Math.round(dur * 0.87), dur);
      const cutInF = 39; // ~31.77s ("at what price do you sell him?")
      const isTightSweat = localFrame >= cutInF && localFrame < cr1F;
      const shake = computeImpactShake(localFrame, cr10F, 12, 14);
      const cutFlashOp =
        localFrame >= cutInF && localFrame < cutInF + 3
          ? (1 - (localFrame - cutInF) / 3) * 0.28
          : localFrame >= cr1F && localFrame < cr1F + 4
            ? (1 - (localFrame - cr1F) / 4) * 0.34
            : 0;

      const keyframes: CameraKeyframe[] = isTightSweat
        ? [
            { frame: cutInF, x: 0, y: -155, zoom: 1.32, rotate: -1.4, easing: "aeSnapZoom" },
            { frame: cr1F - 1, x: 6, y: -168, zoom: 1.40, rotate: 1.0, easing: "aeMicroSettle" },
          ]
        : [
            { frame: 0, x: 0, y: 0, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
            { frame: cutInF - 1, x: 0, y: -8, zoom: 1.05, rotate: 0, easing: "aeSmoothGlide" },
            { frame: cr1F, x: -20, y: -12, zoom: 1.06, rotate: -0.6, easing: "aeSnapZoom" },
            { frame: cr10F, x: 20, y: -16, zoom: 1.11, rotate: 0.8, easing: "aeSnapZoom" },
            { frame: dur, x: 0, y: -20, zoom: 1.14, rotate: 0, easing: "aeMicroSettle" },
          ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor={isTightSweat ? "#2B0814" : "#380D1B"}
          overscanPx={280}
          bgBlurPx={isTightSweat ? 2.4 : 1.0}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="sparkles" layer="fg" frame={globalFrame} count={7} seed={91} opacity={0.72} />
            </svg>
          }
          foregroundBlurPx={2.2}
          overlay={
            <>
              <RunningMoneyOdometer valueText={localFrame >= cr10F ? "BID: ₹10 CR!" : localFrame >= cr1F ? "BID: ₹1 CR!" : "AUCTION LIVE"} tone="gold" frame={globalFrame} label="HIGHEST BID" />
              <ScreenHeaderBadge
                text={isTightSweat ? "NAME YOUR PRICE!" : "SELL OR KEEP?"}
                y={308}
                fill={isTightSweat ? BRO_CORAL : BRO_GOLD}
                textColor={isTightSweat ? "#FFFFFF" : BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={isTightSweat ? 44 : 48}
                marqueeBulbs
              />
              {cutFlashOp > 0.02 ? (
                <AbsoluteFill style={{ backgroundColor: "#FFD84D", opacity: cutFlashOp, pointerEvents: "none", zIndex: 35 }} />
              ) : null}
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="auction_house" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={230} targetX={460} topSpread={110} bottomSpread={460} color="#FFD84D" opacity={isTightSweat ? 0.42 : 0.3} frame={globalFrame} seed={92} />
            <VolumetricSpotlightCone originX={850} targetX={620} topSpread={110} bottomSpread={460} color="#FF4D5E" opacity={isTightSweat ? 0.44 : 0.28} frame={globalFrame} seed={93} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={isTightSweat ? 790 : 880} radiusX={370} radiusY={400} tone="crimson" opacity={isTightSweat ? 0.92 : 0.78} pulseFrame={globalFrame} />

              {/* Sweating terrified Useless Bro in the auction spotlight */}
              <CartoonBroRig
                variant="bro"
                pose="nervousSweat"
                brow="worried"
                mouth={localFrame >= cr10F ? "scream" : "shockO"}
                x={cx}
                y={heroFeetY - 35}
                scale={isTightSweat ? 0.98 : 0.92}
                frame={globalFrame}
                seed={29}
                gazeX={localFrame >= cr10F ? 6 : isTightSweat ? 2 : -6}
                showSweat
              />

              {/* Animated Auction Paddles (₹1 CR emerald vs ₹10 CR crimson) */}
              {!isTightSweat ? (
                <AuctionPaddlesProp
                  frame={globalFrame}
                  leftEnterFrame={scene.startFrame + cr1F}
                  rightEnterFrame={scene.startFrame + cr10F}
                />
              ) : null}
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 11 — 11_already_calculated (Tight Narrator interrogation + calculator!)
     * ====================================================================== */
    case "11_already_calculated": {
      const calcF = relTrigger(micro.already_calculated, scene.startFrame, Math.round(dur * 0.34), dur);
      const calcPop = localFrame < calcF ? 0 : popOvershoot(localFrame, calcF, 9);

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: -12, zoom: 1.06, rotate: 0, easing: "aeSmoothGlide" },
        { frame: calcF, x: 18, y: -28, zoom: 1.18, rotate: -0.8, easing: "aeSnapZoom" },
        { frame: dur, x: 24, y: -40, zoom: 1.3, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#0F172A"
          overscanPx={280}
          bgBlurPx={2.8}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="math" layer="fg" frame={globalFrame} count={10} seed={101} opacity={0.78} />
            </svg>
          }
          foregroundBlurPx={2.4}
          overlay={
            <>
              <RunningMoneyOdometer valueText="CALCULATING..." tone="cyan" frame={globalFrame} label="YOUR BRAIN" />
              <ScreenHeaderBadge text="BE HONEST..." y={308} fill={BRO_CYAN} textColor={BRO_INK} frame={localFrame} enterFrame={0} baseFontSize={50} />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="interrogation_bokeh" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={110} bottomSpread={540} color="#FDE68A" opacity={0.34} frame={globalFrame} seed={103} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <CinematicRimGlow x={cx} y={840} radiusX={370} radiusY={410} tone="gold" opacity={0.76} pulseFrame={globalFrame} />

            {/* Big chest-up Narrator Bro squinting knowingly into camera */}
            <CartoonBroRig
              variant="narrator"
              pose="squintLean"
              brow="cocky"
              mouth="smirk"
              x={475}
              y={heroFeetY + 20}
              scale={1.08}
              frame={globalFrame}
              seed={31}
              squint={0.44}
              gazeX={2}
            />

            {/* Giant cartoon calculator displaying ₹10,00,00,000 */}
            {calcPop > 0.01 ? (
              <CartoonCalculatorProp x={735} y={775} scale={calcPop * 0.96} frame={globalFrame} />
            ) : null}
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 12 — 12_total_45m (Giant mathematically-exact $45,000,000 receipt!)
     * ====================================================================== */
    case "12_total_45m": {
      const slamF = relTrigger(micro.forty_five_mil, scene.startFrame, Math.round(dur * 0.34), dur);
      const unroll = clamp(localFrame / Math.max(8, slamF - 2), 0, 1);
      const shake = computeImpactShake(localFrame, slamF, 18, 22);
      const flashOp = localFrame >= slamF && localFrame < slamF + 7 ? (1 - (localFrame - slamF) / 7) * 0.56 : 0;

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: -34, zoom: 1.26, rotate: 0, easing: "aeSnapZoom" },
        { frame: slamF, x: 0, y: -8, zoom: 1.08, rotate: -0.8, easing: "aeSnapZoom" },
        { frame: dur, x: 0, y: 0, zoom: 1.02, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#7C2D12"
          overscanPx={260}
          bgBlurPx={0.6}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="confetti" layer="fg" frame={globalFrame} count={16} seed={111} opacity={0.92} />
            </svg>
          }
          foregroundBlurPx={1.8}
          overlay={
            <>
              <RunningMoneyOdometer valueText="$45,000,000" tone="gold" frame={globalFrame} label="GRAND TOTAL" />
              <ScreenHeaderBadge text="GRAND TOTAL" y={308} fill={BRO_GOLD} textColor={BRO_INK} frame={localFrame} enterFrame={0} baseFontSize={50} />
              {flashOp > 0.02 ? (
                <AbsoluteFill style={{ backgroundColor: "#FFF6B3", opacity: flashOp, pointerEvents: "none", zIndex: 35 }} />
              ) : null}
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="victory_gold" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <FloatingDepthParticles theme="cash" layer="bg" frame={globalFrame} count={12} seed={112} opacity={0.65} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={810} radiusX={420} radiusY={440} tone="gold" opacity={0.94} pulseFrame={globalFrame} />
              <GiantReceipt45MProp
                x={cx}
                y={822}
                scale={0.98}
                frame={globalFrame}
                unrollProgress={unroll}
                stampFrame={scene.startFrame + slamF}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 13 — 13_share_bro_running (Running Bro chase + curved Share Arrow!)
     * ====================================================================== */
    case "13_share_bro_running": {
      const shareF = relTrigger(micro.share, scene.startFrame, 10, dur);
      // Dynamic energetic chase sprint across stage!
      const chaseShift = Math.sin((localFrame / dur) * Math.PI) * 58;

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: -16, y: 0, zoom: 1.0, rotate: -0.6, easing: "aeSmoothGlide" },
        { frame: dur, x: 24, y: -12, zoom: 1.12, rotate: 0.6, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#0284C7"
          overscanPx={240}
          bgBlurPx={0.8}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="speedStreaks" layer="fg" frame={globalFrame} count={8} seed={121} opacity={0.72} />
            </svg>
          }
          foregroundBlurPx={1.8}
          overlay={
            <>
              <RunningMoneyOdometer valueText="$45,000,000" tone="green" frame={globalFrame} label="TAG HIM" />
              <ScreenHeaderBadge
                text="SEND TO YOUR BRO →"
                y={308}
                fill={BRO_GOLD}
                textColor={BRO_INK}
                frame={localFrame}
                enterFrame={0}
                baseFontSize={44}
                maxWidth={700}
              />
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="action_street" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <FloatingDepthParticles theme="cash" layer="bg" frame={globalFrame} count={10} seed={122} opacity={0.6} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <CinematicRimGlow x={cx} y={900} radiusX={400} radiusY={340} tone="gold" opacity={0.72} pulseFrame={globalFrame} />

            {/* Useless Bro running for his life in frantic panic, strictly inside frame! */}
            <CartoonBroRig
              variant="bro"
              pose="franticSprint"
              brow="worried"
              mouth="scream"
              x={685 + chaseShift * 0.38}
              y={heroFeetY - 56}
              scale={0.86}
              facing="right"
              frame={globalFrame}
              seed={43}
              showSweat
            />

            {/* Narrator Bro sprinting behind waving upright FOR SALE $45M tag (on top so text is 100% clear!) */}
            <CartoonBroRig
              variant="narrator"
              pose="chaseTag"
              brow="cocky"
              mouth="openLaugh"
              x={265 + chaseShift * 0.45}
              y={heroFeetY - 56}
              scale={0.84}
              facing="right"
              frame={globalFrame}
              seed={41}
              showForSaleTag
            />

            {/* Bold curved arrow pointing right-down toward Share button (x <= 900) */}
            <ShareArrowCalloutProp frame={localFrame} enterFrame={Math.min(shareF, 12)} />
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    /* ======================================================================
     * BEAT 14 — 14_sister_cliffhanger (Sister cameo + glowing ??? + FOLLOW +)
     * ====================================================================== */
    case "14_sister_cliffhanger": {
      const sisF = relTrigger(micro.your_sister, scene.startFrame, Math.round(dur * 0.56), dur);
      const shake = computeImpactShake(localFrame, sisF, 12, 14);
      const qBounce = Math.sin(globalFrame * 0.16) * 10;

      const keyframes: CameraKeyframe[] = [
        { frame: 0, x: 0, y: 18, zoom: 1.0, rotate: 0, easing: "aeSmoothGlide" },
        { frame: sisF, x: 0, y: -22, zoom: 1.15, rotate: -0.9, easing: "aeSnapZoom" },
        { frame: dur, x: 0, y: -38, zoom: 1.24, rotate: 0, easing: "aeMicroSettle" },
      ];

      return (
        <VirtualCamera25D
          keyframes={keyframes}
          frame={localFrame}
          backgroundColor="#1E1038"
          overscanPx={240}
          bgBlurPx={1.2}
          foregroundLayer={
            <svg viewBox="0 0 1080 1920" style={{ width: "100%", height: "100%" }}>
              <FloatingDepthParticles theme="sparkles" layer="fg" frame={globalFrame} count={9} seed={131} opacity={0.8} />
            </svg>
          }
          foregroundBlurPx={2.2}
          overlay={
            <>
              <RunningMoneyOdometer valueText="NEXT: ???" tone="gold" frame={globalFrame} label="PART 2" />
              <ScreenHeaderBadge
                text="NEXT: YOUR SISTER"
                y={308}
                fill={BRO_CORAL}
                textColor="#FFFFFF"
                frame={localFrame}
                enterFrame={Math.min(sisF, 18)}
                baseFontSize={44}
                maxWidth={700}
              />
              {/* Non-zooming FOLLOW + pill locked cleanly above y=1320 caption band! */}
              <div
                style={{
                  position: "absolute",
                  left: VERTICAL_SAFE.minX,
                  width: VERTICAL_SAFE.contentWidth,
                  top: 1226,
                  display: "flex",
                  justifyContent: "center",
                  pointerEvents: "none",
                  zIndex: 47,
                }}
              >
                <div
                  style={{
                    padding: "10px 38px",
                    borderRadius: 999,
                    backgroundColor: BRO_GREEN,
                    border: `6px solid ${BRO_INK}`,
                    boxShadow: `0 6px 0 ${BRO_INK}`,
                    fontFamily: "ArchivoBlack, sans-serif",
                    fontSize: 34,
                    fontWeight: 900,
                    color: BRO_INK,
                    transform: `scale(${(1 + Math.sin(globalFrame * 0.2) * 0.04).toFixed(3)})`,
                  }}
                >
                  FOLLOW +
                </div>
              </div>
            </>
          }
        >
          <ParallaxPlane depth={0.5} asSvg={false} zIndex={2}>
            <BroEnvironmentBackdrop env="violet_cliffhanger" frame={globalFrame} backdropImageSrc={scene.backdropImageSrc} />
          </ParallaxPlane>
          <ParallaxPlane depth={0.85} zIndex={6}>
            <VolumetricSpotlightCone originX={540} targetX={540} topSpread={120} bottomSpread={540} color="#E879F9" opacity={0.38} frame={globalFrame} seed={132} />
          </ParallaxPlane>
          <ParallaxPlane depth={1.0} zIndex={12}>
            <g transform={`translate(${shake.x.toFixed(1)}, ${shake.y.toFixed(1)})`}>
              <CinematicRimGlow x={cx} y={810} radiusX={375} radiusY={415} tone="royalViolet" opacity={0.9} pulseFrame={globalFrame} />

              {/* Sister stepping into the spotlight cleanly above FOLLOW + pill */}
              <CartoonBroRig
                variant="sister"
                pose="sisterGlare"
                brow="annoyed"
                mouth="deadpan"
                x={cx}
                y={1165}
                scale={0.96}
                frame={globalFrame}
                seed={57}
                gazeX={-3}
              />

              {/* Huge glowing golden ??? floating price tag above right shoulder */}
              <KineticPriceTagPop
                x={740}
                y={585 + qBounce}
                priceText="???"
                fill={BRO_GOLD}
                textColor={BRO_INK}
                rotationDeg={10}
                frame={localFrame}
                enterFrame={2}
                maxWidth={260}
              />
            </g>
          </ParallaxPlane>
        </VirtualCamera25D>
      );
    }

    default:
      return null;
  }
};

/* ============================================================================
 * UNIFIED 14-BEAT SCENE RENDERER + TRANSITIONS
 * ============================================================================ */
export interface BroPriceSceneRendererProps {
  scene: BroPriceSceneWindow;
  prevScene: BroPriceSceneWindow | null;
  localFrame: number;
  globalFrame: number;
  microBeats: BroPriceMicroBeats;
}

const renderSingleScene = (
  scene: BroPriceSceneWindow,
  localFrame: number,
  globalFrame: number,
  microBeats: BroPriceMicroBeats
): React.ReactNode => {
  return (
    renderBroPricePart1Scene(scene, localFrame, globalFrame, microBeats) ??
    renderBroPricePart2Scene(scene, localFrame, globalFrame, microBeats) ??
    <AbsoluteFill style={{ backgroundColor: "#1A1026" }} />
  );
};

export const BroPriceSceneRenderer: React.FC<BroPriceSceneRendererProps> = ({
  scene,
  prevScene,
  localFrame,
  globalFrame,
  microBeats,
}) => {
  const incomingNode = renderSingleScene(scene, localFrame, globalFrame, microBeats);

  // Only render outgoing node during brief active transition frames (<= 9f)
  const needsOutgoing =
    prevScene !== null &&
    localFrame < 10 &&
    !["01_hook_lottery", "07_rehook_marrow", "11_already_calculated", "12_total_45m", "14_sister_cliffhanger"].includes(scene.id);

  const outgoingNode = needsOutgoing && prevScene
    ? renderSingleScene(
        prevScene,
        Math.max(0, prevScene.endFrame - prevScene.startFrame - 1),
        Math.max(0, prevScene.endFrame - 1),
        microBeats
      )
    : null;

  return <AbsoluteFill>{wrapBroPriceTransition(scene.id, localFrame, outgoingNode, incomingNode)}</AbsoluteFill>;
};
