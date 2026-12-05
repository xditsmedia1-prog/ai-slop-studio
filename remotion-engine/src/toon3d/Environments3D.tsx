import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  ENV_SHADOW_TINTS,
  TOON_PALETTE,
  createArmorMaterial,
  createEmissiveMaterial,
  createMatteMaterial,
  disposeObject3D,
} from "./materials";

export interface EnvironmentConfig {
  bgHex: number;
  fogHex: number;
  fogNear: number;
  fogFar: number;
}

export const ENV_BG_SETTINGS: Record<string, EnvironmentConfig> = {
  imperial_corridor: { bgHex: 0x141820, fogHex: 0x1b222d, fogNear: 10, fogFar: 28 },
  tatooine_dunes: { bgHex: 0xc77d48, fogHex: 0xd9955e, fogNear: 12, fogFar: 32 },
  jedi_council: { bgHex: 0x4b3c32, fogHex: 0x5c4738, fogNear: 11, fogFar: 28 },
  coruscant_opera: { bgHex: 0x261214, fogHex: 0x2a1416, fogNear: 9, fogFar: 24 },
  chancellor_office: { bgHex: 0x1e1828, fogHex: 0x251d33, fogNear: 9, fogFar: 25 },
  tusken_camp: { bgHex: 0x2a1914, fogHex: 0x351e16, fogNear: 8, fogFar: 22 },
  mustafar_ridge: { bgHex: 0x25100c, fogHex: 0x3d170e, fogNear: 8, fogFar: 24 },
  med_bay_slab: { bgHex: 0x13171e, fogHex: 0x13171e, fogNear: 7, fogFar: 22 },
  death_star_throne: { bgHex: 0x161920, fogHex: 0x161920, fogNear: 9, fogFar: 25 },
};

export interface EnvironmentHandle {
  root: THREE.Group;
  animatedParts: Array<{ obj: THREE.Object3D; kind: "lava" | "sun" | "fire" | "flicker" | "pulseRed" }>;
}

function makeVerticalSkyTexture(stops: Array<[number, string]>): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  for (const [pos, col] of stops) {
    grad.addColorStop(pos, col);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRadialBackdropTexture(centerCol: string, edgeCol: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 145);
  grad.addColorStop(0, centerCol);
  grad.addColorStop(1, edgeCol);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDisplacedBasaltCrag(radius: number, seed: number, mat: THREE.Material): THREE.Mesh {
  const geo = new THREE.DodecahedronGeometry(radius, 1);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 1 + 0.28 * Math.sin(x * 3.7 + seed) * Math.cos(y * 2.9 - seed) + 0.16 * Math.sin(z * 4.3 + seed * 1.7);
    pos.setXYZ(i, x * n, y * (1.25 + 0.2 * n), z * n);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

/**
 * Construct full-bleed matte 3D environments with strong figure-ground separation,
 * back rim directional light (2.4..3.0), and foreground parallax silhouettes.
 */
export function createEnvironmentSet(
  environment: string,
  lightingMood: string,
  scene?: THREE.Scene,
): EnvironmentHandle {
  const root = new THREE.Group();
  root.name = `env_${environment}`;
  const animatedParts: EnvironmentHandle["animatedParts"] = [];

  const bgCfg = ENV_BG_SETTINGS[environment] ?? ENV_BG_SETTINGS.imperial_corridor;
  const isPitchDark = lightingMood === "pitch_dark_led_pulse";
  const isCrimsonCorridor = lightingMood.includes("crimson");
  const isSplitAmberSteel = lightingMood === "split_amber_steel";
  const isShadowSmile = lightingMood === "shadow_smile_rim";
  const isNightmareRed = lightingMood === "nightmare_3am_red";

  if (scene) {
    const overrideBg = isPitchDark
      ? 0x0b0d12
      : isNightmareRed
        ? 0x1d090a
        : isShadowSmile
          ? 0x170d10
          : bgCfg.bgHex;
    const overrideFog = isPitchDark
      ? 0x0b0d12
      : isNightmareRed
        ? 0x260c0e
        : bgCfg.fogHex;
    scene.background = new THREE.Color(overrideBg);
    if (environment === "imperial_corridor") {
      scene.fog = new THREE.FogExp2(isCrimsonCorridor ? 0x261418 : 0x24303e, 0.044);
    } else {
      scene.fog = new THREE.Fog(overrideFog, bgCfg.fogNear, bgCfg.fogFar);
    }
  }

  // Colored shadow & ambient bounce fill (ZERO pure #000000 shadows)
  const shadowTint = ENV_SHADOW_TINTS[environment] ?? ENV_SHADOW_TINTS.imperial_corridor;
  const hemi = new THREE.HemisphereLight(
    isPitchDark ? 0x354057 : isNightmareRed ? 0x702624 : shadowTint.skyHex,
    shadowTint.groundHex,
    isPitchDark ? 0.34 : isShadowSmile ? 0.42 : isNightmareRed ? 0.44 : environment === "tatooine_dunes" ? 0.92 : 0.64,
  );
  root.add(hemi);

  // Soft front-top key light
  const keyColor =
    lightingMood.includes("ember") || lightingMood.includes("volcanic")
      ? 0xffa458
      : lightingMood.includes("surgical")
        ? 0xdcebf2
        : isNightmareRed
          ? 0xd94836
          : 0xffe8cc;
  const keyIntensity = isPitchDark ? 0.32 : isShadowSmile ? 0.72 : isSplitAmberSteel ? 1.15 : 1.75;
  const key = new THREE.DirectionalLight(keyColor, keyIntensity);
  key.position.set(3.8, 5.6, 4.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 24;
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -3;
  root.add(key);

  // Story-driven split lighting, shadow-smile rim, or 3:00 AM nightmare pulse
  if (isSplitAmberSteel) {
    const warmAmber = new THREE.DirectionalLight(0xffb357, 2.2);
    warmAmber.position.set(4.5, 2.6, 2.0);
    const coldSteel = new THREE.DirectionalLight(0x7ca7cf, 2.1);
    coldSteel.position.set(-4.5, 3.0, 2.2);
    root.add(warmAmber, coldSteel);
  } else if (isShadowSmile) {
    const underRim = new THREE.PointLight(TOON_PALETTE.amberGold, 2.4, 5.5);
    underRim.position.set(0.6, 0.72, 0.85);
    root.add(underRim);
  } else if (isNightmareRed) {
    const pulsePt = new THREE.PointLight(TOON_PALETTE.crimsonGlow, 2.2, 8.0);
    pulsePt.position.set(0.0, 1.5, 1.6);
    root.add(pulsePt);
    animatedParts.push({ obj: pulsePt, kind: "pulseRed" });
  }

  // Strong back/rim directional light (2.4..3.0 intensity) tracing clean shoulder & helmet silhouettes
  const rimColor =
    isCrimsonCorridor || lightingMood.includes("volcanic") || isNightmareRed
      ? TOON_PALETTE.crimsonGlow
      : lightingMood.includes("amber") || isShadowSmile
        ? TOON_PALETTE.amberGold
        : lightingMood.includes("surgical")
          ? TOON_PALETTE.diagnosticCyan
          : 0x9ec0de;
  const backRim = new THREE.DirectionalLight(rimColor, isPitchDark ? 2.4 : 2.8);
  backRim.position.set(-2.8, 3.6, -5.2);
  root.add(backRim);

  // Architectural sets
  if (environment === "imperial_corridor") {
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 36),
      createArmorMaterial(TOON_PALETTE.imperialFloor, { roughness: 0.34, metalness: 0.42, textureKind: "metalPanel", repeat: [4, 9] }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -6);
    floor.receiveShadow = true;
    root.add(floor);

    const wallMat = createMatteMaterial(TOON_PALETTE.imperialSlate, { textureKind: "metalPanel", repeat: [8, 2] });
    const ceilingMat = createMatteMaterial(0x1b2029, { textureKind: "metalPanel", repeat: [4, 8] });
    const trimMat = createArmorMaterial(TOON_PALETTE.imperialTrim, { roughness: 0.38, metalness: 0.35 });
    const stripColor = isCrimsonCorridor ? TOON_PALETTE.crimsonGlow : TOON_PALETTE.warmIvory;
    const stripMat = createEmissiveMaterial(stripColor, isCrimsonCorridor ? 1.45 : 0.88);

    // Sealed ceiling & outer corridor walls (zero grey void peeking above arches)
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(14, 34), ceilingMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 4.75, -6);
    root.add(ceiling);

    for (const side of [-1, 1] as const) {
      const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(34, 6), wallMat);
      sideWall.position.set(side * 2.85, 2.4, -6);
      sideWall.rotation.y = side * (-Math.PI / 2);
      root.add(sideWall);
    }

    // Repeating trapezoidal structural ribs & vertical light strips
    for (let i = 0; i < 8; i++) {
      const z = 2.2 - i * 2.6;
      for (const side of [-1, 1] as const) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 5.0, 0.48), i === 0 ? trimMat : wallMat);
        pillar.position.set(side * 2.48, 2.45, z);
        pillar.rotation.z = side * 0.09;
        pillar.castShadow = true;
        root.add(pillar);

        if (i > 0) {
          // Keep foreground top-left wall free of bright vertical light bars so "03 TORTURE FLAWS" reads cleanly
          const hideTopLeft = side === -1 && !isCrimsonCorridor && i <= 3;
          const panelH = hideTopLeft ? 1.15 : 2.3;
          const panelY = hideTopLeft ? 0.68 : 1.85;
          const lightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.07, panelH, 0.24), stripMat);
          lightPanel.position.set(side * 2.18, panelY, z - 1.2);
          root.add(lightPanel);
        }
      }
      const header = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.48, 0.48), wallMat);
      header.position.set(0, 4.55, z);
      root.add(header);
    }

    // Bright backlit misty bulkhead at far end (z = -22) for instant figure-ground pop
    const bulkheadGlowColor = isCrimsonCorridor ? 0x6b2832 : 0x4a5b70;
    const bulkhead = new THREE.Mesh(
      new THREE.PlaneGeometry(9.5, 6.2),
      createEmissiveMaterial(bulkheadGlowColor, 1.15),
    );
    bulkhead.position.set(0, 2.4, -22);
    root.add(bulkhead);

    const bulkheadPoint = new THREE.PointLight(isCrimsonCorridor ? TOON_PALETTE.crimsonGlow : 0x809bb8, 2.5, 24);
    bulkheadPoint.position.set(0, 2.2, -16);
    root.add(bulkheadPoint);
  } else if (environment === "tatooine_dunes") {
    const sandMat = createMatteMaterial(TOON_PALETTE.sandstoneLight, { textureKind: "sandRipple", repeat: [6, 6] });
    const duneMat = createMatteMaterial(TOON_PALETTE.sandstoneMid, { textureKind: "sandRipple", repeat: [3, 3] });
    const darkRock = createMatteMaterial(TOON_PALETTE.sandstoneShadow, { textureKind: "basaltRock", repeat: [2, 2] });

    // Warm vertical sunset sky-dome gradient (#f2c98a horizon -> #c77d48 -> #4c5870 zenith)
    const skyTex = makeVerticalSkyTexture([
      [0.0, "#4c5870"],
      [0.38, "#c77d48"],
      [0.62, "#f2c98a"],
      [1.0, "#d99d62"],
    ]);
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(28, 24, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
    );
    root.add(skyDome);

    const groundGeo = new THREE.PlaneGeometry(34, 34, 24, 24);
    const gPos = groundGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < gPos.count; i++) {
      const gx = gPos.getX(i);
      const gy = gPos.getY(i);
      const zElev = Math.sin(gx * 0.32) * 0.35 + Math.cos(gy * 0.28) * 0.25;
      gPos.setZ(i, Math.abs(gx) < 1.8 && Math.abs(gy) < 1.8 ? 0 : zElev - 0.15);
    }
    groundGeo.computeVertexNormals();
    const ground = new THREE.Mesh(groundGeo, sandMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    root.add(ground);

    // Distant sculpted dune ridges
    for (let i = 0; i < 4; i++) {
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(4.5 + i, 2.2, 7), i % 2 === 0 ? duneMat : darkRock);
      ridge.scale.set(1.8, 0.8, 1.0);
      ridge.position.set(-7 + i * 4.8, 0.65, -10.5 - (i % 2) * 2.5);
      root.add(ridge);
    }

    // Twin suns placed high upper-right (clear of Anakin's body) with glowing additive halos
    const addSun = (x: number, y: number, z: number, r: number, col: number): THREE.Mesh => {
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(r, 22, 18),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.85), fog: false, toneMapped: false }),
      );
      sun.position.set(x, y, z);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(r * 1.75, 18, 14),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.26,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      );
      sun.add(halo);
      root.add(sun);
      return sun;
    };
    const sun1 = addSun(6.4, 7.4, -18.5, 0.95, 0xffe49e);
    const sun2 = addSun(4.8, 6.2, -18.8, 0.62, 0xff7b4d);
    animatedParts.push({ obj: sun1, kind: "sun" }, { obj: sun2, kind: "sun" });

    // Distant moisture vaporator spire silhouettes
    const vapMat = createMatteMaterial(0x524034);
    for (const [vx, vz, vh] of [[-4.8, -11.5, 2.6], [3.6, -12.0, 2.2], [-2.2, -13.5, 1.9]] as const) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.14, vh, 8), vapMat);
      spire.position.set(vx, vh * 0.5, vz);
      const dish = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.08), vapMat);
      dish.position.set(vx, vh * 0.85, vz);
      root.add(spire, dish);
    }

    // Foreground adobe wall column + close vaporator near left/right edge for parallax
    const fgArch = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.6, 0.75), darkRock);
    fgArch.position.set(-2.35, 1.6, 1.8);
    const fgVaporator = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.9, 10), createMatteMaterial(TOON_PALETTE.imperialTrim));
    fgVaporator.position.set(2.45, 1.45, 1.65);
    root.add(fgArch, fgVaporator);
  } else if (environment === "jedi_council") {
    const floorMat = createMatteMaterial(TOON_PALETTE.parchmentCream, { textureKind: "metalPanel", repeat: [4, 4] });
    const pillarMat = createMatteMaterial(TOON_PALETTE.sandstoneLight, { textureKind: "sandRipple", repeat: [2, 3] });
    const chairMat = createMatteMaterial(TOON_PALETTE.robeDarkBrown, { textureKind: "wovenCloth", repeat: [2, 2] });

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.2, 32), floorMat);
    floor.position.set(0, -0.1, 0);
    floor.receiveShadow = true;
    root.add(floor);

    const centerRing = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.2, 32), createMatteMaterial(TOON_PALETTE.sandstoneShadow));
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.set(0, 0.01, 0);
    root.add(centerRing);

    for (let i = -3; i <= 3; i++) {
      const a = i * 0.34;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.4, 14), pillarMat);
      col.position.set(Math.sin(a) * 5.2, 2.7, -Math.cos(a) * 5.2);
      col.castShadow = true;
      root.add(col);
    }

    const skyGlow = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), createEmissiveMaterial(0xe09652, 0.65));
    skyGlow.position.set(0, 2.6, -9.5);
    root.add(skyGlow);

    // Pushed wide outward so chairs never occlude Anakin during orbit/track camera sweeps
    for (const side of [-1, 1] as const) {
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 0.36), chairMat);
      seatBack.position.set(side * 3.05, 0.58, 1.05);
      seatBack.rotation.y = side * -0.58;
      root.add(seatBack);
    }
  } else if (environment === "chancellor_office") {
    const floorMat = createArmorMaterial(0x1f212b, { roughness: 0.38, metalness: 0.42, textureKind: "metalPanel", repeat: [5, 5] });
    const wallMat = createMatteMaterial(TOON_PALETTE.senatorCrimson, { textureKind: "wovenCloth", repeat: [4, 2] });
    const frameMat = createArmorMaterial(0x2a2f3c, { roughness: 0.35, metalness: 0.52 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const skyline = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 9),
      new THREE.MeshBasicMaterial({
        map: makeVerticalSkyTexture([[0.0, "#1c1830"], [0.45, "#4c2c38"], [0.85, "#b3543a"], [1.0, "#e6904c"]]),
        depthWrite: false,
        fog: false,
      }),
    );
    skyline.position.set(0, 2.6, -7.2);
    root.add(skyline);

    const winRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.14, 10, 36), frameMat);
    winRing.position.set(0, 2.1, -5.2);
    root.add(winRing);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.06, 6.2, 0.06), frameMat);
      spoke.position.set(0, 2.1, -5.2);
      spoke.rotation.z = (i / 6) * Math.PI;
      root.add(spoke);
    }
    const officeColL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 0.8), wallMat);
    officeColL.position.set(-3.4, 2.5, -2.5);
    const officeColR = new THREE.Mesh(new THREE.BoxGeometry(0.7, 5.2, 0.8), wallMat);
    officeColR.position.set(3.4, 2.5, -2.5);
    root.add(officeColL, officeColR);
  } else if (environment === "coruscant_opera") {
    const velvetMat = createMatteMaterial(TOON_PALETTE.senatorCrimson, { textureKind: "wovenCloth", repeat: [4, 2] });
    const darkFloor = createMatteMaterial(0x1f1415, { textureKind: "metalPanel", repeat: [4, 4] });
    const brassMat = createArmorMaterial(TOON_PALETTE.amberGold, { roughness: 0.32, metalness: 0.52 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), darkFloor);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.5, 0.5), velvetMat);
    backWall.position.set(0, 3.0, -5.5);
    root.add(backWall);

    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 24, 20),
      createEmissiveMaterial(TOON_PALETTE.amberGold, 0.75, { transparent: true, opacity: 0.58 }),
    );
    orb.position.set(0.2, 2.0, -4.4);
    root.add(orb);
    animatedParts.push({ obj: orb, kind: "sun" });

    const fgColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 4.4, 14), velvetMat);
    fgColumn.position.set(-2.35, 2.2, 1.75);
    const fgRail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 5.2, 10), brassMat);
    fgRail.rotation.z = Math.PI / 2;
    fgRail.position.set(0, 0.92, 1.75);
    root.add(fgColumn, fgRail);
  } else if (environment === "tusken_camp") {
    const desertNight = createMatteMaterial(0x523b2c, { textureKind: "sandRipple", repeat: [6, 6] });
    const rockMat = createMatteMaterial(0x3a2820, { textureKind: "basaltRock", repeat: [2, 2] });
    const tentMat = createMatteMaterial(0x6b5340, { textureKind: "wovenCloth", repeat: [2, 2] });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), desertNight);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    const tent = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.1, 6), tentMat);
    tent.position.set(-1.3, 1.05, -2.6);
    const tent2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.8, 6), tentMat);
    tent2.position.set(1.7, 0.9, -3.4);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 16), createEmissiveMaterial(0xd96b38, 1.15));
    moon.position.set(-2.5, 3.8, -11);
    root.add(tent, tent2, moon);

    const fire = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 7), createEmissiveMaterial(TOON_PALETTE.emberOrange, 2.4, { toneMapped: false }));
    fire.position.set(0.85, 0.25, -0.8);
    const fireLight = new THREE.PointLight(TOON_PALETTE.emberOrange, 1.8, 6.0);
    fireLight.position.set(0.85, 0.65, -0.8);
    root.add(fire, fireLight);
    animatedParts.push({ obj: fire, kind: "fire" });

    const fgRock = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.8, 5), rockMat);
    fgRock.position.set(-2.45, 1.2, 1.75);
    root.add(fgRock);
  } else if (environment === "mustafar_ridge") {
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: TOON_PALETTE.obsidianRock,
      map: createMatteMaterial(TOON_PALETTE.obsidianRock, { textureKind: "basaltRock", repeat: [3, 3] }).map,
      roughness: 0.92,
      metalness: 0.08,
      flatShading: true,
    });
    const ashMat = new THREE.MeshStandardMaterial({
      color: TOON_PALETTE.charcoalAsh,
      map: createMatteMaterial(TOON_PALETTE.charcoalAsh, { textureKind: "basaltRock", repeat: [2, 2] }).map,
      roughness: 0.90,
      metalness: 0.06,
      flatShading: true,
    });
    const lavaMat = createEmissiveMaterial(TOON_PALETTE.emberOrange, 2.35, { toneMapped: false });

    // Jagged volcanic ridge shelf + glowing lava cracks across platform
    const ledge = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.3, 0.85, 11), obsidianMat);
    ledge.position.set(0, -0.42, 0.1);
    ledge.receiveShadow = true;
    root.add(ledge);

    for (let i = 0; i < 4; i++) {
      const crack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 1.3 + (i % 2) * 0.6), lavaMat);
      crack.position.set(-1.1 + i * 0.72, 0.015, 0.2 - (i % 2) * 0.4);
      crack.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.45;
      root.add(crack);
    }

    // Molten lava river below + strong bright orange under-light (intensity 3.5)
    const lava = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), lavaMat);
    lava.rotation.x = -Math.PI / 2;
    lava.position.set(0, -0.86, 0);
    root.add(lava);
    animatedParts.push({ obj: lava, kind: "lava" });

    const underLight = new THREE.DirectionalLight(TOON_PALETTE.emberOrange, 3.5);
    underLight.position.set(0.4, -4.5, 2.2);
    root.add(underLight);

    // Jagged displaced volcanic basalt crags (flatShading: true) replacing smooth cones
    for (let i = 0; i < 6; i++) {
      const crag = createDisplacedBasaltCrag(1.05 + (i % 3) * 0.35, i * 2.3 + 1.1, i % 2 === 0 ? obsidianMat : ashMat);
      crag.position.set(-5.2 + i * 2.1, 0.95 + (i % 2) * 0.4, -6.2 - (i % 3) * 1.6);
      crag.rotation.set(i * 0.4, i * 0.9, i * 0.2);
      root.add(crag);
    }

    // Foreground basalt crag silhouette for parallax
    const fgCrag = createDisplacedBasaltCrag(0.85, 9.7, obsidianMat);
    fgCrag.position.set(2.55, 1.05, 1.85);
    fgCrag.rotation.z = 0.2;
    root.add(fgCrag);
  } else if (environment === "med_bay_slab") {
    const floorMat = createArmorMaterial(0x181c24, { roughness: 0.40, metalness: 0.40, textureKind: "metalPanel", repeat: [5, 5] });
    const slabMat = createArmorMaterial(0x272d38, { roughness: 0.30, metalness: 0.46, textureKind: "metalPanel", repeat: [2, 3] });
    const metalMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.25, metalness: 0.55 });

    // Subtle lit charcoal radial backdrop (#202630 -> #0b0d12) so black boots/chest box silhouettes pop cleanly
    const radialTex = makeRadialBackdropTexture("#202630", "#0b0d12");
    const backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 9),
      new THREE.MeshBasicMaterial({ map: radialTex, depthWrite: false, fog: false }),
    );
    backdrop.position.set(0, 1.6, -6.5);
    root.add(backdrop);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    root.add(floor);

    // Subtle metallic overhead rim gantry arc behind macro/slab scenes
    const gantry = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.09, 10, 32, Math.PI), metalMat);
    gantry.position.set(0, 0.35, -1.5);
    root.add(gantry);

    if (!isPitchDark && !lightingMood.includes("ember_burn")) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.24, 2.8), slabMat);
      slab.position.set(0, -0.55, -0.4);
      slab.receiveShadow = true;
      root.add(slab);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 10), metalMat);
      arm.position.set(2.05, 2.35, 1.45);
      arm.rotation.z = 0.45;
      root.add(arm);
    }
  } else {
    // death_star_throne
    const floorMat = createArmorMaterial(TOON_PALETTE.imperialFloor, { roughness: 0.36, metalness: 0.38, textureKind: "metalPanel", repeat: [4, 4] });
    const trimMat = createArmorMaterial(TOON_PALETTE.imperialTrim, { roughness: 0.3, metalness: 0.45, textureKind: "metalPanel", repeat: [2, 2] });
    const glowMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.1);

    const floor = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 7.0, 0.3, 12), floorMat);
    floor.position.set(0, -0.15, 0);
    floor.receiveShadow = true;
    root.add(floor);

    const windowRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 10, 32), trimMat);
    windowRing.position.set(0, 2.2, -4.5);
    root.add(windowRing);
    for (let i = 0; i < 6; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.08, 5.1, 0.08), trimMat);
      spoke.position.set(0, 2.2, -4.5);
      spoke.rotation.z = (i / 6) * Math.PI;
      root.add(spoke);
    }

    const pitRim = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.06, 8, 32), glowMat);
    pitRim.rotation.x = Math.PI / 2;
    pitRim.position.set(0.45, 0.04, -1.8);
    root.add(pitRim);

    const catwalkPost = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 10), trimMat);
    catwalkPost.position.set(-2.1, 0.65, 1.7);
    const catwalkRail = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.08), trimMat);
    catwalkRail.position.set(-2.2, 1.28, 1.7);
    root.add(catwalkPost, catwalkRail);
  }

  // Layered soft atmospheric depth haze veil behind hero plane for clean depth separation
  if (!isPitchDark) {
    const hazeColor = environment === "tatooine_dunes" ? "#f2c98a" : environment === "mustafar_ridge" ? "#6e2214" : "#222c3c";
    const hazeTex = makeRadialBackdropTexture(hazeColor, "rgba(0,0,0,0)");
    const hazePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 9),
      new THREE.MeshBasicMaterial({ map: hazeTex, transparent: true, opacity: 0.24, depthWrite: false }),
    );
    hazePlane.position.set(0, 2.1, -6.2);
    root.add(hazePlane);
  }

  return { root, animatedParts };
}

export function updateEnvironmentSet(handle: EnvironmentHandle, frame: number, fps: number): void {
  const t = frame / fps;
  for (const item of handle.animatedParts) {
    if (item.kind === "lava") {
      const m = item.obj as THREE.Mesh;
      (m.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.25 + 0.55 * Math.sin(t * 2.8);
    } else if (item.kind === "sun") {
      const s = 1 + 0.025 * Math.sin(t * 1.9);
      item.obj.scale.setScalar(s);
    } else if (item.kind === "fire") {
      item.obj.scale.set(1 + 0.12 * Math.sin(t * 9), 1 + 0.25 * Math.cos(t * 11), 1);
    } else if (item.kind === "pulseRed") {
      const pt = item.obj as THREE.PointLight;
      const beat = Math.pow(Math.max(0, Math.sin(t * 3.8)), 4);
      pt.intensity = 1.4 + beat * 1.9;
    }
  }
}

export interface Environments3DProps {
  scene: THREE.Scene | null;
  parentGroup: THREE.Group | null;
  environment: string;
  lightingMood: string;
  localFrame?: number;
}

export const Environments3D: React.FC<Environments3DProps> = ({
  scene,
  parentGroup,
  environment,
  lightingMood,
  localFrame,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = localFrame ?? globalFrame;
  const ref = useRef<EnvironmentHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createEnvironmentSet(environment, lightingMood, scene ?? undefined);
    parentGroup.add(h.root);
    ref.current = h;
    updateEnvironmentSet(h, frame, fps);
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup, scene, environment, lightingMood, fps]);

  useLayoutEffect(() => {
    if (ref.current) updateEnvironmentSet(ref.current, frame, fps);
  }, [frame, fps]);

  return null;
};
