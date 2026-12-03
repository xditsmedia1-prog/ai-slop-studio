import React, { useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Create a crisp stepped gradient ramp texture for MeshToonMaterial.
 * NearestFilter ensures hard cel-shading bands instead of blurry Gouraud gradients.
 */
export const createToonRamp = (steps: number[] = [55, 118, 195, 255]): THREE.DataTexture => {
  const data = new Uint8Array(steps.length * 4);
  for (let i = 0; i < steps.length; i++) {
    const v = Math.max(0, Math.min(255, steps[i]));
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

/**
 * Create a stylized cel-shaded MeshToonMaterial.
 */
export const createToonMaterial = (
  color: number | string,
  gradientMap: THREE.DataTexture,
  options?: { emissive?: number | string; emissiveIntensity?: number; side?: THREE.Side },
): THREE.MeshToonMaterial => {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap,
    emissive: options?.emissive ?? 0x000000,
    emissiveIntensity: options?.emissiveIntensity ?? 0,
    side: options?.side ?? THREE.FrontSide,
  });
};

/**
 * Attach an inverted-hull cartoon ink outline to a mesh.
 */
export const addInkOutline = (
  mesh: THREE.Mesh,
  thickness = 0.045,
  inkColor: number | string = 0x07080b,
): THREE.Mesh => {
  const outlineMat = new THREE.MeshBasicMaterial({
    color: inkColor,
    side: THREE.BackSide,
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(1 + thickness);
  mesh.add(outline);
  return outline;
};

/**
 * Attach crisp technical/comic crease edges so dark armor silhouettes pop against dark obsidian backdrops.
 */
export const addCreaseEdges = (
  mesh: THREE.Mesh,
  color: number | string = 0x67d8ff,
  opacity = 0.42,
  thresholdAngle = 24,
): THREE.LineSegments => {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const segs = new THREE.LineSegments(edges, mat);
  mesh.add(segs);
  return segs;
};

/**
 * 3-point editorial cel-shading lighting rig (strong key + dramatic rim + subtle cool fill).
 */
export const setupToonStudioLights = (
  scene: THREE.Scene,
  rimColor: number | string = 0xff3b30,
  keyColor: number | string = 0xfff3e0,
): void => {
  const ambient = new THREE.AmbientLight(0xdbe6f5, 0.72);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(keyColor, 1.85);
  key.position.set(3.2, 4.4, 4.8);
  scene.add(key);

  const rim = new THREE.DirectionalLight(rimColor, 1.9);
  rim.position.set(-4.2, 2.2, -3.5);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0x5cd6ff, 0.75);
  fill.position.set(-3.0, -1.8, 3.2);
  scene.add(fill);
};

export interface ThreeSceneContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  ramp: THREE.DataTexture;
  root: THREE.Group;
}

interface ThreeToonStageProps {
  width: number;
  height: number;
  fov?: number;
  buildScene: (ctx: ThreeSceneContext) => void;
  animateScene: (ctx: ThreeSceneContext, t: number, frame: number) => void;
  style?: React.CSSProperties;
}

/**
 * Deterministic Three.js WebGL stage synchronized to Remotion's useCurrentFrame().
 * Allocates one WebGLRenderer per mount and renders synchronously in useLayoutEffect.
 */
export const ThreeToonStage: React.FC<ThreeToonStageProps> = ({
  width,
  height,
  fov = 34,
  buildScene,
  animateScene,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<{
    renderer: THREE.WebGLRenderer;
    sceneCtx: ThreeSceneContext;
  } | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : "WebGL init failed");
      return;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 5.4);
    camera.lookAt(0, 0, 0);

    const ramp = createToonRamp();
    const root = new THREE.Group();
    scene.add(root);

    const sceneCtx: ThreeSceneContext = { scene, camera, ramp, root };
    buildScene(sceneCtx);

    ctxRef.current = { renderer, sceneCtx };

    return () => {
      ramp.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });
      renderer.dispose();
      ctxRef.current = null;
    };
  }, [width, height, fov, buildScene]);

  useLayoutEffect(() => {
    const state = ctxRef.current;
    if (!state) return;
    const t = frame / fps;
    animateScene(state.sceneCtx, t, frame);
    state.renderer.render(state.sceneCtx.scene, state.sceneCtx.camera);
  }, [frame, fps, animateScene]);

  if (webglError) {
    return (
      <div
        style={{
          width,
          height,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "JetBrainsMono, monospace",
          fontSize: 16,
          color: "#FF6B5B",
          border: "2px dashed #FF6B5B",
          borderRadius: 12,
          ...style,
        }}
      >
        3D WebGL unavailable: {webglError}
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width: "100%",
        height: "auto",
        display: "block",
        ...style,
      }}
    />
  );
};
