import { z } from "zod";
import { DEFAULT_WATERMARK } from "../../theme/brandConfig";
import type { ColorWorldId16x9 } from "../../explainer25d/puppets/PuppetStage16x9";

export const LONG_FPS = 30;
export const LONG_WIDTH = 1920;
export const LONG_HEIGHT = 1080;
export const LONG_HORIZON_Y = 768; // inside 735..800 (68-74% of 1080px)

export const colorWorld16x9Enum = z.enum([
  "ivory_abyss",
  "cosmic_creation",
  "battleworld_ivory",
  "shield_wall_cobalt",
  "castle_marble",
  "cellar_jade",
  "rebellion_amber",
  "crimson_clash",
  "latveria_sunrise",
  "mcu_blueprint",
]);

export const bgmMoodEnum = z.enum(["mystery", "tension", "quirky", "hopeful"]);
export type BgmMood = z.infer<typeof bgmMoodEnum>;

export const actSpecSchema = z.object({
  act: z.number().int().min(0).max(9),
  id: z.string().min(1),
  title: z.string().min(1),
  world: colorWorld16x9Enum,
  mood: bgmMoodEnum,
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  voEndFrame: z.number().int().positive(),
});

export const blockSpecSchema = z.object({
  id: z.string().min(1),
  act: z.number().int().min(0).max(9),
  world: colorWorld16x9Enum,
  label: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
});

export const silenceDropSchema = z.object({
  blockId: z.string().min(1),
  label: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  endFrame: z.number().int().positive(),
  duckFloor: z.number().min(0).max(0.05).default(0.015),
});

export const sfxCueLongSchema = z.object({
  src: z.string().min(1),
  startFrame: z.number().int().nonnegative(),
  volume: z.number().min(0).max(0.42),
});

export const bgmTracksSchema = z.object({
  mystery: z.string().default(""),
  tension: z.string().default(""),
  quirky: z.string().default(""),
  hopeful: z.string().default(""),
});

export const secretWarsLongPropsSchema = z.object({
  fps: z.number().int().positive().max(120).default(LONG_FPS),
  totalFrames: z.number().int().positive(),
  endScreenStartFrame: z.number().int().nonnegative(),
  audioSrc: z.string().default(""),
  bgmEnabled: z.boolean().default(true),
  bgmVolume: z.number().min(0).max(0.4).default(0.145),
  bgmTracks: bgmTracksSchema.default({
    mystery: "audio/secret_wars/secret_wars_bgm.wav",
    tension: "audio/doomsday_explained/bgm_dynamic_master.wav",
    quirky: "audio/secret_wars/secret_wars_part1_bgm.wav",
    hopeful: "audio/secret_wars/secret_wars_part2_bgm.wav",
  }),
  watermarkText: z.string().default(DEFAULT_WATERMARK),
  watermarkOpacity: z.number().min(0).max(1).default(0.34),
  acts: z.array(actSpecSchema).min(10).max(10),
  blocks: z.array(blockSpecSchema).min(40).max(40),
  silenceDropWindows: z.array(silenceDropSchema).min(9),
  sfxCues: z.array(sfxCueLongSchema).default([]),
});

export type SecretWarsLongProps = z.infer<typeof secretWarsLongPropsSchema>;
export type LongActSpec = z.infer<typeof actSpecSchema>;
export type LongBlockSpec = z.infer<typeof blockSpecSchema>;
export type SilenceDropWindow = z.infer<typeof silenceDropSchema>;

/** Deterministic 10-act / 40-block fallback timeline (`25,440f` = 14m 08s @ 30fps) before live props override. */
const DEFAULT_ACT_DEFS: readonly {
  act: number;
  id: string;
  title: string;
  world: ColorWorldId16x9;
  mood: BgmMood;
  durFrames: number;
  blocks: readonly [string, ColorWorldId16x9, string][];
}[] = [
  {
    act: 0, id: "00_cold_open", title: "1984 vs 2015 Secret Wars", world: "ivory_abyss", mood: "mystery", durFrames: 1740,
    blocks: [
      ["0.1", "ivory_abyss", "1984 toy tie-in"],
      ["0.2", "ivory_abyss", "Forget that version"],
      ["0.3", "ivory_abyss", "2015 multiverse funeral"],
      ["0.4", "latveria_sunrise", "God Emperor Doom cold open"],
    ],
  },
  {
    act: 1, id: "01_beyonders_bomb", title: "The Beyonders and 25-Year Bomb", world: "ivory_abyss", mood: "mystery", durFrames: 2310,
    blocks: [
      ["1.1", "ivory_abyss", "Beyonders ivory kings"],
      ["1.2", "ivory_abyss", "Owen Reece dossier"],
      ["1.3", "ivory_abyss", "25-year domino bomb"],
      ["1.4", "ivory_abyss", "Doom notices first"],
    ],
  },
  {
    act: 2, id: "02_rabum_alal", title: "Doom as Rabum Alal", world: "cosmic_creation", mood: "mystery", durFrames: 2670,
    blocks: [
      ["2.1", "cosmic_creation", "Library of Worlds"],
      ["2.2", "cosmic_creation", "Rabum Alal cult"],
      ["2.3", "cosmic_creation", "Incursion 8-hour math"],
      ["2.4", "cosmic_creation", "Illuminati cleaning Doom's mess"],
    ],
  },
  {
    act: 3, id: "03_killing_the_beyonders", title: "Killing the Beyonders", world: "cosmic_creation", mood: "mystery", durFrames: 2280,
    blocks: [
      ["3.1", "ivory_abyss", "Cosmic gods folded"],
      ["3.2", "cosmic_creation", "Doom trio marching"],
      ["3.3", "cosmic_creation", "Beyonders detonated"],
      ["3.4", "cosmic_creation", "Stolen cosmic sports car"],
    ],
  },
  {
    act: 4, id: "04_final_incursion", title: "Final Incursion and Life Rafts", world: "shield_wall_cobalt", mood: "tension", durFrames: 2610,
    blocks: [
      ["4.1", "shield_wall_cobalt", "616 vs 1610 Maker & Cabal"],
      ["4.2", "shield_wall_cobalt", "Reed's Life Raft manifest"],
      ["4.3", "shield_wall_cobalt", "Sue and kids torn away"],
      ["4.4", "shield_wall_cobalt", "Second 1610 pod + Miles"],
    ],
  },
  {
    act: 5, id: "05_battleworld_petty", title: "Battleworld's Pettiest Edits", world: "battleworld_ivory", mood: "quirky", durFrames: 2850,
    blocks: [
      ["5.1", "battleworld_ivory", "Patchwork Battleworld quilt"],
      ["5.2", "battleworld_ivory", "Petty HOA edits 1 & 2"],
      ["5.3", "battleworld_ivory", "Johnny Sun & Ben Wall"],
      ["5.4", "battleworld_ivory", "Galactus on a leash"],
    ],
  },
  {
    act: 6, id: "06_cyclops_and_strange", title: "Cyclops and Sheriff Strange Die", world: "castle_marble", mood: "tension", durFrames: 2610,
    blocks: [
      ["6.1", "castle_marble", "Sheriff Strange vault"],
      ["6.2", "castle_marble", "Thor Corps & Doom descends"],
      ["6.3", "castle_marble", "Phoenix Cyclops snapped"],
      ["6.4", "castle_marble", "Strange vaporized to ash"],
    ],
  },
  {
    act: 7, id: "07_miles_cheeseburger", title: "Miles and the 3-Week-Old Burger", world: "cellar_jade", mood: "quirky", durFrames: 2220,
    blocks: [
      ["7.1", "cellar_jade", "Gauntlet heist & road trip"],
      ["7.2", "cellar_jade", "Cellar below statue"],
      ["7.3", "cellar_jade", "Miles 3-week-old burger"],
      ["7.4", "cellar_jade", "Owen prefers Miles"],
    ],
  },
  {
    act: 8, id: "08_spine_rip_and_duel", title: "Thanos Spine Rip and Reed Duel", world: "crimson_clash", mood: "tension", durFrames: 2820,
    blocks: [
      ["8.1", "rebellion_amber", "Ben rises & Thanos arrives"],
      ["8.2", "crimson_clash", "Thanos spine rip"],
      ["8.3", "crimson_clash", "T'Challa Gauntlet duel"],
      ["8.4", "crimson_clash", "Maker sliced & Reed confession"],
    ],
  },
  {
    act: 9, id: "09_everything_lives", title: "Everything Lives and MCU Tie-In", world: "latveria_sunrise", mood: "hopeful", durFrames: 3330,
    blocks: [
      ["9.1", "latveria_sunrise", "Everything lived"],
      ["9.2", "latveria_sunrise", "Miles & Rio to 616"],
      ["9.3", "latveria_sunrise", "Doom's healed face"],
      ["9.4", "mcu_blueprint", "Doomsday 2026 -> Secret Wars 2027"],
    ],
  },
];

function buildDefaultTimeline(): {
  acts: LongActSpec[];
  blocks: LongBlockSpec[];
  silenceDrops: SilenceDropWindow[];
  totalFrames: number;
  endScreenStartFrame: number;
} {
  const acts: LongActSpec[] = [];
  const blocks: LongBlockSpec[] = [];
  const blockById = new Map<string, LongBlockSpec>();
  let cursor = 0;

  for (const def of DEFAULT_ACT_DEFS) {
    const sf = cursor;
    const ef = cursor + def.durFrames;
    const voEnd = def.act === 9 ? ef - 450 : ef - 45;
    acts.push({
      act: def.act,
      id: def.id,
      title: def.title,
      world: def.world,
      mood: def.mood,
      startFrame: sf,
      endFrame: ef,
      voEndFrame: voEnd,
    });
    const span = def.act === 9 ? voEnd - sf : def.durFrames;
    const cuts = [sf, sf + Math.round(span * 0.27), sf + Math.round(span * 0.52), sf + Math.round(span * 0.77), ef];
    for (let i = 0; i < 4; i++) {
      const [bid, bworld, blabel] = def.blocks[i];
      const blk: LongBlockSpec = {
        id: bid,
        act: def.act,
        world: bworld,
        label: blabel,
        startFrame: cuts[i],
        endFrame: cuts[i + 1],
      };
      blocks.push(blk);
      blockById.set(bid, blk);
    }
    cursor = ef;
  }

  const dropDefs: [string, string][] = [
    ["0.2", "0.2 Mattel joke drop"],
    ["1.4", "1.4 Doom reveal drop"],
    ["2.4", "2.4 Victor's homework drop"],
    ["3.4", "3.4 Stolen cosmic sports car drop"],
    ["4.3", "4.3 Sue & kids torn away drop"],
    ["5.4", "5.4 Galactus on a leash drop"],
    ["6.3", "6.3 Phoenix Cyclops snap drop"],
    ["8.2", "8.2 Thanos spine rip drop"],
    ["8.4", "8.4 Doom's confession drop"],
  ];

  const silenceDrops: SilenceDropWindow[] = dropDefs.map(([bid, label]) => {
    const b = blockById.get(bid)!;
    const mid = Math.round((b.startFrame + b.endFrame) * 0.5);
    return {
      blockId: bid,
      label,
      startFrame: Math.max(b.startFrame, mid - 25),
      endFrame: Math.min(b.endFrame, mid + 35),
      duckFloor: 0.015,
    };
  });

  return { acts, blocks, silenceDrops, totalFrames: cursor, endScreenStartFrame: cursor - 450 };
}

const DEFAULT_TL = buildDefaultTimeline();

export const SECRET_WARS_LONG_DEFAULT_PROPS: SecretWarsLongProps = {
  fps: LONG_FPS,
  totalFrames: DEFAULT_TL.totalFrames,
  endScreenStartFrame: DEFAULT_TL.endScreenStartFrame,
  audioSrc: "audio/secret_wars_long_2026/secret_wars_long_vo_master.wav",
  bgmEnabled: true,
  bgmVolume: 0.145,
  bgmTracks: {
    mystery: "audio/secret_wars/secret_wars_bgm.wav",
    tension: "audio/doomsday_explained/bgm_dynamic_master.wav",
    quirky: "audio/secret_wars/secret_wars_part1_bgm.wav",
    hopeful: "audio/secret_wars/secret_wars_part2_bgm.wav",
  },
  watermarkText: DEFAULT_WATERMARK,
  watermarkOpacity: 0.34,
  acts: DEFAULT_TL.acts,
  blocks: DEFAULT_TL.blocks,
  silenceDropWindows: DEFAULT_TL.silenceDrops,
  sfxCues: [],
};
