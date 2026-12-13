import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from "remotion";
import { z } from "zod";
import {
  DEFAULT_SABLE_WATERMARK,
  puppetWatermarkSchema,
  type PuppetWatermarkConfig,
} from "../explainer25d/puppets/PuppetStage16x9";
import {
  Beat27RecapPuppets,
  Beat28StrangeJoinsDoomPuppets,
  Beat29ThreeMortalsVsBeyondersPuppets,
  Beat30DoomDetonatesBombPuppets,
  Beat31StrangeBlinksPuppets,
  Beat32DoomClaimsGodhoodPuppets,
  Beat33BattleworldPatchworkPuppets,
  Beat34ShieldWallPuppets,
  Beat35CastleDoomThronePuppets,
  Beat36SubterraneanCellarPuppets,
  Beat37LifeRaftOpensPuppets,
  Beat38StrangeBetrayalPuppets,
  Beat39DoomKillsThanosPuppets,
  Beat40BlackPantherGauntletPuppets,
  Beat41CheeseburgerKindnessPuppets,
  Beat42OmnipotenceStrippedPuppets,
  Beat43MultiverseRebornPuppets,
  Beat44HealedVictorBalconyPuppets,
  Beat45ThreePillarsMCUPuppets,
  Beat46FullCircleVerdictPuppets,
  Part2TitleSlamPuppets,
  SW_P2_PUPPETS_BEATS,
  WatchNextEndScreenPuppets,
} from "../explainer25d/puppets/SecretWarsPart2Scenes";
import {
  PART2_SFX_CUES,
  SECRET_WARS_PART2_TOTAL_FRAMES,
} from "./secretWars/timelineData";

export const secretWarsPart2PuppetsSchema = z.object({
  watermark: puppetWatermarkSchema.optional(),
});

export type SecretWarsPart2PuppetsProps = z.infer<typeof secretWarsPart2PuppetsSchema>;

export const SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS: SecretWarsPart2PuppetsProps = {
  watermark: DEFAULT_SABLE_WATERMARK,
};

const BEAT_RENDERERS: Record<string, React.FC<{ watermark?: PuppetWatermarkConfig | null }>> = {
  recap: Beat27RecapPuppets,
  title_slam: Part2TitleSlamPuppets,
  beat28: Beat28StrangeJoinsDoomPuppets,
  beat29: Beat29ThreeMortalsVsBeyondersPuppets,
  beat30: Beat30DoomDetonatesBombPuppets,
  beat31: Beat31StrangeBlinksPuppets,
  beat32: Beat32DoomClaimsGodhoodPuppets,
  beat33: Beat33BattleworldPatchworkPuppets,
  beat34: Beat34ShieldWallPuppets,
  beat35: Beat35CastleDoomThronePuppets,
  beat36: Beat36SubterraneanCellarPuppets,
  beat37: Beat37LifeRaftOpensPuppets,
  beat38: Beat38StrangeBetrayalPuppets,
  beat39: Beat39DoomKillsThanosPuppets,
  beat40: Beat40BlackPantherGauntletPuppets,
  beat41: Beat41CheeseburgerKindnessPuppets,
  beat42: Beat42OmnipotenceStrippedPuppets,
  beat43: Beat43MultiverseRebornPuppets,
  beat44: Beat44HealedVictorBalconyPuppets,
  beat45: Beat45ThreePillarsMCUPuppets,
  beat46: Beat46FullCircleVerdictPuppets,
  end_screen: () => <WatchNextEndScreenPuppets />,
};

export const SecretWarsPart2Puppets: React.FC<SecretWarsPart2PuppetsProps> = ({
  watermark = DEFAULT_SABLE_WATERMARK,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#EEF2FA" }}>
      {/* Mastered Part 2 Narration Track (verbatim sync with SecretWarsPart2) */}
      <Audio src={staticFile("audio/secret_wars/secret_wars_part2_vo.wav")} volume={1.0} />

      {/* Dynamic Part 2 BGM Bed with Silence Drop #2 ("Yes. Damn you.") + Outro Swell */}
      <Audio
        src={staticFile("audio/secret_wars/secret_wars_part2_bgm.wav")}
        volume={(f) => {
          const introGain = interpolate(f, [0, 45], [0, 0.145], { extrapolateRight: "clamp" });
          const drop2 = interpolate(f, [14273, 14293, 14356, 14398], [1, 0.06, 0.06, 1.14], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          const outroGain =
            f >= 17640
              ? interpolate(f, [17640, 17713, SECRET_WARS_PART2_TOTAL_FRAMES], [0.165, 0.21, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
          if (f >= 17640) return outroGain;
          return introGain * drop2;
        }}
      />

      {/* Word-Locked Part 2 SFX Layer */}
      {PART2_SFX_CUES.map((cue, idx) => (
        <Sequence key={`p2-pup-sfx-${idx}-${cue.from}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* 22 Timeline Sequences (21 Active Story Beats w/ watermark + Cohesive End Screen w/o watermark) */}
      {SW_P2_PUPPETS_BEATS.map((beat) => {
        const SceneComponent = BEAT_RENDERERS[beat.id];
        return (
          <Sequence key={`p2-pup-${beat.id}`} from={beat.from} durationInFrames={beat.durationInFrames}>
            <SceneComponent watermark={beat.id === "end_screen" ? null : watermark} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
