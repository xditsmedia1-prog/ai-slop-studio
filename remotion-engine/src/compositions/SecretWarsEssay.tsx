import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile} from 'remotion';
import {WatchNextEndScreen} from '../explainer25d/SecretWarsHUD';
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
  Beat19FreezeVote,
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
import {SECRET_WARS_TOTAL_FRAMES, SFX_CUES} from './secretWars/timelineData';

export {SECRET_WARS_TOTAL_FRAMES};

export const SecretWarsEssay: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#07090E'}}>
      {/* Mastered Narration Track (-14.1 LUFS / -1.1 dBTP) */}
      <Audio src={staticFile('audio/secret_wars/secret_wars_master_vo.wav')} volume={1.0} />

      {/* Dynamic BGM Bed with Two Dramatic Silence Drops + Outro Swell */}
      <Audio
        src={staticFile('audio/secret_wars/secret_wars_bgm.wav')}
        volume={(f) => {
          const introGain = interpolate(f, [0, 45], [0, 0.145], {extrapolateRight: 'clamp'});
          const drop1 = interpolate(f, [23700, 23730, 23785, 23830], [1, 0.1, 0.1, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const drop2 = interpolate(f, [37985, 38005, 38068, 38110], [1, 0.06, 0.06, 1.14], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const outroGain =
            f >= 41352
              ? interpolate(f, [41352, 41425, 41472], [0.165, 0.21, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
          if (f >= 41352) return outroGain;
          return introGain * drop1 * drop2;
        }}
      />

      {/* Word-Locked SFX Layer */}
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`sfx-${idx}-${cue.from}`} from={cue.from} durationInFrames={cue.durationInFrames}>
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

      {/* ACT 4: FREEZE VOTE & FINAL INCURSION (17418..21362) */}
      <Sequence from={17418} durationInFrames={1498}><Beat19FreezeVote durationInFrames={1498} /></Sequence>
      <Sequence from={18916} durationInFrames={633}><Beat20FinalIncursionSky durationInFrames={633} /></Sequence>
      <Sequence from={19549} durationInFrames={712}><Beat21TheMakerInvasion durationInFrames={712} /></Sequence>
      <Sequence from={20261} durationInFrames={769}><Beat22SteveVsTony durationInFrames={769} /></Sequence>
      <Sequence from={21030} durationInFrames={332}><Beat23LifeRaftIntro durationInFrames={332} /></Sequence>

      {/* ACT 5: LIFE RAFT COLLAPSE (21362..24708) */}
      <Sequence from={21362} durationInFrames={1066}><Beat24LifeRaftCrew durationInFrames={1066} /></Sequence>
      <Sequence from={22428} durationInFrames={749}><Beat25ShockwaveTearsHull durationInFrames={749} /></Sequence>
      <Sequence from={23177} durationInFrames={595}><Beat26ReedMissesByInches durationInFrames={595} /></Sequence>
      <Sequence from={23772} durationInFrames={936}><Beat27WhiteoutZeroUniverses durationInFrames={936} /></Sequence>

      {/* ACT 6: IVORY VOID & BEYONDERS (24708..28544) */}
      <Sequence from={24708} durationInFrames={542}><Beat28StrangeJoinsDoom durationInFrames={542} /></Sequence>
      <Sequence from={25250} durationInFrames={1437}><Beat29ThreeMortalsVsBeyonders durationInFrames={1437} /></Sequence>
      <Sequence from={26687} durationInFrames={531}><Beat30DoomDetonatesBomb durationInFrames={531} /></Sequence>
      <Sequence from={27218} durationInFrames={508}><Beat31StrangeBlinks durationInFrames={508} /></Sequence>
      <Sequence from={27726} durationInFrames={818}><Beat32DoomClaimsGodhood durationInFrames={818} /></Sequence>

      {/* ACT 7: BATTLEWORLD & CASTLE DOOM (28544..32694) */}
      <Sequence from={28544} durationInFrames={726}><Beat33BattleworldPatchwork durationInFrames={726} /></Sequence>
      <Sequence from={29270} durationInFrames={1025}><Beat34ShieldWall durationInFrames={1025} /></Sequence>
      <Sequence from={30295} durationInFrames={1360}><Beat35CastleDoomThrone durationInFrames={1360} /></Sequence>
      <Sequence from={31655} durationInFrames={1039}><Beat36SubterraneanCellar durationInFrames={1039} /></Sequence>

      {/* ACT 8: CIVIL WAR, THANOS & BRAWL (32694..38084) */}
      <Sequence from={32694} durationInFrames={695}><Beat37LifeRaftOpens durationInFrames={695} /></Sequence>
      <Sequence from={33389} durationInFrames={1070}><Beat38StrangeBetrayal durationInFrames={1070} /></Sequence>
      <Sequence from={34459} durationInFrames={396}><Beat39DoomKillsThanos durationInFrames={396} /></Sequence>
      <Sequence from={34855} durationInFrames={828}><Beat40BlackPantherGauntlet durationInFrames={828} /></Sequence>
      <Sequence from={35683} durationInFrames={582}><Beat41CheeseburgerKindness durationInFrames={582} /></Sequence>
      <Sequence from={36265} durationInFrames={1819}><Beat42OmnipotenceStrippedAndConfession durationInFrames={1819} /></Sequence>

      {/* ACT 9: EPILOGUE & OUTRO (38084..41472) */}
      <Sequence from={38084} durationInFrames={669}><Beat43MultiverseReborn durationInFrames={669} /></Sequence>
      <Sequence from={38753} durationInFrames={736}><Beat44HealedVictorBalcony durationInFrames={736} /></Sequence>
      <Sequence from={39489} durationInFrames={717}><Beat45ThreePillarsMCU durationInFrames={717} /></Sequence>
      <Sequence from={40206} durationInFrames={1146}><Beat46FullCircleVerdict durationInFrames={1146} /></Sequence>
      <Sequence from={41352} durationInFrames={120}><WatchNextEndScreen /></Sequence>
    </AbsoluteFill>
  );
};
