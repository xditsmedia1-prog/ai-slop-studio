import React from "react";
import {
  NoirSplitPanel16x9,
  NoirTriPanelStrip16x9,
} from "../../explainer25d/puppets/NoirStage16x9";
import { WorldHeartOrbProp } from "../../explainer25d/puppets/DoomsdayRigs";
import {
  CyclopsCast,
  DoctorDoomCast,
  FactionBustCast,
  LokiCameoCast,
  ReedRichardsCast,
  ScottLangCast,
  SteveRogersCast,
  SueStormCast,
  ThorCast,
} from "./DoomsdayExplainedCast";
import {
  NOIR_INK_CONTOUR,
  NoirActionSmearArc,
  computeImpactShake,
} from "../../explainer25d/puppets/noirMotionV2";
import { NoirPlasmaCannonProp } from "../../explainer25d/puppets/NoirMotionDirector";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
import {
  NoirImpactFlash,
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
 * Acts 3 and 4 — Yggdrasil & Doom's Sin (dead TVA, hollowed Loki chest, burned Victor lab,
 * "He started them" silence drop, mid-roll stamp) and The Cannon Trap (Ocean 616 drown,
 * Scott Lang core sacrifice & Cassie phone call, Sentinels slaughter, Cyclops ruby last stand).
 */
export const renderActs3To4 = ({ shot, localFrame, globalFrame, visemeSpans, energyPulse = 0 }: ActSceneRenderProps): React.ReactNode => {
  const actF = computeSteppedFrame(globalFrame, 2);
  const fx = focalX(shot.focal);
  const lv = computeDynamicLightVector(
    { x: fx < 960 ? 1560 : 320, y: 260, tone: shot.lightTone, intensity: 1 },
    fx,
    540,
  );
  const p = clamp(localFrame / Math.max(1, shot.durationFrames), 0, 1);

  switch (shot.sceneKey) {
    /* ============ ACT 3 ============ */
    case "thor_dreams_brother":
    case "what_they_find_changes":
      return <ThorCast frame={actF} x={fx} y={640} scale={shot.shotType === "cu" ? 1.72 : 1.32} pose="freeze_recoil" light={lv} />;

    case "teams_deploy_cannons":
    case "three_fronts_at_once":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          panels={[
            <g key="f0"><rect width={1920} height={1080} fill="#04192E" /><SueStormCast frame={actF} x={340} y={660} scale={1.15} shieldActive={true} /></g>,
            <g key="f1"><rect width={1920} height={1080} fill="#1E0A08" /><ScottLangCast frame={actF} x={960} y={600} scale={1.08} /></g>,
            <g key="f2"><rect width={1920} height={1080} fill="#1B0818" /><CyclopsCast frame={actF} x={1560} y={650} scale={1.12} blasting={true} /></g>,
          ]}
        />
      );

    case "thor_steve_end_of_time":
    case "thor_steve_piece_truth":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#3B82FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#0B1328" /><ThorCast frame={actF} x={560} y={660} scale={1.25} pose="odinforce" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#12101A" /><SteveRogersCast frame={actF} x={1360} y={660} scale={1.26} variant="nomad" withMjolnir={true} /></g>}
        />
      );

    case "tva_is_graveyard":
    case "corridors_smashed_doors":
      return (
        <g>
          {/* Shattered golden TVA clock monolith */}
          <g transform={`translate(${fx} 490) rotate(-12)`}>
            <circle r={175} fill="#120E14" stroke="#D97706" strokeWidth={12} opacity={0.75} />
            <path d="M -80 -140 L 10 -20 L -50 60 L 90 150" fill="none" stroke="#FF3355" strokeWidth={9} />
            <line x1={0} y1={0} x2={-95} y2={-60} stroke="#D97706" strokeWidth={10} strokeLinecap="round" />
            <line x1={0} y1={0} x2={80} y2={20} stroke="#D97706" strokeWidth={8} strokeLinecap="round" />
          </g>
          <ThorCast frame={actF} x={fx < 960 ? 1380 : 520} y={680} scale={1.22} pose="freeze_recoil" light={lv} />
        </g>
      );

    case "yggdrasil_stands":
    case "only_three_branches":
      return (
        <g>
          {/* Glowing 3 remaining world branches */}
          <path d="M 960 720 Q 640 420 260 150" fill="none" stroke="#3B82FF" strokeWidth={14} opacity={0.9} />
          <path d="M 960 720 L 960 80" fill="none" stroke="#38E8FF" strokeWidth={16} opacity={0.92} />
          <path d="M 960 720 Q 1280 420 1660 150" fill="none" stroke="#2EE59D" strokeWidth={14} opacity={0.9} />
          <LokiCameoCast frame={actF} x={960} y={640} scale={1.5} alive={shot.sceneKey === "yggdrasil_stands"} />
        </g>
      );

    case "loki_sacrifice_memory":
      return <LokiCameoCast frame={actF} x={fx} y={640} scale={1.9} alive={true} />;

    /* SILENCE DROP #1 — LOKI DEAD (horns framed cleanly inside 1080p viewport) */
    case "loki_lifeless_trunk":
    case "loki_chest_torn_open":
      return (
        <LokiCameoCast
          frame={actF}
          x={960}
          y={shot.sceneKey === "loki_chest_torn_open" ? 840 : 770}
          scale={shot.sceneKey === "loki_chest_torn_open" ? 2.15 : 1.56}
          alive={false}
        />
      );

    case "world_heart_ripped_out":
      return (
        <g>
          <WorldHeartOrbProp frame={globalFrame} x={fx} y={480} scale={2.4} />
          <DoctorDoomCast frame={actF} x={fx < 960 ? 1360 : 540} y={760} scale={1.25} mode="masked" pose="rip_heart" light={lv} />
        </g>
      );

    case "turns_truly_brutal":
      return (
        <DoctorDoomCast
          frame={actF}
          x={fx}
          y={shot.shotType === "cu" ? 755 : 625}
          scale={shot.shotType === "cu" ? 1.92 : 1.34}
          mode="masked"
          pose={shot.shotType === "cu" ? "menace" : "blast"}
          eyeFlare={1.45}
          gazeX={shot.focal.endsWith("L") ? 3.5 : -3.5}
          light={lv}
          triggerFrame={shot.startFrame}
        />
      );

    case "marvel_hid_first_hour":
    case "doom_never_blamed_fate":
    case "blamed_the_multiverse":
    case "abomination_quote":
    case "he_started_them":
      return (
        <DoctorDoomCast
          frame={actF}
          x={fx}
          y={shot.shotType === "cu" ? 730 : 630}
          scale={shot.shotType === "cu" ? 1.85 : 1.38}
          mode={shot.sceneKey === "he_started_them" ? "scarred" : "masked"}
          pose="menace"
          eyeFlare={shot.sceneKey === "he_started_them" || shot.sceneKey === "abomination_quote" ? 1.6 : 1.15}
          speaking={shot.sceneKey === "abomination_quote" || shot.sceneKey === "he_started_them"}
          visemeSpans={visemeSpans}
          light={lv}
          triggerFrame={shot.startFrame}
        />
      );

    case "steve_peggy_breach_828":
    case "unstable_energy_bleed":
      return (
        <g>
          <path d={`M 960 -120 L ${880 + Math.sin(globalFrame * 0.3) * 28} 260 L 1040 500 L 940 820`} fill="none" stroke="#38E8FF" strokeWidth={18} opacity={0.85} />
          <path d="M 960 -120 L 880 260 L 1040 500 L 940 820" fill="none" stroke="#FFFFFF" strokeWidth={5} />
          <SteveRogersCast frame={actF} x={620} y={660} scale={1.22} variant="civilian" light={lv} />
          <FactionBustCast frame={actF} role="peggy" x={1280} y={660} scale={1.15} light={lv} />
        </g>
      );

    case "energy_hits_victor_lab":
    case "burned_face_beyond_rec":
      return (
        <g>
          <DoctorDoomCast frame={actF} x={fx} y={700} scale={1.76} mode="scarred" mood="furious" eyeFlare={1.35} light={lv} />
          <NoirActionSmearArc frame={globalFrame} triggerFrame={shot.startFrame + (shot.impactFrame ?? 4)} variant="lightning" startX={240} startY={180} endX={1480} endY={640} color="#FFAE42" strokeWidth={24} />
        </g>
      );

    case "killed_wife_and_child":
      return (
        <g transform={`translate(${fx} 520) rotate(-6)`}>
          <rect x={-230} y={-280} width={460} height={560} rx={12} fill="#141016" stroke="#FFAE42" strokeWidth={10} />
          <path d="M -210 -240 L 20 -30 L -60 120 L 220 260 M 20 -30 L 190 -160" fill="none" stroke="#E2E8F0" strokeWidth={6} opacity={0.82} />
          <circle cx={-56} cy={-40} r={44} fill="#3B2B26" opacity={0.7} />
          <circle cx={72} cy={-16} r={34} fill="#3B2B26" opacity={0.7} />
        </g>
      );

    case "blamed_soldier_steve":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FF3355"
          leftPanel={<g><rect width={1920} height={1080} fill="#081612" /><DoctorDoomCast frame={actF} x={560} y={660} scale={1.3} mode="scarred" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#1E140E" /><SteveRogersCast frame={actF} x={1360} y={660} scale={1.3} variant="civilian" /></g>}
        />
      );

    case "didnt_help_reed":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FF3355"
          leftPanel={<g><rect width={1920} height={1080} fill="#0A1424" /><ReedRichardsCast frame={actF} x={560} y={660} scale={1.26} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#1A0910" /><DoctorDoomCast frame={actF} x={1360} y={660} scale={1.26} mode="masked" pose="blast" /></g>}
        />
      );

    case "slaughtered_tva_loki":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor="#FF3355"
          panels={[
            <g key="k0"><rect width={1920} height={1080} fill="#160B18" /><circle cx={340} cy={520} r={140} fill="none" stroke="#FFAE42" strokeWidth={10} /></g>,
            <g key="k1"><rect width={1920} height={1080} fill="#12091E" /><LokiCameoCast frame={actF} x={960} y={650} scale={1.28} alive={false} /></g>,
            <g key="k2"><rect width={1920} height={1080} fill="#061C12" /><WorldHeartOrbProp frame={globalFrame} x={1580} y={520} scale={1.9} /></g>,
          ]}
        />
      );

    case "let_infinity_burn":
    case "forge_single_universe":
      return (
        <g>
          <circle cx={960} cy={460} r={240 + p * 80} fill="#2EE59D" opacity={0.22} />
          <DoctorDoomCast frame={actF} x={960} y={660} scale={1.4} mode="god_emperor" pose="rip_heart" light={lv} />
        </g>
      );

    case "midroll_connect_dots":
    case "midroll_subscribe_stamp":
    case "secret_wars_next_tease":
      return <DoctorDoomCast frame={actF} x={1220} y={675} scale={1.52} mode="masked" eyeFlare={1.25} light={lv} />;

    /* ============ ACT 4 ============ */
    case "thor_steve_race_back":
      return (
        <g>
          <ThorCast frame={actF} x={680} y={620} scale={1.28} pose="odinforce" light={lv} />
          <SteveRogersCast frame={actF} x={1240} y={640} scale={1.24} variant="nomad" withMjolnir={true} light={lv} />
        </g>
      );

    case "trap_snapped_shut":
    case "both_barrels_xmen":
    case "cannon_aimed_at_crust":
      return (
        <g>
          {shot.sceneKey === "both_barrels_xmen" && (
            <NoirPlanetEarth variant="10005" cx={1420} cy={430} radius={185} frame={globalFrame} fractureProgress={0.78} energyPulse={energyPulse} />
          )}
          <NoirPlasmaCannonProp
            x={shot.sceneKey === "both_barrels_xmen" ? 680 : 960}
            y={shot.sceneKey === "cannon_aimed_at_crust" ? 390 : 690}
            scale={1.48}
            rotationDeg={shot.sceneKey === "cannon_aimed_at_crust" ? 180 : shot.sceneKey === "both_barrels_xmen" ? 28 : 0}
            frame={globalFrame}
            chargeProgress={0.96}
            firing={true}
            accent="#FF3355"
            energyPulse={energyPulse}
          />
          {shot.sceneKey === "cannon_aimed_at_crust" && (
            <g>
              <ellipse cx={960} cy={880} rx={260 + energyPulse * 60} ry={46} fill="#FF3355" opacity={0.42} />
              <ellipse cx={960} cy={880} rx={120 + Math.sin(globalFrame * 0.4) * 28} ry={22} fill="#FFE4E6" opacity={0.85} />
            </g>
          )}
        </g>
      );

    case "doom_hijacks_cannons":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#2EE59D"
          leftPanel={<g><rect width={1920} height={1080} fill="#061A12" /><DoctorDoomCast frame={actF} x={560} y={660} scale={1.3} mode="masked" pose="blast" /></g>}
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#1E080E" />
              <NoirPlasmaCannonProp x={1360} y={640} scale={1.25} rotationDeg={-12} frame={globalFrame} chargeProgress={1.0} firing={true} accent="#2EE59D" energyPulse={energyPulse} />
            </g>
          }
        />
      );

    case "sue_shuri_namor_ocean":
    case "drowning_the_cannon":
      return (
        <g>
          {/* Sunken storm-surge setpiece: tilted cannon inside Sue's shimmering blue force-dome + Namor trident */}
          <g transform={`translate(960 ${(580 + Math.sin(globalFrame * 0.08) * 14).toFixed(1)})`}>
            {/* Shimmering translucent blue force-dome refracting around the turret */}
            <ellipse cx={0} cy={-40} rx={360 + energyPulse * 24} ry={290 + energyPulse * 18} fill="#38BDF8" opacity={0.14} />
            <ellipse cx={0} cy={-40} rx={350} ry={280} fill="none" stroke="#38E8FF" strokeWidth={6} strokeDasharray="34 18" opacity={0.75} />
            <path d="M -280 -140 Q -120 -310 140 -260" fill="none" stroke="#E0F7FF" strokeWidth={7} strokeLinecap="round" opacity={0.55} />
            <NoirPlasmaCannonProp
              x={0}
              y={40}
              scale={1.18}
              rotationDeg={26 + Math.sin(globalFrame * 0.07) * 3}
              frame={globalFrame}
              chargeProgress={0.58}
              firing={false}
              accent="#38BDF8"
              energyPulse={energyPulse}
            />
          </g>
          {/* Namor's massive diagonal trident silhouette driving cannon beneath the surf */}
          <g transform={`translate(${(1210 - p * 35).toFixed(1)} ${(455 + p * 55).toFixed(1)}) rotate(-44)`}>
            <line x1={0} y1={-320} x2={0} y2={420} stroke="#071219" strokeWidth={24} strokeLinecap="round" />
            <line x1={0} y1={-320} x2={0} y2={420} stroke="#D9A842" strokeWidth={9} strokeLinecap="round" />
            <path d="M -68 -240 L -68 -360 M 68 -240 L 68 -360 M -68 -240 Q 0 -180 68 -240 M 0 -220 L 0 -410" fill="none" stroke="#FDE047" strokeWidth={11} strokeLinecap="round" />
          </g>
          {/* Churning foreground storm waves slashing across lower third */}
          <path
            d={`M -200 ${730 + Math.sin(globalFrame * 0.12) * 18} Q 340 ${600 + Math.cos(globalFrame * 0.1) * 26} 880 ${740 + Math.sin(globalFrame * 0.11) * 20} Q 1420 ${860 + Math.cos(globalFrame * 0.09) * 18} 2120 670 L 2120 1200 L -200 1200 Z`}
            fill="#062640"
            opacity={0.72}
            stroke="#7DD3FC"
            strokeWidth={5}
          />
          {/* Flanking dynamic action heroes instead of 3 static lineup busts */}
          <SueStormCast frame={actF} x={380} y={715} scale={1.08} shieldActive={true} light={lv} />
          <FactionBustCast frame={actF} role="namor" x={1560} y={690} scale={1.08} tiltDeg={-10} light={lv} />
          {shot.sceneKey === "sue_shuri_namor_ocean" && (
            <FactionBustCast frame={actF} role="shuri" x={180} y={845} scale={0.76} tiltDeg={8} light={lv} />
          )}
        </g>
      );

    case "earth828_failsafe_fried":
    case "somebody_stay_in_core":
    case "scott_lang_no_hesitate":
    case "antman_cassie_call":
    case "father_trading_life":
      return (
        <ScottLangCast
          frame={actF}
          x={shot.shotType === "cu" ? fx : 960}
          y={shot.shotType === "cu" ? 600 : 580}
          scale={shot.shotType === "cu" ? 1.78 : shot.sceneKey === "antman_cassie_call" ? 1.72 : 1.44}
          light={lv}
        />
      );

    case "earth10005_no_miracle":
    case "sentinels_dark_sorcery":
    case "battle_turns_brutal":
      return (
        <g>
          <DoctorDoomCast frame={actF} x={fx} y={620} scale={1.35} mode="masked" pose="blast" light={lv} />
          <NoirActionSmearArc frame={globalFrame} triggerFrame={shot.startFrame + (shot.impactFrame ?? 5)} variant="lightning" startX={180} startY={200} endX={1680} endY={700} color="#A855F7" strokeWidth={24} />
        </g>
      );

    case "desperate_alliance":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor="#3B82FF"
          panels={[
            <g key="a0"><rect width={1920} height={1080} fill="#08142C" /><CyclopsCast frame={actF} x={320} y={660} scale={1.1} blasting={false} /></g>,
            <g key="a1"><rect width={1920} height={1080} fill="#18121E" /><SteveRogersCast frame={actF} x={960} y={660} scale={1.12} variant="nomad" withMjolnir={true} /></g>,
            <g key="a2"><rect width={1920} height={1080} fill="#061E24" /><SueStormCast frame={actF} x={1580} y={660} scale={1.1} shieldActive={true} /></g>,
          ]}
        />
      );

    case "doom_snaps_beast": {
      const shake = computeImpactShake(localFrame, 8, { intensityPx: 14, durationFrames: 6 });
      const snapRecoil = localFrame >= 8 ? clamp((localFrame - 8) / 5, 0, 1) * 16 : -2;
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#2EE59D"
          leftPanel={<g><rect width={1920} height={1080} fill="#061C12" /><DoctorDoomCast frame={actF} x={560} y={660} scale={1.3} mode="masked" pose="blast" /></g>}
          rightPanel={
            <g transform={`translate(${shake.x.toFixed(1)} ${shake.y.toFixed(1)})`}>
              <rect width={1920} height={1080} fill="#081428" />
              {/* Kinetic emerald sorcery tendrils strangling/snapping around Beast */}
              {[0, 1, 2].map((i) => {
                const wave = Math.sin(globalFrame * 0.28 + i * 2) * 26;
                const d = `M 940 ${520 + i * 70} Q 1160 ${440 + wave + i * 40} 1380 ${580 + i * 30} Q 1520 ${640 - wave} 1660 ${500 + i * 50}`;
                return (
                  <g key={i}>
                    <path d={d} fill="none" stroke="#10B981" strokeWidth={18} strokeLinecap="round" opacity={0.45} />
                    <path d={d} fill="none" stroke="#ECFDF5" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
                  </g>
                );
              })}
              <FactionBustCast frame={actF} role="beast" x={1360 + (snapRecoil * 2)} y={680} scale={1.25} tiltDeg={snapRecoil} shocked={localFrame >= 8} />
              {localFrame >= 8 && localFrame < 10 && (
                <g transform="translate(1360 560)" opacity={0.92}>
                  <polygon points="0,-165 24,-46 135,-105 50,-14 170,0 50,20 132,115 22,50 0,168 -24,50 -132,115 -52,18 -170,0 -50,-16 -134,-108 -22,-46" fill="#ECFDF5" stroke="#2EE59D" strokeWidth={6} />
                </g>
              )}
            </g>
          }
        />
      );
    }

    case "nightcrawler_teleports": {
      const hop = Math.floor(localFrame / 14) % 3;
      const pos = [
        { x: 520, y: 610 },
        { x: 1380, y: 540 },
        { x: 960, y: 650 },
      ][hop];
      const puffR = 70 + ((localFrame % 14) * 14);
      const puffOp = clamp(1 - (localFrame % 14) / 14, 0, 0.85);
      return (
        <g>
          {/* After-image ghost puff at previous teleport origin */}
          {[
            { x: 520, y: 610 },
            { x: 1380, y: 540 },
            { x: 960, y: 650 },
          ].map((gpos, idx) => (
            <g key={idx} transform={`translate(${gpos.x} ${gpos.y})`} opacity={idx === hop ? puffOp : 0.32}>
              {/* Multi-puff organic purple brimstone "bamf" smoke cloud */}
              <circle cx={-68} cy={-26} r={puffR * 0.52} fill="#4C1D95" />
              <circle cx={-28} cy={-64} r={puffR * 0.48} fill="#6B21A8" />
              <circle cx={38} cy={-44} r={puffR * 0.54} fill="#581C87" />
              <circle cx={68} cy={14} r={puffR * 0.46} fill="#3B0764" />
              <circle cx={-4} cy={22} r={puffR * 0.62} fill="#2E1065" />
              <circle cx={-16} cy={-22} r={puffR * 0.36} fill="#C084FC" opacity={0.5} />
              <circle cx={24} cy={-16} r={puffR * 0.28} fill="#E879F9" opacity={0.4} />
            </g>
          ))}
          {/* Magenta displacement streak connecting hop sites */}
          <line x1={520} y1={610} x2={pos.x} y2={pos.y} stroke="#E879F9" strokeWidth={5} strokeDasharray="18 12" opacity={0.55} />
          <FactionBustCast frame={actF} role="nightcrawler" x={pos.x} y={pos.y} scale={1.36} tiltDeg={hop === 1 ? -12 : 10} shocked={false} light={lv} />
        </g>
      );
    }

    case "nightcrawler_bleeds_out":
      return (
        <g>
          <circle cx={fx} cy={700} r={210} fill="#4C1D95" opacity={0.28} />
          <FactionBustCast frame={actF} role="nightcrawler" x={fx} y={715} scale={1.38} tiltDeg={-18} shocked={true} light={lv} />
        </g>
      );

    case "mystique_goes_down":
      return (
        <g>
          <circle cx={fx} cy={710} r={190} fill="#7F1D1D" opacity={0.22} />
          <FactionBustCast frame={actF} role="mystique" x={fx} y={710} scale={1.36} tiltDeg={16} shocked={true} light={lv} />
        </g>
      );

    case "doom_something_colder":
      return <DoctorDoomCast frame={actF} x={fx} y={710} scale={1.75} mode="masked" eyeFlare={1.4} light={lv} />;

    case "cyclops_ruby_last_stand":
    case "holding_line_for_jump":
      return <CyclopsCast frame={actF} x={430} y={655} scale={1.48} blasting={true} light={lv} />;

    case "xmen_universe_vanishes":
    default:
      return (
        <g>
          <NoirPlanetEarth variant="10005" cx={1360} cy={470} radius={245} frame={globalFrame} fractureProgress={0.82 + p * 0.18} energyPulse={energyPulse} />
          <rect x={-220} y={-220} width={2360} height={1520} fill="#FFFFFF" opacity={0.14 + p * 0.42} />
          <CyclopsCast frame={actF} x={680} y={640} scale={1.25} blasting={true} light={lv} />
        </g>
      );
  }
};
