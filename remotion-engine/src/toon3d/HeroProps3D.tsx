import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  TOON_PALETTE,
  createArmorMaterial,
  createEmissiveMaterial,
  createMatteMaterial,
  disposeObject3D,
} from "./materials";

/* -------------------------------------------------------------------------- */
/* 1. LeadBootsMacro                                                          */
/* -------------------------------------------------------------------------- */

export interface LeadBootsHandle {
  root: THREE.Group;
  clamps: THREE.Group[];
  shockRing: THREE.Mesh;
}

/**
 * Compute camera/floor impact shake impulse (returns [0..1] amplitude) triggered at frame 18.
 */
export function computeLeadBootShakeImpulse(frame: number, fps: number): number {
  if (frame < 18) return 0;
  const elapsed = (frame - 18) / Math.max(1, fps);
  if (elapsed > 0.45) return 0;
  return Math.exp(-elapsed * 11.5) * Math.sin(elapsed * 58);
}

export function createLeadBootsMacro(): LeadBootsHandle {
  const root = new THREE.Group();
  root.name = "leadBootsMacro";

  const floorMat = createArmorMaterial(TOON_PALETTE.imperialFloor, { roughness: 0.44, metalness: 0.38 });
  const bootMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.28, metalness: 0.55 });
  const gunmetalMat = createArmorMaterial(TOON_PALETTE.vaderArmorHighlight, { roughness: 0.30, metalness: 0.55 });
  const leadMat = createMatteMaterial(TOON_PALETTE.leadGrey);
  const boltMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.15);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 2.8), floorMat);
  floor.position.set(0, -0.07, 0);
  floor.receiveShadow = true;
  root.add(floor);

  const clamps: THREE.Group[] = [];
  [-0.46, 0.46].forEach((bx, idx) => {
    const bootGrp = new THREE.Group();
    bootGrp.position.set(bx, 0.0, idx === 0 ? 0.14 : -0.10);
    bootGrp.rotation.y = idx === 0 ? 0.14 : -0.14;

    // Treaded layered sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.72), bootMat);
    sole.position.set(0, 0.08, 0.06);
    sole.castShadow = true;
    bootGrp.add(sole);

    for (let tIdx = -2; tIdx <= 2; tIdx++) {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.07), gunmetalMat);
      tread.position.set(0, 0.018, 0.06 + tIdx * 0.14);
      bootGrp.add(tread);
    }

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), bootMat);
    toeCap.scale.set(1.0, 0.75, 1.35);
    toeCap.position.set(0, 0.13, 0.22);
    bootGrp.add(toeCap);

    // Articulated ankle joint cuff + shin guard armor plate
    const ankleJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 16), gunmetalMat);
    ankleJoint.position.set(0, 0.23, -0.04);
    bootGrp.add(ankleJoint);

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.20, 0.72, 16), bootMat);
    shin.position.set(0, 0.52, -0.08);
    shin.castShadow = true;
    bootGrp.add(shin);

    const shinGuard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 0.12), gunmetalMat);
    shinGuard.position.set(0, 0.54, 0.08);
    bootGrp.add(shinGuard);

    // Heavy lead clamp cuff + glowing red weight lock bar that slams down and vibrates under tension
    const clampGrp = new THREE.Group();
    clampGrp.position.set(0, 0.78, 0.04);

    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.19, 0.58), leadMat);
    cuff.castShadow = true;
    clampGrp.add(cuff);

    const weightBar = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.055, 0.10), boltMat);
    weightBar.position.set(0, 0.0, 0.26);
    clampGrp.add(weightBar);

    const lockBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.58, 12), boltMat);
    lockBolt.rotation.z = Math.PI / 2;
    lockBolt.position.set(0, 0.02, 0.08);
    clampGrp.add(lockBolt);

    bootGrp.add(clampGrp);
    clamps.push(clampGrp);
    root.add(bootGrp);
  });

  const shockRing = new THREE.Mesh(
    new THREE.RingGeometry(0.25, 0.34, 32),
    createEmissiveMaterial(TOON_PALETTE.amberGold, 1.1, { transparent: true, opacity: 0 }),
  );
  shockRing.rotation.x = -Math.PI / 2;
  shockRing.position.set(0, 0.02, 0.02);
  root.add(shockRing);

  return { root, clamps, shockRing };
}

export function updateLeadBootsMacro(handle: LeadBootsHandle, frame: number, fps: number): { shakeImpulse: number } {
  const dropSpring =
    frame < 12
      ? 0
      : spring({
          frame: frame - 14,
          fps,
          config: { damping: 9, stiffness: 280, mass: 0.75 },
        });
  const baseClampY = interpolate(dropSpring, [0, 1], [0.85, 0.17]);
  const tensionVib = frame >= 18 ? Math.sin(frame * 2.6) * 0.009 : 0;
  for (let i = 0; i < handle.clamps.length; i++) {
    handle.clamps[i].position.y = baseClampY + tensionVib * (i === 0 ? 1 : -1);
    const bar = handle.clamps[i].children[1] as THREE.Mesh | undefined;
    if (bar && bar.material instanceof THREE.MeshStandardMaterial) {
      bar.material.emissiveIntensity = frame >= 18 ? 1.25 + 0.45 * Math.sin(frame * 0.65) : 0.7;
    }
  }

  const ringMat = handle.shockRing.material as THREE.MeshStandardMaterial;
  if (frame >= 18 && frame <= 34) {
    const p = (frame - 18) / 16;
    handle.shockRing.scale.setScalar(1 + p * 3.8);
    ringMat.opacity = (1 - p) * 0.78;
  } else {
    ringMat.opacity = 0;
  }

  return { shakeImpulse: computeLeadBootShakeImpulse(frame, fps) };
}

export const LeadBootsMacro: React.FC<{
  parentGroup: THREE.Group | null;
  onShakeImpulse?: (impulse: number) => void;
}> = ({ parentGroup, onShakeImpulse }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<LeadBootsHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createLeadBootsMacro();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (!ref.current) return;
    const { shakeImpulse } = updateLeadBootsMacro(ref.current, frame, fps);
    onShakeImpulse?.(shakeImpulse);
  }, [frame, fps, onShakeImpulse]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 2. BurningSkinGraftsMacro                                                  */
/* -------------------------------------------------------------------------- */

export interface BurningSkinGraftsHandle {
  root: THREE.Group;
  armorShell: THREE.Mesh;
  seams: THREE.Mesh[];
  embers: Array<{ mesh: THREE.Mesh; phase: number; radius: number; speed: number }>;
  glowLight: THREE.PointLight;
}

export function createBurningSkinGraftsMacro(): BurningSkinGraftsHandle {
  const root = new THREE.Group();
  root.name = "burningSkinGraftsMacro";

  // Dark matte shoulder silhouette beneath peeling armor
  const fleshMat = createMatteMaterial(0x1f1417);
  const armorMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.28, metalness: 0.55, side: THREE.DoubleSide });
  const trimMat = createArmorMaterial(TOON_PALETTE.vaderArmorHighlight, { roughness: 0.30, metalness: 0.58 });
  const seamMat = createEmissiveMaterial(TOON_PALETTE.emberOrange, 1.4);
  const veinMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.2);

  // Dark contoured shoulder silhouette + rounded shoulder cap
  const innerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.52, 1.15, 24), fleshMat);
  innerCore.rotation.z = 0.20;
  root.add(innerCore);

  const shoulderDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.57, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
    fleshMat,
  );
  shoulderDome.position.set(-0.11, 0.55, 0);
  shoulderDome.rotation.z = 0.20;
  root.add(shoulderDome);

  // Fine glowing flush scar-grid seams hugging the shoulder core (no thick protruding pipes)
  const seams: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.562, 0.0065, 8, 32, Math.PI * 0.92), i % 2 === 0 ? seamMat : veinMat);
    seam.rotation.x = Math.PI / 2 + (i % 2 === 0 ? 0.22 : -0.22);
    seam.rotation.z = -0.35 + (i - 2) * 0.14;
    seam.position.set(0, -0.30 + i * 0.12, 0);
    root.add(seam);
    seams.push(seam);
  }
  for (let v = -3; v <= 3; v++) {
    const vein = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.88, 0.014), veinMat);
    vein.position.set(Math.sin(v * 0.32) * 0.555, 0.0, Math.cos(v * 0.32) * 0.555);
    vein.rotation.y = v * 0.32;
    vein.rotation.z = (v % 2 === 0 ? 1 : -1) * 0.20;
    root.add(vein);
    seams.push(vein);
  }

  // Curved Vader shoulder pauldron plate peeling cleanly away from shoulder
  const pauldronGrp = new THREE.Group();
  const armorShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.63, 1.04, 22, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
    armorMat,
  );
  armorShell.rotation.z = 0.20;
  armorShell.castShadow = true;
  const pauldronRim = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.028, 8, 22, Math.PI * 0.88), trimMat);
  pauldronRim.rotation.x = Math.PI / 2;
  pauldronRim.rotation.z = -Math.PI * 0.44;
  pauldronRim.position.set(-0.08, 0.48, 0);
  pauldronGrp.add(armorShell, pauldronRim);
  root.add(pauldronGrp);

  // Subtle rising embers
  const embers: BurningSkinGraftsHandle["embers"] = [];
  const emberMat = createEmissiveMaterial(TOON_PALETTE.sparkYellow, 1.55);
  for (let i = 0; i < 14; i++) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.006, 8, 8), emberMat);
    root.add(mesh);
    embers.push({
      mesh,
      phase: (i / 14) * Math.PI * 2,
      radius: 0.58 + (i % 4) * 0.07,
      speed: 0.65 + (i % 5) * 0.14,
    });
  }

  const glowLight = new THREE.PointLight(TOON_PALETTE.emberOrange, 1.7, 4.0);
  glowLight.position.set(0.35, 0.2, 0.95);
  root.add(glowLight);

  return { root, armorShell: pauldronGrp as unknown as THREE.Mesh, seams, embers, glowLight };
}

export function updateBurningSkinGraftsMacro(handle: BurningSkinGraftsHandle, frame: number, fps: number): void {
  const t = frame / fps;
  const peel = interpolate(frame, [6, 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - peel, 3);

  handle.armorShell.position.set(-0.42 * eased, 0.12 * eased, -0.36 * eased);
  handle.armorShell.rotation.y = -0.68 * eased;

  const pulse = 1.05 + 0.55 * Math.sin(t * 6.5);
  for (const s of handle.seams) {
    (s.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
  }
  handle.glowLight.intensity = 1.1 + 0.7 * Math.sin(t * 6.5);

  for (const e of handle.embers) {
    const cycle = (t * e.speed + e.phase) % 1;
    const angle = e.phase + Math.sin(t * 2 + e.phase) * 0.25;
    e.mesh.position.set(
      Math.sin(angle) * e.radius * 0.65,
      -0.45 + cycle * 1.45,
      Math.cos(angle) * e.radius * 0.55 + 0.28,
    );
    const s = Math.sin(cycle * Math.PI);
    e.mesh.scale.setScalar(Math.max(0.05, s));
  }
}

export const BurningSkinGraftsMacro: React.FC<{ parentGroup: THREE.Group | null }> = ({ parentGroup }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ref = useRef<BurningSkinGraftsHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createBurningSkinGraftsMacro();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (ref.current) updateBurningSkinGraftsMacro(ref.current, frame, fps);
  }, [frame, fps]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 3. BlinkingChestBoxMacro                                                   */
/* -------------------------------------------------------------------------- */

export interface BlinkingChestBoxHandle {
  root: THREE.Group;
  leds: Array<{ mesh: THREE.Mesh; offset: number; light?: THREE.PointLight }>;
}

export function createBlinkingChestBoxMacro(): BlinkingChestBoxHandle {
  const root = new THREE.Group();
  root.name = "blinkingChestBoxMacro";

  const chassisMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.30, metalness: 0.52 });
  const bevelMat = createArmorMaterial(0x525b6b, { roughness: 0.26, metalness: 0.62 });
  const slotSilver = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.22, metalness: 0.65 });

  // Matte dark armor chassis + gunmetal outer bevel trim frame
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.62, 0.36), chassisMat);
  chassis.castShadow = true;
  root.add(chassis);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.46, 0.08), bevelMat);
  bezel.position.set(0, 0, 0.20);
  root.add(bezel);

  // 3 vertical silver slot bars on middle row
  for (let i = 0; i < 3; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.06), slotSilver);
    slot.position.set(-0.34 + i * 0.34, 0.24, 0.25);
    root.add(slot);
  }

  // Beveled metal rocker switches along bottom row
  for (let i = 0; i < 4; i++) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.10), slotSilver);
    sw.position.set(-0.39 + i * 0.26, -0.34, 0.26);
    sw.rotation.x = i % 2 === 0 ? 0.18 : -0.18;
    root.add(sw);
  }

  // 6 LED indicators synced to the 3 evenly spaced medical pips (+0.3s, +1.4s, +2.5s) casting point-light glow
  const ledColors = [
    TOON_PALETTE.crimsonGlow,
    TOON_PALETTE.diagnosticCyan,
    TOON_PALETTE.diagnosticWhite,
    TOON_PALETTE.crimsonGlow,
    TOON_PALETTE.amberGold,
    TOON_PALETTE.diagnosticCyan,
  ];
  const leds: BlinkingChestBoxHandle["leds"] = [];
  for (let i = 0; i < 6; i++) {
    const col = ledColors[i];
    const mat = createEmissiveMaterial(col, 0.2, { toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.05), mat);
    const row = Math.floor(i / 3);
    const colIdx = i % 3;
    mesh.position.set(-0.34 + colIdx * 0.34, row === 0 ? 0.56 : -0.06, 0.26);
    root.add(mesh);

    let light: THREE.PointLight | undefined;
    if (i < 3) {
      light = new THREE.PointLight(col, 0.4, 3.2);
      light.position.set(mesh.position.x, mesh.position.y, 0.65);
      root.add(light);
    }
    leds.push({ mesh, offset: i, light });
  }

  return { root, leds };
}

export function updateBlinkingChestBoxMacro(handle: BlinkingChestBoxHandle, frame: number, fps = 30): void {
  // Sync primary LED flashes directly to the 3 evenly spaced chest-box audio pips (+0.3s, +1.4s, +2.5s)
  const tSec = frame / Math.max(1, fps);
  const pipTimes = [0.3, 1.4, 2.5];
  const nearPip = pipTimes.some((pt) => tSec >= pt - 0.05 && tSec <= pt + 0.32);

  handle.leds.forEach((led, idx) => {
    const cyclePhase = (frame + idx * 4) % 33;
    const active = nearPip ? idx % 2 === 0 || idx < 3 : cyclePhase < 7;
    const mat = led.mesh.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = nearPip ? 2.8 : active ? 2.2 : 0.18;
    if (led.light) {
      led.light.intensity = nearPip ? 2.2 : active ? 0.9 : 0.12;
    }
  });
}

export const BlinkingChestBoxMacro: React.FC<{ parentGroup: THREE.Group | null }> = ({ parentGroup }) => {
  const frame = useCurrentFrame();
  const ref = useRef<BlinkingChestBoxHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createBlinkingChestBoxMacro();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (ref.current) updateBlinkingChestBoxMacro(ref.current, frame);
  }, [frame]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 4. BlasterBoltsFX                                                          */
/* -------------------------------------------------------------------------- */

interface BoltSpec {
  mesh: THREE.Mesh;
  spark: THREE.Group;
  hitFrame: number;
  startX: number;
  startY: number;
  deflectDirX: number;
  deflectDirY: number;
}

export interface BlasterBoltsHandle {
  root: THREE.Group;
  bolts: BoltSpec[];
}

export function createBlasterBoltsFX(): BlasterBoltsHandle {
  const root = new THREE.Group();
  root.name = "blasterBoltsFX";

  const boltMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 2.4, { toneMapped: false });
  const sparkMat = createEmissiveMaterial(TOON_PALETTE.sparkYellow, 2.8, { toneMapped: false });
  const bolts: BoltSpec[] = [];

  const presets = [
    { hitFrame: 12, startX: -1.4, startY: 1.5, dx: 1.8, dy: 0.7 },
    { hitFrame: 26, startX: 1.6, startY: 1.25, dx: -1.6, dy: 1.1 },
    { hitFrame: 42, startX: -0.9, startY: 1.1, dx: 1.4, dy: -0.6 },
    { hitFrame: 58, startX: 1.2, startY: 1.65, dx: -1.9, dy: 0.5 },
  ];

  for (const p of presets) {
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.55, 6, 10), boltMat);
    mesh.rotation.x = Math.PI / 2;
    root.add(mesh);

    const spark = new THREE.Group();
    for (let s = 0; s < 6; s++) {
      const bit = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), sparkMat);
      const a = (s / 6) * Math.PI * 2;
      bit.position.set(Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.08);
      spark.add(bit);
    }
    spark.visible = false;
    root.add(spark);

    bolts.push({
      mesh,
      spark,
      hitFrame: p.hitFrame,
      startX: p.startX,
      startY: p.startY,
      deflectDirX: p.dx,
      deflectDirY: p.dy,
    });
  }

  return { root, bolts };
}

export function updateBlasterBoltsFX(handle: BlasterBoltsHandle, frame: number): void {
  for (const b of handle.bolts) {
    const localF = frame % 72;
    const dt = localF - b.hitFrame;
    const hitPoint = new THREE.Vector3(b.startX * 0.12, b.startY - 0.1, 0.34);

    if (dt < 0 && dt >= -12) {
      const u = (dt + 12) / 12;
      b.mesh.visible = true;
      b.mesh.position.set(
        THREE.MathUtils.lerp(b.startX, hitPoint.x, u),
        THREE.MathUtils.lerp(b.startY, hitPoint.y, u),
        THREE.MathUtils.lerp(4.4, hitPoint.z, u),
      );
      b.mesh.rotation.set(Math.PI / 2, 0, -b.startX * 0.25);
    } else if (dt >= 0 && dt <= 10) {
      const u = dt / 10;
      b.mesh.visible = true;
      b.mesh.position.set(
        hitPoint.x + b.deflectDirX * u * 2.2,
        hitPoint.y + b.deflectDirY * u * 1.4,
        hitPoint.z + u * 2.6,
      );
      b.mesh.rotation.set(Math.PI / 2, b.deflectDirX * 0.45, 0);
    } else {
      b.mesh.visible = false;
    }

    // 3-frame bright yellow-orange ricochet spark burst
    if (dt >= 0 && dt < 3) {
      b.spark.visible = true;
      b.spark.position.copy(hitPoint);
      b.spark.scale.setScalar(1.0 + dt * 0.55);
      b.spark.rotation.z = dt * 0.8;
    } else {
      b.spark.visible = false;
    }
  }
}

export const BlasterBoltsFX: React.FC<{ parentGroup: THREE.Group | null }> = ({ parentGroup }) => {
  const frame = useCurrentFrame();
  const ref = useRef<BlasterBoltsHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createBlasterBoltsFX();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (ref.current) updateBlasterBoltsFX(ref.current, frame);
  }, [frame]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 5. RedSaberIgnite                                                          */
/* -------------------------------------------------------------------------- */

export interface RedSaberIgniteHandle {
  root: THREE.Group;
  bladePivot: THREE.Group;
  bladeLight: THREE.PointLight;
}

export function createRedSaberIgnite(): RedSaberIgniteHandle {
  const root = new THREE.Group();
  root.name = "redSaberIgnite";

  const chromeMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.22, metalness: 0.65 });
  const gripMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.35, metalness: 0.35 });
  const coreMat = createEmissiveMaterial(0xfff0ed, 2.8, { toneMapped: false });
  const haloMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 2.2, {
    toneMapped: false,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.58, 16), chromeMat);
  hilt.position.set(0, -0.32, 0);
  root.add(hilt);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.26, 0.03), gripMat);
    fin.position.set(Math.cos(a) * 0.068, -0.45, Math.sin(a) * 0.068);
    fin.rotation.y = -a;
    root.add(fin);
  }

  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.062, 0.14, 16), gripMat);
  shroud.position.set(0, 0.02, 0);
  root.add(shroud);

  // Blade extends upward from y = 0.08
  const bladePivot = new THREE.Group();
  bladePivot.position.set(0, 0.08, 0);
  root.add(bladePivot);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.85, 12), coreMat);
  core.position.set(0, 0.925, 0);
  bladePivot.add(core);

  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 1.88, 14), haloMat);
  halo.position.set(0, 0.94, 0);
  bladePivot.add(halo);

  const bladeLight = new THREE.PointLight(TOON_PALETTE.crimsonGlow, 0, 5.5);
  bladeLight.position.set(0, 0.9, 0.45);
  root.add(bladeLight);

  return { root, bladePivot, bladeLight };
}

export function updateRedSaberIgnite(handle: RedSaberIgniteHandle, frame: number): void {
  const t = interpolate(frame, [10, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - t, 3);
  const flicker = eased > 0.05 ? 1 + 0.025 * Math.sin(frame * 1.7) : 1;

  handle.bladePivot.scale.set(eased > 0.01 ? flicker : 0.001, Math.max(0.001, eased), eased > 0.01 ? flicker : 0.001);
  handle.bladePivot.visible = eased > 0.005;
  handle.bladeLight.intensity = eased * (1.75 + 0.2 * Math.sin(frame * 1.4));
}

export const RedSaberIgnite: React.FC<{ parentGroup: THREE.Group | null }> = ({ parentGroup }) => {
  const frame = useCurrentFrame();
  const ref = useRef<RedSaberIgniteHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createRedSaberIgnite();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (ref.current) updateRedSaberIgnite(ref.current, frame);
  }, [frame]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 6. FourBetrayalMonoliths                                                   */
/* -------------------------------------------------------------------------- */

export interface FourBetrayalMonolithsHandle {
  root: THREE.Group;
  slabs: Array<{
    group: THREE.Group;
    emblemMat: THREE.MeshStandardMaterial;
    rimLight: THREE.PointLight;
  }>;
}

export function createFourBetrayalMonoliths(): FourBetrayalMonolithsHandle {
  const root = new THREE.Group();
  root.name = "fourBetrayalMonoliths";

  const slabMat = createMatteMaterial(TOON_PALETTE.imperialSlate);
  const trimMat = createArmorMaterial(TOON_PALETTE.imperialTrim, { roughness: 0.4, metalness: 0.35 });
  const slabs: FourBetrayalMonolithsHandle["slabs"] = [];

  const positions: Array<[number, number, number]> = [
    [-1.45, 0.0, -0.8],
    [-0.55, 0.0, -2.0],
    [0.55, 0.0, -2.0],
    [1.45, 0.0, -0.8],
  ];

  positions.forEach((pos, idx) => {
    const grp = new THREE.Group();
    grp.position.set(pos[0], pos[1], pos[2]);
    grp.rotation.y = pos[0] < 0 ? 0.24 : -0.24;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.35, 0.28), slabMat);
    slab.position.set(0, 1.18, 0);
    slab.castShadow = true;
    grp.add(slab);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.32), trimMat);
    frameTop.position.set(0, 2.36, 0);
    grp.add(frameTop);

    // Distinct engraved relief glyph per betrayal (#0 chains, #1 council, #2 opera mask, #3 lava fracture)
    const emblemMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 0.25);
    const glyphGrp = new THREE.Group();
    glyphGrp.position.set(0, 1.35, 0.16);

    if (idx === 0) {
      // Chains: two interlocking rings
      const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 20), emblemMat);
      r1.position.set(-0.07, 0.04, 0);
      const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.024, 8, 20), emblemMat);
      r2.position.set(0.07, -0.04, 0);
      glyphGrp.add(r1, r2);
    } else if (idx === 1) {
      // Council ring: broken concentric ring
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.026, 8, 24, Math.PI * 1.65), emblemMat);
      ring.rotation.z = 0.25;
      glyphGrp.add(ring);
    } else if (idx === 2) {
      // Opera mask: stylized split oval
      const halfL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.03), emblemMat);
      halfL.position.set(-0.07, 0.02, 0);
      const halfR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.03), emblemMat);
      halfR.position.set(0.07, -0.03, 0);
      glyphGrp.add(halfL, halfR);
    } else {
      // Lava fracture: jagged diagonal bolt segments
      const seg1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), emblemMat);
      seg1.position.set(-0.04, 0.10, 0);
      seg1.rotation.z = 0.35;
      const seg2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.03), emblemMat);
      seg2.position.set(0.04, -0.10, 0);
      seg2.rotation.z = -0.35;
      glyphGrp.add(seg1, seg2);
    }

    grp.add(glyphGrp);

    const rimLight = new THREE.PointLight(TOON_PALETTE.crimsonGlow, 0.15, 2.8);
    rimLight.position.set(0, 1.4, 0.65);
    grp.add(rimLight);

    root.add(grp);
    slabs.push({ group: grp, emblemMat, rimLight });
  });

  return { root, slabs };
}

export function updateFourBetrayalMonoliths(handle: FourBetrayalMonolithsHandle, frame: number): void {
  handle.slabs.forEach((s, idx) => {
    const startF = idx * 14;
    const glow = interpolate(frame, [startF, startF + 12], [0.2, 1.6], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    s.emblemMat.emissiveIntensity = glow;
    s.rimLight.intensity = glow * 0.9;
  });
}

export const FourBetrayalMonoliths: React.FC<{ parentGroup: THREE.Group | null }> = ({ parentGroup }) => {
  const frame = useCurrentFrame();
  const ref = useRef<FourBetrayalMonolithsHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const h = createFourBetrayalMonoliths();
    parentGroup.add(h.root);
    ref.current = h;
    return () => {
      parentGroup.remove(h.root);
      disposeObject3D(h.root);
      ref.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    if (ref.current) updateFourBetrayalMonoliths(ref.current, frame);
  }, [frame]);

  return null;
};

/* -------------------------------------------------------------------------- */
/* 7. SuitTargetPins, MedicalHolo, SlaveCollar, IronBars, MustafarEmbers & Co */
/* -------------------------------------------------------------------------- */

export const MACRO_ONLY_HERO_PROPS = new Set([
  "weighted_boots_clamps",
  "burning_skin_grafts",
  "chest_box_leds",
]);

export function computeBlasterRicochetShake(localFrame: number, heroProp: string): number {
  if (heroProp !== "blaster_ricochet_sparks" && heroProp !== "blaster_bolts_incoming") return 0;
  const hitFrames = [12, 26, 42, 58];
  const f = localFrame % 72;
  for (const hf of hitFrames) {
    const dt = f - hf;
    if (dt >= 0 && dt < 3) {
      return (heroProp === "blaster_ricochet_sparks" ? 1.0 : 0.45) * (1 - dt / 3);
    }
  }
  return 0;
}

interface GenericPropController {
  root: THREE.Group;
  update: (localFrame: number, fps: number, shotDurationSec: number) => { shakeImpulse?: number };
}

function buildSuitPinsController(): GenericPropController {
  const root = new THREE.Group();
  const targets: Array<{ pos: [number, number, number]; popFrame: number }> = [
    { pos: [0.22, 0.18, 0.28], popFrame: 8 },
    { pos: [0.54, 1.50, 0.18], popFrame: 20 },
    { pos: [0.02, 1.24, 0.40], popFrame: 32 },
  ];
  const pins: Array<{ grp: THREE.Group; ring: THREE.Mesh; popFrame: number }> = [];

  const whiteReticleMat = createEmissiveMaterial(TOON_PALETTE.diagnosticWhite, 1.35, { transparent: true, opacity: 0.92 });
  const crimsonReticleMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.55);

  for (const t of targets) {
    const grp = new THREE.Group();
    grp.position.set(t.pos[0], t.pos[1], t.pos[2]);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.20, 8), whiteReticleMat);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 0, 0.10);
    grp.add(stem);

    // Sleek crisp crimson center reticle dot
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), crimsonReticleMat);
    head.position.set(0, 0, 0.20);
    grp.add(head);

    // Thin white HUD reticle ring + 4 hairline crosshair ticks
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.004, 8, 32), whiteReticleMat);
    ring.position.set(0, 0, 0.20);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.004, 0.004), crimsonReticleMat);
      tick.position.set(Math.cos(a) * 0.085, Math.sin(a) * 0.085, 0);
      tick.rotation.z = a;
      ring.add(tick);
    }
    grp.add(ring);

    root.add(grp);
    pins.push({ grp, ring, popFrame: t.popFrame });
  }

  return {
    root,
    update: (frame, fps) => {
      for (const p of pins) {
        const s =
          frame < p.popFrame
            ? 0.001
            : spring({
                frame: frame - p.popFrame,
                fps,
                config: { damping: 10, stiffness: 260, mass: 0.65 },
              });
        p.grp.scale.setScalar(Math.max(0.001, s));
        p.grp.visible = frame >= p.popFrame;
        const pulse = 1 + 0.25 * Math.sin((frame / fps) * 5.0 + p.popFrame);
        p.ring.scale.setScalar(pulse);
      }
      return {};
    },
  };
}

function buildMedicalHoloController(): GenericPropController {
  const root = new THREE.Group();
  const scanMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.45, {
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const hoopMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.35, {
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  // Vertical crimson-amber scanner ring (zero blue-purple slop)
  const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 10, 48), scanMat);
  scanRing.rotation.x = Math.PI / 2;
  root.add(scanRing);

  const hoopA = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.018, 8, 48), hoopMat);
  hoopA.position.set(0.45, 1.15, 0);
  hoopA.rotation.x = 0.42;
  root.add(hoopA);

  const hoopB = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.016, 8, 48), scanMat);
  hoopB.position.set(0.45, 1.15, 0);
  hoopB.rotation.y = 0.6;
  root.add(hoopB);

  const scanLight = new THREE.PointLight(TOON_PALETTE.amberGold, 1.4, 4.5);
  root.add(scanLight);

  return {
    root,
    update: (frame, fps) => {
      const t = frame / fps;
      const scanY = 0.2 + ((Math.sin(t * 2.4) + 1) * 0.5) * 1.65;
      scanRing.position.set(0.45, scanY, 0);
      scanLight.position.set(0.45, scanY, 0.65);
      hoopA.rotation.z = t * 1.15;
      hoopB.rotation.x = -t * 0.95;
      return {};
    },
  };
}

function buildSlaveCollarShadowController(): GenericPropController {
  const root = new THREE.Group();
  const ironMat = createMatteMaterial(TOON_PALETTE.cloakCharcoal);
  const redDotMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.6);

  // Snug neck-scale iron collar around Young Anakin + blinking transponder
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.026, 10, 24), ironMat);
  collar.rotation.x = Math.PI / 2 - 0.08;
  collar.position.set(0, 1.04, 0.16);
  root.add(collar);

  const transponder = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), redDotMat);
  transponder.position.set(0.11, 1.03, 0.28);
  root.add(transponder);

  // Dark diagonal shadow-bar rails projected across floor sand
  const barShadowMat = createMatteMaterial(0x2e2118, { transparent: true, opacity: 0.42 });
  for (let i = -2; i <= 2; i++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 4.6), barShadowMat);
    strip.position.set(i * 0.58, 0.02, 0.4);
    strip.rotation.y = 0.28;
    root.add(strip);
  }

  return {
    root,
    update: (frame) => {
      const blink = frame % 20 < 8;
      redDotMat.emissiveIntensity = blink ? 2.1 : 0.2;
      return {};
    },
  };
}

function buildClosingIronBarsController(): GenericPropController {
  const root = new THREE.Group();
  const ironMat = createArmorMaterial(0x181a1f, { roughness: 0.35, metalness: 0.4 });
  const leftBars: THREE.Mesh[] = [];
  const rightBars: THREE.Mesh[] = [];

  for (let i = 0; i < 4; i++) {
    const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.6, 12), ironMat);
    lb.position.set(-2.6 + i * 0.26, 1.4, 1.15);
    lb.castShadow = true;
    root.add(lb);
    leftBars.push(lb);

    const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.6, 12), ironMat);
    rb.position.set(2.6 - i * 0.26, 1.4, 1.15);
    rb.castShadow = true;
    root.add(rb);
    rightBars.push(rb);
  }

  return {
    root,
    update: (frame, fps, shotDurationSec) => {
      const totalF = Math.max(45, Math.round(shotDurationSec * Math.max(1, fps)));
      const closeP = interpolate(frame, [0, totalF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const eased = 1 - Math.pow(1 - closeP, 2);
      leftBars.forEach((b, i) => {
        b.position.x = -2.95 + eased * 1.95 - i * 0.34;
      });
      rightBars.forEach((b, i) => {
        b.position.x = 2.95 - eased * 1.95 + i * 0.34;
      });
      return {};
    },
  };
}

function buildMustafarEmbersController(): GenericPropController {
  const root = new THREE.Group();
  const emberMat = createEmissiveMaterial(TOON_PALETTE.emberOrange, 2.3, { toneMapped: false });
  const sparkMat = createEmissiveMaterial(TOON_PALETTE.sparkYellow, 2.6, { toneMapped: false });
  const ashMat = createMatteMaterial(TOON_PALETTE.charcoalAsh);
  const parts: Array<{ mesh: THREE.Mesh; bx: number; bz: number; speed: number; phase: number }> = [];

  for (let i = 0; i < 24; i++) {
    const mat = i % 4 === 0 ? ashMat : i % 3 === 0 ? sparkMat : emberMat;
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.028 + (i % 3) * 0.012, 8, 8), mat);
    root.add(m);
    parts.push({
      mesh: m,
      bx: ((i * 37) % 36 - 18) * 0.14,
      bz: ((i * 53) % 24 - 10) * 0.12,
      speed: 0.45 + (i % 5) * 0.16,
      phase: (i / 24) * Math.PI * 2,
    });
  }

  return {
    root,
    update: (frame, fps) => {
      const t = frame / fps;
      for (const p of parts) {
        const cycle = (t * p.speed + p.phase) % 1;
        p.mesh.position.set(
          p.bx + Math.sin(t * 2.2 + p.phase) * 0.24,
          0.08 + cycle * 2.5,
          p.bz + Math.cos(t * 1.8 + p.phase) * 0.18,
        );
        const s = Math.sin(cycle * Math.PI);
        p.mesh.scale.setScalar(Math.max(0.08, s));
      }
      return {};
    },
  };
}

function buildLightsaberBladeMesh(colorHex: number, hiltColorHex: number, length = 1.65): THREE.Group {
  const grp = new THREE.Group();
  const hiltMat = createArmorMaterial(hiltColorHex, { roughness: 0.25, metalness: 0.62 });
  const coreMat = createEmissiveMaterial(0xf8fcff, 2.8, { toneMapped: false });
  const haloMat = createEmissiveMaterial(colorHex, 2.2, { toneMapped: false, transparent: true, opacity: 0.56, depthWrite: false });

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.42, 12), hiltMat);
  const bladeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, length, 10), coreMat);
  bladeCore.position.set(0, 0.21 + length * 0.5, 0);
  const bladeHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, length + 0.04, 12), haloMat);
  bladeHalo.position.set(0, 0.21 + length * 0.5, 0);
  grp.add(hilt, bladeCore, bladeHalo);
  return grp;
}

function buildThematicFallbackController(heroProp: string): GenericPropController {
  const root = new THREE.Group();

  if (heroProp === "slave_tracker_capsule") {
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.22, 6, 12),
      createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.28, metalness: 0.55 }),
    );
    body.position.set(0.28, 1.05, 0.72);
    body.rotation.z = 0.55;
    const core = new THREE.Mesh(
      new THREE.TorusGeometry(0.16, 0.022, 8, 24),
      createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.7),
    );
    core.position.copy(body.position);
    root.add(body, core);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        body.rotation.y = t * 1.8;
        core.rotation.x = t * 2.4;
        core.scale.setScalar(1 + 0.15 * Math.sin(t * 8));
        return {};
      },
    };
  }

  if (heroProp === "perimeter_red_line") {
    const beamMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 2.4, { toneMapped: false });
    const pylonMat = createArmorMaterial(TOON_PALETTE.imperialFloor, { roughness: 0.4, metalness: 0.45 });
    const lineStrip = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.04, 0.09), beamMat);
    lineStrip.position.set(0.15, 0.03, 0.52);
    lineStrip.rotation.y = -0.18;
    root.add(lineStrip);

    const caps: THREE.Mesh[] = [];
    for (const px of [-2.4, 2.6]) {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.85, 10), pylonMat);
      pylon.position.set(px, 0.42, 0.52 - px * 0.18);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), beamMat);
      beacon.position.set(px, 0.88, 0.52 - px * 0.18);
      root.add(pylon, beacon);
      caps.push(beacon);
    }
    const perimLight = new THREE.PointLight(TOON_PALETTE.crimsonGlow, 1.4, 5.5);
    perimLight.position.set(0.2, 0.4, 0.55);
    root.add(perimLight);
    return {
      root,
      update: (frame) => {
        const pulse = frame % 16 < 9 ? 2.6 : 0.7;
        beamMat.emissiveIntensity = pulse;
        perimLight.intensity = pulse * 0.85;
        caps.forEach((c, i) => c.scale.setScalar(1 + 0.2 * Math.sin(frame * 0.35 + i)));
        return {};
      },
    };
  }

  if (heroProp === "half_ticket_ramp") {
    // Diagonal boarding ramp separating Anakin & Shmi
    const ramp = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.09, 2.3),
      createArmorMaterial(TOON_PALETTE.imperialTrim, { roughness: 0.32, metalness: 0.52 }),
    );
    ramp.position.set(0.08, 0.34, -0.15);
    ramp.rotation.x = 0.28;
    ramp.rotation.y = -0.22;
    const trimRail = new THREE.Mesh(
      new THREE.BoxGeometry(1.2, 0.04, 0.09),
      createEmissiveMaterial(TOON_PALETTE.amberGold, 1.3),
    );
    trimRail.position.set(0.08, 0.62, -0.98);

    // Stylized half-torn holographic transit ticket offset cleanly high-left (clear of face & callout pill)
    const ticketGrp = new THREE.Group();
    ticketGrp.position.set(-1.45, 1.55, 0.28);
    ticketGrp.rotation.set(0.08, 0.30, -0.07);
    const ticketMat = createEmissiveMaterial(TOON_PALETTE.diagnosticCyan, 1.35, { transparent: true, opacity: 0.86 });
    const tornEdgeMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.5);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.018), ticketMat);
    ticketGrp.add(body);
    for (let j = -2; j <= 2; j++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.042, 0.022), tornEdgeMat);
      tooth.position.set(0.22, j * 0.048, 0);
      tooth.rotation.z = j % 2 === 0 ? 0.45 : -0.45;
      ticketGrp.add(tooth);
    }
    root.add(ramp, trimRail, ticketGrp);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        ticketGrp.position.y = 1.55 + Math.sin(t * 2.4) * 0.05;
        ticketGrp.rotation.y = 0.30 + Math.sin(t * 1.4) * 0.08;
        return {};
      },
    };
  }

  if (heroProp === "jedi_council_ring") {
    const seatMat = createMatteMaterial(TOON_PALETTE.sandstoneShadow);
    const cushionMat = createMatteMaterial(TOON_PALETTE.robeDarkBrown);
    const seats: THREE.Group[] = [];
    for (let i = 0; i < 12; i++) {
      const angle = -Math.PI * 0.82 + (i / 11) * Math.PI * 1.64;
      const radius = 3.15;
      const sGrp = new THREE.Group();
      sGrp.position.set(Math.sin(angle) * radius, 0, -Math.cos(angle) * radius - 0.1);
      sGrp.rotation.y = -angle;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.56, 12), seatMat);
      base.position.set(0, 0.28, 0);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.15, 0.14), cushionMat);
      back.position.set(0, 0.82, -0.2);
      sGrp.add(base, back);
      root.add(sGrp);
      seats.push(sGrp);
    }
    return {
      root,
      update: (frame) => {
        const loom = interpolate(frame, [0, 32], [0.85, 1.0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        seats.forEach((s) => s.scale.set(1, loom, 1));
        return {};
      },
    };
  }

  if (heroProp === "tusken_camp_embers") {
    const tentMat = createMatteMaterial(TOON_PALETTE.robeDarkBrown);
    const emberMat = createEmissiveMaterial(TOON_PALETTE.emberOrange, 2.4, { toneMapped: false });
    const sparkMat = createEmissiveMaterial(TOON_PALETTE.sparkYellow, 2.7, { toneMapped: false });
    const tent = new THREE.Mesh(new THREE.ConeGeometry(1.15, 1.85, 5), tentMat);
    tent.position.set(-0.95, 0.92, -1.25);
    root.add(tent);
    const coals = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.12, 10), emberMat);
    coals.position.set(0.65, 0.06, -0.35);
    root.add(coals);
    const sparks: Array<{ mesh: THREE.Mesh; phase: number; bx: number; bz: number }> = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), i % 2 === 0 ? emberMat : sparkMat);
      root.add(m);
      sparks.push({ mesh: m, phase: (i / 16) * Math.PI * 2, bx: 0.65 + ((i % 5) - 2) * 0.12, bz: -0.35 + ((i % 3) - 1) * 0.12 });
    }
    const firePt = new THREE.PointLight(TOON_PALETTE.emberOrange, 2.2, 5.5);
    firePt.position.set(0.65, 0.65, -0.2);
    root.add(firePt);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        firePt.intensity = 1.9 + 0.45 * Math.sin(t * 11);
        for (const s of sparks) {
          const cyc = (t * 0.55 + s.phase) % 1;
          s.mesh.position.set(s.bx + Math.sin(t * 3 + s.phase) * 0.14, 0.15 + cyc * 1.9, s.bz);
          s.mesh.scale.setScalar(Math.max(0.1, Math.sin(cyc * Math.PI)));
        }
        return {};
      },
    };
  }

  if (heroProp === "palpatine_shadow_hook") {
    // Subtle warm amber back-rim halo on distant Palpatine (zero intrusive black oval mask)
    const rimRingMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.35, { transparent: true, opacity: 0.48, depthWrite: false });
    const floorHalo = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 32), rimRingMat);
    floorHalo.rotation.x = -Math.PI / 2;
    floorHalo.position.set(0.68, 0.04, -0.55);
    const palpLight = new THREE.PointLight(TOON_PALETTE.amberGold, 1.6, 4.5);
    palpLight.position.set(0.68, 1.25, -0.35);
    root.add(floorHalo, palpLight);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        floorHalo.scale.setScalar(0.95 + 0.07 * Math.sin(t * 2.2));
        return {};
      },
    };
  }

  if (heroProp === "nightmare_vignette_ring") {
    const ringMatA = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.6, { transparent: true, opacity: 0.68 });
    const ringMatB = createEmissiveMaterial(TOON_PALETTE.emberOrange, 1.35, { transparent: true, opacity: 0.52 });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.036, 10, 42), ringMatA);
    ringA.position.set(-0.08, 1.12, 0.62);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.028, 10, 42), ringMatB);
    ringB.position.set(-0.08, 1.12, 0.45);
    root.add(ringA, ringB);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        const pulse = Math.pow(Math.max(0, Math.sin(t * 3.8)), 4);
        ringA.scale.setScalar(0.94 + pulse * 0.14);
        ringB.scale.setScalar(1.0 + (1 - pulse) * 0.09);
        ringMatA.emissiveIntensity = 1.15 + pulse * 1.4;
        return {};
      },
    };
  }

  if (heroProp === "opera_luminous_orbs") {
    const orbMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.8, { toneMapped: false, transparent: true, opacity: 0.62 });
    const innerMat = createEmissiveMaterial(TOON_PALETTE.warmIvory, 2.4, { toneMapped: false, transparent: true, opacity: 0.78 });
    const orbs: Array<{ grp: THREE.Group; bx: number; by: number; bz: number; sp: number }> = [];
    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.07, 14, 12), orbMat);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.08 + (i % 3) * 0.03, 10, 10), innerMat);
      grp.add(shell, core);
      const bx = -1.6 + i * 0.46;
      const by = 0.75 + (i % 4) * 0.42;
      const bz = -1.6 - (i % 3) * 0.7;
      grp.position.set(bx, by, bz);
      root.add(grp);
      orbs.push({ grp, bx, by, bz, sp: 0.9 + (i % 3) * 0.35 });
    }
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        orbs.forEach((o, i) => {
          o.grp.position.set(o.bx + Math.sin(t * 0.7 + i) * 0.16, o.by + Math.cos(t * o.sp + i) * 0.22, o.bz);
        });
        return {};
      },
    };
  }

  if (heroProp === "windu_violet_saber") {
    // Mace holds his violet saber forward/downward from his right hand aiming cleanly toward Palpatine (never self-skewering)
    const blade = buildLightsaberBladeMesh(0xa142f5, TOON_PALETTE.chromeHilt, 1.62);
    blade.position.set(0.42, 1.32, 0.42);
    blade.rotation.set(0.75, 0.25, -1.08);
    const violetPt = new THREE.PointLight(0xa142f5, 2.4, 5.5);
    violetPt.position.set(0.72, 1.25, 0.55);
    root.add(blade, violetPt);
    return {
      root,
      update: (frame) => {
        const pulse = 1 + 0.03 * Math.sin(frame * 1.8);
        blade.scale.set(pulse, 1, pulse);
        violetPt.intensity = 2.2 + 0.4 * Math.sin(frame * 1.5);
        return {};
      },
    };
  }

  if (heroProp === "anakin_blue_saber" || heroProp === "vader_hunter_saber") {
    const isRed = heroProp === "vader_hunter_saber";
    const col = isRed ? TOON_PALETTE.crimsonGlow : TOON_PALETTE.jediBlue;
    const saber = buildLightsaberBladeMesh(col, TOON_PALETTE.chromeHilt, isRed ? 1.72 : 1.38);
    saber.position.set(isRed ? 0.36 : 0.28, 1.08, 0.38);
    saber.rotation.set(0.88, -0.18, -0.35);
    const pt = new THREE.PointLight(col, 2.2, 5.5);
    pt.position.set(0.45, 1.25, 0.65);
    root.add(saber, pt);
    return {
      root,
      update: (frame, fps) => {
        const p = interpolate(frame, [4, 16], [0.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        saber.scale.set(1, p, 1);
        pt.intensity = p * (2.0 + 0.35 * Math.sin((frame / fps) * 14));
        return {};
      },
    };
  }

  if (heroProp === "tusken_anger_slash") {
    // Sweeping cyan-blue Jedi saber flash + surging orange embers for Tusken slaughter climax
    const saber = buildLightsaberBladeMesh(TOON_PALETTE.jediBlue, TOON_PALETTE.chromeHilt, 1.68);
    saber.position.set(0.32, 1.38, 0.42);
    const emberMat = createEmissiveMaterial(TOON_PALETTE.emberOrange, 2.4, { toneMapped: false });
    const sparks: Array<{ mesh: THREE.Mesh; ang: number; speed: number }> = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), emberMat);
      root.add(m);
      sparks.push({ mesh: m, ang: (i / 16) * Math.PI * 2, speed: 0.7 + (i % 4) * 0.25 });
    }
    const slashPt = new THREE.PointLight(TOON_PALETTE.jediBlue, 2.6, 6.0);
    slashPt.position.set(0.2, 1.35, 0.7);
    root.add(saber, slashPt);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        saber.rotation.set(0.75 + Math.sin(t * 5.0) * 0.55, 0.2, -0.65 + Math.cos(t * 5.0) * 0.85);
        sparks.forEach((s, i) => {
          const cyc = (t * s.speed + i * 0.1) % 1;
          s.mesh.position.set(Math.cos(s.ang + t * 2) * (0.35 + cyc * 0.8), 0.3 + cyc * 1.9, Math.sin(s.ang + t * 2) * 0.6);
        });
        return {};
      },
    };
  }

  if (heroProp === "march_501st_shadows") {
    const bodyMat = createMatteMaterial(TOON_PALETTE.vaderArmor);
    const chestPlateMat = createArmorMaterial(0x232934, { roughness: 0.35, metalness: 0.45 });
    const blueRimMat = createEmissiveMaterial(TOON_PALETTE.diagnosticCyan, 1.35, { toneMapped: false });
    const visorMat = createEmissiveMaterial(TOON_PALETTE.diagnosticCyan, 2.4, { toneMapped: false });
    const rifleMat = createArmorMaterial(0x14171c, { roughness: 0.42, metalness: 0.38 });
    const troopers: Array<{ grp: THREE.Group; baseX: number; baseZ: number; phase: number }> = [];
    const offsets: Array<[number, number]> = [[-1.35, -1.0], [1.15, -1.0], [-1.75, -2.2], [1.55, -2.2], [-1.15, -3.2], [0.95, -3.2]];
    offsets.forEach(([tx, tz], i) => {
      const tg = new THREE.Group();
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), bodyMat);
      torso.position.set(0, 1.04, 0);
      const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.31), chestPlateMat);
      chestPlate.position.set(0, 1.15, 0.02);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.32), blueRimMat);
      stripe.position.set(0, 1.15, 0.02);
      const legL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.17), bodyMat);
      legL.position.set(-0.12, 0.36, 0);
      const legR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.17), bodyMat);
      legR.position.set(0.12, 0.36, 0);
      const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), chestPlateMat);
      pauldronL.position.set(-0.31, 1.32, 0);
      pauldronL.rotation.z = 0.28;
      const pauldronR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), chestPlateMat);
      pauldronR.position.set(0.31, 1.32, 0);
      pauldronR.rotation.z = -0.28;
      const helm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.34), chestPlateMat);
      helm.position.set(0, 1.56, 0);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.08, 0.32), blueRimMat);
      crest.position.set(0, 1.75, -0.01);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.06), visorMat);
      visor.position.set(0, 1.57, 0.16);
      const tVisor = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.06), visorMat);
      tVisor.position.set(0, 1.5, 0.16);
      const rifle = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.11, 0.68), rifleMat);
      rifle.position.set(0.26, 0.98, 0.24);
      rifle.rotation.x = -0.18;
      tg.add(torso, chestPlate, stripe, legL, legR, pauldronL, pauldronR, helm, crest, visor, tVisor, rifle);
      tg.position.set(tx, 0, tz);
      root.add(tg);
      troopers.push({ grp: tg, baseX: tx, baseZ: tz, phase: i * 0.6 });
    });
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        for (const tr of troopers) {
          const step = Math.abs(Math.sin(t * 5.2 + tr.phase)) * 0.06;
          tr.grp.position.set(tr.baseX, step, tr.baseZ + Math.min(0.65, t * 0.25));
        }
        return {};
      },
    };
  }

  if (heroProp === "naboo_skiff_ramp") {
    const chromeMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.2, metalness: 0.72 });
    const rampMat = createArmorMaterial(TOON_PALETTE.imperialTrim, { roughness: 0.34, metalness: 0.55 });
    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 2.2, 8, 16), chromeMat);
    hull.rotation.z = Math.PI / 2;
    hull.scale.set(1.0, 1.0, 0.55);
    hull.position.set(0.85, 1.35, -1.65);
    hull.rotation.y = -0.32;
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 1.95), rampMat);
    ramp.position.set(0.65, 0.42, -0.58);
    ramp.rotation.x = 0.42;
    ramp.rotation.y = -0.24;
    const bayLight = new THREE.PointLight(TOON_PALETTE.warmIvory, 1.6, 5.0);
    bayLight.position.set(0.75, 1.05, -0.85);
    root.add(hull, ramp, bayLight);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        bayLight.intensity = 1.45 + 0.25 * Math.sin(t * 2.5);
        return {};
      },
    };
  }

  if (heroProp === "conductive_armor_arcs" || heroProp === "force_lightning_arcs" || heroProp === "saber_clash_sparks") {
    const isLightning = heroProp === "conductive_armor_arcs" || heroProp === "force_lightning_arcs";
    const arcColor = isLightning ? 0x38bdf8 : TOON_PALETTE.sparkYellow;
    const coreMat = createEmissiveMaterial(isLightning ? 0x8ceeff : TOON_PALETTE.sparkYellow, 3.0, { toneMapped: false });
    const haloMat = createEmissiveMaterial(arcColor, 2.3, { toneMapped: false, transparent: true, opacity: 0.48, depthWrite: false });
    const bolts: THREE.Group[] = [];

    if (isLightning) {
      // 3 connected multi-segment zigzag glowing TubeGeometry lightning bolts arcing from Emperor's hands into Vader's chest
      const buildBoltVariant = (seedOffset: number): THREE.Group => {
        const grp = new THREE.Group();
        const pts: THREE.Vector3[] = [];
        const pStart = new THREE.Vector3(0.68, 1.32, -0.05);
        const pEnd = new THREE.Vector3(0.02, 1.15, 0.34);
        const steps = 6;
        for (let k = 0; k <= steps; k++) {
          const u = k / steps;
          const base = new THREE.Vector3().lerpVectors(pStart, pEnd, u);
          if (k > 0 && k < steps) {
            base.x += Math.sin(k * 2.3 + seedOffset) * 0.14;
            base.y += Math.cos(k * 3.1 + seedOffset * 1.7) * 0.15;
            base.z += Math.sin(k * 1.9 - seedOffset) * 0.11;
          }
          pts.push(base);
        }
        const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.08);
        const coreTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.016, 6, false), coreMat);
        const haloTube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.038, 6, false), haloMat);
        grp.add(coreTube, haloTube);
        return grp;
      };
      for (let v = 0; v < 6; v++) {
        const bolt = buildBoltVariant(v * 1.9);
        root.add(bolt);
        bolts.push(bolt);
      }
    } else {
      for (let b = 0; b < 5; b++) {
        const boltGrp = new THREE.Group();
        boltGrp.position.set(((b % 3) - 1) * 0.34, 0.92 + (b % 2) * 0.32, 0.36);
        for (let s = 0; s < 4; s++) {
          const seg = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.26, 0.028), s % 2 === 0 ? coreMat : haloMat);
          seg.position.set((s % 2 === 0 ? 1 : -1) * 0.08, (s - 1.5) * 0.16, (s % 2) * 0.05);
          seg.rotation.z = (s % 2 === 0 ? 1 : -1) * 0.58;
          boltGrp.add(seg);
        }
        root.add(boltGrp);
        bolts.push(boltGrp);
      }
    }

    const arcLight = new THREE.PointLight(0x8ceeff, 2.5, 5.8);
    arcLight.position.set(0.28, 1.24, 0.72);
    root.add(arcLight);
    return {
      root,
      update: (frame) => {
        if (isLightning) {
          const activeIdx = frame % 2;
          bolts.forEach((b, idx) => {
            b.visible = idx % 2 === activeIdx;
          });
        } else {
          bolts.forEach((b, idx) => {
            b.visible = ((frame + idx * 2) % 4) < 3;
            b.rotation.z = Math.sin(frame * 1.45 + idx * 1.7) * 0.85;
          });
        }
        arcLight.intensity = frame % 3 === 0 ? 3.2 : 1.4;
        return {};
      },
    };
  }

  if (heroProp === "vader_helmet_clamp" || heroProp === "vader_mask_descent") {
    const armorMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.25, metalness: 0.58 });
    const chromeMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.22, metalness: 0.65 });
    const opticalMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.45);
    const maskAssembly = new THREE.Group();

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56), armorMat);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.28, 18, 1, true), armorMat);
    skirt.position.set(0, -0.06, -0.02);
    const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 10, 28), chromeMat);
    clampRing.rotation.x = Math.PI / 2;
    clampRing.position.set(0, -0.1, 0.02);
    const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 10), chromeMat);
    lArm.position.set(-0.55, 0.55, 0);
    const rArm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 10), chromeMat);
    rArm.position.set(0.55, 0.55, 0);
    const sealLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.04), opticalMat);
    sealLed.position.set(0, -0.04, 0.46);
    maskAssembly.add(dome, skirt, clampRing, lArm, rArm, sealLed);
    root.add(maskAssembly);

    return {
      root,
      update: (frame) => {
        const drop = interpolate(frame, [4, 42], [2.45, 1.38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        maskAssembly.position.set(0, drop, 0.14);
        opticalMat.emissiveIntensity = frame >= 40 ? 2.2 : 0.7;
        return {};
      },
    };
  }

  if (heroProp === "throne_saber_toss") {
    const saber = buildLightsaberBladeMesh(TOON_PALETTE.jediGreen, TOON_PALETTE.chromeHilt, 1.45);
    saber.rotation.x = Math.PI / 2;
    root.add(saber);
    return {
      root,
      update: (frame) => {
        const p = interpolate(frame, [6, 46], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        const eased = 1 - Math.pow(1 - p, 2);
        saber.position.set(0.55 - eased * 1.35, 0.08 + (1 - eased) * 0.25, 0.4 + eased * 0.65);
        saber.rotation.z = eased * 3.8;
        return {};
      },
    };
  }

  if (heroProp === "reactor_shaft_glow") {
    const beamMat = createEmissiveMaterial(0x9ce9ff, 2.2, { toneMapped: false, transparent: true, opacity: 0.48, depthWrite: false });
    const rimMat = createEmissiveMaterial(0xdbf7ff, 2.7, { toneMapped: false });
    const pitRim = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.075, 12, 36), rimMat);
    pitRim.rotation.x = Math.PI / 2;
    pitRim.position.set(0.38, 0.05, -0.2);
    const shaftBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.72, 3.8, 24, 1, true), beamMat);
    shaftBeam.position.set(0.38, 1.5, -0.2);
    const shaftLight = new THREE.PointLight(0x88e2ff, 2.8, 7.5);
    shaftLight.position.set(0.38, 0.85, -0.2);
    root.add(pitRim, shaftBeam, shaftLight);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        shaftLight.intensity = 2.4 + 0.55 * Math.sin(t * 6.5);
        beamMat.opacity = 0.4 + 0.14 * Math.sin(t * 4.5);
        return {};
      },
    };
  }

  if (heroProp === "cutaway_cross_section") {
    // Reusable translucent outer cutaway shell sliced open in front, exposing a pulsing glowing internal core
    const outerShellMat = createMatteMaterial(TOON_PALETTE.padmeSlate, {
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
    });
    const sliceRimMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.28, metalness: 0.55 });
    const coreMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 1.65);
    const innerRingMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.4);

    const shellGrp = new THREE.Group();
    shellGrp.position.set(0.0, 1.15, 0.28);

    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.92, 24, 1, false, Math.PI * 0.35, Math.PI * 1.3),
      outerShellMat,
    );
    const sliceRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.025, 10, 32), sliceRimMat);
    sliceRing.position.set(0, 0.46, 0);
    sliceRing.rotation.x = Math.PI / 2;

    const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), coreMat);
    const orbitHalo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 8, 28), innerRingMat);
    const coreLight = new THREE.PointLight(TOON_PALETTE.crimsonGlow, 1.8, 4.5);

    shellGrp.add(shell, sliceRing, innerCore, orbitHalo, coreLight);
    root.add(shellGrp);
    return {
      root,
      update: (frame, fps) => {
        const t = frame / fps;
        innerCore.rotation.y = t * 1.6;
        innerCore.scale.setScalar(1 + 0.14 * Math.sin(t * 5.2));
        orbitHalo.rotation.x = t * 2.1;
        orbitHalo.rotation.y = -t * 1.2;
        coreLight.intensity = 1.5 + 0.5 * Math.sin(t * 5.2);
        return {};
      },
    };
  }

  if (heroProp === "broken_chains_halo") {
    const cuffMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.35, metalness: 0.55 });
    const haloMat = createEmissiveMaterial(TOON_PALETTE.amberGold, 1.4, { transparent: true, opacity: 0.75 });
    const cL = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 18, Math.PI * 1.45), cuffMat);
    const cR = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.04, 8, 18, Math.PI * 1.45), cuffMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.025, 8, 36), haloMat);
    halo.position.set(0, 1.48, 0.12);
    root.add(cL, cR, halo);
    return {
      root,
      update: (frame) => {
        const spread = interpolate(frame, [4, 34], [0.24, 1.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        cL.position.set(-spread, 1.48 + Math.sin(spread * 2) * 0.12, 0.35);
        cL.rotation.z = -spread * 1.4;
        cR.position.set(spread, 1.48 + Math.sin(spread * 2) * 0.12, 0.35);
        cR.rotation.z = spread * 1.4;
        halo.scale.setScalar(0.85 + spread * 0.35);
        return {};
      },
    };
  }

  // Gentle ambient atmospheric motes for "none" so no frame goes static/flat
  const moteMat = createEmissiveMaterial(TOON_PALETTE.warmIvory, 0.65, { transparent: true, opacity: 0.35 });
  const motes: Array<{ mesh: THREE.Mesh; x: number; y: number; z: number; sp: number }> = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), moteMat);
    const x = ((i * 29) % 24 - 12) * 0.22;
    const y = 0.3 + ((i * 19) % 16) * 0.14;
    const z = ((i * 13) % 14 - 7) * 0.20;
    m.position.set(x, y, z);
    root.add(m);
    motes.push({ mesh: m, x, y, z, sp: 0.8 + (i % 4) * 0.3 });
  }
  return {
    root,
    update: (frame, fps) => {
      const t = frame / fps;
      for (const m of motes) {
        m.mesh.position.y = m.y + Math.sin(t * m.sp + m.x) * 0.14;
      }
      return {};
    },
  };
}

export interface HeroPropRouterProps {
  parentGroup: THREE.Group | null;
  heroProp: string;
  shotDurationSec?: number;
  localFrame?: number;
  onShakeImpulse?: (impulse: number) => void;
}

/**
 * Unified 3D hero-prop router mapping every heroProp ID in vader_3d_props.json
 * to deterministic frame-driven Three.js macro rigs, FX, or ambient depth elements.
 */
export const HeroPropRouter: React.FC<HeroPropRouterProps> = ({
  parentGroup,
  heroProp,
  shotDurationSec = 4.0,
  localFrame,
  onShakeImpulse,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = localFrame ?? globalFrame;

  const routerRef = useRef<{
    cleanup: () => void;
    update: (f: number) => void;
  } | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;

    if (heroProp === "weighted_boots_clamps") {
      const h = createLeadBootsMacro();
      parentGroup.add(h.root);
      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(h.root);
          disposeObject3D(h.root);
        },
        update: (f) => {
          const { shakeImpulse } = updateLeadBootsMacro(h, f, fps);
          onShakeImpulse?.(shakeImpulse);
        },
      };
    } else if (heroProp === "burning_skin_grafts") {
      const h = createBurningSkinGraftsMacro();
      parentGroup.add(h.root);
      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(h.root);
          disposeObject3D(h.root);
        },
        update: (f) => updateBurningSkinGraftsMacro(h, f, fps),
      };
    } else if (heroProp === "chest_box_leds") {
      const h = createBlinkingChestBoxMacro();
      parentGroup.add(h.root);
      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(h.root);
          disposeObject3D(h.root);
        },
        update: (f) => updateBlinkingChestBoxMacro(h, f, fps),
      };
    } else if (heroProp === "blaster_bolts_incoming" || heroProp === "blaster_ricochet_sparks") {
      const h = createBlasterBoltsFX();
      parentGroup.add(h.root);
      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(h.root);
          disposeObject3D(h.root);
        },
        update: (f) => {
          updateBlasterBoltsFX(h, f);
          const shake = computeBlasterRicochetShake(f, heroProp);
          if (shake > 0) onShakeImpulse?.(shake);
        },
      };
    } else if (heroProp === "four_glowing_monoliths") {
      const mono = createFourBetrayalMonoliths();
      parentGroup.add(mono.root);

      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(mono.root);
          disposeObject3D(mono.root);
        },
        update: (f) => {
          updateFourBetrayalMonoliths(mono, f);
        },
      };
    } else {
      const ctrl =
        heroProp === "vader_suit_3pins"
          ? buildSuitPinsController()
          : heroProp === "vader_medical_holo"
            ? buildMedicalHoloController()
            : heroProp === "slave_collar_shadow"
              ? buildSlaveCollarShadowController()
              : heroProp === "closing_iron_bars"
                ? buildClosingIronBarsController()
                : heroProp === "mustafar_ember_ash" || heroProp === "mustafar_river_ash"
                  ? buildMustafarEmbersController()
                  : buildThematicFallbackController(heroProp);
      parentGroup.add(ctrl.root);
      routerRef.current = {
        cleanup: () => {
          parentGroup.remove(ctrl.root);
          disposeObject3D(ctrl.root);
        },
        update: (f) => {
          ctrl.update(f, fps, shotDurationSec);
        },
      };
    }

    routerRef.current.update(frame);

    return () => {
      routerRef.current?.cleanup();
      routerRef.current = null;
    };
  }, [parentGroup, heroProp, shotDurationSec, fps]);

  useLayoutEffect(() => {
    routerRef.current?.update(frame);
  }, [frame]);

  return null;
};

