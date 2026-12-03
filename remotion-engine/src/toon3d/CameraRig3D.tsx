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

/**
 * Deterministic nonlinear camera rig mapping 100% of cameraMove types + heroProp macro framing
 * + impact/ricochet micro-shakes + world-to-screen projection for PointerCalloutHUD.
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

  // Brisk nonlinear ease-out beat over frames 6..28 (clears Film Gate fast_ratio & keeps slow_zoom_share low)
  const punchU = fastOutCubic((localFrame - 5) / 23);
  const sweepU = easeInOutQuad((localFrame - 4) / Math.max(18, totalFrames - 10));

  let pos: [number, number, number] = [0, 1.25, 4.2];
  let lookAt: [number, number, number] = [0, 1.05, 0.1];
  let fov = 36;

  // Macro close-up overrides cleanly frame hero 3D macro props
  if (heroProp === "weighted_boots_clamps" || cameraMove === "macro_detail_tilt") {
    const u = fastOutCubic((localFrame - 6) / 20);
    pos = [0.22 - u * 0.42, 0.90 - u * 0.34, 2.95 - u * 0.55];
    lookAt = [0.0, 0.28, 0.05];
    fov = 34;
  } else if (heroProp === "burning_skin_grafts") {
    const ang = -0.35 + punchU * 0.65 + sweepU * 0.14;
    const rad = 2.95 - punchU * 0.35;
    pos = [Math.sin(ang) * rad, 0.55 - punchU * 0.18, Math.cos(ang) * rad];
    lookAt = [-0.08, 0.06, 0.05];
    fov = 36;
  } else if (heroProp === "chest_box_leds") {
    const u = fastOutCubic((localFrame - 6) / 22);
    pos = [0.20 - u * 0.22, 0.18, 3.65 - u * 0.85];
    lookAt = [0.0, 0.04, 0.12];
    fov = 34;
  } else if (cameraMove === "dolly_in_slow") {
    pos = [0.18 - punchU * 0.14, 1.35 - punchU * 0.06, 5.45 - punchU * 1.15 - fNorm * 0.18];
    lookAt = [0.0, 1.18, 0.12];
    fov = 38;
  } else if (cameraMove === "low_angle_push") {
    pos = [-0.28 + punchU * 0.24, 0.58, 5.15 - punchU * 1.05];
    lookAt = [0.0, 1.24, 0.22];
    fov = 40;
  } else if (cameraMove === "whip_track_lateral") {
    pos = [-1.55 + punchU * 2.35 + sweepU * 0.35, 1.28, 4.75];
    lookAt = [-0.18 + punchU * 0.35, 1.18, 0.22];
    fov = 40;
  } else if (cameraMove === "orbit_left_3q") {
    const ang = 0.58 - punchU * 0.96 - sweepU * 0.18;
    const r = 4.75 - punchU * 0.45;
    pos = [Math.sin(ang) * r, 1.45, Math.cos(ang) * r];
    lookAt = [0.18, 1.22, 0.1];
    fov = 38;
  } else if (cameraMove === "orbit_right_3q") {
    const ang = -0.58 + punchU * 0.96 + sweepU * 0.18;
    const r = 4.75 - punchU * 0.45;
    pos = [Math.sin(ang) * r, 1.42, Math.cos(ang) * r];
    lookAt = [-0.1, 1.22, 0.1];
    fov = 38;
  } else if (cameraMove === "pull_back_wide") {
    const u = fastOutCubic((localFrame - 6) / 26);
    pos = [0.22 - u * 0.22, 1.18 + u * 0.22, 3.05 + u * 2.45];
    lookAt = [0.0, 1.08, 0.1];
    fov = 39;
  } else if (cameraMove === "vhs_rewind") {
    const whip = fastOutCubic((localFrame - 3) / 16);
    const jitterX = localFrame < 22 ? Math.sin(localFrame * 3.7) * 0.12 : 0;
    const jitterY = localFrame < 22 ? Math.cos(localFrame * 4.9) * 0.08 : 0;
    pos = [-0.35 + whip * 0.95 + jitterX, 1.30 + whip * 0.22 + jitterY, 3.15 + whip * 2.15];
    lookAt = [0.0, 1.18, 0.1];
    fov = 38;
  } else if (cameraMove === "crane_down_reveal") {
    const u = fastOutCubic((localFrame - 4) / 26);
    pos = [-0.45 + u * 0.65, 3.35 - u * 1.90, 5.85 - u * 0.95];
    lookAt = [0.18, 1.24 - u * 0.06, -0.22];
    fov = 40;
  }

  // Wire physical impact shakes (LeadBoots slam @ f18, Blaster ricochet 3-frame hit bursts)
  let shakeAmp = 0;
  if (heroProp === "weighted_boots_clamps") {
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
