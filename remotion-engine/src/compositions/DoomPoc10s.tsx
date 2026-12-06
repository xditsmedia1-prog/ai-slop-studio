import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadStudioFonts } from "../theme/palettes";
import {
  EditorialCallout,
  ParallaxCharacter,
  ParallaxStage25D,
} from "../explainer25d/ParallaxStage25D";

export const DOOM_POC_10S_FRAMES = 320;
const V2_AUDIO_START_FRAME = 3707;

export interface DoomPoc10sProps {
  audioSrc?: string;
  bgmSrc?: string;
  startFrom?: number;
}

const OverheadLightCones: React.FC<{ flickerSeed: number; opacity: number }> = ({
  flickerSeed,
  opacity,
}) => {
  // Subtle cold fluorescent flicker for underground bunker establishing shot
  const flicker =
    0.72 +
    0.2 * Math.sin(flickerSeed * 0.55) +
    (flickerSeed % 19 === 0 || flickerSeed % 29 === 0 ? -0.22 : 0.08);
  const coneOpacity = Math.max(0.18, Math.min(1, flicker)) * opacity;

  return (
    <svg
      width="1920"
      height="1080"
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="bunkerConeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#CBE8E4" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#6BA39E" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#091114" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g opacity={coneOpacity}>
        <polygon points="440,0 590,0 770,960 260,960" fill="url(#bunkerConeGrad)" />
        <polygon points="885,0 1035,0 1245,980 675,980" fill="url(#bunkerConeGrad)" />
        <polygon points="1330,0 1480,0 1660,960 1150,960" fill="url(#bunkerConeGrad)" />
      </g>
    </svg>
  );
};

const LatverianSigilOverlay: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  // Beat 3 begins at f231 ("...entrapped inside glowing green Latverian sigils.")
  const localF = Math.max(0, frame - 231);
  if (frame < 226) return null;

  const etchProg = interpolate(frame, [226, 256], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Containment beams snap violently upward right on "entrapped" (f231)
  const trapSnap = spring({
    frame: localF,
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.65 },
  });
  const sigilRot = localF * 0.85;
  const beamHeight = interpolate(trapSnap, [0, 1], [0, 1080]);
  const beamPulse = 0.72 + 0.22 * Math.sin(localF * 0.35);

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {/* Floor perspective Latverian magic sigil rings under Hulk's feet */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: -35,
          width: 960,
          height: 520,
          transform: "translateX(-50%) perspective(820px) rotateX(68deg)",
          transformOrigin: "50% 50%",
          opacity: etchProg,
        }}
      >
        <svg width="960" height="520" viewBox="-480 -260 960 520" style={{ overflow: "visible" }}>
          <defs>
            <radialGradient id="sigilFloorGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10F59A" stopOpacity="0.48" />
              <stop offset="62%" stopColor="#0E9F6E" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#061410" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="0" cy="0" r="245" fill="url(#sigilFloorGlow)" />
          <g transform={`rotate(${sigilRot})`}>
            <circle
              cx="0"
              cy="0"
              r="228"
              fill="none"
              stroke="#34FFA9"
              strokeWidth={7}
              strokeDasharray="1450"
              strokeDashoffset={(1 - etchProg) * 1450}
            />
            <circle
              cx="0"
              cy="0"
              r="186"
              fill="none"
              stroke="#10F59A"
              strokeWidth={4}
              strokeDasharray="24 14"
            />
            {/* Hexagonal Latverian seal */}
            <polygon
              points="0,-212 184,-106 184,106 0,212 -184,106 -184,-106"
              fill="none"
              stroke="#86EFAC"
              strokeWidth={5}
              opacity={0.9}
            />
            <polygon
              points="0,-168 145,84 -145,84"
              fill="none"
              stroke="#34FFA9"
              strokeWidth={4}
              opacity={0.85}
            />
            <polygon
              points="0,168 145,-84 -145,-84"
              fill="none"
              stroke="#34FFA9"
              strokeWidth={4}
              opacity={0.85}
            />
            {/* Perimeter rune ticks */}
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return (
                <line
                  key={i}
                  x1={Math.cos(a) * 195}
                  y1={Math.sin(a) * 195}
                  x2={Math.cos(a) * 226}
                  y2={Math.sin(a) * 226}
                  stroke="#A7F3D0"
                  strokeWidth={5}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* Vertical glowing emerald containment pillars snapping upward on "entrapped" */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, opacity: trapSnap * beamPulse }}
      >
        <defs>
          <linearGradient id="beamShaftGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#34FFA9" stopOpacity="0.65" />
            <stop offset="60%" stopColor="#10F59A" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#10F59A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[610, 745, 960, 1175, 1310].map((bx, i) => {
          const w = bx === 960 ? 54 : 32;
          return (
            <g key={i}>
              <rect
                x={bx - w / 2}
                y={1040 - beamHeight}
                width={w}
                height={beamHeight}
                fill="url(#beamShaftGrad)"
              />
              <line
                x1={bx}
                y1={1040}
                x2={bx}
                y2={1040 - beamHeight}
                stroke="#A7F3D0"
                strokeWidth={bx === 960 ? 4 : 2.5}
                opacity={0.78}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export const DoomPoc10s: React.FC<DoomPoc10sProps> = ({
  audioSrc = "projects/doom_collector_v2/doom_v2_master.wav",
  bgmSrc = "projects/doom_collector_v2/doom_v2_bgm.wav",
  startFrom = V2_AUDIO_START_FRAME,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [fontHandle] = useState(() => delayRender("Load DoomPoc10s studio fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  // Smooth 15-frame fade-in & fade-out on cinematic BGM (~0.16)
  const bgmVol = interpolate(frame, [0, 15, 305, 320], [0, 0.16, 0.16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3-Beat Camera Choreography (locked to f3707->f4027 audio)
  // Beat 1 (f0->61):   1.00 -> 1.03 establishing push-in
  // Beat 2 (f62->230): Hulk surfaces center; Doom glides FG-left at 1.35x parallax
  // Beat 3 (f231->320): 1.03 -> 1.08 rack-focus push-in + sigil entrapment
  const zoom =
    frame <= 61
      ? interpolate(frame, [0, 61], [1.0, 1.03], { extrapolateRight: "clamp" })
      : frame <= 230
        ? interpolate(frame, [62, 230], [1.03, 1.045], { extrapolateRight: "clamp" })
        : interpolate(frame, [231, 320], [1.03, 1.08], {
            easing: Easing.out(Easing.cubic),
            extrapolateRight: "clamp",
          });

  const panX =
    frame <= 61
      ? interpolate(frame, [0, 61], [-22, -6])
      : frame <= 230
        ? interpolate(frame, [62, 230], [-6, 28])
        : interpolate(frame, [231, 320], [28, 12]);

  const bgBlur =
    frame < 231
      ? interpolate(frame, [0, 180], [4.5, 6.2], { extrapolateRight: "clamp" })
      : interpolate(frame, [231, 275], [6.2, 6.8], { extrapolateRight: "clamp" });

  // Beat 2: Hulk rises & scales into center midground (f62..f230), holds into Beat 3
  const hulkEnter = spring({
    frame: Math.max(0, frame - 60),
    fps,
    config: { damping: 16, stiffness: 95, mass: 0.9 },
  });
  const hulkVisible = frame >= 56;
  const hulkScale = frame < 56 ? 0.85 : interpolate(hulkEnter, [0, 1], [0.88, 1.0]);
  const hulkTop = frame < 56 ? 420 : interpolate(hulkEnter, [0, 1], [360, 215]);
  // Provoked rage rumble ramps up during "provoked until the monster surfaces" (~f160..f230) & trap shake (f231+)
  const hulkRumble =
    frame >= 231
      ? interpolate(frame, [231, 255, 320], [5.5, 3.2, 1.8], { extrapolateRight: "clamp" })
      : frame >= 158
        ? interpolate(frame, [158, 195, 230], [0.6, 2.4, 2.0], { extrapolateRight: "clamp" })
        : 0;

  // Beat 2->3: Doom FG cutout glides smoothly across foreground-left
  const doomEnter = interpolate(frame, [64, 215], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const doomLeft = interpolate(doomEnter, [0, 1], [-185, 68]);
  const doomOpacity = interpolate(frame, [62, 78], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Beat 3: Emerald rim-light wash when sigils ignite
  const rimIntensity =
    frame >= 231
      ? interpolate(frame, [231, 248, 320], [0, 0.28, 0.22], { extrapolateRight: "clamp" })
      : 0;
  const hulkRimFilter =
    frame >= 231
      ? "drop-shadow(0px 0px 22px rgba(16, 245, 154, 0.48))"
      : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090D" }}>
      {audioSrc ? <Audio src={staticFile(audioSrc)} startFrom={startFrom} volume={1.0} /> : null}
      {bgmSrc ? <Audio src={staticFile(bgmSrc)} startFrom={startFrom} volume={bgmVol} /> : null}

      <ParallaxStage25D
        zoom={zoom}
        panX={panX}
        panY={frame >= 231 ? -8 : 0}
        bgBlur={bgBlur}
        fgBlur={1.5}
        rimWashColor={rimIntensity > 0 ? `rgba(16, 245, 154, ${rimIntensity})` : undefined}
        bgLayer={
          <AbsoluteFill>
            <Img
              src={staticFile("projects/doom_collector_v2/art/bg_bunker.png")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
            <OverheadLightCones flickerSeed={frame} opacity={frame < 231 ? 0.92 : 0.45} />
          </AbsoluteFill>
        }
        midLayer={
          <AbsoluteFill>
            {hulkVisible && (
              <ParallaxCharacter
                src="projects/doom_collector_v2/art/char_hulk_cutout.png"
                left={610}
                top={hulkTop}
                width={700}
                scale={hulkScale}
                opacity={interpolate(frame, [56, 70], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })}
                breathAmp={4.5}
                rumblePx={hulkRumble}
                extraFilter={hulkRimFilter}
              />
            )}
            <LatverianSigilOverlay frame={frame} fps={fps} />
          </AbsoluteFill>
        }
        fgLayer={
          frame >= 62 ? (
            <ParallaxCharacter
              src="projects/doom_collector_v2/art/char_doom_cutout.png"
              left={doomLeft}
              top={295}
              width={590}
              opacity={doomOpacity}
              showContactShadow={false}
              breathAmp={3}
              breathSpeed={1.6}
            />
          ) : null
        }
        overlayLayer={
          <AbsoluteFill>
            <EditorialCallout
              kicker="TARGET 01 // -2 MILES"
              title="THE HULK"
              top={72}
              right={72}
              startFrame={8}
              exitFrame={295}
            />
          </AbsoluteFill>
        }
      />
    </AbsoluteFill>
  );
};
