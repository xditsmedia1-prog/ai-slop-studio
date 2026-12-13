import React, { useId } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import type { CurvedCalloutProps } from "../CurvedCalloutLabel";
import {
  ACTS_6_TO_9_TIMINGS,
  PART2_RECAP_FRAMES,
  PART2_SHIFT_FRAMES,
  PART2_TITLE_SLAM_FRAMES,
  PART2_TITLE_SLAM_FROM,
  SECRET_WARS_PART2_TOTAL_FRAMES,
} from "../../compositions/secretWars/timelineData";
import {
  ColorWorldId16x9,
  DEFAULT_SABLE_WATERMARK,
  PuppetStage16x9,
  type PuppetWatermarkConfig,
  clampStage16x9Horizon,
} from "./PuppetStage16x9";
import {
  ArcaneSpellCircleProp,
  BeyonderMonolithRig,
  BlackPantherRig,
  CollidingEarthsIncursionProp,
  CosmicOrbProp,
  DoctorStrangeRig,
  EightHourClockProp,
  GodEmperorDoomRig,
  LifeRaftPodProp,
  MarvelUniverseOrbClusterProp,
  MilesMoralesRig,
  MoleculeBombProp,
  OwenReeceRig,
  PatchworkEarthGlobeProp,
  ReedRichardsRig,
  SW_PUPPET_PALETTE,
  SusanFamilyTrioRig,
  ThanosRig,
  ThorCorpsFlyerRig,
} from "./SecretWarsPuppetRigs";
import {
  ShadowEdgeEllipse,
  ShadowEdgePath,
  ShadowEdgeRect,
  ShotCameraSpec,
  WARM_INK,
  popOvershoot,
  clamp,
} from "./puppetCraft";

export interface SecretWarsPuppetBeatMeta {
  id: string;
  from: number;
  durationInFrames: number;
  world: ColorWorldId16x9;
  horizonY: number;
  camera: ShotCameraSpec;
}

const timingById = (timingId: string) => {
  const found = ACTS_6_TO_9_TIMINGS.find((item) => item.id === timingId);
  if (!found) {
    throw new Error(`Missing Part 2 timing spec '${timingId}'`);
  }
  return found;
};

const actTiming = (timingId: string) => {
  const spec = timingById(timingId);
  return {
    from: spec.from - PART2_SHIFT_FRAMES,
    durationInFrames: spec.durationInFrames,
  };
};

/**
 * Spatial safety bounds for Beat 40 callout invariant tests:
 * Infinity Gauntlet target coordinates must hit the Gauntlet & clear Panther's head/neck.
 */
export const PANTHER_HEAD_SAFE_BOUNDS = {
  xMin: 460,
  xMax: 575,
  yMin: 615,
  yMax: 785,
} as const;

export const PANTHER_GAUNTLET_TARGET_BOUNDS = {
  xMin: 790,
  xMax: 940,
  yMin: 690,
  yMax: 840,
} as const;

/**
 * Exact frame parity table matching SecretWarsPart2.tsx (sum = 17,760 frames / 592.0s).
 * Every horizon is locked inside [735, 800] (68-74% of 1080px), and every shot camera
 * moves continuously (>= 2% travel) with <= 96-frame (3.2s) sub-shot resets.
 */
export const SW_P2_PUPPETS_BEATS: readonly SecretWarsPuppetBeatMeta[] = [
  {
    id: "recap",
    from: 0,
    durationInFrames: PART2_RECAP_FRAMES,
    world: "ivory_abyss",
    horizonY: 764,
    camera: { scaleFrom: 1.0, scaleTo: 1.06, panXFrom: -14, panXTo: 14, panYFrom: 4, panYTo: -4, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "title_slam",
    from: PART2_TITLE_SLAM_FROM,
    durationInFrames: PART2_TITLE_SLAM_FRAMES,
    world: "cosmic_creation",
    horizonY: 775,
    camera: { scaleFrom: 1.12, scaleTo: 1.02, panXFrom: -6, panXTo: 6, panYFrom: -6, panYTo: 4, creepAmpX: 3, creepAmpY: 2 },
  },
  {
    id: "beat28",
    ...actTiming("Beat28StrangeJoinsDoom"),
    world: "ivory_abyss",
    horizonY: 766,
    camera: { scaleFrom: 1.0, scaleTo: 1.07, panXFrom: -16, panXTo: 14, panYFrom: 6, panYTo: -4, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat29",
    ...actTiming("Beat29ThreeMortalsVsBeyonders"),
    world: "ivory_abyss",
    horizonY: 778,
    camera: { scaleFrom: 1.0, scaleTo: 1.07, panXFrom: 12, panXTo: -14, panYFrom: 6, panYTo: -5, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat30",
    ...actTiming("Beat30DoomDetonatesBomb"),
    world: "cosmic_creation",
    horizonY: 768,
    camera: { scaleFrom: 1.02, scaleTo: 1.09, panXFrom: -12, panXTo: 14, panYFrom: 4, panYTo: -6, creepAmpX: 6, creepAmpY: 4 },
  },
  {
    id: "beat31",
    ...actTiming("Beat31StrangeBlinks"),
    world: "cosmic_creation",
    horizonY: 756,
    camera: { scaleFrom: 1.08, scaleTo: 1.01, panXFrom: 12, panXTo: -10, panYFrom: -4, panYTo: 6, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat32",
    ...actTiming("Beat32DoomClaimsGodhood"),
    world: "battleworld_ivory",
    horizonY: 772,
    camera: { scaleFrom: 1.0, scaleTo: 1.08, panXFrom: -14, panXTo: 14, panYFrom: 6, panYTo: -6, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "beat33",
    ...actTiming("Beat33BattleworldPatchwork"),
    world: "battleworld_ivory",
    horizonY: 768,
    camera: { scaleFrom: 1.01, scaleTo: 1.07, panXFrom: 14, panXTo: -14, panYFrom: 5, panYTo: -5, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat34",
    ...actTiming("Beat34ShieldWall"),
    world: "shield_wall_cobalt",
    horizonY: 782,
    camera: { scaleFrom: 1.0, scaleTo: 1.08, panXFrom: -18, panXTo: 16, panYFrom: 4, panYTo: -6, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "beat35",
    ...actTiming("Beat35CastleDoomThrone"),
    world: "castle_marble",
    horizonY: 764,
    camera: { scaleFrom: 1.01, scaleTo: 1.06, panXFrom: -10, panXTo: 10, panYFrom: -4, panYTo: 5, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat36",
    ...actTiming("Beat36SubterraneanCellar"),
    world: "cellar_jade",
    horizonY: 774,
    camera: { scaleFrom: 1.0, scaleTo: 1.07, panXFrom: 12, panXTo: -14, panYFrom: 6, panYTo: -4, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "beat37",
    ...actTiming("Beat37LifeRaftOpens"),
    world: "rebellion_amber",
    horizonY: 760,
    camera: { scaleFrom: 1.01, scaleTo: 1.09, panXFrom: -16, panXTo: 12, panYFrom: 4, panYTo: -6, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "beat38",
    ...actTiming("Beat38StrangeBetrayal"),
    world: "rebellion_amber",
    horizonY: 768,
    camera: { scaleFrom: 1.0, scaleTo: 1.08, panXFrom: 14, panXTo: -16, panYFrom: 6, panYTo: -4, creepAmpX: 6, creepAmpY: 4 },
  },
  {
    id: "beat39",
    ...actTiming("Beat39DoomKillsThanos"),
    world: "crimson_clash",
    horizonY: 756,
    camera: { scaleFrom: 1.02, scaleTo: 1.1, panXFrom: -12, panXTo: 14, panYFrom: 4, panYTo: -5, creepAmpX: 6, creepAmpY: 4 },
  },
  {
    id: "beat40",
    ...actTiming("Beat40BlackPantherGauntlet"),
    world: "crimson_clash",
    horizonY: 762,
    camera: { scaleFrom: 1.01, scaleTo: 1.07, panXFrom: 10, panXTo: -10, panYFrom: 4, panYTo: -4, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat41",
    ...actTiming("Beat41CheeseburgerKindness"),
    world: "cellar_jade",
    horizonY: 770,
    camera: { scaleFrom: 1.01, scaleTo: 1.07, panXFrom: -8, panXTo: 10, panYFrom: 4, panYTo: -4, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat42",
    ...actTiming("Beat42OmnipotenceStrippedAndConfession"),
    world: "crimson_clash",
    horizonY: 768,
    camera: { scaleFrom: 1.01, scaleTo: 1.07, panXFrom: -14, panXTo: 14, panYFrom: 5, panYTo: -5, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "beat43",
    ...actTiming("Beat43MultiverseReborn"),
    world: "cosmic_creation",
    horizonY: 758,
    camera: { scaleFrom: 1.0, scaleTo: 1.08, panXFrom: -12, panXTo: 12, panYFrom: 6, panYTo: -6, creepAmpX: 4, creepAmpY: 3 },
  },
  {
    id: "beat44",
    ...actTiming("Beat44HealedVictorBalcony"),
    world: "latveria_sunrise",
    horizonY: 748,
    camera: { scaleFrom: 1.01, scaleTo: 1.07, panXFrom: 8, panXTo: -8, panYFrom: 5, panYTo: -5, creepAmpX: 3, creepAmpY: 2 },
  },
  {
    id: "beat45",
    ...actTiming("Beat45ThreePillarsMCU"),
    world: "mcu_blueprint",
    horizonY: 786,
    camera: { scaleFrom: 1.0, scaleTo: 1.06, panXFrom: -14, panXTo: 14, panYFrom: 4, panYTo: -4, creepAmpX: 3, creepAmpY: 2 },
  },
  {
    id: "beat46",
    ...actTiming("Beat46FullCircleVerdict"),
    world: "crimson_clash",
    horizonY: 770,
    camera: { scaleFrom: 1.01, scaleTo: 1.08, panXFrom: -12, panXTo: 14, panYFrom: 5, panYTo: -5, creepAmpX: 5, creepAmpY: 3 },
  },
  {
    id: "end_screen",
    ...actTiming("WatchNextEndScreen"),
    world: "battleworld_ivory",
    horizonY: 768,
    camera: { scaleFrom: 1.0, scaleTo: 1.03, panXFrom: -4, panXTo: 4, panYFrom: 0, panYTo: 0, creepAmpX: 2, creepAmpY: 2 },
  },
] as const;

export const SW_P2_PUPPETS_HORIZONS: number[] = SW_P2_PUPPETS_BEATS.map((b) => b.horizonY);
export const SW_P2_PUPPETS_CAMERAS: ShotCameraSpec[] = SW_P2_PUPPETS_BEATS.map((b) => b.camera);

export const SW_P2_PUPPETS_CALLOUTS: Partial<Record<string, CurvedCalloutProps>> = {
  beat28: {
    label: "DOCTOR STRANGE",
    sublabel: "THE BACK DOOR",
    x: 205,
    y: 340,
    anchorX: 525,
    anchorY: 575,
    curveBend: 72,
    accentColor: "#F59E0B",
    align: "left",
    startFrame: 18,
    durationFrames: 180,
  },
  beat29: {
    label: "THE BEYONDERS",
    sublabel: "IVORY KINGS",
    x: 1620,
    y: 230,
    anchorX: 1380,
    anchorY: 520,
    curveBend: -75,
    accentColor: "#7C3AED",
    align: "right",
    startFrame: 22,
    durationFrames: 210,
  },
  beat35: {
    label: "GOD EMPEROR DOOM",
    sublabel: "CASTLE DOOM",
    x: 1585,
    y: 260,
    anchorX: 1035,
    anchorY: 515,
    curveBend: -68,
    accentColor: "#10B981",
    align: "right",
    startFrame: 24,
    durationFrames: 220,
  },
  beat37: {
    label: "616 LIFE RAFT",
    sublabel: "SURVIVORS RETURN",
    x: 230,
    y: 330,
    anchorX: 540,
    anchorY: 660,
    curveBend: 66,
    accentColor: "#F97316",
    align: "left",
    startFrame: 20,
    durationFrames: 185,
  },
  beat40: {
    label: "INFINITY GAUNTLET",
    sublabel: "T'CHALLA BUYS TIME",
    x: 885,
    y: 245,
    anchorX: 860,
    anchorY: 745,
    curveBend: -72,
    accentColor: "#FACC15",
    align: "center",
    startFrame: 12,
    durationFrames: 280,
  },
  beat41: {
    label: "3-WEEK CHEESEBURGER",
    sublabel: "KINDNESS TO OWEN",
    x: 985,
    y: 355,
    anchorX: 985,
    anchorY: 705,
    curveBend: 46,
    accentColor: "#F59E0B",
    align: "center",
    startFrame: 18,
    durationFrames: 360,
  },
};

const BEAT_BY_ID: Record<string, SecretWarsPuppetBeatMeta> = Object.fromEntries(
  SW_P2_PUPPETS_BEATS.map((b) => [b.id, b]),
);

function subShot(frame: number, cutLen = 96): { subIdx: number; subF: number } {
  const subIdx = Math.floor(frame / cutLen);
  const subF = frame - subIdx * cutLen;
  return { subIdx, subF };
}

function shotTransform(subIdx: number, presets: string[]): string | undefined {
  return presets[subIdx % presets.length] || undefined;
}

const StageWrap: React.FC<{
  beatId: string;
  watermark?: PuppetWatermarkConfig | null;
  floorCrackGlow?: number;
  backgroundExtras?: React.ReactNode;
  foregroundExtras?: React.ReactNode;
  overrideWorld?: ColorWorldId16x9;
  children: React.ReactNode;
}> = ({
  beatId,
  watermark = DEFAULT_SABLE_WATERMARK,
  floorCrackGlow,
  backgroundExtras,
  foregroundExtras,
  overrideWorld,
  children,
}) => {
  const meta = BEAT_BY_ID[beatId];
  return (
    <PuppetStage16x9
      world={overrideWorld ?? meta.world}
      horizonY={clampStage16x9Horizon(meta.horizonY)}
      durationInFrames={meta.durationInFrames}
      shotCamera={meta.camera}
      fadeInFrames={0}
      floorCrackGlow={floorCrackGlow}
      watermark={watermark}
      callout={SW_P2_PUPPETS_CALLOUTS[beatId] ?? null}
      backgroundExtras={backgroundExtras}
      foregroundExtras={foregroundExtras}
    >
      {children}
    </PuppetStage16x9>
  );
};

/* ============================================================================
 * COLD OPEN RECAP + TITLE SLAM (0..996)
 * ============================================================================ */

export const Beat27RecapPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 96);
  const flashWhite = interpolate(f, [220, 310, 420], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const clashProgress = clamp(f / 420, 0.15, 0.92);
  const camZoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.16) translate(-960, -520)",
    "translate(960, 540) scale(1.12) translate(-930, -490)",
    "translate(960, 540) scale(1.2) translate(-980, -540)",
  ]);

  return (
    <StageWrap
      beatId="recap"
      watermark={watermark}
      foregroundExtras={flashWhite > 0.02 ? <rect width={1920} height={1080} fill="#FFFFFF" opacity={flashWhite} /> : null}
    >
      <g transform={camZoom}>
        {/* Richly Illustrated Colliding Earths + Crackling Incursion Lightning */}
        <CollidingEarthsIncursionProp x={960} y={275} scale={1.06} progress={clashProgress} frame={f} />

        {/* Three mortals standing across the white abyss horizon */}
        <DoctorStrangeRig x={580} y={764} scale={1.26} facing="right" expression="worried" pose="cast" frame={f} gazeX={0.8} />
        <GodEmperorDoomRig x={960} y={768} scale={1.34} facing="front" variant="classic_green" expression="stern" frame={f} talkEnergy={0.35} />
        <OwenReeceRig x={1330} y={764} scale={1.24} facing="left" expression="shocked" pose="stand" frame={f} gazeX={-0.8} />
      </g>
    </StageWrap>
  );
};

export const Part2TitleSlamPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const slamScale = popOvershoot(f, 0, 14);
  return (
    <StageWrap beatId="title_slam" watermark={watermark}>
      <GodEmperorDoomRig
        x={960}
        y={1145}
        scale={2.35}
        facing="front"
        variant="god_emperor_ivory"
        pose="reach_orb"
        propRight="orb"
        expression="confident"
        showLowerBody={false}
        frame={f}
        talkEnergy={0.5}
      />
      <g transform={`translate(960, 885) scale(${slamScale.toFixed(3)})`}>
        <ShadowEdgeRect x={-395} y={-72} width={790} height={134} rx={18} fill="#FFFDF7" baseWidth={4.5} />
        <text x={0} y={-24} textAnchor="middle" fill="#10B981" fontSize={22} fontWeight={900} fontFamily="JetBrains Mono, Consolas, monospace" letterSpacing={5}>
          SECRET WARS // PART II
        </text>
        <text x={0} y={32} textAnchor="middle" fill={WARM_INK} fontSize={54} fontWeight={900} fontFamily="Inter, Segoe UI, sans-serif" letterSpacing={2}>
          GOD EMPEROR DOOM
        </text>
      </g>
    </StageWrap>
  );
};

/* ============================================================================
 * ACT 6: IVORY VOID & BEYONDERS (996..4832)
 * ============================================================================ */

export const Beat28StrangeJoinsDoomPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 92);
  const doorOpen = interpolate(f, [0, 90], [0.25, 1], { extrapolateRight: "clamp" });
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.2) translate(-840, -540)",
    "translate(960, 540) scale(1.18) translate(-1060, -540)",
  ]);

  return (
    <StageWrap beatId="beat28" watermark={watermark}>
      <g transform={zoom}>
        <ShadowEdgePath d="M 380 766 L 380 410 C 380 340 500 340 500 410 L 500 766 Z" fill="#FEF08A" baseWidth={4} />
        <ellipse cx={440} cy={560} rx={48 * doorOpen} ry={130 * doorOpen} fill="#F59E0B" opacity={0.38} />
        {/* Clean waist-up medium confrontation inside the back door */}
        <DoctorStrangeRig x={620} y={1145} scale={1.75} facing="right" expression="worried" pose="portal" showLowerBody={false} frame={f} gazeX={0.9} talkEnergy={0.35} />
        <GodEmperorDoomRig x={1150} y={1145} scale={1.8} facing="left" variant="classic_green" expression="stern" pose="stand" showLowerBody={false} frame={f} gazeX={-0.9} />
        <OwenReeceRig x={1510} y={1145} scale={1.65} facing="left" expression="worried" pose="conduit" showLowerBody={false} frame={f} gazeX={-0.6} />
      </g>
    </StageWrap>
  );
};

export const Beat29ThreeMortalsVsBeyondersPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 96);
  const revealBomb = f >= 860;
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.07) translate(-935, -525)",
    "translate(960, 540) scale(1.09) translate(-950, -505)",
  ]);

  return (
    <StageWrap beatId="beat29" watermark={watermark}>
      <g transform={zoom}>
        {/* Towering 1.45x Crystalline Cosmic Beyonders on right third */}
        <BeyonderMonolithRig x={1415} y={778} scale={1.15} frame={f} />
        <BeyonderMonolithRig x={1690} y={778} scale={1.36} frame={f + 21} />

        {/* Shifted right with zero left-edge clipping (Owen sits comfortably inside x >= 130) */}
        <OwenReeceRig x={295} y={778} scale={1.18} facing="right" expression="worried" pose="stand" frame={f} gazeX={0.9} />
        <DoctorStrangeRig x={525} y={778} scale={1.22} facing="right" expression="stern" pose="cast" frame={f} gazeX={0.9} />
        <GodEmperorDoomRig
          x={865}
          y={778}
          scale={1.3}
          facing="right"
          variant="classic_green"
          pose={revealBomb ? "reach_orb" : "stand"}
          expression="confident"
          frame={f}
          gazeX={0.9}
        />

        {revealBomb ? <MoleculeBombProp x={1145} y={495} scale={1.15} frame={f} shatter={0.18} /> : null}
      </g>
    </StageWrap>
  );
};

export const Beat30DoomDetonatesBombPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 88);
  const sh = interpolate(f, [20, 320], [0.1, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = shotTransform(subIdx, [
    "translate(960, 540) scale(1.14) translate(-960, -520)",
    "translate(960, 540) scale(1.24) translate(-1160, -490)",
    "translate(960, 540) scale(1.18) translate(-840, -540)",
  ]);

  return (
    <StageWrap beatId="beat30" watermark={watermark}>
      <g transform={zoom}>
        <BeyonderMonolithRig x={1480} y={768} scale={1.22} frame={f} shatter={sh} />
        <MoleculeBombProp x={1155} y={490} scale={1.25} frame={f} shatter={sh} />
        <GodEmperorDoomRig x={410} y={768} scale={1.28} facing="right" variant="classic_green" pose="blast" expression="stern" frame={f} />
        <DoctorStrangeRig x={650} y={768} scale={1.26} facing="right" expression="shocked" pose="stand" frame={f} />
        <OwenReeceRig x={905} y={768} scale={1.32} facing="left" expression="shocked" pose={f > 280 ? "offer_orb" : "conduit"} frame={f} />
      </g>
    </StageWrap>
  );
};

export const Beat31StrangeBlinksPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const refused = f >= 230;
  return (
    <StageWrap beatId="beat31" watermark={watermark}>
      {/* Tight chest-up close-up on Stephen Strange refusing omnipotence */}
      <DoctorStrangeRig
        x={690}
        y={1195}
        scale={2.48}
        facing="right"
        expression={refused ? "worried" : "shocked"}
        pose={refused ? "blink_refuse" : "stand"}
        showLowerBody={false}
        frame={f}
        gazeX={0.9}
      />
      <OwenReeceRig x={1355} y={1175} scale={2.1} facing="left" expression="worried" pose="offer_orb" showLowerBody={false} frame={f} gazeX={-0.9} />
      <CosmicOrbProp x={1010} y={530} radius={52} color="#FFFDF7" coreColor="#FDE047" frame={f} />
    </StageWrap>
  );
};

export const Beat32DoomClaimsGodhoodPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const becameGod = f >= 250;
  return (
    <StageWrap beatId="beat32" watermark={watermark} overrideWorld={becameGod ? "battleworld_ivory" : "cosmic_creation"}>
      {becameGod ? <PatchworkEarthGlobeProp x={1360} y={485} radius={148} frame={f} /> : null}
      <GodEmperorDoomRig
        x={740}
        y={1165}
        scale={2.15}
        facing="right"
        variant={becameGod ? "god_emperor_ivory" : "classic_green"}
        pose="reach_orb"
        propRight={becameGod ? "forest_scrap" : "orb"}
        expression="confident"
        showLowerBody={false}
        frame={f}
        talkEnergy={0.45}
      />
    </StageWrap>
  );
};

/* ============================================================================
 * ACT 7: BATTLEWORLD & CASTLE DOOM (4832..8982)
 * ============================================================================ */

export const Beat33BattleworldPatchworkPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 92);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.18) translate(-1080, -500)",
    "translate(960, 540) scale(1.16) translate(-760, -520)",
  ]);
  return (
    <StageWrap beatId="beat33" watermark={watermark}>
      <g transform={zoom}>
        <PatchworkEarthGlobeProp x={1230} y={470} radius={175} frame={f} />
        <GodEmperorDoomRig
          x={630}
          y={768}
          scale={1.4}
          facing="right"
          variant="god_emperor_ivory"
          pose="hold_scepter"
          propRight="scepter"
          expression="confident"
          frame={f}
          gazeX={0.85}
        />
      </g>
    </StageWrap>
  );
};

export const Beat34ShieldWallPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 94);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.2) translate(-880, -390)",
    "translate(960, 540) scale(1.18) translate(-1160, -560)",
  ]);

  return (
    <StageWrap beatId="beat34" watermark={watermark}>
      <g transform={zoom}>
        <ThorCorpsFlyerRig x={520} y={325} scale={1.12} frame={f} />
        <ThorCorpsFlyerRig x={960} y={265} scale={1.28} frame={f + 18} />
        <ThorCorpsFlyerRig x={1410} y={335} scale={1.08} frame={f + 33} />

        <GodEmperorDoomRig x={430} y={782} scale={1.26} facing="right" variant="god_emperor_ivory" pose="hold_scepter" propRight="scepter" frame={f} />
        {[1240, 1410, 1580].map((hx, idx) => (
          <g key={`horde-${idx}`} transform={`translate(${hx}, ${782 + (idx % 2) * 8})`}>
            <ShadowEdgePath d="M -26 0 L -22 -118 L 0 -138 L 22 -118 L 26 0 Z" fill={idx % 2 === 0 ? "#DC2626" : "#64748B"} baseWidth={3.2} />
            <circle cx={-8} cy={-114} r={3} fill="#FEF08A" />
            <circle cx={8} cy={-114} r={3} fill="#FEF08A" />
          </g>
        ))}
      </g>
    </StageWrap>
  );
};

export const Beat35CastleDoomThronePuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 96);
  // Gentle camera drift preserving 100% safe interior margins for all 5 royals
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.12) translate(-960, -525)",
    "translate(960, 540) scale(1.1) translate(-1010, -540)",
  ]);

  return (
    <StageWrap beatId="beat35" watermark={watermark} floorCrackGlow={0.78}>
      <g transform={zoom}>
        {/* Ornate Stepped Battleworld Marble Throne Dais */}
        <ShadowEdgeRect x={720} y={722} width={480} height={42} rx={6} fill="#DFD5BE" baseWidth={3.8} />
        <ShadowEdgeRect x={768} y={678} width={384} height={44} rx={6} fill="#EFE7D2" baseWidth={3.8} />
        <ShadowEdgeRect x={835} y={375} width={250} height={304} rx={16} fill="#F8F4E8" baseWidth={4.2} />
        <path d="M 865 395 L 1055 395 L 1035 455 L 885 455 Z" fill="#169B66" stroke={WARM_INK} strokeWidth={3} />
        <circle cx={960} cy={425} r={16} fill="#F2BC42" stroke={WARM_INK} strokeWidth={2.8} />

        <DoctorStrangeRig x={480} y={764} scale={1.25} facing="right" variant="sheriff" expression="neutral" pose="stand" frame={f} gazeX={0.8} />
        <GodEmperorDoomRig
          x={960}
          y={756}
          scale={1.34}
          facing="front"
          variant={f > 460 ? "healed_victor" : "god_emperor_ivory"}
          pose="hold_scepter"
          propRight="scepter"
          expression="confident"
          frame={f}
          talkEnergy={0.25}
        />
        {/* Clean spacing so Doom's upright scepter never touches Sue and all 3 stay strictly inside x=1220..1535 */}
        <SusanFamilyTrioRig x={1365} y={764} scale={1.18} frame={f} />
      </g>
    </StageWrap>
  );
};

export const Beat36SubterraneanCellarPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const raftDiscover = f >= 660;

  return (
    <StageWrap beatId="beat36" watermark={watermark} overrideWorld={raftDiscover ? "rebellion_amber" : "cellar_jade"}>
      {!raftDiscover ? (
        <>
          <rect x={932} y={40} width={56} height={560} fill="rgba(52, 211, 153, 0.28)" />
          {/* Waist-up Owen channeling green creation beam inside jade sanctuary */}
          <OwenReeceRig x={960} y={1145} scale={1.9} facing="front" expression="worried" pose="conduit" showLowerBody={false} frame={f} />
        </>
      ) : (
        <>
          <LifeRaftPodProp x={1150} y={735} scale={1.15} openProgress={0.18} />
          <DoctorStrangeRig x={680} y={774} scale={1.3} facing="right" variant="sheriff" expression="shocked" pose="cast" frame={f} gazeX={0.9} />
        </>
      )}
    </StageWrap>
  );
};

/* ============================================================================
 * ACT 8: REBELLION, THANOS & BRAWL (8982..14372)
 * ============================================================================ */

export const Beat37LifeRaftOpensPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 92);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.18) translate(-860, -540)",
    "translate(960, 540) scale(1.18) translate(-1140, -520)",
  ]);

  return (
    <StageWrap beatId="beat37" watermark={watermark}>
      <g transform={zoom}>
        <LifeRaftPodProp x={690} y={725} scale={1.15} openProgress={0.92} />
        <ReedRichardsRig x={525} y={760} scale={1.24} facing="right" expression="stern" pose="stand" frame={f} />
        <BlackPantherRig x={765} y={760} scale={1.24} facing="right" expression="stern" pose="ready" withGauntlet={false} frame={f} />
        <MilesMoralesRig x={990} y={760} scale={1.24} facing="right" expression="confident" pose="ready" frame={f} />
        <ThanosRig x={1485} y={760} scale={1.06} facing="left" expression="confident" pose="boast" frame={f} />
      </g>
    </StageWrap>
  );
};

export const Beat38StrangeBetrayalPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const isBlast = f >= 340;
  const ashP = clamp((f - 340) / 520, 0, 1);

  return (
    <StageWrap beatId="beat38" watermark={watermark} overrideWorld={isBlast ? "crimson_clash" : "rebellion_amber"}>
      <GodEmperorDoomRig
        x={600}
        y={1148}
        scale={1.85}
        facing="right"
        variant="god_emperor_ivory"
        pose={isBlast ? "blast" : "stand"}
        expression="stern"
        showLowerBody={false}
        frame={f}
        gazeX={0.9}
      />
      {isBlast ? (
        <path d="M 780 715 L 1220 675" stroke="#F97316" strokeWidth={20} strokeLinecap="round" opacity={1 - ashP * 0.6} />
      ) : null}
      <DoctorStrangeRig
        x={1290}
        y={1148}
        scale={1.82}
        facing="left"
        variant="sheriff"
        expression="shocked"
        pose={isBlast ? "ash_dissolve" : "portal"}
        ashProgress={ashP}
        showLowerBody={false}
        frame={f}
      />
    </StageWrap>
  );
};

export const Beat39DoomKillsThanosPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 88);
  const strike = f >= 175;
  const shatterP = clamp((f - 175) / 170, 0, 1);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.18) translate(-960, -520)",
    "translate(960, 540) scale(1.16) translate(-1020, -540)",
  ]);

  return (
    <StageWrap beatId="beat39" watermark={watermark}>
      <g transform={zoom}>
        <GodEmperorDoomRig
          x={strike ? 760 : 635}
          y={756}
          scale={1.34}
          facing="right"
          variant="god_emperor_ivory"
          pose={strike ? "punch" : "stand"}
          expression="confident"
          frame={f}
          gazeX={0.95}
        />
        <ThanosRig
          x={1230}
          y={756}
          scale={1.26}
          facing="left"
          expression={strike ? "shocked" : "confident"}
          pose={strike ? "shatter_ash" : "boast"}
          shatterProgress={shatterP}
          frame={f}
          gazeX={-0.9}
        />
      </g>
    </StageWrap>
  );
};

export const Beat40BlackPantherGauntletPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  // Punchy waist-up medium-action hero shot (1.92x, zero off-screen shifts so arrow hits Gauntlet precisely!)
  return (
    <StageWrap beatId="beat40" watermark={watermark}>
      <BlackPantherRig
        x={515}
        y={1162}
        scale={1.92}
        facing="right"
        expression="stern"
        pose="gauntlet_clash"
        withGauntlet
        showLowerBody={false}
        frame={f}
      />
      <ArcaneSpellCircleProp x={1020} y={760} radius={76} color="#FACC15" frame={f} />
      <GodEmperorDoomRig
        x={1430}
        y={1162}
        scale={1.92}
        facing="left"
        variant="god_emperor_ivory"
        pose="ward"
        expression="stern"
        showLowerBody={false}
        frame={f}
        gazeX={-0.95}
      />
    </StageWrap>
  );
};

export const Beat41CheeseburgerKindnessPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const handed = f >= 210;
  // Raised high-impact waist-up two-shot (~1.95x fill, +110px higher) with cheeseburger centerpiece
  return (
    <StageWrap beatId="beat41" watermark={watermark}>
      <MilesMoralesRig
        x={645}
        y={1068}
        scale={2.05}
        facing="right"
        expression="confident"
        pose={handed ? "ready" : "offer_burger"}
        showLowerBody={false}
        frame={f}
      />
      <OwenReeceRig
        x={1225}
        y={1065}
        scale={1.92}
        facing="left"
        expression={handed ? "confident" : "shocked"}
        pose={handed ? "cradle_burger" : "stand"}
        showLowerBody={false}
        frame={f}
        gazeX={-0.85}
      />
    </StageWrap>
  );
};

export const Beat42OmnipotenceStrippedPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const stripped = f >= 320;
  const confession = f >= 1480;

  return (
    <StageWrap beatId="beat42" watermark={watermark} floorCrackGlow={stripped ? 0.65 : 0.25}>
      {!stripped ? (
        <OwenReeceRig x={960} y={768} scale={1.24} facing="front" expression="stern" pose="snap_drain" frame={f} />
      ) : null}
      <ReedRichardsRig
        x={confession ? 690 : 620}
        y={confession ? 1150 : 768}
        scale={confession ? 1.85 : 1.32}
        facing="right"
        variant={stripped ? "battered" : "hero"}
        expression={confession ? "stern" : "confident"}
        pose={confession ? "truth_accuse" : stripped ? "punch" : "stand"}
        showLowerBody={!confession}
        frame={f}
        gazeX={0.9}
        talkEnergy={0.6}
      />
      <GodEmperorDoomRig
        x={confession ? 1230 : 1290}
        y={confession ? 1150 : 768}
        scale={confession ? 1.85 : 1.35}
        facing="left"
        variant={stripped ? "battered_mortal" : "god_emperor_ivory"}
        pose={confession ? "defeat" : stripped ? "punch" : "blast"}
        expression={confession ? "worried" : "stern"}
        showLowerBody={!confession}
        frame={f}
        gazeX={-0.9}
        talkEnergy={confession ? 0.2 : 0.65}
      />
    </StageWrap>
  );
};

/* ============================================================================
 * ACT 9: REBIRTH, PILLARS, CHEST-UP CLOSER & COHESIVE END SCREEN (14372..17760)
 * ============================================================================ */

export const Beat43MultiverseRebornPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 92);
  const rev = interpolate(f, [20, 420], [0.25, 1.05], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.18) translate(-1060, -470)",
    "translate(960, 540) scale(1.15) translate(-800, -520)",
  ]);

  return (
    <StageWrap beatId="beat43" watermark={watermark}>
      <g transform={zoom}>
        <MarvelUniverseOrbClusterProp x={1230} y={405} frame={f} revealProgress={rev} />
        <OwenReeceRig x={430} y={758} scale={1.24} facing="right" expression="confident" pose="offer_orb" frame={f} gazeX={0.8} />
        <ReedRichardsRig x={765} y={758} scale={1.34} facing="right" expression="confident" pose="create_multiverse" frame={f} gazeX={0.8} />
      </g>
    </StageWrap>
  );
};

export const Beat44HealedVictorBalconyPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const maskOff = f >= 180;
  // Dramatic Anubis-matched chest-up hero close-up: zero shin/balcony clipping, zero floor-shadow bug!
  return (
    <StageWrap beatId="beat44" watermark={watermark}>
      <GodEmperorDoomRig
        x={960}
        y={1190}
        scale={2.52}
        facing="front"
        variant={maskOff ? "healed_victor" : "classic_green"}
        pose="lift_mask"
        expression={maskOff ? "confident" : "neutral"}
        showLowerBody={false}
        showShadow={false}
        frame={f}
        talkEnergy={0.2}
      />
    </StageWrap>
  );
};

export const Beat45ThreePillarsMCUPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 92);
  const p1 = popOvershoot(f, 15, 16);
  const p2 = popOvershoot(f, 145, 16);
  const p3 = popOvershoot(f, 295, 16);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.18) translate(-580, -520)",
    "translate(960, 540) scale(1.18) translate(-960, -520)",
    "translate(960, 540) scale(1.18) translate(-1340, -520)",
  ]);

  return (
    <StageWrap beatId="beat45" watermark={watermark}>
      <g transform={zoom}>
        <g transform={`translate(460, 786) scale(${p1.toFixed(3)})`}>
          <ShadowEdgeRect x={-165} y={-445} width={330} height={445} rx={16} fill="#EFF6FF" baseWidth={4} />
          <EightHourClockProp x={0} y={-265} radius={86} frame={f} />
          <text x={0} y={-68} textAnchor="middle" fill={WARM_INK} fontSize={26} fontWeight={900} fontFamily="Inter, Segoe UI, sans-serif">
            1. INCURSION TRAP
          </text>
        </g>

        <g transform={`translate(960, 786) scale(${p2.toFixed(3)})`}>
          <ShadowEdgeRect x={-165} y={-485} width={330} height={485} rx={16} fill="#ECFDF5" baseWidth={4} />
          <OwenReeceRig x={0} y={-110} scale={1.08} facing="front" expression="worried" pose="conduit" frame={f} />
          <text x={0} y={-52} textAnchor="middle" fill={WARM_INK} fontSize={26} fontWeight={900} fontFamily="Inter, Segoe UI, sans-serif">
            2. LIVING BATTERY
          </text>
        </g>

        <g transform={`translate(1460, 786) scale(${p3.toFixed(3)})`}>
          <ShadowEdgeRect x={-165} y={-525} width={330} height={525} rx={16} fill="#FFFDF7" baseWidth={4} />
          <GodEmperorDoomRig x={0} y={-110} scale={1.12} facing="front" variant="god_emperor_ivory" pose="hold_scepter" propRight="scepter" frame={f} />
          <text x={0} y={-52} textAnchor="middle" fill={WARM_INK} fontSize={26} fontWeight={900} fontFamily="Inter, Segoe UI, sans-serif">
            3. WHITE ARMOR DOOM
          </text>
        </g>
      </g>
    </StageWrap>
  );
};

export const Beat46FullCircleVerdictPuppets: React.FC<{ watermark?: PuppetWatermarkConfig | null }> = ({ watermark }) => {
  const f = useCurrentFrame();
  const { subIdx } = subShot(f, 94);
  const zoom = shotTransform(subIdx, [
    "",
    "translate(960, 540) scale(1.16) translate(-720, -520)",
    "translate(960, 540) scale(1.16) translate(-1200, -520)",
    "translate(960, 540) scale(1.12) translate(-960, -490)",
  ]);

  return (
    <StageWrap beatId="beat46" watermark={watermark}>
      <g transform={zoom}>
        <EightHourClockProp x={960} y={325} radius={105} frame={f} />
        <ReedRichardsRig x={620} y={770} scale={1.34} facing="right" expression="worried" pose="stand" frame={f} gazeX={0.8} />
        <GodEmperorDoomRig x={1300} y={770} scale={1.38} facing="left" variant="god_emperor_ivory" pose="reach_orb" propRight="orb" expression="confident" frame={f} gazeX={-0.8} />
      </g>
    </StageWrap>
  );
};

/**
 * Bright, warm Battleworld Flat-Vector Architectural End Screen matching the aesthetic of
 * Beat 44 (warm ivory/gold/emerald inkwork, drifting golden motes, Watch Next & Subscribe frames).
 * Never shows the SABLE EXPLAINS watermark.
 */
export const WatchNextEndScreenPuppets: React.FC = () => {
  const uid = useId().replace(/:/g, "");
  const frame = useCurrentFrame();
  const fade = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const pulse = 1 + Math.sin(frame * 0.12) * 0.025;

  return (
    <AbsoluteFill style={{ backgroundColor: "#EFE7D2", opacity: fade, overflow: "hidden" }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id={`endSky-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#66A3BE" />
            <stop offset="56%" stopColor="#B8DCE4" />
            <stop offset="100%" stopColor="#F9F1DB" />
          </linearGradient>
        </defs>

        {/* Sunlit Battleworld architectural sky & columns */}
        <rect width={1920} height={768} fill={`url(#endSky-${uid})`} />
        <rect y={768} width={1920} height={312} fill="#E6DAC1" />
        <line x1={0} y1={768} x2={1920} y2={768} stroke={WARM_INK} strokeWidth={4.5} />

        {[150, 1770].map((px, i) => (
          <g key={`ec-${i}`}>
            <ShadowEdgeRect x={px - 42} y={70} width={84} height={698} rx={4} fill="#F4EFE1" baseWidth={4} />
            <ShadowEdgeRect x={px - 52} y={54} width={104} height={24} rx={4} fill="#F2BC46" baseWidth={3.2} />
          </g>
        ))}

        {/* Emerald Battleworld Crest Arch */}
        <path
          d="M 760 768 L 760 320 A 200 200 0 0 1 1160 320 L 1160 768 Z"
          fill="#FFFDF7"
          opacity={0.48}
          stroke={WARM_INK}
          strokeWidth={4}
        />

        {/* Top Banner Heading */}
        <text x={960} y={175} textAnchor="middle" fill={WARM_INK} fontSize={24} fontWeight={900} fontFamily="JetBrains Mono, Consolas, monospace" letterSpacing={6}>
          CONTINUE THE SAGA
        </text>

        {/* Left 16:9 YouTube WATCH NEXT Card Anchor */}
        <g transform="translate(480, 520)">
          <ShadowEdgeRect x={-328} y={-185} width={656} height={360} rx={22} fill="#FFFDF7" baseWidth={5} />
          <ShadowEdgeRect x={-310} y={-168} width={620} height={326} rx={14} fill="#169B66" baseWidth={3.2} />
          <text x={0} y={-34} textAnchor="middle" fill="#FDE27A" fontSize={20} fontWeight={900} fontFamily="JetBrains Mono, Consolas, monospace" letterSpacing={4}>
            UP NEXT // EPISODE 01
          </text>
          <text x={0} y={24} textAnchor="middle" fill="#FFFFFF" fontSize={29} fontWeight={900} fontFamily="Inter, Segoe UI, sans-serif">
            WATCH NEXT: DOOM&apos;S MCU HEIST
          </text>
        </g>

        {/* Right Circular SUBSCRIBE Channel Medallion */}
        <g transform={`translate(1485, 520) scale(${pulse.toFixed(3)})`}>
          <ShadowEdgeEllipse cx={0} cy={0} rx={155} ry={155} fill="#F2BC46" baseWidth={5} />
          <ShadowEdgeEllipse cx={0} cy={0} rx={130} ry={130} fill="#FFFDF7" baseWidth={3.5} />
          <text x={0} y={8} textAnchor="middle" fill={WARM_INK} fontSize={28} fontWeight={900} fontFamily="JetBrains Mono, Consolas, monospace" letterSpacing={4}>
            SUBSCRIBE
          </text>
        </g>

        {/* Drifting warm golden motes */}
        {Array.from({ length: 22 }).map((_, i) => {
          const px = ((i * 173 + 90) % 1800) + 60;
          const py = ((i * 119 - frame * 1.1) % 1080 + 1080) % 1080;
          return <circle key={`em-${i}`} cx={px} cy={py} r={3.5 + (i % 3)} fill="#FDE047" opacity={0.65} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const SECRET_WARS_PART2_PUPPETS_EXPECTED_FRAMES = SECRET_WARS_PART2_TOTAL_FRAMES;
