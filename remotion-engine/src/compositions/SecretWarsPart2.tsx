import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {Part2TitleSlam, WatchNextEndScreen} from '../explainer25d/SecretWarsHUD';
import {Beat27WhiteoutZeroUniverses} from './secretWars/Acts0To5';
import {
  Beat28StrangeJoinsDoom,
  Beat29ThreeMortalsVsBeyonders,
  Beat30DoomDetonatesBomb,
  Beat31StrangeBlinks,
  Beat32DoomClaimsGodhood,
  Beat33BattleworldPatchwork,
  Beat34ShieldWall,
  Beat35CastleDoomThrone,
  Beat36SubterraneanCellar,
  Beat37LifeRaftOpens,
  Beat38StrangeBetrayal,
  Beat39DoomKillsThanos,
  Beat40BlackPantherGauntlet,
  Beat41CheeseburgerKindness,
  Beat42OmnipotenceStrippedAndConfession,
  Beat43MultiverseReborn,
  Beat44HealedVictorBalcony,
  Beat45ThreePillarsMCU,
  Beat46FullCircleVerdict,
} from './secretWars/Acts6To9';
import {
  PART2_RECAP_FRAMES,
  PART2_SFX_CUES,
  PART2_SHIFT_FRAMES,
  PART2_TITLE_SLAM_FRAMES,
  PART2_TITLE_SLAM_FROM,
  SECRET_WARS_PART2_TOTAL_FRAMES,
} from './secretWars/timelineData';

export {Part2TitleSlam, SECRET_WARS_PART2_TOTAL_FRAMES};

export const SecretWarsPart2: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#07090E'}}>
      {/* Mastered Part 2 Narration Track */}
      <Audio src={staticFile('audio/secret_wars/secret_wars_part2_vo.wav')} volume={1.0} />

      {/* Dynamic Part 2 BGM Bed with Silence Drop #2 ("Yes. Damn you.") + Outro Swell */}
      <Audio
        src={staticFile('audio/secret_wars/secret_wars_part2_bgm.wav')}
        volume={(f) => {
          const introGain = interpolate(f, [0, 45], [0, 0.145], {extrapolateRight: 'clamp'});
          const drop2 = interpolate(f, [14273, 14293, 14356, 14398], [1, 0.06, 0.06, 1.14], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const outroGain =
            f >= 17640
              ? interpolate(f, [17640, 17713, SECRET_WARS_PART2_TOTAL_FRAMES], [0.165, 0.21, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
          if (f >= 17640) return outroGain;
          return introGain * drop2;
        }}
      />

      {/* Word-Locked Part 2 SFX Layer (including Title Slam impact at frame 936) */}
      {PART2_SFX_CUES.map((cue, idx) => (
        <Sequence key={`p2-sfx-${idx}-${cue.from}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* COLD-OPEN RECAP HOOK (0..936 / 31.2s) */}
      <Sequence from={0} durationInFrames={PART2_RECAP_FRAMES}>
        <Beat27WhiteoutZeroUniverses
          durationInFrames={PART2_RECAP_FRAMES}
          fadeInFrames={10}
          recapKicker="PREVIOUSLY ON PART I"
        />
      </Sequence>

      {/* PART 2 TITLE SLAM (936..996 / 2.0s) */}
      <Sequence from={PART2_TITLE_SLAM_FROM} durationInFrames={PART2_TITLE_SLAM_FRAMES}>
        <Part2TitleSlam durationInFrames={PART2_TITLE_SLAM_FRAMES} />
      </Sequence>

      {/* ACT 6: IVORY VOID & BEYONDERS (shifted -23712 -> 996..4832) */}
      <Sequence from={24708 - PART2_SHIFT_FRAMES} durationInFrames={542}><Beat28StrangeJoinsDoom durationInFrames={542} /></Sequence>
      <Sequence from={25250 - PART2_SHIFT_FRAMES} durationInFrames={1437}><Beat29ThreeMortalsVsBeyonders durationInFrames={1437} /></Sequence>
      <Sequence from={26687 - PART2_SHIFT_FRAMES} durationInFrames={531}><Beat30DoomDetonatesBomb durationInFrames={531} /></Sequence>
      <Sequence from={27218 - PART2_SHIFT_FRAMES} durationInFrames={508}><Beat31StrangeBlinks durationInFrames={508} /></Sequence>
      <Sequence from={27726 - PART2_SHIFT_FRAMES} durationInFrames={818}><Beat32DoomClaimsGodhood durationInFrames={818} /></Sequence>

      {/* ACT 7: BATTLEWORLD & CASTLE DOOM (shifted -23712 -> 4832..8982) */}
      <Sequence from={28544 - PART2_SHIFT_FRAMES} durationInFrames={726}><Beat33BattleworldPatchwork durationInFrames={726} /></Sequence>
      <Sequence from={29270 - PART2_SHIFT_FRAMES} durationInFrames={1025}><Beat34ShieldWall durationInFrames={1025} /></Sequence>
      <Sequence from={30295 - PART2_SHIFT_FRAMES} durationInFrames={1360}><Beat35CastleDoomThrone durationInFrames={1360} /></Sequence>
      <Sequence from={31655 - PART2_SHIFT_FRAMES} durationInFrames={1039}><Beat36SubterraneanCellar durationInFrames={1039} /></Sequence>

      {/* ACT 8: CIVIL WAR, THANOS & BRAWL (shifted -23712 -> 8982..14372) */}
      <Sequence from={32694 - PART2_SHIFT_FRAMES} durationInFrames={695}><Beat37LifeRaftOpens durationInFrames={695} /></Sequence>
      <Sequence from={33389 - PART2_SHIFT_FRAMES} durationInFrames={1070}><Beat38StrangeBetrayal durationInFrames={1070} /></Sequence>
      <Sequence from={34459 - PART2_SHIFT_FRAMES} durationInFrames={396}><Beat39DoomKillsThanos durationInFrames={396} /></Sequence>
      <Sequence from={34855 - PART2_SHIFT_FRAMES} durationInFrames={828}><Beat40BlackPantherGauntlet durationInFrames={828} /></Sequence>
      <Sequence from={35683 - PART2_SHIFT_FRAMES} durationInFrames={582}><Beat41CheeseburgerKindness durationInFrames={582} /></Sequence>
      <Sequence from={36265 - PART2_SHIFT_FRAMES} durationInFrames={1819}><Beat42OmnipotenceStrippedAndConfession durationInFrames={1819} /></Sequence>

      {/* ACT 9: EPILOGUE & OUTRO (shifted -23712 -> 14372..17760) */}
      <Sequence from={38084 - PART2_SHIFT_FRAMES} durationInFrames={669}><Beat43MultiverseReborn durationInFrames={669} /></Sequence>
      <Sequence from={38753 - PART2_SHIFT_FRAMES} durationInFrames={736}><Beat44HealedVictorBalcony durationInFrames={736} /></Sequence>
      <Sequence from={39489 - PART2_SHIFT_FRAMES} durationInFrames={717}><Beat45ThreePillarsMCU durationInFrames={717} /></Sequence>
      <Sequence from={40206 - PART2_SHIFT_FRAMES} durationInFrames={1146}><Beat46FullCircleVerdict durationInFrames={1146} /></Sequence>
      <Sequence from={41352 - PART2_SHIFT_FRAMES} durationInFrames={120}><WatchNextEndScreen /></Sequence>
    </AbsoluteFill>
  );
};
