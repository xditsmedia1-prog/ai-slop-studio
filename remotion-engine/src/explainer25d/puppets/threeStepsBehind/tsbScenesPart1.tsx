import React from "react";
import { AbsoluteFill } from "remotion";
import { type CameraKeyframe } from "../cameraCraft";
import { ParallaxPlane, VirtualCamera25D } from "../VirtualCamera25D";
import { clamp, popOvershoot } from "../puppetCraft";
import { VERTICAL_SAFE } from "../verticalLayoutSpec";
import {
  BlushSparkles,
  PartCliffhangerLabel,
  PuddleRipples,
  RainStreaksLayer,
} from "./tsbAtmosphere";
import { LeoPuppetRig, MayaPuppetRig, SisterPuppetRig } from "./tsbCharacters";
import { TsbEnvBackground, TsbEnvForeground, TsbEnvMidground } from "./tsbEnvironments";
import {
  BurntToastPlateProp,
  HotChocolateCupsProp,
  PhotoBoothStripProp,
  SoakedEnvelopeProp,
  WallClockProp,
  YellowUmbrellaProp,
} from "./tsbProps";
import { TSB_HEIGHT, TSB_PALETTES, TSB_WIDTH, type TsbEnvId, type TsbShot } from "./tsbTypes";

/* ============================================================================
 * tsbScenesPart1.tsx — 36 High-Density Emotional Puppet Shots (+ Mid-Shot
 * Sub-Cuts on >2.8s Beats = 40+ Distinct Visual Cuts, Avg ~1.55s!)
 * Pure-code SVG flat-vector puppet studio v2.4.0 matching IMG_2705 / IMG_2706
 * intimacy, lighting mood progression, foreground glass/rain depth & acting.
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
  overlay?: React.ReactNode;
  children: React.ReactNode;
}

/** Shared 4-plane 2.5D puppet stage wrapper (bg 0.55x + mid 0.85x + hero 1.0x + fg 1.35x). */
export const TsbShotStage: React.FC<ShotStageProps> = ({
  env,
  frame,
  globalFrame,
  keyframes,
  bgBlurPx = 1.6,
  scrollX = 0,
  doorOpen = 0,
  sepiaTint = 0,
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
        drift={{ ampX: 3.5, ampY: 2.5, ampZoom: 0.005, ampRotate: 0.14, speed: 0.04 }}
        foregroundLayer={<TsbEnvForeground env={env} frame={globalFrame} />}
        foregroundBlurPx={2.8}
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
          <TsbEnvBackground env={env} frame={globalFrame} scrollX={scrollX} />
        </ParallaxPlane>
        <ParallaxPlane depth="mid" zIndex={15}>
          <TsbEnvMidground env={env} frame={globalFrame} scrollX={scrollX} doorOpen={doorOpen} />
        </ParallaxPlane>
        <ParallaxPlane depth="hero" zIndex={22}>
          {children}
        </ParallaxPlane>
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

  // Clean alternating AE camera helper
  const camPush = (z0 = 1.0, z1 = 1.16, x0 = 0, x1 = 0, y0 = 0, y1 = 0, rot = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: rot, easing: "aeSnapZoom" },
    { frame: dur, x: x1, y: y1, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];
  const camPull = (z0 = 1.18, z1 = 1.0, x0 = 0, y0 = 0): CameraKeyframe[] => [
    { frame: 0, x: x0, y: y0, zoom: z0, rotate: 0, easing: "aeEaseInOut" },
    { frame: dur, x: 0, y: 0, zoom: z1, rotate: 0, easing: "aeMicroSettle" },
  ];

  const heroY = VERTICAL_SAFE.stageBand.heroFeetY - 48; // 1227 — generous ~93px air gap above y=1320 captions!

  switch (shot.id) {
    /* HOOK — Sub-cut 1a: tight walk hook -> Sub-cut 1b: reveals Maya 3 steps behind! */
    case "p1_01_hook_wide":
      if (!midSplit) {
        return (
          <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.8} keyframes={camPush(1.04, 1.18, -30, 15, -20, -30)}>
            <MayaPuppetRig x={315} y={heroY - 30} scale={0.94} expr="warm_smile" frame={globalFrame} gazeX={5} leftShoulderWet={0.35} pose="walk" umbrellaInHand={{ tiltDeg: 18, scale: 1.05 }} />
            <LeoPuppetRig x={650} y={heroY} scale={1.12} expr="neutral" frame={globalFrame} pose="walk" />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.18, 60, 0, -40, -60)}>
          <MayaPuppetRig x={485} y={heroY + 250} scale={1.72} expr="shy_blush" frame={globalFrame} gazeX={5.5} blushLevel={0.45} leftShoulderWet={0.4} headTiltDeg={4} />
          <BlushSparkles cx={485} cy={780} frame={globalFrame} opacity={0.55} />
        </TsbShotStage>
      );

    case "p1_02_hook_feet_steps":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.04, 1.18, -30, 30, 120, 90, -1.8)}>
          {/* Dramatic low-angle 3-step spacing footprints on wet pavement */}
          {[
            { x: 240, y: 1120, label: "1" },
            { x: 375, y: 1095, label: "2" },
            { x: 510, y: 1070, label: "3" },
          ].map((fp, i) => {
            const pop = popOvershoot(clamp((localFrame - i * 8) / 14, 0, 1));
            return (
              <g key={`fp-${i}`} transform={`translate(${fp.x} ${fp.y}) scale(${pop.toFixed(2)})`} opacity={pop > 0.05 ? 1 : 0}>
                <ellipse cx={0} cy={0} rx={36} ry={12} fill="#CBE4F5" opacity={0.78} />
                <text x={0} y={-28} textAnchor="middle" fill="#FFE082" fontFamily="'Montserrat', sans-serif" fontSize={36} fontWeight={900} stroke="#241726" strokeWidth={5} paintOrder="stroke">
                  {fp.label}
                </text>
              </g>
            );
          })}
          <MayaPuppetRig x={240} y={1145} scale={0.74} expr="warm_smile" frame={globalFrame} pose="walk" propNode={<YellowUmbrellaProp x={0} y={-100} scale={0.9} tiltDeg={14} frame={globalFrame} />} />
          <LeoPuppetRig x={700} y={1195} scale={0.94} expr="neutral" frame={globalFrame} pose="walk" />
        </TsbShotStage>
      );

    case "p1_03_umbrella_wide":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPull(1.14, 1.0, 20, -10)}>
          <MayaPuppetRig x={375} y={heroY} scale={1.08} expr="warm_smile" frame={globalFrame} gazeX={5} leftShoulderWet={0.78} umbrellaInHand={{ tiltDeg: 24, scale: 1.38 }} />
          <LeoPuppetRig x={665} y={heroY} scale={1.1} expr="curious" frame={globalFrame} gazeX={-4} wetness={0} />
        </TsbShotStage>
      );

    case "p1_04_umbrella_tilt_macro":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.06, 1.24, 0, -20, -40, -10)}>
          <YellowUmbrellaProp x={580} y={660} scale={2.15} tiltDeg={26} frame={globalFrame} />
          <RainStreaksLayer frame={globalFrame} count={48} color="#D8EEFC" opacity={0.55} strokeWidth={3.2} seed={42} />
        </TsbShotStage>
      );

    case "p1_05_sleeve_soak_cu":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.1, 1.26, -20, 0, 20, -10)}>
          <MayaPuppetRig x={555} y={heroY + 340} scale={1.86} expr="warm_smile" frame={globalFrame} gazeX={4} leftShoulderWet={1.0} headTiltDeg={-4} />
          <RainStreaksLayer frame={globalFrame} count={36} color="#CBE8FB" opacity={0.48} strokeWidth={2.8} seed={15} />
        </TsbShotStage>
      );

    case "p1_06_maya_rain_shrug":
      return (
        <TsbShotStage env="rainy_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.2, 0, 0, -30, -50)}>
          <MayaPuppetRig x={540} y={heroY + 300} scale={1.82} expr="happy_squint" frame={globalFrame} leftShoulderWet={0.92} blushLevel={0.35} pose="shrug" headTiltDeg={6} />
        </TsbShotStage>
      );

    case "p1_07_cafe_establish":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPull(1.15, 1.0, -30, -20)}>
          <MayaPuppetRig x={330} y={heroY - 40} scale={1.06} expr="warm_smile" frame={globalFrame} facing="right" gazeX={4} pose="sit" />
          <LeoPuppetRig x={735} y={heroY - 40} scale={1.08} expr="curious" frame={globalFrame} facing="left" gazeX={-4} pose="sit" />
          <BurntToastPlateProp x={535} y={1025} scale={0.92} slideProgress={p * 0.25} frame={globalFrame} />
        </TsbShotStage>
      );

    case "p1_08_toast_macro":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.04, 1.22, 0, 0, 0, -20)}>
          <BurntToastPlateProp x={540} y={840} scale={1.65} slideProgress={0} frame={globalFrame} />
        </TsbShotStage>
      );

    case "p1_09_plate_slide":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.02, 1.14, -40, 40, 10, 0)}>
          <BurntToastPlateProp x={495} y={850} scale={1.48} slideProgress={p} frame={globalFrame} />
        </TsbShotStage>
      );

    case "p1_10_maya_toast_grin":
      return (
        <TsbShotStage env="sunny_cafe" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPush(1.06, 1.2, 0, 10, -20, -40)}>
          <MayaPuppetRig x={540} y={heroY + 320} scale={1.86} expr="teasing_grin" frame={globalFrame} blushLevel={0.35} headTiltDeg={-5} />
          <BlushSparkles cx={540} cy={780} frame={globalFrame} color="#FFE4A6" opacity={0.65} />
        </TsbShotStage>
      );

    case "p1_11_booth_establish":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPush(1.02, 1.14)}>
          <MayaPuppetRig x={385} y={heroY} scale={1.06} expr="shy_blush" frame={globalFrame} gazeX={5.5} blushLevel={0.6} />
          <LeoPuppetRig x={660} y={heroY} scale={1.16} expr="happy_squint" frame={globalFrame} gazeX={0} />
          {localFrame < 5 && <rect x={-160} y={-160} width={1400} height={2240} fill="#FFFDF5" opacity={0.75 * (1 - localFrame / 5)} />}
        </TsbShotStage>
      );

    case "p1_12_booth_curtain_strip":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPush(1.0, 1.16, 0, 0, -20, 10)}>
          <PhotoBoothStripProp x={540} y={790} scale={1.58} rotateDeg={-3 + Math.sin(localFrame * 0.08) * 1.5} ageLabel="PHOTO BOOTH" showTape={true} />
        </TsbShotStage>
      );

    case "p1_13_maya_sidegaze_cu":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.12, 1.28, -20, 10, -30, -40)}>
          <MayaPuppetRig x={500} y={heroY + 350} scale={1.96} expr="shy_blush" frame={globalFrame} gazeX={5.5} blushLevel={0.85} headTiltDeg={5} />
          <BlushSparkles cx={500} cy={720} frame={globalFrame} color="#FFAEBC" opacity={0.65} />
        </TsbShotStage>
      );

    case "p1_14_leo_camera_goofy":
      return (
        <TsbShotStage env="photo_booth" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.06, 1.2, 20, 0, -20, -40, 2.0)}>
          <LeoPuppetRig x={540} y={heroY + 330} scale={1.92} expr="happy_squint" frame={globalFrame} headTiltDeg={-7} />
        </TsbShotStage>
      );

    case "p1_15_eight_years_montage":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPull(1.14, 1.0)}>
          <PhotoBoothStripProp x={295} y={790} scale={1.08} rotateDeg={-10} ageLabel="AGE 10" />
          <PhotoBoothStripProp x={540} y={760} scale={1.18} rotateDeg={2} ageLabel="AGE 14" />
          <PhotoBoothStripProp x={785} y={800} scale={1.08} rotateDeg={10} ageLabel="AGE 18" />
        </TsbShotStage>
      );

    case "p1_16_leo_shrug_weird":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.05, 1.18)}>
          <LeoPuppetRig x={540} y={heroY + 290} scale={1.76} expr="confused" frame={globalFrame} pose="shrug" headTiltDeg={5} />
        </TsbShotStage>
      );

    case "p1_17_hallway_establish":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.1} keyframes={camPush(1.0, 1.12, -30, 20)}>
          <MayaPuppetRig x={365} y={heroY} scale={1.06} expr="warm_smile" frame={globalFrame} facing="right" gazeX={4} />
          <LeoPuppetRig x={690} y={heroY} scale={1.1} expr="teasing_grin" frame={globalFrame} facing="left" gazeX={-4} />
        </TsbShotStage>
      );

    case "p1_18_leo_tease_cu":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPush(1.08, 1.22)}>
          <LeoPuppetRig x={540} y={heroY + 320} scale={1.86} expr="teasing_grin" frame={globalFrame} facing="left" gazeX={-3} headTiltDeg={-4} />
        </TsbShotStage>
      );

    case "p1_19_leo_question_ots":
      if (!midSplit) {
        return (
          <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPush(1.02, 1.16, -20, 20)}>
            <MayaPuppetRig x={355} y={heroY} scale={1.08} expr="curious" frame={globalFrame} gazeX={5} blushLevel={0.35} />
            <LeoPuppetRig x={680} y={heroY + 120} scale={1.34} expr="curious" frame={globalFrame} facing="left" gazeX={-5} />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.22)}>
          <MayaPuppetRig x={540} y={heroY + 310} scale={1.82} expr="shy_blush" frame={globalFrame} gazeX={3} blushLevel={0.62} />
        </TsbShotStage>
      );

    case "p1_20_paper_strip_pocket":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.24, 0, 0, 20, -20)}>
          <PhotoBoothStripProp x={540} y={810 + p * 60} scale={1.52} rotateDeg={-8 + p * 10} ageLabel="KEPT" showTape={false} withNote={true} />
        </TsbShotStage>
      );

    case "p1_21_maya_shy_smile":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.2)}>
          <MayaPuppetRig x={540} y={heroY + 320} scale={1.86} expr="shy_blush" frame={globalFrame} blushLevel={0.78} headTiltDeg={5} />
          <BlushSparkles cx={540} cy={740} frame={globalFrame} opacity={0.78} />
        </TsbShotStage>
      );

    case "p1_22_maya_catch_cu":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.14, 1.3)}>
          <MayaPuppetRig x={540} y={heroY + 370} scale={2.02} expr="warm_smile" frame={globalFrame} blushLevel={0.65} headTiltDeg={-3} />
        </TsbShotStage>
      );

    case "p1_23_leo_blink_beat":
      return (
        <TsbShotStage env="school_hallway" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.5} keyframes={camPull(1.18, 1.04)}>
          <LeoPuppetRig x={540} y={heroY + 310} scale={1.82} expr="curious" frame={globalFrame} headTiltDeg={4} />
        </TsbShotStage>
      );

    case "p1_24_college_night_sky":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.4} keyframes={camPull(1.18, 1.0)}>
          <LeoPuppetRig x={540} y={heroY} scale={1.08} expr="curious" frame={globalFrame} wetness={0.25} />
        </TsbShotStage>
      );

    case "p1_25_leo_nervous_room":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.2)}>
          <LeoPuppetRig x={540} y={heroY + 310} scale={1.82} expr="determined" frame={globalFrame} gazeX={-2} headTiltDeg={-2} wetness={0.35} />
        </TsbShotStage>
      );

    case "p1_26_bus_stop_night_wide":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.2} keyframes={camPush(1.0, 1.1)}>
          <LeoPuppetRig x={540} y={heroY} scale={1.08} expr="neutral" frame={globalFrame} wetness={0.55} pose="hold_cups" propNode={<HotChocolateCupsProp x={0} y={-20} scale={0.72} frame={globalFrame} />} />
        </TsbShotStage>
      );

    case "p1_27_clock_eight_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.4} keyframes={camPush(1.05, 1.22)}>
          <WallClockProp x={540} y={760} scale={1.65} hour={8} minute={0} />
        </TsbShotStage>
      );

    case "p1_28_heavy_pour_puddle":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.8} keyframes={camPush(1.04, 1.18, 0, 0, 100, 60)}>
          <ellipse cx={540} cy={1040} rx={380} ry={74} fill="#2A4064" opacity={0.72} />
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 340, y: 1030, rx: 64, ry: 18, phase: 0, period: 22 },
              { x: 560, y: 1055, rx: 86, ry: 22, phase: 7, period: 24 },
              { x: 740, y: 1020, rx: 58, ry: 16, phase: 14, period: 20 },
            ]}
          />
          <RainStreaksLayer frame={globalFrame} count={72} speed={56} color="#CAE7FF" opacity={0.62} strokeWidth={3.5} seed={81} />
        </TsbShotStage>
      );

    case "p1_29_two_cups_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.22)}>
          <HotChocolateCupsProp x={540} y={840} scale={1.9} frame={globalFrame} twoCups={true} />
        </TsbShotStage>
      );

    case "p1_30_splash_footsteps":
      if (!midSplit) {
        return (
          <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.0} keyframes={camPush(1.04, 1.2)}>
            <WallClockProp x={540} y={760} scale={1.6} hour={8} minute={12} />
          </TsbShotStage>
        );
      }
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.8} keyframes={camPush(1.02, 1.18, -40, 20, 60, 40)}>
          <PuddleRipples
            frame={globalFrame}
            spots={[
              { x: 420, y: 1080, rx: 110, ry: 28, phase: 0, period: 16 },
              { x: 640, y: 1060, rx: 95, ry: 24, phase: 8, period: 16 },
            ]}
            color="#E8F6FF"
            opacity={0.85}
          />
          <RainStreaksLayer frame={globalFrame} count={58} speed={52} color="#CBE6FA" opacity={0.52} seed={91} />
        </TsbShotStage>
      );

    case "p1_31_leo_spins_grinning":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.2} keyframes={camPush(1.04, 1.2, 40, -10, -20, -40)}>
          <LeoPuppetRig x={540} y={heroY + 260} scale={1.72} expr="happy_squint" frame={globalFrame} facing="left" wetness={0.7} headTiltDeg={-4} />
        </TsbShotStage>
      );

    case "p1_32_shock_freeze_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.8} keyframes={camPush(1.12, 1.32, 0, 0, -30, -50, -2.0)}>
          <LeoPuppetRig x={540} y={heroY + 340} scale={1.96} expr="shocked" frame={globalFrame} facing="left" wetness={0.85} />
        </TsbShotStage>
      );

    case "p1_33_sister_reveal_wide":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={1.5} keyframes={camPull(1.16, 1.0)}>
          <SisterPuppetRig
            x={395}
            y={heroY}
            scale={1.06}
            expr="crying"
            frame={globalFrame}
            umbrellaInHand={{ tiltDeg: -10, scale: 1.15, flipX: true }}
            propNode={<SoakedEnvelopeProp x={0} y={0} scale={0.34} frame={globalFrame} />}
          />
          <LeoPuppetRig x={700} y={heroY} scale={1.08} expr="shocked" frame={globalFrame} facing="left" wetness={0.85} />
        </TsbShotStage>
      );

    case "p1_34_sister_crying_cu":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.08, 1.24)}>
          <SisterPuppetRig x={540} y={heroY + 260} scale={1.86} expr="crying" frame={globalFrame} />
        </TsbShotStage>
      );

    case "p1_35_umbrella_drip_macro":
      return (
        <TsbShotStage env="night_bus_stop" frame={localFrame} globalFrame={globalFrame} bgBlurPx={2.6} keyframes={camPush(1.06, 1.22)}>
          <YellowUmbrellaProp x={540} y={720} scale={1.92} tiltDeg={-14} frame={globalFrame} dripping={true} />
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
          keyframes={camPush(1.04, 1.22)}
          overlay={
            <PartCliffhangerLabel
              label={hasSisterClip ? "PART 2 NEXT →" : "PART 2 →"}
              sublabel="What was inside Maya's envelope?"
              progress={cardProg}
            />
          }
        >
          <SoakedEnvelopeProp x={540} y={740} scale={1.55} rotateDeg={-5} openProgress={0} frame={globalFrame} />
        </TsbShotStage>
      );
    }
  }
};
