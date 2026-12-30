import React from "react";
import { AbsoluteFill } from "remotion";
import { type CameraKeyframe } from "../cameraCraft";
import { ParallaxPlane, VirtualCamera25D } from "../VirtualCamera25D";
import { clamp, popOvershoot } from "../puppetCraft";
import {
  BlushSparkles,
  PartCliffhangerLabel,
  PuddleRipples,
  RainStreaksLayer,
} from "./tsbAtmosphere";
import { LeoPuppetRig, MayaPuppetRig, SisterPuppetRig, TsbPovHandsProp } from "./tsbCharacters";
import {
  TsbCafeTableForeground,
  TsbEnvBackground,
  TsbEnvForeground,
  TsbEnvMidground,
} from "./tsbEnvironments";
import {
  BurntToastPlateProp,
  HotChocolateCupsProp,
  PhotoBoothStripProp,
  SingleHotChocolateCupProp,
  SoakedEnvelopeProp,
  WallClockProp,
  YellowUmbrellaProp,
} from "./tsbProps";
import {
  TSB_HEIGHT,
  TSB_PALETTES,
  TSB_WIDTH,
  type TsbAirportMode,
  type TsbEnvId,
  type TsbShot,
} from "./tsbTypes";

/* ============================================================================
 * tsbScenesPart1.tsx — v2.0 Grounded 36-Shot Emotional Puppet Storyboard
 * - Sidewalk walk plane y=1245 IN FRONT OF bus bench (legs y=1165).
 * - True foreground café table occlusion (TsbCafeTableForeground fgOcclusion).
 * - 1-point corridor perspective in school hallway (grounded 3-steps-behind!).
 * - Seated Leo ON bus bench holding 1 hot-chocolate cup per hand!
 * - ALL puddles/ripples locked strictly to wet sidewalk y=1205..1285.
 * - ZERO floating sky umbrellas (hand-held or POV look-down inserts!).
 * - Little Sister fixed coral raincoat sleeve & unclipped BUS sign (x=243).
 * ============================================================================ */

interface ShotStageProps {
  env: TsbEnvId;
  frame: number;
  globalFrame: number;
  keyframes: CameraKeyframe[];
  bgBlurPx?: number;
  scrollX?: number;
  doorOpen?: number;
  sepiaTint?: number;
  airportMode?: TsbAirportMode;
  hideFgRain?: boolean;
  /** True foreground occlusion rendered in hero camera space AFTER puppets (cafe table, frosted glass). */
  fgOcclusion?: React.ReactNode;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

/** Shared 4-plane 2.5D puppet stage wrapper (bg 0.55x + mid 0.85x + hero 1.0x + fgOcclusion + fg 1.35x). */
export const TsbShotStage: React.FC<ShotStageProps> = ({
  env,
  frame,
  globalFrame,
  keyframes,
  bgBlurPx = 1.6,
  scrollX = 0,
  doorOpen = 0,
  sepiaTint = 0,
  airportMode = "exterior_looking_in",
  hideFgRain = false,
  fgOcclusion,
  overlay,
  children,
}) => {
  const P = TSB_PALETTES[env];
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: P.skyTop }}>
      <VirtualCamera25D
        keyframes={keyframes}
        frame={frame}
        width={TSB_WIDTH}
        height={TSB_HEIGHT}
        backgroundColor={P.skyTop}
        bgBlurPx={bgBlurPx}
        overscanPx={260}
        drift={{ ampX: 3.2, ampY: 2.2, ampZoom: 0.004, ampRotate: 0.12, speed: 0.038 }}
        foregroundLayer={
          <TsbEnvForeground
            env={env}
            frame={globalFrame}
            airportMode={airportMode}
            hideFgRain={hideFgRain}
          />
        }
        foregroundBlurPx={2.6}
        overlay={
          <>
            {sepiaTint > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(226, 189, 134, 0.24), rgba(114, 80, 56, 0.28))",
                  opacity: sepiaTint,
                  pointerEvents: "none",
                  zIndex: 32,
                }}
              />
            )}
            {overlay}
          </>
        }
      >
        <ParallaxPlane depth="bg" zIndex={10}>
          <TsbEnvBackground env={env} frame={globalFrame} scrollX={scrollX} airportMode={airportMode} />
        </ParallaxPlane>
        <ParallaxPlane depth="mid" zIndex={15}>
          <TsbEnvMidground env={env} frame={globalFrame} scrollX={scrollX} doorOpen={doorOpen} airportMode={airportMode} />
        </ParallaxPlane>
        <ParallaxPlane depth="hero" zIndex={22}>
          {children}
        </ParallaxPlane>
        {fgOcclusion && (
          <ParallaxPlane depth="hero" zIndex={28}>
            {fgOcclusion}
          </ParallaxPlane>
        )}
      </VirtualCamera25D>
    </AbsoluteFill>
  );
};

export const renderTsbPart1Shot = (
  shot: TsbShot,
  localFrame: number,
  globalFrame: number,
  hasSisterClip = false
): React.ReactNode => {
  const dur = Math.max(12, shot.durationFrames);
  const p = clamp(localFrame / dur, 0, 1);
  const midSplit = localFrame >= Math.floor(dur * 0.5);

  const camPush = (z0 = 1.0, z1 = 1.14, x0 = 0, x1 = 0, y0 = 0, y1 = 0, rot = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: rot, easing: "aeSnapZoom" },
    { frame: dur, x: x1, y: y1, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];
  const camPull = (z0 = 1.16, z1 = 1.0, x0 = 0, y0 = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: 0, easing: "aeEaseInOut" },
    { frame: dur, x: 0, y: 0, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];

  const walkY = 1245;    // Grounded wet sidewalk IN FRONT of bench legs (y=1165), 75px clear of y=1320 captions!
  const busSeatY = 1205; // Hip sits right ON wooden bus bench plank (1030..1068)!
  const cafeSeatY = 1175; // Seated torso behind TsbCafeTableForeground (topY=978)

  switch (shot.id) {
    /* HOOK — P1 00:00: grounded sidewalk walk IN FRONT of bench, zero bench-standing! */
    case "p1_01_hook_wide":
      if (!midSplit) {
        return (
          <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} keyframes={camPush(1.02, 1.12, -20, 12, -14, -22)}>
            <MayaPuppetRig
              x={365}
              y={walkY - 8}
              scale={0.98}
              expr="warm_smile"
              frame={globalFrame}
              facing="threeQuarterRight"
              posture="walkCycle"
              gazeX={5}
              leftShoulderWet={0.45}
              umbrellaInHand={{ side: "right", tiltDeg: 22, scale: 1.24, dripping: true }}
            />
            <LeoPuppetRig
              x={655}
              y={walkY}
              scale={1.06}
              expr="neutral"
              frame={globalFrame}
              facing="threeQuarterRight"
              posture="walkCycle"
              phaseOffset={1.2}
            />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.16, 40, 0, -35, -50)}>
          <MayaPuppetRig x={495} y={walkY + 260} scale={1.7} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" gazeX={5} blushLevel={0.48} leftShoulderWet={0.5} headTiltDeg={4} />
          <BlushSparkles cx={495} cy={780} frame={globalFrame} opacity={0.55} />
        </TsbShotStage>
      );

    /* P1 00:04: Floor footprints 1, 2, 3 strictly ON wet sidewalk pavement! */
    case "p1_02_hook_feet_steps":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.8} keyframes={camPush(1.02, 1.12, -20, 20, 95, 75, -1.2)}>
          {[
            { x: 375, y: 1246, label: "1" },
            { x: 470, y: 1236, label: "2" },
            { x: 565, y: 1226, label: "3" },
          ].map((fp, i) => {
            const pop = popOvershoot(clamp((localFrame - i * 8) / 14, 0, 1));
            return (
              <g key={`fp-${i}`} transform={`translate(${fp.x} ${fp.y}) scale(${pop.toFixed(2)})`} opacity={pop > 0.05 ? 1 : 0}>
                <ellipse cx={0} cy={0} rx={30} ry={10} fill="#CBE4F5" stroke="#241726" strokeWidth={2.5} opacity={0.88} />
                <text x={0} y={-22} textAnchor="middle" fill="#FFE082" fontFamily="'Montserrat', sans-serif" fontSize={32} fontWeight={900} stroke="#241726" strokeWidth={5} paintOrder="stroke">
                  {fp.label}
                </text>
              </g>
            );
          })}
          <MayaPuppetRig x={265} y={walkY - 22} scale={0.78} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" posture="walkCycle" umbrellaInHand={{ side: "right", tiltDeg: 18, scale: 1.05 }} />
          <LeoPuppetRig x={705} y={walkY} scale={0.96} expr="neutral" frame={globalFrame} facing="threeQuarterRight" posture="walkCycle" phaseOffset={1.6} />
        </TsbShotStage>
      );

    case "p1_03_umbrella_wide":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPull(1.12, 1.0, 16, -8)}>
          <MayaPuppetRig x={385} y={walkY} scale={1.04} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" gazeX={5} leftShoulderWet={0.78} umbrellaInHand={{ side: "right", tiltDeg: 24, scale: 1.32 }} />
          <LeoPuppetRig x={665} y={walkY} scale={1.06} expr="curious" frame={globalFrame} facing="threeQuarterLeft" gazeX={-4} wetness={0} />
        </TsbShotStage>
      );

    /* P1 00:06-00:08: Hand-held umbrella close-up (NO giant floating sky umbrella!) */
    case "p1_04_umbrella_tilt_macro":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.04, 1.18, 0, -16, -30, -10)}>
          <TsbPovHandsProp variant="umbrella_hand" sleeveColor="#5A7561" wetness={0.8} frame={globalFrame}>
            <YellowUmbrellaProp x={435} y={955} anchor="handle" scale={1.92} tiltDeg={22} frame={globalFrame} dripping={true} />
          </TsbPovHandsProp>
          <RainStreaksLayer frame={globalFrame} count={48} color="#D8EEFC" opacity={0.52} strokeWidth={3.2} seed={42} />
        </TsbShotStage>
      );

    case "p1_05_sleeve_soak_cu":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.22, -20, 0, 18, -8)}>
          <MayaPuppetRig x={555} y={walkY + 320} scale={1.82} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" gazeX={4} leftShoulderWet={1.0} headTiltDeg={-4} />
          <RainStreaksLayer frame={globalFrame} count={36} color="#CBE8FB" opacity={0.48} strokeWidth={2.8} seed={15} />
        </TsbShotStage>
      );

    case "p1_06_maya_rain_shrug":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.18, 0, 0, -24, -44)}>
          <MayaPuppetRig x={540} y={walkY + 290} scale={1.78} expr="happy_squint" frame={globalFrame} facing="threeQuarterRight" leftShoulderWet={0.92} blushLevel={0.35} pose="shrug" headTiltDeg={6} />
        </TsbShotStage>
      );

    /* P1 00:12: TRUE foreground café table occlusion + seated Maya/Leo + FLAT 3/4 toast plate! */
    case "p1_07_cafe_establish":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={1.2}
          keyframes={camPull(1.12, 1.0, -20, -10)}
          fgOcclusion={
            <TsbCafeTableForeground closeup={false}>
              <BurntToastPlateProp x={535} y={992} scale={0.86} slideProgress={p * 0.35} frame={globalFrame} />
            </TsbCafeTableForeground>
          }
        >
          <MayaPuppetRig
            x={305}
            y={cafeSeatY}
            scale={1.04}
            expr="warm_smile"
            frame={globalFrame}
            facing="threeQuarterRight"
            posture="seatedLean"
            gazeX={5}
            rightArmDeg={-62}
            rightElbowDeg={-38}
          />
          <LeoPuppetRig
            x={775}
            y={cafeSeatY}
            scale={1.06}
            expr="curious"
            frame={globalFrame}
            facing="threeQuarterLeft"
            posture="seatedLean"
            gazeX={-5}
          />
        </TsbShotStage>
      );

    case "p1_08_toast_macro":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.6}
          keyframes={camPush(1.04, 1.18)}
          fgOcclusion={
            <TsbCafeTableForeground closeup={false}>
              <BurntToastPlateProp x={540} y={986} scale={1.38} slideProgress={0} frame={globalFrame} />
            </TsbCafeTableForeground>
          }
        >
          <MayaPuppetRig x={240} y={cafeSeatY + 80} scale={1.1} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" posture="seated" />
          <LeoPuppetRig x={840} y={cafeSeatY + 80} scale={1.1} expr="curious" frame={globalFrame} facing="threeQuarterLeft" posture="seated" />
        </TsbShotStage>
      );

    case "p1_09_plate_slide":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.0}
          keyframes={camPush(1.02, 1.12, -30, 30, 12, 0)}
          fgOcclusion={
            <TsbCafeTableForeground closeup={false}>
              <BurntToastPlateProp x={495} y={988} scale={1.26} slideProgress={p} frame={globalFrame} />
            </TsbCafeTableForeground>
          }
        >
          <MayaPuppetRig
            x={255}
            y={cafeSeatY + 60}
            scale={1.08}
            expr="warm_smile"
            frame={globalFrame}
            facing="threeQuarterRight"
            posture="seatedLean"
            rightArmDeg={-68 - p * 14}
            rightElbowDeg={-22}
          />
          <LeoPuppetRig x={815} y={cafeSeatY + 60} scale={1.08} expr="curious" frame={globalFrame} facing="threeQuarterLeft" posture="seated" />
        </TsbShotStage>
      );

    /* P1 00:16-00:18: Chest-up SEATED Maya BEHIND foreground tabletop (NOT shrunk behind waist!) */
    case "p1_10_maya_toast_grin":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.5}
          keyframes={camPush(1.04, 1.16, 0, 10, -16, -32)}
          fgOcclusion={
            <TsbCafeTableForeground closeup={true}>
              <BurntToastPlateProp x={555} y={1108} scale={0.94} slideProgress={0.85} frame={globalFrame} />
            </TsbCafeTableForeground>
          }
        >
          <MayaPuppetRig
            x={525}
            y={1425}
            scale={1.68}
            expr="teasing_grin"
            frame={globalFrame}
            facing="threeQuarterRight"
            posture="seatedLean"
            blushLevel={0.38}
            headTiltDeg={-4}
          />
          <BlushSparkles cx={540} cy={760} frame={globalFrame} color="#FFE4A6" opacity={0.62} />
        </TsbShotStage>
      );

    /* Photo Booth — authentic velvet interior + dispenser slot, NO stray yellow box! */
    case "p1_11_booth_establish":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPush(1.02, 1.12)}>
          <MayaPuppetRig x={405} y={walkY} scale={1.04} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" gazeX={5.5} blushLevel={0.62} />
          <LeoPuppetRig x={665} y={walkY} scale={1.12} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" gazeX={0} />
          {localFrame < 5 && <rect x={-160} y={-160} width={1400} height={2240} fill="#FFFDF5" opacity={0.72 * (1 - localFrame / 5)} />}
        </TsbShotStage>
      );

    case "p1_12_booth_curtain_strip":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.0, 1.14, 0, 0, -18, 8)}>
          {/* Brushed steel dispenser slot feeding strip cleanly downward */}
          <rect x={360} y={420} width={360} height={68} rx={14} fill="#5C6874" stroke="#241726" strokeWidth={6} />
          <rect x={410} y={462} width={260} height={18} rx={6} fill="#1E242B" />
          <PhotoBoothStripProp x={540} y={710 + p * 85} scale={1.42} rotateDeg={-2 + Math.sin(localFrame * 0.08) * 1.2} ageLabel="PHOTO BOOTH" showTape={false} />
        </TsbShotStage>
      );

    case "p1_13_maya_sidegaze_cu":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.1, 1.24, -18, 8, -26, -38)}>
          <MayaPuppetRig x={505} y={walkY + 320} scale={1.88} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" gazeX={5.5} blushLevel={0.86} headTiltDeg={5} />
          <BlushSparkles cx={505} cy={720} frame={globalFrame} color="#FFAEBC" opacity={0.65} />
        </TsbShotStage>
      );

    case "p1_14_leo_camera_goofy":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.04, 1.18, 16, 0, -18, -36, 1.8)}>
          <LeoPuppetRig x={540} y={walkY + 310} scale={1.86} expr="happy_squint" frame={globalFrame} headTiltDeg={-6} />
        </TsbShotStage>
      );

    case "p1_15_eight_years_montage":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPull(1.12, 1.0)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#2E4A6B" wetness={0} frame={globalFrame}>
            <PhotoBoothStripProp x={315} y={785} scale={1.0} rotateDeg={-9} ageLabel="AGE 10" showTape={false} />
            <PhotoBoothStripProp x={540} y={755} scale={1.1} rotateDeg={2} ageLabel="AGE 14" showTape={false} />
            <PhotoBoothStripProp x={765} y={795} scale={1.0} rotateDeg={9} ageLabel="AGE 18" showTape={false} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p1_16_leo_shrug_weird":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.04, 1.16)}>
          <LeoPuppetRig x={540} y={walkY + 290} scale={1.74} expr="confused" frame={globalFrame} pose="shrug" headTiltDeg={5} />
        </TsbShotStage>
      );

    /* School Hallway — 1-point corridor perspective! Feet grounded ON terrazzo floor y=1020..1920! */
    case "p1_17_hallway_establish":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.0} keyframes={camPush(1.0, 1.1, -24, 16)}>
          <MayaPuppetRig x={430} y={1108} scale={0.78} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" gazeX={4} />
          <LeoPuppetRig x={680} y={1245} scale={1.06} expr="teasing_grin" frame={globalFrame} facing="threeQuarterLeft" gazeX={-4} />
        </TsbShotStage>
      );

    case "p1_18_leo_tease_cu":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPush(1.06, 1.2)}>
          <LeoPuppetRig x={540} y={walkY + 320} scale={1.84} expr="teasing_grin" frame={globalFrame} facing="threeQuarterLeft" gazeX={-3} headTiltDeg={-4} />
        </TsbShotStage>
      );

    /* P1 00:32: True OTS two-shot (grounded Maya on receding floor, Leo foreground shoulder!) */
    case "p1_19_leo_question_ots":
      if (!midSplit) {
        return (
          <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.02, 1.14, -14, 14)}>
            <MayaPuppetRig x={435} y={1115} scale={0.82} expr="curious" frame={globalFrame} facing="threeQuarterRight" gazeX={5} blushLevel={0.4} />
            <LeoPuppetRig x={770} y={1450} scale={1.62} expr="curious" frame={globalFrame} facing="overShoulderBack" />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.2)}>
          <MayaPuppetRig x={540} y={walkY + 305} scale={1.8} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" gazeX={3} blushLevel={0.65} />
        </TsbShotStage>
      );

    case "p1_20_paper_strip_pocket":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.18, 0, 0, 18, -16)}>
          <TsbPovHandsProp variant="reach_card" sleeveColor="#5A7561" wetness={0} frame={globalFrame}>
            <PhotoBoothStripProp x={540} y={785 + p * 52} scale={1.36} rotateDeg={-7 + p * 8} ageLabel="KEPT" showTape={false} withNote={true} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p1_21_maya_shy_smile":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.18)}>
          <MayaPuppetRig x={540} y={walkY + 315} scale={1.84} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" blushLevel={0.78} headTiltDeg={5} />
          <BlushSparkles cx={540} cy={740} frame={globalFrame} opacity={0.78} />
        </TsbShotStage>
      );

    case "p1_22_maya_catch_cu":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.12, 1.26)}>
          <MayaPuppetRig x={540} y={walkY + 360} scale={1.96} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" blushLevel={0.65} headTiltDeg={-3} />
        </TsbShotStage>
      );

    case "p1_23_leo_blink_beat":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPull(1.16, 1.02)}>
          <LeoPuppetRig x={540} y={walkY + 305} scale={1.8} expr="curious" frame={globalFrame} facing="threeQuarterLeft" headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p1_24_college_night_sky":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} keyframes={camPull(1.14, 1.0)}>
          <LeoPuppetRig x={540} y={walkY} scale={1.06} expr="curious" frame={globalFrame} wetness={0.25} />
        </TsbShotStage>
      );

    case "p1_25_leo_nervous_room":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.18)}>
          <LeoPuppetRig x={540} y={walkY + 305} scale={1.8} expr="determined" frame={globalFrame} gazeX={-2} headTiltDeg={-2} wetness={0.35} />
        </TsbShotStage>
      );

    /* P1 00:44: SEATED Leo ON wooden bus bench holding 1 steaming cup per hand! */
    case "p1_26_bus_stop_night_wide":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.1} keyframes={camPush(1.0, 1.1)}>
          <LeoPuppetRig
            x={540}
            y={busSeatY}
            scale={1.0}
            expr="neutral"
            frame={globalFrame}
            facing="front"
            posture="seated"
            wetness={0.55}
            leftArmDeg={20}
            leftElbowDeg={-58}
            rightArmDeg={-20}
            rightElbowDeg={58}
            leftHandProp={<SingleHotChocolateCupProp scale={0.78} frame={globalFrame} phase={0} />}
            rightHandProp={<SingleHotChocolateCupProp scale={0.78} frame={globalFrame} phase={0.5} />}
          />
        </TsbShotStage>
      );

    /* Mounted station clock bracketed cleanly to shelter top awning! */
    case "p1_27_clock_eight_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.04, 1.18)}>
          <rect x={522} y={240} width={36} height={380} fill="#2B3442" stroke="#241726" strokeWidth={6} />
          <WallClockProp x={540} y={760} scale={1.55} hour={8} minute={0} />
        </TsbShotStage>
      );

    /* P1 00:46: ALL puddles & ripples strictly ON wet sidewalk plane y=1205..1285! */
    case "p1_28_heavy_pour_puddle":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.6} keyframes={camPush(1.02, 1.12, 0, 0, 90, 68)}>
          <ellipse cx={540} cy={1250} rx={395} ry={48} fill="#24385A" opacity={0.78} />
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 340, y: 1240, rx: 62, ry: 15, phase: 0, period: 22 },
              { x: 560, y: 1262, rx: 82, ry: 18, phase: 7, period: 24 },
              { x: 745, y: 1236, rx: 56, ry: 14, phase: 14, period: 20 },
            ]}
          />
          <RainStreaksLayer frame={globalFrame} count={72} speed={56} color="#CAE7FF" opacity={0.62} strokeWidth={3.5} seed={81} />
        </TsbShotStage>
      );

    /* P1 00:48: Twin steaming cups resting solidly ON the wooden bus bench plank (y=1030)! */
    case "p1_29_two_cups_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPush(1.04, 1.16, 0, 0, 42, 24)}>
          <ellipse cx={540} cy={1038} rx={170} ry={18} fill="#2E1C14" opacity={0.42} />
          <HotChocolateCupsProp x={540} y={968} scale={1.18} frame={globalFrame} twoCups={true} />
        </TsbShotStage>
      );

    case "p1_30_splash_footsteps":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.04, 1.16)}>
            <rect x={522} y={240} width={36} height={380} fill="#2B3442" stroke="#241726" strokeWidth={6} />
            <WallClockProp x={540} y={760} scale={1.52} hour={8} minute={12} />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.6} keyframes={camPush(1.02, 1.12, -20, 16, 85, 65)}>
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 420, y: 1252, rx: 96, ry: 22, phase: 0, period: 16 },
              { x: 650, y: 1240, rx: 86, ry: 20, phase: 8, period: 16 },
            ]}
            color="#E8F6FF"
            opacity={0.85}
          />
          <RainStreaksLayer frame={globalFrame} count={58} speed={52} color="#CBE6FA" opacity={0.52} strokeWidth={3.2} seed={91} />
        </TsbShotStage>
      );

    /* P1 00:56: Unclipped BUS sign + smooth shock dolly push-in */
    case "p1_31_leo_spins_grinning":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPush(1.02, 1.14, 30, -10, -18, -32)}>
          <LeoPuppetRig x={540} y={walkY + 260} scale={1.68} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" wetness={0.7} headTiltDeg={-4} />
        </TsbShotStage>
      );

    case "p1_32_shock_freeze_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.2, 0, 0, -24, -40, -1.6)}>
          <LeoPuppetRig x={540} y={walkY + 320} scale={1.86} expr="shocked" frame={globalFrame} facing="threeQuarterLeft" wetness={0.85} />
        </TsbShotStage>
      );

    /* P1 00:58: Grounded Little Sister w/ fixed coral sleeve + umbrella & envelope! */
    case "p1_33_sister_reveal_wide":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} keyframes={camPull(1.12, 1.0)}>
          <SisterPuppetRig
            x={395}
            y={walkY}
            scale={1.04}
            expr="crying"
            frame={globalFrame}
            umbrellaInHand={{ tiltDeg: -10, scale: 1.14, flipX: true }}
            propNode={<SoakedEnvelopeProp x={0} y={0} scale={0.34} frame={globalFrame} />}
          />
          <LeoPuppetRig x={700} y={walkY} scale={1.06} expr="shocked" frame={globalFrame} facing="threeQuarterLeft" wetness={0.85} />
        </TsbShotStage>
      );

    case "p1_34_sister_crying_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.18)}>
          <SisterPuppetRig x={540} y={walkY + 260} scale={1.8} expr="crying" frame={globalFrame} />
        </TsbShotStage>
      );

    /* P1 01:00: Tight POV hand-held umbrella + soaked envelope look-down (NO sky umbrella!) */
    case "p1_35_umbrella_drip_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.16)}>
          <TsbPovHandsProp variant="umbrella_hand" sleeveColor="#CC7872" wetness={0.8} frame={globalFrame}>
            <YellowUmbrellaProp x={435} y={955} anchor="handle" scale={1.72} tiltDeg={-12} frame={globalFrame} dripping={true} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p1_36_soaked_envelope_macro":
    default: {
      const cardProg = clamp((localFrame - 12) / 14, 0, 1);
      return (
        <TsbShotStage
          env="night_bus_stop"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.8}
          keyframes={camPush(1.02, 1.14)}
          overlay={
            <PartCliffhangerLabel
              label={hasSisterClip ? "PART 2 NEXT →" : "PART 2 →"}
              sublabel="What was inside Maya's envelope?"
              progress={cardProg}
            />
          }
        >
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <SoakedEnvelopeProp x={540} y={760} scale={1.36} rotateDeg={-4} openProgress={0} frame={globalFrame} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );
    }
  }
};
