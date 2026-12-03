import React, { useCallback } from "react";
import * as THREE from "three";
import {
  ThreeToonStage,
  ThreeSceneContext,
  addCreaseEdges,
  addInkOutline,
  createToonMaterial,
  setupToonStudioLights,
} from "./ThreeToonStage";

export type ToonPropVariant =
  | "vader_helmet"
  | "chest_box"
  | "weighted_boots"
  | "lightsaber"
  | "tatooine_suns";

export const pickToonVariant = (title: string, subtitle: string): ToonPropVariant => {
  const text = `${title} ${subtitle}`.toLowerCase();
  if (/boot|lead|stride|weight|walk/.test(text)) return "weighted_boots";
  if (/chest|beep|blink|breath|graft|lung|coffin|life support/.test(text)) return "chest_box";
  if (/saber|blade|duel|mustafar|lava|obi|limb|burn/.test(text)) return "lightsaber";
  if (/tatooine|slave|sand|desert|watto|mother|shmi|nine-year/.test(text)) return "tatooine_suns";
  return "vader_helmet";
};

function buildVaderHelmet(ctx: ThreeSceneContext, accentHex: string): void {
  const { root, ramp } = ctx;
  const armorMat = createToonMaterial(0x3a4354, ramp);
  const darkArmorMat = createToonMaterial(0x222834, ramp);
  const silverMat = createToonMaterial(0xdde4ef, ramp);
  const lensMat = createToonMaterial(accentHex, ramp, {
    emissive: accentHex,
    emissiveIntensity: 0.72,
  });
  const ledMat = createToonMaterial(accentHex, ramp, {
    emissive: accentHex,
    emissiveIntensity: 0.95,
  });

  const helmet = new THREE.Group();
  helmet.name = "heroProp";

  // Upper Samurai dome
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.95, 28, 22, 0, Math.PI * 2, 0, Math.PI * 0.62), armorMat);
  dome.position.y = 0.34;
  addInkOutline(dome, 0.045, 0x94a3b8);
  addCreaseEdges(dome, 0x7dd3fc, 0.25, 28);
  helmet.add(dome);

  // Flared helmet skirt / neck guard
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 1.24, 0.95, 28, 1, true, Math.PI * 0.18, Math.PI * 1.64), armorMat);
  skirt.rotation.y = Math.PI;
  skirt.position.set(0, -0.08, -0.08);
  skirt.material.side = THREE.DoubleSide;
  addInkOutline(skirt, 0.045, 0x94a3b8);
  addCreaseEdges(skirt, 0x7dd3fc, 0.28, 25);
  helmet.add(skirt);

  // Center raised helmet crest
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 1.56), darkArmorMat);
  crest.position.set(0, 0.92, 0.04);
  crest.rotation.x = 0.14;
  addInkOutline(crest, 0.06);
  helmet.add(crest);

  // Brow ridge
  const brow = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.18, 0.42), darkArmorMat);
  brow.position.set(0, 0.28, 0.68);
  brow.rotation.x = 0.18;
  addInkOutline(brow, 0.06);
  helmet.add(brow);

  // Inner face mask plate
  const facePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.56, 1.05, 16), darkArmorMat);
  facePlate.position.set(0, -0.14, 0.22);
  addInkOutline(facePlate, 0.05);
  helmet.add(facePlate);

  // Stylized angled eyes (cartoon expressive slant)
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.17, 0.16), lensMat);
    eye.position.set(side * 0.26, 0.10, 0.78);
    eye.rotation.z = side * -0.18;
    eye.rotation.y = side * 0.24;
    addInkOutline(eye, 0.08, 0x050608);
    helmet.add(eye);
  });

  // Triangular breather nose + grille
  const grilleHousing = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.56, 3), darkArmorMat);
  grilleHousing.position.set(0, -0.34, 0.72);
  grilleHousing.rotation.x = 0.12;
  addInkOutline(grilleHousing, 0.07);
  helmet.add(grilleHousing);

  for (let i = -2; i <= 2; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.30 - Math.abs(i) * 0.04, 0.08), silverMat);
    bar.position.set(i * 0.085, -0.39, 0.88 - Math.abs(i) * 0.04);
    helmet.add(bar);
  }

  // Twin cheek respiration tusks + glowing diagnostic dots
  [-1, 1].forEach((side) => {
    const tusk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.42, 12), silverMat);
    tusk.position.set(side * 0.42, -0.45, 0.62);
    tusk.rotation.x = Math.PI * 0.42;
    tusk.rotation.z = side * -0.25;
    addInkOutline(tusk, 0.07);
    helmet.add(tusk);

    const pulseDot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), ledMat);
    pulseDot.name = "pulseLed";
    pulseDot.position.set(side * 0.52, -0.18, 0.66);
    helmet.add(pulseDot);
  });

  // Orbiting blueprint ring
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.022, 8, 64),
    createToonMaterial(0x4cc3ff, ramp, { emissive: 0x4cc3ff, emissiveIntensity: 0.75 }),
  );
  ring.name = "diagRing";
  ring.rotation.x = Math.PI * 0.42;
  ring.position.y = -0.2;
  helmet.add(ring);

  root.add(helmet);
}

function buildChestBox(ctx: ThreeSceneContext, accentHex: string): void {
  const { root, ramp } = ctx;
  const bodyMat = createToonMaterial(0x232730, ramp);
  const trimMat = createToonMaterial(0xc8d2df, ramp);
  const redLed = createToonMaterial(accentHex, ramp, { emissive: accentHex, emissiveIntensity: 1.0 });
  const blueLed = createToonMaterial(0x38bdf8, ramp, { emissive: 0x38bdf8, emissiveIntensity: 0.9 });
  const whiteLed = createToonMaterial(0xf8fafc, ramp, { emissive: 0xffffff, emissiveIntensity: 0.7 });

  const box = new THREE.Group();
  box.name = "heroProp";

  const plate = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.95, 0.48), bodyMat);
  addInkOutline(plate, 0.045);
  addCreaseEdges(plate, 0x7dd3fc, 0.3, 25);
  box.add(plate);

  // Top 3 blinking diagnostic slots
  [redLed, blueLed, whiteLed].forEach((mat, idx) => {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.14), mat);
    slot.name = idx === 0 ? "pulseLed" : `led_${idx}`;
    slot.position.set(-0.46 + idx * 0.46, 0.36, 0.25);
    addInkOutline(slot, 0.08);
    box.add(slot);
  });

  // Bottom metallic rocker switches + tubes
  for (let i = 0; i < 4; i++) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.30, 0.16), trimMat);
    sw.position.set(-0.54 + i * 0.36, -0.35, 0.26);
    addInkOutline(sw, 0.07);
    box.add(sw);
  }

  [-1, 1].forEach((side) => {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 16), trimMat);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(side * 0.98, 0.32, 0);
    addInkOutline(knob, 0.07);
    box.add(knob);
  });

  root.add(box);
}

function buildWeightedBoots(ctx: ThreeSceneContext, accentHex: string): void {
  const { root, ramp } = ctx;
  const bootMat = createToonMaterial(0x1f242c, ramp);
  const weightMat = createToonMaterial(0x525b6a, ramp);
  const clampMat = createToonMaterial(accentHex, ramp, { emissive: accentHex, emissiveIntensity: 0.75 });

  const grp = new THREE.Group();
  grp.name = "heroProp";

  [-0.58, 0.58].forEach((x, idx) => {
    const boot = new THREE.Group();
    boot.position.set(x, -0.25, idx === 0 ? 0.15 : -0.15);
    boot.rotation.y = idx === 0 ? 0.18 : -0.18;

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 1.25, 16), bootMat);
    shin.position.y = 0.55;
    addInkOutline(shin, 0.06);
    boot.add(shin);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 1.05), weightMat);
    sole.position.set(0, -0.05, 0.18);
    addInkOutline(sole, 0.06);
    addCreaseEdges(sole, 0x94a3b8, 0.3, 25);
    boot.add(sole);

    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.08, 10, 24), clampMat);
    clamp.name = "pulseLed";
    clamp.rotation.x = Math.PI / 2;
    clamp.position.y = 0.24;
    addInkOutline(clamp, 0.07);
    boot.add(clamp);

    grp.add(boot);
  });

  root.add(grp);
}

function buildLightsaber(ctx: ThreeSceneContext, accentHex: string): void {
  const { root, ramp } = ctx;
  const chromeMat = createToonMaterial(0xd0d7e2, ramp);
  const gripMat = createToonMaterial(0x181b22, ramp);
  const bladeMat = createToonMaterial(accentHex, ramp, { emissive: accentHex, emissiveIntensity: 1.1 });

  const saber = new THREE.Group();
  saber.name = "heroProp";
  saber.rotation.z = -0.38;

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 20), chromeMat);
  hilt.position.y = -0.75;
  addInkOutline(hilt, 0.07);
  saber.add(hilt);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 0.08), gripMat);
    fin.position.set(Math.cos(a) * 0.17, -0.98, Math.sin(a) * 0.17);
    fin.rotation.y = -a;
    saber.add(fin);
  }

  const emitter = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.17, 0.26, 20), gripMat);
  emitter.position.y = -0.14;
  addInkOutline(emitter, 0.07);
  saber.add(emitter);

  const blade = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 1.75, 8, 16), bladeMat);
  blade.name = "pulseLed";
  blade.position.y = 0.92;
  addInkOutline(blade, 0.14, 0xffffff);
  saber.add(blade);

  root.add(saber);
}

function buildTatooineSuns(ctx: ThreeSceneContext, accentHex: string): void {
  const { root, ramp } = ctx;
  const sandMat = createToonMaterial(0xd9b382, ramp);
  const rockMat = createToonMaterial(0x8c5a3c, ramp);
  const sunGold = createToonMaterial(0xffc94d, ramp, { emissive: 0xff9f1c, emissiveIntensity: 0.85 });
  const sunRed = createToonMaterial(accentHex, ramp, { emissive: accentHex, emissiveIntensity: 0.85 });

  const dio = new THREE.Group();
  dio.name = "heroProp";

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.34, 28), sandMat);
  base.position.y = -0.82;
  addInkOutline(base, 0.045);
  dio.add(base);

  const mesa = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 6), rockMat);
  mesa.position.set(-0.48, -0.25, 0.1);
  addInkOutline(mesa, 0.06);
  dio.add(mesa);

  const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 20), sunGold);
  s1.position.set(0.32, 0.68, -0.35);
  addInkOutline(s1, 0.06);
  dio.add(s1);

  const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 20), sunRed);
  s2.name = "pulseLed";
  s2.position.set(-0.46, 0.36, -0.45);
  addInkOutline(s2, 0.06);
  dio.add(s2);

  root.add(dio);
}

export const VaderToon3D: React.FC<{
  accentColor?: string;
  label?: string;
  width?: number;
  variant?: ToonPropVariant;
}> = ({
  accentColor = "#FF3B30",
  label = "3D CASE STUDY · CEL-SHADED SCAN",
  width = 580,
  variant = "vader_helmet",
}) => {
  const height = Math.round(width * 0.76);

  const buildScene = useCallback(
    (ctx: ThreeSceneContext) => {
      setupToonStudioLights(ctx.scene, accentColor);
      if (variant === "chest_box") buildChestBox(ctx, accentColor);
      else if (variant === "weighted_boots") buildWeightedBoots(ctx, accentColor);
      else if (variant === "lightsaber") buildLightsaber(ctx, accentColor);
      else if (variant === "tatooine_suns") buildTatooineSuns(ctx, accentColor);
      else buildVaderHelmet(ctx, accentColor);
    },
    [variant, accentColor],
  );

  const animateScene = useCallback((ctx: ThreeSceneContext, t: number) => {
    const hero = ctx.root.getObjectByName("heroProp");
    if (hero) {
      // Hero 3/4 turntable sweep so front face & visor stay prominent
      hero.rotation.y = Math.sin(t * 1.35) * 0.52;
      hero.rotation.x = Math.sin(t * 0.9) * 0.10;
      hero.position.y = Math.sin(t * 2.1) * 0.07;
    }
    const ring = ctx.root.getObjectByName("diagRing");
    if (ring) {
      ring.rotation.z = t * 1.4;
    }
    ctx.root.traverse((obj) => {
      if (obj.name === "pulseLed" && obj instanceof THREE.Mesh) {
        const s = 1 + 0.12 * Math.sin(t * 6.0);
        obj.scale.setScalar(s);
      }
    });
  }, []);

  return (
    <div
      style={{
        width,
        background: "radial-gradient(circle at 50% 42%, rgba(28, 42, 68, 0.94) 0%, rgba(10, 15, 24, 0.96) 78%)",
        border: "2.5px solid #4CC3FF",
        borderRadius: 16,
        padding: 18,
        boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontFamily: "JetBrainsMono, monospace",
          fontSize: 13,
          color: "#7DD3FC",
          marginBottom: 4,
          letterSpacing: "0.06em",
        }}
      >
        <span>{label}</span>
        <span style={{ color: accentColor, fontWeight: 700 }}>● 3D TOON RIG</span>
      </div>
      <ThreeToonStage
        width={width - 36}
        height={height - 44}
        fov={33}
        buildScene={buildScene}
        animateScene={animateScene}
      />
    </div>
  );
};
