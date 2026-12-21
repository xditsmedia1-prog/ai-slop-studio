import React from "react";
import {
  NoirSplitPanel16x9,
  NoirTriPanelStrip16x9,
} from "../../explainer25d/puppets/NoirStage16x9";
import {
  CharlesXavierCast,
  DoctorDoomCast,
  DoomWrenchGauntletAction,
  FactionBustCast,
  FallingIronMaskProp,
  RedHulkDinoCast,
  ReedRichardsCast,
  StarkSolutionsTonyCast,
  SteveRogersCast,
  SueStormCast,
  ThorCast,
  type StasisHeroKey,
  StasisPodHero,
} from "./DoomsdayExplainedCast";
import {
  BurningEscapePodProp,
  StarkSolutionsHullProp,
} from "./DoomsdayExplainedSets";
import {
  NoirImpactFlash,
  computeDynamicLightVector,
  computeSteppedFrame,
  type VisemeSpan,
} from "../../explainer25d/puppets/noirShotKit";
import { computeImpactShake } from "../../explainer25d/puppets/noirMotionV2";
import { NoirPlanetEarth } from "../../explainer25d/puppets/NoirPlanetEarth";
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

const POD_MAP: Record<string, { hero: StasisHeroKey; accent: string }> = {
  pod_wong_zoom: { hero: "wong", accent: "#FFAE42" },
  pod_wanda_maximoff: { hero: "wanda", accent: "#FF3355" },
  pod_captain_marvel: { hero: "captain_marvel", accent: "#FDE047" },
  pod_monica_rambeau: { hero: "monica", accent: "#38E8FF" },
  pod_sam_wilson: { hero: "sam", accent: "#3B82FF" },
  pod_bucky_barnes: { hero: "bucky", accent: "#CBD5E1" },
  pod_bruce_banner: { hero: "banner", accent: "#35FF6A" },
  pod_spider_man: { hero: "spider_man", accent: "#FF3355" },
};

/**
 * Acts 5 and 6 — Empty Earth-828 Home, Cathedral Stasis Trophy Vault roll call,
 * Charles Xavier psychic stand, Thor vs Doom unmasking silence drop + "I've killed thousands",
 * Battleworld God Emperor throne, Gladiator Steve, Burning Pod -> STARK SOLUTIONS -> Earth-1438 Tony,
 * Savage Land Red Hulks on Dinosaurs, Two Theories, and Prison Break climax!
 */
export const renderActs5To6 = ({ shot, localFrame, globalFrame, visemeSpans, energyPulse = 0 }: ActSceneRenderProps): React.ReactNode => {
  const actF = computeSteppedFrame(globalFrame, 2);
  const fx = focalX(shot.focal);
  const lv = computeDynamicLightVector(
    { x: fx < 960 ? 1560 : 320, y: 260, tone: shot.lightTone, intensity: 1 },
    fx,
    540,
  );
  const p = clamp(localFrame / Math.max(1, shot.durationFrames), 0, 1);

  if (shot.sceneKey in POD_MAP) {
    const spec = POD_MAP[shot.sceneKey];
    return (
      <g>
        <StasisPodHero frame={globalFrame} hero="strange" x={1560} y={540} scale={0.96} accent="#FFAE42" />
        <StasisPodHero frame={globalFrame} hero={spec.hero} x={1060} y={540} scale={1.48} accent={spec.accent} />
        <DoctorDoomCast frame={actF} x={440} y={760} scale={1.24} mode="masked" eyeFlare={1.2} light={lv} />
      </g>
    );
  }

  switch (shot.sceneKey) {
    /* ============ ACT 5 ============ */
    case "survivors_sprint_house":
    case "front_doors_open":
    case "rooms_are_silent":
      return <SteveRogersCast frame={actF} x={fx} y={640} scale={1.34} variant="nomad" light={lv} />;

    case "peggy_james_gone": {
      const doorSwing = Math.sin(globalFrame * 0.045) * 14;
      return (
        <g transform="translate(960 550)">
          {/* Eerie wide-open suburban pitched-roof house facade matching picket fence (NO floating box!) */}
          <path d="M -420 350 L -420 -180 L 0 -410 L 420 -180 L 420 350 Z" fill="#131520" stroke="#07080D" strokeWidth={8} strokeLinejoin="round" />
          {/* Roof eaves & warm glowing porch sconce */}
          <path d="M -456 -164 L 0 -424 L 456 -164" fill="none" stroke="#334155" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={-320} y={-88} width={110} height={140} fill="#FFAE42" opacity={0.18} stroke="#07080D" strokeWidth={6} />
          <circle cx={215} cy={-48} r={16} fill="#FDE68A" opacity={0.9} />
          <circle cx={215} cy={-48} r={46} fill="#FFAE42" opacity={0.22} />
          {/* Dark interior doorway void */}
          <rect x={-136} y={-232} width={272} height={562} fill="#040509" stroke="#475569" strokeWidth={7} />
          {/* Slanted diagonal porch light beam cutting across empty wooden floorboards */}
          <polygon points="-132,-228 60,-228 310,330 -240,330" fill="#FFAE42" opacity={0.16} />
          <g stroke="#2B2118" strokeWidth={3.5} opacity={0.75}>
            <line x1={-136} y1={246} x2={136} y2={246} />
            <line x1={-156} y1={282} x2={156} y2={282} />
            <line x1={-186} y1={318} x2={186} y2={318} />
          </g>
          {/* Abandoned fallen toy star-shield silhouette left behind by the open threshold */}
          <ellipse cx={-26} cy={282} rx={38} ry={12} fill="#991B1B" stroke="#07080D" strokeWidth={3} />
          <ellipse cx={-26} cy={280} rx={22} ry={6.5} fill="#E2E8F0" />
          {/* Swinging wooden front door angled slowly open on left hinges */}
          <polygon
            points={`-136,-232 ${(-18 + doorSwing).toFixed(1)},-198 ${(-18 + doorSwing).toFixed(1)},302 -136,330`}
            fill="#4A2A1A"
            stroke="#07080D"
            strokeWidth={6}
          />
          <circle cx={(-42 + doorSwing * 0.78).toFixed(1)} cy={56} r={10} fill="#D9A842" stroke="#07080D" strokeWidth={2.5} />
          {/* Slowly drifting ash specks inside doorway light shaft */}
          {Array.from({ length: 12 }).map((_, i) => {
            const ax = ((i * 47 + Math.round(Math.sin(globalFrame * 0.04 + i * 2.3) * 28) + 360) % 360) - 180;
            const ay = ((globalFrame * 1.4 + i * 53) % 520) - 210;
            return <circle key={i} cx={ax} cy={ay} r={2.2 + (i % 3) * 1.2} fill="#CBD5E1" opacity={0.55} />;
          })}
        </g>
      );
    }

    case "doom_shows_sue_vault":
      return (
        <g>
          {/* Background row of ALL 4 upgraded multi-tone stasis pods clearly visible unobstructed! */}
          <StasisPodHero frame={globalFrame} hero="wolverine" x={235} y={425} scale={0.72} accent="#EAB308" />
          <StasisPodHero frame={globalFrame} hero="wanda" x={820} y={415} scale={0.76} accent="#FF3355" />
          <StasisPodHero frame={globalFrame} hero="captain_marvel" x={1100} y={415} scale={0.76} accent="#FDE047" />
          <StasisPodHero frame={globalFrame} hero="banner" x={1685} y={425} scale={0.72} accent="#35FF6A" />
          <SueStormCast frame={actF} x={525} y={735} scale={0.94} light={lv} />
          <DoctorDoomCast frame={actF} x={1400} y={725} scale={0.98} mode="masked" light={lv} />
        </g>
      );

    case "cathedral_stasis_vault":
    case "heroes_action_figures":
    case "harvested_all_along":
    case "siphoning_batteries":
    case "avengers_in_vault_battery":
      return (
        <g>
          <StasisPodHero frame={globalFrame} hero="wolverine" x={440} y={535} scale={0.96} accent="#EAB308" />
          <StasisPodHero frame={globalFrame} hero="wanda" x={760} y={515} scale={1.04} accent="#FF3355" />
          <StasisPodHero frame={globalFrame} hero="captain_marvel" x={1160} y={515} scale={1.04} accent="#FDE047" />
          <StasisPodHero frame={globalFrame} hero="banner" x={1480} y={535} scale={0.96} accent="#35FF6A" />
        </g>
      );

    case "pod_strange_wong":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          leftPanel={<g><rect width={1920} height={1080} fill="#051814" /><StasisPodHero frame={globalFrame} hero="strange" x={540} y={540} scale={1.4} accent="#FFAE42" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#041512" /><StasisPodHero frame={globalFrame} hero="wong" x={1380} y={540} scale={1.4} accent="#FFAE42" /></g>}
        />
      );

    case "not_mercy":
      return <DoctorDoomCast frame={actF} x={fx} y={710} scale={1.74} mode="masked" eyeFlare={1.35} light={lv} />;

    case "xavier_psychic_stand":
    case "xavier_pays_with_life":
    case "patrick_stewart_tribute":
      return (
        <CharlesXavierCast
          frame={actF}
          x={fx}
          y={640}
          scale={shot.sceneKey === "patrick_stewart_tribute" ? 1.25 : 1.48}
          fading={shot.sceneKey !== "xavier_psychic_stand"}
          light={lv}
        />
      );

    case "duel_bought_ticket":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#0B1328" /><ThorCast frame={actF} x={560} y={660} scale={1.34} pose="odinforce" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#051911" /><DoctorDoomCast frame={actF} x={1360} y={660} scale={1.34} mode="masked" pose="menace" /></g>}
        />
      );

    case "thor_odinforce_storm":
      return (
        <ThorCast
          frame={actF}
          x={fx}
          y={shot.shotType === "wide_sil" ? 650 : 620}
          scale={shot.shotType === "wide_sil" ? 1.18 : 1.44}
          pose="odinforce"
          odinforce={true}
          light={lv}
          triggerFrame={shot.startFrame}
        />
      );

    case "thor_odinforce_surge":
      return (
        <g transform="translate(0 -18) rotate(-3 960 540)">
          <ThorCast
            frame={actF}
            x={820 + p * 120}
            y={675}
            scale={1.58 + p * 0.08}
            pose="surge"
            odinforce={true}
            light={lv}
            triggerFrame={shot.startFrame}
          />
        </g>
      );

    case "thor_wrenches_mask":
      return (
        <DoomWrenchGauntletAction
          frame={actF}
          localFrame={localFrame}
          ripStartFrame={22}
          triggerFrame={shot.startFrame}
          light={lv}
        />
      );

    /* SILENCE DROP #3 — LIGHTNING SNAPS DEAD, SHOCKED THOR */
    case "lightning_stops_silence":
      return (
        <g>
          <rect width={1920} height={1080} fill="#04050A" opacity={0.44} />
          <ThorCast
            frame={actF}
            x={700}
            y={735}
            scale={1.78}
            pose="freeze_recoil"
            odinforce={false}
            gazeX={clamp(localFrame * 1.4, 0, 5.2)}
            gazeY={-0.6}
            pupilScale={0.46}
            light={computeDynamicLightVector({ x: 1580, y: 340, tone: "amber", intensity: 0.72 }, 700, 540)}
          />
        </g>
      );

    case "thor_freezes_tracks":
      return (
        <ThorCast
          frame={actF}
          x={fx}
          y={715}
          scale={1.68}
          pose="freeze_recoil"
          odinforce={false}
          gazeX={4.5}
          pupilScale={0.48}
          light={lv}
        />
      );

    /* EXTREME CLOSE-UP: DOOM'S HALF-LIT SCARRED EYES */
    case "scarred_tony_eyes":
      return (
        <g>
          <DoctorDoomCast
            frame={actF}
            x={1060 + p * 18}
            y={945}
            scale={2.92}
            mode="scarred"
            pose="unmasked_whisper"
            gazeX={-3.8}
            gazeY={-0.4}
            eyeFlare={1.25}
            light={computeDynamicLightVector({ x: 260, y: 380, tone: "amber", intensity: 1.05 }, 960, 540)}
          />
        </g>
      );

    case "scarred_tony_face":
      return (
        <DoctorDoomCast
          frame={actF}
          x={shot.shotType === "chest_34" ? 1160 : 1060}
          y={shot.shotType === "chest_34" ? 720 : 745}
          scale={shot.shotType === "chest_34" ? 1.46 : 1.78}
          mode="scarred"
          pose="unmasked_whisper"
          gazeX={-4}
          eyeFlare={1.18}
          light={lv}
        />
      );

    case "doom_doesnt_blink":
      return (
        <DoctorDoomCast
          frame={actF}
          x={980}
          y={950}
          scale={2.88}
          mode="scarred"
          pose="unmasked_whisper"
          gazeX={-2.5}
          eyeFlare={1.45}
          light={lv}
        />
      );

    case "knew_one_tony_stark":
      return (
        <DoctorDoomCast
          frame={actF}
          x={740}
          y={685}
          scale={1.48}
          mode="scarred"
          pose="unmasked_whisper"
          gazeX={4}
          eyeFlare={1.28}
          speaking={true}
          visemeSpans={visemeSpans}
          light={lv}
        />
      );

    case "killed_thousands_line":
      return (
        <DoctorDoomCast
          frame={actF}
          x={1010}
          y={750}
          scale={1.96}
          mode="scarred"
          pose="unmasked_whisper"
          mood="furious"
          gazeX={-2}
          eyeFlare={1.6}
          speaking={true}
          visemeSpans={visemeSpans}
          light={lv}
        />
      );

    case "fatal_second_best_friend":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          leftPanel={
            <g>
              <rect width={1920} height={1080} fill="#140E0A" />
              <ThorCast
                frame={actF}
                x={500}
                y={710}
                scale={1.52}
                pose="freeze_recoil"
                odinforce={false}
                gazeX={5.5}
                pupilScale={0.48}
              />
            </g>
          }
          rightPanel={
            <g>
              <rect width={1920} height={1080} fill="#0F0908" />
              <DoctorDoomCast
                frame={actF}
                x={1420}
                y={715}
                scale={1.62}
                mode="scarred"
                gazeX={-5.2}
                eyeFlare={1.32}
              />
            </g>
          }
        />
      );

    case "doom_mask_floor_macro":
      return (
        <g>
          <rect y={700} width={1920} height={380} fill="#0B1117" opacity={0.84} />
          <ellipse cx={920} cy={765} rx={360} ry={48} fill="#030508" opacity={0.78} />
          <ellipse cx={920} cy={765} rx={220} ry={22} fill="#2EE59D" opacity={0.18} />
          <FallingIronMaskProp frame={globalFrame} x={920} y={640} scale={2.15} rotationDeg={-38} glowStrength={0.45 * (1 - p * 0.5)} />
        </g>
      );

    case "thor_recoil_ots":
      return (
        <g>
          <DoctorDoomCast frame={actF} x={1220} y={670} scale={1.24} mode="scarred" gazeX={-4} eyeFlare={1.3} light={lv} />
          {/* Dark OTS foreground shoulder & crimson cape edge framing left side */}
          <path d="M -80 1120 L -80 420 Q 260 360 460 540 Q 540 760 590 1120 Z" fill="#0B090C" opacity={0.95} />
          <path d="M 160 400 Q 340 440 470 558" fill="none" stroke="#8C181C" strokeWidth={12} opacity={0.72} />
        </g>
      );

    case "magic_blade_charge": {
      const lungeX = p * 95;
      return (
        <g>
          {/* Clear face-off spacing: Thor left, Doom lunging LEFT with emerald magic blade */}
          <g transform={`translate(${(470 - p * 32).toFixed(1)} 720) rotate(${(-p * 8).toFixed(2)})`}>
            <ThorCast frame={actF} x={0} y={0} scale={1.18} pose="freeze_recoil" odinforce={false} gazeX={5} pupilScale={0.44} light={lv} />
          </g>
          <DoctorDoomCast frame={actF} x={1380 - lungeX} y={665} scale={1.42} mode="scarred" pose="blade_strike" bladeDir="left" triggerFrame={shot.startFrame} gazeX={-4} light={lv} />
        </g>
      );
    }

    case "magic_blade_through_thor": {
      const stabShake = computeImpactShake(localFrame, 1, { intensityPx: 16, durationFrames: 6 });
      const recoilX = clamp(localFrame / 10, 0, 1) * 44;
      const lungeDoomX = 1320 - clamp(localFrame / 6, 0, 1) * 58;
      const contactX = 685 - recoilX * 0.35;
      const contactY = 748;
      return (
        <g transform={`translate(${stabShake.x.toFixed(1)} ${stabShake.y.toFixed(1)})`}>
          <ThorCast frame={actF} x={600 - recoilX} y={690} scale={1.34} pose="impaled" odinforce={false} light={lv} />
          <DoctorDoomCast frame={actF} x={lungeDoomX} y={660} scale={1.36} mode="scarred" pose="blade_strike" bladeDir="left" gazeX={-4} triggerFrame={shot.startFrame} light={lv} />
          {/* Exact chest contact shockwave ring & 2f starburst flash */}
          <circle cx={contactX} cy={contactY} r={34 + clamp(localFrame / 14, 0, 1) * 140} fill="none" stroke="#2EE59D" strokeWidth={8} opacity={clamp(1 - localFrame / 14, 0, 0.92)} />
          <circle cx={contactX} cy={contactY} r={24} fill="#ECFDF5" opacity={0.55} />
          {localFrame >= 1 && localFrame < 3 && (
            <g transform={`translate(${contactX} ${contactY})`} opacity={0.94}>
              <polygon points="0,-165 24,-48 130,-105 52,-16 168,0 52,20 132,112 22,48 0,168 -24,48 -132,112 -52,18 -168,0 -50,-16 -134,-108 -22,-48" fill="#ECFDF5" stroke="#2EE59D" strokeWidth={6} />
            </g>
          )}
        </g>
      );
    }

    /* ============ ACT 6 ============ */
    case "only_616_828_left":
      return (
        <g>
          <NoirPlanetEarth variant="616" cx={640} cy={500} radius={215} frame={globalFrame} fractureProgress={0.72} energyPulse={energyPulse} />
          <NoirPlanetEarth variant="828" cx={1280} cy={500} radius={215} frame={globalFrame} fractureProgress={0.68} energyPulse={energyPulse} rotationSpeed={-0.46} />
          <path d={`M 855 500 Q 960 ${440 + Math.sin(globalFrame * 0.14) * 32} 1065 500`} fill="none" stroke="#FDE047" strokeWidth={8} strokeLinecap="round" opacity={0.72} />
          <circle cx={960} cy={500} r={42 + energyPulse * 24} fill="#FFAE42" opacity={0.34} />
        </g>
      );

    case "soul_of_pure_innocence":
    case "doom_takes_james":
      return (
        <g>
          <DoctorDoomCast frame={actF} x={1180} y={620} scale={1.42} mode="hooded_shadow" light={lv} />
          <FactionBustCast frame={actF} role="james" x={660} y={700} scale={1.08} light={lv} />
        </g>
      );

    case "stitches_battleworld":
    case "god_emperor_throne":
    case "dooms_vanity_weapon":
    case "prison_break_shatters":
    case "subscribe_secret_wars":
    case "watch_next_leadin":
      return (
        <DoctorDoomCast
          frame={actF}
          x={shot.shotType === "wide_sil" ? 960 : fx}
          y={shot.shotType === "cu" || shot.shotType === "macro" ? 765 : shot.shotType === "wide_sil" ? 635 : 690}
          scale={shot.shotType === "cu" ? 1.88 : shot.shotType === "macro" ? 2.15 : shot.shotType === "wide_sil" ? 1.32 : 1.56}
          mode="god_emperor"
          pose="enthroned"
          gazeX={shot.focal.endsWith("L") ? 3.5 : shot.focal.endsWith("R") ? -3.5 : 0}
          eyeFlare={shot.sceneKey === "prison_break_shatters" ? 1.4 : 1.15}
          mood={shot.sceneKey === "dooms_vanity_weapon" ? "smirk" : "stern"}
          light={lv}
        />
      );

    case "heroes_lose_completely":
      return (
        <g transform={`translate(${fx} 605) rotate(-14)`}>
          {/* Shattered Captain America vibranium shield with concentric rings & star */}
          <circle r={190} fill="#991B1B" stroke="#07080D" strokeWidth={10} />
          <circle r={146} fill="#E2E8F0" stroke="#07080D" strokeWidth={6} />
          <circle r={104} fill="#991B1B" stroke="#07080D" strokeWidth={6} />
          <circle r={62} fill="#1E3A8A" stroke="#07080D" strokeWidth={5} />
          <polygon points="0,-54 14,-16 54,-16 22,8 34,46 0,24 -34,46 -22,8 -54,-16 -14,-16" fill="#F8FAFC" />
          <path d="M -132 -140 L -18 -14 L 22 24 L 138 134" fill="none" stroke="#07080D" strokeWidth={18} strokeLinecap="round" />
          <path d="M -132 -140 L -18 -14 L 22 24 L 138 134" fill="none" stroke="#FF3355" strokeWidth={6} strokeLinecap="round" />
        </g>
      );

    case "ff_memories_wiped":
    case "reprogrammed_servants":
      return (
        <g>
          <ReedRichardsCast frame={actF} x={640} y={650} scale={1.22} brainwashed={true} light={lv} />
          <SueStormCast frame={actF} x={1280} y={650} scale={1.18} brainwashed={true} light={lv} />
        </g>
      );

    case "steve_gladiator_pits":
    case "can_tony_wake_steve":
      return <SteveRogersCast frame={actF} x={fx} y={620} scale={1.42} variant="gladiator" withMjolnir={shot.sceneKey === "can_tony_wake_steve"} speaking={true} visemeSpans={visemeSpans} light={lv} />;

    case "sky_burns_one_last_time":
    case "pod_smashes_battleworld":
      return (
        <BurningEscapePodProp
          frame={globalFrame}
          x={420 + p * 680}
          y={200 + p * 420}
          scale={2.0}
          angleDeg={36}
        />
      );

    case "callback_distress_pod":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#040C1C" /><BurningEscapePodProp frame={globalFrame} x={520} y={540} scale={1.55} angleDeg={142} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#1C0D09" /><BurningEscapePodProp frame={globalFrame} x={1380} y={580} scale={1.65} angleDeg={34} /></g>}
        />
      );

    case "camera_pushes_metal_hull":
    case "stark_solutions_hull":
    case "engineered_escape":
      return <StarkSolutionsHullProp frame={globalFrame} x={960} y={605} scale={shot.sceneKey === "stark_solutions_hull" ? 1.24 : 1.15} />;

    case "earth1438_tony_hatch":
    case "back_in_black_eyes_open":
      return (
        <StarkSolutionsTonyCast
          frame={actF}
          x={fx}
          y={shot.shotType === "cu" ? 745 : shot.sceneKey === "back_in_black_eyes_open" ? 660 : 630}
          scale={shot.shotType === "cu" ? 1.98 : 1.44}
          eyesOpen={shot.sceneKey === "back_in_black_eyes_open" ? clamp(0.15 + p * 1.4, 0.15, 1) : 1}
          visorGlint={true}
          speaking={true}
          visemeSpans={visemeSpans}
          light={lv}
        />
      );

    case "post_credits_chaos":
    case "red_hulks_dinosaurs":
      return (
        <g>
          {shot.shotType === "cu" ? (
            <RedHulkDinoCast frame={globalFrame} x={880 + p * 160} y={615} scale={1.42} />
          ) : (
            <>
              <RedHulkDinoCast frame={globalFrame} x={480 + p * 120} y={685} scale={0.86} />
              <RedHulkDinoCast frame={globalFrame} x={1180 + p * 160} y={640} scale={1.18} />
            </>
          )}
        </g>
      );

    case "two_massive_theories":
    case "why_wear_tony_face":
    case "biological_stark_828":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#2EE59D"
          leftPanel={<g><rect width={1920} height={1080} fill="#061912" /><DoctorDoomCast frame={actF} x={560} y={660} scale={1.45} mode="scarred" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#081C2E" /><StarkSolutionsTonyCast frame={actF} x={1360} y={660} scale={1.45} visorGlint={true} /></g>}
        />
      );

    case "killed_thousands_clue":
    case "did_doom_plan_too":
      return <DoctorDoomCast frame={actF} x={fx} y={725} scale={1.82} mode="scarred" eyeFlare={1.35} light={lv} />;

    case "hunted_stark_geniuses":
      return (
        <NoirTriPanelStrip16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          panels={[
            <g key="t0"><rect width={1920} height={1080} fill="#071324" /><StarkSolutionsTonyCast frame={actF} x={340} y={660} scale={1.18} visorGlint={false} /></g>,
            <g key="t1"><rect width={1920} height={1080} fill="#140C10" /><DoctorDoomCast frame={actF} x={960} y={660} scale={1.18} mode="masked" /></g>,
            <g key="t2"><rect width={1920} height={1080} fill="#081C26" /><StarkSolutionsTonyCast frame={actF} x={1580} y={660} scale={1.18} visorGlint={true} /></g>,
          ]}
        />
      );

    case "tony_and_steve_converge":
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#38E8FF"
          leftPanel={<g><rect width={1920} height={1080} fill="#071928" /><StarkSolutionsTonyCast frame={actF} x={560} y={660} scale={1.36} visorGlint={true} /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#1B0E0E" /><SteveRogersCast frame={actF} x={1360} y={660} scale={1.32} variant="gladiator" withMjolnir={true} /></g>}
        />
      );

    case "drop_theory_comments":
    default:
      return (
        <NoirSplitPanel16x9
          frame={globalFrame}
          accentColor="#FFAE42"
          leftPanel={<g><rect width={1920} height={1080} fill="#061912" /><DoctorDoomCast frame={actF} x={560} y={660} scale={1.36} mode="masked" /></g>}
          rightPanel={<g><rect width={1920} height={1080} fill="#081C2A" /><StarkSolutionsTonyCast frame={actF} x={1360} y={660} scale={1.36} visorGlint={true} /></g>}
        />
      );
  }
};
