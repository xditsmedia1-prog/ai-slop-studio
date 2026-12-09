import assert from "node:assert/strict";
import test from "node:test";
import {
  HYBRID_LORE_EPISODE_DEFAULT_PROPS,
  calculateHybridLoreEpisodeMetadata,
  hybridLoreEpisodeSchema,
} from "../compositions/HybridLoreEpisode";
import {
  HYBRID_LORE_SHORT_DEFAULT_PROPS,
  calculateHybridLoreShortMetadata,
  hybridLoreShortSchema,
} from "../compositions/HybridLoreShort";
import { computeHybridShotWindows } from "../explainer25d/IllustratedBeatStage";

test("HYBRID_LORE_EPISODE_DEFAULT_PROPS passes hybridLoreEpisodeSchema and syncs calculateMetadata", async () => {
  const parsed = hybridLoreEpisodeSchema.safeParse(HYBRID_LORE_EPISODE_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));

  assert.equal(HYBRID_LORE_EPISODE_DEFAULT_PROPS.shots[0].file, undefined);
  assert.ok(HYBRID_LORE_EPISODE_DEFAULT_PROPS.shots[0].callout);

  const meta = await calculateHybridLoreEpisodeMetadata({
    props: HYBRID_LORE_EPISODE_DEFAULT_PROPS,
    defaultProps: HYBRID_LORE_EPISODE_DEFAULT_PROPS,
    compositionId: "HybridLoreEpisode",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta.width, 1920);
  assert.equal(meta.height, 1080);
  assert.equal(meta.fps, 30);
  assert.equal(meta.durationInFrames, 480);

  const windows = computeHybridShotWindows(
    HYBRID_LORE_EPISODE_DEFAULT_PROPS.shots,
    meta.fps!,
    meta.durationInFrames!
  );
  assert.equal(windows.length, HYBRID_LORE_EPISODE_DEFAULT_PROPS.shots.length);
  assert.equal(windows[0].startFrame, 0);
  const sumFrames = windows.reduce((acc, w) => acc + w.durationInFrames, 0);
  assert.equal(sumFrames, meta.durationInFrames);
});

test("HYBRID_LORE_SHORT_DEFAULT_PROPS passes hybridLoreShortSchema and supports both framing modes", async () => {
  const parsed = hybridLoreShortSchema.safeParse(HYBRID_LORE_SHORT_DEFAULT_PROPS);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
  assert.equal(HYBRID_LORE_SHORT_DEFAULT_PROPS.cta.durationFrames, 150);
  assert.ok(HYBRID_LORE_SHORT_DEFAULT_PROPS.shots[0].callout);

  const fullBleedParsed = hybridLoreShortSchema.safeParse({
    ...HYBRID_LORE_SHORT_DEFAULT_PROPS,
    framingMode: "full_bleed",
    profile: "9:16",
  });
  assert.equal(fullBleedParsed.success, true);

  const meta = await calculateHybridLoreShortMetadata({
    props: HYBRID_LORE_SHORT_DEFAULT_PROPS,
    defaultProps: HYBRID_LORE_SHORT_DEFAULT_PROPS,
    compositionId: "HybridLoreShort",
    abortSignal: new AbortController().signal,
    isRendering: false,
  });
  assert.equal(meta.width, 1080);
  assert.equal(meta.height, 1920);
  assert.equal(meta.fps, 30);
  assert.equal(meta.durationInFrames, 540);
});

test("hybridLoreEpisodeSchema accepts external validate_clips.py timeline payloads", () => {
  const payload = {
    profile: "16:9" as const,
    fps: 30,
    audioDurationSec: 9.5,
    audioSrc: "audio/episode_vo.wav",
    shots: [
      {
        id: "shot_01",
        kind: "still" as const,
        file: "assets/citadel.png",
        end: 4.5,
        scale: 1.04,
        motion: "gentle_push" as const,
        ambient: "fire_embers" as const,
        callout: {
          label: "CITADEL",
          x: 320,
          y: 220,
          anchorX: 980,
          anchorY: 440,
        },
      },
      {
        id: "shot_02",
        kind: "video" as const,
        file: "assets/portal.mp4",
        end: 9.5,
        sourceStart: 1.5,
        sourceEnd: 7.0,
        ambient: "glow_pulse" as const,
      },
    ],
  };

  const parsed = hybridLoreEpisodeSchema.safeParse(payload);
  assert.equal(parsed.success, true, parsed.success ? "" : JSON.stringify(parsed.error.issues));
});

test("hybridLoreEpisodeSchema rejects validate_clips contract violations", () => {
  const base = HYBRID_LORE_EPISODE_DEFAULT_PROPS;

  // 1. Empty shots
  assert.equal(hybridLoreEpisodeSchema.safeParse({ ...base, shots: [] }).success, false);

  // 2. Duplicate shot ID
  assert.equal(
    hybridLoreEpisodeSchema.safeParse({
      ...base,
      shots: [
        { ...base.shots[0], id: "dup", end: 8 },
        { ...base.shots[1], id: "dup", end: 16 },
      ],
    }).success,
    false
  );

  // 3. Non-monotonic end timestamp
  assert.equal(
    hybridLoreEpisodeSchema.safeParse({
      ...base,
      shots: [
        { ...base.shots[0], end: 10 },
        { ...base.shots[1], end: 8 },
        { ...base.shots[2], end: 16 },
      ],
    }).success,
    false
  );

  // 4. Final shot end != audioDurationSec (> 1 frame drift)
  assert.equal(
    hybridLoreEpisodeSchema.safeParse({
      ...base,
      audioDurationSec: 18,
    }).success,
    false
  );

  // 5. Video shot with file missing sourceStart/sourceEnd
  assert.equal(
    hybridLoreEpisodeSchema.safeParse({
      ...base,
      audioDurationSec: 4,
      shots: [
        {
          id: "bad_video_missing_window",
          kind: "video",
          file: "clips/cut.mp4",
          end: 4,
        },
      ],
    }).success,
    false
  );

  // 6. Video shot source window shorter than required shot duration
  assert.equal(
    hybridLoreEpisodeSchema.safeParse({
      ...base,
      audioDurationSec: 4,
      shots: [
        {
          id: "bad_video_short_window",
          kind: "video",
          file: "clips/cut.mp4",
          end: 4,
          sourceStart: 1,
          sourceEnd: 3.5,
        },
      ],
    }).success,
    false
  );
});

test("hybridLoreShortSchema rejects invalid CTA duration and invalid caption timing/indices", () => {
  const base = HYBRID_LORE_SHORT_DEFAULT_PROPS;

  // CTA exceeds or equals totalFrames
  assert.equal(
    hybridLoreShortSchema.safeParse({
      ...base,
      audioDurationSec: 4,
      shots: [{ id: "s1", kind: "still", end: 4 }],
      captions: [],
      cta: { ...base.cta, durationFrames: 150 },
    }).success,
    false
  );

  // Caption accentWordIndex out of bounds
  assert.equal(
    hybridLoreShortSchema.safeParse({
      ...base,
      captions: [
        { start: 0.2, end: 1.5, words: ["ONE", "WORD"], accentWordIndex: 3, accentColor: "crimson" },
      ],
    }).success,
    false
  );

  // Caption start >= end
  assert.equal(
    hybridLoreShortSchema.safeParse({
      ...base,
      captions: [
        { start: 2.0, end: 1.5, words: ["ONE", "TWO"], accentWordIndex: 0, accentColor: "gold" },
      ],
    }).success,
    false
  );

  // Caption extends past audioDurationSec
  assert.equal(
    hybridLoreShortSchema.safeParse({
      ...base,
      captions: [
        { start: 16.0, end: 19.5, words: ["TOO", "LATE"], accentWordIndex: 0, accentColor: "emerald" },
      ],
    }).success,
    false
  );
});
