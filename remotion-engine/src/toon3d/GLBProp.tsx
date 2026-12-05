import React, { useLayoutEffect, useState } from "react";
import * as THREE from "three";
import { continueRender as remotionContinueRender, delayRender as remotionDelayRender, staticFile, useDelayRender } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { createSubtleGlossMaterial, disposeObject3D } from "./materials";

export interface DelayRenderCallbacks {
  delayRender: (label?: string) => number;
  continueRender: (handle: number) => void;
}

export interface AttachGLBPropOptions {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  tintHex?: string;
  glossyOverride?: boolean;
  /** Optional procedural Three.js fallback (Object3D or factory) attached if the .glb cannot be loaded. */
  fallback?: THREE.Object3D | (() => THREE.Object3D);
  delayCallbacks?: DelayRenderCallbacks;
  onStatus?: (status: "loaded" | "fallback") => void;
}

export interface GLBPropHandle {
  promise: Promise<THREE.Object3D | null>;
  dispose: () => void;
}

export interface GLBPropProps {
  parentGroup: THREE.Group | null;
  modelPath: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  tintHex?: string;
  glossyOverride?: boolean;
  fallback?: React.ReactNode;
}

const gltfCache = new Map<string, Promise<THREE.Group>>();

function loadCachedGLTF(url: string): Promise<THREE.Group> {
  let cached = gltfCache.get(url);
  if (!cached) {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    cached = new Promise<THREE.Group>((resolve, reject) => {
      loader.load(
        url,
        (gltf) => resolve(gltf.scene),
        undefined,
        (err) => reject(err),
      );
    });
    gltfCache.set(url, cached);
  }
  return cached;
}

function resolveStaticUrl(path: string): string {
  return path.startsWith("http://") || path.startsWith("https://") || path.startsWith("data:")
    ? path
    : staticFile(path.replace(/^\/+/, ""));
}

function applyTransform(
  obj: THREE.Object3D,
  position: [number, number, number],
  rotation: [number, number, number],
  scale: number | [number, number, number],
): void {
  obj.position.set(position[0], position[1], position[2]);
  obj.rotation.set(rotation[0], rotation[1], rotation[2]);
  if (Array.isArray(scale)) {
    obj.scale.set(scale[0], scale[1], scale[2]);
  } else {
    obj.scale.setScalar(scale);
  }
}

function convertMaterialToSubtleGloss(
  source: THREE.Material,
  tintHex?: string,
): THREE.Material {
  const std = source as THREE.MeshStandardMaterial;
  const baseColor =
    "color" in std && std.color instanceof THREE.Color
      ? std.color.clone()
      : new THREE.Color(0xd9ccb4);
  if (tintHex) {
    baseColor.set(tintHex);
  }

  const metalness = typeof std.metalness === "number" ? Math.min(0.65, std.metalness * 0.6 + 0.12) : 0.15;
  const roughness = typeof std.roughness === "number" ? THREE.MathUtils.clamp(std.roughness * 0.85, 0.34, 0.62) : 0.48;

  return createSubtleGlossMaterial({
    color: baseColor,
    metalness,
    roughness,
    clearcoat: 0.42,
    clearcoatRoughness: 0.32,
    map: std.map ?? null,
    side: std.side,
    transparent: std.transparent,
    opacity: std.opacity,
  });
}

function styleLoadedInstance(
  inst: THREE.Object3D,
  glossyOverride: boolean,
  tintHex?: string,
): void {
  inst.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.material) return;
    child.castShadow = true;
    child.receiveShadow = true;

    const mats = Array.isArray(child.material) ? child.material : [child.material];
    const nextMats = mats.map((m) => {
      if (glossyOverride) {
        return convertMaterialToSubtleGloss(m, tintHex);
      }
      const cloned = m.clone();
      if (tintHex && "color" in cloned && cloned.color instanceof THREE.Color) {
        cloned.color.set(tintHex);
      }
      return cloned;
    });
    child.material = Array.isArray(child.material) ? nextMats : nextMats[0];
  });
}

/**
 * Imperative bridge for loading CC0 GLB/glTF props onto any Three.js Group.
 * Converts loaded materials to unified Subtle Satin-Glossy MeshPhysicalMaterials when glossyOverride is enabled.
 */
export function attachGLBProp(
  parentGroup: THREE.Group,
  options: AttachGLBPropOptions,
): GLBPropHandle {
  const {
    path,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = 1,
    tintHex,
    glossyOverride = true,
    fallback,
    delayCallbacks,
    onStatus,
  } = options;

  const startDelay = delayCallbacks?.delayRender ?? remotionDelayRender;
  const endDelay = delayCallbacks?.continueRender ?? remotionContinueRender;
  const handleId = startDelay(`Attach GLBProp: ${path}`);

  let disposed = false;
  let attachedObj: THREE.Object3D | null = null;
  let delayCleared = false;

  const releaseDelay = () => {
    if (!delayCleared) {
      delayCleared = true;
      endDelay(handleId);
    }
  };

  const url = resolveStaticUrl(path);
  const promise = loadCachedGLTF(url)
    .then((template) => {
      if (disposed) {
        releaseDelay();
        return null;
      }
      const inst = template.clone(true);
      styleLoadedInstance(inst, glossyOverride, tintHex);
      applyTransform(inst, position, rotation, scale);
      parentGroup.add(inst);
      attachedObj = inst;
      onStatus?.("loaded");
      releaseDelay();
      return inst;
    })
    .catch(() => {
      if (disposed) {
        releaseDelay();
        return null;
      }
      if (fallback) {
        const fbObj = typeof fallback === "function" ? fallback() : fallback.clone(true);
        applyTransform(fbObj, position, rotation, scale);
        parentGroup.add(fbObj);
        attachedObj = fbObj;
      }
      onStatus?.("fallback");
      releaseDelay();
      return attachedObj;
    });

  return {
    promise,
    dispose: () => {
      disposed = true;
      releaseDelay();
      if (attachedObj) {
        parentGroup.remove(attachedObj);
        disposeObject3D(attachedObj);
        attachedObj = null;
      }
    },
  };
}

/**
 * Remotion-safe React wrapper around attachGLBProp with MeshoptDecoder,
 * per-instance Subtle Satin-Glossy conversion, and React fallback support.
 */
export const GLBProp: React.FC<GLBPropProps> = ({
  parentGroup,
  modelPath,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  tintHex,
  glossyOverride = true,
  fallback = null,
}) => {
  const { delayRender, continueRender } = useDelayRender();
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    setFailed(false);
    const bridge = attachGLBProp(parentGroup, {
      path: modelPath,
      position,
      rotation,
      scale,
      tintHex,
      glossyOverride,
      delayCallbacks: { delayRender, continueRender },
      onStatus: (status) => {
        setFailed(status === "fallback");
      },
    });
    return () => {
      bridge.dispose();
    };
  }, [parentGroup, modelPath, position, rotation, scale, tintHex, glossyOverride, delayRender, continueRender]);

  if (failed) {
    return <>{fallback}</>;
  }
  return null;
};
