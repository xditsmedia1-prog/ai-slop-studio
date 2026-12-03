import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { computeLeadBootShakeImpulse, computeBlasterRicochetShake } from "./HeroProps3D";

export interface CameraPose {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const fastOutCubic = (u: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
const easeInOutQuad = (u: number): number => {
  const t = Math.max(0, Math.min(1, u));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

const MACRO_ONLY_PROPS_SET = new Set([
  "weighted_boots_clamps",
  "burning_skin_grafts",
  "chest_box_leds",
  "throne_saber_toss",
]);

const easeInOutCubic = (u: number): number => {
  const t = Math.max(0, Math.min(1, u));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

/**
 * Deterministic nonlinear camera rig mapping 100% of cameraMove types + heroProp macro framing
 * + strict headroom protection (macro_detail_tilt NEVER decapitates standing actors).
 */
export function computeCameraPose(params: {
  cameraMove: string;
  heroProp: string;
  calloutTarget3D?: [number, number, number];
  localFrame: number;
  fps: number;
  shotDurationSec: number;
}): CameraPose {
  const {
    cameraMove,
    heroProp,
    localFrame,
    fps,
    shotDurationSec,
  } = params;

  const totalFrames = Math.max(30, Math.round(shotDurationSec * fps));
  const fNorm = Math.max(0, Math.min(1, localFrame / totalFrames));

  // Smooth ~23-frame slow-in/slow-out glide + continuous gentle motion across >=70% of frames
  const punchU = easeInOutCubic((localFrame - 4) / 23);
  const sweepU = easeInOutQuad((localFrame - 2) / Math.max(20, totalFrames - 4));

  let pos: [number, number, number] = [0, 1.38, 4.4];
  let lookAt: [number, number, number] = [0, 1.28, 0.12];
  let fov = 37;

  const isTrueMacro = MACRO_ONLY_PROPS_SET.has(heroProp);

  // Macro close-up overrides cleanly frame ONLY true floor/torso macro props
  if (heroProp === "weighted_boots_clamps") {
    const u = fastOutCubic((localFrame - 6) / 20);
    pos = [0.22 - u * 0.42 - sweepU * 0.08, 0.90 - u * 0.34, 2.95 - u * 0.55];
    lookAt = [0.0, 0.28, 0.05];
    fov = 34;
  } else if (heroProp === "throne_saber_toss") {
    const u = easeInOutCubic((localFrame - 4) / 24);
    pos = [0.65 - u * 0.95 - sweepU * 0.25, 1.45 - u * 0.35, 3.85 - sweepU * 0.35];
    lookAt = [-0.08, 0.88, 0.25];
    fov = 37;
  } else if (heroProp === "burning_skin_grafts") {
    const ang = -0.35 + punchU * 0.65 + sweepU * 0.14;
    const rad = 2.95 - punchU * 0.35;
    pos = [Math.sin(ang) * rad, 0.55 - punchU * 0.18, Math.cos(ang) * rad];
    lookAt = [-0.08, 0.06, 0.05];
    fov = 36;
  } else if (heroProp === "chest_box_leds") {
    const u = fastOutCubic((localFrame - 6) / 22);
    pos = [0.20 - u * 0.22 - sweepU * 0.10, 0.18, 3.65 - u * 0.85];
    lookAt = [0.0, 0.04, 0.12];
    fov = 34;
  } else if (cameraMove === "macro_detail_tilt" && !isTrueMacro) {
    // Safety fallback: never film ankles/decapitate on standing shots — frame clean head-to-chest portrait
    pos = [-0.28 + punchU * 0.28 + sweepU * 0.14, 1.48 - sweepU * 0.04, 4.15 - punchU * 0.55 - sweepU * 0.18];
    lookAt = [0.0, 1.32, 0.15];
    fov = 36;
  } else if (cameraMove === "dolly_in_slow") {
    pos = [0.18 - punchU * 0.14 - sweepU * 0.08, 1.42 - punchU * 0.04, 5.45 - punchU * 1.0 - sweepU * 0.34];
    lookAt = [0.0, 1.30, 0.12];
    fov = 38;
  } else if (cameraMove === "low_angle_push") {
    pos = [-0.28 + punchU * 0.24 + sweepU * 0.10, 0.88 + sweepU * 0.08, 5.15 - punchU * 0.9 - sweepU * 0.32];
    lookAt = [0.0, 1.32, 0.22];
    fov = 40;
  } else if (cameraMove === "whip_track_lateral") {
    pos = [-1.45 + punchU * 2.15 + sweepU * 0.45, 1.38, 4.85 - sweepU * 0.18];
    lookAt = [-0.15 + punchU * 0.30, 1.28, 0.20];
    fov = 40;
  } else if (cameraMove === "orbit_left_3q") {
    const ang = 0.56 - punchU * 0.88 - sweepU * 0.26;
    const r = 4.85 - punchU * 0.40 - sweepU * 0.15;
    pos = [Math.sin(ang) * r, 1.50, Math.cos(ang) * r];
    lookAt = [0.14, 1.30, 0.10];
    fov = 38;
  } else if (cameraMove === "orbit_right_3q") {
    const ang = -0.56 + punchU * 0.88 + sweepU * 0.26;
    const r = 4.85 - punchU * 0.40 - sweepU * 0.15;
    pos = [Math.sin(ang) * r, 1.48, Math.cos(ang) * r];
    lookAt = [-0.10, 1.30, 0.10];
    fov = 38;
  } else if (cameraMove === "pull_back_wide") {
    const u = easeInOutCubic((localFrame - 4) / 26);
    pos = [0.22 - u * 0.22, 1.34 + u * 0.20 + sweepU * 0.08, 3.65 + u * 1.85 + sweepU * 0.45];
    lookAt = [0.0, 1.26, 0.10];
    fov = 40;
  } else if (cameraMove === "vhs_rewind") {
    const whip = fastOutCubic((localFrame - 3) / 16);
    const jitterX = localFrame < 22 ? Math.sin(localFrame * 3.7) * 0.12 : 0;
    const jitterY = localFrame < 22 ? Math.cos(localFrame * 4.9) * 0.08 : 0;
    pos = [-0.35 + whip * 0.95 + jitterX, 1.38 + whip * 0.20 + jitterY, 3.35 + whip * 1.95];
    lookAt = [0.0, 1.28, 0.10];
    fov = 38;
  } else if (cameraMove === "crane_down_reveal") {
    const u = easeInOutCubic((localFrame - 4) / 26);
    pos = [-0.42 + u * 0.58 + sweepU * 0.18, 3.15 - u * 1.58 - sweepU * 0.12, 5.75 - u * 0.85 - sweepU * 0.25];
    lookAt = [0.14, 1.32 - u * 0.04, -0.18];
    fov = 40;
  } else if (cameraMove === "zackd_impact_zoom") {
    // Snappy 10-frame eased punch-in + 7-frame alternating-sign decaying impact shake (frames 10..16)
    const zoomU = fastOutCubic(localFrame / 10);
    pos = [0.0, 1.34 - zoomU * 0.04, 5.10 - zoomU * 1.75 - sweepU * 0.25];
    lookAt = [0.0, 1.28, 0.15];
    fov = 38 - zoomU * 4;
  }

  // Wire physical impact shakes (LeadBoots @ f18, Blaster ricochet bursts, zackd_impact_zoom f10..16)
  let shakeAmp = 0;
  if (cameraMove === "zackd_impact_zoom" && localFrame >= 10 && localFrame < 17) {
    shakeAmp = Math.pow(-1, localFrame) * Math.exp(-(localFrame - 10) * 0.45) * 0.14;
  } else if (heroProp === "weighted_boots_clamps") {
    shakeAmp = computeLeadBootShakeImpulse(localFrame, fps) * 0.14;
  } else if (heroProp === "blaster_ricochet_sparks" || heroProp === "blaster_bolts_incoming") {
    shakeAmp = computeBlasterRicochetShake(localFrame, heroProp) * 0.10;
  }

  if (shakeAmp !== 0) {
    pos = [
      pos[0] + Math.sin(localFrame * 2.9) * shakeAmp * 0.6,
      pos[1] + shakeAmp,
      pos[2],
    ];
    lookAt = [
      lookAt[0],
      lookAt[1] + shakeAmp * 0.45,
      lookAt[2],
    ];
  }

  return { position: pos, lookAt, fov };
}

export function applyCameraPose(camera: THREE.PerspectiveCamera, pose: CameraPose): void {
  camera.fov = pose.fov;
  camera.position.set(pose.position[0], pose.position[1], pose.position[2]);
  camera.lookAt(pose.lookAt[0], pose.lookAt[1], pose.lookAt[2]);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function projectWorldPointToScreen(
  worldPoint: [number, number, number],
  pose: CameraPose,
  width = 1920,
  height = 1080,
): { x: number; y: number } {
  const cam = new THREE.PerspectiveCamera(pose.fov, width / height, 0.1, 100);
  applyCameraPose(cam, pose);
  const v = new THREE.Vector3(worldPoint[0], worldPoint[1], worldPoint[2]).project(cam);
  const x = (v.x * 0.5 + 0.5) * width;
  const y = (-v.y * 0.5 + 0.5) * height;
  return {
    x: Math.max(240, Math.min(width - 240, x)),
    y: Math.max(180, Math.min(height - 200, y)),
  };
}

export interface CameraRig3DProps {
  camera: THREE.PerspectiveCamera | null;
  cameraMove: string;
  heroProp: string;
  calloutTarget3D?: [number, number, number];
  localFrame?: number;
  shotDurationSec?: number;
}

export const CameraRig3D: React.FC<CameraRig3DProps> = ({
  camera,
  cameraMove,
  heroProp,
  calloutTarget3D,
  localFrame,
  shotDurationSec = 4.0,
}) => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = localFrame ?? globalFrame;

  useLayoutEffect(() => {
    if (!camera) return;
    const pose = computeCameraPose({
      cameraMove,
      heroProp,
      calloutTarget3D,
      localFrame: frame,
      fps,
      shotDurationSec,
    });
    applyCameraPose(camera, pose);
  }, [camera, cameraMove, heroProp, calloutTarget3D, frame, fps, shotDurationSec]);

  return null;
};
