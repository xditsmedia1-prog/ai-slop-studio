import assert from "node:assert/strict";
import test from "node:test";
import {
  MATERIAL_TEXTURE_SLOTS,
  disposeMaterialWithTextures,
  disposeSceneResources,
} from "../editorial/ThreeToonStage";
import {
  computeCueFadeOut,
  computeCueFadeWindow,
  computeCueFrameRange,
} from "../editorial/cueTiming";

test("EditorialCueRenderer fade window is strictly monotonic for all durF >= 13", () => {
  for (const durF of [13, 14, 15, 20, 45, 135]) {
    const { exitStart, exitEnd } = computeCueFadeWindow(durF);
    assert.ok(
      exitStart < exitEnd,
      `Expected exitStart (${exitStart}) < exitEnd (${exitEnd}) for durF=${durF}`
    );
    assert.equal(computeCueFadeOut(0, durF), 1);
    assert.equal(computeCueFadeOut(exitStart, durF), 1);
    assert.equal(computeCueFadeOut(exitEnd, durF), 0);
  }

  // Short-sequence safety guard (< 13f) also avoids non-increasing ranges
  const shortWin = computeCueFadeWindow(10);
  assert.ok(shortWin.exitStart < shortWin.exitEnd);
  assert.equal(computeCueFrameRange(1.5, 0.2, 30).durF, 15);
});

test("ThreeToonStage disposal disposes all 7 texture slots, geometries, materials, ramp, and forces context loss", () => {
  const disposed: string[] = [];
  const track = (label: string) => ({
    dispose: () => {
      disposed.push(label);
    },
  });

  const material: Record<string, unknown> = {
    dispose: () => disposed.push("material"),
  };
  for (const slot of MATERIAL_TEXTURE_SLOTS) {
    material[slot] = track(`tex:${slot}`);
  }

  disposeMaterialWithTextures(material);
  for (const slot of MATERIAL_TEXTURE_SLOTS) {
    assert.ok(disposed.includes(`tex:${slot}`), `Missing texture disposal for slot: ${slot}`);
  }
  assert.ok(disposed.includes("material"));

  const sceneDisposed: string[] = [];
  const fakeMesh = {
    geometry: { dispose: () => sceneDisposed.push("geom") },
    material: [
      {
        map: { dispose: () => sceneDisposed.push("arr:map") },
        gradientMap: { dispose: () => sceneDisposed.push("arr:gradientMap") },
        dispose: () => sceneDisposed.push("arr:mat0"),
      },
    ],
  };

  const fakeScene = {
    background: { dispose: () => sceneDisposed.push("scene:bg") },
    environment: { dispose: () => sceneDisposed.push("scene:env") },
    traverse: (cb: (obj: unknown) => void) => cb(fakeMesh),
  };

  disposeSceneResources(
    fakeScene,
    { dispose: () => sceneDisposed.push("ramp") },
    {
      dispose: () => sceneDisposed.push("renderer:dispose"),
      forceContextLoss: () => sceneDisposed.push("renderer:forceContextLoss"),
    }
  );

  for (const expected of [
    "ramp",
    "scene:bg",
    "scene:env",
    "geom",
    "arr:map",
    "arr:gradientMap",
    "arr:mat0",
    "renderer:dispose",
    "renderer:forceContextLoss",
  ]) {
    assert.ok(sceneDisposed.includes(expected), `Expected ${expected} to be disposed`);
  }
});
