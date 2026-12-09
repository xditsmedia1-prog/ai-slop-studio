import React, { useId } from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { CurvedCalloutLabel, curvedCalloutSchema } from "./CurvedCalloutLabel";

export const BEAT_MOTION_PRESETS = ["locked", "gentle_push", "wide_pan"] as const;
export const beatMotionSchema = z.enum(BEAT_MOTION_PRESETS);
export type BeatMotionPreset = z.infer<typeof beatMotionSchema>;

export const BEAT_AMBIENT_PRESETS = [
  "none",
  "fire_embers",
  "rain",
  "snow",
  "glow_pulse",
] as const;
export const beatAmbientSchema = z.enum(BEAT_AMBIENT_PRESETS);
export type BeatAmbientPreset = z.infer<typeof beatAmbientSchema>;

export const ILLUSTRATED_FALLBACK_SCENES = [
  "sunlit_citadel",
  "emerald_foundry",
  "cobalt_observatory",
  "crimson_arena",
  "alabaster_sanctum",
  "amber_market",
] as const;
export const illustratedFallbackSceneSchema = z.enum(ILLUSTRATED_FALLBACK_SCENES);
export type IllustratedFallbackScene = z.infer<typeof illustratedFallbackSceneSchema>;

export const hybridShotSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["still", "video"]),
  file: z.string().optional(),
  fallbackScene: illustratedFallbackSceneSchema.optional(),
  end: z.number().positive(),
  sourceStart: z.number().nonnegative().optional(),
  sourceEnd: z.number().positive().optional(),
  scale: z.number().positive().max(4).optional(),
  motion: beatMotionSchema.optional(),
  ambient: beatAmbientSchema.optional(),
  fadeInFrames: z.number().int().nonnegative().max(60).optional(),
  callout: curvedCalloutSchema.optional(),
});

export type HybridShot = z.infer<typeof hybridShotSchema>;

export interface HybridShotWindow {
  shot: HybridShot;
  startFrame: number;
  durationInFrames: number;
  startSec: number;
}

/**
 * Shared Zod superRefine validator enforcing pipeline/validate_clips.py timeline parity:
 * - unique shot IDs
 * - strictly increasing shot.end timestamps with >= 1 frame duration
 * - final shot.end matching audioDurationSec within +/- 1 frame
 * - video shots with media files require valid sourceStart/sourceEnd windows >= shot duration
 */
export const validateHybridShotsTimeline = (
  val: { fps: number; audioDurationSec: number; shots: HybridShot[] },
  ctx: z.RefinementCtx
): void => {
  const fps = val.fps;
  const seenIds = new Set<string>();
  let prevEnd = 0;

  for (let i = 0; i < val.shots.length; i++) {
    const shot = val.shots[i];
    if (seenIds.has(shot.id)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shots", i, "id"],
        message: `Duplicate shot id ${JSON.stringify(shot.id)}`,
      });
    }
    seenIds.add(shot.id);

    if (shot.end <= prevEnd) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["shots", i, "end"],
        message: `Shot ${shot.id} end (${shot.end}) must be > previous end (${prevEnd})`,
      });
    } else {
      const requiredFrames = Math.round((shot.end - prevEnd) * fps);
      if (requiredFrames <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["shots", i, "end"],
          message: `Shot ${shot.id} duration rounds to <= 0 frames at ${fps} fps`,
        });
      }

      if (shot.kind === "video") {
        const hasFile = typeof shot.file === "string" && shot.file.trim().length > 0;
        const hasStart = shot.sourceStart !== undefined;
        const hasEnd = shot.sourceEnd !== undefined;

        if ((hasFile && (!hasStart || !hasEnd)) || hasStart !== hasEnd) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["shots", i, hasStart ? "sourceEnd" : "sourceStart"],
            message: `Video shot ${shot.id} requires numeric sourceStart and sourceEnd`,
          });
        } else if (hasStart && hasEnd) {
          if (shot.sourceEnd! <= shot.sourceStart!) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ["shots", i, "sourceEnd"],
              message: `Video shot ${shot.id} sourceEnd (${shot.sourceEnd}) must be > sourceStart (${shot.sourceStart})`,
            });
          } else {
            const neededWindow = requiredFrames / fps;
            if (shot.sourceStart! + neededWindow > shot.sourceEnd! + 1e-6) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["shots", i, "sourceEnd"],
                message: `Video shot ${shot.id} source window [${shot.sourceStart}, ${shot.sourceEnd}] is shorter than ${neededWindow.toFixed(4)}s`,
              });
            }
          }
        }
      }
    }

    prevEnd = shot.end;
  }

  const frameTol = 1 / fps + 1e-6;
  if (Math.abs(prevEnd - val.audioDurationSec) > frameTol) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["audioDurationSec"],
      message: `Final shot end (${prevEnd}) differs from audioDurationSec (${val.audioDurationSec}) by more than 1 frame`,
    });
  }
};

export const computeHybridShotWindows = (
  shots: HybridShot[],
  fps: number,
  totalFrames: number
): HybridShotWindow[] => {
  const windows: HybridShotWindow[] = [];
  let prevEndSec = 0;
  let prevEndFrame = 0;

  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    const startFrame = prevEndFrame;
    const endFrame =
      i === shots.length - 1
        ? totalFrames
        : Math.min(totalFrames, Math.max(startFrame + 1, Math.round(shot.end * fps)));
    const durationInFrames = Math.max(1, endFrame - startFrame);

    windows.push({
      shot,
      startFrame,
      durationInFrames,
      startSec: prevEndSec,
    });

    prevEndSec = shot.end;
    prevEndFrame = startFrame + durationInFrames;
  }

  return windows;
};

export const resolveMediaSrc = (file: string): string => {
  const trimmed = file.trim();
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }
  return staticFile(trimmed.replace(/^\/+/, ""));
};

const hashSceneIndex = (id: string): IllustratedFallbackScene => {
  let sum = 0;
  for (let i = 0; i < id.length; i++) {
    sum = (sum * 31 + id.charCodeAt(i)) >>> 0;
  }
  return ILLUSTRATED_FALLBACK_SCENES[sum % ILLUSTRATED_FALLBACK_SCENES.length];
};

const INK = "#0F172A";

const IllustratedFallbackCanvas: React.FC<{
  scene: IllustratedFallbackScene;
  frame: number;
  width: number;
  height: number;
}> = ({ scene, frame, width, height }) => {
  const uid = useId().replace(/:/g, "");
  const sway = Math.sin(frame * 0.05) * 8;
  const bob = Math.sin(frame * 0.06) * 4;
  const pulse = 0.72 + Math.sin(frame * 0.09) * 0.28;
  const rot = (frame * 0.45) % 360;

  return (
    <svg
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{
        width: "100%",
        height: "100%",
        display: "block",
      }}
      data-stage-size={`${width}x${height}`}
    >
      {scene === "sunlit_citadel" && (
        <g>
          <defs>
            <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="55%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
            <linearGradient id={`tower-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#sky-${uid})`} />
          {/* Sun & crisp volumetric beams */}
          <circle cx={1480} cy={230} r={115} fill="#FFFBEB" stroke="#F59E0B" strokeWidth={6} opacity={0.95} />
          <polygon points="1480,230 780,1080 1120,1080" fill="#FFFBEB" opacity={0.22} />
          <polygon points="1480,230 1240,1080 1620,1080" fill="#FFFBEB" opacity={0.18} />
          {/* Distant teal ridges */}
          <path d="M 0 700 L 340 490 L 690 650 L 1060 440 L 1480 620 L 1920 470 L 1920 1080 L 0 1080 Z" fill="#0F766E" />
          <path d="M 0 760 L 460 580 L 920 740 L 1380 540 L 1920 710 L 1920 1080 L 0 1080 Z" fill="#115E59" />
          {/* Citadel Fortress */}
          <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
            <rect x={1010} y={360} width={280} height={520} fill={`url(#tower-${uid})`} />
            <rect x={970} y={325} width={360} height={48} rx={6} fill="#E2E8F0" />
            <polygon points="1010,325 1150,185 1290,325" fill="#C2410C" />
            {/* Emerald banner */}
            <path
              d={`M 1150 185 L 1150 95 M 1150 98 Q ${1215 + sway} 118 1280 105 L 1260 155 Q ${1205 + sway} 165 1150 150 Z`}
              fill="#10B981"
            />
            <rect x={1105} y={460} width={90} height={150} rx={45} fill="#1E293B" />
            <rect x={1118} y={474} width={64} height={126} rx={32} fill="#38BDF8" opacity={0.85} />
          </g>
          {/* Stone terrace */}
          <path d="M 0 845 L 1920 845 L 1920 1080 L 0 1080 Z" fill="#475569" stroke={INK} strokeWidth={5} />
          <path d="M 0 845 L 1920 845 L 1920 878 L 0 878 Z" fill="#94A3B8" stroke={INK} strokeWidth={4} />
          {/* Grounded Sentinel (Connected anatomy + contoured armor + contact shadow) */}
          <g transform={`translate(760, ${720 + bob * 0.4})`}>
            <ellipse cx={0} cy={176} rx={92} ry={18} fill="rgba(15, 23, 42, 0.44)" />
            {/* Flowing cloak */}
            <path d={`M -34 -72 Q ${-98 + sway * 0.7} 28 ${-116 + sway} 145 L 20 140 L 18 -72 Z`} fill="#059669" stroke={INK} strokeWidth={5} />
            {/* Legs & boots */}
            <path d="M -26 52 L -36 172 L -4 172 L 4 60 Z" fill="#334155" stroke={INK} strokeWidth={5} />
            <path d="M 10 52 L 26 172 L 58 172 L 34 58 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            <path d="M -40 154 L -2 154 L -2 174 L -40 174 Z" fill="#0F172A" stroke={INK} strokeWidth={4} />
            <path d="M 24 154 L 62 154 L 62 174 L 24 174 Z" fill="#0F172A" stroke={INK} strokeWidth={4} />
            {/* Left articulated arm resting at hip/shield */}
            <path d="M -38 -62 L -62 -8 L -42 36" fill="none" stroke="#94A3B8" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -38 -62 L -62 -8 L -42 36" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            {/* Contoured Armored Torso + 2-tone cel shadow */}
            <path d="M -46 -74 Q 0 -86 46 -74 L 34 58 L -34 58 Z" fill="#F1F5F9" stroke={INK} strokeWidth={5} />
            <path d="M 4 -78 L 46 -74 L 34 58 L 6 58 Z" fill="#CBD5E1" />
            <path d="M -26 -58 L 26 -58 L 16 24 L -16 24 Z" fill="#10B981" stroke={INK} strokeWidth={4} />
            {/* Pauldrons */}
            <ellipse cx={-42} cy={-66} rx={20} ry={14} fill="#E2E8F0" stroke={INK} strokeWidth={4} />
            <ellipse cx={42} cy={-66} rx={20} ry={14} fill="#CBD5E1" stroke={INK} strokeWidth={4} />
            {/* Neck + Helmeted Head */}
            <rect x={-15} y={-98} width={30} height={26} fill="#475569" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-126} r={34} fill="#F8FAFC" stroke={INK} strokeWidth={5} />
            <path d="M -24 -128 L 26 -128 L 18 -108 L -18 -108 Z" fill="#0F172A" />
            <path d="M -18 -122 L 18 -122 L 14 -115 L -14 -115 Z" fill="#38BDF8" />
            {/* Right Articulated Spear Arm */}
            <path d="M 40 -62 L 78 -22 L 96 -52" fill="none" stroke="#CBD5E1" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 40 -62 L 78 -22 L 96 -52" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <line x1={96} y1={-195} x2={96} y2={170} stroke="#F59E0B" strokeWidth={8} />
            <polygon points="96,-235 80,-190 112,-190" fill="#FDE047" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {scene === "emerald_foundry" && (
        <g>
          <defs>
            <linearGradient id={`foundry-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CCFBF1" />
              <stop offset="55%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0F766E" />
            </linearGradient>
            <radialGradient id={`core-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="45%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#foundry-${uid})`} />
          {/* Background brass pipes & rotating gears (kept clear of y=200..300 callout negative space) */}
          <g stroke={INK} strokeWidth={5}>
            <rect x={120} y={0} width={52} height={900} fill="#D97706" />
            <rect x={1740} y={0} width={52} height={900} fill="#D97706" />
            <rect x={172} y={96} width={1568} height={34} fill="#F59E0B" />
          </g>
          <g transform={`translate(1320, 460) rotate(${rot})`} stroke={INK} strokeWidth={5}>
            <circle cx={0} cy={0} r={140} fill="#F59E0B" />
            <circle cx={0} cy={0} r={88} fill="#115E59" />
            <circle cx={0} cy={0} r={34} fill="#FDE68A" />
          </g>
          {/* Glowing Reactor Core */}
          <circle cx={1080} cy={490} r={220 * (0.94 + pulse * 0.08)} fill={`url(#core-${uid})`} />
          <polygon
            points="1080,310 1190,490 1080,670 970,490"
            fill="#A7F3D0"
            stroke={INK}
            strokeWidth={6}
            transform={`translate(0, ${bob * 1.4})`}
          />
          {/* Foundry Floor */}
          <rect x={0} y={840} width={1920} height={240} fill="#134E4A" stroke={INK} strokeWidth={5} />
          {/* Artificer Character (Contoured tunic + both articulated arms + contact shadow) */}
          <g transform={`translate(620, ${715 + bob * 0.35})`}>
            <ellipse cx={0} cy={176} rx={86} ry={16} fill="rgba(15, 23, 42, 0.42)" />
            <path d="M -26 52 L -36 172 L -6 172 L 4 58 Z" fill="#0F172A" stroke={INK} strokeWidth={5} />
            <path d="M 12 52 L 24 172 L 54 172 L 36 58 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            {/* Left arm behind waist */}
            <path d="M -42 -60 L -68 -8 L -48 34" fill="none" stroke="#D97706" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -42 -60 L -68 -8 L -48 34" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            {/* Contoured Tunic */}
            <path d="M -48 -72 Q 0 -84 48 -72 L 36 60 L -36 60 Z" fill="#F59E0B" stroke={INK} strokeWidth={5} />
            <path d="M 4 -76 L 48 -72 L 36 60 L 6 60 Z" fill="#D97706" />
            <rect x={-16} y={-96} width={32} height={24} fill="#334155" stroke={INK} strokeWidth={4} />
            <path d="M -38 -118 Q 0 -175 38 -118 L 32 -88 L -32 -88 Z" fill="#059669" stroke={INK} strokeWidth={5} />
            <rect x={-20} y={-120} width={40} height={14} rx={6} fill="#A7F3D0" stroke={INK} strokeWidth={3} />
            {/* Right casting arm */}
            <path d="M 42 -62 L 105 -88 L 145 -96" fill="none" stroke="#FCD34D" strokeWidth={18} strokeLinecap="round" />
            <path d="M 42 -62 L 105 -88 L 145 -96" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <circle cx={155} cy={-98} r={16} fill="#34D399" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {scene === "cobalt_observatory" && (
        <g>
          <defs>
            <linearGradient id={`obs-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DBEAFE" />
              <stop offset="58%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1E3A8A" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#obs-${uid})`} />
          {/* Ringed Planet */}
          <g transform="translate(1420, 270)">
            <circle cx={0} cy={0} r={110} fill="#FDE68A" stroke={INK} strokeWidth={5} />
            <ellipse cx={0} cy={0} rx={210} ry={48} fill="none" stroke="#FFFFFF" strokeWidth={12} transform="rotate(-18)" />
          </g>
          {/* Astrolabe Brass Rings */}
          <g transform={`translate(960, 490) rotate(${rot * 0.4})`} fill="none" stroke="#FBBF24" strokeWidth={10}>
            <circle cx={0} cy={0} r={310} opacity={0.85} />
            <ellipse cx={0} cy={0} rx={310} ry={115} transform="rotate(28)" opacity={0.75} />
            <ellipse cx={0} cy={0} rx={310} ry={115} transform="rotate(-28)" opacity={0.75} />
          </g>
          {/* Marble Parapet */}
          <rect x={0} y={820} width={1920} height={260} fill="#F8FAFC" stroke={INK} strokeWidth={5} />
          <rect x={0} y={795} width={1920} height={36} fill="#E2E8F0" stroke={INK} strokeWidth={5} />
          {/* Strategist Figure */}
          <g transform={`translate(710, ${690 + bob * 0.3})`}>
            <ellipse cx={0} cy={176} rx={78} ry={15} fill="rgba(15, 23, 42, 0.36)" />
            <path d={`M -34 -74 Q ${-82 + sway * 0.5} 30 ${-92 + sway * 0.8} 152 L 24 150 L 20 -74 Z`} fill="#1D4ED8" stroke={INK} strokeWidth={5} />
            <path d="M -22 50 L -30 172 L 0 172 L 6 56 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            <path d="M 10 50 L 22 172 L 50 172 L 32 56 Z" fill="#334155" stroke={INK} strokeWidth={5} />
            <path d="M -40 -78 L 40 -78 L 30 58 L -30 58 Z" fill="#F8FAFC" stroke={INK} strokeWidth={5} />
            <rect x={-14} y={-96} width={28} height={24} fill="#FDBA74" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-124} r={32} fill="#FDE68A" stroke={INK} strokeWidth={5} />
            <path d="M -32 -128 Q 0 -164 34 -128 L 28 -144 Q 0 -168 -28 -144 Z" fill="#1E3A8A" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}

      {scene === "crimson_arena" && (
        <g>
          <defs>
            <linearGradient id={`arena-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFEDD5" />
              <stop offset="55%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#arena-${uid})`} />
          {/* Basalt Pillars */}
          <g stroke={INK} strokeWidth={5} fill="#431407">
            <rect x={210} y={220} width={120} height={640} />
            <rect x={1560} y={190} width={135} height={670} />
          </g>
          {/* Dynamic Kinetic Shockwave */}
          <path
            d={`M 420 560 Q 960 ${260 - bob * 3} 1500 560`}
            fill="none"
            stroke="#FEF08A"
            strokeWidth={14}
            strokeLinecap="round"
            opacity={0.78}
          />
          <rect x={0} y={840} width={1920} height={240} fill="#7C2D12" stroke={INK} strokeWidth={5} />
          {/* Crimson Champion */}
          <g transform={`translate(960, ${705 + bob * 0.4})`}>
            <ellipse cx={0} cy={176} rx={94} ry={18} fill="rgba(15, 23, 42, 0.45)" />
            <path d="M -28 54 L -48 172 L -14 172 L 4 62 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
            <path d="M 12 54 L 34 172 L 68 172 L 38 62 Z" fill="#7F1D1D" stroke={INK} strokeWidth={5} />
            <path d="M -52 -82 L 52 -82 L 38 62 L -38 62 Z" fill="#EF4444" stroke={INK} strokeWidth={5} />
            <polygon points="-24,-64 24,-64 0,8" fill="#FBBF24" stroke={INK} strokeWidth={4} />
            <rect x={-16} y={-100} width={32} height={24} fill="#7F1D1D" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-128} r={34} fill="#DC2626" stroke={INK} strokeWidth={5} />
            <path d="M -20 -132 L 20 -132 L 14 -116 L -14 -116 Z" fill="#FEF08A" stroke={INK} strokeWidth={3} />
            <path d="M -50 -68 L -102 -20 L -88 22" fill="none" stroke="#FBBF24" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M 50 -68 L 105 -32 L 136 -74" fill="none" stroke="#FBBF24" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      )}

      {scene === "alabaster_sanctum" && (
        <g>
          <defs>
            <linearGradient id={`sanc-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="62%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#sanc-${uid})`} />
          {/* Cathedral Lancet Windows */}
          {[420, 960, 1500].map((wx, idx) => (
            <g key={wx} stroke={INK} strokeWidth={5}>
              <path
                d={`M ${wx - 110} 760 L ${wx - 110} 320 Q ${wx} 130 ${wx + 110} 320 L ${wx + 110} 760 Z`}
                fill={idx === 1 ? "#10B981" : "#38BDF8"}
                opacity={0.85}
              />
              <line x1={wx} y1={210} x2={wx} y2={760} stroke="#FEF08A" strokeWidth={6} />
            </g>
          ))}
          {/* Stepped Dais & Sovereign Throne */}
          <g stroke={INK} strokeWidth={5}>
            <rect x={540} y={845} width={840} height={60} fill="#CBD5E1" />
            <rect x={640} y={785} width={640} height={60} fill="#F1F5F9" />
            <path d="M 850 785 L 850 470 L 960 390 L 1070 470 L 1070 785 Z" fill="#F8FAFC" />
            <rect x={890} y={530} width={140} height={175} rx={12} fill="#10B981" />
          </g>
          <polygon points="100,0 560,0 1180,1080 580,1080" fill="#FFFFFF" opacity={0.22} />
        </g>
      )}

      {scene === "amber_market" && (
        <g>
          <defs>
            <linearGradient id={`mkt-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="56%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <rect width={1920} height={1080} fill={`url(#mkt-${uid})`} />
          {/* Sandstone Arches */}
          <g stroke={INK} strokeWidth={5} fill="#FDE68A">
            <path d="M 160 850 L 160 360 Q 380 180 600 360 L 600 850 L 500 850 L 500 430 Q 380 310 260 430 L 260 850 Z" />
            <path d="M 1260 850 L 1260 320 Q 1500 140 1740 320 L 1740 850 L 1630 850 L 1630 390 Q 1500 260 1370 390 L 1370 850 Z" />
          </g>
          {/* Hanging Lanterns */}
          {[380, 960, 1500].map((lx, i) => (
            <g key={lx} transform={`translate(${lx}, ${220 + (i % 2) * 45}) rotate(${sway * 0.45})`}>
              <line x1={0} y1={-220} x2={0} y2={0} stroke={INK} strokeWidth={4} />
              <rect x={-22} y={0} width={44} height={64} rx={12} fill="#FEF08A" stroke={INK} strokeWidth={4} />
            </g>
          ))}
          <rect x={0} y={845} width={1920} height={235} fill="#92400E" stroke={INK} strokeWidth={5} />
          {/* Cloaked Courier */}
          <g transform={`translate(930, ${715 + bob * 0.35})`}>
            <ellipse cx={0} cy={176} rx={82} ry={16} fill="rgba(15, 23, 42, 0.4)" />
            <path d="M -24 52 L -32 172 L -2 172 L 6 58 Z" fill="#1E293B" stroke={INK} strokeWidth={5} />
            <path d="M 12 52 L 24 172 L 54 172 L 36 58 Z" fill="#334155" stroke={INK} strokeWidth={5} />
            <path d="M -44 -76 L 44 -76 L 52 64 L -52 64 Z" fill="#0D9488" stroke={INK} strokeWidth={5} />
            <rect x={-14} y={-96} width={28} height={24} fill="#FDBA74" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-124} r={32} fill="#FDE68A" stroke={INK} strokeWidth={5} />
            <rect x={20} y={-10} width={42} height={54} rx={8} fill="#38BDF8" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      )}
    </svg>
  );
};

const AmbientOverlay: React.FC<{
  ambient: BeatAmbientPreset;
  frame: number;
  width: number;
  height: number;
}> = ({ ambient, frame, width, height }) => {
  if (ambient === "none") return null;

  if (ambient === "glow_pulse") {
    const glowOpacity = 0.16 + Math.sin(frame * 0.08) * 0.1;
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse 70% 55% at 50% 44%, rgba(254, 240, 138, ${glowOpacity.toFixed(3)}) 0%, transparent 72%)`,
        }}
      />
    );
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      {ambient === "fire_embers" &&
        Array.from({ length: 28 }).map((_, i) => {
          const baseX = ((i * 173 + 90) % (width - 80)) + 40;
          const speed = 2.2 + (i % 5) * 0.85;
          const py = ((i * 197 - frame * speed) % height + height) % height;
          const px = baseX + Math.sin(frame * 0.05 + i) * 26;
          const r = 2.5 + (i % 4) * 1.4;
          const flicker = 0.55 + 0.45 * Math.sin(frame * 0.15 + i);
          return (
            <circle
              key={`ember-${i}`}
              cx={px.toFixed(1)}
              cy={py.toFixed(1)}
              r={r}
              fill={i % 2 === 0 ? "#FDBA74" : "#FEF08A"}
              opacity={(0.45 + (i % 3) * 0.15) * flicker}
            />
          );
        })}

      {ambient === "rain" &&
        Array.from({ length: 34 }).map((_, i) => {
          const rx = ((i * 191 + frame * 7) % (width + 180)) - 90;
          const ry = ((i * 223 + frame * 32) % (height + 160)) - 80;
          const len = 42 + (i % 4) * 20;
          return (
            <line
              key={`rain-${i}`}
              x1={rx}
              y1={ry}
              x2={rx - len * 0.24}
              y2={ry + len}
              stroke="#E0F2FE"
              strokeWidth={2.2}
              opacity={0.28 + (i % 3) * 0.1}
              strokeLinecap="round"
            />
          );
        })}

      {ambient === "snow" &&
        Array.from({ length: 30 }).map((_, i) => {
          const baseX = ((i * 157 + 60) % (width - 80)) + 40;
          const speed = 1.6 + (i % 4) * 0.65;
          const py = ((i * 181 + frame * speed) % (height + 60)) - 30;
          const px = baseX + Math.sin(frame * 0.035 + i * 0.9) * 32;
          const r = 3 + (i % 4) * 1.6;
          return (
            <circle
              key={`snow-${i}`}
              cx={px.toFixed(1)}
              cy={py.toFixed(1)}
              r={r}
              fill="#FFFFFF"
              opacity={0.45 + (i % 4) * 0.12}
            />
          );
        })}
    </svg>
  );
};

export interface IllustratedBeatStageProps {
  shot: HybridShot;
  durationInFrames: number;
  stageWidth?: number;
  stageHeight?: number;
  hideOverlays?: boolean;
  muted?: boolean;
}

/**
 * Tier 2 Hybrid Beat Stage supporting:
 * - kind="still": external <Img> or bright procedural flat-vector fallback with locked / gentle_push / wide_pan motion
 * - kind="video": <OffthreadVideo> at native playbackRate={1} with trimBefore/trimAfter frame windows (or fallback if file omitted)
 * - Optional local ambient overlays (fire_embers, rain, snow, glow_pulse)
 * - Optional selective CurvedCalloutLabel in negative space
 * - Hard cuts by default (fadeInFrames = 0)
 */
export const IllustratedBeatStage: React.FC<IllustratedBeatStageProps> = ({
  shot,
  durationInFrames,
  stageWidth,
  stageHeight,
  hideOverlays = false,
  muted = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: videoWidth, height: videoHeight } = useVideoConfig();

  const w = stageWidth ?? videoWidth;
  const h = stageHeight ?? videoHeight;

  const fadeInFrames = shot.fadeInFrames ?? 0;
  const opacity =
    fadeInFrames > 0
      ? interpolate(frame, [0, fadeInFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const hasFile = typeof shot.file === "string" && shot.file.trim().length > 0;
  const resolvedScene = shot.fallbackScene ?? hashSceneIndex(shot.id);
  const motion: BeatMotionPreset = shot.motion ?? "gentle_push";
  const ambient: BeatAmbientPreset = shot.ambient ?? "none";
  const baseScale = shot.scale ?? 1;

  const progress = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));

  let stillScale = baseScale;
  let stillTranslateX = 0;

  if (motion === "locked") {
    stillScale = baseScale;
    stillTranslateX = 0;
  } else if (motion === "gentle_push") {
    stillScale =
      baseScale *
      interpolate(progress, [0, 1], [1.0, 1.05], {
        easing: Easing.inOut(Easing.sin),
      });
  } else if (motion === "wide_pan") {
    stillScale = Math.max(1.06, baseScale * 1.06);
    stillTranslateX = interpolate(progress, [0, 1], [-28, 28], {
      easing: Easing.inOut(Easing.sin),
    });
  }

  const trimBefore =
    shot.sourceStart !== undefined ? Math.max(0, Math.round(shot.sourceStart * fps)) : undefined;
  const trimAfter =
    shot.sourceEnd !== undefined ? Math.round(shot.sourceEnd * fps) : undefined;

  return (
    <AbsoluteFill style={{ overflow: "hidden", opacity, backgroundColor: "#0F172A" }}>
      {shot.kind === "video" && hasFile ? (
        <OffthreadVideo
          src={resolveMediaSrc(shot.file!)}
          muted={muted}
          playbackRate={1}
          trimBefore={trimBefore}
          trimAfter={trimAfter}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />
      ) : (
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform:
              shot.kind === "still"
                ? `translate3d(${stillTranslateX.toFixed(2)}px, 0, 0) scale(${stillScale.toFixed(4)})`
                : `scale(${baseScale.toFixed(4)})`,
            transformOrigin: "center center",
          }}
        >
          {hasFile ? (
            <Img
              src={resolveMediaSrc(shot.file!)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          ) : (
            <IllustratedFallbackCanvas scene={resolvedScene} frame={frame} width={w} height={h} />
          )}
        </div>
      )}

      {!hideOverlays ? (
        <AmbientOverlay ambient={ambient} frame={frame} width={w} height={h} />
      ) : null}

      {!hideOverlays && shot.callout ? (
        <CurvedCalloutLabel {...shot.callout} stageWidth={w} stageHeight={h} />
      ) : null}
    </AbsoluteFill>
  );
};
