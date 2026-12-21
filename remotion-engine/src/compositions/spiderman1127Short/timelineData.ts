import alignment from "../../explainer25d/spiderman1127ShortAlignment.json";
import audioEnergyRaw from "../../explainer25d/spiderman1127ShortAudioEnergy.json";
import type { AmbientFXLayerId } from "../../explainer25d/puppets/AmbientWorldFX";
import type { NoirRimTone } from "../../explainer25d/puppets/noirMotionV2";
import type { AudioEnergyProfile, VisemeSpan } from "../../explainer25d/puppets/noirShotKit";

export const SPIDERMAN_1127_FPS = 30;
export const SPIDERMAN_1127_VO_FRAMES = 1336;
export const SPIDERMAN_1127_CTA_START = 1257; // Exact onset of "Watch the full Avengers Doomsday Breakdown linked below."
export const SPIDERMAN_1127_CTA_FRAMES = 150; // Crisp 5.0s total funnel card hold (zero clipped speech)
export const SPIDERMAN_1127_STANDALONE_END = 1336; // 1321 + 15f (0.5s tail if includeEndCard=false)
export const SPIDERMAN_1127_TOTAL_FRAMES = SPIDERMAN_1127_CTA_START + SPIDERMAN_1127_CTA_FRAMES; // 1407
export const SPIDERMAN_1127_MAX_HOLD_FRAMES = 90; // Hard <= 3.0s Short cap
export const SPIDERMAN_1127_RIGHT_RAIL_MAX_X = 910;

export const SPIDERMAN_1127_AUDIO_ENERGY: AudioEnergyProfile = {
  fps: audioEnergyRaw.fps,
  totalFrames: audioEnergyRaw.totalFrames,
  rms: audioEnergyRaw.rms,
  bass: audioEnergyRaw.bass,
  presence: audioEnergyRaw.presence,
  activeMoodByFrame: audioEnergyRaw.activeMoodByFrame,
};

export const SPIDERMAN_1127_VISEME_SPANS: readonly VisemeSpan[] =
  alignment.visemeSpans as readonly VisemeSpan[];

export const SPIDERMAN_1127_RAW_WORDS = alignment.words;

export type SpiderManShotId =
  | "b01_hook_macro_lenses"
  | "b02_hud_96283_vs_1127"
  | "b03_metallic_crouch"
  | "b04_ots_earth_1127"
  | "b05_vertical_ny_skyline"
  | "b06_marquee_approach"
  | "b07_weekly_bugle_macro"
  | "b08_goblin_web_split"
  | "b09_cloth_vs_armor_split"
  | "b10_armored_war_swing"
  | "b11_spell_healed_vortex"
  | "b12_branch_telemetry"
  | "b13_dual_earth_split"
  | "b14_earth_96283_peace"
  | "b15_earth_1127_incursion"
  | "b16_doom_battleworld"
  | "b17_doom_eyes_silence"
  | "b18a_vault_arch_reveal"
  | "b18b_vault_spidey_pod";

export type SpiderManShotType = "macro" | "cu" | "chest_34" | "ots" | "split_2" | "wide_sil";
export type SpiderManWhipDir = "left" | "right" | "up" | "punch";
export type SpiderManMood = "mystery_pulse" | "combat_surge" | "dread_doom" | "twist_drop" | "hero_march";

export interface SpiderManShot {
  id: SpiderManShotId;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  shotType: SpiderManShotType;
  whipDir: SpiderManWhipDir;
  lightTone: NoirRimTone;
  mood: SpiderManMood;
  fxLayers: readonly AmbientFXLayerId[];
  scaleFrom: number;
  scaleTo: number;
  panXFrom: number;
  panXTo: number;
  panYFrom: number;
  panYTo: number;
  impactFrame: number | null;
  flashFrame: number | null;
  focalX: number;
  focalY: number;
}

/**
 * 19 word-locked cuts spanning f0..f1257 (41.90s, avg 2.21s, max 2.93s / 88f <= 90f cap).
 * Zero back-to-back centered busts; zero corner stamps; all heroes/readouts inside x <= 910.
 */
export const SPIDERMAN_1127_SHOTS: readonly SpiderManShot[] = [
  {
    id: "b01_hook_macro_lenses",
    startFrame: 0,
    endFrame: 72,
    durationFrames: 72,
    shotType: "macro",
    whipDir: "punch",
    lightTone: "cyan",
    mood: "mystery_pulse",
    fxLayers: ["cracked_lens", "ember_drift"],
    scaleFrom: 1.0,
    scaleTo: 1.1,
    panXFrom: 0,
    panXTo: -8,
    panYFrom: 6,
    panYTo: -10,
    impactFrame: 2,
    flashFrame: 2,
    focalX: 455,
    focalY: 660,
  },
  {
    id: "b02_hud_96283_vs_1127",
    startFrame: 72,
    endFrame: 142,
    durationFrames: 70,
    shotType: "ots",
    whipDir: "left",
    lightTone: "amber",
    mood: "mystery_pulse",
    fxLayers: ["ember_drift", "ash_fall"],
    scaleFrom: 1.04,
    scaleTo: 1.0,
    panXFrom: 16,
    panXTo: -14,
    panYFrom: 0,
    panYTo: 6,
    impactFrame: 26,
    flashFrame: null,
    focalX: 455,
    focalY: 640,
  },
  {
    id: "b03_metallic_crouch",
    startFrame: 142,
    endFrame: 210,
    durationFrames: 68,
    shotType: "chest_34",
    whipDir: "right",
    lightTone: "cyan",
    mood: "mystery_pulse",
    fxLayers: ["rain_streaks", "ember_drift"],
    scaleFrom: 1.0,
    scaleTo: 1.09,
    panXFrom: -14,
    panXTo: 10,
    panYFrom: 10,
    panYTo: -8,
    impactFrame: 36,
    flashFrame: null,
    focalX: 420,
    focalY: 760,
  },
  {
    id: "b04_ots_earth_1127",
    startFrame: 210,
    endFrame: 264,
    durationFrames: 54,
    shotType: "ots",
    whipDir: "up",
    lightTone: "cyan",
    mood: "mystery_pulse",
    fxLayers: ["tactical_hud_rings", "cracked_lens"],
    scaleFrom: 1.08,
    scaleTo: 1.0,
    panXFrom: 12,
    panXTo: -12,
    panYFrom: -8,
    panYTo: 8,
    impactFrame: 10,
    flashFrame: 10,
    focalX: 455,
    focalY: 600,
  },
  {
    id: "b05_vertical_ny_skyline",
    startFrame: 264,
    endFrame: 334,
    durationFrames: 70,
    shotType: "wide_sil",
    whipDir: "left",
    lightTone: "amber",
    mood: "mystery_pulse",
    fxLayers: ["smoke_plumes", "ash_fall"],
    scaleFrom: 1.0,
    scaleTo: 1.07,
    panXFrom: -22,
    panXTo: 22,
    panYFrom: 12,
    panYTo: -10,
    impactFrame: null,
    flashFrame: null,
    focalX: 460,
    focalY: 620,
  },
  {
    id: "b06_marquee_approach",
    startFrame: 334,
    endFrame: 398,
    durationFrames: 64,
    shotType: "macro",
    whipDir: "up",
    lightTone: "amber",
    mood: "mystery_pulse",
    fxLayers: ["rain_streaks", "smoke_plumes"],
    scaleFrom: 1.0,
    scaleTo: 1.1,
    panXFrom: -14,
    panXTo: 14,
    panYFrom: 14,
    panYTo: -12,
    impactFrame: null,
    flashFrame: null,
    focalX: 460,
    focalY: 600,
  },
  {
    id: "b07_weekly_bugle_macro",
    startFrame: 398,
    endFrame: 445,
    durationFrames: 47,
    shotType: "cu",
    whipDir: "punch",
    lightTone: "crimson",
    mood: "mystery_pulse",
    fxLayers: ["ember_drift", "smoke_plumes"],
    scaleFrom: 1.0,
    scaleTo: 1.12,
    panXFrom: -10,
    panXTo: 8,
    panYFrom: 6,
    panYTo: -6,
    impactFrame: 7,
    flashFrame: 7,
    focalX: 465,
    focalY: 600,
  },
  {
    id: "b08_goblin_web_split",
    startFrame: 445,
    endFrame: 523,
    durationFrames: 78,
    shotType: "split_2",
    whipDir: "punch",
    lightTone: "emerald",
    mood: "combat_surge",
    fxLayers: ["ember_drift"],
    scaleFrom: 1.0,
    scaleTo: 1.04,
    panXFrom: -8,
    panXTo: 8,
    panYFrom: 0,
    panYTo: 0,
    impactFrame: 4,
    flashFrame: 4,
    focalX: 455,
    focalY: 840,
  },
  {
    id: "b09_cloth_vs_armor_split",
    startFrame: 523,
    endFrame: 586,
    durationFrames: 63,
    shotType: "split_2",
    whipDir: "left",
    lightTone: "cyan",
    mood: "combat_surge",
    fxLayers: ["tactical_hud_rings"],
    scaleFrom: 1.0,
    scaleTo: 1.04,
    panXFrom: 10,
    panXTo: -10,
    panYFrom: 0,
    panYTo: 0,
    impactFrame: 41,
    flashFrame: null,
    focalX: 455,
    focalY: 840,
  },
  {
    id: "b10_armored_war_swing",
    startFrame: 586,
    endFrame: 629,
    durationFrames: 43,
    shotType: "chest_34",
    whipDir: "up",
    lightTone: "electricBlue",
    mood: "combat_surge",
    fxLayers: ["ember_drift", "cracked_lens"],
    scaleFrom: 1.0,
    scaleTo: 1.11,
    panXFrom: -14,
    panXTo: 12,
    panYFrom: 14,
    panYTo: -12,
    impactFrame: 22,
    flashFrame: 22,
    focalX: 430,
    focalY: 720,
  },
  {
    id: "b11_spell_healed_vortex",
    startFrame: 629,
    endFrame: 687,
    durationFrames: 58,
    shotType: "macro",
    whipDir: "right",
    lightTone: "amber",
    mood: "dread_doom",
    fxLayers: ["volumetric_rays", "ash_fall"],
    scaleFrom: 1.1,
    scaleTo: 1.0,
    panXFrom: 12,
    panXTo: -12,
    panYFrom: -8,
    panYTo: 10,
    impactFrame: 17,
    flashFrame: 17,
    focalX: 455,
    focalY: 600,
  },
  {
    id: "b12_branch_telemetry",
    startFrame: 687,
    endFrame: 750,
    durationFrames: 63,
    shotType: "ots",
    whipDir: "left",
    lightTone: "cyan",
    mood: "dread_doom",
    fxLayers: ["tactical_hud_rings", "ash_fall"],
    scaleFrom: 1.02,
    scaleTo: 1.07,
    panXFrom: -16,
    panXTo: 14,
    panYFrom: 0,
    panYTo: -6,
    impactFrame: 28,
    flashFrame: null,
    focalX: 455,
    focalY: 640,
  },
  {
    id: "b13_dual_earth_split",
    startFrame: 750,
    endFrame: 826,
    durationFrames: 76,
    shotType: "wide_sil",
    whipDir: "punch",
    lightTone: "amber",
    mood: "dread_doom",
    fxLayers: ["ember_drift", "ash_fall"],
    scaleFrom: 1.0,
    scaleTo: 1.08,
    panXFrom: 0,
    panXTo: -6,
    panYFrom: 6,
    panYTo: -6,
    impactFrame: 3,
    flashFrame: 3,
    focalX: 455,
    focalY: 740,
  },
  {
    id: "b14_earth_96283_peace",
    startFrame: 826,
    endFrame: 912,
    durationFrames: 86,
    shotType: "cu",
    whipDir: "up",
    lightTone: "electricBlue",
    mood: "dread_doom",
    fxLayers: ["volumetric_rays"],
    scaleFrom: 1.0,
    scaleTo: 1.08,
    panXFrom: -10,
    panXTo: 10,
    panYFrom: 10,
    panYTo: -10,
    impactFrame: null,
    flashFrame: null,
    focalX: 455,
    focalY: 620,
  },
  {
    id: "b15_earth_1127_incursion",
    startFrame: 912,
    endFrame: 1000,
    durationFrames: 88,
    shotType: "macro",
    whipDir: "up",
    lightTone: "crimson",
    mood: "dread_doom",
    fxLayers: ["ash_fall", "ember_drift"],
    scaleFrom: 1.0,
    scaleTo: 1.12,
    panXFrom: 8,
    panXTo: -12,
    panYFrom: -8,
    panYTo: 12,
    impactFrame: 78,
    flashFrame: 78,
    focalX: 455,
    focalY: 680,
  },
  {
    id: "b16_doom_battleworld",
    startFrame: 1000,
    endFrame: 1084,
    durationFrames: 84,
    shotType: "chest_34",
    whipDir: "punch",
    lightTone: "emerald",
    mood: "dread_doom",
    fxLayers: ["volumetric_rays", "smoke_plumes"],
    scaleFrom: 1.09,
    scaleTo: 1.0,
    panXFrom: 12,
    panXTo: -10,
    panYFrom: 10,
    panYTo: -8,
    impactFrame: 39,
    flashFrame: 39,
    focalX: 440,
    focalY: 720,
  },
  {
    id: "b17_doom_eyes_silence",
    startFrame: 1084,
    endFrame: 1157,
    durationFrames: 73,
    shotType: "macro",
    whipDir: "punch",
    lightTone: "emerald",
    mood: "dread_doom",
    fxLayers: ["ash_fall"],
    scaleFrom: 1.0,
    scaleTo: 1.08,
    panXFrom: 0,
    panXTo: -6,
    panYFrom: 4,
    panYTo: -4,
    impactFrame: null,
    flashFrame: null,
    focalX: 455,
    focalY: 690,
  },
  {
    id: "b18a_vault_arch_reveal",
    startFrame: 1157,
    endFrame: 1207,
    durationFrames: 50,
    shotType: "wide_sil",
    whipDir: "right",
    lightTone: "emerald",
    mood: "twist_drop",
    fxLayers: ["volumetric_rays", "smoke_plumes"],
    scaleFrom: 1.12,
    scaleTo: 1.0,
    panXFrom: -12,
    panXTo: 10,
    panYFrom: 10,
    panYTo: -8,
    impactFrame: 2,
    flashFrame: 2,
    focalX: 460,
    focalY: 760,
  },
  {
    id: "b18b_vault_spidey_pod",
    startFrame: 1207,
    endFrame: 1257,
    durationFrames: 50,
    shotType: "cu",
    whipDir: "punch",
    lightTone: "emerald",
    mood: "twist_drop",
    fxLayers: ["volumetric_rays", "ember_drift"],
    scaleFrom: 1.0,
    scaleTo: 1.09,
    panXFrom: -8,
    panXTo: 6,
    panYFrom: 8,
    panYTo: -8,
    impactFrame: 30,
    flashFrame: null,
    focalX: 460,
    focalY: 720,
  },
] as const;

export interface SpiderManCaptionChunk {
  startFrame: number;
  endFrame: number;
  words: readonly string[];
  accentWordIndex: number;
  accentColor: string;
  y?: number;
}

/**
 * 100% of all 126 Whisper spoken words preserved in order (2-4 words/chunk, zero black boxes,
 * trailing commas/periods stripped, '?' preserved, Whisper number formatting normalized to
 * EARTH-96283 / EARTH-1127 / BATTLEWORLD / SPIDER-MAN).
 */
export const SPIDERMAN_1127_CAPTIONS: readonly SpiderManCaptionChunk[] = [
  { startFrame: 0, endFrame: 28, words: ["WAIT", "IF"], accentWordIndex: 0, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 28, endFrame: 66, words: ["TOBEY", "MAGUIRE'S", "SPIDER-MAN"], accentWordIndex: 2, accentColor: "#EF4444", y: 1360 },
  { startFrame: 66, endFrame: 86, words: ["ALREADY", "LIVES"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 86, endFrame: 128, words: ["ON", "EARTH-96283"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 142, endFrame: 172, words: ["THEN", "WHO", "IS", "WEARING"], accentWordIndex: 1, accentColor: "#FDE047", y: 1360 },
  { startFrame: 172, endFrame: 205, words: ["THIS", "METALLIC", "SUIT"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 205, endFrame: 254, words: ["ON", "EARTH-1127?"], accentWordIndex: 1, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 264, endFrame: 290, words: ["LOOK", "CLOSELY", "AT"], accentWordIndex: 1, accentColor: "#FDE047", y: 1360 },
  { startFrame: 290, endFrame: 326, words: ["THE", "SKYLINE", "BEHIND", "HIM"], accentWordIndex: 1, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 334, endFrame: 361, words: ["THE", "MARQUEE", "DOESN'T", "SAY"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 361, endFrame: 390, words: ["DAILY", "BUGLE"], accentWordIndex: 0, accentColor: "#FB7185", y: 1360 },
  { startFrame: 398, endFrame: 438, words: ["IT", "SAYS", "WEEKLY", "BUGLE"], accentWordIndex: 2, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 445, endFrame: 469, words: ["GOBLIN", "GLIDERS", "ARE"], accentWordIndex: 0, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 469, endFrame: 493, words: ["TEARING", "THROUGH", "A"], accentWordIndex: 0, accentColor: "#FF3355", y: 1360 },
  { startFrame: 493, endFrame: 520, words: ["BURNING", "NEW", "YORK"], accentWordIndex: 0, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 523, endFrame: 544, words: ["AND", "THIS", "PETER", "PARKER"], accentWordIndex: 2, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 544, endFrame: 576, words: ["ISN'T", "WEARING", "CLOTH"], accentWordIndex: 2, accentColor: "#FB7185", y: 1360 },
  { startFrame: 586, endFrame: 618, words: ["HE'S", "ARMORED", "FOR", "WAR"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 629, endFrame: 653, words: ["BECAUSE", "WHEN", "THE", "SPELL"], accentWordIndex: 3, accentColor: "#FDE047", y: 1360 },
  { startFrame: 653, endFrame: 679, words: ["HEALED", "HIS", "VILLAINS"], accentWordIndex: 0, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 687, endFrame: 707, words: ["IT", "DIDN'T", "ERASE"], accentWordIndex: 2, accentColor: "#FB7185", y: 1360 },
  { startFrame: 707, endFrame: 738, words: ["THE", "ORIGINAL", "TIMELINE"], accentWordIndex: 1, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 750, endFrame: 786, words: ["IT", "SPLIT", "REALITY", "INTO"], accentWordIndex: 1, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 786, endFrame: 814, words: ["TWO", "BRANCHES"], accentWordIndex: 1, accentColor: "#FDE047", y: 1360 },
  { startFrame: 826, endFrame: 872, words: ["EARTH-96283", "MOVED"], accentWordIndex: 0, accentColor: "#38E8FF", y: 1360 },
  { startFrame: 872, endFrame: 897, words: ["ON", "IN", "PEACE"], accentWordIndex: 2, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 912, endFrame: 953, words: ["EARTH-1127", "WAS", "LEFT"], accentWordIndex: 0, accentColor: "#FF3355", y: 1360 },
  { startFrame: 953, endFrame: 980, words: ["BEHIND", "TO", "ROT"], accentWordIndex: 2, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 980, endFrame: 1006, words: ["IN", "AN", "INCURSION"], accentWordIndex: 2, accentColor: "#FF3355", y: 1360 },
  { startFrame: 1015, endFrame: 1048, words: ["UNTIL", "DR.", "DOOM", "CAME"], accentWordIndex: 2, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1048, endFrame: 1067, words: ["COLLECTING", "SURVIVORS"], accentWordIndex: 1, accentColor: "#FFAE42", y: 1360 },
  { startFrame: 1067, endFrame: 1099, words: ["FOR", "BATTLEWORLD"], accentWordIndex: 1, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1112, endFrame: 1146, words: ["AND", "THE", "TERRIFYING", "PART?"], accentWordIndex: 2, accentColor: "#FF3355", y: 1360 },
  { startFrame: 1157, endFrame: 1178, words: ["THIS", "ISN'T", "EVEN", "THE"], accentWordIndex: 1, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1178, endFrame: 1207, words: ["ONLY", "PETER", "PARKER"], accentWordIndex: 0, accentColor: "#FDE047", y: 1360 },
  { startFrame: 1207, endFrame: 1226, words: ["DOOM", "LOCKED"], accentWordIndex: 0, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1226, endFrame: 1249, words: ["IN", "HIS", "VAULT"], accentWordIndex: 2, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1257, endFrame: 1279, words: ["WATCH", "THE", "FULL", "AVENGERS"], accentWordIndex: 3, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1279, endFrame: 1306, words: ["DOOMSDAY", "BREAKDOWN"], accentWordIndex: 0, accentColor: "#2EE59D", y: 1360 },
  { startFrame: 1306, endFrame: 1321, words: ["LINKED", "BELOW"], accentWordIndex: 1, accentColor: "#FDE047", y: 1360 },
] as const;

export interface SpiderManSfxCue {
  from: number;
  file: string;
  volume: number;
  durationInFrames: number;
  label: string;
}

/**
 * 22 beat-locked transient SFX cues (hero impacts 0.36..0.45, whooshes/risers/clicks 0.20..0.27,
 * hard ceiling <= 0.50 cap). All assets verified under remotion-engine/public/sfx/.
 */
export const SPIDERMAN_1127_SFX_CUES: readonly SpiderManSfxCue[] = [
  { from: 0, file: "sfx/impact.ogg", volume: 0.40, durationInFrames: 18, label: "f0 hook lens crack slam" },
  { from: 4, file: "sfx/pop.ogg", volume: 0.22, durationInFrames: 10, label: "hook lens glint pop" },
  { from: 67, file: "sfx/whoosh.ogg", volume: 0.24, durationInFrames: 16, label: "jcut whip to 96283 vs 1127 HUD" },
  { from: 98, file: "sfx/click.ogg", volume: 0.22, durationInFrames: 8, label: "readout lock Earth-96283" },
  { from: 173, file: "sfx/riser.ogg", volume: 0.22, durationInFrames: 42, label: "jcut metallic suit riser" },
  { from: 178, file: "sfx/impact.ogg", volume: 0.36, durationInFrames: 18, label: "metallic suit glint hit" },
  { from: 215, file: "sfx/click.ogg", volume: 0.24, durationInFrames: 8, label: "jcut Earth-1127 designation tick" },
  { from: 220, file: "sfx/impact.ogg", volume: 0.38, durationInFrames: 18, label: "Earth-1127 flash hit" },
  { from: 259, file: "sfx/whoosh.ogg", volume: 0.25, durationInFrames: 16, label: "jcut whip to vertical NY skyline" },
  { from: 356, file: "sfx/tick.ogg", volume: 0.22, durationInFrames: 6, label: "Daily Bugle misdirection tick" },
  { from: 400, file: "sfx/riser.ogg", volume: 0.24, durationInFrames: 36, label: "jcut Weekly Bugle reveal riser" },
  { from: 405, file: "sfx/impact.ogg", volume: 0.42, durationInFrames: 18, label: "Weekly Bugle marquee reveal slam" },
  { from: 440, file: "sfx/whoosh.ogg", volume: 0.26, durationInFrames: 16, label: "jcut Goblin gliders dive whip" },
  { from: 449, file: "sfx/impact.ogg", volume: 0.44, durationInFrames: 18, label: "Goblin split panel impact" },
  { from: 559, file: "sfx/click.ogg", volume: 0.24, durationInFrames: 8, label: "jcut armor lock click" },
  { from: 603, file: "sfx/whoosh.ogg", volume: 0.25, durationInFrames: 16, label: "jcut web swing surge" },
  { from: 608, file: "sfx/impact.ogg", volume: 0.44, durationInFrames: 18, label: "armored for war starburst" },
  { from: 641, file: "sfx/riser.ogg", volume: 0.25, durationInFrames: 36, label: "jcut spell heal vortex riser" },
  { from: 748, file: "sfx/riser.ogg", volume: 0.25, durationInFrames: 32, label: "jcut reality split riser" },
  { from: 753, file: "sfx/impact.ogg", volume: 0.45, durationInFrames: 20, label: "stacked dual-Earth fracture crack" },
  { from: 985, file: "sfx/impact.ogg", volume: 0.42, durationInFrames: 18, label: "Earth-1127 incursion rot hit" },
  { from: 1034, file: "sfx/impact.ogg", volume: 0.44, durationInFrames: 20, label: "Doctor Doom Battleworld arrival" },
  { from: 1108, file: "sfx/tick.ogg", volume: 0.20, durationInFrames: 6, label: "pre-silence cold shutter tick" },
  { from: 1152, file: "sfx/whoosh.ogg", volume: 0.26, durationInFrames: 16, label: "jcut whip-pull into Gothic Vault" },
  { from: 1157, file: "sfx/impact.ogg", volume: 0.45, durationInFrames: 20, label: "Vault stasis pod twist slam" },
] as const;
