import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  DOOMSDAY_ACTS_SHOTS,
  DOOMSDAY_EXPLAINED_OUTRO_FRAMES,
  DOOMSDAY_EXPLAINED_OUTRO_START,
  DOOMSDAY_EXPLAINED_SHOTS,
  DOOMSDAY_EXPLAINED_TOTAL_FRAMES,
  DOOMSDAY_MAX_HOLD_FRAMES,
  DOOMSDAY_SFX_CUES,
  DOOMSDAY_VISEME_SPANS,
} from "../compositions/doomsdayExplained/timelineData";
import {
  DOOMSDAY_EXPLAINED_THUMB_SAFE_ZONE,
  DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT,
} from "../compositions/doomsdayExplained/DoomsdayExplainedThumb";

const REMOTION_ROOT = fs.existsSync(path.resolve(process.cwd(), "src", "Root.tsx"))
  ? process.cwd()
  : path.resolve(process.cwd(), "remotion-engine");
const REPO_ROOT = path.resolve(REMOTION_ROOT, "..");
const ESSAY_DIR = path.join(REMOTION_ROOT, "src", "compositions", "doomsdayExplained");

const EXISTING_COMPOSITION_IDS = [
  "MasterTalkingHead",
  "StyleShowcase",
  "DoomCollectorEssay",
  "Doom25DProof",
  "Doom25DEssay",
  "Doom25DEssayV2",
  "DoomPoc10s",
  "SecretWarsEssay",
  "SecretWarsPart1",
  "SecretWarsPart2",
  "LoreFramed16x9Short",
  "LoreFullVerticalShort",
  "HybridLoreEpisode",
  "HybridLoreShort",
  "AnubisVerticalShort",
  "BlackHoleVerticalShort",
  "BlackHoleThumb",
  "BlackHoleCoverVertical",
  "BattleworldVerticalShort",
  "BattleworldThumb",
  "BattleworldCoverVertical",
  "DecemberSkyVerticalShort",
  "DecemberSkyThumb",
  "DecemberSkyCoverVertical",
  "InternetShutdownVerticalShort",
  "InternetShutdownThumb",
  "InternetShutdownCoverVertical",
  "DoomsdaySecretsVerticalShort",
  "DoomsdaySecretsThumb",
  "DoomsdaySecretsCoverVertical",
  "IronManStarkSolutionsVerticalShort",
  "IronManStarkSolutionsThumb",
  "IronManStarkSolutionsCoverVertical",
  "SecretWarsPart2Puppets",
  "SecretWarsPart2Thumb",
] as const;

test("doomsdayExplained modules satisfy 100% pure-code SVG rules and useId() scoping", () => {
  const files = [
    path.join(ESSAY_DIR, "DoomsdayExplainedCast.tsx"),
    path.join(ESSAY_DIR, "DoomsdayExplainedSets.tsx"),
    path.join(ESSAY_DIR, "Acts0To2.tsx"),
    path.join(ESSAY_DIR, "Acts3To4.tsx"),
    path.join(ESSAY_DIR, "Acts5To6.tsx"),
    path.join(ESSAY_DIR, "DoomsdayExplainedEssay.tsx"),
    path.join(ESSAY_DIR, "DoomsdayExplainedThumb.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "NoirPlanetEarth.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "NoirMotionDirector.tsx"),
    path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayRigs.tsx"),
  ];

  for (const fullPath of files) {
    const name = path.basename(fullPath);
    const src = fs.readFileSync(fullPath, "utf8");
    assert.equal(/<\s*Img\b/i.test(src), false, `Forbidden <Img> tag in ${name}`);
    assert.equal(/\.(png|jpg|jpeg|webp)\b/i.test(src), false, `Forbidden raster asset ref in ${name}`);
    assert.equal(/Math\.random\s*\(/i.test(src), false, `Forbidden Math.random() in ${name}`);
    assert.equal(/@keyframes/i.test(src), false, `Forbidden CSS @keyframes in ${name}`);
    if (src.includes("<defs>")) {
      assert.ok(src.includes("useId()"), `Expected useId() scoping for <defs> in ${name}`);
    }
  }
});

test("doomsdayExplained timeline is contiguous, word-locked, zero holds > 3.5s, and >=85% tight/angled", () => {
  assert.ok(DOOMSDAY_EXPLAINED_SHOTS.length >= 220, `Expected >=220 cuts, got ${DOOMSDAY_EXPLAINED_SHOTS.length}`);
  assert.equal(DOOMSDAY_EXPLAINED_SHOTS[0].startFrame, 0);
  assert.equal(DOOMSDAY_EXPLAINED_SHOTS[DOOMSDAY_EXPLAINED_SHOTS.length - 1].endFrame, DOOMSDAY_EXPLAINED_OUTRO_START);
  assert.equal(DOOMSDAY_EXPLAINED_OUTRO_FRAMES, 120);
  assert.equal(DOOMSDAY_EXPLAINED_OUTRO_START + DOOMSDAY_EXPLAINED_OUTRO_FRAMES, DOOMSDAY_EXPLAINED_TOTAL_FRAMES);
  assert.ok(DOOMSDAY_VISEME_SPANS.length > 4000, "Expected rich pre-baked viseme spans");

  let wideCount = 0;
  for (let i = 0; i < DOOMSDAY_EXPLAINED_SHOTS.length; i++) {
    const shot = DOOMSDAY_EXPLAINED_SHOTS[i];
    assert.equal(shot.endFrame - shot.startFrame, shot.durationFrames, `Duration mismatch at ${shot.id}`);
    assert.ok(shot.durationFrames > 0, `Zero-length shot ${shot.id}`);
    assert.ok(shot.durationFrames <= DOOMSDAY_MAX_HOLD_FRAMES, `Hold > 3.5s (105f) at ${shot.id}: ${shot.durationFrames}f`);
    if (i > 0) {
      assert.equal(shot.startFrame, DOOMSDAY_EXPLAINED_SHOTS[i - 1].endFrame, `Gap/overlap at ${shot.id}`);
    }
    if (shot.shotType === "wide_sil") wideCount += 1;
  }

  const tightPct = 1 - wideCount / DOOMSDAY_EXPLAINED_SHOTS.length;
  assert.ok(tightPct >= 0.85, `Expected >=85% tight/angled shots, got ${(tightPct * 100).toFixed(1)}%`);

  // Verify zero Act 4-6 shortcuts
  assert.ok(DOOMSDAY_ACTS_SHOTS.act4 >= 30, "Act 4 cut count too low");
  assert.ok(DOOMSDAY_ACTS_SHOTS.act5 >= 35, "Act 5 cut count too low");
  assert.ok(DOOMSDAY_ACTS_SHOTS.act6 >= 45, "Act 6 cut count too low");
});

test("doomsdayExplained BGM timeline, audio_energy.json, SFX cues, and normalized SRT are valid and BOM-free", () => {
  // Always validate the tracked audio energy JSON used by DoomsdayExplainedEssay (CI-safe)
  const trackedEnergyPath = path.join(REMOTION_ROOT, "src", "explainer25d", "doomsdayExplainedAudioEnergy.json");
  const trackedEnergyBytes = fs.readFileSync(trackedEnergyPath);
  assert.equal(
    trackedEnergyBytes[0] === 0xef && trackedEnergyBytes[1] === 0xbb && trackedEnergyBytes[2] === 0xbf,
    false,
    "BOM in doomsdayExplainedAudioEnergy.json",
  );
  const trackedEnergy = JSON.parse(trackedEnergyBytes.toString("utf8"));
  assert.equal(trackedEnergy.totalFrames, DOOMSDAY_EXPLAINED_TOTAL_FRAMES);
  assert.equal(trackedEnergy.rms.length, DOOMSDAY_EXPLAINED_TOTAL_FRAMES);

  // Local gitignored artifacts (output/ and public/audio/) are verified when present on disk
  const bgmPath = path.join(REPO_ROOT, "output", "doomsday_explained", "bgm_timeline.json");
  if (fs.existsSync(bgmPath)) {
    const bgmBytes = fs.readFileSync(bgmPath);
    assert.equal(bgmBytes[0] === 0xef && bgmBytes[1] === 0xbb && bgmBytes[2] === 0xbf, false, "BOM in bgm_timeline.json");
    const bgm = JSON.parse(bgmBytes.toString("utf8"));
    const moods = new Set(bgm.segments.map((s: { mood: string }) => s.mood));
    for (const required of ["mystery_pulse", "lore_wonder", "hero_march", "dread_doom", "combat_surge", "twist_drop"]) {
      assert.ok(moods.has(required), `Missing mood in bgm_timeline.json: ${required}`);
    }
    const silenceDrops = bgm.segments.filter((s: { transition: string }) => s.transition === "silence_drop");
    assert.ok(silenceDrops.length >= 2, "Expected deliberate silence_drop hits on Loki dead body & Doom unmasking");
  }

  const energyPath = path.join(REMOTION_ROOT, "public", "audio", "doomsday_explained", "audio_energy.json");
  if (fs.existsSync(energyPath)) {
    const energyBytes = fs.readFileSync(energyPath);
    assert.equal(energyBytes[0] === 0xef && energyBytes[1] === 0xbb && energyBytes[2] === 0xbf, false, "BOM in audio_energy.json");
    const energy = JSON.parse(energyBytes.toString("utf8"));
    assert.equal(energy.totalFrames, DOOMSDAY_EXPLAINED_TOTAL_FRAMES);
    assert.equal(energy.rms.length, DOOMSDAY_EXPLAINED_TOTAL_FRAMES);
  }

  const wavPath = path.join(REMOTION_ROOT, "public", "audio", "doomsday_explained", "bgm_dynamic_master.wav");
  if (fs.existsSync(path.join(REMOTION_ROOT, "public", "audio", "doomsday_explained"))) {
    assert.ok(fs.existsSync(wavPath) && fs.statSync(wavPath).size > 1_000_000, "Missing or empty bgm_dynamic_master.wav");
  }

  // SFX cues live under tracked remotion-engine/public/sfx/ and always run in CI
  assert.ok(DOOMSDAY_SFX_CUES.length >= 45, `Expected >=45 SFX cues, got ${DOOMSDAY_SFX_CUES.length}`);
  const maxSfxVol = Math.max(...DOOMSDAY_SFX_CUES.map((c) => c.volume));
  assert.ok(maxSfxVol >= 0.32, `Expected max SFX volume >= 0.32, got ${maxSfxVol}`);
  for (const cue of DOOMSDAY_SFX_CUES) {
    assert.ok(cue.from >= 0 && cue.from < DOOMSDAY_EXPLAINED_OUTRO_START, `SFX out of bounds: ${cue.label}`);
    assert.ok(cue.volume > 0 && cue.volume <= 0.50, `SFX volume too hot: ${cue.label} (${cue.volume})`);
    assert.ok(fs.existsSync(path.join(REMOTION_ROOT, "public", cue.file)), `Missing SFX file: ${cue.file}`);
  }

  const srtPath = path.join(REPO_ROOT, "output", "doomsday_explained", "doomsday_explained.srt");
  if (fs.existsSync(srtPath)) {
    const srtBytes = fs.readFileSync(srtPath);
    assert.equal(srtBytes[0] === 0xef && srtBytes[1] === 0xbb && srtBytes[2] === 0xbf, false, "BOM in SRT");
    const srtFlat = srtBytes.toString("utf8").replace(/\s+/g, " ");
    for (const term of [
      "Yggdrasil",
      "Latveria",
      "Earth-10005",
      "Earth-1127",
      "Earth-96283",
      "Earth-828",
      "Earth-616",
      "Earth-1438",
      "Back in Black",
    ]) {
      assert.ok(srtFlat.includes(term), `Missing normalized term in SRT: ${term}`);
    }
  }
});

test("Root.tsx preserves every existing composition ID and registers DoomsdayExplained compositions", () => {
  const rootSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "Root.tsx"), "utf8");
  for (const id of EXISTING_COMPOSITION_IDS) {
    assert.ok(rootSrc.includes(`id="${id}"`), `Missing preserved composition ID: ${id}`);
  }
  assert.ok(rootSrc.includes('id="DoomsdayExplainedEssay"'));
  assert.ok(rootSrc.includes('id="DoomsdayExplainedThumb"'));
});

test("DoomsdayExplainedThumb obeys 3-element rule, <=3 words, clear duration corner, and zero watermark", () => {
  assert.equal(DOOMSDAY_EXPLAINED_THUMB_SAFE_ZONE.xMin, 1620);
  assert.equal(DOOMSDAY_EXPLAINED_THUMB_SAFE_ZONE.yMin, 900);
  const words = DOOMSDAY_EXPLAINED_THUMB_STAMP_TEXT.trim().split(/\s+/).filter(Boolean);
  assert.ok(words.length >= 1 && words.length <= 3, `Expected <=3 words on thumbnail stamp, got ${words.length}`);

  const thumbSrc = fs.readFileSync(path.join(ESSAY_DIR, "DoomsdayExplainedThumb.tsx"), "utf8");
  assert.equal(thumbSrc.includes("SABLE EXPLAINS"), false, "Thumbnail must have zero watermark");
});

test("doomsdayExplained overhaul enforces <=5 stamps, single WEEKLY BUGLE sign, and updated WatchNextEndScreen", () => {
  const stamped = DOOMSDAY_EXPLAINED_SHOTS.filter((s) => s.stamp !== null);
  assert.ok(stamped.length <= 5, `Expected <=5 NoirComicStamp beats across full essay, got ${stamped.length}`);
  assert.ok(
    stamped.some((s) => s.stamp?.includes("SUBSCRIBE") && s.stamp?.includes("SECRET WARS")),
    "Expected mid-roll SUBSCRIBE · SECRET WARS NEXT stamp",
  );

  const acts0to2Src = fs.readFileSync(path.join(ESSAY_DIR, "Acts0To2.tsx"), "utf8");
  assert.equal(
    acts0to2Src.includes(">\n              {shot.sceneKey === \"weekly_bugle_marquee\""),
    false,
    "Duplicate WEEKLY BUGLE overlay box must stay deleted from Acts0To2.tsx",
  );
  assert.equal(
    acts0to2Src.includes("DAILY BUGLE"),
    false,
    "Duplicate BUGLE text box must stay deleted from Acts0To2.tsx",
  );

  const hudSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "explainer25d", "SecretWarsHUD.tsx"), "utf8");
  assert.ok(
    hudSrc.includes("WATCH NEXT: SECRET WARS EXPLAINED"),
    "WatchNextEndScreen must show WATCH NEXT: SECRET WARS EXPLAINED",
  );
});

test("v3 cinematic polish pass enforces NoirPlanetEarth, NoirPlasmaCannonProp, NoirKineticReadout, fixed Loki, solid Vault pods, and whip cuts", () => {
  const earthConsumers = [
    "DoomsdayExplainedSets.tsx",
    "Acts0To2.tsx",
    "Acts3To4.tsx",
    "Acts5To6.tsx",
  ];
  for (const name of earthConsumers) {
    const src = fs.readFileSync(path.join(ESSAY_DIR, name), "utf8");
    assert.ok(src.includes("import { NoirPlanetEarth }"), `Expected NoirPlanetEarth import in ${name}`);
    assert.ok(src.includes("<NoirPlanetEarth"), `Expected <NoirPlanetEarth> render in ${name}`);
  }

  const setsSrc = fs.readFileSync(path.join(ESSAY_DIR, "DoomsdayExplainedSets.tsx"), "utf8");
  const acts0to2Src = fs.readFileSync(path.join(ESSAY_DIR, "Acts0To2.tsx"), "utf8");
  const acts3to4Src = fs.readFileSync(path.join(ESSAY_DIR, "Acts3To4.tsx"), "utf8");
  const acts5to6Src = fs.readFileSync(path.join(ESSAY_DIR, "Acts5To6.tsx"), "utf8");
  const essaySrc = fs.readFileSync(path.join(ESSAY_DIR, "DoomsdayExplainedEssay.tsx"), "utf8");
  const castSrc = fs.readFileSync(path.join(ESSAY_DIR, "DoomsdayExplainedCast.tsx"), "utf8");
  const rigsSrc = fs.readFileSync(path.join(REMOTION_ROOT, "src", "explainer25d", "puppets", "DoomsdayRigs.tsx"), "utf8");

  assert.ok(setsSrc.includes("<NoirPlasmaCannonProp"), "Expected <NoirPlasmaCannonProp> in DoomsdayExplainedSets.tsx");
  assert.ok(acts0to2Src.includes("<NoirPlasmaCannonProp"), "Expected <NoirPlasmaCannonProp> in Acts0To2.tsx");
  assert.ok(acts3to4Src.includes("<NoirPlasmaCannonProp"), "Expected <NoirPlasmaCannonProp> in Acts3To4.tsx");
  assert.ok(acts0to2Src.includes("<NoirKineticReadout"), "Expected <NoirKineticReadout> in Acts0To2.tsx");
  assert.equal(acts0to2Src.includes("TacticalReadoutCard"), false, "Legacy flat TacticalReadoutCard must stay deleted");
  assert.ok(essaySrc.includes("computeWhipCutTransform"), "Expected computeWhipCutTransform wired in DoomsdayExplainedEssay.tsx");

  // Ban flat stick-outline Vault pods and legacy O_O white-circle eyes on alive Loki
  assert.equal(castSrc.includes('fill="#0B1316" stroke={accent}'), false, "Stick-outline Vault pod silhouette must stay deleted");
  const lokiStart = rigsSrc.indexOf("export const GodLokiMovieRig");
  const lokiEnd = rigsSrc.indexOf("export interface ThorMovieRigProps", lokiStart);
  assert.ok(lokiStart > 0 && lokiEnd > lokiStart, "Expected GodLokiMovieRig bounds");
  const lokiBlock = rigsSrc.slice(lokiStart, lokiEnd);
  assert.equal(/<ellipse[^>]*fill="#FFFDF7"/.test(lokiBlock), false, "Banned O_O white-ellipse eye found in GodLokiMovieRig");
  assert.equal(lokiBlock.includes("buildCartoonMouthSpec"), false, "Banned cartoon mouth found on alive GodLokiMovieRig");
  const lokiCameoStart = castSrc.indexOf("export const LokiCameoCast");
  const lokiCameoEnd = castSrc.indexOf("export const ScottLangCast", lokiCameoStart);
  const lokiCameoBlock = castSrc.slice(lokiCameoStart, lokiCameoEnd);
  assert.equal(/<ellipse[^>]*fill="#FFF/.test(lokiCameoBlock), false, "Banned white-ellipse eye found in LokiCameoCast");
  assert.equal(acts5to6Src.includes('role="peggy" x={-72}'), false, "Floating red rectangle Peggy/James cutout must stay deleted");
});
