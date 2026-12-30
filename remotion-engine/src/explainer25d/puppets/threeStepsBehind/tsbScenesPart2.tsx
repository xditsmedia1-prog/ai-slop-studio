import React from "react";
import { type CameraKeyframe } from "../cameraCraft";
import { clamp, popOvershoot } from "../puppetCraft";
import { clampElementToZoomSafe } from "../verticalLayoutSpec";
import {
  BlushSparkles,
  FoggyGlassOverlay,
  PartCliffhangerLabel,
  PuddleRipples,
  RainStreaksLayer,
} from "./tsbAtmosphere";
import { LeoPuppetRig, MayaPuppetRig, TsbPovHandsProp } from "./tsbCharacters";
import { TsbCafeTableForeground } from "./tsbEnvironments";
import {
  AirportSuitcaseProp,
  BoardingPassProp,
  BurntToastPlateProp,
  FallingEarbudsProp,
  PhoneClockProp,
  PhotoBoothStripProp,
  PhotoStripFanProp,
  SoakedEnvelopeProp,
  WallClockProp,
  YellowNoteCardProp,
  YellowUmbrellaProp,
} from "./tsbProps";
import { TsbShotStage } from "./tsbScenesPart1";
import { type TsbShot } from "./tsbTypes";

/* ============================================================================
 * tsbScenesPart2.tsx — v2.0 Grounded 40-Shot Emotional Finale Storyboard
 * - POV hands wrap envelopes, 14 photo strips (ZERO sky tape!), sticky notes & 8:24 phone!
 * - Boarding pass strictly clamped inside [170..910] via clampElementToZoomSafe!
 * - Bent-knee runCycle sprint w/ 14° forward lean & splashes (ZERO starfish V-legs!).
 * - Strict airportMode: exterior_looking_in (dry chairs!), interior_dry (0 rain!),
 *   and exterior_awning (Maya runToStop reunion + true over-the-shoulder glance!).
 * - FallingEarbudsProp gravity tumble + bounce on shiny dry terminal tiles.
 * ============================================================================ */

export const renderTsbPart2Shot = (
  shot: TsbShot,
  localFrame: number,
  globalFrame: number
): React.ReactNode => {
  const dur = Math.max(12, shot.durationFrames);
  const p = clamp(localFrame / dur, 0, 1);
  const midSplit = localFrame >= Math.floor(dur * 0.5);

  const walkY = 1245;       // Grounded wet sidewalk IN FRONT of bench
  const cafeSeatY = 1175;   // Behind TsbCafeTableForeground oak tabletop
  const airportSeatY = 1220; // Seated hip ON Gate 6 terminal chair seat
  const airportStandY = 1235;

  const camPush = (z0 = 1.02, z1 = 1.14, x0 = 0, x1 = 0, y0 = 0, y1 = 0, rot = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: rot, easing: "aeSnapZoom" },
    { frame: dur, x: x1, y: y1, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];
  const camPull = (z0 = 1.16, z1 = 1.0, x0 = 0, y0 = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: 0, easing: "aeEaseInOut" },
    { frame: dur, x: 0, y: 0, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];

  // Zoom-safe clamped boarding pass center (width=580*0.96=557, height=300*0.96=288)
  const safeBp = clampElementToZoomSafe(540, 785, 557, 288, 1.12);

  switch (shot.id) {
    /* HOOK — POV wet hands tearing open "For Leo" envelope under warm amber lamp! */
    case "p2_01_tear_envelope_hook":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.16, 0, 0, -18, -34)}>
            <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.9} frame={globalFrame}>
              <SoakedEnvelopeProp x={540} y={760} scale={1.36} rotateDeg={-3} openProgress={clamp(p * 1.9, 0, 1)} frame={globalFrame} />
            </TsbPovHandsProp>
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.18)}>
          <LeoPuppetRig x={540} y={walkY + 305} scale={1.78} expr="curious" frame={globalFrame} wetness={0.85} headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p2_02_lamp_light_hands":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} keyframes={camPull(1.12, 1.0)}>
          <LeoPuppetRig
            x={540}
            y={walkY}
            scale={1.08}
            expr="curious"
            frame={globalFrame}
            wetness={0.85}
            pose="hold_note"
            rightHandProp={<SoakedEnvelopeProp x={0} y={0} scale={0.4} openProgress={1} frame={globalFrame} />}
          />
        </TsbShotStage>
      );

    /* P2 00:06-00:10: POV hands holding fanned photo strips — ZERO sky tape! */
    case "p2_03_strips_cascade_wide":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPull(1.14, 1.0)}>
            <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
              <PhotoStripFanProp x={540} y={840} scale={1.18} fanProgress={clamp(p * 1.8, 0.25, 1)} />
            </TsbPovHandsProp>
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.02, 1.14)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <PhotoBoothStripProp x={390} y={795} scale={1.08} rotateDeg={-9} ageLabel="AGE 10" showTape={false} />
            <PhotoBoothStripProp x={690} y={795} scale={1.12} rotateDeg={8} ageLabel="AGE 18" showTape={false} withNote={true} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_04_strips_age_10_18":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.02, 1.12, -20, 20)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <PhotoStripFanProp x={540} y={820} scale={1.22} fanProgress={1} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_05_last_strip_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.18)}>
          <TsbPovHandsProp variant="reach_card" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <PhotoBoothStripProp x={540} y={790} scale={1.38} rotateDeg={3} ageLabel="AGE 18" showTape={false} withNote={true} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_06_yellow_note_unfold":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.02, 1.14)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <YellowNoteCardProp
              x={540}
              y={775}
              scale={0.88 + popOvershoot(clamp(p * 2.2, 0, 1)) * 0.12}
              lines={["Dear Leo,", "If you're reading this,", "I left for Gate 6..."]}
              accentLine="— Maya"
            />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_07_leo_hands_shake_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.06, 1.2, 0, 0, -18, -36, Math.sin(localFrame * 0.85) * 0.5)}>
          <LeoPuppetRig x={540} y={walkY + 320} scale={1.86} expr="sad_soft" frame={globalFrame} wetness={0.85} />
        </TsbShotStage>
      );

    /* FLASHBACK 1 — Rain clue flip (grounded on wet sidewalk + 3/4 facing!) */
    case "p2_08_fb_rain_question":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} sepiaTint={0.62} keyframes={camPush(1.02, 1.14)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.8} frame={globalFrame}>
            <YellowNoteCardProp x={540} y={760} scale={0.96} rotateDeg={-3} lines={["You thought", "I liked the rain?"]} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_09_fb_maya_shiver_cu":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} sepiaTint={0.55} keyframes={camPush(1.06, 1.2, Math.sin(localFrame * 1.1) * 3, 0)}>
          <MayaPuppetRig x={540} y={walkY + 305} scale={1.82} expr="sad_soft" frame={globalFrame} facing="threeQuarterRight" leftShoulderWet={1.0} tearLevel={0.42} headTiltDeg={-5} />
          <RainStreaksLayer frame={globalFrame} count={44} color="#CBE9FC" opacity={0.5} strokeWidth={3} seed={66} />
        </TsbShotStage>
      );

    /* P2 00:20: Grounded sidewalk walkY=1245 (NOT on bench!) + warm 3/4 facing toward each other! */
    case "p2_10_fb_leo_dry_ots":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.6} sepiaTint={0.55} keyframes={camPull(1.12, 1.0)}>
          <MayaPuppetRig x={385} y={walkY} scale={1.04} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" gazeX={5} leftShoulderWet={1.0} umbrellaInHand={{ side: "right", tiltDeg: 24, scale: 1.32 }} />
          <LeoPuppetRig x={665} y={walkY} scale={1.06} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" gazeX={-4} wetness={0} />
        </TsbShotStage>
      );

    /* FLASHBACK 2 — Flat toast on foreground oak table + seated chest-up Maya & Leo! */
    case "p2_11_fb_toast_question":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.5}
          sepiaTint={0.45}
          keyframes={camPush(1.04, 1.16)}
          fgOcclusion={
            <TsbCafeTableForeground closeup={false}>
              <BurntToastPlateProp x={540} y={988} scale={1.28} slideProgress={0.85} frame={globalFrame} />
            </TsbCafeTableForeground>
          }
        >
          <MayaPuppetRig x={260} y={cafeSeatY + 60} scale={1.08} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" posture="seated" />
          <LeoPuppetRig x={820} y={cafeSeatY + 60} scale={1.08} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" posture="seated" />
        </TsbShotStage>
      );

    case "p2_12_fb_no_close_cu":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.8}
          sepiaTint={0.45}
          keyframes={camPush(1.06, 1.18)}
          fgOcclusion={<TsbCafeTableForeground closeup={true} />}
        >
          <MayaPuppetRig x={540} y={1425} scale={1.68} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" posture="seatedLean" blushLevel={0.72} headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p2_13_fb_leo_big_smile":
      return (
        <TsbShotStage
          env="sunny_cafe"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.5}
          sepiaTint={0.4}
          keyframes={camPull(1.14, 1.02)}
          fgOcclusion={<TsbCafeTableForeground closeup={true} />}
        >
          <LeoPuppetRig x={540} y={1425} scale={1.66} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" posture="seated" />
          <BlushSparkles cx={540} cy={760} frame={globalFrame} color="#FFE4A6" opacity={0.72} />
        </TsbShotStage>
      );

    /* FLASHBACK 3 — Corridor perspective + cleanly separated side-by-side walkCycle! */
    case "p2_14_fb_walk_three_steps":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} sepiaTint={0.5} keyframes={camPush(1.02, 1.12)}>
          <MayaPuppetRig x={430} y={1108} scale={0.78} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" blushLevel={0.65} posture="walkCycle" />
          <LeoPuppetRig x={685} y={walkY} scale={1.06} expr="happy_squint" frame={globalFrame} facing="threeQuarterRight" posture="walkCycle" phaseOffset={1.2} />
        </TsbShotStage>
      );

    case "p2_15_fb_eight_years_shoes":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} sepiaTint={0.55} keyframes={camPull(1.12, 1.0)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0} frame={globalFrame}>
            <PhotoBoothStripProp x={315} y={785} scale={1.0} rotateDeg={-9} ageLabel="AGE 10" showTape={false} />
            <PhotoBoothStripProp x={540} y={755} scale={1.1} rotateDeg={2} ageLabel="AGE 14" showTape={false} />
            <PhotoBoothStripProp x={765} y={795} scale={1.0} rotateDeg={9} ageLabel="AGE 18" showTape={false} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    /* Separated arms/hands (360px gap — ZERO white outline blob!) */
    case "p2_16_fb_beside_shadow":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} sepiaTint={0.45} keyframes={camPush(1.02, 1.14)}>
          <MayaPuppetRig x={365} y={walkY} scale={1.04} expr="shy_blush" frame={globalFrame} facing="threeQuarterRight" posture="walkCycle" blushLevel={0.9} gazeX={5} />
          <LeoPuppetRig x={720} y={walkY} scale={1.06} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" posture="walkCycle" phaseOffset={1.1} gazeX={-4} />
        </TsbShotStage>
      );

    case "p2_17_fb_maya_blush_macro":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={3.0} sepiaTint={0.28} keyframes={camPush(1.12, 1.28)}>
          <circle cx={540} cy={700} r={280} fill="#FF9EB0" opacity={0.24} />
          <MayaPuppetRig x={540} y={walkY + 395} scale={2.08} expr="shy_blush" frame={globalFrame} blushLevel={1.0} headTiltDeg={7} />
          <BlushSparkles cx={540} cy={670} frame={globalFrame} color="#FF9EB0" opacity={0.95} />
        </TsbShotStage>
      );

    case "p2_18_fb_leo_laugh_bokeh":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} sepiaTint={0.35} keyframes={camPull(1.16, 1.02)}>
          <LeoPuppetRig x={540} y={walkY + 310} scale={1.82} expr="happy_squint" frame={globalFrame} />
        </TsbShotStage>
      );

    /* BACK TO REALITY — Zoom-safe Boarding Pass & Hand-held 8:24 Phone! */
    case "p2_19_note_bottom_whip":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.02, 1.14)}>
            <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
              <YellowNoteCardProp x={540} y={760} scale={0.92} lines={["Flight 412 · Gate 6", "Boarding 9:05 PM"]} accentLine="DON'T BE LATE." />
            </TsbPovHandsProp>
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.2)}>
          <LeoPuppetRig x={540} y={walkY + 310} scale={1.82} expr="shocked" frame={globalFrame} wetness={0.9} />
        </TsbShotStage>
      );

    /* P2 00:40-00:42: Strictly zoom-safe clamped BoardingPassProp (zero left clipping or thumb overlap!) */
    case "p2_20_ticket_stamp_macro": {
      const stampPop = popOvershoot(clamp(localFrame / 10, 0, 1));
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.0, 1.07, 0, 0, 0, -6, -1.0)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <BoardingPassProp x={safeBp.x} y={safeBp.y} scale={0.9} rotateDeg={-2} stampScale={stampPop} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );
    }

    case "p2_21_boarding_905_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.02, 1.08, 0, 0, -8, -14)}>
          <TsbPovHandsProp variant="two_hands_hold" sleeveColor="#172538" wetness={0.85} frame={globalFrame}>
            <BoardingPassProp x={safeBp.x} y={safeBp.y} scale={0.9} rotateDeg={0} stampScale={1} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    /* P2 00:44: 8:24 Phone held solidly inside Leo's wet hand (zero text occlusion!) */
    case "p2_22_phone_824_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.02, 1.12)}>
          <TsbPovHandsProp variant="phone_grip" sleeveColor="#172538" wetness={0.9} frame={globalFrame}>
            <PhoneClockProp x={540} y={780} scale={1.12} timeText="8:24" subText="41 MIN TO GATE 6" frame={globalFrame} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    case "p2_23_leo_resolve_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.06, 1.22, 0, 0, -24, -40, -1.2)}>
          <LeoPuppetRig x={540} y={walkY + 325} scale={1.88} expr="determined" frame={globalFrame} wetness={0.95} />
        </TsbShotStage>
      );

    /* P2 00:46: Umbrella snapped open IN-HAND as Leo launches into sprint! */
    case "p2_24_grab_umbrella":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.04, 1.14)}>
          <TsbPovHandsProp variant="umbrella_hand" sleeveColor="#172538" wetness={0.95} frame={globalFrame}>
            <YellowUmbrellaProp x={435} y={955} anchor="handle" scale={1.58} tiltDeg={16 + p * 16} frame={globalFrame} />
          </TsbPovHandsProp>
        </TsbShotStage>
      );

    /* P2 00:48: TRUE bent-knee runCycle sprint w/ 14° forward lean & splashes (ZERO starfish!) */
    case "p2_25_sprint_wide_left":
      return (
        <TsbShotStage env="rain_sprint_street" frame={localFrame} globalFrame={globalFrame} scrollX={localFrame * 34} bgBlurPx={1.5} keyframes={camPush(1.02, 1.12, -16, 16)}>
          {/* Animated sidewalk shoe-to-puddle splashes behind Leo */}
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 430, y: 1254, rx: 86, ry: 18, phase: 0, period: 14 },
              { x: 560, y: 1262, rx: 64, ry: 14, phase: 7, period: 14 },
            ]}
            color="#E8F6FF"
            opacity={0.78}
          />
          <LeoPuppetRig
            x={520}
            y={walkY}
            scale={1.08}
            expr="determined"
            frame={globalFrame + 14}
            facing="threeQuarterRight"
            posture="runCycle"
            wetness={1.0}
            leftArmDeg={52 + Math.sin(globalFrame * 0.34) * 18}
            leftElbowDeg={-54}
            umbrellaInHand={{ side: "right", tiltDeg: 22, scale: 1.04, dripping: false }}
          />
        </TsbShotStage>
      );

    case "p2_26_sprint_puddle_feet":
      return (
        <TsbShotStage env="rain_sprint_street" frame={localFrame} globalFrame={globalFrame} scrollX={localFrame * 42} bgBlurPx={2.0} keyframes={camPush(1.04, 1.16)}>
          <rect x={522} y={240} width={36} height={380} fill="#2B3442" stroke="#241726" strokeWidth={6} />
          <WallClockProp x={540} y={760} scale={1.48} hour={8} minute={58} />
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 380, y: 1245, rx: 100, ry: 20, phase: 0, period: 14 },
              { x: 700, y: 1235, rx: 86, ry: 18, phase: 7, period: 14 },
            ]}
          />
        </TsbShotStage>
      );

    /* AIRPORT TERMINAL — strict exterior_looking_in vs interior_dry vs exterior_awning! */
    case "p2_27_terminal_arrive_wide":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_looking_in" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={0} keyframes={camPull(1.12, 1.0)}>
          <LeoPuppetRig x={540} y={airportStandY} scale={1.02} expr="determined" frame={globalFrame} wetness={1.0} umbrellaInHand={{ side: "right", tiltDeg: -10, scale: 1.12 }} />
        </TsbShotStage>
      );

    case "p2_28_leo_soaked_breath":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_looking_in" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={0} keyframes={camPush(1.06, 1.18)}>
          <LeoPuppetRig x={540} y={airportStandY + 315} scale={1.84} expr="curious" frame={globalFrame} wetness={1.0} />
        </TsbShotStage>
      );

    /* P2 00:54-00:58: Seated Maya IN Gate 6 chair, DRY interior behind frosted glass! */
    case "p2_29_maya_inside_wide":
      return (
        <TsbShotStage
          env="airport_terminal"
          airportMode="exterior_looking_in"
          hideFgRain={true}
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={1.4}
          doorOpen={0}
          keyframes={camPush(1.02, 1.12)}
          fgOcclusion={<FoggyGlassOverlay frame={globalFrame} fogOpacity={0.22} dropletCount={24} />}
        >
          <AirportSuitcaseProp x={608} y={1195} scale={1.02} />
          <MayaPuppetRig
            x={468}
            y={airportSeatY}
            scale={1.02}
            expr="sad_soft"
            frame={globalFrame}
            facing="threeQuarterLeft"
            posture="seated"
            hasEarbuds={true}
            tearLevel={0.45}
            headTiltDeg={7}
            rightArmDeg={-42}
            rightElbowDeg={-10}
          />
        </TsbShotStage>
      );

    case "p2_30_suitcase_floor_cu":
      return (
        <TsbShotStage
          env="airport_terminal"
          airportMode="exterior_looking_in"
          hideFgRain={true}
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.2}
          doorOpen={0}
          keyframes={camPush(1.04, 1.16, 28, 8, 30, 0)}
          fgOcclusion={<FoggyGlassOverlay frame={globalFrame} fogOpacity={0.26} dropletCount={28} />}
        >
          <AirportSuitcaseProp x={660} y={1205} scale={1.24} />
          <MayaPuppetRig x={435} y={airportSeatY + 210} scale={1.58} expr="sad_soft" frame={globalFrame} facing="threeQuarterRight" posture="seatedLean" hasEarbuds={true} tearLevel={0.75} headTiltDeg={10} />
        </TsbShotStage>
      );

    case "p2_31_glass_tap_macro":
      return (
        <TsbShotStage
          env="airport_terminal"
          airportMode="exterior_looking_in"
          hideFgRain={true}
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.4}
          doorOpen={0}
          keyframes={camPush(1.04, 1.16)}
          fgOcclusion={<FoggyGlassOverlay frame={localFrame} fogOpacity={0.28} dropletCount={26} tapFrame={10} tapX={710} tapY={790} />}
        >
          <MayaPuppetRig
            x={475}
            y={airportSeatY + 170}
            scale={1.42}
            expr="sad_soft"
            frame={globalFrame}
            facing={localFrame > 14 ? "threeQuarterRight" : "front"}
            posture="seated"
            hasEarbuds={true}
            tearLevel={0.65}
          />
        </TsbShotStage>
      );

    case "p2_32_maya_eyes_snap":
      return (
        <TsbShotStage
          env="airport_terminal"
          airportMode="exterior_looking_in"
          hideFgRain={true}
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={2.6}
          doorOpen={0}
          keyframes={camPush(1.08, 1.24)}
          fgOcclusion={<FoggyGlassOverlay frame={globalFrame} fogOpacity={0.14} dropletCount={14} />}
        >
          <MayaPuppetRig x={540} y={airportSeatY + 305} scale={1.88} expr="shocked" frame={globalFrame} facing="threeQuarterRight" posture="seated" hasEarbuds={true} tearLevel={0.85} />
        </TsbShotStage>
      );

    /* P2 01:00: DRY terminal floor + gravity-tumbled bouncing earbuds! */
    case "p2_33_earbuds_drop_macro":
      return (
        <TsbShotStage env="airport_terminal" airportMode="interior_dry" hideFgRain={true} frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} doorOpen={0.16} keyframes={camPush(1.04, 1.14)}>
          <FallingEarbudsProp progress={p} floorY={1135} />
        </TsbShotStage>
      );

    /* P2 01:02: Bent-knee runCycle sprint out through sliding glass doors! */
    case "p2_34_doors_slide_open":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} doorOpen={clamp(p * 1.4, 0, 1)} keyframes={camPull(1.12, 1.0)}>
          <MayaPuppetRig x={540} y={airportStandY} scale={1.08} expr="laugh_tears" frame={globalFrame} facing="threeQuarterRight" posture="runCycle" />
        </TsbShotStage>
      );

    /* P2 01:04: Smooth easeOutCubic runToStop reunion (ZERO frozen scissor-X legs!) */
    case "p2_35_maya_runs_out_rain":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={1} keyframes={camPush(1.02, 1.12)}>
          <MayaPuppetRig
            x={395 + clamp(p * 1.5, 0, 1) * 45}
            y={airportStandY}
            scale={1.08}
            expr="laugh_tears"
            frame={globalFrame}
            facing="threeQuarterRight"
            posture="runToStop"
            stopProgress={clamp(p * 1.45, 0, 1)}
            tearLevel={0.9}
            blushLevel={0.75}
          />
          <LeoPuppetRig x={720} y={airportStandY} scale={1.08} expr="warm_smile" frame={globalFrame} facing="threeQuarterLeft" wetness={1.0} />
          <RainStreaksLayer frame={globalFrame} count={48} color="#D8EEFF" opacity={0.44} strokeWidth={3} seed={99} />
        </TsbShotStage>
      );

    case "p2_36_maya_tears_laugh_cu":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={1} keyframes={camPush(1.06, 1.2)}>
          <MayaPuppetRig x={540} y={airportStandY + 320} scale={1.88} expr="laugh_tears" frame={globalFrame} facing="threeQuarterRight" tearLevel={1.0} blushLevel={0.95} headTiltDeg={-4} />
          <BlushSparkles cx={540} cy={700} frame={globalFrame} color="#FFE4A6" opacity={0.9} />
        </TsbShotStage>
      );

    /* SYMMETRY FINALE — Outside awning rainlight! */
    case "p2_37_leo_steps_back_wide":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={1} keyframes={camPull(1.12, 1.0)}>
          <MayaPuppetRig x={665} y={airportStandY} scale={1.04} expr="warm_smile" frame={globalFrame} facing="threeQuarterLeft" tearLevel={0.55} blushLevel={0.8} />
          <LeoPuppetRig x={380 - p * 30} y={airportStandY} scale={1.04} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" wetness={1.0} posture="walkCycle" umbrellaInHand={{ side: "right", tiltDeg: 24, scale: 1.3 }} />
        </TsbShotStage>
      );

    /* P2 01:10: TRUE over-the-shoulder glance back at Leo under warm umbrella rainlight! */
    case "p2_38_umbrella_tilt_over_maya":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} doorOpen={1} keyframes={camPush(1.02, 1.12)}>
          <LeoPuppetRig
            x={340}
            y={airportStandY}
            scale={1.04}
            expr="warm_smile"
            frame={globalFrame}
            facing="threeQuarterRight"
            posture="walkCycle"
            wetness={1.0}
            leftArmDeg={20}
            leftElbowDeg={-12}
            gazeX={5}
            umbrellaInHand={{ side: "right", tiltDeg: 26, scale: 1.38 }}
          />
          <MayaPuppetRig
            x={692}
            y={airportStandY}
            scale={1.04}
            expr="shy_blush"
            frame={globalFrame}
            backBody={true}
            facing="threeQuarterLeft"
            posture="walkCycle"
            phaseOffset={1.4}
            leftArmDeg={22}
            rightArmDeg={-22}
            blushLevel={0.92}
            tearLevel={0.45}
            gazeX={-5}
            headTiltDeg={-6}
          />
          <BlushSparkles cx={540} cy={760} frame={globalFrame} color="#FFE7A8" opacity={0.88} />
        </TsbShotStage>
      );

    /* P2 01:12: Smooth slow push-in (1.00 -> 1.08) on warm smiling Leo */
    case "p2_39_leo_final_smile_cu":
      return (
        <TsbShotStage env="airport_terminal" airportMode="exterior_awning" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={1} keyframes={camPush(1.0, 1.08)}>
          <LeoPuppetRig x={540} y={airportStandY + 305} scale={1.82} expr="warm_smile" frame={globalFrame} wetness={1.0} headTiltDeg={3} />
          <BlushSparkles cx={540} cy={740} frame={globalFrame} color="#FFE7A8" opacity={0.82} />
        </TsbShotStage>
      );

    case "p2_40_finale_golden_wide":
    default: {
      const cardProg = clamp(localFrame / 14, 0, 1);
      return (
        <TsbShotStage
          env="airport_terminal"
          airportMode="exterior_awning"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={1.8}
          doorOpen={1}
          keyframes={camPull(1.1, 1.0)}
          overlay={
            <PartCliffhangerLabel
              label="THREE STEPS BEHIND"
              sublabel="Send to someone you'd stand in the rain for"
              progress={cardProg}
            />
          }
        >
          <LeoPuppetRig x={375} y={airportStandY} scale={1.02} expr="warm_smile" frame={globalFrame} facing="threeQuarterRight" wetness={1.0} umbrellaInHand={{ side: "right", tiltDeg: 26, scale: 1.36 }} />
          <MayaPuppetRig x={670} y={airportStandY} scale={1.02} expr="happy_squint" frame={globalFrame} facing="threeQuarterLeft" blushLevel={0.95} />
          <BlushSparkles cx={540} cy={720} frame={globalFrame} color="#FFE8A6" opacity={0.92} />
        </TsbShotStage>
      );
    }
  }
};
