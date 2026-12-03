import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { interpolate, useCurrentFrame } from "remotion";

export type FaceExpression =
  | "neutral"
  | "curious_brow_raise"
  | "smug_smirk"
  | "slight_frown"
  | "deep_grief"
  | "wide_eyed_shock"
  | "narrowed_suspicion"
  | "gritted_rage"
  | "exhausted_heavy_lids"
  | "pleading_worried"
  | "hollow_stare"
  | "whisper_scheming"
  | "pain_wince"
  | "warm_relief"
  | "eyes_closed";

export function normalizeExpression(raw?: string): FaceExpression {
  const s = (raw || "neutral").toLowerCase().trim();
  const exact: Set<string> = new Set([
    "neutral",
    "curious_brow_raise",
    "smug_smirk",
    "slight_frown",
    "deep_grief",
    "wide_eyed_shock",
    "narrowed_suspicion",
    "gritted_rage",
    "exhausted_heavy_lids",
    "pleading_worried",
    "hollow_stare",
    "whisper_scheming",
    "pain_wince",
    "warm_relief",
    "eyes_closed",
  ]);
  if (exact.has(s)) return s as FaceExpression;

  if (s.includes("closed") || s.includes("fading") || s.includes("slump")) return "eyes_closed";
  if (s.includes("shock") || s.includes("terrified") || s.includes("panic")) return "wide_eyed_shock";
  if (s.includes("rage") || s.includes("unhinged") || s === "angry" || s.includes("intense_amber")) return "gritted_rage";
  if (s.includes("pain") || s.includes("wince") || s.includes("flinch")) return "pain_wince";
  if (s.includes("exhaust") || s.includes("haunted") || s.includes("tired")) return "exhausted_heavy_lids";
  if (s.includes("suspici") || s.includes("stern") || s.includes("calculat")) return "narrowed_suspicion";
  if (s.includes("grief") || s.includes("wept") || s.includes("heartbroken")) return "deep_grief";
  if (s.includes("plead") || s.includes("worried") || s.includes("scared") || s.includes("tense")) return "pleading_worried";
  if (s.includes("sad") || s.includes("somber") || s.includes("frown")) return "slight_frown";
  if (s.includes("hollow") || s.includes("quiet") || s.includes("numb")) return "hollow_stare";
  if (s.includes("whisper") || s.includes("predator") || s.includes("schem")) return "whisper_scheming";
  if (s.includes("smirk") || s.includes("grin") || s.includes("mysterious")) return "smug_smirk";
  if (s.includes("curious")) return "curious_brow_raise";
  if (s.includes("warm") || s.includes("tender") || s.includes("calm") || s.includes("relief")) return "warm_relief";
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
  isSpeaking?: boolean;
}

interface LidConfig {
  upperLid: number; // 0 = wide open, 1 = fully closed
  lowerLid: number; // 0 = open, 0.45 = squinted
  pupilScale: number;
  eyeOpenScale: number;
  underEyeShade: number;
  browFurrow: boolean;
}

function getExpressionSpec(expr: FaceExpression): LidConfig {
  switch (expr) {
    case "eyes_closed":
      return { upperLid: 1.0, lowerLid: 0.0, pupilScale: 1.0, eyeOpenScale: 1.0, underEyeShade: 0.45, browFurrow: false };
    case "wide_eyed_shock":
      return { upperLid: 0.0, lowerLid: 0.0, pupilScale: 0.68, eyeOpenScale: 1.24, underEyeShade: 0.0, browFurrow: false };
    case "curious_brow_raise":
      return { upperLid: 0.05, lowerLid: 0.0, pupilScale: 1.14, eyeOpenScale: 1.06, underEyeShade: 0.0, browFurrow: false };
    case "smug_smirk":
      return { upperLid: 0.24, lowerLid: 0.16, pupilScale: 0.96, eyeOpenScale: 0.98, underEyeShade: 0.0, browFurrow: false };
    case "whisper_scheming":
      return { upperLid: 0.34, lowerLid: 0.22, pupilScale: 0.92, eyeOpenScale: 0.96, underEyeShade: 0.12, browFurrow: false };
    case "narrowed_suspicion":
      return { upperLid: 0.40, lowerLid: 0.24, pupilScale: 0.88, eyeOpenScale: 0.94, underEyeShade: 0.16, browFurrow: true };
    case "gritted_rage":
      return { upperLid: 0.22, lowerLid: 0.20, pupilScale: 0.72, eyeOpenScale: 1.04, underEyeShade: 0.20, browFurrow: true };
    case "pain_wince":
      return { upperLid: 0.56, lowerLid: 0.34, pupilScale: 0.78, eyeOpenScale: 0.92, underEyeShade: 0.35, browFurrow: true };
    case "exhausted_heavy_lids":
      return { upperLid: 0.46, lowerLid: 0.18, pupilScale: 0.95, eyeOpenScale: 0.96, underEyeShade: 0.48, browFurrow: false };
    case "deep_grief":
      return { upperLid: 0.32, lowerLid: 0.20, pupilScale: 1.18, eyeOpenScale: 1.04, underEyeShade: 0.44, browFurrow: false };
    case "pleading_worried":
      return { upperLid: 0.12, lowerLid: 0.08, pupilScale: 1.16, eyeOpenScale: 1.12, underEyeShade: 0.22, browFurrow: false };
    case "hollow_stare":
      return { upperLid: 0.28, lowerLid: 0.08, pupilScale: 1.24, eyeOpenScale: 1.02, underEyeShade: 0.36, browFurrow: false };
    case "slight_frown":
      return { upperLid: 0.18, lowerLid: 0.06, pupilScale: 1.02, eyeOpenScale: 1.0, underEyeShade: 0.15, browFurrow: false };
    case "warm_relief":
      return { upperLid: 0.12, lowerLid: 0.14, pupilScale: 1.18, eyeOpenScale: 1.0, underEyeShade: 0.0, browFurrow: false };
    default:
      return { upperLid: 0.08, lowerLid: 0.0, pupilScale: 1.0, eyeOpenScale: 1.0, underEyeShade: 0.0, browFurrow: false };
  }
}

/**
 * Render expressive 14-state 2D cartoon eyes with layered eyelids, pupil dilation,
 * under-eye grief/exhaustion shading, angled brows, and reactive mouth cadence.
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
    isSpeaking = false,
  } = params;

  ctx.clearRect(0, 0, w, h);
  const spec = getExpressionSpec(expression);

  // Deterministic 4-frame eye blink every 95 frames offset by actor seed
  const blinkPhase = Math.abs(Math.floor(frame + seed * 19)) % 95;
  const blinkAmt =
    expression === "eyes_closed"
      ? 0.02
      : blinkPhase === 0 || blinkPhase === 3
        ? 0.52
        : blinkPhase === 1 || blinkPhase === 2
          ? 0.06
          : 1.0;

  // Smooth pupil glance drift added onto eyeTarget
  const idleLookX = Math.sin(frame * 0.065 + seed * 3.1) * 0.15;
  const idleLookY = Math.cos(frame * 0.045 + seed * 1.7) * 0.07;
  const gx = Math.max(-1, Math.min(1, eyeTarget[0] + idleLookX));
  const gy = Math.max(-1, Math.min(1, eyeTarget[1] + idleLookY));

  const eyeY = h * 0.45;
  const eyeOffsetX = w * 0.19;
  const eyeRx = w * 0.106;
  const eyeRyBase = h * 0.118 * spec.eyeOpenScale;
  const eyeRy = Math.max(4, eyeRyBase * blinkAmt);

  // Under-eye tired/grief crescents
  if (spec.underEyeShade > 0.05) {
    ctx.save();
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.strokeStyle = `rgba(74, 42, 38, ${spec.underEyeShade * 0.52})`;
    for (const side of [-1, 1] as const) {
      const cx = w * 0.5 + side * eyeOffsetX;
      ctx.beginPath();
      ctx.arc(cx, eyeY + 8, eyeRx * 0.85, Math.PI * 0.18, Math.PI * 0.82);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw balanced cartoon oval eyes + layered eyelids + iris/pupil + specular highlight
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

    if (blinkAmt > 0.2 && spec.upperLid < 0.92) {
      const px = cx + gx * (eyeRx * 0.30);
      const py = eyeY + gy * (eyeRyBase * 0.24);

      ctx.beginPath();
      ctx.arc(px, py, eyeRx * 0.56 * spec.pupilScale, 0, Math.PI * 2);
      ctx.fillStyle = irisColor;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px, py, eyeRx * 0.34 * spec.pupilScale, 0, Math.PI * 2);
      ctx.fillStyle = "#111216";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(px - eyeRx * 0.14, py - eyeRx * 0.16, eyeRx * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      // Layered upper eyelid (droop angled outward for exhausted/suspicious/grief nuance)
      if (spec.upperLid > 0.02) {
        const lidBottomY = eyeY - eyeRy + eyeRy * 2.0 * spec.upperLid;
        const innerShift = expression === "deep_grief" || expression === "pleading_worried" ? -10 : 8;
        ctx.fillStyle = skinTone;
        ctx.beginPath();
        ctx.moveTo(cx - eyeRx - 8, eyeY - eyeRyBase - 12);
        ctx.lineTo(cx + eyeRx + 8, eyeY - eyeRyBase - 12);
        ctx.lineTo(cx + eyeRx + 8, lidBottomY + (side === -1 ? innerShift : 0));
        ctx.lineTo(cx - eyeRx - 8, lidBottomY + (side === 1 ? innerShift : 0));
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx - eyeRx - 4, lidBottomY + (side === 1 ? innerShift : 0));
        ctx.lineTo(cx + eyeRx + 4, lidBottomY + (side === -1 ? innerShift : 0));
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#1e1613";
        ctx.stroke();
      }

      // Layered lower eyelid (tension/wince/warmth squint)
      if (spec.lowerLid > 0.02) {
        const lidTopY = eyeY + eyeRy - eyeRy * 2.0 * spec.lowerLid;
        ctx.fillStyle = skinTone;
        ctx.fillRect(cx - eyeRx - 8, lidTopY, eyeRx * 2 + 16, eyeRyBase * 2);
        ctx.beginPath();
        ctx.moveTo(cx - eyeRx - 4, lidTopY);
        ctx.quadraticCurveTo(cx, lidTopY - 6, cx + eyeRx + 4, lidTopY);
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = "#2b1c17";
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = skinTone;
      ctx.fillRect(cx - eyeRx - 6, eyeY - eyeRyBase - 4, eyeRx * 2 + 12, eyeRyBase * 2 + 8);
      ctx.beginPath();
      ctx.moveTo(cx - eyeRx, eyeY);
      ctx.quadraticCurveTo(cx, eyeY + 9, cx + eyeRx, eyeY);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#181513";
      ctx.stroke();
    }
    ctx.restore();
  }

  // Anakin eye scar across right eye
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

  // Brow-furrow tension creases between eyebrows
  if (spec.browFurrow) {
    ctx.save();
    ctx.strokeStyle = "rgba(72, 38, 28, 0.65)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (const bx of [w * 0.47, w * 0.53]) {
      ctx.beginPath();
      ctx.moveTo(bx, eyeY - eyeRyBase - 4);
      ctx.lineTo(bx + (bx < w * 0.5 ? -3 : 3), eyeY - eyeRyBase - 22);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Expressive angled eyebrows
  for (const side of [-1, 1] as const) {
    const bx = w * 0.5 + side * eyeOffsetX;
    let by = eyeY - eyeRyBase - 18;
    let tilt = 0;
    let arch = 0;

    if (expression === "gritted_rage" || expression === "narrowed_suspicion") {
      tilt = side * -0.36;
      by += expression === "gritted_rage" ? 8 : 6;
    } else if (expression === "pain_wince") {
      tilt = side * 0.24;
      by += 6;
      arch = 6;
    } else if (expression === "deep_grief" || expression === "pleading_worried" || expression === "slight_frown") {
      tilt = side * (expression === "deep_grief" ? 0.36 : 0.26);
      arch = -10;
      if (expression === "pleading_worried") by -= 8;
    } else if (expression === "wide_eyed_shock") {
      by -= 22;
      arch = -18;
    } else if (expression === "curious_brow_raise") {
      tilt = side === 1 ? -0.18 : 0.04;
      by += side === 1 ? -14 : 2;
      arch = side === 1 ? -12 : 0;
    } else if (expression === "smug_smirk" || expression === "whisper_scheming") {
      tilt = side === 1 ? -0.22 : 0.14;
      by += side === 1 ? -8 : 4;
    } else if (expression === "warm_relief") {
      arch = -10;
      by -= 4;
    } else if (expression === "exhausted_heavy_lids") {
      tilt = side * 0.14;
      by += 4;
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

  // Expressive curved mouth + subtle 3-state reactive cadence when speaking
  const mx = w * 0.5;
  const my = h * 0.74;
  const speakOpen = isSpeaking ? Math.abs(Math.sin(frame * 0.42 + seed)) : 0;
  ctx.save();
  ctx.lineWidth = 8.5;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2b1c17";

  if (expression === "wide_eyed_shock") {
    ctx.beginPath();
    ctx.ellipse(mx, my + 4, 24, 30, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4d1b1b";
    ctx.fill();
    ctx.stroke();
  } else if (expression === "gritted_rage" || expression === "pain_wince") {
    ctx.beginPath();
    ctx.roundRect(mx - 40, my - 4, 80, 22, 8);
    ctx.fillStyle = "#f2eee6";
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx - 36, my + 7);
    ctx.lineTo(mx + 36, my + 7);
    ctx.stroke();
  } else if (expression === "deep_grief" || expression === "slight_frown" || expression === "pleading_worried") {
    const dropY = expression === "deep_grief" ? 20 : 12;
    ctx.beginPath();
    ctx.moveTo(mx - 40, my + dropY);
    ctx.quadraticCurveTo(mx, my - 16, mx + 40, my + dropY);
    ctx.stroke();
  } else if (expression === "smug_smirk" || expression === "whisper_scheming") {
    ctx.beginPath();
    ctx.moveTo(mx - 36, my + 6);
    ctx.quadraticCurveTo(mx + 10, my + 12, mx + 44, my - (expression === "smug_smirk" ? 14 : 6));
    ctx.stroke();
  } else if (expression === "warm_relief") {
    ctx.beginPath();
    ctx.moveTo(mx - 42, my - 2);
    ctx.quadraticCurveTo(mx, my + 26, mx + 42, my - 2);
    ctx.stroke();
  } else if (speakOpen > 0.45) {
    ctx.beginPath();
    ctx.ellipse(mx, my + 6, 20, 8 + speakOpen * 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#4a1e1e";
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mx - 34, my + 4);
    ctx.quadraticCurveTo(mx, my + (expression === "hollow_stare" ? 2 : 8), mx + 34, my + 4);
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
  isSpeaking?: boolean;
}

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
  isSpeaking = false,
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
      isSpeaking,
    });
  }, [frame, expression, eyeTarget, prevEyeTarget, seed, skinTone, browColor, irisColor, scarred, isSpeaking]);

  return null;
};
