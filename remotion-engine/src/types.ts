import { z } from "zod";

export const wordSchema = z.object({
  word: z.string(),
  start: z.number(),
  end: z.number(),
});

export const phraseSchema = z.object({
  start: z.number(),
  end: z.number(),
  text: z.string(),
  heroWord: z.string(),
  heroIndex: z.number(),
  words: z.array(wordSchema),
});

export const facePointSchema = z.object({
  t: z.number(),
  cx: z.number(),
  cy: z.number(),
  eyeY: z.number().optional(),
  box: z.array(z.number()).nullable().optional(),
  faceCount: z.number().optional(),
});

export const editorialCueSchema = z.object({
  id: z.string(),
  t: z.number(),
  dur: z.number(),
  kind: z.enum(["editorial_callout", "editorial_chart", "anidoodle_cutaway"]),
  preset: z.string().optional(),
  proceduralStyle: z.string().optional(),
  layerMode: z.enum(["overlay_top", "split_card", "behind_speaker"]).optional(),
  headline: z.string(),
  subtext: z.string(),
  badgeText: z.string().optional(),
  noteText: z.string().optional(),
});

export const masterPropsSchema = z.object({
  projectTitle: z.string().default("AntiSlopDemo"),
  videoSrc: z.string().optional(),
  speakerAlphaSrc: z.string().nullable().optional(),
  fps: z.number().default(30),
  width: z.number().default(1080),
  height: z.number().default(1920),
  durationInSeconds: z.number().default(15),
  sourceWidth: z.number().default(1080),
  sourceHeight: z.number().default(1920),
  faceTrack: z.array(facePointSchema).default([]),
  captionYNorm: z.number().default(0.72),
  preferredOverlayZone: z.string().default("top_banner"),
  words: z.array(wordSchema).default([]),
  phrases: z.array(phraseSchema).default([]),
  cues: z.array(editorialCueSchema).default([]),
  config: z.any().optional(),
});

export type WordItem = z.infer<typeof wordSchema>;
export type PhraseItem = z.infer<typeof phraseSchema>;
export type EditorialCue = z.infer<typeof editorialCueSchema>;
export type MasterProps = z.infer<typeof masterPropsSchema>;
