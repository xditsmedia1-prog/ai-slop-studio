import { z } from "zod";

export const PROCEDURAL_SCENE_IDS = [
  "doom_macro",
  "colliding_earth",
  "trigger_macro",
  "gauntlet_shatter",
  "doom_vs_thanos",
  "battleworld_throne",
  "ivory_monoliths",
] as const;

export const proceduralSceneIdSchema = z.enum(PROCEDURAL_SCENE_IDS);

export const wordSchema = z
  .object({
    word: z.string().min(1),
    start: z.number().nonnegative(),
    end: z.number().nonnegative(),
  })
  .superRefine((w, ctx) => {
    if (w.start > w.end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: `word.start (${w.start}) must be <= word.end (${w.end})`,
      });
    }
  });

export const phraseSchema = z
  .object({
    start: z.number().nonnegative(),
    end: z.number().nonnegative(),
    text: z.string(),
    heroWord: z.string(),
    heroIndex: z.number().int().nonnegative(),
    words: z.array(wordSchema).min(1),
  })
  .superRefine((p, ctx) => {
    if (p.start > p.end) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end"],
        message: `phrase.start (${p.start}) must be <= phrase.end (${p.end})`,
      });
    }
    if (p.heroIndex >= p.words.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["heroIndex"],
        message: `heroIndex (${p.heroIndex}) must be < words.length (${p.words.length})`,
      });
    }
  });

export const facePointSchema = z.object({
  t: z.number().nonnegative(),
  cx: z.number().min(0).max(1),
  cy: z.number().min(0).max(1),
  eyeY: z.number().min(0).max(1).optional(),
  box: z.array(z.number()).length(4).nullable().optional(),
  faceCount: z.number().int().nonnegative().optional(),
});

export const editorialCueSchema = z.object({
  id: z.string().min(1),
  t: z.number().nonnegative(),
  dur: z.number().positive(),
  kind: z.enum(["editorial_callout", "editorial_chart", "anidoodle_cutaway", "procedural_scene"]),
  preset: z.string().optional(),
  proceduralStyle: z.string().optional(),
  sceneId: proceduralSceneIdSchema.optional(),
  layerMode: z.enum(["overlay_top", "split_card", "behind_speaker", "split_5050"]).optional(),
  headline: z.string(),
  subtext: z.string(),
  badgeText: z.string().optional(),
  noteText: z.string().optional(),
});

export const hookSlamSchema = z.object({
  kicker: z.string().min(1),
  headline: z.string().min(1),
  accent: z.string().min(1).optional(),
});

export const customPaletteSchema = z.object({
  id: z.string().optional(),
  name: z.string().optional(),
  bg: z.string().optional(),
  surface: z.string().optional(),
  ink: z.string().optional(),
  sub: z.string().optional(),
  accent: z.string().optional(),
  accent2: z.string().optional(),
  accentText: z.string().optional(),
  isDark: z.boolean().optional(),
  sourceRef: z.string().optional(),
});

export const audioDeliveryPresetSpecSchema = z.object({
  targetLufs: z.number().min(-30).max(-5),
  truePeakLimit: z.number().min(-6).max(0),
});

export const pipelineConfigSchema = z.object({
  name: z.string().optional(),
  brand: z
    .object({
      watermark: z.string().min(1).optional(),
    })
    .optional(),
  project: z
    .object({
      aspect: z.string().optional(),
      width: z.number().int().positive().max(7680).optional(),
      height: z.number().int().positive().max(7680).optional(),
      fps: z.number().int().positive().max(120).optional(),
    })
    .optional(),
  talkingHead: z
    .object({
      reframeMode: z.enum(["single_track", "dual_split", "auto"]).optional(),
      smoothEma: z.number().min(0).max(1).optional(),
      depthCutout: z.boolean().optional(),
      cutoutBackend: z.enum(["grabcut", "sam2", "none"]).optional(),
      analyzeEmptySpace: z.boolean().optional(),
      whisperModel: z.string().min(1).optional(),
    })
    .optional(),
  visualSystem: z
    .object({
      editorialPreset: z.string().min(1).optional(),
      palette: z.string().min(1).optional(),
      customPalette: customPaletteSchema.nullable().optional(),
      antiSlopGuard: z.boolean().optional(),
      useFilmGrain: z.boolean().optional(),
    })
    .optional(),
  motionAndArt: z
    .object({
      proceduralEngine: z.string().min(1).optional(),
      explainerGrammar: z.string().min(1).optional(),
      enableGsapScrub: z.boolean().optional(),
      brollInsertDensity: z.string().min(1).optional(),
    })
    .optional(),
  captions: z
    .object({
      style: z.string().min(1).optional(),
      position: z.string().min(1).optional(),
      showRecDot: z.boolean().optional(),
      accentColor: z.string().min(1).optional(),
    })
    .optional(),
  audio: z
    .object({
      enableSfx: z.boolean().optional(),
      sfxKit: z.string().min(1).optional(),
      beatSync: z.boolean().optional(),
      deliveryPreset: z.enum(["youtube_longform", "reels_shortform", "broadcast_safe"]).optional(),
      deliveryPresets: z
        .object({
          youtube_longform: audioDeliveryPresetSpecSchema.optional(),
          reels_shortform: audioDeliveryPresetSpecSchema.optional(),
          broadcast_safe: audioDeliveryPresetSpecSchema.optional(),
        })
        .optional(),
      targetLufs: z.number().min(-30).max(-5).optional(),
      truePeakLimit: z.number().min(-6).max(0).optional(),
      musicDuckDb: z.number().min(-40).max(0).optional(),
      musicPath: z.string().nullable().optional(),
    })
    .optional(),
  qualityGate: z
    .object({
      enabled: z.boolean().optional(),
      minFastMotionRatio: z.number().min(0).max(1).optional(),
      maxBlankRunSec: z.number().nonnegative().optional(),
      maxSlopBluePurpleShare: z.number().min(0).max(1).optional(),
    })
    .optional(),
});

export const masterPropsSchema = z
  .object({
    projectTitle: z.string().min(1).default("AntiSlopDemo"),
    videoSrc: z.string().optional(),
    speakerAlphaSrc: z.string().nullable().optional(),
    fps: z.number().int().positive().max(120).default(30),
    width: z.number().int().positive().max(7680).default(1080),
    height: z.number().int().positive().max(7680).default(1920),
    durationInSeconds: z.number().positive().max(7200).default(15),
    sourceWidth: z.number().int().positive().max(7680).default(1080),
    sourceHeight: z.number().int().positive().max(7680).default(1920),
    faceTrack: z.array(facePointSchema).default([]),
    captionYNorm: z.number().min(0).max(1).default(0.72),
    preferredOverlayZone: z.string().default("top_banner"),
    words: z.array(wordSchema).default([]),
    phrases: z.array(phraseSchema).default([]),
    cues: z.array(editorialCueSchema).default([]),
    hookSlam: hookSlamSchema.optional(),
    config: pipelineConfigSchema.optional(),
  })
  .superRefine((data, ctx) => {
    for (let i = 1; i < data.faceTrack.length; i++) {
      if (data.faceTrack[i].t < data.faceTrack[i - 1].t) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["faceTrack", i, "t"],
          message: `faceTrack timestamps must be monotonically non-decreasing (${data.faceTrack[i].t} < ${data.faceTrack[i - 1].t})`,
        });
      }
    }

    for (let i = 0; i < data.cues.length; i++) {
      const cue = data.cues[i];
      if (cue.t + cue.dur > data.durationInSeconds + 1e-6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["cues", i, "dur"],
          message: `cue "${cue.id}" end (${cue.t + cue.dur}) exceeds durationInSeconds (${data.durationInSeconds})`,
        });
      }
    }
  });

export type ProceduralSceneId = z.infer<typeof proceduralSceneIdSchema>;
export type WordItem = z.infer<typeof wordSchema>;
export type PhraseItem = z.infer<typeof phraseSchema>;
export type FacePoint = z.infer<typeof facePointSchema>;
export type EditorialCue = z.infer<typeof editorialCueSchema>;
export type HookSlamSpec = z.infer<typeof hookSlamSchema>;
export type PipelineConfig = z.infer<typeof pipelineConfigSchema>;
export type MasterProps = z.infer<typeof masterPropsSchema>;
