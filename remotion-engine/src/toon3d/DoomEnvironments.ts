import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { createEmissiveMaterial, createEnvironmentSatinMaterial, createSubtleGlossMaterial } from "./materials";

export type DoomSetName = "war_room" | "vault" | "throne";
export type VaultMode = "gauntlet_shatter" | "four_conduits";
export type FocusConduit = "all" | "franklin" | "wanda" | "strange" | "hulk";
export type ChessState = "tactical" | "collision" | "isolated";

interface ConduitEntry {
  key: Exclude<FocusConduit, "all">;
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  ringA: THREE.Mesh;
  ringB: THREE.Mesh;
  baseAngle: number;
}

interface ShardEntry {
  group: THREE.Group;
  basePos: THREE.Vector3;
  driftDir: THREE.Vector3;
  spinAxis: THREE.Vector3;
}

interface ChessPieceEntry {
  group: THREE.Group;
  kind: "king" | "hero" | "pawn";
  basePos: THREE.Vector3;
  isolatedPos: THREE.Vector3;
  collisionOffset: THREE.Vector3;
  knockTilt: [number, number];
}

export interface DoomEnvironmentSuite {
  warRoomGroup: THREE.Group;
  vaultGroup: THREE.Group;
  throneGroup: THREE.Group;
  warRoomPropsGroup: THREE.Group;
  vaultPropsGroup: THREE.Group;
  thronePropsGroup: THREE.Group;
  fogPresets: Record<DoomSetName, { color: number; density: number }>;
  bgPresets: Record<DoomSetName, number>;
  // Dynamic animators
  chessPieces: ChessPieceEntry[];
  chessGridMat: THREE.MeshStandardMaterial;
  sentinels: THREE.Group[];
  gauntletRoot: THREE.Group;
  gauntletShards: ShardEntry[];
  conduitsRoot: THREE.Group;
  conduits: ConduitEntry[];
  holoBeamMat: THREE.MeshStandardMaterial;
  throneRimSpot: THREE.SpotLight;
  throneRimPoint: THREE.PointLight;
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function makeChessPieceGeometry(height: number, radius: number, crowned = false): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius, 0.0),
    new THREE.Vector2(radius * 0.96, height * 0.08),
    new THREE.Vector2(radius * 0.66, height * 0.16),
    new THREE.Vector2(radius * 0.42, height * 0.54),
    new THREE.Vector2(radius * 0.68, height * 0.68),
    new THREE.Vector2(radius * 0.48, height * 0.78),
    new THREE.Vector2(radius * (crowned ? 0.72 : 0.56), height * 0.90),
    new THREE.Vector2(radius * (crowned ? 0.46 : 0.24), height * 0.97),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

/**
 * Construct all 3 cached architectural environments (war_room, vault, throne) inside envGroup + propGroup.
 * Zero raw BoxGeometry; all floor surfaces grounded cleanly at y = 0.
 */
export function createDoomEnvironmentSuite(
  envGroup: THREE.Group,
  propGroup: THREE.Group,
): DoomEnvironmentSuite {
  // Shared satin architectural materials
  const obsidianFloorMat = createEnvironmentSatinMaterial({
    color: 0x0c1016,
    roughness: 0.42,
    clearcoat: 0.28,
    clearcoatRoughness: 0.38,
    metalness: 0.18,
  });
  const obsidianStoneMat = createEnvironmentSatinMaterial({
    color: 0x11161d,
    roughness: 0.56,
    clearcoat: 0.22,
    clearcoatRoughness: 0.44,
    metalness: 0.14,
  });
  const seamSteelMat = createEnvironmentSatinMaterial({
    color: 0x1c2530,
    roughness: 0.48,
    clearcoat: 0.26,
    clearcoatRoughness: 0.38,
    metalness: 0.35,
  });
  const vaultFloorMat = createEnvironmentSatinMaterial({
    color: 0x0d1219,
    roughness: 0.36,
    clearcoat: 0.32,
    clearcoatRoughness: 0.34,
    metalness: 0.22,
  });
  const vaultBulkheadMat = createEnvironmentSatinMaterial({
    color: 0x18212b,
    roughness: 0.54,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    metalness: 0.28,
  });
  const sentinelArmorMat = createEnvironmentSatinMaterial({
    color: 0x151824,
    roughness: 0.52,
    clearcoat: 0.20,
    clearcoatRoughness: 0.46,
    metalness: 0.32,
  });

  // =========================================================================
  // SET A — WAR ROOM (Cold Open & Act 3)
  // =========================================================================
  const warRoomGroup = new THREE.Group();
  const warRoomPropsGroup = new THREE.Group();
  warRoomGroup.name = "set_war_room";

  const warHemi = new THREE.HemisphereLight(0x52718a, 0x090d12, 0.58);
  const warFill = new THREE.DirectionalLight(0x88b4cc, 0.85);
  warFill.position.set(-4.5, 4.5, 3.0);
  warRoomGroup.add(warHemi, warFill);

  // Beveled slate-obsidian floor top flush at y = 0
  const wrFloor = new THREE.Mesh(
    new RoundedBoxGeometry(14.5, 0.32, 18.5, 4, 0.05),
    obsidianFloorMat,
  );
  wrFloor.position.set(0, -0.16, -2.0);
  wrFloor.receiveShadow = true;
  wrFloor.castShadow = false;
  warRoomGroup.add(wrFloor);

  // Subtle metallic floor seam inlays
  for (let z = -8.5; z <= 5.5; z += 2.6) {
    const seam = new THREE.Mesh(
      new RoundedBoxGeometry(13.2, 0.012, 0.04, 2, 0.004),
      seamSteelMat,
    );
    seam.position.set(0, 0.002, z);
    seam.receiveShadow = true;
    warRoomGroup.add(seam);
  }

  // Enclosing obsidian back & side walls (non-reflective backplane)
  const wrBackWall = new THREE.Mesh(
    new RoundedBoxGeometry(15.0, 8.0, 0.5, 4, 0.08),
    obsidianStoneMat,
  );
  wrBackWall.position.set(0, 3.8, -11.5);
  wrBackWall.receiveShadow = true;
  warRoomGroup.add(wrBackWall);

  for (const sx of [-7.1, 7.1]) {
    const sideWall = new THREE.Mesh(
      new RoundedBoxGeometry(0.45, 7.8, 18.5, 4, 0.08),
      obsidianStoneMat,
    );
    sideWall.position.set(sx, 3.8, -2.0);
    sideWall.receiveShadow = true;
    warRoomGroup.add(sideWall);
  }

  // 5 pairs of gothic beveled wall ribs + curved overhead arch segments + emerald HDR strips
  const wrEmeraldStripMat = createEmissiveMaterial(0x12e890, 1.9, { toneMapped: false });
  const ribZs = [2.8, 0.2, -2.4, -5.0, -7.6];
  for (const rz of ribZs) {
    for (const side of [-1, 1] as const) {
      const col = new THREE.Mesh(
        new RoundedBoxGeometry(0.58, 6.2, 0.66, 4, 0.08),
        obsidianStoneMat,
      );
      col.position.set(side * 5.4, 3.1, rz);
      col.castShadow = true;
      col.receiveShadow = true;
      warRoomGroup.add(col);

      // Curved gothic arch arm reaching toward ceiling apex
      const archArm = new THREE.Mesh(
        new THREE.TorusGeometry(5.55, 0.24, 12, 24, Math.PI * 0.27),
        obsidianStoneMat,
      );
      archArm.position.set(0, 4.35, rz);
      archArm.rotation.z = side === -1 ? Math.PI * 0.72 : Math.PI * 0.01;
      archArm.castShadow = true;
      archArm.receiveShadow = true;
      warRoomGroup.add(archArm);

      // Recessed emerald HDR light strip inside rib bay
      const strip = new THREE.Mesh(
        new RoundedBoxGeometry(0.055, 4.4, 0.075, 2, 0.02),
        wrEmeraldStripMat,
      );
      strip.position.set(side * 5.65, 2.75, rz + 0.42);
      warRoomGroup.add(strip);
    }
  }

  // Far background towering Sentinel silhouettes (z = -7.5..-10.5)
  const sentinelVisorMat = createEmissiveMaterial(0xc026d3, 2.0, { toneMapped: false });
  const sentinels: THREE.Group[] = [];
  const sentinelSpecs: Array<[number, number, number]> = [
    [-3.1, -8.0, 0.92],
    [0.0, -10.2, 1.06],
    [3.1, -8.4, 0.94],
  ];
  for (const [sx, sz, sScale] of sentinelSpecs) {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.scale.setScalar(sScale);

    const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.45, 6, 12), sentinelArmorMat);
    legL.position.set(-0.46, 1.05, 0);
    const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.45, 6, 12), sentinelArmorMat);
    legR.position.set(0.46, 1.05, 0);
    const torso = new THREE.Mesh(new RoundedBoxGeometry(1.72, 1.85, 0.92, 4, 0.08), sentinelArmorMat);
    torso.position.set(0, 2.9, 0);
    const shL = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), sentinelArmorMat);
    shL.position.set(-1.05, 3.62, 0);
    const shR = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), sentinelArmorMat);
    shR.position.set(1.05, 3.62, 0);
    const headDome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), sentinelArmorMat);
    headDome.scale.set(0.95, 1.25, 1.0);
    headDome.position.set(0, 4.35, 0.05);
    const visor = new THREE.Mesh(new RoundedBoxGeometry(0.48, 0.09, 0.14, 2, 0.03), sentinelVisorMat);
    visor.position.set(0, 4.36, 0.39);
    sg.add(legL, legR, torso, shL, shR, headDome, visor);
    enableShadows(sg, true, true);
    visor.castShadow = false;
    warRoomGroup.add(sg);
    sentinels.push(sg);
  }

  // Central Tactical Obsidian Table / Chessboard at [0, 0, 1.55] (height 0.86)
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, 0, 1.55);

  const pedFoot = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.14, 0.92, 4, 0.05), obsidianStoneMat);
  pedFoot.position.set(0, 0.07, 0);
  const pedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 0.66, 24), obsidianStoneMat);
  pedStem.position.set(0, 0.45, 0);
  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.12, 1.3, 4, 0.045), obsidianFloorMat);
  tableTop.position.set(0, 0.80, 0);
  enableShadows(tableTop, true, true);
  enableShadows(pedFoot, true, true);
  enableShadows(pedStem, true, true);
  tableGroup.add(pedFoot, pedStem, tableTop);

  // Etched glowing emerald tactical grid on top (y = 0.862)
  const chessGridMat = createEmissiveMaterial(0x12e890, 1.85, { toneMapped: false });
  const gridGroup = new THREE.Group();
  gridGroup.position.set(0, 0.862, 0);
  for (let gx = -3; gx <= 3; gx++) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(0.012, 0.008, 1.06, 2, 0.003), chessGridMat);
    bar.position.set(gx * 0.32, 0, 0);
    gridGroup.add(bar);
  }
  for (let gz = -2; gz <= 2; gz++) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(2.02, 0.008, 0.012, 2, 0.003), chessGridMat);
    bar.position.set(0, 0, gz * 0.25);
    gridGroup.add(bar);
  }
  tableGroup.add(gridGroup);

  // Smooth-lathe stylized chess pieces resting at y = 0.86
  const doomPieceMat = createSubtleGlossMaterial({
    color: 0x8d9aa8,
    metalness: 0.58,
    roughness: 0.34,
    clearcoat: 0.48,
    clearcoatRoughness: 0.28,
  });
  const darkPawnMat = createSubtleGlossMaterial({
    color: 0x181f27,
    metalness: 0.4,
    roughness: 0.38,
    clearcoat: 0.44,
    clearcoatRoughness: 0.30,
  });
  const chessPieces: ChessPieceEntry[] = [];

  // Doom's crowned King piece
  const kingGroup = new THREE.Group();
  const kingGeo = makeChessPieceGeometry(0.29, 0.072, true);
  const kingMesh = new THREE.Mesh(kingGeo, doomPieceMat);
  const kingRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.056, 0.012, 10, 22),
    createEmissiveMaterial(0x22ffa6, 2.2, { toneMapped: false }),
  );
  kingRing.rotation.x = Math.PI / 2;
  kingRing.position.y = 0.24;
  kingGroup.add(kingMesh, kingRing);
  enableShadows(kingGroup, true, true);
  kingRing.castShadow = false;
  tableGroup.add(kingGroup);
  chessPieces.push({
    group: kingGroup,
    kind: "king",
    basePos: new THREE.Vector3(0, 0.86, -0.32),
    isolatedPos: new THREE.Vector3(0, 0.86, 0.02),
    collisionOffset: new THREE.Vector3(0, 0, 0.14),
    knockTilt: [0, 0],
  });

  // 4 Hero pieces (Gold, Crimson, Cyan, Green)
  const heroSpecs: Array<{ hex: number; x: number; z: number; isoX: number; isoZ: number; tilt: [number, number] }> = [
    { hex: 0xf5c451, x: -0.64, z: 0.12, isoX: -0.92, isoZ: 0.42, tilt: [0.35, 0.42] },
    { hex: 0xff3b5c, x: -0.22, z: 0.28, isoX: -0.90, isoZ: -0.40, tilt: [-0.45, 0.30] },
    { hex: 0x38bdf8, x: 0.26, z: 0.26, isoX: 0.90, isoZ: -0.40, tilt: [0.28, -0.48] },
    { hex: 0x4ade80, x: 0.68, z: 0.10, isoX: 0.92, isoZ: 0.42, tilt: [-0.38, -0.35] },
  ];
  const heroGeo = makeChessPieceGeometry(0.22, 0.058, false);
  for (const h of heroSpecs) {
    const hg = new THREE.Group();
    const body = new THREE.Mesh(
      heroGeo,
      createSubtleGlossMaterial({ color: h.hex, metalness: 0.35, roughness: 0.36, clearcoat: 0.48 }),
    );
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.009, 8, 20),
      createEmissiveMaterial(h.hex, 2.0, { toneMapped: false }),
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.15;
    hg.add(body, band);
    enableShadows(hg, true, true);
    band.castShadow = false;
    tableGroup.add(hg);
    chessPieces.push({
      group: hg,
      kind: "hero",
      basePos: new THREE.Vector3(h.x, 0.86, h.z),
      isolatedPos: new THREE.Vector3(h.isoX, 0.86, h.isoZ),
      collisionOffset: new THREE.Vector3(Math.sign(h.x) * 0.18, 0, 0.12),
      knockTilt: h.tilt,
    });
  }

  // 6 Dark pawn pieces
  const pawnGeo = makeChessPieceGeometry(0.145, 0.042, false);
  const pawnCoords: Array<[number, number]> = [
    [-0.75, -0.18],
    [-0.45, -0.16],
    [-0.16, -0.12],
    [0.16, -0.12],
    [0.45, -0.16],
    [0.75, -0.18],
  ];
  for (const [px, pz] of pawnCoords) {
    const pg = new THREE.Group();
    const mesh = new THREE.Mesh(pawnGeo, darkPawnMat);
    pg.add(mesh);
    enableShadows(pg, true, true);
    tableGroup.add(pg);
    chessPieces.push({
      group: pg,
      kind: "pawn",
      basePos: new THREE.Vector3(px, 0.86, pz),
      isolatedPos: new THREE.Vector3(px * 0.72, 0.86, pz - 0.1),
      collisionOffset: new THREE.Vector3(-px * 0.25, 0, 0.26),
      knockTilt: [0, 0],
    });
  }

  warRoomPropsGroup.add(tableGroup);

  // =========================================================================
  // SET B — VAULT (Act 1 & Act 2)
  // =========================================================================
  const vaultGroup = new THREE.Group();
  const vaultPropsGroup = new THREE.Group();
  vaultGroup.name = "set_vault";

  const vaultHemi = new THREE.HemisphereLight(0x6ba7c4, 0x091019, 0.62);
  const vaultCenterLight = new THREE.PointLight(0x38bdf8, 1.8, 9.0, 2);
  vaultCenterLight.position.set(0, 2.4, 1.4);
  vaultGroup.add(vaultHemi, vaultCenterLight);

  // Circular laboratory floor (radius 7.5, flush y = 0)
  const vFloor = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 7.6, 0.30, 56), vaultFloorMat);
  vFloor.position.set(0, -0.15, 0);
  vFloor.receiveShadow = true;
  vaultGroup.add(vFloor);

  // Recessed concentric floor rings (#183642 + faint cyan/emerald HDR trim)
  const ringDarkMat = createEnvironmentSatinMaterial({ color: 0x183642, roughness: 0.45, clearcoat: 0.25 });
  const ringCyanHdr = createEmissiveMaterial(0x18d8b4, 1.85, { toneMapped: false });
  for (const [r, isHdr] of [
    [1.8, false],
    [2.35, true],
    [3.8, false],
    [5.2, true],
  ] as Array<[number, boolean]>) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, isHdr ? 0.018 : 0.045, 10, 64),
      isHdr ? ringCyanHdr : ringDarkMat,
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.006;
    if (!isHdr) ring.receiveShadow = true;
    vaultGroup.add(ring);
  }

  // Enclosing circular laboratory shell wall
  const vWall = new THREE.Mesh(
    new THREE.CylinderGeometry(7.6, 7.6, 7.0, 48, 1, true),
    obsidianStoneMat,
  );
  vWall.material.side = THREE.BackSide;
  vWall.position.set(0, 3.5, 0);
  vWall.receiveShadow = true;
  vaultGroup.add(vWall);

  // 6 Curved beveled bulkhead pillars spaced radially
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const pillar = new THREE.Group();
    pillar.position.set(Math.sin(ang) * 6.2, 0, Math.cos(ang) * 6.2);
    pillar.rotation.y = ang;

    const col = new THREE.Mesh(new RoundedBoxGeometry(0.86, 6.4, 0.68, 4, 0.08), vaultBulkheadMat);
    col.position.set(0, 3.2, 0);
    col.castShadow = true;
    col.receiveShadow = true;

    const hdrRib = new THREE.Mesh(new RoundedBoxGeometry(0.06, 4.6, 0.08, 2, 0.02), ringCyanHdr);
    hdrRib.position.set(0, 2.8, -0.34);

    pillar.add(col, hdrRib);
    vaultGroup.add(pillar);
  }

  // Central Holographic Pedestal at [0, 0, 1.4] (height 0.92, grounded at y = 0)
  const pedGroup = new THREE.Group();
  pedGroup.position.set(0, 0, 1.4);

  const pedProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.62, 0.0),
    new THREE.Vector2(0.56, 0.14),
    new THREE.Vector2(0.32, 0.56),
    new THREE.Vector2(0.46, 0.86),
    new THREE.Vector2(0.48, 0.92),
    new THREE.Vector2(0.0, 0.92),
  ];
  const holoPedestal = new THREE.Mesh(new THREE.LatheGeometry(pedProfile, 32), vaultBulkheadMat);
  holoPedestal.castShadow = true;
  holoPedestal.receiveShadow = true;

  const emitterRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.44, 0.024, 12, 36),
    createEmissiveMaterial(0x16f29a, 2.2, { toneMapped: false }),
  );
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.y = 0.925;

  const holoBeamMat = createEmissiveMaterial(0x38bdf8, 1.4, {
    toneMapped: false,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const holoCone = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.36, 1.35, 28, 1, true), holoBeamMat);
  holoCone.position.y = 1.58;
  pedGroup.add(holoPedestal, emitterRing, holoCone);

  // Mode 1: Holographic Fracturing Gauntlet at y = 1.65 (local to pedGroup)
  const gauntletRoot = new THREE.Group();
  gauntletRoot.position.set(0, 1.65, 0);
  const holoGoldMat = createEmissiveMaterial(0xf5c451, 2.0, {
    toneMapped: false,
    transparent: true,
    opacity: 0.72,
  });
  const gauntletShards: ShardEntry[] = [];

  const shardSpecs: Array<{
    geo: THREE.BufferGeometry;
    pos: [number, number, number];
    dir: [number, number, number];
    stoneHex?: number;
  }> = [
    { geo: new RoundedBoxGeometry(0.24, 0.28, 0.18, 4, 0.045), pos: [0, -0.22, 0], dir: [0, -0.35, -0.1] }, // cuff
    { geo: new RoundedBoxGeometry(0.26, 0.24, 0.16, 4, 0.045), pos: [0, 0.06, 0], dir: [0.05, 0.05, 0.1], stoneHex: 0xf5c451 }, // palm + mind stone
    { geo: new THREE.CapsuleGeometry(0.032, 0.15, 6, 10), pos: [-0.14, 0.10, 0.04], dir: [-0.45, 0.12, 0.15], stoneHex: 0x4ade80 }, // thumb + time stone
    { geo: new THREE.CapsuleGeometry(0.03, 0.19, 6, 10), pos: [-0.085, 0.29, 0.01], dir: [-0.25, 0.45, 0.18], stoneHex: 0x38bdf8 }, // index + space
    { geo: new THREE.CapsuleGeometry(0.03, 0.21, 6, 10), pos: [-0.025, 0.31, 0.01], dir: [-0.04, 0.55, -0.1], stoneHex: 0xff3b5c }, // middle + reality
    { geo: new THREE.CapsuleGeometry(0.029, 0.19, 6, 10), pos: [0.035, 0.29, 0.01], dir: [0.22, 0.45, 0.16], stoneHex: 0xa855f7 }, // ring + power
    { geo: new THREE.CapsuleGeometry(0.026, 0.16, 6, 10), pos: [0.095, 0.26, 0.01], dir: [0.42, 0.32, -0.12], stoneHex: 0xfb923c }, // pinky + soul
  ];

  shardSpecs.forEach((sp, idx) => {
    const sg = new THREE.Group();
    const mesh = new THREE.Mesh(sp.geo, holoGoldMat);
    sg.add(mesh);
    if (sp.stoneHex !== undefined) {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 12, 10),
        createEmissiveMaterial(sp.stoneHex, 2.5, { toneMapped: false }),
      );
      node.position.set(0, idx === 1 ? 0.02 : -0.04, 0.085);
      sg.add(node);
    }
    sg.position.set(...sp.pos);
    gauntletRoot.add(sg);
    gauntletShards.push({
      group: sg,
      basePos: new THREE.Vector3(...sp.pos),
      driftDir: new THREE.Vector3(...sp.dir),
      spinAxis: new THREE.Vector3((idx % 3) - 1, 1, ((idx + 1) % 3) - 1).normalize(),
    });
  });
  pedGroup.add(gauntletRoot);

  // Mode 2: 4 Orbiting Energy Conduits at y = 1.65 (orbital radius 0.95)
  const conduitsRoot = new THREE.Group();
  conduitsRoot.position.set(0, 1.65, 0);
  const conduitDefs: Array<{ key: ConduitEntry["key"]; hex: number; angle: number }> = [
    { key: "franklin", hex: 0xf5c451, angle: 0 },
    { key: "wanda", hex: 0xff3b5c, angle: Math.PI * 0.5 },
    { key: "strange", hex: 0x38bdf8, angle: Math.PI },
    { key: "hulk", hex: 0x4ade80, angle: Math.PI * 1.5 },
  ];
  const conduits: ConduitEntry[] = [];
  for (const cd of conduitDefs) {
    const cg = new THREE.Group();
    const coreMat = createEmissiveMaterial(cd.hex, 2.4, { toneMapped: false });
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), coreMat);
    const ringMat = createEmissiveMaterial(cd.hex, 1.9, { toneMapped: false });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.014, 10, 32), ringMat);
    ringA.rotation.set(0.6, 0.3, 0);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.011, 10, 32), ringMat);
    ringB.rotation.set(-0.5, -0.4, 0.8);
    cg.add(core, ringA, ringB);
    conduitsRoot.add(cg);
    conduits.push({ key: cd.key, group: cg, coreMat, ringA, ringB, baseAngle: cd.angle });
  }
  pedGroup.add(conduitsRoot);
  vaultPropsGroup.add(pedGroup);

  // =========================================================================
  // SET C — THRONE ROOM (Act 4 Climax)
  // =========================================================================
  const throneGroup = new THREE.Group();
  const thronePropsGroup = new THREE.Group();
  throneGroup.name = "set_throne";

  const thHemi = new THREE.HemisphereLight(0x3f6b64, 0x070a0d, 0.52);
  throneGroup.add(thHemi);

  // Obsidian hall floor flush at y = 0
  const thFloor = new THREE.Mesh(new RoundedBoxGeometry(15.0, 0.32, 16.0, 4, 0.05), obsidianFloorMat);
  thFloor.position.set(0, -0.16, -1.5);
  thFloor.receiveShadow = true;
  throneGroup.add(thFloor);

  // Obsidian back wall
  const thBackWall = new THREE.Mesh(new RoundedBoxGeometry(15.0, 8.2, 0.5, 4, 0.08), obsidianStoneMat);
  thBackWall.position.set(0, 4.0, -7.8);
  thBackWall.receiveShadow = true;
  throneGroup.add(thBackWall);

  // Flanking beveled gothic columns (x = ±3.2) with vertical emerald rim strips
  const thRimMat = createEmissiveMaterial(0x16f29a, 2.1, { toneMapped: false });
  for (const side of [-1, 1] as const) {
    for (const cz of [-1.2, -3.8]) {
      const col = new THREE.Mesh(new RoundedBoxGeometry(0.76, 6.8, 0.76, 4, 0.08), obsidianStoneMat);
      col.position.set(side * 3.2, 3.4, cz);
      col.castShadow = true;
      col.receiveShadow = true;
      const strip = new THREE.Mesh(new RoundedBoxGeometry(0.06, 5.2, 0.08, 2, 0.02), thRimMat);
      strip.position.set(side * 2.82, 3.0, cz + 0.36);
      throneGroup.add(col, strip);
    }
  }

  // Dedicated dramatic emerald back-rim SpotLight + PointLight behind throne
  const throneRimSpot = new THREE.SpotLight(0x16f29a, 14.0, 12.0, Math.PI * 0.28, 0.55, 1.5);
  throneRimSpot.position.set(0, 3.4, -2.6);
  throneRimSpot.target.position.set(0, 1.7, 0.15);
  throneGroup.add(throneRimSpot, throneRimSpot.target);

  const throneRimPoint = new THREE.PointLight(0x16f29a, 2.8, 6.5, 2);
  throneRimPoint.position.set(0, 2.1, -1.15);
  throneGroup.add(throneRimPoint);

  // Elevated 2-step beveled obsidian dais centered at [0, 0, -0.3] (top at y = 0.32)
  const daisGroup = new THREE.Group();
  daisGroup.position.set(0, 0, -0.3);
  const step1 = new THREE.Mesh(new RoundedBoxGeometry(4.8, 0.16, 3.8, 4, 0.055), obsidianStoneMat);
  step1.position.set(0, 0.08, 0);
  const step2 = new THREE.Mesh(new RoundedBoxGeometry(3.6, 0.16, 2.8, 4, 0.055), obsidianStoneMat);
  step2.position.set(0, 0.24, -0.1);
  enableShadows(daisGroup, true, true);
  daisGroup.add(step1, step2);
  thronePropsGroup.add(daisGroup);

  // High-backed Gothic Castle Doom Throne seated on dais top (y = 0.32, z = -0.68)
  const throneChair = new THREE.Group();
  throneChair.position.set(0, 0.32, -0.68);
  const goldCrestMat = createSubtleGlossMaterial({
    color: 0xc8a24a,
    metalness: 0.76,
    roughness: 0.30,
    clearcoat: 0.45,
  });

  const basePlinth = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.56, 1.05, 4, 0.06), obsidianStoneMat);
  basePlinth.position.set(0, 0.28, 0);
  const armL = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.42, 0.96, 4, 0.05), obsidianStoneMat);
  armL.position.set(-0.62, 0.62, 0.02);
  const armR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.42, 0.96, 4, 0.05), obsidianStoneMat);
  armR.position.set(0.62, 0.62, 0.02);

  const backPlate = new THREE.Mesh(new RoundedBoxGeometry(1.36, 2.45, 0.28, 4, 0.07), obsidianStoneMat);
  backPlate.position.set(0, 1.38, -0.38);

  const backArch = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.28, 28), obsidianStoneMat);
  backArch.rotation.x = Math.PI / 2;
  backArch.position.set(0, 2.55, -0.38);

  const spireL = new THREE.Mesh(new RoundedBoxGeometry(0.24, 2.95, 0.36, 4, 0.06), obsidianStoneMat);
  spireL.position.set(-0.66, 1.48, -0.35);
  const spireR = new THREE.Mesh(new RoundedBoxGeometry(0.24, 2.95, 0.36, 4, 0.06), obsidianStoneMat);
  spireR.position.set(0.66, 1.48, -0.35);

  // Inlaid brushed-gold Latverian crest + vertical emerald slit
  const crestRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 30), goldCrestMat);
  crestRing.position.set(0, 2.28, -0.22);
  const crestBar = new THREE.Mesh(new RoundedBoxGeometry(0.64, 0.065, 0.04, 3, 0.015), goldCrestMat);
  crestBar.position.set(0, 2.28, -0.22);
  const emeraldSlit = new THREE.Mesh(new RoundedBoxGeometry(0.055, 1.45, 0.03, 2, 0.012), thRimMat);
  emeraldSlit.position.set(0, 1.42, -0.23);

  throneChair.add(basePlinth, armL, armR, backPlate, backArch, spireL, spireR, crestRing, crestBar, emeraldSlit);
  enableShadows(throneChair, true, true);
  emeraldSlit.castShadow = false;
  thronePropsGroup.add(throneChair);

  // Attach everything cleanly to stage roots
  envGroup.add(warRoomGroup, vaultGroup, throneGroup);
  propGroup.add(warRoomPropsGroup, vaultPropsGroup, thronePropsGroup);

  return {
    warRoomGroup,
    vaultGroup,
    throneGroup,
    warRoomPropsGroup,
    vaultPropsGroup,
    thronePropsGroup,
    fogPresets: {
      war_room: { color: 0x05080b, density: 0.042 },
      vault: { color: 0x060a10, density: 0.036 },
      throne: { color: 0x040709, density: 0.048 },
    },
    bgPresets: {
      war_room: 0x05080b,
      vault: 0x060a10,
      throne: 0x040709,
    },
    chessPieces,
    chessGridMat,
    sentinels,
    gauntletRoot,
    gauntletShards,
    conduitsRoot,
    conduits,
    holoBeamMat,
    throneRimSpot,
    throneRimPoint,
  };
}

/**
 * Toggle set visibility cleanly, update scene exponential fog, and animate set props deterministically.
 */
export function activateDoomEnvironment(
  suite: DoomEnvironmentSuite,
  setName: DoomSetName,
  timeSec: number,
  opts: {
    vaultMode?: VaultMode;
    focusConduit?: FocusConduit;
    chessState?: ChessState;
  },
  scene: THREE.Scene,
): void {
  const isWar = setName === "war_room";
  const isVault = setName === "vault";
  const isThrone = setName === "throne";

  suite.warRoomGroup.visible = isWar;
  suite.warRoomPropsGroup.visible = isWar;
  suite.vaultGroup.visible = isVault;
  suite.vaultPropsGroup.visible = isVault;
  suite.throneGroup.visible = isThrone;
  suite.thronePropsGroup.visible = isThrone;

  const fog = suite.fogPresets[setName];
  scene.background = new THREE.Color(suite.bgPresets[setName]);
  if (scene.fog instanceof THREE.FogExp2) {
    scene.fog.color.setHex(fog.color);
    scene.fog.density = fog.density;
  } else {
    scene.fog = new THREE.FogExp2(fog.color, fog.density);
  }

  // 1) War Room animation: chessState + subtle Sentinel breathing
  if (isWar) {
    const chessState = opts.chessState ?? "tactical";
    suite.chessGridMat.emissiveIntensity =
      chessState === "collision" ? 1.85 + 0.55 * Math.sin(timeSec * 5.2) : 1.85;

    const collisionMix = chessState === "collision" ? Math.min(1, (timeSec % 4.0) * 0.45 + 0.35) : 0;
    for (const p of suite.chessPieces) {
      if (chessState === "isolated") {
        p.group.position.copy(p.isolatedPos);
        p.group.rotation.set(0, 0, 0);
      } else if (chessState === "collision") {
        p.group.position.copy(p.basePos).addScaledVector(p.collisionOffset, collisionMix);
        if (p.kind === "hero") {
          p.group.rotation.set(p.knockTilt[0] * collisionMix, 0, p.knockTilt[1] * collisionMix);
        } else {
          p.group.rotation.set(0, 0, 0);
        }
      } else {
        p.group.position.copy(p.basePos);
        p.group.rotation.set(0, 0, 0);
      }
    }

    suite.sentinels.forEach((sg, idx) => {
      sg.position.y = Math.sin(timeSec * 0.8 + idx * 1.4) * 0.03;
    });
  }

  // 2) Vault animation: Gauntlet Shatter vs 4 Conduits
  if (isVault) {
    const vaultMode = opts.vaultMode ?? "four_conduits";
    const focusConduit = opts.focusConduit ?? "all";
    suite.gauntletRoot.visible = vaultMode === "gauntlet_shatter";
    suite.conduitsRoot.visible = vaultMode === "four_conduits";
    suite.holoBeamMat.opacity = 0.14 + 0.05 * Math.sin(timeSec * 3.1);

    if (vaultMode === "gauntlet_shatter") {
      const shatterProgress = Math.min(1.0, Math.max(0.08, (timeSec % 5.5) / 3.4));
      suite.gauntletRoot.rotation.y = timeSec * 0.42;
      suite.gauntletRoot.position.y = 1.65 + Math.sin(timeSec * 1.9) * 0.04;
      for (const sh of suite.gauntletShards) {
        sh.group.position.copy(sh.basePos).addScaledVector(sh.driftDir, shatterProgress * 0.85);
        sh.group.rotation.set(
          sh.spinAxis.x * shatterProgress * 0.9,
          sh.spinAxis.y * shatterProgress * 1.1,
          sh.spinAxis.z * shatterProgress * 0.75,
        );
      }
    } else {
      for (const c of suite.conduits) {
        const ang = c.baseAngle + timeSec * 0.65;
        const isFocus = focusConduit === c.key;
        const dimmed = focusConduit !== "all" && !isFocus;

        if (isFocus) {
          c.group.position.set(0, 0.18 + Math.sin(timeSec * 2.2) * 0.04, 0.25);
          c.group.scale.setScalar(1.45);
          c.coreMat.emissiveIntensity = 2.6;
        } else {
          const r = dimmed ? 1.18 : 0.95;
          c.group.position.set(
            Math.cos(ang) * r,
            Math.sin(timeSec * 1.8 + c.baseAngle) * 0.08,
            Math.sin(ang) * r,
          );
          c.group.scale.setScalar(dimmed ? 0.35 : 1.0);
          c.coreMat.emissiveIntensity = dimmed ? 1.15 : 2.35;
        }

        c.ringA.rotation.x = 0.6 + timeSec * 0.95;
        c.ringA.rotation.y = timeSec * 1.3 + c.baseAngle;
        c.ringB.rotation.z = -timeSec * 1.6 + c.baseAngle;
      }
    }
  }

  // 3) Throne Room rim-light subtle breath
  if (isThrone) {
    const pulse = 1 + 0.08 * Math.sin(timeSec * 2.0);
    suite.throneRimSpot.intensity = 14.0 * pulse;
    suite.throneRimPoint.intensity = 2.8 * pulse;
  }
}
