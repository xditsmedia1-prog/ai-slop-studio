import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  lookupPrebakedViseme,
  sampleAudioEnergy,
  type AudioEnergyProfile,
  type VisemeSpan,
} from "../explainer25d/puppets/noirShotKit";
import { computeEyeLeadState } from "../explainer25d/puppets/PuppetActingKit";
import {
  PUPPET_ENV_HORIZON_RANGES,
  PUPPET_ENV_OVERSCAN_PX,
  resolvePuppetEnvHorizonY,
} from "../explainer25d/puppets/PuppetEnvironmentPack";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");

const PUPPETS_DIR = path.join(REMOTION_ROOT, "src", "explainer25d", "puppets");

test("lookupPrebakedViseme performs O(log N) lookup and returns X on gaps", () => {
  const spans: VisemeSpan[] = [
    { viseme: "A", startFrame: 5, endFrame: 8 },
    { viseme: "D", startFrame: 8, endFrame: 12 },
    { viseme: "F", startFrame: 20, endFrame: 26 },
    { viseme: "H", startFrame: 40, endFrame: 44 },
  ];

  assert.equal(lookupPrebakedViseme(undefined, 10), "X");
  assert.equal(lookupPrebakedViseme([], 10), "X");
  assert.equal(lookupPrebakedViseme(spans, 4), "X");
  assert.equal(lookupPrebakedViseme(spans, 5), "A");
  assert.equal(lookupPrebakedViseme(spans, 7), "A");
  assert.equal(lookupPrebakedViseme(spans, 8), "D");
  assert.equal(lookupPrebakedViseme(spans, 15), "X");
  assert.equal(lookupPrebakedViseme(spans, 22), "F");
  assert.equal(lookupPrebakedViseme(spans, 43), "H");
  assert.equal(lookupPrebakedViseme(spans, 44), "X");
});

test("sampleAudioEnergy clamps bounds to [0..1] and falls back safely to zeros", () => {
  assert.deepEqual(sampleAudioEnergy(undefined, 5), { rms: 0, bass: 0, presence: 0 });

  const profile: AudioEnergyProfile = {
    fps: 30,
    totalFrames: 3,
    rms: [0.2, 1.4, Number.NaN],
    bass: [-0.3, 0.75, 0.1],
    presence: [0.4, 0.5, 0.9],
  };

  assert.deepEqual(sampleAudioEnergy(profile, -1), { rms: 0, bass: 0, presence: 0 });
  assert.deepEqual(sampleAudioEnergy(profile, 0), { rms: 0.2, bass: 0, presence: 0.4 });
  assert.deepEqual(sampleAudioEnergy(profile, 1), { rms: 1, bass: 0.75, presence: 0.5 });
  assert.deepEqual(sampleAudioEnergy(profile, 2), { rms: 0, bass: 0.1, presence: 0.9 });
  assert.deepEqual(sampleAudioEnergy(profile, 99), { rms: 0, bass: 0, presence: 0 });
});

test("computeEyeLeadState leads eyes 3 frames before head turn and lags secondary motion 2-3f", () => {
  const trigger = 30;
  const beforeAll = computeEyeLeadState(26, trigger, -4, 4, 12);
  assert.equal(beforeAll.eyeProgress, 0);
  assert.equal(beforeAll.headProgress, 0);
  assert.equal(beforeAll.followProgress, 0);

  // At trigger - 2 (after eyeLeadFrames=3), eyes have started moving while head is still 0
  const eyeLeadMoment = computeEyeLeadState(28, trigger, -4, 4, 12);
  assert.ok(eyeLeadMoment.eyeProgress > 0);
  assert.ok(eyeLeadMoment.gazeX > -4);
  assert.equal(eyeLeadMoment.headProgress, 0);
  assert.equal(eyeLeadMoment.followProgress, 0);

  // At trigger + 2, head is turning while follow-through (lag=3) is still clamped at 0
  const headMoving = computeEyeLeadState(32, trigger, -4, 4, 12);
  assert.ok(headMoving.headProgress > 0);
  assert.equal(headMoving.followProgress, 0);

  // At trigger + 6, follow-through has engaged smoothly
  const followMoving = computeEyeLeadState(36, trigger, -4, 4, 12);
  assert.ok(followMoving.followProgress > 0);
  assert.ok(followMoving.headProgress >= followMoving.followProgress);
});

test("PuppetEnvironmentPack enforces horizon invariants and >=160px overscan across 16:9 and 9:16", () => {
  assert.ok(PUPPET_ENV_OVERSCAN_PX >= 160);

  for (const ratio of [0.1, 0.71, 0.95]) {
    const h16 = resolvePuppetEnvHorizonY("16:9", ratio);
    assert.ok(
      h16 >= PUPPET_ENV_HORIZON_RANGES.landscape.minPx &&
        h16 <= PUPPET_ENV_HORIZON_RANGES.landscape.maxPx,
      `16:9 horizon out of 68-74% bounds: ${h16}`,
    );
    const h9 = resolvePuppetEnvHorizonY("9:16", ratio);
    assert.ok(
      h9 >= PUPPET_ENV_HORIZON_RANGES.portrait.minPx &&
        h9 <= PUPPET_ENV_HORIZON_RANGES.portrait.maxPx,
      `9:16 horizon out of 72-76% bounds: ${h9}`,
    );
  }
});

test("Sprint 1 visual modules satisfy pure-code SVG rules and strict Track 1 vs Track 2 isolation", () => {
  const files = {
    ambient: path.join(PUPPETS_DIR, "AmbientWorldFX.tsx"),
    noir16x9: path.join(PUPPETS_DIR, "NoirStage16x9.tsx"),
    puppetAct: path.join(PUPPETS_DIR, "PuppetActingKit.tsx"),
    puppetEnv: path.join(PUPPETS_DIR, "PuppetEnvironmentPack.tsx"),
  };

  for (const [label, filePath] of Object.entries(files)) {
    const src = fs.readFileSync(filePath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> in ${label}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden image extension in ${label}`);
    assert.equal(/Math\.random\s*\(/i.test(src), false, `Forbidden Math.random() in ${label}`);
    assert.equal(/@keyframes/i.test(src), false, `Forbidden CSS @keyframes in ${label}`);
    assert.ok(src.includes("useId()"), `Expected useId() scoping in ${label}`);
  }

  // Strict Track Isolation: Track 2 files never import Noir visual components
  const puppetActSrc = fs.readFileSync(files.puppetAct, "utf8");
  const puppetEnvSrc = fs.readFileSync(files.puppetEnv, "utf8");
  const noirVisualImports = /(NoirAnatomyKit|NoirStage16x9|NoirVisemeMouth|NoirSculptedHeadBase|NoirBroadTorso34|NoirArticulatedArmIK|NoirLayeredHairPack|NoirComicSplitPanel|NoirImpactFlash|NoirCitySilhouetteBackdrop|NoirRimVignette|NoirGrainBoilOverlay)/;
  assert.equal(noirVisualImports.test(puppetActSrc), false, "Track 2 PuppetActingKit must not import Noir visual components");
  assert.equal(noirVisualImports.test(puppetEnvSrc), false, "Track 2 PuppetEnvironmentPack must not import Noir visual components");

  // Strict Track Isolation: Track 1 NoirStage16x9 never imports Puppet visual components
  const noir16x9Src = fs.readFileSync(files.noir16x9, "utf8");
  const puppetVisualImports = /(PuppetActingKit|PuppetEnvironmentPack|PuppetStage16x9|PuppetVisemeMouth|PuppetArmIK|AnubisPuppetRig|MythologyCastRigs)/;
  assert.equal(puppetVisualImports.test(noir16x9Src), false, "Track 1 NoirStage16x9 must not import Puppet visual components");

  // Confirm all 5 required PuppetEnvironmentPack sets exist
  for (const envId of ["lab_bench", "city_street", "cosmic_rift", "throne_hall", "control_room"]) {
    assert.ok(puppetEnvSrc.includes(envId), `Missing environment preset: ${envId}`);
  }
});
