import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

/**
 * Curated matte & armor palette for the 3D Cartoon Documentary look.
 * Zero purple/violet/neon-blue AI slop gradients; zero pure #000000 shadows.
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
  skinWattoBlue: 0x5c728a,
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
  jediBlue: 0x5ec8ff,
} as const;

/**
 * Tinted shadow & ambient bounce colors per environment — never pure #000000 shadows.
 */
export const ENV_SHADOW_TINTS: Record<string, { groundHex: number; skyHex: number }> = {
  imperial_corridor: { groundHex: 0x162033, skyHex: 0xc7d7ea },
  med_bay_slab: { groundHex: 0x162033, skyHex: 0xbcd2e6 },
  death_star_throne: { groundHex: 0x162033, skyHex: 0xc9d7ea },
  tatooine_dunes: { groundHex: 0x261d33, skyHex: 0xf7dfc2 },
  tusken_camp: { groundHex: 0x261d33, skyHex: 0xd99e75 },
  mustafar_ridge: { groundHex: 0x2b1114, skyHex: 0xffb380 },
  jedi_council: { groundHex: 0x30241c, skyHex: 0xf6e6d0 },
  coruscant_opera: { groundHex: 0x241422, skyHex: 0xf2cfbd },
  chancellor_office: { groundHex: 0x1d182b, skyHex: 0xe8d0bf },
};

export type ProceduralTextureKind = "metalPanel" | "sandRipple" | "wovenCloth" | "basaltRock";

const TEXTURE_CACHE = new Map<string, THREE.CanvasTexture>();
const STATIC_TEXTURE_CACHE = new Map<string, Promise<THREE.Texture | null>>();
const RESOLVED_STATIC_TEXTURES = new Set<THREE.Texture>();

function loadStaticTextureCached(
  assetPath: string,
  repeat: [number, number] = [1, 1],
): Promise<THREE.Texture | null> {
  const clean = assetPath.replace(/^\/+/, "");
  const key = `${clean}:${repeat[0]}:${repeat[1]}`;
  let pending = STATIC_TEXTURE_CACHE.get(key);
  if (!pending) {
    const url =
      clean.startsWith("http://") || clean.startsWith("https://")
        ? clean
        : staticFile(clean);
    const loader = new THREE.TextureLoader();
    const handle = delayRender(`Load texture: ${clean}`);
    pending = new Promise<THREE.Texture | null>((resolve) => {
      loader.load(
        url,
        (tex) => {
          tex.colorSpace = THREE.NoColorSpace;
          tex.wrapS = THREE.RepeatWrapping;
          tex.wrapT = THREE.RepeatWrapping;
          tex.repeat.set(repeat[0], repeat[1]);
          RESOLVED_STATIC_TEXTURES.add(tex);
          continueRender(handle);
          resolve(tex);
        },
        undefined,
        () => {
          continueRender(handle);
          resolve(null);
        },
      );
    });
    STATIC_TEXTURE_CACHE.set(key, pending);
  }
  return pending;
}

/**
 * Generate and cache lightweight deterministic 256x256 procedural surface textures.
 */
export function getProceduralTexture(
  kind: ProceduralTextureKind,
  repeat: [number, number] = [2, 2],
): THREE.CanvasTexture {
  const key = `${kind}:${repeat[0]}:${repeat[1]}`;
  const existing = TEXTURE_CACHE.get(key);
  if (existing) return existing;

  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#e6e6e6";
  ctx.fillRect(0, 0, size, size);

  if (kind === "metalPanel") {
    for (let y = 0; y < size; y += 2) {
      const n = 224 + Math.round(Math.sin(y * 0.7) * 8 + Math.cos(y * 1.9) * 5);
      ctx.fillStyle = `rgb(${n},${n + 2},${n + 5})`;
      ctx.fillRect(0, y, size, 2);
    }
    ctx.strokeStyle = "rgba(38, 46, 62, 0.34)";
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, size - 8, size - 8);
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 4);
    ctx.lineTo(size * 0.5, size - 4);
    ctx.moveTo(4, size * 0.5);
    ctx.lineTo(size - 4, size * 0.5);
    ctx.stroke();
    ctx.fillStyle = "rgba(60, 72, 92, 0.45)";
    for (const [rx, ry] of [
      [16, 16], [112, 16], [144, 16], [240, 16],
      [16, 112], [240, 112], [16, 240], [240, 240],
    ]) {
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === "sandRipple") {
    for (let y = 0; y < size; y++) {
      const wave = Math.sin(y * 0.14) * 14 + Math.cos(y * 0.33) * 6;
      const v = Math.max(195, Math.min(250, Math.round(228 + wave)));
      ctx.fillStyle = `rgb(${v},${Math.max(185, v - 6)},${Math.max(175, v - 12)})`;
      ctx.fillRect(0, y, size, 1);
    }
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % size;
      const y = (i * 139 + (i % 7) * 19) % size;
      ctx.fillStyle = i % 2 === 0 ? "rgba(120, 82, 48, 0.14)" : "rgba(255, 244, 224, 0.18)";
      ctx.fillRect(x, y, 2, 2);
    }
  } else if (kind === "wovenCloth") {
    ctx.fillStyle = "#dfdfdf";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "rgba(95, 86, 80, 0.11)";
    for (let x = 0; x < size; x += 6) ctx.fillRect(x, 0, 2, size);
    ctx.fillStyle = "rgba(255, 250, 242, 0.12)";
    for (let y = 0; y < size; y += 6) ctx.fillRect(0, y, size, 2);
  } else {
    // basaltRock: volcanic grain + subtle fissures
    ctx.fillStyle = "#cfcfcf";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 550; i++) {
      const x = (i * 97) % size;
      const y = (i * 151) % size;
      const r = 2 + (i % 6);
      ctx.fillStyle = i % 3 === 0 ? "rgba(58, 22, 18, 0.22)" : "rgba(165, 145, 138, 0.16)";
      ctx.fillRect(x, y, r, r);
    }
    ctx.strokeStyle = "rgba(42, 18, 16, 0.42)";
    ctx.lineWidth = 2;
    for (let c = 0; c < 8; c++) {
      ctx.beginPath();
      let cx = (c * 37) % size;
      let cy = (c * 59) % size;
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 5; s++) {
        cx += Math.sin(c * 2.1 + s) * 24;
        cy += 22;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  TEXTURE_CACHE.set(key, tex);
  return tex;
}

/**
 * Soft matte material for skin, cloth, hair, stone, and wood (roughness 0.88, metalness 0.06).
 */
export function createMatteMaterial(
  color: number | string,
  options?: {
    side?: THREE.Side;
    transparent?: boolean;
    opacity?: number;
    textureKind?: ProceduralTextureKind;
    repeat?: [number, number];
  },
): THREE.MeshStandardMaterial {
  const map = options?.textureKind ? getProceduralTexture(options.textureKind, options.repeat) : null;
  return new THREE.MeshStandardMaterial({
    color,
    map,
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
  options?: {
    roughness?: number;
    metalness?: number;
    side?: THREE.Side;
    textureKind?: ProceduralTextureKind;
    repeat?: [number, number];
  },
): THREE.MeshStandardMaterial {
  const map = options?.textureKind ? getProceduralTexture(options.textureKind, options.repeat) : null;
  return new THREE.MeshStandardMaterial({
    color,
    map,
    roughness: options?.roughness ?? 0.28,
    metalness: options?.metalness ?? 0.55,
    side: options?.side ?? THREE.FrontSide,
  });
}

/**
 * Subtle Satin-Glossy PBR material for stylized characters, helmets, and hero props.
 * Soft diffuse bounce + controlled clearcoat catchlights for edge rim highlights.
 */
export function createSubtleGlossMaterial(options: {
  color: number | string | THREE.Color;
  metalness?: number;
  roughness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
  map?: THREE.Texture | null;
  textureKind?: ProceduralTextureKind;
  repeat?: [number, number];
}): THREE.MeshPhysicalMaterial {
  const map =
    options.map ??
    (options.textureKind ? getProceduralTexture(options.textureKind, options.repeat) : null);
  return new THREE.MeshPhysicalMaterial({
    color: options.color,
    map,
    metalness: options.metalness ?? 0.15,
    roughness: options.roughness ?? 0.48,
    clearcoat: options.clearcoat ?? 0.42,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.32,
    reflectivity: 0.48,
    side: options.side ?? THREE.FrontSide,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0,
  });
}

/**
 * Clean satin architectural/environment material with optional 1K PBR maps (very subtle normalScale 0.18).
 * Falls back gracefully to clean flat satin shading if optional maps are absent.
 */
export function createEnvironmentSatinMaterial(options: {
  color: number | string | THREE.Color;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  normalPath?: string;
  roughnessPath?: string;
  normalScale?: number;
  repeat?: [number, number];
  side?: THREE.Side;
  textureKind?: ProceduralTextureKind;
}): THREE.MeshPhysicalMaterial {
  const repeat = options.repeat ?? [2, 2];
  const map = options.textureKind ? getProceduralTexture(options.textureKind, repeat) : null;
  const nScale = options.normalScale ?? 0.18;

  const mat = new THREE.MeshPhysicalMaterial({
    color: options.color,
    map,
    metalness: options.metalness ?? 0.08,
    roughness: options.roughness ?? 0.62,
    clearcoat: options.clearcoat ?? 0.2,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.45,
    normalScale: new THREE.Vector2(nScale, nScale),
    side: options.side ?? THREE.FrontSide,
  });

  if (options.normalPath) {
    void loadStaticTextureCached(options.normalPath, repeat).then((tex) => {
      if (tex) {
        mat.normalMap = tex;
        mat.needsUpdate = true;
      }
    });
  }

  if (options.roughnessPath) {
    void loadStaticTextureCached(options.roughnessPath, repeat).then((tex) => {
      if (tex) {
        mat.roughnessMap = tex;
        mat.needsUpdate = true;
      }
    });
  }

  return mat;
}

/**
 * Controlled HDR emissive glow material strictly for energy elements (LEDs, embers, bolts, sabers).
 * Default emissiveIntensity 2.4 + toneMapped false crosses Bloom threshold (1.0) without blooming specular clearcoat.
 */
export function createEmissiveMaterial(
  color: number | string,
  emissiveIntensity = 2.4,
  options?: {
    transparent?: boolean;
    opacity?: number;
    depthWrite?: boolean;
    toneMapped?: boolean;
    blending?: THREE.Blending;
  },
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity,
    roughness: 0.35,
    metalness: 0.1,
    toneMapped: options?.toneMapped ?? (emissiveIntensity >= 1.8 ? false : true),
    transparent: options?.transparent ?? false,
    opacity: options?.opacity ?? 1.0,
    depthWrite: options?.depthWrite ?? true,
    blending: options?.blending ?? THREE.NormalBlending,
  });
}

/**
 * Cleanly dispose geometries and uncached per-instance textures (.map, .normalMap, .roughnessMap) inside a Three.js Object3D subtree.
 */
export function disposeObject3D(obj: THREE.Object3D): void {
  const cachedSet = new Set<THREE.Texture>(TEXTURE_CACHE.values());
  const textureKeys = ["map", "normalMap", "roughnessMap"] as const;
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.LineSegments) {
      child.geometry?.dispose();
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m) continue;
        for (const key of textureKeys) {
          const tex = (m as unknown as Record<string, unknown>)[key];
          if (tex instanceof THREE.Texture && !cachedSet.has(tex) && !RESOLVED_STATIC_TEXTURES.has(tex)) {
            tex.dispose();
          }
        }
        m.dispose();
      }
    }
  });
}
