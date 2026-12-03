import React, { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";

export type FaceExpression =
  | "neutral"
  | "sad"
  | "scared"
  | "angry"
  | "smirk"
  | "shocked"
  | "warm";

export function normalizeExpression(raw?: string): FaceExpression {
  const s = (raw || "neutral").toLowerCase();
  if (s === "sad" || s.includes("somber") || s.includes("quiet") || s.includes("grief") || s.includes("fading") || s.includes("heartbroken")) {
    return "sad";
  }
  if (s === "scared" || s.includes("tense") || s.includes("terrified") || s.includes("pain") || s.includes("flinch")) {
    return "scared";
  }
  if (s === "angry" || s.includes("intense") || s.includes("amber") || s.includes("unhinged") || s.includes("stern") || s.includes("calculating")) {
    return "angry";
  }
  if (s === "smirk" || s.includes("mysterious") || s.includes("predator") || s.includes("grin") || s.includes("suspicious")) {
    return "smirk";
  }
  if (s === "shocked") return "shocked";
  if (s === "warm" || s.includes("tender") || s.includes("calm")) return "warm";
  return "neutral";
}

export interface CartoonFaceDrawParams {
  frame: number;
  expression: FaceExpression;
  eyeTarget?: [number, number];
  seed?: number;
  skinTone?: string;
  browColor?: string;
  irisColor?: string;
  scarred?: boolean;
}

/**
 * Render expressive 2D cartoon eyes, darting pupils, blinks, brows, and mouth onto a 512x512 Canvas2D.
 */
export function drawCartoonFace(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  params: CartoonFaceDrawParams,
): void {
  const {
    frame,
    expression,
    eyeTarget = [0, 0],
    seed = 0,
    skinTone = "#e8bfa0",
    browColor = "#2a1d14",
    irisColor = "#23364d",
    scarred = false,
  } = params;

  ctx.clearRect(0, 0, w, h);

  // Deterministic 4-frame eye blink every 95 frames offset by actor seed
  const blinkPhase = Math.abs(Math.floor(frame + seed * 19)) % 95;
  const blinkAmt =
    blinkPhase === 0 || blinkPhase === 3 ? 0.55 : blinkPhase === 1 || blinkPhase === 2 ? 0.08 : 1.0;

  // Smooth pupil glance drift added onto eyeTarget
  const idleLookX = Math.sin(frame * 0.065 + seed * 3.1) * 0.16;
  const idleLookY = Math.cos(frame * 0.045 + seed * 1.7) * 0.08;
  const gx = Math.max(-1, Math.min(1, eyeTarget[0] + idleLookX));
  const gy = Math.max(-1, Math.min(1, eyeTarget[1] + idleLookY));

  const eyeY = h * 0.45;
  const eyeOffsetX = w * 0.19;
  const eyeRx = w * 0.105;
  const eyeRyBase = expression === "shocked" ? h * 0.145 : expression === "scared" ? h * 0.132 : h * 0.118;
  const eyeRy = Math.max(4, eyeRyBase * blinkAmt);

  // Draw balanced cartoon oval eyes + iris + crisp pupil + specular catchlight
  for (const side of [-1, 1] as const) {
    const cx = w * 0.5 + side * eyeOffsetX;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, eyeY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#faf9f5";
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = "#181513";
    ctx.stroke();
    ctx.clip();

    if (blinkAmt > 0.2) {
      const px = cx + gx * (eyeRx * 0.30);
      const py = eyeY + gy * (eyeRyBase * 0.24);
      const pupilScale = expression === "shocked" || expression === "scared" ? 0.80 : 1.0;

      // Colored iris
      ctx.beginPath();
      ctx.arc(px, py, eyeRx * 0.56 * pupilScale, 0, Math.PI * 2);
      ctx.fillStyle = irisColor;
      ctx.fill();

      // Dark pupil
      ctx.beginPath();
      ctx.arc(px, py, eyeRx * 0.34 * pupilScale, 0, Math.PI * 2);
      ctx.fillStyle = "#111216";
      ctx.fill();

      // Specular highlight dot
      ctx.beginPath();
      ctx.arc(px - eyeRx * 0.14, py - eyeRx * 0.16, eyeRx * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    } else {
      // Closed eyelid fold line
      ctx.fillStyle = skinTone;
      ctx.fillRect(cx - eyeRx - 6, eyeY - eyeRyBase, eyeRx * 2 + 12, eyeRyBase * 2);
      ctx.beginPath();
      ctx.moveTo(cx - eyeRx, eyeY);
      ctx.quadraticCurveTo(cx, eyeY + 8, cx + eyeRx, eyeY);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#181513";
      ctx.stroke();
    }
    ctx.restore();
  }

  // Optional Anakin eye scar across right eye
  if (scarred) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.66, h * 0.26);
    ctx.lineTo(w * 0.71, h * 0.61);
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(155, 72, 58, 0.78)";
    ctx.stroke();
    ctx.restore();
  }

  // Expressive angled eyebrows (Canvas2D: +theta rotates right-end down, so sad '/ \' = side * +0.32, angry '\ /' = side * -0.36)
  for (const side of [-1, 1] as const) {
    const bx = w * 0.5 + side * eyeOffsetX;
    let by = eyeY - eyeRyBase - 20;
    let tilt = 0;
    let arch = 0;

    if (expression === "angry") {
      tilt = side * -0.36;
      by += 8;
    } else if (expression === "sad" || expression === "scared") {
      tilt = side * 0.32;
      arch = -10;
      if (expression === "scared") by -= 8;
    } else if (expression === "shocked") {
      by -= 20;
      arch = -16;
    } else if (expression === "smirk") {
      tilt = side === 1 ? -0.18 : 0.14;
      by += side === 1 ? -8 : 4;
    } else if (expression === "warm") {
      arch = -10;
      by -= 4;
    }

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-eyeRx * 0.9, 0);
    ctx.quadraticCurveTo(0, arch, eyeRx * 0.9, 0);
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.strokeStyle = browColor;
    ctx.stroke();
    ctx.restore();
  }

  // Expressive curved mouth
  const mx = w * 0.5;
  const my = h * 0.74;
  ctx.save();
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2b1c17";

  if (expression === "shocked") {
    ctx.beginPath();
    ctx.ellipse(mx, my + 4, 24, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4d1b1b";
    ctx.fill();
    ctx.stroke();
  } else if (expression === "scared") {
    ctx.beginPath();
    ctx.ellipse(mx, my + 8, 34, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4d1b1b";
    ctx.fill();
    ctx.stroke();
  } else if (expression === "sad") {
    ctx.beginPath();
    ctx.moveTo(mx - 42, my + 16);
    ctx.quadraticCurveTo(mx, my - 18, mx + 42, my + 16);
    ctx.stroke();
  } else if (expression === "angry") {
    ctx.beginPath();
    ctx.moveTo(mx - 46, my + 14);
    ctx.quadraticCurveTo(mx, my - 22, mx + 46, my + 14);
    ctx.stroke();
  } else if (expression === "smirk") {
    ctx.beginPath();
    ctx.moveTo(mx - 38, my + 6);
    ctx.quadraticCurveTo(mx + 10, my + 12, mx + 46, my - 12);
    ctx.stroke();
  } else if (expression === "warm") {
    ctx.beginPath();
    ctx.moveTo(mx - 44, my - 4);
    ctx.quadraticCurveTo(mx, my + 30, mx + 44, my - 4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mx - 34, my + 4);
    ctx.quadraticCurveTo(mx, my + 8, mx + 34, my + 4);
    ctx.stroke();
  }
  ctx.restore();
}

export interface CartoonFaceHandle {
  mesh: THREE.Mesh;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

/**
 * Create a curved-safe forward-offset plane (+0.03 units clear of head front + polygonOffset)
 * to completely prevent Z-fighting against the 3D capsule/sphere head.
 */
export function createCartoonFacePlane(headRadius = 0.34, planeScale = 0.56): CartoonFaceHandle {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const geo = new THREE.PlaneGeometry(planeScale, planeScale);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0.01, headRadius + 0.03);
  mesh.name = "cartoonFacePlane";

  return { mesh, canvas, ctx, texture };
}

export function updateCartoonFacePlane(
  handle: CartoonFaceHandle,
  params: CartoonFaceDrawParams,
): void {
  drawCartoonFace(handle.ctx, handle.canvas.width, handle.canvas.height, params);
  handle.texture.needsUpdate = true;
}

export interface CartoonFacePlaneProps {
  parentGroup: THREE.Group | null;
  headRadius?: number;
  planeScale?: number;
  expression?: string;
  eyeTarget?: [number, number];
  prevEyeTarget?: [number, number];
  seed?: number;
  skinTone?: string;
  browColor?: string;
  irisColor?: string;
  scarred?: boolean;
}

/**
 * Remotion-synced React component mounting CartoonFacePlane into a Three.js parentGroup.
 */
export const CartoonFacePlane: React.FC<CartoonFacePlaneProps> = ({
  parentGroup,
  headRadius = 0.34,
  planeScale = 0.56,
  expression = "neutral",
  eyeTarget = [0, 0],
  prevEyeTarget = [0, 0],
  seed = 0,
  skinTone,
  browColor,
  irisColor,
  scarred = false,
}) => {
  const frame = useCurrentFrame();
  const handleRef = useRef<CartoonFaceHandle | null>(null);

  useLayoutEffect(() => {
    if (!parentGroup) return;
    const handle = createCartoonFacePlane(headRadius, planeScale);
    parentGroup.add(handle.mesh);
    handleRef.current = handle;
    return () => {
      parentGroup.remove(handle.mesh);
      handle.mesh.geometry.dispose();
      (handle.mesh.material as THREE.Material).dispose();
      handle.texture.dispose();
      handleRef.current = null;
    };
  }, [parentGroup, headRadius, planeScale]);

  useLayoutEffect(() => {
    if (!handleRef.current) return;
    const interpT = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const eased = 1 - Math.pow(1 - interpT, 3);
    const curTarget: [number, number] = [
      prevEyeTarget[0] + (eyeTarget[0] - prevEyeTarget[0]) * eased,
      prevEyeTarget[1] + (eyeTarget[1] - prevEyeTarget[1]) * eased,
    ];
    updateCartoonFacePlane(handleRef.current, {
      frame,
      expression: normalizeExpression(expression),
      eyeTarget: curTarget,
      seed,
      skinTone,
      browColor,
      irisColor,
      scarred,
    });
  }, [frame, expression, eyeTarget, prevEyeTarget, seed, skinTone, browColor, irisColor, scarred]);

  return null;
};
