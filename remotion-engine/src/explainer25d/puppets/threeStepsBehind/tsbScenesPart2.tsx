import React from "react";
import { type CameraKeyframe } from "../cameraCraft";
import { clamp, popOvershoot } from "../puppetCraft";
import { VERTICAL_SAFE } from "../verticalLayoutSpec";
import {
  BlushSparkles,
  FoggyGlassOverlay,
  PartCliffhangerLabel,
  PuddleRipples,
  RainStreaksLayer,
} from "./tsbAtmosphere";
import { LeoPuppetRig, MayaPuppetRig } from "./tsbCharacters";
import {
  AirportSuitcaseProp,
  BoardingPassProp,
  BurntToastPlateProp,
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
 * tsbScenesPart2.tsx — 40 High-Density Emotional Puppet Shots (+ Mid-Shot
 * Sub-Cuts on >2.8s Beats = 44+ Distinct Visual Cuts, Avg ~1.68s!)
 * Delivers the envelope tear, 14-strip fan, sepia clue-flip flashbacks,
 * FLIGHT 412 boarding pass, 8:24 phone, tracking rain sprint, frosted glass
 * double-tap callback (IMG_2705), sliding automatic doors, and umbrella finale.
 * ============================================================================ */

export const renderTsbPart2Shot = (
  shot: TsbShot,
  localFrame: number,
  globalFrame: number
): React.ReactNode => {
  const dur = Math.max(12, shot.durationFrames);
  const p = clamp(localFrame / dur, 0, 1);
  const midSplit = localFrame >= Math.floor(dur * 0.5);
  const heroY = VERTICAL_SAFE.stageBand.heroFeetY - 48; // 1227 — generous ~93px air gap above y=1320 captions!

  const camPush = (z0 = 1.02, z1 = 1.18, x0 = 0, x1 = 0, y0 = 0, y1 = 0, rot = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: rot, easing: "aeSnapZoom" },
    { frame: dur, x: x1, y: y1, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];
  const camPull = (z0 = 1.2, z1 = 1.0, x0 = 0, y0 = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: 0, easing: "aeEaseInOut" },
    { frame: dur, x: 0, y: 0, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];

  switch (shot.id) {
    /* HOOK — immediate tear-open envelope under night streetlamp */
    case "p2_01_tear_envelope_hook":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.22, 0, 0, -20, -40)}>
            <SoakedEnvelopeProp x={540} y={760} scale={1.58} rotateDeg={-3} openProgress={clamp(p * 1.9, 0, 1)} frame={globalFrame} />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.22)}>
          <LeoPuppetRig x={540} y={heroY + 310} scale={1.82} expr="curious" frame={globalFrame} wetness={0.85} headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p2_02_lamp_light_hands":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} keyframes={camPull(1.16, 1.0)}>
          <LeoPuppetRig x={540} y={heroY} scale={1.12} expr="curious" frame={globalFrame} wetness={0.85} pose="hold_note" propNode={<SoakedEnvelopeProp x={0} y={0} scale={0.42} openProgress={1} frame={globalFrame} />} />
        </TsbShotStage>
      );

    case "p2_03_strips_cascade_wide":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPull(1.18, 1.0)}>
            <PhotoStripFanProp x={540} y={840} scale={1.36} fanProgress={clamp(p * 1.8, 0.25, 1)} />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.2)}>
          <PhotoBoothStripProp x={335} y={790} scale={1.16} rotateDeg={-9} ageLabel="AGE 10" />
          <PhotoBoothStripProp x={720} y={790} scale={1.2} rotateDeg={8} ageLabel="AGE 18" withNote={true} />
        </TsbShotStage>
      );

    case "p2_04_strips_age_10_18":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.02, 1.14, -30, 30)}>
          <PhotoStripFanProp x={540} y={830} scale={1.44} fanProgress={1} />
        </TsbShotStage>
      );

    case "p2_05_last_strip_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.24)}>
          <PhotoBoothStripProp x={540} y={790} scale={1.58} rotateDeg={3} ageLabel="AGE 18" showTape={true} withNote={true} />
        </TsbShotStage>
      );

    case "p2_06_yellow_note_unfold":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.02, 1.16)}>
          <YellowNoteCardProp
            x={540}
            y={775}
            scale={0.94 + popOvershoot(clamp(p * 2.2, 0, 1)) * 0.14}
            lines={["Dear Leo,", "If you're reading this,", "I left for Gate 6..."]}
            accentLine="— Maya"
          />
        </TsbShotStage>
      );

    case "p2_07_leo_hands_shake_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.1, 1.26, 0, 0, -20, -40, Math.sin(localFrame * 0.9) * 0.6)}>
          <LeoPuppetRig x={540} y={heroY + 330} scale={1.9} expr="sad_soft" frame={globalFrame} wetness={0.85} />
        </TsbShotStage>
      );

    /* FLASHBACK 1 — Rain shoulder clue flip (sepia warm wash!) */
    case "p2_08_fb_rain_question":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} sepiaTint={0.62} keyframes={camPush(1.02, 1.16)}>
          <YellowNoteCardProp x={540} y={740} scale={1.06} rotateDeg={-3} lines={["You thought", "I liked the rain?"]} />
        </TsbShotStage>
      );

    case "p2_09_fb_maya_shiver_cu":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} sepiaTint={0.55} keyframes={camPush(1.08, 1.24, Math.sin(localFrame * 1.1) * 4, 0)}>
          <MayaPuppetRig x={540} y={heroY + 310} scale={1.84} expr="sad_soft" frame={globalFrame} leftShoulderWet={1.0} tearLevel={0.4} headTiltDeg={-5} />
          <RainStreaksLayer frame={globalFrame} count={44} color="#CBE9FC" opacity={0.5} strokeWidth={3} seed={66} />
        </TsbShotStage>
      );

    case "p2_10_fb_leo_dry_ots":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.8} sepiaTint={0.55} keyframes={camPull(1.14, 1.0)}>
          <MayaPuppetRig x={375} y={heroY} scale={1.06} expr="warm_smile" frame={globalFrame} gazeX={5} leftShoulderWet={1.0} umbrellaInHand={{ tiltDeg: 24, scale: 1.36 }} />
          <LeoPuppetRig x={665} y={heroY} scale={1.08} expr="happy_squint" frame={globalFrame} wetness={0} />
        </TsbShotStage>
      );

    /* FLASHBACK 2 — Burnt toast clue flip */
    case "p2_11_fb_toast_question":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} sepiaTint={0.45} keyframes={camPush(1.05, 1.2)}>
          <BurntToastPlateProp x={540} y={830} scale={1.62} slideProgress={0.85} frame={globalFrame} />
        </TsbShotStage>
      );

    case "p2_12_fb_no_close_cu":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} sepiaTint={0.45} keyframes={camPush(1.12, 1.28)}>
          <MayaPuppetRig x={540} y={heroY + 340} scale={1.96} expr="shy_blush" frame={globalFrame} blushLevel={0.72} headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p2_13_fb_leo_big_smile":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} sepiaTint={0.4} keyframes={camPull(1.18, 1.02)}>
          <LeoPuppetRig x={540} y={heroY + 300} scale={1.82} expr="happy_squint" frame={globalFrame} />
          <BlushSparkles cx={540} cy={760} frame={globalFrame} color="#FFE4A6" opacity={0.72} />
        </TsbShotStage>
      );

    /* FLASHBACK 3 — Walking 3 steps behind because of blushing! */
    case "p2_14_fb_walk_three_steps":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.6} sepiaTint={0.5} keyframes={camPush(1.02, 1.15)}>
          <MayaPuppetRig x={365} y={heroY - 24} scale={0.96} expr="shy_blush" frame={globalFrame} blushLevel={0.65} pose="walk" />
          <LeoPuppetRig x={685} y={heroY} scale={1.12} expr="happy_squint" frame={globalFrame} pose="walk" />
        </TsbShotStage>
      );

    case "p2_15_fb_eight_years_shoes":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} sepiaTint={0.55} keyframes={camPull(1.14, 1.0)}>
          <PhotoBoothStripProp x={295} y={790} scale={1.08} rotateDeg={-9} ageLabel="AGE 10" />
          <PhotoBoothStripProp x={540} y={760} scale={1.18} rotateDeg={2} ageLabel="AGE 14" />
          <PhotoBoothStripProp x={785} y={800} scale={1.08} rotateDeg={10} ageLabel="AGE 18" />
        </TsbShotStage>
      );

    case "p2_16_fb_beside_shadow":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} sepiaTint={0.45} keyframes={camPush(1.04, 1.18)}>
          <MayaPuppetRig x={435} y={heroY} scale={1.1} expr="shy_blush" frame={globalFrame} blushLevel={0.9} gazeX={5} />
          <LeoPuppetRig x={655} y={heroY} scale={1.12} expr="happy_squint" frame={globalFrame} gazeX={-4} />
        </TsbShotStage>
      );

    case "p2_17_fb_maya_blush_macro":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={3.0} sepiaTint={0.28} keyframes={camPush(1.16, 1.34)}>
          <circle cx={540} cy={700} r={290} fill="#FF9EB0" opacity={0.24} />
          <MayaPuppetRig x={540} y={heroY + 410} scale={2.16} expr="shy_blush" frame={globalFrame} blushLevel={1.0} headTiltDeg={7} />
          <BlushSparkles cx={540} cy={670} frame={globalFrame} color="#FF9EB0" opacity={0.95} />
        </TsbShotStage>
      );

    case "p2_18_fb_leo_laugh_bokeh":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} sepiaTint={0.35} keyframes={camPull(1.18, 1.04)}>
          <LeoPuppetRig x={540} y={heroY + 320} scale={1.86} expr="happy_squint" frame={globalFrame} />
        </TsbShotStage>
      );

    /* BACK TO REALITY — Stamped ticket! */
    case "p2_19_note_bottom_whip":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.04, 1.2)}>
            <YellowNoteCardProp x={540} y={760} scale={1.02} lines={["Flight 412 · Gate 6", "Boarding 9:05 PM"]} accentLine="DON'T BE LATE." />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.24)}>
          <LeoPuppetRig x={540} y={heroY + 320} scale={1.86} expr="shocked" frame={globalFrame} wetness={0.9} />
        </TsbShotStage>
      );

    case "p2_20_ticket_stamp_macro": {
      const stampPop = popOvershoot(clamp(localFrame / 10, 0, 1));
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.18, 0, 0, 0, -20, -1.8)}>
          <BoardingPassProp x={540} y={785} scale={1.18} rotateDeg={-3} stampScale={stampPop} />
        </TsbShotStage>
      );
    }

    case "p2_21_boarding_905_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.16, 1.32, 60, 110, -40, -60)}>
          <BoardingPassProp x={580} y={770} scale={1.48} rotateDeg={0} stampScale={1} />
        </TsbShotStage>
      );

    case "p2_22_phone_824_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.2)}>
          <PhoneClockProp x={540} y={780} scale={1.18} timeText="8:24" subText="41 MIN TO GATE 6" frame={globalFrame} />
        </TsbShotStage>
      );

    case "p2_23_leo_resolve_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.1, 1.28, 0, 0, -30, -50, -1.5)}>
          <LeoPuppetRig x={540} y={heroY + 340} scale={1.92} expr="determined" frame={globalFrame} wetness={0.95} />
        </TsbShotStage>
      );

    case "p2_24_grab_umbrella":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.04, 1.18)}>
          <YellowUmbrellaProp x={540} y={660} scale={1.72} tiltDeg={18 + p * 18} frame={globalFrame} />
        </TsbShotStage>
      );

    /* RAIN SPRINT — fast scrolling streetlights & puddle splashes! */
    case "p2_25_sprint_wide_left":
      return (
        <TsbShotStage env="rain_sprint_street" frame={localFrame} globalFrame={globalFrame} scrollX={localFrame * 34} bgBlurPx={1.6} keyframes={camPush(1.02, 1.14, -20, 20)}>
          <LeoPuppetRig
            x={500}
            y={heroY}
            scale={1.12}
            expr="determined"
            frame={globalFrame + 14}
            wetness={1.0}
            pose="sprint"
            umbrellaInHand={{ tiltDeg: 18, scale: 1.05, dripping: false }}
          />
        </TsbShotStage>
      );

    case "p2_26_sprint_puddle_feet":
      return (
        <TsbShotStage env="rain_sprint_street" frame={localFrame} globalFrame={globalFrame} scrollX={localFrame * 42} bgBlurPx={2.0} keyframes={camPush(1.06, 1.22)}>
          <WallClockProp x={540} y={760} scale={1.6} hour={8} minute={58} />
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 380, y: 1120, rx: 100, ry: 22, phase: 0, period: 14 },
              { x: 700, y: 1100, rx: 86, ry: 18, phase: 7, period: 14 },
            ]}
          />
        </TsbShotStage>
      );

    /* AIRPORT TERMINAL — Signature IMG_2705 frosted glass callback! */
    case "p2_27_terminal_arrive_wide":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={0} keyframes={camPull(1.16, 1.0)}>
          <LeoPuppetRig x={540} y={heroY} scale={1.04} expr="determined" frame={globalFrame} wetness={1.0} umbrellaInHand={{ tiltDeg: -6, scale: 1.18 }} />
        </TsbShotStage>
      );

    case "p2_28_leo_soaked_breath":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={0} keyframes={camPush(1.08, 1.22)}>
          <LeoPuppetRig x={540} y={heroY + 330} scale={1.9} expr="curious" frame={globalFrame} wetness={1.0} />
        </TsbShotStage>
      );

    case "p2_29_maya_inside_wide":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} doorOpen={0} keyframes={camPush(1.02, 1.14)}>
          <AirportSuitcaseProp x={690} y={heroY} scale={1.08} />
          <MayaPuppetRig x={490} y={heroY + 12} scale={1.06} expr="sad_soft" frame={globalFrame} hasEarbuds={true} tearLevel={0.45} headTiltDeg={9} />
          <FoggyGlassOverlay frame={globalFrame} fogOpacity={0.28} dropletCount={28} />
        </TsbShotStage>
      );

    case "p2_30_suitcase_floor_cu":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} doorOpen={0} keyframes={camPush(1.06, 1.2, 40, 10, 40, 0)}>
          <AirportSuitcaseProp x={660} y={heroY} scale={1.42} />
          <MayaPuppetRig x={420} y={heroY + 260} scale={1.72} expr="sad_soft" frame={globalFrame} hasEarbuds={true} tearLevel={0.75} headTiltDeg={12} />
          <FoggyGlassOverlay frame={globalFrame} fogOpacity={0.32} dropletCount={32} />
        </TsbShotStage>
      );

    case "p2_31_glass_tap_macro":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={0} keyframes={camPush(1.04, 1.2)}>
          <MayaPuppetRig x={480} y={heroY + 190} scale={1.46} expr="sad_soft" frame={globalFrame} hasEarbuds={true} tearLevel={0.65} />
          <FoggyGlassOverlay frame={localFrame} fogOpacity={0.34} dropletCount={30} tapFrame={10} tapX={710} tapY={790} />
        </TsbShotStage>
      );

    case "p2_32_maya_eyes_snap":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} doorOpen={0} keyframes={camPush(1.12, 1.3)}>
          <MayaPuppetRig x={540} y={heroY + 340} scale={1.96} expr="shocked" frame={globalFrame} hasEarbuds={true} tearLevel={0.85} />
          <FoggyGlassOverlay frame={globalFrame} fogOpacity={0.18} dropletCount={18} />
        </TsbShotStage>
      );

    case "p2_33_earbuds_drop_macro":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={0.18} keyframes={camPush(1.08, 1.22)}>
          {/* Falling white wireless earbuds */}
          {[
            { dx: -95, rot: -35 + p * 80 },
            { dx: 95, rot: 25 - p * 75 },
          ].map((eb, i) => (
            <g key={`eb-${i}`} transform={`translate(${540 + eb.dx} ${(560 + p * 480).toFixed(1)}) rotate(${eb.rot.toFixed(1)})`}>
              <rect x={-16} y={-24} width={32} height={90} rx={16} fill="#FFFFFF" stroke="#241726" strokeWidth={5} />
              <circle cx={-12} cy={-26} r={24} fill="#FFFFFF" stroke="#241726" strokeWidth={5} />
            </g>
          ))}
        </TsbShotStage>
      );

    case "p2_34_doors_slide_open":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} doorOpen={clamp(p * 1.4, 0, 1)} keyframes={camPull(1.14, 1.0)}>
          <MayaPuppetRig x={540} y={heroY} scale={1.12} expr="laugh_tears" frame={globalFrame} pose="run" />
        </TsbShotStage>
      );

    case "p2_35_maya_runs_out_rain":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={1} keyframes={camPush(1.02, 1.16)}>
          <MayaPuppetRig x={430} y={heroY} scale={1.14} expr="laugh_tears" frame={globalFrame} tearLevel={0.9} blushLevel={0.75} pose="run" />
          <LeoPuppetRig x={720} y={heroY} scale={1.14} expr="warm_smile" frame={globalFrame} facing="left" wetness={1.0} />
          <RainStreaksLayer frame={globalFrame} count={52} color="#D8EEFF" opacity={0.48} strokeWidth={3.2} seed={99} />
        </TsbShotStage>
      );

    case "p2_36_maya_tears_laugh_cu":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} doorOpen={1} keyframes={camPush(1.08, 1.24)}>
          <MayaPuppetRig x={540} y={heroY + 340} scale={1.96} expr="laugh_tears" frame={globalFrame} tearLevel={1.0} blushLevel={0.95} headTiltDeg={-4} />
          <BlushSparkles cx={540} cy={700} frame={globalFrame} color="#FFE4A6" opacity={0.9} />
        </TsbShotStage>
      );

    /* SYMMETRY FINALE — exact mirror of Part 1 Beat 1! */
    case "p2_37_leo_steps_back_wide":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} doorOpen={1} keyframes={camPull(1.14, 1.0)}>
          <MayaPuppetRig x={665} y={heroY} scale={1.06} expr="warm_smile" frame={globalFrame} facing="left" tearLevel={0.55} blushLevel={0.8} />
          <LeoPuppetRig x={370 - p * 36} y={heroY} scale={1.06} expr="warm_smile" frame={globalFrame} wetness={1.0} pose="walk" umbrellaInHand={{ tiltDeg: 24, scale: 1.32 }} />
        </TsbShotStage>
      );

    case "p2_38_umbrella_tilt_over_maya":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.6} doorOpen={1} keyframes={camPush(1.02, 1.14)}>
          <LeoPuppetRig x={365} y={heroY} scale={1.06} expr="warm_smile" frame={globalFrame} wetness={1.0} gazeX={5} umbrellaInHand={{ tiltDeg: 26, scale: 1.42 }} />
          <MayaPuppetRig x={675} y={heroY} scale={1.06} expr="shy_blush" frame={globalFrame} facing="left" blushLevel={0.9} tearLevel={0.45} gazeX={-5} />
          <BlushSparkles cx={540} cy={760} frame={globalFrame} color="#FFE7A8" opacity={0.88} />
        </TsbShotStage>
      );

    case "p2_39_leo_final_smile_cu":
      return (
        <TsbShotStage env="airport_terminal" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} doorOpen={1} keyframes={camPush(1.06, 1.2)}>
          <LeoPuppetRig x={540} y={heroY + 320} scale={1.86} expr="warm_smile" frame={globalFrame} wetness={1.0} headTiltDeg={3} />
          <BlushSparkles cx={540} cy={740} frame={globalFrame} color="#FFE7A8" opacity={0.82} />
        </TsbShotStage>
      );

    case "p2_40_finale_golden_wide":
    default: {
      const cardProg = clamp(localFrame / 14, 0, 1);
      return (
        <TsbShotStage
          env="airport_terminal"
          frame={localFrame}
          globalFrame={globalFrame}
          bgBlurPx={1.8}
          doorOpen={1}
          keyframes={camPull(1.12, 1.0)}
          overlay={
            <PartCliffhangerLabel
              label="THREE STEPS BEHIND"
              sublabel="Send to someone you'd stand in the rain for"
              progress={cardProg}
            />
          }
        >
          <LeoPuppetRig x={375} y={heroY} scale={1.02} expr="warm_smile" frame={globalFrame} wetness={1.0} umbrellaInHand={{ tiltDeg: 26, scale: 1.38 }} />
          <MayaPuppetRig x={670} y={heroY} scale={1.02} expr="happy_squint" frame={globalFrame} facing="left" blushLevel={0.95} />
          <BlushSparkles cx={540} cy={720} frame={globalFrame} color="#FFE8A6" opacity={0.92} />
        </TsbShotStage>
      );
    }
  }
};
