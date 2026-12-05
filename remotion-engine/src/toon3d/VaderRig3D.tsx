import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  TOON_PALETTE,
  createArmorMaterial,
  createEmissiveMaterial,
  createMatteMaterial,
  disposeObject3D,
} from "./materials";

export type VaderAction = "idle_breathe" | "march_heavy" | "lift_hand" | "turn_head";

export function normalizeVaderAction(raw?: string): VaderAction {
  const s = (raw || "idle_breathe").toLowerCase();
  if (s.includes("march") || s.includes("walk")) return "march_heavy";
  if (s.includes("lift") || s.includes("choke") || s.includes("deflect") || s.includes("ignite") || s.includes("saber")) {
    return "lift_hand";
  }
  if (s.includes("turn") || s.includes("look")) return "turn_head";
  return "idle_breathe";
}

export interface VaderRigHandle {
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  capeMesh: THREE.Mesh;
  capeBasePositions: Float32Array;
  chestLeds: THREE.Mesh[];
  saberGroup: THREE.Group;
  saberBladePivot: THREE.Group;
  saberLight: THREE.PointLight;
}

/**
 * Construct a stylized low-poly 3D Cartoon Darth Vader rig from cleanly separated,
 * non-intersecting Three.js primitives (lifted #222731 undersuit, #2e3542 armor, layered pauldrons,
 * utility belt pouches, shin plates, and hand-attached RedSaberIgnite).
 */
export function createVaderRig(): VaderRigHandle {
  const root = new THREE.Group();
  root.name = "vaderRigRoot";

  const armorMat = createArmorMaterial(TOON_PALETTE.vaderArmor, { roughness: 0.28, metalness: 0.55 });
  const armorTrimMat = createArmorMaterial(TOON_PALETTE.vaderArmorHighlight, { roughness: 0.30, metalness: 0.58 });
  const gunmetalMat = createArmorMaterial(0x525b6b, { roughness: 0.32, metalness: 0.62 });
  const undersuitMat = createMatteMaterial(TOON_PALETTE.vaderUndersuit);
  const armorDoubleMat = createArmorMaterial(TOON_PALETTE.vaderArmor, {
    roughness: 0.28,
    metalness: 0.55,
    side: THREE.DoubleSide,
  });
  const capeMat = createMatteMaterial(TOON_PALETTE.vaderCape, { side: THREE.DoubleSide });
  const grilleSilverMat = createArmorMaterial(TOON_PALETTE.chromeHilt, { roughness: 0.25, metalness: 0.55 });
  const lensMat = createArmorMaterial(0x1f2530, { roughness: 0.14, metalness: 0.72 });

  const redLedMat = createEmissiveMaterial(TOON_PALETTE.crimsonGlow, 2.6, { toneMapped: false });
  const cyanLedMat = createEmissiveMaterial(TOON_PALETTE.diagnosticCyan, 2.6, { toneMapped: false });
  const whiteLedMat = createEmissiveMaterial(TOON_PALETTE.diagnosticWhite, 2.4, { toneMapped: false });

  // Torso group (moves with subtle breathing & heavy march bob)
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.08, 0);
  root.add(torsoGroup);

  // Quilted undersuit torso core + armored pectoral collar
  const torsoMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.48, 8, 18), undersuitMat);
  torsoMesh.scale.set(1.12, 1.0, 0.78);
  torsoMesh.castShadow = true;
  torsoGroup.add(torsoMesh);

  const chestArmorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.36), armorMat);
  chestArmorPlate.position.set(0, 0.26, 0.02);
  torsoGroup.add(chestArmorPlate);

  // Utility belt + gunmetal center buckle + 4 beveled side pouches
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.335, 0.13, 18), armorTrimMat);
  belt.scale.set(1.06, 1.0, 0.82);
  belt.position.set(0, -0.32, 0.01);
  torsoGroup.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.06), gunmetalMat);
  buckle.position.set(0, -0.32, 0.29);
  torsoGroup.add(buckle);

  for (const px of [-0.26, -0.15, 0.15, 0.26]) {
    const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.11, 0.085), gunmetalMat);
    pouch.position.set(px, -0.32, 0.25);
    torsoGroup.add(pouch);
  }

  // Layered shoulder pauldrons with gunmetal trim on both shoulders
  for (const side of [-1, 1] as const) {
    const pauldronGrp = new THREE.Group();
    pauldronGrp.position.set(side * 0.41, 0.34, 0);
    pauldronGrp.rotation.z = side * -0.18;

    const upperPlate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.38), armorMat);
    const lowerPlate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.075, 0.40), armorTrimMat);
    lowerPlate.position.set(side * 0.03, -0.07, 0);
    const trimStrip = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.03, 0.42), gunmetalMat);
    trimStrip.position.set(side * 0.03, -0.11, 0);
    pauldronGrp.add(upperPlate, lowerPlate, trimStrip);
    torsoGroup.add(pauldronGrp);
  }

  // Chest control box cleanly forward-offset (+Z = 0.28)
  const chestChassis = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.09), armorTrimMat);
  chestChassis.position.set(0, 0.06, 0.27);
  torsoGroup.add(chestChassis);

  const chestLeds: THREE.Mesh[] = [];
  const ledColors = [redLedMat, cyanLedMat, whiteLedMat];
  for (let i = 0; i < 3; i++) {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.095, 0.03), ledColors[i]);
    led.position.set(-0.075 + i * 0.075, 0.10, 0.325);
    torsoGroup.add(led);
    chestLeds.push(led);
  }
  for (let i = 0; i < 4; i++) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.03), grilleSilverMat);
    sw.position.set(-0.09 + i * 0.06, -0.02, 0.32);
    torsoGroup.add(sw);
  }

  // Subdivided curved flared cape behind back
  const capeGeo = new THREE.PlaneGeometry(1.18, 1.48, 12, 16);
  const capePos = capeGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < capePos.count; i++) {
    const vx = capePos.getX(i);
    const vy = capePos.getY(i);
    const tDown = (0.74 - vy) / 1.48;
    const flareX = vx * (0.74 + 0.58 * tDown);
    const curveZ = -0.26 - 0.14 * tDown - 0.08 * Math.cos((vx / 0.59) * 1.3);
    capePos.setXYZ(i, flareX, vy - 0.42, curveZ);
  }
  capeGeo.computeVertexNormals();
  const capeBasePositions = Float32Array.from(capePos.array as Float32Array);
  const capeMesh = new THREE.Mesh(capeGeo, capeMat);
  capeMesh.castShadow = true;
  torsoGroup.add(capeMesh);

  // Head group anchored at neck
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.02);
  torsoGroup.add(headGroup);

  const faceDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.30, 0.46, 20), armorMat);
  faceDrum.position.set(0, 0.02, 0.01);
  headGroup.add(faceDrum);

  const skirtPoints = [
    new THREE.Vector2(0.35, -0.26),
    new THREE.Vector2(0.56, -0.22),
    new THREE.Vector2(0.49, -0.02),
    new THREE.Vector2(0.42, 0.14),
    new THREE.Vector2(0.40, 0.22),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPoints, 24, Math.PI * 0.26, Math.PI * 1.48);
  const skirtMesh = new THREE.Mesh(skirtGeo, armorDoubleMat);
  skirtMesh.position.set(0, -0.02, -0.04);
  headGroup.add(skirtMesh);

  const domeMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55),
    armorMat,
  );
  domeMesh.position.set(0, 0.14, 0.0);
  headGroup.add(domeMesh);

  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.13, 0.58), armorTrimMat);
  crest.position.set(0, 0.48, 0.04);
  crest.rotation.x = 0.12;
  headGroup.add(crest);

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.085, 0.12), armorTrimMat);
  browRidge.position.set(0, 0.16, 0.38);
  browRidge.rotation.x = 0.18;
  headGroup.add(browRidge);

  for (const side of [-1, 1] as const) {
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.05), lensMat);
    lens.position.set(side * 0.125, 0.06, 0.335);
    lens.rotation.z = side * -0.16;
    lens.rotation.y = side * 0.20;
    headGroup.add(lens);
  }

  const grilleBase = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 3), armorTrimMat);
  grilleBase.position.set(0, -0.11, 0.32);
  grilleBase.rotation.y = Math.PI;
  grilleBase.rotation.x = 0.14;
  headGroup.add(grilleBase);

  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.14 - Math.abs(i) * 0.018, 0.025),
      grilleSilverMat,
    );
    bar.position.set(i * 0.038, -0.13, 0.405 - Math.abs(i) * 0.012);
    headGroup.add(bar);
  }

  // Articulated arms (undersuit sleeves + armored gauntlets)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.42, 0.25, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.44, 6, 12), undersuitMat);
    arm.position.set(0, -0.26, 0);
    arm.castShadow = true;
    pivot.add(arm);

    const gauntlet = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.098, 0.22, 12), armorTrimMat);
    gauntlet.position.set(0, -0.39, 0.01);
    pivot.add(gauntlet);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), armorMat);
    glove.position.set(0, -0.54, 0.03);
    pivot.add(glove);
    torsoGroup.add(pivot);
    return pivot;
  };
  const leftArmPivot = buildArm(-1);
  const rightArmPivot = buildArm(1);

  // Hand-attached RedSaberIgnite mounted cleanly into Vader's right hand grip
  const saberGroup = new THREE.Group();
  saberGroup.position.set(0.0, -0.55, 0.06);
  saberGroup.rotation.x = Math.PI * 0.48;
  saberGroup.visible = false;
  rightArmPivot.add(saberGroup);

  const hiltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.42, 14), grilleSilverMat);
  hiltMesh.position.set(0, 0.0, 0);
  saberGroup.add(hiltMesh);

  const emitterMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.10, 14), armorMat);
  emitterMesh.position.set(0, 0.22, 0);
  saberGroup.add(emitterMesh);

  const saberBladePivot = new THREE.Group();
  saberBladePivot.position.set(0, 0.27, 0);
  saberBladePivot.visible = false;
  saberBladePivot.scale.set(0.001, 0, 0.001);
  saberGroup.add(saberBladePivot);

  const coreMat = createEmissiveMaterial(0xfff5f5, 2.8, { toneMapped: false });
  const haloMat = createEmissiveMaterial(0xff1a24, 2.2, {
    toneMapped: false,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const bladeCore = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.75, 12), coreMat);
  bladeCore.position.set(0, 0.875, 0);
  const bladeHalo = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 1.78, 14), haloMat);
  bladeHalo.position.set(0, 0.89, 0);
  saberBladePivot.add(bladeCore, bladeHalo);

  const saberLight = new THREE.PointLight(0xff1a24, 0, 6.0);
  saberLight.position.set(0, 1.0, 0.35);
  saberGroup.add(saberLight);

  // Articulated legs + raised shin armor plates + heavy boots
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.16, 0.72, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.46, 6, 12), undersuitMat);
    leg.position.set(0, -0.30, 0);
    leg.castShadow = true;
    pivot.add(leg);

    const shinPlate = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.34, 0.08), armorTrimMat);
    shinPlate.position.set(0, -0.36, 0.105);
    pivot.add(shinPlate);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.34), armorMat);
    boot.position.set(0, -0.62, 0.05);
    boot.castShadow = true;
    pivot.add(boot);
    root.add(pivot);
    return pivot;
  };
  const leftLegPivot = buildLeg(-1);
  const rightLegPivot = buildLeg(1);

  return {
    root,
    torsoGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    capeMesh,
    capeBasePositions,
    chestLeds,
    saberGroup,
    saberBladePivot,
    saberLight,
  };
}

/**
 * Deterministically pose & animate VaderRig3D at a given Remotion frame/fps.
 */
export function updateVaderRig(
  rig: VaderRigHandle,
  frame: number,
  fps: number,
  rawAction: string = "idle_breathe",
  shotDurationSec = 4.0,
): void {
  const action = normalizeVaderAction(rawAction);
  const lowRaw = rawAction.toLowerCase();
  const isSaberShot = lowRaw.includes("ignite") || lowRaw.includes("saber");
  const t = frame / fps;

  // Breathing cadence (~2.4 rad/s chest expansion ±1.8%)
  const breathe = Math.sin(t * 2.4);
  rig.torsoGroup.scale.set(1 + breathe * 0.015, 1 + breathe * 0.01, 1 + breathe * 0.018);

  // Rhythmic chest LED medical blink
  rig.chestLeds.forEach((led, idx) => {
    const mat = led.material as THREE.MeshStandardMaterial;
    const on = ((Math.floor(frame / 8) + idx) % 3) === 0;
    mat.emissiveIntensity = on ? 2.6 : 0.35;
  });

  // Gentle sinusoidal cape cloth sway along bottom hem
  const posAttr = rig.capeMesh.geometry.attributes.position as THREE.BufferAttribute;
  const base = rig.capeBasePositions;
  const swayAmp = action === "march_heavy" ? 0.14 : 0.055;
  const swayFreq = action === "march_heavy" ? 5.2 : 2.1;
  for (let i = 0; i < posAttr.count; i++) {
    const bx = base[i * 3];
    const by = base[i * 3 + 1];
    const bz = base[i * 3 + 2];
    const hemWeight = Math.max(0, Math.min(1, (0.32 - by) / 1.48));
    const wave = Math.sin(t * swayFreq + bx * 3.1) * swayAmp * hemWeight;
    posAttr.setXYZ(i, bx, by, bz + wave);
  }
  posAttr.needsUpdate = true;
  rig.capeMesh.geometry.computeVertexNormals();

  // Hand-held RedSaberIgnite: blade stays strictly OFF (scaleY=0, glow hidden) until localTime >= shotDurationSec - 2.15s, then snap-ignites over 0.25s
  if (isSaberShot) {
    rig.saberGroup.visible = true;
    const igniteStartSec = Math.max(0.4, shotDurationSec - 2.15);
    if (t < igniteStartSec) {
      rig.saberBladePivot.visible = false;
      rig.saberBladePivot.scale.set(0.001, 0, 0.001);
      rig.saberLight.intensity = 0;
    } else {
      const igniteP = Math.max(0, Math.min(1, (t - igniteStartSec) / 0.25));
      const eased = 1 - Math.pow(1 - igniteP, 3);
      const flicker = 1 + 0.03 * Math.sin(frame * 1.9);
      rig.saberBladePivot.visible = eased > 0.01;
      rig.saberBladePivot.scale.set(flicker, Math.max(0.001, eased), flicker);
      rig.saberLight.intensity = eased * (2.6 + 0.3 * Math.sin(frame * 1.5));
    }
  } else {
    rig.saberGroup.visible = false;
    rig.saberBladePivot.visible = false;
    rig.saberBladePivot.scale.set(0.001, 0, 0.001);
    rig.saberLight.intensity = 0;
  }

  if (action === "march_heavy") {
    const stride = Math.sin(t * 5.2);
    rig.leftLegPivot.rotation.x = stride * 0.45;
    rig.rightLegPivot.rotation.x = -stride * 0.45;
    rig.leftArmPivot.rotation.x = -stride * 0.28;
    rig.rightArmPivot.rotation.x = stride * 0.28;
    rig.torsoGroup.position.y = 1.08 + Math.abs(stride) * 0.045;
    rig.headGroup.rotation.y = Math.sin(t * 1.4) * 0.08;
    rig.headGroup.rotation.x = 0.05;
  } else if (action === "lift_hand") {
    const liftT = Math.min(1, frame / 14);
    const eased = 1 - Math.pow(1 - liftT, 3);
    rig.rightArmPivot.rotation.x = -eased * 1.15;
    rig.rightArmPivot.rotation.z = -eased * 0.22;
    rig.leftArmPivot.rotation.x = 0.08 * breathe;
    rig.leftLegPivot.rotation.x = -0.10;
    rig.rightLegPivot.rotation.x = 0.08;
    rig.torsoGroup.position.y = 1.08;
    rig.headGroup.rotation.y = 0.12 * Math.sin(t * 1.2);
  } else if (action === "turn_head") {
    rig.leftLegPivot.rotation.x = 0;
    rig.rightLegPivot.rotation.x = 0;
    rig.leftArmPivot.rotation.x = 0.05 * breathe;
    rig.rightArmPivot.rotation.x = -0.05 * breathe;
    rig.headGroup.rotation.y = Math.sin(t * 1.8) * 0.42;
    rig.headGroup.rotation.z = Math.cos(t * 1.2) * 0.06;
    rig.torsoGroup.position.y = 1.08;
  } else {
    rig.leftLegPivot.rotation.x = 0;
    rig.rightLegPivot.rotation.x = 0;
    rig.leftArmPivot.rotation.x = 0.04 * breathe;
    rig.rightArmPivot.rotation.x = -0.04 * breathe;
    rig.leftArmPivot.rotation.z = 0.06;
    rig.rightArmPivot.rotation.z = -0.06;
    rig.headGroup.rotation.y = Math.sin(t * 1.1) * 0.12;
    rig.headGroup.rotation.x = breathe * 0.03;
    rig.torsoGroup.position.y = 1.08 + breathe * 0.012;
  }
}

export interface VaderRig3DProps {
  parentGroup: THREE.Group | null;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  action?: string;
  shotDurationSec?: number;
  localFrame?: number;
}

export const VaderRig3D: React.FC<VaderRig3DProps> = ({
  parentGroup,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  action = "idle_breathe",
  shotDurationSec = 4.0,
  localFrame,
}) => {
  const globalFrame = useCurrentFrame();
  const frame = localFrame ?? globalFrame;
  const { fps } = useVideoConfig();
  const handleRef = useRef<VaderRigHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const handle = createVaderRig();
    parentGroup.add(handle.root);
    handleRef.current = handle;
    return () => {
      parentGroup.remove(handle.root);
      disposeObject3D(handle.root);
      handleRef.current = null;
    };
  }, [parentGroup]);

  useLayoutEffect(() => {
    const rig = handleRef.current;
    if (!rig) return;
    rig.root.position.set(position[0], position[1], position[2]);
    rig.root.rotation.y = rotationY;
    rig.root.scale.setScalar(scale);
    updateVaderRig(rig, frame, fps, action, shotDurationSec);
  }, [frame, fps, position, rotationY, scale, action, shotDurationSec]);

  return null;
};
