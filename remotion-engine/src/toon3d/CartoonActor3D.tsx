import React, { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  CartoonFaceHandle,
  createCartoonFacePlane,
  normalizeExpression,
  updateCartoonFacePlane,
} from "./CartoonFacePlane";
import { VaderRigHandle, createVaderRig, updateVaderRig } from "./VaderRig3D";
import { TOON_PALETTE, createMatteMaterial, disposeObject3D } from "./materials";

export type CharacterPresetId =
  | "vader"
  | "young_anakin"
  | "adult_anakin"
  | "shmi"
  | "palpatine"
  | "yoda"
  | "mace_windu"
  | "obi_wan"
  | "padme"
  | "luke"
  | "watto";

export interface ExpressionBeat {
  atSec: number;
  expression: string;
  eyeTarget?: [number, number];
  headTilt?: number;
}

interface CharacterAppearance {
  skin: number;
  skinCss: string;
  torsoColor: number;
  robeTrimColor: number;
  legColor: number;
  hairColor: number;
  browCss: string;
  irisCss: string;
  baseScale: number;
  headRadius: number;
  hairStyle:
    | "tousled_blonde"
    | "messy_dark"
    | "bun_earth"
    | "hooded"
    | "yoda_ears"
    | "bald"
    | "obi_beard"
    | "padme_buns"
    | "luke_sleek"
    | "watto_snout";
  scarred?: boolean;
  hasCloak?: boolean;
}

const PRESETS: Record<Exclude<CharacterPresetId, "vader">, CharacterAppearance> = {
  young_anakin: {
    skin: TOON_PALETTE.skinFair,
    skinCss: "#e8bfa0",
    torsoColor: TOON_PALETTE.tunicSandy,
    robeTrimColor: TOON_PALETTE.sandstoneMid,
    legColor: TOON_PALETTE.sandstoneShadow,
    hairColor: TOON_PALETTE.hairBlonde,
    browCss: "#6b5026",
    irisCss: "#3b6e9c",
    baseScale: 0.78,
    headRadius: 0.34,
    hairStyle: "tousled_blonde",
  },
  adult_anakin: {
    skin: TOON_PALETTE.skinFair,
    skinCss: "#e4b796",
    torsoColor: TOON_PALETTE.robeDarkBrown,
    robeTrimColor: TOON_PALETTE.vaderArmor,
    legColor: TOON_PALETTE.cloakCharcoal,
    hairColor: TOON_PALETTE.hairBrown,
    browCss: "#3d2616",
    irisCss: "#2f6496",
    baseScale: 1.0,
    headRadius: 0.32,
    hairStyle: "messy_dark",
    scarred: true,
    hasCloak: true,
  },
  shmi: {
    skin: TOON_PALETTE.skinTan,
    skinCss: "#cf9b74",
    torsoColor: TOON_PALETTE.shawlEarth,
    robeTrimColor: TOON_PALETTE.tunicSandy,
    legColor: TOON_PALETTE.robeDarkBrown,
    hairColor: TOON_PALETTE.hairBrown,
    browCss: "#3b281c",
    irisCss: "#3d2c20",
    baseScale: 0.94,
    headRadius: 0.31,
    hairStyle: "bun_earth",
    hasCloak: true,
  },
  palpatine: {
    skin: TOON_PALETTE.skinPale,
    skinCss: "#d5cfc4",
    torsoColor: TOON_PALETTE.senatorCrimson,
    robeTrimColor: TOON_PALETTE.cloakCharcoal,
    legColor: TOON_PALETTE.cloakCharcoal,
    hairColor: TOON_PALETTE.hairGrey,
    browCss: "#5c5c63",
    irisCss: "#8a6d32",
    baseScale: 0.98,
    headRadius: 0.32,
    hairStyle: "hooded",
    hasCloak: true,
  },
  yoda: {
    skin: TOON_PALETTE.skinYoda,
    skinCss: "#6f9458",
    torsoColor: TOON_PALETTE.robeTan,
    robeTrimColor: TOON_PALETTE.robeCream,
    legColor: TOON_PALETTE.robeDarkBrown,
    hairColor: TOON_PALETTE.hairGrey,
    browCss: "#486338",
    irisCss: "#2f3d24",
    baseScale: 0.55,
    headRadius: 0.36,
    hairStyle: "yoda_ears",
  },
  mace_windu: {
    skin: TOON_PALETTE.skinDeep,
    skinCss: "#734935",
    torsoColor: TOON_PALETTE.robeCream,
    robeTrimColor: TOON_PALETTE.robeDarkBrown,
    legColor: TOON_PALETTE.robeDarkBrown,
    hairColor: TOON_PALETTE.skinDeep,
    browCss: "#211510",
    irisCss: "#2c1e16",
    baseScale: 1.03,
    headRadius: 0.32,
    hairStyle: "bald",
  },
  obi_wan: {
    skin: TOON_PALETTE.skinFair,
    skinCss: "#e8bfa0",
    torsoColor: TOON_PALETTE.robeTan,
    robeTrimColor: TOON_PALETTE.robeCream,
    legColor: TOON_PALETTE.robeDarkBrown,
    hairColor: TOON_PALETTE.hairAuburn,
    browCss: "#63321b",
    irisCss: "#3c6985",
    baseScale: 1.0,
    headRadius: 0.32,
    hairStyle: "obi_beard",
  },
  padme: {
    skin: TOON_PALETTE.skinFair,
    skinCss: "#ebd0bc",
    torsoColor: TOON_PALETTE.padmeSlate,
    robeTrimColor: TOON_PALETTE.warmIvory,
    legColor: TOON_PALETTE.imperialSlate,
    hairColor: TOON_PALETTE.hairBrown,
    browCss: "#3b2416",
    irisCss: "#38251a",
    baseScale: 0.92,
    headRadius: 0.31,
    hairStyle: "padme_buns",
  },
  luke: {
    skin: TOON_PALETTE.skinFair,
    skinCss: "#e8bfa0",
    torsoColor: TOON_PALETTE.cloakCharcoal,
    robeTrimColor: TOON_PALETTE.imperialSlate,
    legColor: TOON_PALETTE.cloakCharcoal,
    hairColor: TOON_PALETTE.hairBlonde,
    browCss: "#73582a",
    irisCss: "#3772a8",
    baseScale: 0.96,
    headRadius: 0.32,
    hairStyle: "luke_sleek",
  },
  watto: {
    skin: TOON_PALETTE.skinWattoBlue,
    skinCss: "#5c728a",
    torsoColor: 0x3a2f2a,
    robeTrimColor: TOON_PALETTE.sandstoneShadow,
    legColor: 0x455568,
    hairColor: 0x262930,
    browCss: "#242c36",
    irisCss: "#e09f3e",
    baseScale: 0.72,
    headRadius: 0.31,
    hairStyle: "watto_snout",
  },
};

export function normalizeCharacterPreset(raw?: string): CharacterPresetId {
  const s = (raw || "young_anakin").toLowerCase();
  if (s.includes("vader")) return "vader";
  if (s.includes("young_anakin")) return "young_anakin";
  if (s.includes("adult_anakin") || s.includes("anakin_knight") || s.includes("anakin_padawan")) return "adult_anakin";
  if (s.includes("shmi")) return "shmi";
  if (s.includes("palpatine") || s.includes("emperor")) return "palpatine";
  if (s.includes("yoda")) return "yoda";
  if (s.includes("mace") || s.includes("windu") || s.includes("council") || s.includes("masters")) return "mace_windu";
  if (s.includes("obi") || s.includes("qui")) return "obi_wan";
  if (s.includes("padme")) return "padme";
  if (s.includes("luke")) return "luke";
  if (s.includes("watto")) return "watto";
  return "young_anakin";
}

interface ModularActorHandle {
  kind: "modular";
  preset: Exclude<CharacterPresetId, "vader">;
  app: CharacterAppearance;
  root: THREE.Group;
  torsoGroup: THREE.Group;
  headGroup: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  wingPivots: THREE.Group[];
  face: CartoonFaceHandle;
}

export type CartoonActorHandle =
  | { kind: "vader"; vader: VaderRigHandle; root: THREE.Group }
  | ModularActorHandle;

function attachHairAndAccents(
  headGroup: THREE.Group,
  app: CharacterAppearance,
): void {
  const hairMat = createMatteMaterial(app.hairColor);
  const cloakMat = createMatteMaterial(app.robeTrimColor, { side: THREE.DoubleSide });
  const r = app.headRadius;

  if (app.hairStyle === "tousled_blonde" || app.hairStyle === "messy_dark" || app.hairStyle === "luke_sleek") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r + 0.025, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    cap.position.set(0, 0.03, -0.01);
    headGroup.add(cap);

    // Sculpted layered low-poly hair locks placed clear above forehead/eyebrows (no facePlane clipping)
    const lockSpecs =
      app.hairStyle === "tousled_blonde"
        ? [
            { pos: [-0.13, r + 0.01, 0.12], rot: [0.22, -0.25, 0.42], sx: 0.13, sy: 0.065, sz: 0.11 },
            { pos: [-0.01, r + 0.03, 0.13], rot: [0.25, 0.05, 0.22], sx: 0.16, sy: 0.07, sz: 0.12 },
            { pos: [0.12, r + 0.0, 0.11], rot: [0.22, 0.22, -0.35], sx: 0.13, sy: 0.06, sz: 0.10 },
            { pos: [0.0, r + 0.04, 0.0], rot: [0.08, 0.0, 0.12], sx: 0.26, sy: 0.085, sz: 0.22 },
          ]
        : [
            { pos: [-0.15, r + 0.02, 0.09], rot: [0.18, -0.32, 0.48], sx: 0.14, sy: 0.075, sz: 0.13 },
            { pos: [-0.02, r + 0.04, 0.10], rot: [0.22, -0.08, 0.16], sx: 0.17, sy: 0.08, sz: 0.14 },
            { pos: [0.13, r + 0.01, 0.09], rot: [0.20, 0.28, -0.42], sx: 0.15, sy: 0.075, sz: 0.13 },
            { pos: [-0.26, 0.02, 0.02], rot: [0.0, 0.2, 0.2], sx: 0.07, sy: 0.17, sz: 0.10 },
            { pos: [0.26, 0.02, 0.02], rot: [0.0, -0.2, -0.2], sx: 0.07, sy: 0.17, sz: 0.10 },
          ];
    for (const lk of lockSpecs) {
      const lock = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), hairMat);
      lock.scale.set(lk.sx, lk.sy, lk.sz);
      lock.position.set(lk.pos[0], lk.pos[1], lk.pos[2]);
      lock.rotation.set(lk.rot[0], lk.rot[1], lk.rot[2]);
      headGroup.add(lock);
    }
  } else if (app.hairStyle === "bun_earth") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r + 0.022, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    cap.position.set(0, 0.02, -0.02);
    headGroup.add(cap);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), hairMat);
    bun.position.set(0, 0.04, -r - 0.06);
    headGroup.add(bun);
  } else if (app.hairStyle === "hooded") {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(r + 0.08, 20, 14, Math.PI * 0.15, Math.PI * 1.7, 0, Math.PI * 0.72), cloakMat);
    hood.rotation.y = Math.PI * 0.5;
    hood.position.set(0, 0.04, -0.04);
    headGroup.add(hood);
  } else if (app.hairStyle === "yoda_ears") {
    for (const side of [-1, 1] as const) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 7), createMatteMaterial(app.skin));
      ear.rotation.z = side * -1.32;
      ear.position.set(side * (r + 0.16), 0.04, 0.0);
      headGroup.add(ear);
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), hairMat);
      tuft.position.set(side * (r - 0.02), 0.14, -0.04);
      headGroup.add(tuft);
    }
  } else if (app.hairStyle === "obi_beard") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r + 0.025, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
    cap.position.set(0, 0.03, -0.02);
    headGroup.add(cap);
    const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.14, 0.18, 14, 1, false, -Math.PI * 0.45, Math.PI * 0.9), hairMat);
    beard.position.set(0, -0.17, 0.16);
    headGroup.add(beard);
  } else if (app.hairStyle === "padme_buns") {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r + 0.022, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
    cap.position.set(0, 0.02, -0.02);
    headGroup.add(cap);
    for (const side of [-1, 1] as const) {
      const bun = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 14), hairMat);
      bun.rotation.z = Math.PI / 2;
      bun.position.set(side * (r + 0.04), 0.02, -0.02);
      headGroup.add(bun);
    }
  } else if (app.hairStyle === "watto_snout") {
    const snoutMat = createMatteMaterial(app.skin);
    const snout = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.16, 6, 10), snoutMat);
    snout.rotation.x = Math.PI * 0.42;
    snout.position.set(0, -0.09, r + 0.07);
    const skullRidge = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.24), hairMat);
    skullRidge.position.set(0, r + 0.01, -0.04);
    headGroup.add(snout, skullRidge);
  }
}

/**
 * Create a modular low-poly 3D cartoon character rig.
 */
export function createCartoonActor(rawChar: string): CartoonActorHandle {
  const preset = normalizeCharacterPreset(rawChar);
  if (preset === "vader") {
    const vader = createVaderRig();
    return { kind: "vader", vader, root: vader.root };
  }

  const app = PRESETS[preset];
  const root = new THREE.Group();
  root.name = `actor_${preset}`;

  const skinMat = createMatteMaterial(app.skin);
  const torsoMat = createMatteMaterial(app.torsoColor, { textureKind: "wovenCloth", repeat: [2, 2] });
  const trimMat = createMatteMaterial(app.robeTrimColor, { textureKind: "wovenCloth", repeat: [2, 2] });
  const legMat = createMatteMaterial(app.legColor);

  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 1.02, 0);
  root.add(torsoGroup);

  // Capsule torso + tunic collar + diagonal cloth sash + waist belt
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.44, 8, 16), torsoMat);
  torso.scale.set(preset === "watto" ? 1.24 : 1.06, preset === "watto" ? 0.88 : 1.0, preset === "watto" ? 1.02 : 0.78);
  torso.castShadow = true;
  torsoGroup.add(torso);

  const wingPivots: THREE.Group[] = [];
  if (preset === "watto") {
    const wingMat = createMatteMaterial(0xbec6cf, { side: THREE.DoubleSide, transparent: true, opacity: 0.76 });
    for (const side of [-1, 1] as const) {
      const wp = new THREE.Group();
      wp.position.set(side * 0.22, 0.16, -0.22);
      const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.34), wingMat);
      wing.position.set(side * 0.28, 0.05, -0.05);
      wing.rotation.z = side * 0.22;
      wp.add(wing);
      torsoGroup.add(wp);
      wingPivots.push(wp);
    }
  }

  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 18), trimMat);
  collarRing.rotation.x = Math.PI / 2 - 0.18;
  collarRing.position.set(0, 0.27, 0.02);
  torsoGroup.add(collarRing);

  const sashBand = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.58, 0.42), trimMat);
  sashBand.position.set(-0.02, 0.02, 0.01);
  sashBand.rotation.z = 0.46;
  torsoGroup.add(sashBand);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.28, 0.10, 16), trimMat);
  belt.scale.set(1.04, 1.0, 0.80);
  belt.position.set(0, -0.26, 0.01);
  torsoGroup.add(belt);

  if (app.hasCloak) {
    const cape = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.44, 0.96, 14, 1, true, Math.PI * 0.28, Math.PI * 1.44),
      createMatteMaterial(app.robeTrimColor, { side: THREE.DoubleSide }),
    );
    cape.position.set(0, -0.22, -0.05);
    torsoGroup.add(cape);
  }

  // Head + CartoonFacePlane (+0.03 forward offset, zero Z-fighting)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.56, 0.02);
  torsoGroup.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(app.headRadius, 22, 18), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  attachHairAndAccents(headGroup, app);

  const face = createCartoonFacePlane(app.headRadius, app.headRadius * 1.62);
  headGroup.add(face.mesh);

  // Arms
  const makeArm = (side: -1 | 1): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.35, 0.23, 0);
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.38, 6, 12), torsoMat);
    sleeve.position.set(0, -0.23, 0);
    sleeve.castShadow = true;
    piv.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), skinMat);
    hand.position.set(0, -0.47, 0.02);
    piv.add(hand);
    torsoGroup.add(piv);
    return piv;
  };
  const leftArmPivot = makeArm(-1);
  const rightArmPivot = makeArm(1);

  // Legs + boots
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.14, 0.68, 0);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.42, 6, 12), legMat);
    leg.position.set(0, -0.28, 0);
    leg.castShadow = true;
    piv.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.27), trimMat);
    boot.position.set(0, -0.58, 0.04);
    boot.castShadow = true;
    piv.add(boot);
    root.add(piv);
    return piv;
  };
  const leftLegPivot = makeLeg(-1);
  const rightLegPivot = makeLeg(1);

  return {
    kind: "modular",
    preset,
    app,
    root,
    torsoGroup,
    headGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    wingPivots,
    face,
  };
}

/**
 * Update a CartoonActor3D deterministically per frame: word-synced expression beats,
 * breathing, blinks, Watto hover wings, Force choke, and physical stance poses.
 */
export function updateCartoonActor(
  actor: CartoonActorHandle,
  frame: number,
  fps: number,
  options: {
    position?: [number, number, number];
    rotationY?: number;
    expression?: string;
    action?: string;
    scale?: number;
    seed?: number;
    eyeTarget?: [number, number];
    shotDurationSec?: number;
    expressionBeats?: ExpressionBeat[];
    isSpeaking?: boolean;
  },
): void {
  const {
    position = [0, 0, 0],
    rotationY = 0,
    expression = "neutral",
    action = "idle",
    scale = 1,
    seed = 0,
    eyeTarget = [0, 0],
    shotDurationSec = 4.0,
    expressionBeats = [],
    isSpeaking = false,
  } = options;

  if (actor.kind === "vader") {
    actor.root.position.set(position[0], position[1], position[2]);
    actor.root.rotation.y = rotationY;
    actor.root.scale.setScalar(scale);
    updateVaderRig(actor.vader, frame, fps, action, shotDurationSec);
    return;
  }

  const t = frame / fps;
  const finalScale = scale * actor.app.baseScale;
  const hoverOffset = actor.preset === "watto" ? Math.sin(t * 4.5 + seed) * 0.10 : 0;
  actor.root.position.set(position[0], position[1] + hoverOffset, position[2]);
  actor.root.rotation.y = rotationY;
  actor.root.scale.setScalar(finalScale);

  // Resolve active mid-shot ExpressionBeat from localSec
  let activeExpr = expression;
  let activeEyeTarget: [number, number] = eyeTarget;
  let beatTilt = 0;
  for (const b of expressionBeats) {
    if (t >= b.atSec) {
      activeExpr = b.expression;
      if (b.eyeTarget) activeEyeTarget = b.eyeTarget;
      if (typeof b.headTilt === "number") beatTilt = b.headTilt;
    }
  }

  const phase = t * 2.3 + seed * 1.4;
  const breathe = Math.sin(phase);

  // Chest breathing ±1.5% + continuous micro head tilt + beat emphasis tilt
  actor.torsoGroup.scale.set(1 + breathe * 0.015, 1 + breathe * 0.012, 1 + breathe * 0.015);
  actor.headGroup.rotation.z = Math.sin(t * 1.45 + seed * 2.0) * 0.055 + beatTilt;
  actor.headGroup.rotation.y = Math.cos(t * 1.1 + seed) * 0.08;
  actor.headGroup.rotation.x = breathe * 0.035;

  // Flap Watto wings rapidly
  if (actor.wingPivots.length === 2) {
    const flap = Math.sin(t * 28.0) * 0.42;
    actor.wingPivots[0].rotation.y = -0.35 + flap;
    actor.wingPivots[1].rotation.y = 0.35 - flap;
  }

  // Expressive 14-state face texture update (eyelids, blinks, dilation, reactive mouth cadence)
  updateCartoonFacePlane(actor.face, {
    frame,
    expression: normalizeExpression(activeExpr),
    eyeTarget: activeEyeTarget,
    seed,
    skinTone: actor.app.skinCss,
    browColor: actor.app.browCss,
    irisColor: actor.app.irisCss,
    scarred: actor.app.scarred,
    isSpeaking,
  });

  // Gesture arc driven by story action
  const actLow = action.toLowerCase();
  const ramp = Math.min(1, frame / 18);
  const eased = 1 - Math.pow(1 - ramp, 3);

  actor.leftLegPivot.rotation.x = 0;
  actor.rightLegPivot.rotation.x = 0;
  actor.torsoGroup.rotation.x = 0;
  actor.torsoGroup.position.y = 1.02 + breathe * 0.012;

  if (actLow.includes("force_choke")) {
    // Anakin raising right hand stiffly ahead for Force choke
    actor.rightArmPivot.rotation.x = -1.48 * eased;
    actor.rightArmPivot.rotation.z = -0.06;
    actor.leftArmPivot.rotation.x = 0.14;
    actor.torsoGroup.rotation.x = 0.09 * eased;
  } else if (actLow.includes("clutch") || actLow.includes("throat")) {
    // Padme reeling backward clutching her throat
    actor.leftArmPivot.rotation.x = -1.65 * eased;
    actor.leftArmPivot.rotation.z = -0.44;
    actor.rightArmPivot.rotation.x = -1.55 * eased;
    actor.rightArmPivot.rotation.z = 0.44;
    actor.headGroup.rotation.x = -0.22 * eased;
    actor.torsoGroup.rotation.x = -0.14 * eased;
  } else if (actLow.includes("slab_recline")) {
    // Unmasked Anakin braced low / reclined back beneath descending Vader mask
    actor.torsoGroup.position.y = 0.68;
    actor.torsoGroup.rotation.x = -0.26 * eased;
    actor.headGroup.rotation.x = -0.18;
    actor.leftArmPivot.rotation.x = -0.25;
    actor.rightArmPivot.rotation.x = -0.25;
    actor.leftLegPivot.rotation.x = -0.55;
    actor.rightLegPivot.rotation.x = -0.55;
  } else if (actLow.includes("kneel_ash")) {
    // Collapsed Mustafar riverbank pose looking up angrily
    actor.torsoGroup.position.y = 0.48;
    actor.torsoGroup.rotation.x = 0.24;
    actor.headGroup.rotation.x = -0.32;
    actor.leftLegPivot.rotation.x = -1.05;
    actor.rightLegPivot.rotation.x = 0.72;
    actor.leftArmPivot.rotation.x = 0.35;
    actor.rightArmPivot.rotation.x = -0.25;
  } else if (actLow.includes("raise_blue_anger") || actLow.includes("anger_slash")) {
    const slash = Math.sin(t * 4.8) * 0.55;
    actor.rightArmPivot.rotation.x = -1.45 * eased + slash;
    actor.rightArmPivot.rotation.z = -0.22;
    actor.leftArmPivot.rotation.x = -0.45 * eased;
    actor.torsoGroup.rotation.x = 0.14;
  } else if (actLow.includes("collapse") || actLow.includes("fading")) {
    actor.torsoGroup.position.y = 0.62;
    actor.torsoGroup.rotation.x = 0.18;
    actor.headGroup.rotation.z = 0.22;
    actor.headGroup.rotation.x = 0.26;
    actor.leftLegPivot.rotation.x = -0.85;
    actor.rightLegPivot.rotation.x = 0.55;
    actor.leftArmPivot.rotation.x = 0.28;
    actor.rightArmPivot.rotation.x = 0.28;
  } else if (actLow.includes("reach") || actLow.includes("whisper") || actLow.includes("lean") || actLow.includes("lecture")) {
    actor.rightArmPivot.rotation.x = -0.95 * eased + Math.sin(t * 2.6 + seed) * 0.12;
    actor.rightArmPivot.rotation.z = -0.18;
    actor.leftArmPivot.rotation.x = 0.08 * breathe;
    actor.torsoGroup.rotation.x = 0.08 * eased;
  } else if (actLow.includes("whip_back") || actLow.includes("guarded")) {
    const tensePulse = Math.sin(t * 4.2 + seed);
    actor.torsoGroup.scale.set(1 + tensePulse * 0.024, 1 + tensePulse * 0.018, 1 + tensePulse * 0.026);
    actor.torsoGroup.rotation.x = -0.04 * eased + tensePulse * 0.025;
    actor.headGroup.rotation.y = Math.sin(t * 2.7 + seed) * 0.14;
    actor.headGroup.rotation.z = Math.cos(t * 2.1 + seed) * 0.08;
    actor.leftArmPivot.rotation.x = -0.22 * eased + tensePulse * 0.06;
    actor.rightArmPivot.rotation.x = -0.35 * eased - tensePulse * 0.06;
    actor.leftArmPivot.rotation.z = 0.14;
    actor.rightArmPivot.rotation.z = -0.14;
  } else if (actLow.includes("raise") || actLow.includes("guard") || actLow.includes("hover")) {
    actor.rightArmPivot.rotation.x = -1.35 * eased + Math.sin(t * 3.1) * 0.08;
    actor.rightArmPivot.rotation.z = -0.10;
    actor.leftArmPivot.rotation.x = -0.35 * eased;
  } else if (actLow.includes("toss")) {
    actor.rightArmPivot.rotation.x = -1.05 * Math.max(0, 1 - t * 0.65);
    actor.rightArmPivot.rotation.z = -0.22;
    actor.leftArmPivot.rotation.x = -0.12;
  } else if (actLow.includes("kneel")) {
    actor.torsoGroup.position.y = 0.78;
    actor.leftLegPivot.rotation.x = -0.85;
    actor.rightLegPivot.rotation.x = 0.55;
    actor.leftArmPivot.rotation.x = 0.15;
    actor.rightArmPivot.rotation.x = 0.15;
  } else {
    actor.leftArmPivot.rotation.x = 0.06 * breathe;
    actor.rightArmPivot.rotation.x = -0.06 * breathe;
    actor.leftArmPivot.rotation.z = 0.08;
    actor.rightArmPivot.rotation.z = -0.08;
  }
}

export interface CartoonActor3DProps {
  parentGroup: THREE.Group | null;
  character: string;
  position?: [number, number, number];
  rotationY?: number;
  expression?: string;
  action?: string;
  scale?: number;
  seed?: number;
  eyeTarget?: [number, number];
  shotDurationSec?: number;
  localFrame?: number;
  expressionBeats?: ExpressionBeat[];
  isSpeaking?: boolean;
}

/**
 * Remotion-synced React component mounting any CartoonActor3D preset into a Three.js parentGroup.
 */
export const CartoonActor3D: React.FC<CartoonActor3DProps> = ({
  parentGroup,
  character,
  position = [0, 0, 0],
  rotationY = 0,
  expression = "neutral",
  action = "idle",
  scale = 1,
  seed = 0,
  eyeTarget = [0, 0],
  shotDurationSec = 4.0,
  localFrame,
  expressionBeats = [],
  isSpeaking = false,
}) => {
  const globalFrame = useCurrentFrame();
  const frame = localFrame ?? globalFrame;
  const { fps } = useVideoConfig();
  const handleRef = useRef<CartoonActorHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const handle = createCartoonActor(character);
    parentGroup.add(handle.root);
    handleRef.current = handle;
    return () => {
      parentGroup.remove(handle.root);
      disposeObject3D(handle.root);
      handleRef.current = null;
    };
  }, [parentGroup, character]);

  useLayoutEffect(() => {
    if (!handleRef.current) return;
    updateCartoonActor(handleRef.current, frame, fps, {
      position,
      rotationY,
      expression,
      action,
      scale,
      seed,
      eyeTarget,
      shotDurationSec,
      expressionBeats,
      isSpeaking,
    });
  }, [frame, fps, position, rotationY, expression, action, scale, seed, eyeTarget, shotDurationSec, expressionBeats, isSpeaking]);

  return null;
};
