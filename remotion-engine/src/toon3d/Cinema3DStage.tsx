import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RGBELoader } from "three/examples/jsm/loaders/RGBELoader.js";
import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  NoiseEffect,
  RenderPass,
  SMAAEffect,
  SMAAPreset,
  ToneMappingEffect,
  ToneMappingMode,
  VignetteEffect,
} from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { continueRender, delayRender, staticFile } from "remotion";

export interface Cinema3DStageRig {
  renderer: THREE.WebGLRenderer;
  composer: EffectComposer;
  n8aoPass: N8AOPostPass;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  envGroup: THREE.Group;
  actorsGroup: THREE.Group;
  propGroup: THREE.Group;
  keyLight: THREE.DirectionalLight;
  rimCoolLight: THREE.DirectionalLight;
  rimWarmLight: THREE.DirectionalLight;
}

export interface UseCinema3DStageOptions {
  width: number;
  height: number;
  fov?: number;
  environmentIntensity?: number;
  hdriPath?: string;
  /** Default 1.45 for new episodes; set to 0 when shot-specific Environments3D manages the key light. */
  keyLightIntensity?: number;
  /** Set 0 to omit studio rim lights if a custom environment set already supplies all rim lights. */
  rimLightStrength?: number;
  aoIntensity?: number;
  aoRadius?: number;
  bloomIntensity?: number;
  noiseOpacity?: number;
  vignetteDarkness?: number;
}

const DEFAULT_STAGE_OPTS = {
  fov: 36,
  environmentIntensity: 0.18,
  keyLightIntensity: 1.45,
  rimLightStrength: 1.0,
  aoIntensity: 2.0,
  aoRadius: 1.2,
  bloomIntensity: 1.05,
  noiseOpacity: 0.015,
  vignetteDarkness: 0.34,
} as const;

function applyTightShadowFrustum(light: THREE.DirectionalLight): void {
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.camera.near = 0.5;
  light.shadow.camera.far = 36;
  light.shadow.camera.left = -12;
  light.shadow.camera.right = 12;
  light.shadow.camera.top = 12;
  light.shadow.camera.bottom = -12;
  light.shadow.normalBias = 0.035;
  light.shadow.bias = -0.0002;
}

/**
 * Shared imperative Three.js + N8AO + Postprocessing HDR stage for 3D documentary episodes.
 * Preserves linear HDR emissives via NoToneMapping until the composer's final NEUTRAL pass.
 */
export function useCinema3DStage(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  options: UseCinema3DStageOptions,
): { stage: Cinema3DStageRig | null; webglError: string | null } {
  const {
    width,
    height,
    fov = DEFAULT_STAGE_OPTS.fov,
    environmentIntensity = DEFAULT_STAGE_OPTS.environmentIntensity,
    hdriPath,
    keyLightIntensity = DEFAULT_STAGE_OPTS.keyLightIntensity,
    rimLightStrength = DEFAULT_STAGE_OPTS.rimLightStrength,
    aoIntensity = DEFAULT_STAGE_OPTS.aoIntensity,
    aoRadius = DEFAULT_STAGE_OPTS.aoRadius,
    bloomIntensity = DEFAULT_STAGE_OPTS.bloomIntensity,
    noiseOpacity = DEFAULT_STAGE_OPTS.noiseOpacity,
    vignetteDarkness = DEFAULT_STAGE_OPTS.vignetteDarkness,
  } = options;

  const [stage, setStage] = useState<Cinema3DStageRig | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : "WebGL context creation failed");
      return;
    }

    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.environmentIntensity = environmentIntensity;

    const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 80);
    const envGroup = new THREE.Group();
    const actorsGroup = new THREE.Group();
    const propGroup = new THREE.Group();
    scene.add(envGroup, actorsGroup, propGroup);

    // PMREM studio reflections (RoomEnvironment by default; overridden below if hdriPath loads)
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const defaultEnvRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = defaultEnvRT.texture;

    // Tight shadow-casting key light + subtle cool/warm rim pair for satin-glossy edge highlights
    const keyLight = new THREE.DirectionalLight(0xfff1de, keyLightIntensity);
    keyLight.position.set(4.8, 7.2, 5.6);
    keyLight.visible = keyLightIntensity > 0;
    applyTightShadowFrustum(keyLight);

    const rimCoolLight = new THREE.DirectionalLight(0x9bc4f2, 0.85 * rimLightStrength);
    rimCoolLight.position.set(-5.2, 4.0, -5.4);
    rimCoolLight.visible = rimLightStrength > 0;

    const rimWarmLight = new THREE.DirectionalLight(0xffcfa3, 0.58 * rimLightStrength);
    rimWarmLight.position.set(4.6, 2.8, -4.8);
    rimWarmLight.visible = rimLightStrength > 0;

    scene.add(keyLight, rimCoolLight, rimWarmLight);

    // Post-processing stack: RenderPass -> N8AOPostPass -> EffectPass(SMAA, Bloom, Vignette, Noise, ToneMapping)
    const composer = new EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 0,
    });
    const renderPass = new RenderPass(scene, camera);

    const n8aoPass = new N8AOPostPass(scene, camera, width, height);
    n8aoPass.configuration.aoSamples = 64;
    n8aoPass.configuration.denoiseSamples = 8;
    n8aoPass.configuration.denoiseRadius = 6;
    n8aoPass.configuration.aoRadius = aoRadius;
    n8aoPass.configuration.distanceFalloff = 1.25;
    n8aoPass.configuration.intensity = aoIntensity;
    n8aoPass.configuration.gammaCorrection = false;

    const smaaEffect = new SMAAEffect({ preset: SMAAPreset.ULTRA });
    const bloomEffect = new BloomEffect({
      luminanceThreshold: 1.0,
      luminanceSmoothing: 0.08,
      intensity: bloomIntensity,
      mipmapBlur: true,
    });
    const vignetteEffect = new VignetteEffect({
      eskil: false,
      offset: 0.36,
      darkness: vignetteDarkness,
    });
    const noiseEffect = new NoiseEffect({
      blendFunction: BlendFunction.SOFT_LIGHT,
      premultiply: true,
    });
    noiseEffect.blendMode.opacity.value = noiseOpacity;
    const toneMappingEffect = new ToneMappingEffect({
      mode: ToneMappingMode.NEUTRAL,
    });

    const effectPass = new EffectPass(
      camera,
      smaaEffect,
      bloomEffect,
      vignetteEffect,
      noiseEffect,
      toneMappingEffect,
    );

    composer.addPass(renderPass);
    composer.addPass(n8aoPass);
    composer.addPass(effectPass);
    composer.setSize(width, height, false);

    let active = true;
    let customEnvRT: THREE.WebGLRenderTarget | null = null;
    let hdriHandle: number | null = null;

    if (hdriPath) {
      const cleanPath = hdriPath.replace(/^\/+/, "");
      const url =
        cleanPath.startsWith("http://") || cleanPath.startsWith("https://")
          ? cleanPath
          : staticFile(cleanPath);
      hdriHandle = delayRender(`Load HDRI environment: ${cleanPath}`);
      new RGBELoader().load(
        url,
        (equirect) => {
          if (!active) {
            equirect.dispose();
            return;
          }
          equirect.mapping = THREE.EquirectangularReflectionMapping;
          customEnvRT = pmrem.fromEquirectangular(equirect);
          equirect.dispose();
          scene.environment = customEnvRT.texture;
          scene.environmentIntensity = environmentIntensity;
          if (hdriHandle !== null) {
            continueRender(hdriHandle);
            hdriHandle = null;
          }
        },
        undefined,
        () => {
          // Graceful fallback to RoomEnvironment when local HDR is absent
          if (hdriHandle !== null) {
            continueRender(hdriHandle);
            hdriHandle = null;
          }
        },
      );
    }

    setStage({
      renderer,
      composer,
      n8aoPass,
      scene,
      camera,
      envGroup,
      actorsGroup,
      propGroup,
      keyLight,
      rimCoolLight,
      rimWarmLight,
    });

    return () => {
      active = false;
      if (hdriHandle !== null) {
        continueRender(hdriHandle);
        hdriHandle = null;
      }
      scene.environment = null;
      customEnvRT?.dispose();
      defaultEnvRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      setStage(null);
    };
  }, [
    canvasRef,
    width,
    height,
    fov,
    environmentIntensity,
    hdriPath,
    keyLightIntensity,
    rimLightStrength,
    aoIntensity,
    aoRadius,
    bloomIntensity,
    noiseOpacity,
    vignetteDarkness,
  ]);

  return { stage, webglError };
}

export interface Cinema3DStageProps extends UseCinema3DStageOptions {
  /** Frame-sync dependency passed to trigger a post-child composer render pass. */
  renderKey: string | number;
  children: (stage: Cinema3DStageRig) => React.ReactNode;
}

/**
 * Declarative wrapper around useCinema3DStage for episodes that want canvas + WebGL error handling + render pass managed automatically.
 */
export const Cinema3DStage: React.FC<Cinema3DStageProps> = ({
  renderKey,
  children,
  ...options
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { stage, webglError } = useCinema3DStage(canvasRef, options);

  useLayoutEffect(() => {
    if (!stage) return;
    stage.composer.render();
  }, [stage, renderKey]);

  useEffect(() => {
    if (stage) {
      stage.scene.environmentIntensity =
        options.environmentIntensity ?? DEFAULT_STAGE_OPTS.environmentIntensity;
    }
  }, [stage, options.environmentIntensity]);

  return (
    <>
      <canvas
        ref={canvasRef}
        width={options.width}
        height={options.height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />
      {webglError && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FF4D3D",
            fontFamily: "InstrumentSans, Inter, sans-serif",
            fontSize: 24,
          }}
        >
          WebGL error: {webglError}
        </div>
      )}
      {stage ? children(stage) : null}
    </>
  );
};