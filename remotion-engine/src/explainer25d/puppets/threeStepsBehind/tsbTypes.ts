import { z } from "zod";
import { DEFAULT_WATERMARK } from "../../../theme/brandConfig";

/* ============================================================================
 * tsbTypes.ts — Shared Types, Strict Zod Schema & Layout Constants
 * "Three Steps Behind" (2-Part Emotional 2D Flat-Vector Puppet Shorts v2.4.0)
 * - External Music Track Mode strictly enforced: bgmEnabled === false
 * - Pure-code SVG + verticalLayoutSpec.ts dead-center x=540 safe column [170..910]
 * ============================================================================ */

export const TSB_FPS = 30;
export const TSB_WIDTH = 1080;
export const TSB_HEIGHT = 1920;

export const tsbShotSchema = z.object({
  id: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  durationFrames: z.number().int().positive(),
});

export const tsbCaptionSchema = z.object({
  text: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  y: z.number().min(1320).max(1410),
  accentWordIndex: z.number().int().nullable().optional(),
  accentColor: z.string().optional(),
});

export const tsbWordSchema = z.object({
  word: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
});

export const tsbSfxCueSchema = z.object({
  src: z.string().min(1),
  frame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(0.42),
  label: z.string().optional(),
});

export const threeStepsBehindPropsSchema = z.object({
  part: z.enum(["p1", "p2"]),
  fps: z.literal(30).default(30),
  width: z.literal(1080).default(1080),
  height: z.literal(1920).default(1920),
  totalFrames: z.number().int().min(600).max(3600),
  durationSec: z.number().positive(),
  audioSrc: z.string().min(1),
  bgmEnabled: z.literal(false).default(false),
  bgmVolume: z.literal(0).default(0),
  watermark: z.string().default(DEFAULT_WATERMARK),
  includeEndCard: z.literal(false).default(false),
  fadeInFrames: z.literal(0).default(0),
  hasSisterClip: z.boolean().optional(),
  shots: z.array(tsbShotSchema).min(30),
  captions: z.array(tsbCaptionSchema).min(20),
  spokenWords: z.array(tsbWordSchema).min(100),
  sfxCues: z.array(tsbSfxCueSchema).min(5),
});

export type TsbShot = z.infer<typeof tsbShotSchema>;
export type TsbCaption = z.infer<typeof tsbCaptionSchema>;
export type TsbWord = z.infer<typeof tsbWordSchema>;
export type TsbSfxCue = z.infer<typeof tsbSfxCueSchema>;
export type ThreeStepsBehindProps = z.infer<typeof threeStepsBehindPropsSchema>;

export type TsbEnvId =
  | "rainy_bus_stop"
  | "sunny_cafe"
  | "photo_booth"
  | "school_hallway"
  | "night_bus_stop"
  | "rain_sprint_street"
  | "airport_terminal";

export type TsbExpression =
  | "neutral"
  | "warm_smile"
  | "happy_squint"
  | "shy_blush"
  | "teasing_grin"
  | "confused"
  | "curious"
  | "shocked"
  | "sad_soft"
  | "crying"
  | "determined"
  | "laugh_tears";

export type TsbAgeStage = "kid10" | "teen16" | "young18";

export type TsbFacing =
  | "front"
  | "threeQuarterLeft"
  | "threeQuarterRight"
  | "profileLeft"
  | "profileRight"
  | "overShoulderBack";

export type TsbPosture =
  | "stand"
  | "seated"
  | "seatedLean"
  | "walkCycle"
  | "runCycle"
  | "runToStop";

export type TsbAirportMode = "exterior_looking_in" | "interior_dry" | "exterior_awning";

export type TsbPaletteMood = {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  wall: string;
  wallShade: string;
  ground: string;
  groundAccent: string;
  lampGlow: string;
  rimLight: string;
  ink: string;
  paperRim: string;
  rainColor: string;
};

export const TSB_PALETTES: Record<TsbEnvId, TsbPaletteMood> = {
  rainy_bus_stop: {
    skyTop: "#415463",
    skyMid: "#5D7484",
    skyBottom: "#8AA1AF",
    wall: "#596973",
    wallShade: "#3B464F",
    ground: "#475159",
    groundAccent: "#63727C",
    lampGlow: "#FFD280",
    rimLight: "#CBE2F0",
    ink: "#241726",
    paperRim: "#F3EDE0",
    rainColor: "#D6ECF7",
  },
  sunny_cafe: {
    skyTop: "#9B6D6A",
    skyMid: "#D89E7A",
    skyBottom: "#F2CCA2",
    wall: "#7C5654",
    wallShade: "#593A3A",
    ground: "#6B4736",
    groundAccent: "#8B6049",
    lampGlow: "#FFE2A6",
    rimLight: "#FFF0D1",
    ink: "#26181A",
    paperRim: "#F7EFE0",
    rainColor: "#F6DFC2",
  },
  photo_booth: {
    skyTop: "#4A2F42",
    skyMid: "#70425A",
    skyBottom: "#9A6274",
    wall: "#6B384F",
    wallShade: "#462334",
    ground: "#3D2B38",
    groundAccent: "#5B4253",
    lampGlow: "#FFE6AD",
    rimLight: "#FFD4D9",
    ink: "#241522",
    paperRim: "#F6EFE2",
    rainColor: "#FFE6AD",
  },
  school_hallway: {
    skyTop: "#7B8C94",
    skyMid: "#BFA98E",
    skyBottom: "#E3C9A2",
    wall: "#9E9B8F",
    wallShade: "#757268",
    ground: "#8A8275",
    groundAccent: "#AFA697",
    lampGlow: "#FFE4A6",
    rimLight: "#FFF1D0",
    ink: "#261D1C",
    paperRim: "#F7F1E4",
    rainColor: "#FFF1D0",
  },
  night_bus_stop: {
    skyTop: "#1A223B",
    skyMid: "#2A3559",
    skyBottom: "#424970",
    wall: "#2B324D",
    wallShade: "#1D2236",
    ground: "#262B3D",
    groundAccent: "#3E435A",
    lampGlow: "#FFB957",
    rimLight: "#9CC5F2",
    ink: "#1A1220",
    paperRim: "#ECE6DA",
    rainColor: "#B7D9FA",
  },
  rain_sprint_street: {
    skyTop: "#1F2B47",
    skyMid: "#314266",
    skyBottom: "#55688B",
    wall: "#34415A",
    wallShade: "#222B3E",
    ground: "#2C354A",
    groundAccent: "#475573",
    lampGlow: "#FFC970",
    rimLight: "#B6DCFF",
    ink: "#1B1320",
    paperRim: "#F0EAE0",
    rainColor: "#CBE7FF",
  },
  airport_terminal: {
    skyTop: "#202A45",
    skyMid: "#3B4A6C",
    skyBottom: "#C9966E",
    wall: "#D9C3A3",
    wallShade: "#9C7D5E",
    ground: "#384152",
    groundAccent: "#E2CAA8",
    lampGlow: "#FFD285",
    rimLight: "#FFE7B8",
    ink: "#23191B",
    paperRim: "#F7F0E2",
    rainColor: "#D1EAFF",
  },
};

export const TSB_CHARACTER_COLORS = {
  leo: {
    skin: "#F2CCB0",
    skinShade: "#D9A482",
    hair: "#2A2431",
    hairHighlight: "#494054",
    hoodie: "#2E4A6B",
    hoodieShade: "#1F334C",
    hoodieWet: "#172538",
    hoodieTrim: "#D9E1EA",
    pants: "#323745",
    shoes: "#ECE6D8",
    shoeAccent: "#C85C52",
  },
  maya: {
    skin: "#F5D2BA",
    skinShade: "#DFAC8B",
    hair: "#3C2824",
    hairHighlight: "#6B4A41",
    hairTie: "#EAB64A",
    cardigan: "#7D9B84",
    cardiganShade: "#5A7561",
    cardiganWet: "#3D5546",
    tee: "#F3ECE0",
    scarf: "#D9927E",
    skirtOrPants: "#4A4352",
    shoes: "#7A5542",
  },
  sister: {
    skin: "#F5D2BA",
    skinShade: "#DFAC8B",
    hair: "#3A2723",
    hairHighlight: "#64453E",
    ribbon: "#EAB64A",
    coat: "#CC7872",
    coatShade: "#9E534E",
    coatWet: "#7C3D39",
    boots: "#EAB64A",
  },
  umbrella: {
    top: "#F2C14E",
    lit: "#FFE082",
    shade: "#C9932A",
    inner: "#9C6E1B",
    handle: "#6E432C",
  },
} as const;

/** Safe deterministic hash in [0, 1]. */
export function tsbHash(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function tsbSanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "");
}

/** Find shot metadata cleanly by ID inside a props snapshot. */
export function findTsbShot(shots: readonly TsbShot[], id: string): TsbShot | undefined {
  return shots.find((s) => s.id === id);
}
