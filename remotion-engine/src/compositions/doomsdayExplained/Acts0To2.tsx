import React from "react";
import {
  NoirSplitPanel16x9,
  NoirTriPanelStrip16x9,
} from "../../explainer25d/puppets/NoirStage16x9";
import {
  DeadpoolCast,
  DoctorDoomCast,
  FactionBustCast,
  LokiCameoCast,
  MagnetoCast,
  MetallicSpiderManCast,
  ReedRichardsCast,
  StarkSolutionsTonyCast,
  SteveRogersCast,
  ThorCast,
  WolverineCast,
} from "./DoomsdayExplainedCast";
import { BurningEscapePodProp } from "./DoomsdayExplainedSets";
import {
  NoirKineticReadout,
  NoirPlasmaCannonProp,
} from "../../explainer25d/puppets/NoirMotionDirector";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import {
  NOIR_INK_CONTOUR,
  NoirActionSmearArc,
} from "../../explainer25d/puppets/noirMotionV2";
import {
  computeDynamicLightVector,
  computeSteppedFrame,
  type VisemeSpan,
} from "../../explainer25d/puppets/noirShotKit";
import { clamp } from "../../explainer25d/puppets/puppetCraft";
import type { DoomsdayExplainedShot } from "./timelineData";

export interface ActSceneRenderProps {
  shot: DoomsdayExplainedShot;
  localFrame: number;
  globalFrame: number;
  visemeSpans: readonly VisemeSpan[];
  energyPulse?: number;
}

function focalX(focal: DoomsdayExplainedShot["focal"]): number {
  if (focal.endsWith("L")) return 660;
  if (focal.endsWith("R")) return 1260;
  return 960;
}

/**
 * Acts 0, 1, and 2 — Cold Open (Pod + Colliding Earths + Spider-Man vs Magneto),
 * The Tobey Paradox (Earth-1127 + Weekly Bugle + Goblin Gliders + Metallic Suit),
 * and The Last Three Earths (Latveria Pact + Earth-828 Home + Fractured 616 Avengers).
 */
export const renderActs0To2 = ({ shot, localFrame, globalFrame, visemeSpans, energyPulse = 0 }: ActSceneRenderProps): React.ReactNode => {
  const actF = computeSteppedFrame(globalFrame, 2);
  const fx = focalX(shot.focal);
  const lv = computeDynamicLightVector(
    { x: fx < 960 ? 1560 : 320, y: 260, tone: shot.lightTone, intensity: 1 },
    fx,
    540,
  );
  const p = clamp(localFrame / Math.max(1, shot.durationFrames), 0, 1);

  switch (shot.sceneKey) {
    /* ============ ACT 0 ============ */
    case "pod_tumble_space":
    case "pod_detonate_tease":
      return (
        <g>
          <g transform={`rotate(${(p * 12 - 6).toFixed(1)} 960 520)`}>
            <BurningEscapePodProp frame={globalFrame} x={shot.sceneKey === "pod_detonate_tease" ? 960 : 860} y={500} scale={shot.sceneKey === "pod_detonate_tease" ? 2.15 : 1.9} angleDeg={152} />
          </g>
          {shot.sceneKey === "pod_detonate_tease" && (
            <circle cx={1040} cy={470} r={80 + p * 180} fill="#FF3355" opacity={0.28 * (1 - p * 0.4)} />
          )}
        </g>
      );

    case "pod_distress_void":
      return (
        <g>
          <BurningEscapePodProp frame={globalFrame} x={1180} y={510} scale={1.4} angleDeg={145} />
          <NoirKineticReadout
            x={330}
            y={430}
            width={620}
            kicker="DISTRESS BEACON // DEAD SPACE"
            headline="SOS — 00:00"
            liveCounterPrefix="SOS — "
            subline="NO RECIPIENTS IN RANGE"
            accent="#38E8FF"
            localFrame={localFrame}
          />
        </g>
      );

    case "pod_foreshadow_doom":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#2EE59D"
          leftPanel={
            <g>
              <rect width={1920} height={1080} fill="#061424" />
              <StarkSolutionsTonyCast frame={actF} x={560} y={660} scale={1.45} eyesOpen={0.85} visorGlint={true} />
            </g>
          }
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#06160E" />
              <DoctorDoomCast frame={actF} x={1360} y={660} scale={1.42} mode="masked" eyeFlare={1.25} />
            </g>
          }
        />
      );

    case "multiverse_war_flash":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          panels={[
            <g key="p0"><rect width={1920} height={1080} fill="#0C192E" /><MetallicSpiderManCast frame={actF} x={340} y={640} scale={1.08} pose="swing" /></g>,
            <g key="p1"><rect width={1920} height={1080} fill="#1A0A14" /><ThorCast frame={actF} x={960} y={640} scale={1.05} pose="odinforce" /></g>,
            <g key="p2"><rect width={1920} height={1080} fill="#061A13" /><DoctorDoomCast frame={actF} x={1580} y={640} scale={1.05} mode="masked" /></g>,
          ]}
        />
      );

    case "sky_tears_open":
    case "two_earths_collide":
    case "universe_turns_to_ash":
      return (
        <g>
          <path d={`M 960 -120 L ${910 + Math.sin(globalFrame * 0.2) * 18} 260 L 1020 520 L 905 810 L 980 1160`} fill="none" stroke={shot.sceneKey === "universe_turns_to_ash" ? "#FDE047" : "#FF3355"} strokeWidth={18} opacity={0.78} />
          <path d={`M 960 -120 L ${910 + Math.sin(globalFrame * 0.2) * 18} 260 L 1020 520 L 905 810 L 980 1160`} fill="none" stroke="#FFFFFF" strokeWidth={5} />
          {shot.sceneKey === "two_earths_collide" && (
            <g transform="translate(960 520)">
              <NoirPlanetEarth
                variant="10005"
                cx={-340 + p * 120}
                cy={0}
                radius={195}
                frame={globalFrame}
                fractureProgress={0.45 + p * 0.5}
                energyPulse={energyPulse}
              />
              <NoirPlanetEarth
                variant="1127"
                cx={340 - p * 120}
                cy={0}
                radius={195}
                frame={globalFrame}
                fractureProgress={0.55 + p * 0.45}
                energyPulse={energyPulse}
                rotationSpeed={-0.48}
              />
              {/* Colliding incursion plasma shockwave ring at midpoint */}
              <circle cx={0} cy={0} r={54 + p * 120 + energyPulse * 24} fill="none" stroke="#FFAE42" strokeWidth={6} opacity={0.75 - p * 0.35} />
              <circle cx={0} cy={0} r={32 + p * 44} fill="#FFF7ED" opacity={0.55} />
            </g>
          )}
        </g>
      );

    case "earth_10005_xmen":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#3B82FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#08142A" /><WolverineCast frame={actF} x={560} y={660} scale={1.25} pose="charge" triggerFrame={shot.startFrame} /></g>}
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#1A0B14" />
              <NoirPlanetEarth variant="10005" cx={1420} cy={350} radius={175} frame={globalFrame} fractureProgress={0.38} energyPulse={energyPulse} />
              <NoirKineticReadout
                x={1080}
                y={520}
                width={580}
                kicker="INCURSION TARGET"
                headline="EARTH-10005"
                subline="HOME OF THE X-MEN"
                accent="#3B82FF"
                localFrame={localFrame}
              />
            </g>
          }
        />
      );

    case "ruined_ny_silhouette":
      return (
        <g>
          {/* Dynamic diagonal web-swinging silhouette arcing across ruined skyline */}
          <line x1={1640} y1={-120} x2={fx + 145} y2={392} stroke="#E2E8F0" strokeWidth={5.5} opacity={0.9} />
          <line x1={1840} y1={140} x2={fx - 40} y2={580} stroke="#38E8FF" strokeWidth={2.5} opacity={0.35} />
          <MetallicSpiderManCast
            frame={actF}
            x={fx - 120 + p * 260}
            y={560 - p * 90}
            scale={1.08}
            metallic={true}
            pose="swing"
            light={lv}
          />
        </g>
      );

    case "tobey_spider_reveal":
      return shot.partIndex === 0 ? (
        <MetallicSpiderManCast
          frame={actF}
          x={fx}
          y={590}
          scale={1.36}
          metallic={true}
          pose="rooftop_crouch"
          light={lv}
        />
      ) : (
        <MetallicSpiderManCast
          frame={actF}
          x={960}
          y={540}
          scale={1.15}
          metallic={true}
          pose="macro_lenses"
          light={lv}
        />
      );

    case "spidey_stops_them":
      return (
        <g>
          <MetallicSpiderManCast
            frame={actF}
            x={fx}
            y={620}
            scale={1.38}
            metallic={true}
            pose="block"
            light={lv}
          />
          <NoirActionSmearArc frame={localFrame} triggerFrame={shot.impactFrame ?? 6} startX={360} startY={580} endX={1080} endY={420} color="#38E8FF" strokeWidth={24} />
        </g>
      );

    case "half_second_hope":
      return (
        <MetallicSpiderManCast
          frame={actF}
          x={960}
          y={540}
          scale={1.12}
          metallic={false}
          pose="macro_lenses"
          light={lv}
        />
      );

    case "metallic_spidey_upgrade":
      return (
        <g transform={`rotate(${(-4 + p * 3).toFixed(2)} ${fx} 560)`}>
          <MetallicSpiderManCast
            frame={actF}
            x={fx}
            y={625}
            scale={1.42}
            metallic={true}
            pose="web_shoot"
            light={lv}
          />
        </g>
      );

    case "comms_call_doc":
      return (
        <MetallicSpiderManCast
          frame={actF}
          x={fx}
          y={720}
          scale={1.82}
          metallic={true}
          pose="block"
          commBlink={true}
          light={lv}
        />
      );

    case "wolverine_deadpool_run":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          leftPanel={<g><rect width={1920} height={1080} fill="#141118" /><WolverineCast frame={actF} x={560} y={660} scale={1.32} pose="slash" triggerFrame={shot.startFrame} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#1A0C10" /><DeadpoolCast frame={actF} x={1340} y={660} scale={1.3} holdingBomb={true} /></g>}
        />
      );

    case "magneto_arrives":
    case "magneto_triggers_bomb":
      return (
        <MagnetoCast
          frame={actF}
          x={fx}
          y={shot.sceneKey === "magneto_triggers_bomb" ? 640 : 600}
          scale={shot.sceneKey === "magneto_triggers_bomb" ? 1.62 : 1.36}
          triggerBomb={shot.sceneKey === "magneto_triggers_bomb"}
          light={lv}
        />
      );

    /* ============ ACT 1 ============ */
    case "stop_right_there_clue":
    case "variant_dark_option":
      return (
        <MetallicSpiderManCast
          frame={actF}
          x={shot.sceneKey === "stop_right_there_clue" ? 960 : fx}
          y={shot.sceneKey === "stop_right_there_clue" ? 540 : 600}
          scale={shot.sceneKey === "stop_right_there_clue" ? 1.15 : 1.36}
          metallic={true}
          pose={shot.sceneKey === "stop_right_there_clue" ? "macro_lenses" : "rooftop_crouch"}
          light={lv}
        />
      );

    case "raimi_death_assumption":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FF3355"
          leftPanel={<g><rect width={1920} height={1080} fill="#1A0F14" /><MetallicSpiderManCast frame={actF} x={560} y={640} scale={1.26} metallic={false} pose="rooftop_crouch" /></g>}
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#0F090C" />
              <NoirKineticReadout
                x={1080}
                y={440}
                width={560}
                kicker="AUDIENCE ASSUMPTION"
                headline="DEAD?"
                subline="ORIGINAL RAIMI TIMELINE"
                accent="#FF3355"
                localFrame={localFrame}
                strikethrough={true}
              />
            </g>
          }
        />
      );

    case "math_doesnt_add_up":
    case "universe_number_readout":
    case "tva_endgame_encore":
    case "labeled_earth_1127":
    case "decades_advanced_tech":
      return (
        <NoirKineticReadout
          x={fx - 310}
          y={430}
          width={620}
          kicker={shot.sceneKey === "decades_advanced_tech" ? "TECH VARIANCE INDEX" : "TVA DESIGNATION LOG"}
          headline={shot.sceneKey === "labeled_earth_1127" ? "EARTH-1127" : shot.sceneKey === "decades_advanced_tech" ? "GEN +40 YRS" : "FILE #1127"}
          subline={shot.sceneKey === "labeled_earth_1127" ? "CONFIRMED INCURSION MATCH" : shot.sceneKey === "decades_advanced_tech" ? "ALLIED VILLAIN R&D" : "ENDGAME ENCORE READOUT"}
          accent={shot.lightTone === "amber" ? "#FFAE42" : "#38E8FF"}
          localFrame={localFrame}
        />
      );

    case "not_earth_96283":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FF3355"
          leftPanel={
            <g>
              <rect width={1920} height={1080} fill="#1B0A10" />
              <NoirKineticReadout x={240} y={440} width={560} kicker="RAIMI TRILOGY" headline="96283" subline="NOT THIS EARTH" accent="#FF3355" localFrame={localFrame} strikethrough={true} />
            </g>
          }
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#081C26" />
              <NoirKineticReadout x={1120} y={440} width={560} kicker="DOOMSDAY MATCH" headline="1127" subline="VARIANCE CONFIRMED" accent="#38E8FF" localFrame={localFrame} />
            </g>
          }
        />
      );

    case "raimi_trilogy_seal":
    case "rubble_ny_details":
    case "daily_bugle_memory":
    case "weekly_bugle_marquee":
      /* Single integrated WEEKLY BUGLE neon marquee lives in ruined_ny_1127 midLayer (zero duplicate boxes!) */
      return shot.sceneKey === "daily_bugle_memory" ? (
        <MetallicSpiderManCast frame={actF} x={920} y={540} scale={1.12} metallic={true} pose="macro_lenses" light={lv} />
      ) : shot.sceneKey === "rubble_ny_details" ? (
        <MetallicSpiderManCast frame={actF} x={680} y={600} scale={1.34} metallic={true} pose="rooftop_crouch" light={lv} />
      ) : (
        <g>
          <line x1={1180} y1={-120} x2={760} y2={380} stroke="#E2E8F0" strokeWidth={5} opacity={0.85} />
          <MetallicSpiderManCast
            frame={actF}
            x={640 + p * 90}
            y={640 - p * 45}
            scale={1.18}
            metallic={true}
            pose="swing"
            light={lv}
          />
        </g>
      );

    case "goblin_gliders_oscorp":
    case "mass_produced_gliders":
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const gx = 320 + i * 320 + Math.sin(globalFrame * 0.08 + i) * 32;
            const gy = 280 + (i % 2) * 140;
            return (
              <g key={i} transform={`translate(${gx.toFixed(1)} ${gy}) rotate(-8) scale(${0.8 + (i % 3) * 0.25})`}>
                <polygon points="-140,0 0,-36 140,0 0,24" fill="#182420" stroke="#2EE59D" strokeWidth={6} />
                <rect x={-40} y={-20} width={80} height={24} rx={6} fill="#334155" stroke={NOIR_INK_CONTOUR} strokeWidth={4} />
                <circle cx={-105} cy={6} r={14} fill="#2EE59D" opacity={0.75} />
                <circle cx={105} cy={6} r={14} fill="#2EE59D" opacity={0.75} />
              </g>
            );
          })}
          {/* Over-the-shoulder firing twin web-lines straight at diving gliders */}
          <MetallicSpiderManCast frame={actF} x={520} y={760} scale={1.26} metallic={true} pose="web_shoot" light={lv} />
        </g>
      );

    case "classic_cloth_vs_now":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#1A0E12" /><MetallicSpiderManCast frame={actF} x={560} y={660} scale={1.38} metallic={false} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#081826" /><MetallicSpiderManCast frame={actF} x={1360} y={660} scale={1.38} metallic={true} /></g>}
        />
      );

    case "doc_ock_died_sm2":
    case "villains_become_allies":
      return (
        <g>
          {/* Silhouetted mechanical tentacles behind Metallic Spider-Man */}
          {[-260, -180, 180, 260].map((tx, i) => (
            <path key={tx} d={`M ${960 + tx} 980 Q ${960 + tx * 1.4} ${520 + (i % 2) * 80} ${960 + tx * 0.7} 260`} fill="none" stroke="#475569" strokeWidth={24} strokeLinecap="round" />
          ))}
          <MetallicSpiderManCast frame={actF} x={fx} y={640} scale={1.35} metallic={true} commBlink={true} light={lv} />
        </g>
      );

    case "not_original_timeline":
    case "cured_villains_nwh":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#2EE59D"
          leftPanel={
            <g>
              <rect width={1920} height={1080} fill="#120E1C" />
              <NoirKineticReadout x={240} y={440} width={560} kicker="ORIGINAL BRANCH" headline="96283" subline="SCARRED BY LOSS" accent="#FFAE42" localFrame={localFrame} />
            </g>
          }
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#061D17" />
              <NoirKineticReadout x={1120} y={440} width={560} kicker="HEALED BRANCH" headline="1127" subline="OSBORN + OCTAVIUS CURED" accent="#2EE59D" localFrame={localFrame} />
            </g>
          }
        />
      );

    case "barely_saves_original":
    case "real_bombshell_drop":
      return (
        <DoctorDoomCast
          frame={actF}
          x={fx}
          y={shot.shotType === "cu" ? 740 : 625}
          scale={shot.shotType === "cu" ? 1.82 : 1.32}
          mode="hooded_shadow"
          gazeX={shot.focal.endsWith("L") ? 3.5 : -3.5}
          light={lv}
        />
      );

    case "only_three_earths_left":
    case "tri_earths_10005_828":
    case "three_plasma_cannons":
    case "three_teams_one_shot":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor={shot.sceneKey === "three_plasma_cannons" ? "#38E8FF" : "#FFAE42"}
          panels={[
            <g key="e1">
              <rect width={1920} height={1080} fill="#0B162C" />
              <NoirPlanetEarth variant="10005" cx={340} cy={440} radius={155} frame={globalFrame} fractureProgress={0.48} energyPulse={energyPulse} />
              {shot.sceneKey === "three_plasma_cannons" && (
                <NoirPlasmaCannonProp x={340} y={840} scale={0.55} frame={globalFrame} chargeProgress={0.9} firing={true} accent="#3B82FF" energyPulse={energyPulse} />
              )}
              <text x={340} y={675} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={54} fill="#F8FAFC">EARTH-10005</text>
            </g>,
            <g key="e2">
              <rect width={1920} height={1080} fill="#062126" />
              <NoirPlanetEarth variant="828" cx={960} cy={440} radius={155} frame={globalFrame} fractureProgress={0.42} energyPulse={energyPulse} />
              {shot.sceneKey === "three_plasma_cannons" && (
                <NoirPlasmaCannonProp x={960} y={840} scale={0.55} frame={globalFrame} chargeProgress={0.9} firing={true} accent="#38E8FF" energyPulse={energyPulse} />
              )}
              <text x={960} y={675} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={54} fill="#F8FAFC">EARTH-828</text>
            </g>,
            <g key="e3">
              <rect width={1920} height={1080} fill="#211018" />
              <NoirPlanetEarth variant="616" cx={1580} cy={440} radius={155} frame={globalFrame} fractureProgress={0.56} energyPulse={energyPulse} />
              {shot.sceneKey === "three_plasma_cannons" && (
                <NoirPlasmaCannonProp x={1580} y={840} scale={0.55} frame={globalFrame} chargeProgress={0.9} firing={true} accent="#FFAE42" energyPulse={energyPulse} />
              )}
              <text x={1580} y={675} textAnchor="middle" fontFamily="Impact, sans-serif" fontSize={54} fill="#F8FAFC">EARTH-616</text>
            </g>,
          ]}
        />
      );

    /* ============ ACT 2 ============ */
    case "three_worlds_collision":
    case "focal_point_push_apart": {
      const waveR = 46 + ((globalFrame * 4.5) % 130);
      const waveR2 = 46 + (((globalFrame * 4.5) + 65) % 130);
      return (
        <g>
          <NoirPlanetEarth variant="10005" cx={520} cy={520} radius={150} frame={globalFrame} fractureProgress={0.55} energyPulse={energyPulse} />
          <NoirPlanetEarth variant="828" cx={960} cy={290} radius={146} frame={globalFrame} fractureProgress={0.48} energyPulse={energyPulse} rotationSpeed={-0.46} />
          <NoirPlanetEarth variant="616" cx={1400} cy={520} radius={150} frame={globalFrame} fractureProgress={0.62} energyPulse={energyPulse} rotationSpeed={0.62} />
          {shot.sceneKey === "focal_point_push_apart" && (
            <g>
              {/* Layered tapered energy-convergence beams (NOT 3 thin cyan sticks!) */}
              <polygon points="512,508 528,532 968,632 952,608" fill="#3B82FF" opacity={0.42} />
              <polygon points="517,516 523,524 963,624 957,616" fill="#E0F7FF" opacity={0.9} />
              <polygon points="944,290 976,290 968,620 952,620" fill="#2DD4BF" opacity={0.42} />
              <polygon points="955,290 965,290 963,620 957,620" fill="#ECFDF5" opacity={0.92} />
              <polygon points="1408,508 1392,532 952,632 968,608" fill="#FB7185" opacity={0.42} />
              <polygon points="1403,516 1397,524 957,624 963,616" fill="#FFF7ED" opacity={0.9} />
              {/* Expanding concentric plasma shockwave rings & multi-layer flare */}
              <circle cx={960} cy={620} r={waveR} fill="none" stroke="#38E8FF" strokeWidth={5} opacity={clamp(1 - waveR / 176, 0, 0.85)} />
              <circle cx={960} cy={620} r={waveR2} fill="none" stroke="#FDE047" strokeWidth={3.5} opacity={clamp(1 - waveR2 / 176, 0, 0.72)} />
              <circle cx={960} cy={620} r={68 + energyPulse * 26} fill="#38E8FF" opacity={0.32} />
              <circle cx={960} cy={620} r={34 + energyPulse * 10} fill="#FFFFFF" stroke="#38E8FF" strokeWidth={8} />
            </g>
          )}
        </g>
      );
    }

    case "earth_616_mcu_focus":
    case "old_blueprints_plan":
    case "two_anomalies_found":
      return (
        <g>
          {shot.sceneKey === "old_blueprints_plan" && (
            <NoirPlasmaCannonProp x={fx < 960 ? 1420 : 480} y={650} scale={0.92} frame={globalFrame} chargeProgress={0.85} firing={false} accent="#38E8FF" energyPulse={energyPulse} />
          )}
          {shot.sceneKey === "earth_616_mcu_focus" && (
            <NoirPlanetEarth variant="616" cx={fx < 960 ? 1410 : 500} cy={510} radius={185} frame={globalFrame} fractureProgress={0.5} energyPulse={energyPulse} />
          )}
          <NoirKineticReadout
            x={fx - 310}
            y={425}
            width={620}
            kicker={shot.sceneKey === "two_anomalies_found" ? "MULTIVERSAL SCANNER" : shot.sceneKey === "old_blueprints_plan" ? "REED + DOOM SCHEMATIC" : "PRIMARY ANCHOR"}
            headline={shot.sceneKey === "two_anomalies_found" ? "2 ANOMALIES" : shot.sceneKey === "old_blueprints_plan" ? "3 CANNONS" : "EARTH-616"}
            subline={shot.sceneKey === "two_anomalies_found" ? "ORIGIN: EARTH-616 (UNAUTHORIZED)" : "SYNCHRONIZED REPULSOR ARRAY"}
            accent={shot.lightTone === "amber" ? "#FFAE42" : "#38E8FF"}
            localFrame={localFrame}
          />
        </g>
      );

    case "reed_out_of_miracles":
    case "reed_knocks_door":
      return <ReedRichardsCast frame={actF} x={fx} y={620} scale={1.36} speaking={true} visemeSpans={visemeSpans} light={lv} />;

    case "latveria_iron_fortress":
    case "doom_estranged_friend":
    case "doom_agrees_cold":
    case "too_easily_glint":
      return (
        <DoctorDoomCast
          frame={actF}
          x={fx}
          y={shot.shotType === "cu" ? 730 : 620}
          scale={shot.shotType === "cu" ? 1.8 : 1.38}
          mode={shot.sceneKey === "latveria_iron_fortress" ? "hooded_shadow" : "masked"}
          eyeFlare={shot.sceneKey === "too_easily_glint" ? 1.55 : 1.0}
          speaking={shot.sceneKey === "doom_agrees_cold"}
          visemeSpans={visemeSpans}
          light={lv}
        />
      );

    case "scanning_earth_828":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#08162C" /><ReedRichardsCast frame={actF} x={560} y={660} scale={1.26} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#061812" /><DoctorDoomCast frame={actF} x={1360} y={660} scale={1.26} mode="masked" /></g>}
        />
      );

    case "white_picket_fence_home":
    case "raise_son_james":
      return (
        <g>
          <SteveRogersCast frame={actF} x={fx - 180} y={630} scale={1.18} variant="civilian" light={lv} />
          <FactionBustCast frame={actF} role="peggy" x={fx + 170} y={650} scale={1.08} light={lv} />
          {shot.sceneKey === "raise_son_james" && (
            <FactionBustCast frame={actF} role="james" x={fx + 10} y={760} scale={0.78} light={lv} />
          )}
        </g>
      );

    case "tva_hunted_after_endgame":
    case "loki_variant_smuggled":
      return <LokiCameoCast frame={actF} x={fx} y={715} scale={1.42} alive={true} />;

    case "steve_knows_no_trust":
    case "steve_return_forces_room":
      return <SteveRogersCast frame={actF} x={fx} y={630} scale={1.38} variant="nomad" withMjolnir={shot.sceneKey === "steve_return_forces_room"} speaking={true} visemeSpans={visemeSpans} light={lv} />;

    case "steve_kisses_peggy_bye":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          leftPanel={<g><rect width={1920} height={1080} fill="#1E1410" /><SteveRogersCast frame={actF} x={560} y={660} scale={1.28} variant="civilian" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#161018" /><FactionBustCast frame={actF} role="peggy" x={1360} y={660} scale={1.25} /></g>}
        />
      );

    case "avengers_616_fractured":
    case "sam_vs_yelena_cold_war":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#3B82FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#08142C" /><FactionBustCast frame={actF} role="sam_wilson" x={560} y={660} scale={1.28} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#18121E" /><FactionBustCast frame={actF} role="yelena" x={1360} y={660} scale={1.28} /></g>}
        />
      );

    case "thor_nightmare_tease":
    default:
      return <ThorCast frame={actF} x={fx} y={680} scale={1.65} pose="odinforce" light={lv} triggerFrame={shot.startFrame} />;
  }
};
