import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {Part1CliffhangerOutro} from '../explainer25d/SecretWarsHUD';
import {
  Beat02TriggerChoice,
  Beat03Flashforward,
  Beat04BinaryTitleCard,
  Beat05WakandaMorning,
  Beat06IlluminatiIncursion,
  Beat07GauntletShatter,
  Beat08StrangeWipesCap,
  Beat09DeadEarths,
  Beat10GreatSociety,
  Beat11TChallaFreezes,
  Beat12NamorPresses,
  Beat13CabalReleased,
  Beat14DoomAsksQuestion,
  Beat15LatveriaShard,
  Beat16MoleculeManOrigin,
  Beat17BeyondersBomb,
  Beat18RabumAlal22Worlds,
  Beat20FinalIncursionSky,
  Beat21TheMakerInvasion,
  Beat22SteveVsTony,
  Beat23LifeRaftIntro,
  Beat24LifeRaftCrew,
  Beat25ShockwaveTearsHull,
  Beat26ReedMissesByInches,
  Beat27WhiteoutZeroUniverses,
  Shot01DoomMacro,
  Shot02BloodSky,
  Shot03EarthReveal,
  Shot04ClockFracture,
  Shot05CosmicCollision,
  Shot06TactileTrigger,
  Shot07BinarySplit,
} from './secretWars/Acts0To5';
import {
  PART1_OUTRO_FRAMES,
  PART1_OUTRO_FROM,
  PART1_SFX_CUES,
  PART1_SHIFT_FRAMES,
  SECRET_WARS_PART1_TOTAL_FRAMES,
} from './secretWars/timelineData';

export {SECRET_WARS_PART1_TOTAL_FRAMES};

export const SecretWarsPart1: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#07090E'}}>
      {/* Mastered Part 1 Narration Track */}
      <Audio src={staticFile('audio/secret_wars/secret_wars_part1_vo.wav')} volume={1.0} />

      {/* Dynamic Part 1 BGM Bed with Silence Drop #1 + Cliffhanger Outro Swell */}
      <Audio
        src={staticFile('audio/secret_wars/secret_wars_part1_bgm.wav')}
        volume={(f) => {
          const introGain = interpolate(f, [0, 45], [0, 0.145], {extrapolateRight: 'clamp'});
          const drop1 = interpolate(f, [22202, 22232, 22287, 22332], [1, 0.1, 0.1, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const outroGain =
            f >= PART1_OUTRO_FROM
              ? interpolate(f, [PART1_OUTRO_FROM, 23285, SECRET_WARS_PART1_TOTAL_FRAMES], [0.165, 0.21, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
          if (f >= PART1_OUTRO_FROM) return outroGain;
          return introGain * drop1;
        }}
      />

      {/* Word-Locked Part 1 SFX Layer */}
      {PART1_SFX_CUES.map((cue, idx) => (
        <Sequence key={`p1-sfx-${idx}-${cue.from}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* ACT 0: COLD OPEN — 7 KINETIC SHOTS (0..900) + CONTINUATION (900..2202) */}
      <Sequence from={0} durationInFrames={88}><Shot01DoomMacro durationInFrames={88} /></Sequence>
      <Sequence from={88} durationInFrames={97}><Shot02BloodSky durationInFrames={97} /></Sequence>
      <Sequence from={185} durationInFrames={130}><Shot03EarthReveal durationInFrames={130} /></Sequence>
      <Sequence from={315} durationInFrames={110}><Shot04ClockFracture durationInFrames={110} /></Sequence>
      <Sequence from={425} durationInFrames={140}><Shot05CosmicCollision durationInFrames={140} /></Sequence>
      <Sequence from={565} durationInFrames={175}><Shot06TactileTrigger durationInFrames={175} /></Sequence>
      <Sequence from={740} durationInFrames={160}><Shot07BinarySplit durationInFrames={160} /></Sequence>
      <Sequence from={900} durationInFrames={416}><Beat02TriggerChoice durationInFrames={416} /></Sequence>
      <Sequence from={1316} durationInFrames={707}><Beat03Flashforward durationInFrames={707} /></Sequence>
      <Sequence from={2023} durationInFrames={179}><Beat04BinaryTitleCard durationInFrames={179} /></Sequence>

      {/* ACT 1: INCURSION & GAUNTLET (2202..6719) */}
      <Sequence from={2202} durationInFrames={1084}><Beat05WakandaMorning durationInFrames={1084} /></Sequence>
      <Sequence from={3286} durationInFrames={1524}><Beat06IlluminatiIncursion durationInFrames={1524} /></Sequence>
      <Sequence from={4810} durationInFrames={1259}><Beat07GauntletShatter durationInFrames={1259} /></Sequence>
      <Sequence from={6069} durationInFrames={650}><Beat08StrangeWipesCap durationInFrames={650} /></Sequence>

      {/* ACT 2: NAMOR & THE CABAL (6719..11729) */}
      <Sequence from={6719} durationInFrames={541}><Beat09DeadEarths durationInFrames={541} /></Sequence>
      <Sequence from={7260} durationInFrames={1304}><Beat10GreatSociety durationInFrames={1304} /></Sequence>
      <Sequence from={8564} durationInFrames={692}><Beat11TChallaFreezes durationInFrames={692} /></Sequence>
      <Sequence from={9256} durationInFrames={951}><Beat12NamorPresses durationInFrames={951} /></Sequence>
      <Sequence from={10207} durationInFrames={1051}><Beat13CabalReleased durationInFrames={1051} /></Sequence>
      <Sequence from={11258} durationInFrames={471}><Beat14DoomAsksQuestion durationInFrames={471} /></Sequence>

      {/* ACT 3: RABUM ALAL & MOLECULE MAN (11729..17418) */}
      <Sequence from={11729} durationInFrames={740}><Beat15LatveriaShard durationInFrames={740} /></Sequence>
      <Sequence from={12469} durationInFrames={1191}><Beat16MoleculeManOrigin durationInFrames={1191} /></Sequence>
      <Sequence from={13660} durationInFrames={1878}><Beat17BeyondersBomb durationInFrames={1878} /></Sequence>
      <Sequence from={15538} durationInFrames={1880}><Beat18RabumAlal22Worlds durationInFrames={1880} /></Sequence>

      {/* ACT 4 & 5: FINAL INCURSION & LIFE RAFT COLLAPSE (Beats 20..27 shifted -1498 -> 17418..23210) */}
      <Sequence from={18916 - PART1_SHIFT_FRAMES} durationInFrames={633}><Beat20FinalIncursionSky durationInFrames={633} /></Sequence>
      <Sequence from={19549 - PART1_SHIFT_FRAMES} durationInFrames={712}><Beat21TheMakerInvasion durationInFrames={712} /></Sequence>
      <Sequence from={20261 - PART1_SHIFT_FRAMES} durationInFrames={769}><Beat22SteveVsTony durationInFrames={769} /></Sequence>
      <Sequence from={21030 - PART1_SHIFT_FRAMES} durationInFrames={332}><Beat23LifeRaftIntro durationInFrames={332} /></Sequence>
      <Sequence from={21362 - PART1_SHIFT_FRAMES} durationInFrames={1066}><Beat24LifeRaftCrew durationInFrames={1066} /></Sequence>
      <Sequence from={22428 - PART1_SHIFT_FRAMES} durationInFrames={749}><Beat25ShockwaveTearsHull durationInFrames={749} /></Sequence>
      <Sequence from={23177 - PART1_SHIFT_FRAMES} durationInFrames={595}><Beat26ReedMissesByInches durationInFrames={595} /></Sequence>
      <Sequence from={23772 - PART1_SHIFT_FRAMES} durationInFrames={936}><Beat27WhiteoutZeroUniverses durationInFrames={936} /></Sequence>

      {/* PART 1 CLIFFHANGER OUTRO + BINARY VOTE + YOUTUBE END SCREEN (23210..23360) */}
      <Sequence from={PART1_OUTRO_FROM} durationInFrames={PART1_OUTRO_FRAMES}>
        <Part1CliffhangerOutro durationInFrames={PART1_OUTRO_FRAMES} />
      </Sequence>
    </AbsoluteFill>
  );
};
