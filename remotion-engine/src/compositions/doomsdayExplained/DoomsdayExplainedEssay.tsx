import React from "react";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { WatchNextEndScreen } from "../../explainer25d/SecretWarsHUD";
import { NoirStage16x9 } from "../../explainer25d/puppets/NoirStage16x9";
import { computeWhipCutTransform } from "../../explainer25d/puppets/NoirMotionDirector";
import {
  NoirComicStamp,
  NoirImpactFlash,
  sampleAudioEnergy,
  type AudioEnergyProfile,
} from "../../explainer25d/puppets/noirShotKit";
import audioEnergyRaw from "../../explainer25d/doomsdayExplainedAudioEnergy.json";
import { renderActs0To2 } from "./Acts0To2";
import { renderActs3To4 } from "./Acts3To4";
import { renderActs5To6 } from "./Acts5To6";
import {
  DOOMSDAY_EXPLAINED_OUTRO_FRAMES,
  DOOMSDAY_EXPLAINED_OUTRO_START,
  DOOMSDAY_EXPLAINED_SHOTS,
  DOOMSDAY_EXPLAINED_TOTAL_FRAMES,
  DOOMSDAY_SFX_CUES,
  DOOMSDAY_VISEME_SPANS,
  type DoomsdayExplainedShot,
} from "./timelineData";
import { useDoomsdaySetLayers } from "./DoomsdayExplainedSets";

export {
  DOOMSDAY_EXPLAINED_OUTRO_START,
  DOOMSDAY_EXPLAINED_OUTRO_FRAMES,
  DOOMSDAY_EXPLAINED_TOTAL_FRAMES,
};

const AUDIO_ENERGY_PROFILE: AudioEnergyProfile = {
  fps: audioEnergyRaw.fps,
  totalFrames: audioEnergyRaw.totalFrames,
  rms: audioEnergyRaw.rms,
  bass: audioEnergyRaw.bass,
  presence: audioEnergyRaw.presence,
  activeMoodByFrame: audioEnergyRaw.activeMoodByFrame,
};

const LIGHT_HEX = {
  amber: "#FFAE42",
  cyan: "#38E8FF",
  emerald: "#2EE59D",
  electricBlue: "#3B82FF",
  crimson: "#FF3355",
} as const;

const DoomsdayShotScene: React.FC<{ shot: DoomsdayExplainedShot }> = ({ shot }) => {
  const localFrame = useCurrentFrame();
  const globalFrame = shot.startFrame + localFrame;
  const isSplitOrTri = shot.shotType === "split_2" || shot.shotType === "tri_strip";
  const hideBgPlanets =
    shot.sceneKey === "two_earths_collide" ||
    shot.sceneKey === "focal_point_push_apart" ||
    shot.sceneKey === "three_worlds_collision" ||
    shot.sceneKey === "only_616_828_left" ||
    shot.sceneKey === "xmen_universe_vanishes" ||
    shot.sceneKey === "both_barrels_xmen";
  const hideBgCannon =
    shot.sceneKey === "sue_shuri_namor_ocean" ||
    shot.sceneKey === "drowning_the_cannon";
  const setLayers = useDoomsdaySetLayers(shot.setId, globalFrame, {
    hideBgPlanets,
    hideBgCannon,
  });
  const energy = sampleAudioEnergy(AUDIO_ENERGY_PROFILE, globalFrame);
  const energyPulse = Math.max(energy.rms, energy.bass);
  const whipDirection: "left" | "right" | "up" | "punch" = isSplitOrTri
    ? "punch"
    : shot.shotType === "cu" || shot.shotType === "macro" || shot.impactFrame !== null
      ? "punch"
      : shot.setId === "battleworld_throne" || shot.setId === "stasis_vault"
        ? "up"
        : shot.segIndex % 2 === 0
          ? "left"
          : "right";
  const whipTransform = computeWhipCutTransform(localFrame, whipDirection, isSplitOrTri ? 0.45 : 1);

  const heroNode =
    shot.act <= 2
      ? renderActs0To2({ shot, localFrame, globalFrame, visemeSpans: DOOMSDAY_VISEME_SPANS, energyPulse })
      : shot.act <= 4
        ? renderActs3To4({ shot, localFrame, globalFrame, visemeSpans: DOOMSDAY_VISEME_SPANS, energyPulse })
        : renderActs5To6({ shot, localFrame, globalFrame, visemeSpans: DOOMSDAY_VISEME_SPANS, energyPulse });

  const isSubscribeStamp = Boolean(shot.stamp && shot.stamp.includes("SUBSCRIBE"));
  const stampVisible =
    shot.stamp !== null &&
    !isSubscribeStamp &&
    localFrame < Math.min(72, shot.durationFrames - 4);

  return (
    <AbsoluteFill style={{ backgroundColor: setLayers.bgColor }}>
      <NoirStage16x9
        durationInFrames={shot.durationFrames}
        shotCamera={{
          scaleFrom: shot.scaleFrom,
          scaleTo: shot.scaleTo,
          panXFrom: shot.panXFrom,
          panXTo: shot.panXTo,
          panYFrom: shot.panYFrom,
          panYTo: shot.panYTo,
          creepAmpX: 3,
          creepAmpY: 2,
        }}
        fadeInFrames={0}
        backgroundColor={setLayers.bgColor}
        lightRig={{
          x: shot.focal.endsWith("L") ? 1560 : 360,
          y: 260,
          tone: shot.lightTone,
          intensity: 1,
        }}
        subjectX={shot.focal.endsWith("L") ? 660 : shot.focal.endsWith("R") ? 1260 : 960}
        subjectY={540}
        energyProfile={AUDIO_ENERGY_PROFILE}
        impactTriggerFrame={shot.impactFrame ?? undefined}
        snapPunchTriggerFrame={shot.flashFrame ?? undefined}
        showGrain={true}
        grainOpacity={0.04}
        watermarkText={DEFAULT_WATERMARK}
        watermarkOpacity={0.34}
        hideWatermark={false}
        fxLayers={[shot.fxLayer]}
        farLayer={isSplitOrTri ? undefined : setLayers.farLayer}
        midLayer={isSplitOrTri ? undefined : setLayers.midLayer}
        foregroundLayer={isSplitOrTri ? undefined : setLayers.foregroundLayer}
      >
        {isSplitOrTri ? (
          heroNode
        ) : (
          <g style={{ transform: whipTransform, transformOrigin: "960px 540px" }}>
            {heroNode}
          </g>
        )}
      </NoirStage16x9>

      {shot.flashFrame !== null &&
        localFrame >= shot.flashFrame &&
        localFrame < shot.flashFrame + 2 && (
          <svg
            viewBox="0 0 1920 1080"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              pointerEvents: "none",
            }}
          >
            <rect width={1920} height={1080} fill={LIGHT_HEX[shot.lightTone]} opacity={0.14} />
            <g
              transform={`translate(${shot.focal.endsWith("L") ? 660 : shot.focal.endsWith("R") ? 1260 : 960} 540)`}
              opacity={0.78}
            >
              <polygon
                points="0,-240 32,-68 190,-150 74,-22 245,0 74,26 186,158 30,68 0,242 -32,68 -188,158 -76,26 -246,0 -74,-22 -192,-152 -30,-68"
                fill="#FFFFFF"
                stroke={LIGHT_HEX[shot.lightTone]}
                strokeWidth={8}
              />
            </g>
          </svg>
        )}

      {stampVisible && shot.stamp && (
        <NoirComicStamp
          text={shot.stamp}
          x={68}
          y={164}
          rotationDeg={isSubscribeStamp ? -1.8 : -2.4}
          accentColor={isSubscribeStamp ? "#2EE59D" : LIGHT_HEX[shot.lightTone]}
          width={isSubscribeStamp ? 490 : 380}
          opacity={1}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Flagship 16:9 (1920x1080 @ 30fps) Track 1 `refined-comic-noir` v2.1 Video Essay:
 * "Avengers: Doomsday Explained"
 * - 100% pure-code deterministic SVG (no external image tags, no raster assets, no CSS keyframe rules)
 * - 285 word-locked shots spanning Acts 0..6 (avg 2.37s, max 3.50s <= 105f)
 * - Dynamic 6-mood bgm_dynamic_master.wav + audio_energy.json reactive rims + subtle public/sfx cues
 * - Ghosted SABLE EXPLAINS watermark (y = 50, opacity 0.34, hidden on outro)
 * - Clean 4.0s WatchNextEndScreen outro
 */
export const DoomsdayExplainedEssay: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E" }}>
      {/* Mastered Narration VO (-14.1 LUFS / -1.0 dBTP) */}
      <Audio
        src={staticFile("audio/doomsday_explained/doomsday_explained_master_vo.wav")}
        volume={1.0}
      />

      {/* Dynamic 6-Mood BGM Master with Vocal-Pocket EQ + 3 Deliberate Silence Drops */}
      <Audio
        src={staticFile("audio/doomsday_explained/bgm_dynamic_master.wav")}
        volume={0.42}
      />

      {/* Subtle Synced SFX Overlays from remotion-engine/public/sfx/ */}
      {DOOMSDAY_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`sfx-${idx}-${cue.from}`}
          from={Math.max(0, cue.from)}
          durationInFrames={cue.durationInFrames}
        >
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* Word-Locked Act 0..6 Visual Timeline */}
      {DOOMSDAY_EXPLAINED_SHOTS.map((shot) => (
        <Sequence
          key={shot.id}
          from={shot.startFrame}
          durationInFrames={shot.durationFrames}
        >
          <DoomsdayShotScene shot={shot} />
        </Sequence>
      ))}

      {/* Sleek emerald-rimmed mid-roll SUBSCRIBE stamp held cleanly for 2.5s (75f) */}
      <Sequence from={10337} durationInFrames={75}>
        <NoirComicStamp
          text="SUBSCRIBE · SECRET WARS NEXT"
          x={68}
          y={164}
          rotationDeg={-1.8}
          accentColor="#2EE59D"
          width={490}
          opacity={1}
        />
      </Sequence>

      {/* Clean 4.0s WatchNextEndScreen Outro (watermark hidden) */}
      <Sequence
        from={DOOMSDAY_EXPLAINED_OUTRO_START}
        durationInFrames={DOOMSDAY_EXPLAINED_OUTRO_FRAMES}
      >
        <WatchNextEndScreen />
      </Sequence>
    </AbsoluteFill>
  );
};
