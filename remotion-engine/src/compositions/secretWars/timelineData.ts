import {interpolate} from 'remotion';
import alignment from '../../explainer25d/secretWarsAlignment.json';

export const SECRET_WARS_TOTAL_FRAMES = alignment.totalFrames30fps; // 41472
export const SECRET_WARS_PART1_TOTAL_FRAMES = 23360;
export const SECRET_WARS_PART2_TOTAL_FRAMES = 17760;

export const PART1_REMOVED_BEAT19_START = 17418;
export const PART1_SHIFT_START = 18916;
export const PART1_SHIFT_FRAMES = 1498;
export const PART2_SHIFT_START = 24708;
export const PART2_SHIFT_FRAMES = 23712;

export const PART2_RECAP_FRAMES = 936;
export const PART2_TITLE_SLAM_FROM = 936;
export const PART2_TITLE_SLAM_FRAMES = 60;
export const PART1_OUTRO_FROM = 23210;
export const PART1_OUTRO_FRAMES = 150;

export const formatCountdown = (startMinutes: number, endMinutes: number, progress: number): string => {
  const totalSec = Math.max(0, Math.round(interpolate(progress, [0, 1], [startMinutes * 60, endMinutes * 60])));
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

export interface SfxCueSpec {
  from: number;
  durationInFrames: number;
  file: string;
  volume: number;
}

export const SFX_CUES: readonly SfxCueSpec[] = [
  {from: 415, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.34},
  {from: 886, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.30},
  {from: 1316, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.28},
  {from: 2023, durationInFrames: 60, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.32},
  {from: 2202, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg', volume: 0.35},
  {from: 2623, durationInFrames: 150, file: 'audio/secret_wars/sfx/riser/fs-396161-scary-hits-risers-001.ogg', volume: 0.26},
  {from: 3286, durationInFrames: 60, file: 'audio/secret_wars/sfx/transition/fs-856168-cyberpunk-glitch-hologram-tran.ogg', volume: 0.30},
  {from: 5058, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.30},
  {from: 5187, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg', volume: 0.36},
  {from: 6069, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.22},
  {from: 6260, durationInFrames: 55, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.28},
  {from: 6719, durationInFrames: 60, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.30},
  {from: 7260, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.22},
  {from: 7838, durationInFrames: 120, file: 'audio/secret_wars/sfx/riser/fs-464250-echo-chromatic-riser-wav.ogg', volume: 0.26},
  {from: 8564, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_heartbeat_thump.wav', volume: 0.34},
  {from: 9562, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-347561-micheal-bay-hit.ogg', volume: 0.38},
  {from: 10567, durationInFrames: 45, file: 'audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg', volume: 0.34},
  {from: 11729, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.32},
  {from: 12469, durationInFrames: 60, file: 'audio/secret_wars/sfx/transition/fs-856168-cyberpunk-glitch-hologram-tran.ogg', volume: 0.28},
  {from: 13660, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.34},
  {from: 15538, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg', volume: 0.35},
  {from: 17054, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.32},
  {from: 17418, durationInFrames: 40, file: 'audio/secret_wars/sfx/glitch/kenney-interface-glitch-002.ogg', volume: 0.34},
  {from: 18732, durationInFrames: 40, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.26},
  {from: 18916, durationInFrames: 60, file: 'audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg', volume: 0.36},
  {from: 20261, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.32},
  {from: 21362, durationInFrames: 75, file: 'audio/secret_wars/sfx/riser/fs-685256-riser-sound-effect-short-wav.ogg', volume: 0.30},
  {from: 22770, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg', volume: 0.38},
  {from: 23772, durationInFrames: 75, file: 'audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg', volume: 0.36},
  {from: 24708, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.28},
  {from: 25250, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.22},
  {from: 26687, durationInFrames: 110, file: 'audio/secret_wars/sfx/impact/fs-347561-micheal-bay-hit.ogg', volume: 0.38},
  {from: 26989, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.32},
  {from: 27726, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.34},
  {from: 28544, durationInFrames: 70, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.34},
  {from: 31655, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_heartbeat_thump.wav', volume: 0.32},
  {from: 32694, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.32},
  {from: 33389, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.30},
  {from: 33646, durationInFrames: 55, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.35},
  {from: 34611, durationInFrames: 55, file: 'audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg', volume: 0.38},
  {from: 34855, durationInFrames: 75, file: 'audio/secret_wars/sfx/riser/fs-685256-riser-sound-effect-short-wav.ogg', volume: 0.28},
  {from: 36265, durationInFrames: 85, file: 'audio/secret_wars/sfx/riser/fs-174363-rewind.ogg', volume: 0.32},
  {from: 38084, durationInFrames: 75, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.35},
  {from: 38805, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.30},
  {from: 39489, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.26},
  {from: 40206, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.30},
];

export const PART1_SFX_CUES: readonly SfxCueSpec[] = [
  ...SFX_CUES.filter((cue) => cue.from < PART1_REMOVED_BEAT19_START),
  ...SFX_CUES.filter((cue) => cue.from >= PART1_SHIFT_START && cue.from < PART2_SHIFT_START).map((cue) => ({
    ...cue,
    from: cue.from - PART1_SHIFT_FRAMES,
  })),
];

export const PART2_SFX_CUES: readonly SfxCueSpec[] = [
  {
    from: PART2_TITLE_SLAM_FROM,
    durationInFrames: 90,
    file: 'audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg',
    volume: 0.35,
  },
  ...SFX_CUES.filter((cue) => cue.from >= PART2_SHIFT_START).map((cue) => ({
    ...cue,
    from: cue.from - PART2_SHIFT_FRAMES,
  })),
];

export interface BeatTimingSpec {
  id: string;
  from: number;
  durationInFrames: number;
}

export const ACTS_0_TO_3_TIMINGS: readonly BeatTimingSpec[] = [
  {id: 'Shot01DoomMacro', from: 0, durationInFrames: 88},
  {id: 'Shot02BloodSky', from: 88, durationInFrames: 97},
  {id: 'Shot03EarthReveal', from: 185, durationInFrames: 130},
  {id: 'Shot04ClockFracture', from: 315, durationInFrames: 110},
  {id: 'Shot05CosmicCollision', from: 425, durationInFrames: 140},
  {id: 'Shot06TactileTrigger', from: 565, durationInFrames: 175},
  {id: 'Shot07BinarySplit', from: 740, durationInFrames: 160},
  {id: 'Beat02TriggerChoice', from: 900, durationInFrames: 416},
  {id: 'Beat03Flashforward', from: 1316, durationInFrames: 707},
  {id: 'Beat04BinaryTitleCard', from: 2023, durationInFrames: 179},
  {id: 'Beat05WakandaMorning', from: 2202, durationInFrames: 1084},
  {id: 'Beat06IlluminatiIncursion', from: 3286, durationInFrames: 1524},
  {id: 'Beat07GauntletShatter', from: 4810, durationInFrames: 1259},
  {id: 'Beat08StrangeWipesCap', from: 6069, durationInFrames: 650},
  {id: 'Beat09DeadEarths', from: 6719, durationInFrames: 541},
  {id: 'Beat10GreatSociety', from: 7260, durationInFrames: 1304},
  {id: 'Beat11TChallaFreezes', from: 8564, durationInFrames: 692},
  {id: 'Beat12NamorPresses', from: 9256, durationInFrames: 951},
  {id: 'Beat13CabalReleased', from: 10207, durationInFrames: 1051},
  {id: 'Beat14DoomAsksQuestion', from: 11258, durationInFrames: 471},
  {id: 'Beat15LatveriaShard', from: 11729, durationInFrames: 740},
  {id: 'Beat16MoleculeManOrigin', from: 12469, durationInFrames: 1191},
  {id: 'Beat17BeyondersBomb', from: 13660, durationInFrames: 1878},
  {id: 'Beat18RabumAlal22Worlds', from: 15538, durationInFrames: 1880},
];

export const BEAT_19_TIMING: BeatTimingSpec = {
  id: 'Beat19FreezeVote',
  from: 17418,
  durationInFrames: 1498,
};

export const BEATS_20_TO_27_TIMINGS: readonly BeatTimingSpec[] = [
  {id: 'Beat20FinalIncursionSky', from: 18916, durationInFrames: 633},
  {id: 'Beat21TheMakerInvasion', from: 19549, durationInFrames: 712},
  {id: 'Beat22SteveVsTony', from: 20261, durationInFrames: 769},
  {id: 'Beat23LifeRaftIntro', from: 21030, durationInFrames: 332},
  {id: 'Beat24LifeRaftCrew', from: 21362, durationInFrames: 1066},
  {id: 'Beat25ShockwaveTearsHull', from: 22428, durationInFrames: 749},
  {id: 'Beat26ReedMissesByInches', from: 23177, durationInFrames: 595},
  {id: 'Beat27WhiteoutZeroUniverses', from: 23772, durationInFrames: 936},
];

export const ACTS_6_TO_9_TIMINGS: readonly BeatTimingSpec[] = [
  {id: 'Beat28StrangeJoinsDoom', from: 24708, durationInFrames: 542},
  {id: 'Beat29ThreeMortalsVsBeyonders', from: 25250, durationInFrames: 1437},
  {id: 'Beat30DoomDetonatesBomb', from: 26687, durationInFrames: 531},
  {id: 'Beat31StrangeBlinks', from: 27218, durationInFrames: 508},
  {id: 'Beat32DoomClaimsGodhood', from: 27726, durationInFrames: 818},
  {id: 'Beat33BattleworldPatchwork', from: 28544, durationInFrames: 726},
  {id: 'Beat34ShieldWall', from: 29270, durationInFrames: 1025},
  {id: 'Beat35CastleDoomThrone', from: 30295, durationInFrames: 1360},
  {id: 'Beat36SubterraneanCellar', from: 31655, durationInFrames: 1039},
  {id: 'Beat37LifeRaftOpens', from: 32694, durationInFrames: 695},
  {id: 'Beat38StrangeBetrayal', from: 33389, durationInFrames: 1070},
  {id: 'Beat39DoomKillsThanos', from: 34459, durationInFrames: 396},
  {id: 'Beat40BlackPantherGauntlet', from: 34855, durationInFrames: 828},
  {id: 'Beat41CheeseburgerKindness', from: 35683, durationInFrames: 582},
  {id: 'Beat42OmnipotenceStrippedAndConfession', from: 36265, durationInFrames: 1819},
  {id: 'Beat43MultiverseReborn', from: 38084, durationInFrames: 669},
  {id: 'Beat44HealedVictorBalcony', from: 38753, durationInFrames: 736},
  {id: 'Beat45ThreePillarsMCU', from: 39489, durationInFrames: 717},
  {id: 'Beat46FullCircleVerdict', from: 40206, durationInFrames: 1146},
  {id: 'WatchNextEndScreen', from: 41352, durationInFrames: 120},
];
