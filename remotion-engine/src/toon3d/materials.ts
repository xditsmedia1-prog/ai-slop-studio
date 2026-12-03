import * as THREE from "three";

/**
 * Curated matte & armor palette for the 3D Cartoon Documentary look.
 * Zero purple/violet/neon-blue AI slop gradients.
 */
export const TOON_PALETTE = {
  // Architectural & environment neutrals
  imperialSlate: 0x2a3038,
  imperialFloor: 0x1c2026,
  imperialTrim: 0x4b535e,
  sandstoneLight: 0xd9b88f,
  sandstoneMid: 0xb98d5c,
  sandstoneShadow: 0x8a5e3b,
  obsidianRock: 0x262120,
  charcoalAsh: 0x383230,
  warmIvory: 0xeee8dc,
  parchmentCream: 0xe2d9c8,

  // Character skin & cloth tones (matte)
  skinFair: 0xe8bfa0,
  skinTan: 0xcf9b74,
  skinDeep: 0x734935,
  skinPale: 0xd5cfc4,
  skinYoda: 0x6f9458,
  hairBlonde: 0xd9b45a,
  hairBrown: 0x5c3c24,
  hairAuburn: 0x8b4a2b,
  hairGrey: 0xbfc4cc,

  // Robes & armor
  tunicSandy: 0xd9ccb4,
  robeDarkBrown: 0x3b2b26,
  robeTan: 0xa68b6b,
  robeCream: 0xe3dccb,
  shawlEarth: 0x7d6552,
  cloakCharcoal: 0x262a33,
  senatorCrimson: 0x5c2324,
  padmeSlate: 0xcfd6de,
  vaderArmor: 0x2e3542,
  vaderArmorHighlight: 0x434c5e,
  vaderCape: 0x222731,
  vaderUndersuit: 0x222731,
  leadGrey: 0x6b727d,
  chromeHilt: 0xcfd5dd,

  // Controlled documentary accents
  crimsonAlert: 0xd92d20,
  crimsonGlow: 0xff3b2f,
  emberOrange: 0xf26419,
  sparkYellow: 0xffc83d,
  amberGold: 0xe89b2d,
  diagnosticCyan: 0x6ec5db,
  diagnosticWhite: 0xf5f4ef,
  jediGreen: 0x4db868,
} as const;

/**
 * Soft matte material for skin, cloth, hair, stone, and wood (roughness 0.88, metalness 0.06).
 */
export function createMatteMaterial(
  color: number | string,
  options?: { side?: THREE.Side; transparent?: boolean; opacity?: number },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0.06,
    side: options?.side ?? THREE.FrontSide,
    transparent: options?.transparent ?? false,
    opacity: options?.opacity ?? 1.0,
  });
}

/**
 * Controlled specular material ONLY for Vader's helmet/armor, chrome skiff, and lightsaber hilts.
 */
export function createArmorMaterial(
  color: number | string = TOON_PALETTE.vaderArmor,
  options?: { roughness?: number; metalness?: number; side?: THREE.Side },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options?.roughness ?? 0.28,
    metalness: options?.metalness ?? 0.55,
    side: options?.side ?? THREE.FrontSide,
  });
}

/**
 * Controlled emissive glow material for LEDs, embers, blaster bolts, and lightsaber cores.
 */
export function createEmissiveMaterial(
  color: number | string,
  emissiveIntensity = 1.15,
  options?: { transparent?: boolean; opacity?: number; depthWrite?: boolean },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    roughness: 0.35,
    metalness: 0.1,
    transparent: options?.transparent ?? false,
    opacity: options?.opacity ?? 1.0,
    depthWrite: options?.depthWrite ?? true,
  });
}

/**
 * Cleanly dispose all geometries and materials inside a Three.js Object3D subtree.
 */
export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m) continue;
        if ("map" in m && m.map instanceof THREE.Texture) {
          m.map.dispose();
        }
        m.dispose();
      }
    }
  });
}
