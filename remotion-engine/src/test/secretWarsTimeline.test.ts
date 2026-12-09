import assert from "node:assert/strict";
import test from "node:test";
import {
  ACTS_0_TO_3_TIMINGS,
  ACTS_6_TO_9_TIMINGS,
  BEAT_19_TIMING,
  BEATS_20_TO_27_TIMINGS,
  PART1_OUTRO_FRAMES,
  PART1_OUTRO_FROM,
  PART1_SFX_CUES,
  PART1_SHIFT_FRAMES,
  PART2_RECAP_FRAMES,
  PART2_SFX_CUES,
  PART2_SHIFT_FRAMES,
  PART2_TITLE_SLAM_FRAMES,
  PART2_TITLE_SLAM_FROM,
  SECRET_WARS_PART1_TOTAL_FRAMES,
  SECRET_WARS_PART2_TOTAL_FRAMES,
  SECRET_WARS_TOTAL_FRAMES,
  SFX_CUES,
  type BeatTimingSpec,
} from "../compositions/secretWars/timelineData";

const assertContiguous = (beats: readonly BeatTimingSpec[], expectedStart: number, expectedEnd: number) => {
  assert.ok(beats.length > 0, "Expected non-empty beat list");
  let cursor = expectedStart;
  for (const beat of beats) {
    assert.equal(beat.from, cursor, `Expected ${beat.id} to start at ${cursor}, got ${beat.from}`);
    assert.ok(beat.durationInFrames > 0, `Expected positive duration for ${beat.id}`);
    cursor += beat.durationInFrames;
  }
  assert.equal(cursor, expectedEnd, `Expected timeline end ${expectedEnd}, got ${cursor}`);
};

test("SecretWarsEssay full timeline totals 41472 frames with contiguous beats", () => {
  assert.equal(SECRET_WARS_TOTAL_FRAMES, 41472);
  const fullTimeline: BeatTimingSpec[] = [
    ...ACTS_0_TO_3_TIMINGS,
    BEAT_19_TIMING,
    ...BEATS_20_TO_27_TIMINGS,
    ...ACTS_6_TO_9_TIMINGS,
  ];
  assertContiguous(fullTimeline, 0, 41472);
  for (const cue of SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from + cue.durationInFrames <= SECRET_WARS_TOTAL_FRAMES);
  }
});

test("SecretWarsPart1 timeline totals 23360 frames with contiguous shifted beats + outro", () => {
  assert.equal(SECRET_WARS_PART1_TOTAL_FRAMES, 23360);
  const part1Timeline: BeatTimingSpec[] = [
    ...ACTS_0_TO_3_TIMINGS,
    ...BEATS_20_TO_27_TIMINGS.map((b) => ({ ...b, from: b.from - PART1_SHIFT_FRAMES })),
    { id: "Part1CliffhangerOutro", from: PART1_OUTRO_FROM, durationInFrames: PART1_OUTRO_FRAMES },
  ];
  assertContiguous(part1Timeline, 0, 23360);
  for (const cue of PART1_SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from + cue.durationInFrames <= SECRET_WARS_PART1_TOTAL_FRAMES);
  }
});

test("SecretWarsPart2 timeline totals 17760 frames with recap + title slam + shifted beats", () => {
  assert.equal(SECRET_WARS_PART2_TOTAL_FRAMES, 17760);
  const part2Timeline: BeatTimingSpec[] = [
    { id: "Part2Recap", from: 0, durationInFrames: PART2_RECAP_FRAMES },
    { id: "Part2TitleSlam", from: PART2_TITLE_SLAM_FROM, durationInFrames: PART2_TITLE_SLAM_FRAMES },
    ...ACTS_6_TO_9_TIMINGS.map((b) => ({ ...b, from: b.from - PART2_SHIFT_FRAMES })),
  ];
  assertContiguous(part2Timeline, 0, 17760);
  for (const cue of PART2_SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from + cue.durationInFrames <= SECRET_WARS_PART2_TOTAL_FRAMES);
  }
});
