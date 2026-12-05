import React from "react";
import { AbsoluteFill, Audio, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera25DStage, DepthLayer, HandDrawnArrow } from "../explainer25d/Camera25D";
import {
  CrowdFigure25D,
  Doom25DRig,
  Sentinel25DRig,
  UniverseIncursionDiagram,
} from "../explainer25d/CartoonRigs25D";

export interface Doom25DProofProps {
  audioSrc?: string;
}

export const Doom25DProof: React.FC<Doom25DProofProps> = ({
  audioSrc = "projects/doom_collector/cold_open.wav",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 4 rapid visual beats across 15 seconds (450 frames @ 30fps):
  // Beat 1 (0-125):   "Everyone watching the Doomsday leaks thinks Doctor Doom is starting a war."
  // Beat 2 (125-250): "Sentinels dropping out of the sky. Ambushes hitting the X-Men."
  // Beat 3 (250-365): "Heroes getting pulled into collisions across universes. It looks like an invasion."
  // Beat 4 (365-450): "It isn't." -> Hard snap-cut reveal

  const isBeat1 = frame < 125;
  const isBeat2 = frame >= 125 && frame < 250;
  const isBeat3 = frame >= 250 && frame < 365;
  const isBeat4 = frame >= 365;

  // --- BEAT 1: Latverian Parapet + Matte 2.5D Doom ---
  const b1Zoom = interpolate(frame, [0, 125], [1.0, 1.14], { extrapolateRight: "clamp" });
  const b1RotY = interpolate(frame, [0, 125], [-4, 3], { extrapolateRight: "clamp" });
  const b1EyeX = interpolate(frame, [0, 45, 75, 125], [0, -4, 4, 0], { extrapolateRight: "clamp" });

  // --- BEAT 2: Sentinels Dropping + Panicked X-Men Crowd ---
  const b2Local = Math.max(0, frame - 125);
  const b2Drop = spring({ frame: b2Local, fps, config: { damping: 14, stiffness: 90 } });
  const b2CamY = interpolate(b2Local, [0, 125], [-70, 45], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const b2Zoom = interpolate(b2Local, [0, 125], [1.06, 1.16], { extrapolateRight: "clamp" });
  const crowdEyeX = Math.sin(b2Local * 0.25) * 3;

  // --- BEAT 3: Multiverse Collision Diagram ---
  const b3Local = Math.max(0, frame - 250);
  const b3Prog = interpolate(b3Local, [0, 95], [0, 1], { extrapolateRight: "clamp" });
  const b3Zoom = interpolate(b3Local, [0, 115], [0.96, 1.12], { extrapolateRight: "clamp" });
  const stampPop = spring({ frame: b3Local - 68, fps, config: { damping: 12, stiffness: 200 } });

  // --- BEAT 4: "It isn't." Snap-Cut Close-Up ---
  const b4Local = Math.max(0, frame - 365);
  const b4Zoom = interpolate(b4Local, [0, 85], [1.38, 1.56], {
    easing: Easing.out(Easing.quad),
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A0E13" }}>
      {audioSrc ? <Audio src={staticFile(audioSrc)} /> : null}

      {/* ================= BEAT 1 ================= */}
      {isBeat1 && (
        <Camera25DStage zoom={b1Zoom} rotateY={b1RotY} bgColor="#0C1414">
          {/* Far Sky & Gothic Castle Silhouette */}
          <DepthLayer z={-260} blur={3}>
            <svg width="1920" height="1080" viewBox="0 0 1920 1080">
              <defs>
                <radialGradient id="b1Sky" cx="50%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#1B3B32" />
                  <stop offset="100%" stopColor="#080D11" />
                </radialGradient>
              </defs>
              <rect width="1920" height="1080" fill="url(#b1Sky)" />
              {/* Distant Spire Silhouettes */}
              <path
                d="M 0 1080 L 0 580 L 180 580 L 240 240 L 300 580 L 1600 580 L 1670 210 L 1740 580 L 1920 580 L 1920 1080 Z"
                fill="#0A1014"
              />
            </svg>
          </DepthLayer>

          {/* Midground Matte Doctor Doom */}
          <DepthLayer z={0}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 235,
                transform: "translateX(-50%)",
              }}
            >
              <Doom25DRig scale={1.32} eyeX={b1EyeX} browMood={frame > 65 ? "narrow" : "calm"} />
            </div>
          </DepthLayer>

          {/* Foreground Drifting Embers */}
          <DepthLayer z={130} blur={1.5}>
            <svg width="1920" height="1080" viewBox="0 0 1920 1080">
              {[240, 480, 740, 1180, 1490, 1710].map((ex, idx) => (
                <circle
                  key={idx}
                  cx={ex + Math.sin(frame * 0.04 + idx) * 28}
                  cy={(980 - frame * (2.2 + (idx % 3))) % 1080}
                  r={4 + (idx % 3) * 2}
                  fill="#34FFA9"
                  opacity={0.55}
                />
              ))}
            </svg>
          </DepthLayer>

          <HandDrawnArrow
            startFrame={26}
            label="doctor doom"
            x={180}
            y={310}
            curvePath="M 455 342 Q 615 320 740 410"
            tipX={742}
            tipY={412}
            tipAngle={38}
          />
        </Camera25DStage>
      )}

      {/* ================= BEAT 2 ================= */}
      {isBeat2 && (
        <Camera25DStage y={b2CamY} zoom={b2Zoom} rotateX={2} bgColor="#120E19">
          {/* Far Storm Sky */}
          <DepthLayer z={-280} blur={4}>
            <svg width="1920" height="1080" viewBox="0 0 1920 1080">
              <defs>
                <linearGradient id="b2Sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#261630" />
                  <stop offset="100%" stopColor="#0C0A12" />
                </linearGradient>
              </defs>
              <rect width="1920" height="1080" fill="url(#b2Sky)" />
              <ellipse cx="420" cy="360" rx="460" ry="110" fill="#1C1329" opacity={0.75} />
              <ellipse cx="1480" cy="300" rx="520" ry="120" fill="#1C1329" opacity={0.75} />
            </svg>
          </DepthLayer>

          {/* Midground Dropping Sentinels */}
          <DepthLayer z={-40}>
            <div
              style={{
                position: "absolute",
                left: 250,
                top: interpolate(b2Drop, [0, 1], [-460, 120]),
              }}
            >
              <Sentinel25DRig scale={0.95} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 770,
                top: interpolate(b2Drop, [0, 1], [-540, 50]),
              }}
            >
              <Sentinel25DRig scale={1.15} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 1320,
                top: interpolate(b2Drop, [0, 1], [-420, 145]),
              }}
            >
              <Sentinel25DRig scale={0.92} />
            </div>
          </DepthLayer>

          {/* Foreground Panicked X-Men / Hero Crowd Looking Up */}
          <DepthLayer z={110}>
            <div
              style={{
                position: "absolute",
                bottom: -20,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "space-around",
                padding: "0 180px",
              }}
            >
              {["#264466", "#5E2B3B", "#2D4D3E", "#4A3A63", "#2A475C"].map((col, idx) => (
                <div
                  key={idx}
                  style={{
                    transform: `translateY(${Math.sin(b2Local * 0.22 + idx) * 6}px)`,
                  }}
                >
                  <CrowdFigure25D color={col} eyeX={crowdEyeX} eyeY={-5} scale={1.2} />
                </div>
              ))}
            </div>
          </DepthLayer>

          <HandDrawnArrow
            startFrame={148}
            label="sentinels"
            x={1420}
            y={74}
            curvePath="M 1405 110 Q 1270 115 1175 185"
            tipX={1172}
            tipY={188}
            tipAngle={142}
          />
        </Camera25DStage>
      )}

      {/* ================= BEAT 3 ================= */}
      {isBeat3 && (
        <Camera25DStage zoom={b3Zoom} bgColor="#0B0F17">
          <DepthLayer z={0}>
            <UniverseIncursionDiagram progress={b3Prog} />
          </DepthLayer>

          <HandDrawnArrow
            startFrame={268}
            label="earth-616"
            x={210}
            y={250}
            curvePath="M 430 285 Q 560 285 655 395"
            tipX={658}
            tipY={398}
            tipAngle={48}
          />

          <HandDrawnArrow
            startFrame={284}
            label="colliding worlds"
            x={1330}
            y={740}
            curvePath="M 1315 765 Q 1190 755 1120 675"
            tipX={1118}
            tipY={672}
            tipAngle={-135}
          />

          {b3Local >= 68 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 135,
                transform: `translateX(-50%) scale(${stampPop}) rotate(-4deg)`,
                padding: "14px 36px",
                border: "6px solid #FF4D5E",
                borderRadius: 12,
                color: "#FF4D5E",
                fontFamily: "Inter, system-ui, sans-serif",
                fontWeight: 900,
                fontSize: 54,
                letterSpacing: "0.08em",
                backgroundColor: "rgba(18, 8, 12, 0.78)",
              }}
            >
              INVASION?
            </div>
          )}
        </Camera25DStage>
      )}

      {/* ================= BEAT 4 ================= */}
      {isBeat4 && (
        <Camera25DStage zoom={b4Zoom} y={-90} handheld={0.45} bgColor="#06080B">
          <DepthLayer z={0}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 195,
                transform: "translateX(-50%)",
              }}
            >
              <Doom25DRig scale={1.38} browMood="angry" eyeGlow={1} breathSpeed={0.5} />
            </div>
          </DepthLayer>

          <HandDrawnArrow
            startFrame={382}
            label="a distraction"
            x={1240}
            y={360}
            curvePath="M 1225 395 Q 1110 385 1030 435"
            tipX={1027}
            tipY={437}
            tipAngle={152}
            accentColor="#34FFA9"
          />
        </Camera25DStage>
      )}
    </AbsoluteFill>
  );
};