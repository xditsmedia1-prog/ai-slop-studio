import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CartoonActor3D, ExpressionBeat } from "../toon3d/CartoonActor3D";
import { CameraRig3D, computeCameraPose, projectWorldPointToScreen } from "../toon3d/CameraRig3D";
import { Environments3D } from "../toon3d/Environments3D";
import { HeroPropRouter, MACRO_ONLY_HERO_PROPS } from "../toon3d/HeroProps3D";
import { ExplanatoryHighlight, PointerCalloutHUD } from "../toon3d/PointerCalloutHUD";
import { loadStudioFonts } from "../theme/palettes";

export interface VaderActorSpec {
  id: string;
  character: string;
  position: [number, number, number];
  rotationY: number;
  expression: string;
  action: string;
  scale: number;
  expressionBeats?: ExpressionBeat[];
}

export interface VaderShotSpec {
  id: string;
  act: string;
  t: number;
  dur: number;
  environment: string;
  cameraMove: string;
  lightingMood: string;
  actors: VaderActorSpec[];
  heroProp: string;
  calloutLabel: string;
  calloutTag?: string;
  calloutSide?: "left" | "right";
  calloutTarget3D: [number, number, number];
  emotion: string;
  spokenLine: string;
  expressionBeats?: ExpressionBeat[];
}

export interface VaderPhraseSpec {
  start: number;
  end: number;
  text: string;
  heroWord: string;
  heroIndex: number;
  words: Array<{ word: string; start: number; end: number }>;
}

export interface VaderCartoonShortProps {
  projectTitle?: string;
  audioSrc?: string;
  fps?: number;
  width?: number;
  height?: number;
  durationInSeconds?: number;
  showCaptions?: boolean;
  shots?: VaderShotSpec[];
  phrases?: VaderPhraseSpec[];
  highlights?: ExplanatoryHighlight[];
}

interface ThreeStageRig {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  envGroup: THREE.Group;
  actorsGroup: THREE.Group;
  propGroup: THREE.Group;
}

export const VaderCartoonShort: React.FC<VaderCartoonShortProps> = ({
  audioSrc = "projects/vader_case_study/vader_vo_master.wav",
  showCaptions = false,
  shots = [],
  phrases = [],
  highlights = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const [fontHandle] = useState(() => delayRender("Load VaderCartoonShort fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stage, setStage] = useState<ThreeStageRig | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    const envGroup = new THREE.Group();
    const actorsGroup = new THREE.Group();
    const propGroup = new THREE.Group();
    scene.add(envGroup, actorsGroup, propGroup);

    setStage({ renderer, scene, camera, envGroup, actorsGroup, propGroup });

    return () => {
      renderer.dispose();
      setStage(null);
    };
  }, [width, height]);

  // Resolve current shot & local shot frame deterministically
  const { activeShot, activeIdx, localFrame, isFirstShotInAct } = useMemo(() => {
    if (!shots.length) {
      return {
        activeShot: {
          id: "shot_fallback",
          act: "01_cold_open",
          t: 0,
          dur: 10,
          environment: "imperial_corridor",
          cameraMove: "dolly_in_slow",
          lightingMood: "cold_imperial_noir",
          actors: [
            {
              id: "vader",
              character: "darth_vader",
              position: [0, 0, 0] as [number, number, number],
              rotationY: 0.18,
              expression: "stoic_mask",
              action: "idle_breathe",
              scale: 1.12,
            },
          ],
          heroProp: "vader_suit_3pins",
          calloutLabel: "darth vader",
          calloutTarget3D: [0, 1.38, 0.28] as [number, number, number],
          emotion: "mysterious",
          spokenLine: "",
        },
        activeIdx: 0,
        localFrame: frame,
        isFirstShotInAct: true,
      };
    }

    let idx = shots.findIndex((s) => t >= s.t && t < s.t + s.dur);
    if (idx < 0) idx = t < shots[0].t ? 0 : shots.length - 1;
    const sh = shots[idx];
    const startF = Math.round(sh.t * fps);
    return {
      activeShot: sh,
      activeIdx: idx,
      localFrame: Math.max(0, frame - startF),
      isFirstShotInAct: idx === 0 || shots[idx - 1].act !== sh.act,
    };
  }, [shots, t, frame, fps]);

  // Project calloutTarget3D + active thoughtIcon anchors
  const { cameraPose, targetScreenPos, initialTargetScreenPos, thoughtScreenPositions } = useMemo(() => {
    const pose = computeCameraPose({
      cameraMove: activeShot.cameraMove,
      heroProp: activeShot.heroProp,
      calloutTarget3D: activeShot.calloutTarget3D,
      localFrame,
      fps,
      shotDurationSec: activeShot.dur,
    });
    const pose0 = computeCameraPose({
      cameraMove: activeShot.cameraMove,
      heroProp: activeShot.heroProp,
      calloutTarget3D: activeShot.calloutTarget3D,
      localFrame: 0,
      fps,
      shotDurationSec: activeShot.dur,
    });
    const target3D = activeShot.calloutTarget3D ?? [0, 1.2, 0.2];
    const tPosMap: Record<number, { x: number; y: number }> = {};
    highlights.forEach((hl, idx) => {
      if (hl.kind === "thoughtIcon" && t >= hl.atSec - 0.1 && t <= hl.atSec + (hl.dur ?? 2.35) + 0.1) {
        tPosMap[idx] = projectWorldPointToScreen(hl.target3D, pose, width, height);
      }
    });
    return {
      cameraPose: pose,
      targetScreenPos: projectWorldPointToScreen(target3D, pose, width, height),
      initialTargetScreenPos: projectWorldPointToScreen(target3D, pose0, width, height),
      thoughtScreenPositions: tPosMap,
    };
  }, [activeShot, localFrame, fps, width, height, highlights, t]);

  // Parent layout effect fires AFTER all child Three.js components have updated for this exact frame
  useLayoutEffect(() => {
    if (!stage) return;
    stage.renderer.render(stage.scene, stage.camera);
  }, [stage, frame, activeShot.id, cameraPose]);

  const hideFullBodyActors = MACRO_ONLY_HERO_PROPS.has(activeShot.heroProp);
  const currentPhrase = phrases.find((p) => t >= p.start && t <= p.end + 0.12);
  const isSpeaking = Boolean(currentPhrase?.words.some((w) => t >= w.start && t <= w.end + 0.06));
  const activePhrase = showCaptions ? currentPhrase : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#111317" }}>
      {audioSrc && <Audio src={staticFile(audioSrc)} />}

      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ width: "100%", height: "100%", display: "block" }}
      />

      {webglError && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            color: "#FF4D3D",
            fontFamily: "InstrumentSans, Inter, sans-serif",
            fontSize: 24,
          }}
        >
          WebGL error: {webglError}
        </AbsoluteFill>
      )}

      {stage && (
        <>
          <Environments3D
            scene={stage.scene}
            parentGroup={stage.envGroup}
            environment={activeShot.environment}
            lightingMood={activeShot.lightingMood}
            localFrame={localFrame}
          />

          {!hideFullBodyActors &&
            activeShot.actors.map((actor, aIdx) => (
              <CartoonActor3D
                key={`${activeShot.id}-${actor.id}`}
                parentGroup={stage.actorsGroup}
                character={actor.character}
                position={actor.position}
                rotationY={actor.rotationY}
                expression={actor.expression}
                action={actor.action}
                scale={actor.scale}
                seed={activeIdx * 7 + aIdx * 3}
                shotDurationSec={activeShot.dur}
                localFrame={localFrame}
                expressionBeats={actor.expressionBeats ?? (aIdx === 0 ? activeShot.expressionBeats : undefined)}
                isSpeaking={isSpeaking}
              />
            ))}

          <HeroPropRouter
            parentGroup={stage.propGroup}
            heroProp={activeShot.heroProp}
            shotDurationSec={activeShot.dur}
            localFrame={localFrame}
          />

          <CameraRig3D
            camera={stage.camera}
            cameraMove={activeShot.cameraMove}
            heroProp={activeShot.heroProp}
            calloutTarget3D={activeShot.calloutTarget3D}
            localFrame={localFrame}
            shotDurationSec={activeShot.dur}
          />
        </>
      )}

      <PointerCalloutHUD
        shotId={activeShot.id}
        calloutLabel={activeShot.calloutLabel}
        calloutTag={activeShot.calloutTag}
        calloutSide={activeShot.calloutSide}
        targetScreenPos={targetScreenPos}
        initialTargetScreenPos={initialTargetScreenPos}
        cameraMove={activeShot.cameraMove}
        act={activeShot.act}
        isFirstShotInAct={isFirstShotInAct}
        localFrame={localFrame}
        showCaptions={showCaptions}
        captionWords={activePhrase?.words}
        captionHeroIndex={activePhrase?.heroIndex}
        highlights={highlights}
        thoughtScreenPositions={thoughtScreenPositions}
      />
    </AbsoluteFill>
  );
};
