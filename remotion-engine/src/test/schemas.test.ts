import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { masterPropsSchema, pipelineConfigSchema } from "../types";

const repoRoot = fs.existsSync(path.resolve(process.cwd(), "pipeline_config.json"))
  ? process.cwd()
  : path.resolve(process.cwd(), "..");

const makeValidProps = () => ({
  projectTitle: "DailyReelTest",
  videoSrc: "clips/sample.mp4",
  fps: 30,
  width: 1080,
  height: 1920,
  durationInSeconds: 12,
  sourceWidth: 1920,
  sourceHeight: 1080,
  faceTrack: [
    { t: 0, cx: 0.48, cy: 0.4 },
    { t: 2.5, cx: 0.54, cy: 0.42 },
  ],
  captionYNorm: 0.72,
  preferredOverlayZone: "top_banner",
  words: [
    { word: "Doom", start: 0.1, end: 0.4 },
    { word: "won", start: 0.45, end: 0.8 },
  ],
  phrases: [
    {
      start: 0.1,
      end: 0.8,
      text: "Doom won",
      heroWord: "Doom",
      heroIndex: 0,
      words: [
        { word: "Doom", start: 0.1, end: 0.4 },
        { word: "won", start: 0.45, end: 0.8 },
      ],
    },
  ],
  cues: [
    {
      id: "cue_1",
      t: 1.0,
      dur: 3.5,
      kind: "procedural_scene" as const,
      sceneId: "doom_macro" as const,
      layerMode: "split_5050" as const,
      headline: "BEYONDERS",
      subtext: "The universe collided in eight hours",
    },
  ],
  hookSlam: {
    kicker: "SECRET WARS",
    headline: "HOW DOOM BECAME GOD",
    accent: "#DDFB52",
  },
});

test("pipeline_config.json validates against pipelineConfigSchema", () => {
  const cfgPath = path.join(repoRoot, "pipeline_config.json");
  const raw = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
  const parsed = pipelineConfigSchema.safeParse(raw);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
});

test("valid MasterProps with procedural_scene, split_5050, and hookSlam passes", () => {
  const parsed = masterPropsSchema.safeParse(makeValidProps());
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
});

test("invalid fixtures are rejected by masterPropsSchema (7+ failure modes)", () => {
  const cases: Array<{ name: string; mutate: (p: Record<string, any>) => void }> = [
    {
      name: "1. non-integer or non-positive fps/width/duration",
      mutate: (p) => {
        p.fps = 29.97;
        p.width = -1080;
        p.durationInSeconds = 0;
      },
    },
    {
      name: "2. out-of-range faceTrack cx/cy (> 1 or < 0)",
      mutate: (p) => {
        p.faceTrack = [{ t: 0, cx: 1.25, cy: -0.1 }];
      },
    },
    {
      name: "3. out-of-range captionYNorm (> 1)",
      mutate: (p) => {
        p.captionYNorm = 1.4;
      },
    },
    {
      name: "4. non-monotone faceTrack timestamps",
      mutate: (p) => {
        p.faceTrack = [
          { t: 2.0, cx: 0.5, cy: 0.4 },
          { t: 1.0, cx: 0.6, cy: 0.4 },
        ];
      },
    },
    {
      name: "5. word.start > word.end",
      mutate: (p) => {
        p.words = [{ word: "broken", start: 1.8, end: 1.2 }];
      },
    },
    {
      name: "6. cue extends past durationInSeconds",
      mutate: (p) => {
        p.durationInSeconds = 4.0;
        p.cues[0].t = 2.0;
        p.cues[0].dur = 2.5;
      },
    },
    {
      name: "7. invalid heroIndex (out of bounds or non-integer)",
      mutate: (p) => {
        p.phrases[0].heroIndex = 5;
      },
    },
    {
      name: "8. invalid procedural sceneId enum",
      mutate: (p) => {
        p.cues[0].sceneId = "unknown_scene";
      },
    },
  ];

  for (const tc of cases) {
    const fixture = makeValidProps();
    tc.mutate(fixture);
    const result = masterPropsSchema.safeParse(fixture);
    assert.equal(result.success, false, `Expected failure for fixture: ${tc.name}`);
  }
});
