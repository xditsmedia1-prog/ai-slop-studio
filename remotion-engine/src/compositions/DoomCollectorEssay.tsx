import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ForensicCallout, type ForensicAccent } from "../components/ForensicCallout";
import { loadStudioFonts } from "../theme/palettes";
import { useCinema3DStage } from "../toon3d/Cinema3DStage";
import {
  activateDoomEnvironment,
  createDoomEnvironmentSuite,
  type ChessState,
  type DoomEnvironmentSuite,
  type DoomSetName,
  type FocusConduit,
  type VaultMode,
} from "../toon3d/DoomEnvironments";
import { buildDoomActor, poseDoomActor, type DoomPose, type DoomRigHandle } from "../toon3d/DoomRig";
import { disposeObject3D } from "../toon3d/materials";

export type DoomCameraPreset =
  | "war_room_wide"
  | "war_room_chess"
  | "vault_gauntlet"
  | "vault_conduits"
  | "throne_wide"
  | "throne_closeup";

export interface DoomShot {
  id: string;
  startSec: number;
  endSec: number;
  set: DoomSetName;
  pose: DoomPose;
  cameraPreset: DoomCameraPreset;
  vaultMode?: VaultMode;
  focusConduit?: FocusConduit;
  chessState?: ChessState;
  zoomDelta?: number;
  silenceFade?: boolean;
  callout?: {
    label: string;
    sublabel?: string;
    side: "left" | "right";
    accentHex?: string;
  };
}

export interface DoomCollectorEssayProps {
  audioSrc?: string;
  durationInSeconds?: number;
  shots?: DoomShot[];
}

interface CameraPresetSpec {
  fov: number;
  pos: [number, number, number];
  lookAt: [number, number, number];
  doomPos: [number, number, number];
  doomRotY: number;
}

const CAMERA_PRESETS: Record<DoomCameraPreset, CameraPresetSpec> = {
  war_room_wide: {
    fov: 38,
    pos: [0.35, 1.95, 5.4],
    lookAt: [0, 1.25, 0.2],
    doomPos: [0, 0, 0.35],
    doomRotY: 0,
  },
  war_room_chess: {
    fov: 32,
    pos: [-1.55, 1.42, 3.15],
    lookAt: [0, 0.92, 1.55],
    doomPos: [0, 0, 0.35],
    doomRotY: 0,
  },
  vault_gauntlet: {
    fov: 36,
    pos: [1.35, 1.85, 4.35],
    lookAt: [0, 1.35, 0.9],
    doomPos: [-0.85, 0, 0.35],
    doomRotY: 0.42,
  },
  vault_conduits: {
    fov: 34,
    pos: [-1.2, 1.78, 4.25],
    lookAt: [0.15, 1.42, 1.1],
    doomPos: [-0.95, 0, 0.25],
    doomRotY: 0.48,
  },
  throne_wide: {
    fov: 36,
    pos: [0, 1.95, 5.2],
    lookAt: [0, 1.45, -0.2],
    doomPos: [0, 0.32, 0.05],
    doomRotY: 0,
  },
  throne_closeup: {
    fov: 26,
    pos: [0.22, 1.98, 1.95],
    lookAt: [0, 1.86, 0.05],
    doomPos: [0, 0.32, 0.05],
    doomRotY: 0,
  },
};

const DEFAULT_LOOKDEV_SHOTS: DoomShot[] = [
  {
    id: "lookdev_war_room",
    startSec: 0,
    endSec: 3.33,
    set: "war_room",
    pose: "war_room_command",
    cameraPreset: "war_room_wide",
    chessState: "tactical",
    callout: {
      label: "LATVERIAN WAR ROOM",
      sublabel: "DOSSIER 01",
      side: "left",
    },
  },
  {
    id: "lookdev_vault",
    startSec: 3.33,
    endSec: 6.66,
    set: "vault",
    pose: "vault_cast",
    cameraPreset: "vault_conduits",
    vaultMode: "four_conduits",
    focusConduit: "all",
    callout: {
      label: "LIVING CONDUITS",
      sublabel: "DOSSIER 02",
      side: "right",
    },
  },
  {
    id: "lookdev_throne",
    startSec: 6.66,
    endSec: 10.0,
    set: "throne",
    pose: "throne_closeup",
    cameraPreset: "throne_closeup",
    callout: {
      label: "VICTOR VON DOOM",
      sublabel: "ACT IV // CLIMAX",
      side: "left",
    },
  },
];

function resolveCalloutAccent(accentHex?: string): ForensicAccent {
  if (!accentHex) return "emerald";
  const hex = accentHex.trim().toLowerCase();
  if (hex.startsWith("#d9") || hex.startsWith("#dc") || hex.startsWith("#ef") || hex.startsWith("#ff")) {
    return "crimson";
  }
  return "emerald";
}

export const DoomCollectorEssay: React.FC<DoomCollectorEssayProps> = ({
  audioSrc = "projects/doom_collector/doom_vo_master.wav",
  shots,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const [fontHandle] = useState(() => delayRender("Load DoomCollectorEssay fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { stage, webglError } = useCinema3DStage(canvasRef, { width, height });

  const doomRigRef = useRef<DoomRigHandle | null>(null);
  const suiteRef = useRef<DoomEnvironmentSuite | null>(null);

  // Build DoomRig and all 3 cached environments ONCE when stage mounts
  useLayoutEffect(() => {
    if (!stage) return;
    const rig = buildDoomActor();
    stage.actorsGroup.add(rig.root);
    const suite = createDoomEnvironmentSuite(stage.envGroup, stage.propGroup);

    doomRigRef.current = rig;
    suiteRef.current = suite;

    return () => {
      stage.actorsGroup.remove(rig.root);
      disposeObject3D(rig.root);
      doomRigRef.current = null;

      stage.envGroup.remove(suite.warRoomGroup, suite.vaultGroup, suite.throneGroup);
      stage.propGroup.remove(suite.warRoomPropsGroup, suite.vaultPropsGroup, suite.thronePropsGroup);
      disposeObject3D(suite.warRoomGroup);
      disposeObject3D(suite.vaultGroup);
      disposeObject3D(suite.throneGroup);
      disposeObject3D(suite.warRoomPropsGroup);
      disposeObject3D(suite.vaultPropsGroup);
      disposeObject3D(suite.thronePropsGroup);
      suiteRef.current = null;
    };
  }, [stage]);

  const effectiveShots = shots && shots.length > 0 ? shots : DEFAULT_LOOKDEV_SHOTS;

  const { activeShot, localFrame, shotProgress, shotDurationSec } = useMemo(() => {
    let idx = effectiveShots.findIndex((s) => t >= s.startSec && t < s.endSec);
    if (idx < 0) idx = t < effectiveShots[0].startSec ? 0 : effectiveShots.length - 1;
    const sh = effectiveShots[idx];
    const startF = Math.round(sh.startSec * fps);
    const dur = Math.max(0.1, sh.endSec - sh.startSec);
    const prog = Math.max(0, Math.min(1, (t - sh.startSec) / dur));
    return {
      activeShot: sh,
      localFrame: Math.max(0, frame - startF),
      shotProgress: prog,
      shotDurationSec: dur,
    };
  }, [effectiveShots, t, frame, fps]);

  // Synchronous per-frame scene update + composer render
  useLayoutEffect(() => {
    if (!stage || !doomRigRef.current || !suiteRef.current) return;

    const rig = doomRigRef.current;
    const suite = suiteRef.current;
    const preset = CAMERA_PRESETS[activeShot.cameraPreset] ?? CAMERA_PRESETS.war_room_wide;

    rig.root.position.set(preset.doomPos[0], preset.doomPos[1], preset.doomPos[2]);
    rig.root.rotation.set(0, preset.doomRotY, 0);
    poseDoomActor(rig, activeShot.pose, t);

    activateDoomEnvironment(
      suite,
      activeShot.set,
      t,
      {
        vaultMode: activeShot.vaultMode,
        focusConduit: activeShot.focusConduit,
        chessState: activeShot.chessState,
      },
      stage.scene,
    );

    // Subtle continuous camera push-in along view direction
    const camPos = new THREE.Vector3(...preset.pos);
    const camTarget = new THREE.Vector3(...preset.lookAt);
    const pushDir = new THREE.Vector3().subVectors(camTarget, camPos).normalize();
    const pushDist = shotProgress * (activeShot.zoomDelta ?? 0.28);
    camPos.addScaledVector(pushDir, pushDist);

    if (Math.abs(stage.camera.fov - preset.fov) > 0.01) {
      stage.camera.fov = preset.fov;
      stage.camera.updateProjectionMatrix();
    }
    stage.camera.position.copy(camPos);
    stage.camera.lookAt(camTarget);
    stage.camera.updateMatrixWorld();

    stage.composer.render();
  }, [stage, activeShot, shotProgress, t]);

  // Outer-third callout positioning (top: 84px, left: 72px or right: 72px)
  const calloutSpec = useMemo(() => {
    const co = activeShot.callout;
    if (!co || !co.label.trim()) return null;
    const cleanLen = co.label.trim().length;
    const estPillW = Math.min(width * 0.44, Math.max(270, cleanLen * 21 + 64));
    const gapX = Math.round(width * 0.085);
    const pillH = co.sublabel ? 84 : 62;
    const targetY = 84 + pillH * 0.5 + 88;
    const targetX =
      co.side === "left"
        ? 72 + estPillW + gapX
        : width - 72 - estPillW - gapX;

    return {
      label: co.label,
      sublabel: co.sublabel,
      side: co.side,
      accent: resolveCalloutAccent(co.accentHex),
      targetX,
      targetY,
    };
  }, [activeShot.callout, width]);

  const silenceOpacity = activeShot.silenceFade
    ? interpolate(shotProgress, [0.84, 1.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#040709" }}>
      {Boolean(audioSrc && audioSrc.trim()) && <Audio src={staticFile(audioSrc.trim())} />}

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

      {calloutSpec && (
        <ForensicCallout
          key={activeShot.id}
          label={calloutSpec.label}
          sublabel={calloutSpec.sublabel}
          targetX={calloutSpec.targetX}
          targetY={calloutSpec.targetY}
          side={calloutSpec.side}
          accent={calloutSpec.accent}
          localFrame={localFrame}
          durationSec={shotDurationSec}
        />
      )}

      {silenceOpacity > 0.01 && (
        <AbsoluteFill style={{ backgroundColor: "#040709", opacity: silenceOpacity, pointerEvents: "none" }} />
      )}
    </AbsoluteFill>
  );
};
