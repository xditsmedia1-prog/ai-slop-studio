import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createEmissiveMaterial, createSubtleGlossMaterial } from "./materials";

export type DoomPose =
  | "war_room_command"
  | "war_room_chess"
  | "vault_study"
  | "vault_cast"
  | "throne_seated"
  | "throne_closeup";

export interface DoomRigHandle {
  root: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftUpperArm: THREE.Group;
  leftForearm: THREE.Group;
  rightUpperArm: THREE.Group;
  rightForearm: THREE.Group;
  cloakHem: THREE.Group;
  eyeLeft: THREE.Mesh;
  eyeRight: THREE.Mesh;
  handOrb: THREE.Group;
  handOrbLight: THREE.PointLight;
}

function setShadowFlags(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function buildCurvedCloakGeometry(): THREE.LatheGeometry {
  // Open tapered lathe profile hanging smoothly from shoulder line (y = 0.66) down to ankle clearance (y = -0.72 local -> 0.08 world)
  const pts = [
    new THREE.Vector2(0.56, -0.72),
    new THREE.Vector2(0.49, -0.44),
    new THREE.Vector2(0.41, -0.14),
    new THREE.Vector2(0.34, 0.22),
    new THREE.Vector2(0.28, 0.56),
    new THREE.Vector2(0.23, 0.67),
  ];
  return new THREE.LatheGeometry(pts, 28, Math.PI * 0.62, Math.PI * 0.76);
}

function buildHoodCowlGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.21, -0.11),
    new THREE.Vector2(0.235, 0.02),
    new THREE.Vector2(0.225, 0.14),
    new THREE.Vector2(0.16, 0.23),
    new THREE.Vector2(0.02, 0.265),
  ];
  return new THREE.LatheGeometry(pts, 26, Math.PI * 0.34, Math.PI * 1.32);
}

/**
 * Stylized Subtle Satin-Glossy Doctor Doom (~1.85 units tall, boots grounded cleanly at y = 0).
 */
export function buildDoomActor(): DoomRigHandle {
  const root = new THREE.Group();
  root.name = "DoctorDoomRig";

  // Palette & Materials (zero raw BoxGeometry; smooth satin-gloss & satin-matte PBR)
  const gunmetalArmorMat = createSubtleGlossMaterial({
    color: 0x1c2229,
    metalness: 0.45,
    roughness: 0.38,
    clearcoat: 0.42,
    clearcoatRoughness: 0.32,
  });
  const cuirassSteelMat = createSubtleGlossMaterial({
    color: 0x222a33,
    metalness: 0.48,
    roughness: 0.36,
    clearcoat: 0.44,
    clearcoatRoughness: 0.30,
  });
  const silverMaskMat = createSubtleGlossMaterial({
    color: 0xa9b4c0,
    metalness: 0.62,
    roughness: 0.30,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
  });
  const ventDarkMat = createSubtleGlossMaterial({
    color: 0x0b0e12,
    metalness: 0.38,
    roughness: 0.44,
    clearcoat: 0.30,
    clearcoatRoughness: 0.36,
  });
  const goldMat = createSubtleGlossMaterial({
    color: 0xc8a24a,
    metalness: 0.75,
    roughness: 0.32,
    clearcoat: 0.42,
    clearcoatRoughness: 0.28,
  });
  const medallionGoldMat = createSubtleGlossMaterial({
    color: 0xd4af37,
    metalness: 0.78,
    roughness: 0.30,
    clearcoat: 0.45,
    clearcoatRoughness: 0.26,
  });
  const emeraldClothMat = createSubtleGlossMaterial({
    color: 0x0f3d2e,
    metalness: 0.04,
    roughness: 0.64,
    clearcoat: 0.16,
    clearcoatRoughness: 0.48,
    textureKind: "wovenCloth",
    repeat: [2, 2],
  });
  const cloakClothMat = createSubtleGlossMaterial({
    color: 0x0d382a,
    metalness: 0.04,
    roughness: 0.64,
    clearcoat: 0.16,
    clearcoatRoughness: 0.48,
    side: THREE.DoubleSide,
    textureKind: "wovenCloth",
    repeat: [3, 3],
  });
  const leatherBeltMat = createSubtleGlossMaterial({
    color: 0x1a1715,
    metalness: 0.08,
    roughness: 0.56,
    clearcoat: 0.22,
    clearcoatRoughness: 0.42,
  });
  const innerSocketMat = createSubtleGlossMaterial({
    color: 0x07090c,
    metalness: 0.05,
    roughness: 0.65,
    clearcoat: 0.10,
    clearcoatRoughness: 0.55,
  });

  const emeraldEyeMat = createEmissiveMaterial(0x22ffa6, 2.2, { toneMapped: false });
  const arcaneOrbCoreMat = createEmissiveMaterial(0x10f59a, 2.5, {
    toneMapped: false,
    transparent: true,
    opacity: 0.94,
  });
  const arcaneOrbHaloMat = createEmissiveMaterial(0x10f59a, 1.8, {
    toneMapped: false,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // 1) Boots & Legs (y = 0 to 0.78, bottom grounded exactly at y = 0)
  const legsGroup = new THREE.Group();
  for (const side of [-1, 1] as const) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.145, 0, 0);

    // Boot sole/heel base resting flush on y = 0
    const bootBase = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.11, 0.29, 4, 0.045), gunmetalArmorMat);
    bootBase.position.set(0, 0.055, 0.04);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), gunmetalArmorMat);
    toeCap.scale.set(0.95, 0.62, 1.15);
    toeCap.position.set(0, 0.05, 0.155);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.076, 0.25, 6, 14), gunmetalArmorMat);
    shin.position.set(0, 0.26, 0.01);

    const kneeGuard = new THREE.Mesh(new RoundedBoxGeometry(0.138, 0.14, 0.105, 4, 0.04), cuirassSteelMat);
    kneeGuard.position.set(0, 0.43, 0.052);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.24, 6, 14), gunmetalArmorMat);
    thigh.position.set(0, 0.61, 0);

    leg.add(bootBase, toeCap, shin, kneeGuard, thigh);
    legsGroup.add(leg);
  }
  setShadowFlags(legsGroup, true, true);
  root.add(legsGroup);

  // Pelvis & draped tunic hem (y = 0.56..0.86)
  const pelvisGroup = new THREE.Group();
  const pelvisBlock = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.15, 0.27, 4, 0.05), cuirassSteelMat);
  pelvisBlock.position.set(0, 0.77, 0);
  const frontTabard = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.34, 0.05, 4, 0.022), emeraldClothMat);
  frontTabard.position.set(0, 0.63, 0.125);
  frontTabard.rotation.x = -0.05;
  const backSkirt = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.30, 0.05, 4, 0.022), emeraldClothMat);
  backSkirt.position.set(0, 0.64, -0.125);
  backSkirt.rotation.x = 0.06;
  pelvisGroup.add(pelvisBlock, frontTabard, backSkirt);
  setShadowFlags(pelvisGroup, true, true);
  root.add(pelvisGroup);

  // 2) Torso Pivot (y = 0.80 origin -> top of torso around y = 1.40 world)
  const torso = new THREE.Group();
  torso.position.set(0, 0.80, 0);
  root.add(torso);

  const cuirass = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.54, 0.29, 4, 0.075), cuirassSteelMat);
  cuirass.position.set(0, 0.30, 0);

  const tunicChest = new THREE.Mesh(new RoundedBoxGeometry(0.45, 0.48, 0.31, 4, 0.07), emeraldClothMat);
  tunicChest.position.set(0, 0.26, 0.005);

  const belt = new THREE.Mesh(new RoundedBoxGeometry(0.49, 0.088, 0.335, 4, 0.032), leatherBeltMat);
  belt.position.set(0, 0.04, 0.005);

  const beltBuckle = new THREE.Mesh(new RoundedBoxGeometry(0.145, 0.105, 0.052, 4, 0.024), goldMat);
  beltBuckle.position.set(0, 0.04, 0.17);

  // Sculpted shoulder mantle & flowing back cloak
  const mantle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.42, 0.14, 24, 1, false),
    cloakClothMat,
  );
  mantle.position.set(0, 0.56, -0.01);
  mantle.scale.set(1.06, 1, 0.78);

  const cloakHem = new THREE.Group();
  cloakHem.position.set(0, 0, -0.04);
  const cloakBody = new THREE.Mesh(buildCurvedCloakGeometry(), cloakClothMat);
  cloakHem.add(cloakBody);
  torso.add(cuirass, tunicChest, belt, beltBuckle, mantle, cloakHem);

  // Curved shoulder pauldrons & embossed gold cloak clasps + chain
  for (const side of [-1, 1] as const) {
    const pauldron = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.165, 0.29, 4, 0.065), gunmetalArmorMat);
    pauldron.position.set(side * 0.33, 0.55, 0);
    pauldron.rotation.z = side * -0.314; // 18 deg outward drop
    torso.add(pauldron);

    const claspGroup = new THREE.Group();
    claspGroup.position.set(side * 0.16, 0.52, 0.165);
    claspGroup.rotation.x = -0.18;
    claspGroup.rotation.y = side * 0.14;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.024, 24), medallionGoldMat);
    disc.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.013, 12, 24), medallionGoldMat);
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), medallionGoldMat);
    boss.position.z = 0.01;
    claspGroup.add(disc, rim, boss);
    torso.add(claspGroup);
  }

  // Subtle curved gold chest chain linking both medallions
  const claspChain = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.011, 10, 28, Math.PI * 0.86),
    medallionGoldMat,
  );
  claspChain.position.set(0, 0.535, 0.165);
  claspChain.rotation.z = Math.PI + Math.PI * 0.07;
  claspChain.scale.set(1.0, 0.42, 1.0);
  torso.add(claspChain);

  // 3) Articulated Arms & Gauntlets
  const buildArm = (side: -1 | 1): { upper: THREE.Group; forearm: THREE.Group } => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.33, 0.52, 0);

    const upperTube = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.21, 6, 14), emeraldClothMat);
    upperTube.position.set(0, -0.15, 0);

    const elbowCap = new THREE.Mesh(new THREE.SphereGeometry(0.074, 14, 12), gunmetalArmorMat);
    elbowCap.position.set(0, -0.29, -0.01);

    const forearm = new THREE.Group();
    forearm.position.set(0, -0.30, 0);

    const cuff = new THREE.Mesh(new RoundedBoxGeometry(0.128, 0.24, 0.128, 4, 0.044), gunmetalArmorMat);
    cuff.position.set(0, -0.13, 0.01);

    const rimRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 10, 20), cuirassSteelMat);
    rimRing.rotation.x = Math.PI / 2;
    rimRing.position.set(0, -0.03, 0.01);

    const palm = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.105, 0.085, 4, 0.032), cuirassSteelMat);
    palm.position.set(0, -0.275, 0.02);

    const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.042, 6, 10), gunmetalArmorMat);
    fingers.rotation.z = Math.PI / 2;
    fingers.position.set(0, -0.335, 0.035);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.019, 0.036, 5, 8), gunmetalArmorMat);
    thumb.position.set(-side * 0.05, -0.29, 0.055);
    thumb.rotation.x = 0.45;

    forearm.add(cuff, rimRing, palm, fingers, thumb);
    upper.add(upperTube, elbowCap, forearm);
    torso.add(upper);
    return { upper, forearm };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Subtle HDR emerald arcane orb attached to right forearm
  const handOrb = new THREE.Group();
  handOrb.position.set(0, -0.35, 0.13);
  const orbCore = new THREE.Mesh(new THREE.SphereGeometry(0.072, 18, 14), arcaneOrbCoreMat);
  const orbHalo = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), arcaneOrbHaloMat);
  handOrb.add(orbCore, orbHalo);
  handOrb.visible = false;

  const handOrbLight = new THREE.PointLight(0x10f59a, 0, 3.4, 2);
  handOrbLight.position.copy(handOrb.position);
  rightArm.forearm.add(handOrb, handOrbLight);

  setShadowFlags(torso, true, true);
  // Emissive arcane sphere should never cast shadow onto hand
  setShadowFlags(handOrb, false, false);

  // 4) Head, Mask & Hood (world y = 1.44..1.84)
  const head = new THREE.Group();
  head.position.set(0, 0.72, 0.01);
  torso.add(head);

  const innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 18), innerSocketMat);
  innerCore.scale.set(0.92, 1.08, 0.96);
  innerCore.position.set(0, 0.10, -0.01);
  head.add(innerCore);

  // Brushed satin-silver riveted faceplate
  const faceplate = new THREE.Group();
  faceplate.position.set(0, 0.10, 0.055);
  head.add(faceplate);

  const browPlate = new THREE.Mesh(new RoundedBoxGeometry(0.205, 0.088, 0.105, 4, 0.038), silverMaskMat);
  browPlate.position.set(0, 0.072, 0.02);
  browPlate.rotation.x = 0.08;

  const noseBridge = new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.115, 0.068, 4, 0.018), silverMaskMat);
  noseBridge.position.set(0, 0.015, 0.062);
  noseBridge.rotation.x = -0.16;

  const leftCheek = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.135, 0.11, 4, 0.035), silverMaskMat);
  leftCheek.position.set(-0.062, -0.01, 0.032);
  leftCheek.rotation.y = 0.25;
  leftCheek.rotation.z = 0.07;

  const rightCheek = new THREE.Mesh(new RoundedBoxGeometry(0.095, 0.135, 0.11, 4, 0.035), silverMaskMat);
  rightCheek.position.set(0.062, -0.01, 0.032);
  rightCheek.rotation.y = -0.25;
  rightCheek.rotation.z = -0.07;

  const jawPlate = new THREE.Mesh(new RoundedBoxGeometry(0.155, 0.115, 0.118, 4, 0.04), silverMaskMat);
  jawPlate.position.set(0, -0.072, 0.032);

  faceplate.add(browPlate, noseBridge, leftCheek, rightCheek, jawPlate);

  // 5 recessed vertical dark-steel mouth grille vents
  for (let v = -2; v <= 2; v++) {
    const vent = new THREE.Mesh(new RoundedBoxGeometry(0.013, 0.064, 0.022, 2, 0.004), ventDarkMat);
    vent.position.set(v * 0.022, -0.072, 0.086);
    faceplate.add(vent);
  }

  // Tiny metallic perimeter rivets along faceplate
  const rivetPositions: Array<[number, number, number]> = [
    [-0.082, 0.096, 0.066],
    [0.082, 0.096, 0.066],
    [-0.096, 0.032, 0.064],
    [0.096, 0.032, 0.064],
    [-0.084, -0.038, 0.068],
    [0.084, -0.038, 0.068],
    [-0.058, -0.104, 0.074],
    [0.058, -0.104, 0.074],
  ];
  const rivetGeo = new THREE.SphereGeometry(0.011, 8, 8);
  for (const [rx, ry, rz] of rivetPositions) {
    const rivet = new THREE.Mesh(rivetGeo, silverMaskMat);
    rivet.position.set(rx, ry, rz);
    faceplate.add(rivet);
  }

  // Recessed narrow angled emerald eye slits inside shadowed sockets
  const eyeGeo = new RoundedBoxGeometry(0.044, 0.013, 0.022, 2, 0.004);
  const eyeLeft = new THREE.Mesh(eyeGeo, emeraldEyeMat);
  eyeLeft.position.set(-0.046, 0.125, 0.118);
  eyeLeft.rotation.z = -0.16;
  eyeLeft.rotation.y = 0.14;

  const eyeRight = new THREE.Mesh(eyeGeo, emeraldEyeMat);
  eyeRight.position.set(0.046, 0.125, 0.118);
  eyeRight.rotation.z = 0.16;
  eyeRight.rotation.y = -0.14;

  head.add(eyeLeft, eyeRight);

  // Sculpted deep-emerald hood dome + curved cowl lip casting upper-brow shadow
  const hoodBack = new THREE.Mesh(buildHoodCowlGeometry(), cloakClothMat);
  hoodBack.position.set(0, 0.08, -0.015);
  hoodBack.scale.set(1.02, 1.06, 1.04);

  const hoodTop = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62), cloakClothMat);
  hoodTop.position.set(0, 0.135, -0.01);
  hoodTop.scale.set(0.98, 1.05, 1.08);

  const hoodLip = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.042, 14, 30, Math.PI * 1.48), cloakClothMat);
  hoodLip.position.set(0, 0.11, 0.105);
  hoodLip.rotation.z = -Math.PI * 0.24;
  hoodLip.rotation.x = 0.26;
  hoodLip.scale.set(0.95, 1.16, 1.0);

  head.add(hoodBack, hoodTop, hoodLip);

  setShadowFlags(head, true, true);
  // Glowing eye slits should stay crisp unshadowed HDR
  eyeLeft.castShadow = false;
  eyeLeft.receiveShadow = false;
  eyeRight.castShadow = false;
  eyeRight.receiveShadow = false;

  return {
    root,
    torso,
    head,
    leftUpperArm: leftArm.upper,
    leftForearm: leftArm.forearm,
    rightUpperArm: rightArm.upper,
    rightForearm: rightArm.forearm,
    cloakHem,
    eyeLeft,
    eyeRight,
    handOrb,
    handOrbLight,
  };
}

/**
 * Apply deterministic breathing, micro-turns, elbow/arm silhouettes, and arcane orb state per pose.
 */
export function poseDoomActor(rig: DoomRigHandle, pose: DoomPose, timeSec: number): void {
  const breathe = Math.sin(timeSec * 2.1);
  const sway = Math.sin(timeSec * 1.35);

  rig.torso.position.set(0, 0.80 + breathe * 0.008, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.cloakHem.rotation.x = 0.04 + sway * 0.015;
  rig.cloakHem.rotation.y = Math.cos(timeSec * 1.1) * 0.015;

  // Reset arm baseline
  rig.leftUpperArm.rotation.set(0, 0, 0.12);
  rig.leftForearm.rotation.set(-0.22, 0, 0);
  rig.rightUpperArm.rotation.set(0, 0, -0.12);
  rig.rightForearm.rotation.set(-0.22, 0, 0);

  // Default hidden handOrb
  rig.handOrb.visible = false;
  rig.handOrb.scale.setScalar(0.001);
  rig.handOrbLight.intensity = 0;

  switch (pose) {
    case "war_room_command": {
      rig.head.rotation.set(0.07 + breathe * 0.015, sway * 0.04, 0);
      rig.leftUpperArm.rotation.set(-0.42, 0.18, 0.22);
      rig.leftForearm.rotation.set(-0.88, 0, -0.26);
      rig.rightUpperArm.rotation.set(-0.42, -0.18, -0.22);
      rig.rightForearm.rotation.set(-0.88, 0, 0.26);
      break;
    }

    case "war_room_chess": {
      rig.torso.rotation.set(0.06, -0.08, 0);
      rig.head.rotation.set(0.14, 0.05 + sway * 0.03, 0);
      rig.leftUpperArm.rotation.set(-0.18, 0, 0.18);
      rig.leftForearm.rotation.set(-0.72, 0, -0.15);
      // Right arm reaching over chessboard
      rig.rightUpperArm.rotation.set(-0.78 + sway * 0.02, -0.12, -0.14);
      rig.rightForearm.rotation.set(-0.44, 0, 0.08);
      rig.handOrb.visible = true;
      rig.handOrb.scale.setScalar(0.35 + 0.04 * Math.sin(timeSec * 4.5));
      rig.handOrbLight.intensity = 0.65;
      break;
    }

    case "vault_study": {
      rig.torso.rotation.set(0, 0.28, 0);
      rig.head.rotation.set(0.04 + breathe * 0.01, 0.16 + sway * 0.03, -0.03);
      // Left hand resting near utility belt
      rig.leftUpperArm.rotation.set(0.14, 0.12, 0.24);
      rig.leftForearm.rotation.set(-0.92, 0, -0.32);
      // Right hand raised thoughtfully inspecting holo-pedestal
      rig.rightUpperArm.rotation.set(-0.62, -0.24, -0.18);
      rig.rightForearm.rotation.set(-0.78 + sway * 0.025, 0, 0.14);
      break;
    }

    case "vault_cast": {
      const pulse = 0.92 + 0.18 * Math.sin(timeSec * 6.2);
      rig.torso.rotation.set(-0.04, 0.22, 0);
      rig.head.rotation.set(-0.03, 0.14, 0);
      rig.leftUpperArm.rotation.set(0.12, 0.08, 0.26);
      rig.leftForearm.rotation.set(-0.65, 0, -0.18);
      // Raised arcane casting gauntlet
      rig.rightUpperArm.rotation.set(-1.12, -0.22, -0.28);
      rig.rightForearm.rotation.set(-0.56 + 0.03 * Math.sin(timeSec * 4.0), 0, 0.18);
      rig.handOrb.visible = true;
      rig.handOrb.scale.setScalar(pulse);
      rig.handOrbLight.intensity = 2.6 + 0.7 * Math.sin(timeSec * 6.2);
      break;
    }

    case "throne_seated":
    case "throne_closeup": {
      rig.torso.position.set(0, 0.80 + breathe * 0.006, 0);
      rig.head.rotation.set(0.03 + breathe * 0.01, 0.14 + sway * 0.02, -0.02); // ~8 deg off-axis for mask rim catchlight
      rig.leftUpperArm.rotation.set(-0.32, 0.14, 0.24);
      rig.leftForearm.rotation.set(-0.84, 0, -0.12);
      rig.rightUpperArm.rotation.set(-0.34, -0.14, -0.24);
      rig.rightForearm.rotation.set(-0.82, 0, 0.12);
      break;
    }
  }
}
