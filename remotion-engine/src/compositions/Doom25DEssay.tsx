import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Camera25DStage, DepthLayer, HandDrawnArrow } from "../explainer25d/Camera25D";
import {
  Doom25DRig,
  Sentinel25DRig,
  UniverseIncursionDiagram,
} from "../explainer25d/CartoonRigs25D";
import { HeroFigure25D, type HeroId } from "../explainer25d/HeroRigs25D";
import {
  CastleSkyBackdrop,
  ChessTrapVisual,
  ConduitDossierVisual,
  FamilyPortraitWallVisual,
  FrontBackDoorSplit,
  GriefEgoLockVisual,
  LivingGauntletMatrix,
  PressureCardsVisual,
  ThanosGauntletVisual,
} from "../explainer25d/DoomSceneVisuals25D";

export const DOOM_25D_TOTAL_FRAMES = 12468;

export interface Doom25DEssayProps {
  audioSrc?: string;
  bgmSrc?: string;
}

const DriftingEmbers: React.FC<{ color?: string; count?: number }> = ({
  color = "#34FFA9",
  count = 6,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080">
      {Array.from({ length: count }).map((_, idx) => {
        const ex = 220 + idx * (1480 / Math.max(1, count - 1));
        const speed = 1.9 + (idx % 3) * 0.9;
        const cy = 1080 - ((frame * speed + idx * 170) % 1120);
        return (
          <circle
            key={idx}
            cx={ex + Math.sin(frame * 0.04 + idx) * 28}
            cy={cy}
            r={4 + (idx % 3) * 2}
            fill={color}
            opacity={0.48}
          />
        );
      })}
    </svg>
  );
};

const BeatCaptionStamp: React.FC<{
  text: string;
  color?: string;
  top?: number;
  fontSize?: number;
  startFrame?: number;
}> = ({ text, color = "#F4F6F8", top = 92, fontSize = 48, startFrame = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.8 },
  });
  if (frame < startFrame) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top,
        transform: `translateX(-50%) scale(${0.88 + pop * 0.12})`,
        opacity: pop,
        color,
        fontFamily: "Inter, system-ui, sans-serif",
        fontWeight: 900,
        fontSize,
        letterSpacing: "-0.02em",
        textTransform: "lowercase",
        textShadow: "0 8px 28px rgba(0,0,0,0.82)",
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};

// Beat 0: 0..143 (4.76s Intro)
const IntroBeat: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, dur], [1.0, 1.12], { extrapolateRight: "clamp" });
  const eyeX = interpolate(frame, [0, 50, 100, dur], [-3, 3, -2, 0], { extrapolateRight: "clamp" });
  const titlePop = spring({ frame: frame - 14, fps, config: { damping: 15, stiffness: 120 } });

  return (
    <Camera25DStage zoom={zoom} rotateY={interpolate(frame, [0, dur], [-3, 2])} bgColor="#091012">
      <DepthLayer z={-260} blur={3}>
        <CastleSkyBackdrop />
      </DepthLayer>
      <DepthLayer z={0}>
        <div style={{ position: "absolute", left: "50%", top: 270, transform: "translateX(-50%)" }}>
          <Doom25DRig scale={1.18} eyeX={eyeX} browMood={frame > 90 ? "narrow" : "calm"} />
        </div>
      </DepthLayer>
      <DepthLayer z={115} blur={1.2}>
        <DriftingEmbers />
      </DepthLayer>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: 96,
          transform: `translateX(-50%) translateY(${(1 - titlePop) * 18}px)`,
          opacity: titlePop,
          textAlign: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            color: "#34FFA9",
            fontFamily: "Inter, system-ui, sans-serif",
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: "0.22em",
            marginBottom: 10,
          }}
        >
          DOOMSDAY // NARRATIVE BREAKDOWN
        </div>
        <div
          style={{
            color: "#F4F6F8",
            fontFamily: "Inter, system-ui, sans-serif",
            fontWeight: 900,
            fontSize: 56,
            letterSpacing: "-0.03em",
            textShadow: "0 10px 30px rgba(0,0,0,0.85)",
          }}
        >
          why doctor doom is collecting heroes
        </div>
      </div>
    </Camera25DStage>
  );
};

// Sentinel ambush drop + hero crowd panic beat
const SentinelsDropBeat: React.FC<{ dur: number; label?: string; showIncursionBg?: boolean }> = ({
  dur,
  label = "sentinels",
  showIncursionBg = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame, fps, config: { damping: 14, stiffness: 88 } });
  const camY = interpolate(frame, [0, dur], [-22, 35], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: "clamp",
  });
  const zoom = interpolate(frame, [0, dur], [1.03, 1.13], { extrapolateRight: "clamp" });
  const eyeX = Math.sin(frame * 0.24) * 3.5;
  const ambushHeroes: HeroId[] = ["wolverine", "cap_marvel", "strange", "wanda", "hulk"];

  return (
    <Camera25DStage y={camY} zoom={zoom} rotateX={2} bgColor="#120E19">
      <DepthLayer z={-260} blur={3}>
        {showIncursionBg ? (
          <UniverseIncursionDiagram progress={interpolate(frame, [0, dur], [0.2, 0.85])} />
        ) : (
          <CastleSkyBackdrop topColor="#261630" bottomColor="#0C0A12" moonColor="#4B2142" />
        )}
      </DepthLayer>
      <DepthLayer z={-30}>
        <div style={{ position: "absolute", left: 250, top: interpolate(drop, [0, 1], [-440, 110]) }}>
          <Sentinel25DRig scale={0.95} />
        </div>
        <div style={{ position: "absolute", left: 770, top: interpolate(drop, [0, 1], [-520, 45]) }}>
          <Sentinel25DRig scale={1.15} />
        </div>
        <div style={{ position: "absolute", left: 1320, top: interpolate(drop, [0, 1], [-400, 135]) }}>
          <Sentinel25DRig scale={0.92} />
        </div>
      </DepthLayer>
      <DepthLayer z={110}>
        <div
          style={{
            position: "absolute",
            bottom: 36,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "space-around",
            padding: "0 175px",
          }}
        >
          {ambushHeroes.map((hero, idx) => (
            <div key={hero} style={{ transform: `translateY(${Math.sin(frame * 0.22 + idx) * 6}px)` }}>
              <HeroFigure25D hero={hero} scale={1.0} mood="panicked" eyeX={eyeX} eyeY={-5} />
            </div>
          ))}
        </div>
      </DepthLayer>
      <HandDrawnArrow
        startFrame={8}
        label={label}
        x={1165}
        y={132}
        curvePath="M 1152 168 Q 1085 182 1042 224"
        tipX={1039}
        tipY={227}
        tipAngle={138}
      />
    </Camera25DStage>
  );
};

// Reusable Doom portrait/monologue closeup or mid-shot with subtle pupil motion & brow shifts
const DoomPortraitBeat: React.FC<{
  dur: number;
  scale?: number;
  startZoom?: number;
  endZoom?: number;
  yOffset?: number;
  browMood?: "calm" | "narrow" | "angry";
  eyeGlow?: number;
  topColor?: string;
  caption?: string;
  captionColor?: string;
  arrow?: {
    label: string;
    x: number;
    y: number;
    curvePath: string;
    tipX: number;
    tipY: number;
    tipAngle: number;
    accentColor?: string;
  };
  withCrowd?: boolean;
  crowdHeroes?: HeroId[];
}> = ({
  dur,
  scale = 1.25,
  startZoom = 1.0,
  endZoom = 1.15,
  yOffset = 0,
  browMood = "narrow",
  eyeGlow = 0.9,
  topColor = "#17332C",
  caption,
  captionColor = "#F4F6F8",
  arrow,
  withCrowd = false,
  crowdHeroes = ["ironman", "wolverine", "wanda", "hulk"],
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, dur], [startZoom, endZoom], {
    easing: Easing.out(Easing.quad),
    extrapolateRight: "clamp",
  });
  const eyeX = Math.sin(frame * 0.045) * 3.8;
  const eyeY = Math.cos(frame * 0.03) * 1.6;

  return (
    <Camera25DStage zoom={zoom} y={yOffset} bgColor="#080D11">
      <DepthLayer z={-260} blur={3}>
        <CastleSkyBackdrop topColor={topColor} bottomColor="#06090D" />
      </DepthLayer>
      <DepthLayer z={0}>
        <div style={{ position: "absolute", left: "50%", top: 205, transform: "translateX(-50%)" }}>
          <Doom25DRig scale={scale} eyeX={eyeX} eyeY={eyeY} browMood={browMood} eyeGlow={eyeGlow} />
        </div>
      </DepthLayer>
      {withCrowd && (
        <DepthLayer z={105}>
          <div
            style={{
              position: "absolute",
              bottom: -20,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "space-between",
              padding: "0 130px",
              opacity: 0.85,
            }}
          >
            {crowdHeroes.map((hero, idx) => (
              <HeroFigure25D
                key={hero}
                hero={hero}
                eyeX={idx < crowdHeroes.length / 2 ? 3 : -3}
                eyeY={-3}
                mood="angry"
                scale={0.95}
              />
            ))}
          </div>
        </DepthLayer>
      )}
      <DepthLayer z={125} blur={1.5}>
        <DriftingEmbers />
      </DepthLayer>
      {caption && <BeatCaptionStamp text={caption} color={captionColor} />}
      {arrow && (
        <HandDrawnArrow
          startFrame={18}
          label={arrow.label}
          x={arrow.x}
          y={arrow.y}
          curvePath={arrow.curvePath}
          tipX={arrow.tipX}
          tipY={arrow.tipY}
          tipAngle={arrow.tipAngle}
          accentColor={arrow.accentColor}
        />
      )}
    </Camera25DStage>
  );
};

// Reusable wrapper for DoomSceneVisuals25D scenes on Z=0 inside Camera25DStage
const DiagramBeat: React.FC<{
  dur: number;
  startZoom?: number;
  endZoom?: number;
  bgColor?: string;
  renderVisual: (progress: number, frame: number) => React.ReactNode;
  caption?: string;
  captionColor?: string;
  arrow?: {
    label: string;
    x: number;
    y: number;
    curvePath: string;
    tipX: number;
    tipY: number;
    tipAngle: number;
    accentColor?: string;
    startFrame?: number;
  };
}> = ({
  dur,
  startZoom = 0.98,
  endZoom = 1.09,
  bgColor = "#0B0F17",
  renderVisual,
  caption,
  captionColor = "#F4F6F8",
  arrow,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const zoom = interpolate(frame, [0, dur], [startZoom, endZoom], { extrapolateRight: "clamp" });

  return (
    <Camera25DStage zoom={zoom} bgColor={bgColor}>
      <DepthLayer z={-260} blur={3}>
        <CastleSkyBackdrop topColor="#101B26" bottomColor="#06090E" moonColor="#1D3549" />
      </DepthLayer>
      <DepthLayer z={0}>{renderVisual(progress, frame)}</DepthLayer>
      {caption && <BeatCaptionStamp text={caption} color={captionColor} />}
      {arrow && (
        <HandDrawnArrow
          startFrame={arrow.startFrame ?? 22}
          label={arrow.label}
          x={arrow.x}
          y={arrow.y}
          curvePath={arrow.curvePath}
          tipX={arrow.tipX}
          tipY={arrow.tipY}
          tipAngle={arrow.tipAngle}
          accentColor={arrow.accentColor}
        />
      )}
    </Camera25DStage>
  );
};

export const Doom25DEssay: React.FC<Doom25DEssayProps> = ({
  audioSrc = "projects/doom_collector/doom_25d_master.wav",
  bgmSrc = "projects/doom_collector/doom_bgm_bed.wav",
}) => {
  const sfxCues: Array<{ from: number; file: string; vol: number }> = [
    { from: 0, file: "sfx/riser.ogg", vol: 0.14 },
    { from: 353, file: "sfx/impact.ogg", vol: 0.17 },
    { from: 587, file: "sfx/whoosh.ogg", vol: 0.15 },
    { from: 760, file: "sfx/pop.ogg", vol: 0.16 },
    { from: 1267, file: "sfx/whoosh.ogg", vol: 0.15 },
    { from: 1640, file: "sfx/click.ogg", vol: 0.15 },
    { from: 2066, file: "sfx/impact.ogg", vol: 0.18 },
    { from: 2473, file: "sfx/click.ogg", vol: 0.15 },
    { from: 2965, file: "sfx/whoosh.ogg", vol: 0.16 },
    { from: 4055, file: "sfx/riser.ogg", vol: 0.15 },
    { from: 4684, file: "sfx/pop.ogg", vol: 0.16 },
    { from: 5344, file: "sfx/whoosh.ogg", vol: 0.15 },
    { from: 6070, file: "sfx/impact.ogg", vol: 0.17 },
    { from: 6492, file: "sfx/click.ogg", vol: 0.15 },
    { from: 7010, file: "sfx/impact.ogg", vol: 0.17 },
    { from: 7477, file: "sfx/riser.ogg", vol: 0.16 },
    { from: 7847, file: "sfx/whoosh.ogg", vol: 0.15 },
    { from: 8201, file: "sfx/impact.ogg", vol: 0.16 },
    { from: 8673, file: "sfx/tick.ogg", vol: 0.15 },
    { from: 9130, file: "sfx/impact.ogg", vol: 0.16 },
    { from: 9487, file: "sfx/tick.ogg", vol: 0.15 },
    { from: 9673, file: "sfx/pop.ogg", vol: 0.16 },
    { from: 10998, file: "sfx/impact.ogg", vol: 0.18 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#06090D" }}>
      {audioSrc ? <Audio src={staticFile(audioSrc)} volume={1.0} /> : null}
      {bgmSrc ? <Audio src={staticFile(bgmSrc)} volume={0.28} /> : null}

      {sfxCues.map((c, idx) => (
        <Sequence key={`sfx-${idx}`} from={c.from} durationInFrames={65}>
          <Audio src={staticFile(c.file)} volume={c.vol} />
        </Sequence>
      ))}

      {/* ================= INTRO (0..143) ================= */}
      <Sequence from={0} durationInFrames={143}>
        <IntroBeat dur={143} />
      </Sequence>

      {/* ================= COLD OPEN (143..2066) ================= */}
      {/* Seg 00: Doomsday leaks thinks Doom is starting a war */}
      <Sequence from={143} durationInFrames={210}>
        <DoomPortraitBeat
          dur={210}
          scale={1.3}
          browMood="narrow"
          arrow={{
            label: "doctor doom",
            x: 185,
            y: 300,
            curvePath: "M 455 335 Q 605 320 735 412",
            tipX: 738,
            tipY: 414,
            tipAngle: 38,
          }}
        />
      </Sequence>

      {/* Seg 01: Sentinels dropping out of the sky / ambushes hitting X-Men */}
      <Sequence from={353} durationInFrames={234}>
        <SentinelsDropBeat dur={234} label="sentinels" />
      </Sequence>

      {/* Seg 02a: Collisions across universes - looks like an invasion */}
      <Sequence from={587} durationInFrames={173}>
        <DiagramBeat
          dur={173}
          startZoom={0.96}
          endZoom={1.11}
          caption="looks like an invasion"
          captionColor="#FF4D5E"
          renderVisual={(p) => <UniverseIncursionDiagram progress={p} />}
          arrow={{
            label: "earth-616",
            x: 205,
            y: 255,
            curvePath: "M 425 288 Q 555 288 652 396",
            tipX: 655,
            tipY: 400,
            tipAngle: 48,
          }}
        />
      </Sequence>

      {/* Seg 02b-03: "It isn't." -> Victor von Doom intellect */}
      <Sequence from={760} durationInFrames={252}>
        <DoomPortraitBeat
          dur={252}
          scale={1.38}
          startZoom={1.32}
          endZoom={1.48}
          yOffset={-80}
          browMood="angry"
          eyeGlow={1}
          caption="it isn't."
          captionColor="#34FFA9"
          arrow={{
            label: "calculated",
            x: 1245,
            y: 350,
            curvePath: "M 1228 384 Q 1120 380 1035 432",
            tipX: 1032,
            tipY: 435,
            tipAngle: 152,
            accentColor: "#34FFA9",
          }}
        />
      </Sequence>

      {/* Seg 04: Sentinels are not meant to win. They are noise. */}
      <Sequence from={1012} durationInFrames={255}>
        <DiagramBeat
          dur={255}
          bgColor="#120E19"
          caption="they are noise."
          captionColor="#F5C451"
          renderVisual={(_, f) => (
            <div style={{ position: "relative", width: 1920, height: 1080 }}>
              <div style={{ position: "absolute", left: 760, top: 140 + Math.sin(f * 0.08) * 10, opacity: 0.9 }}>
                <Sentinel25DRig scale={1.12} laserOpacity={0.45} />
              </div>
              {(["ironman", "wolverine", "cap_marvel", "strange"] as HeroId[]).map((hero, idx) => (
                <div key={hero} style={{ position: "absolute", left: 220 + idx * 425, top: 765 }}>
                  <HeroFigure25D hero={hero} scale={0.96} mood="panicked" eyeY={-5} />
                </div>
              ))}
            </div>
          )}
          arrow={{
            label: "a distraction",
            x: 1320,
            y: 260,
            curvePath: "M 1300 295 Q 1190 295 1110 345",
            tipX: 1106,
            tipY: 348,
            tipAngle: 150,
          }}
        />
      </Sequence>

      {/* Seg 05-06: Staring at the front door while Doom walks out the back (--frame=1440 hits here!) */}
      <Sequence from={1267} durationInFrames={373}>
        <DiagramBeat
          dur={373}
          startZoom={0.99}
          endZoom={1.06}
          renderVisual={(p) => <FrontBackDoorSplit progress={p} />}
          arrow={{
            label: "the real target",
            x: 1485,
            y: 148,
            curvePath: "M 1525 198 Q 1500 265 1445 315",
            tipX: 1442,
            tipY: 318,
            tipAngle: 136,
            accentColor: "#34FFA9",
            startFrame: 32,
          }}
        />
      </Sequence>

      {/* Seg 07: Collecting living power like Infinity Stones (--frame=1740 hits here!) */}
      <Sequence from={1640} durationInFrames={263}>
        <DiagramBeat
          dur={263}
          renderVisual={(p) => <LivingGauntletMatrix mode="collecting" progress={p} />}
          caption="collecting living power"
          arrow={{
            label: "living power",
            x: 375,
            y: 162,
            curvePath: "M 595 196 Q 655 220 705 280",
            tipX: 708,
            tipY: 284,
            tipAngle: 45,
            accentColor: "#34FFA9",
          }}
        />
      </Sequence>

      {/* Seg 08a: Doom studied Thanos. And he saw the flaw. */}
      <Sequence from={1903} durationInFrames={163}>
        <DoomPortraitBeat
          dur={163}
          scale={1.34}
          startZoom={1.15}
          endZoom={1.34}
          yOffset={-40}
          browMood="narrow"
          caption="he saw the flaw."
          captionColor="#34FFA9"
        />
      </Sequence>

      {/* ================= ACT 1: WHY THE STONES FAILED (2066..4425) ================= */}
      {/* Seg 08b-09: Six rocks tore his own body apart */}
      <Sequence from={2066} durationInFrames={407}>
        <DiagramBeat
          dur={407}
          bgColor="#140B10"
          caption="self-destructive power"
          captionColor="#FF4D5E"
          renderVisual={(p) => <ThanosGauntletVisual mode="crack" progress={p} />}
          arrow={{
            label: "structural failure",
            x: 1290,
            y: 420,
            curvePath: "M 1275 455 Q 1160 480 1075 565",
            tipX: 1072,
            tipY: 568,
            tipAngle: 135,
            accentColor: "#FF4D5E",
          }}
        />
      </Sequence>

      {/* Seg 10: Terrible engineering - objects can be cracked */}
      <Sequence from={2473} durationInFrames={268}>
        <DiagramBeat
          dur={268}
          bgColor="#08131E"
          caption="terrible engineering"
          captionColor="#38BDF8"
          renderVisual={(p) => <ThanosGauntletVisual mode="blueprint" progress={p} />}
        />
      </Sequence>

      {/* Seg 11: Pried off a hand / scattered across timelines */}
      <Sequence from={2741} durationInFrames={224}>
        <DiagramBeat
          dur={224}
          bgColor="#08121B"
          caption="scattered across timelines"
          renderVisual={(p) => <ThanosGauntletVisual mode="scatter" progress={p} />}
        />
      </Sequence>

      {/* Seg 12-13: Hunt for living conduits */}
      <Sequence from={2965} durationInFrames={622}>
        <DiagramBeat
          dur={622}
          renderVisual={(p) => <LivingGauntletMatrix mode="collecting" progress={p} />}
          caption="living conduits"
          captionColor="#34FFA9"
          arrow={{
            label: "cannot shatter",
            x: 375,
            y: 162,
            curvePath: "M 615 196 Q 675 220 725 286",
            tipX: 728,
            tipY: 290,
            tipAngle: 44,
            accentColor: "#34FFA9",
          }}
        />
      </Sequence>

      {/* Seg 14-15: Profoundly damaged man who lost a child */}
      <Sequence from={3587} durationInFrames={468}>
        <DoomPortraitBeat
          dur={468}
          scale={1.24}
          startZoom={1.0}
          endZoom={1.18}
          browMood="narrow"
          eyeGlow={0.55}
          topColor="#132229"
          caption="quiet contempt"
        />
      </Sequence>

      {/* Seg 16-17: Rebuild out of pillars that cannot fail */}
      <Sequence from={4055} durationInFrames={370}>
        <DiagramBeat
          dur={370}
          renderVisual={(p) => <UniverseIncursionDiagram progress={p} />}
          caption="rebuild from scratch"
          captionColor="#34FFA9"
        />
      </Sequence>

      {/* ================= ACT 2: THE FOUR CONDUITS (4425..7847) ================= */}
      {/* Seg 18: Blueprint becomes impossible to miss */}
      <Sequence from={4425} durationInFrames={259}>
        <DiagramBeat
          dur={259}
          bgColor="#08131E"
          caption="the blueprint"
          captionColor="#38BDF8"
          renderVisual={(p) => <LivingGauntletMatrix mode="conduits" progress={p} />}
        />
      </Sequence>

      {/* Seg 19-21: First, Franklin Richards — raw creation engine */}
      <Sequence from={4684} durationInFrames={660}>
        <DiagramBeat
          dur={660}
          renderVisual={(p) => <ConduitDossierVisual conduit="franklin" progress={p} />}
          caption="01 // franklin richards"
          captionColor="#F5C451"
          arrow={{
            label: "creation engine",
            x: 205,
            y: 250,
            curvePath: "M 470 285 Q 640 315 785 435",
            tipX: 788,
            tipY: 438,
            tipAngle: 40,
            accentColor: "#F5C451",
          }}
        />
      </Sequence>

      {/* Seg 22-24: Family Portrait Wall — personal obsession (--frame=5700 hits cleanly here!) */}
      <Sequence from={5344} durationInFrames={726}>
        <DiagramBeat
          dur={726}
          startZoom={0.99}
          endZoom={1.08}
          renderVisual={(p) => <FamilyPortraitWallVisual progress={p} />}
          arrow={{
            label: "personal obsession",
            x: 1320,
            y: 785,
            curvePath: "M 1300 818 Q 1150 770 1045 640",
            tipX: 1042,
            tipY: 636,
            tipAngle: -130,
            accentColor: "#F5C451",
            startFrame: 42,
          }}
        />
      </Sequence>

      {/* Seg 25-26: Second, Scarlet Witch — binding chaos magic */}
      <Sequence from={6070} durationInFrames={422}>
        <DiagramBeat
          dur={422}
          bgColor="#160910"
          renderVisual={(p) => <ConduitDossierVisual conduit="wanda" progress={p} />}
          caption="02 // scarlet witch"
          captionColor="#FF3B5C"
          arrow={{
            label: "binding chaos",
            x: 1320,
            y: 240,
            curvePath: "M 1300 275 Q 1185 320 1095 405",
            tipX: 1092,
            tipY: 408,
            tipAngle: 136,
            accentColor: "#34FFA9",
          }}
        />
      </Sequence>

      {/* Seg 27-28: Third, Doctor Strange — multiversal seams */}
      <Sequence from={6492} durationInFrames={518}>
        <DiagramBeat
          dur={518}
          bgColor="#07121E"
          renderVisual={(p) => <ConduitDossierVisual conduit="strange" progress={p} />}
          caption="03 // doctor strange"
          captionColor="#38BDF8"
          arrow={{
            label: "the map to seams",
            x: 195,
            y: 245,
            curvePath: "M 475 280 Q 650 320 770 430",
            tipX: 773,
            tipY: 433,
            tipAngle: 42,
            accentColor: "#38BDF8",
          }}
        />
      </Sequence>

      {/* Seg 29-30: Fourth, Hulk / Sentry — raw inexhaustible force */}
      <Sequence from={7010} durationInFrames={467}>
        <DiagramBeat
          dur={467}
          bgColor="#08140F"
          renderVisual={(p) => <ConduitDossierVisual conduit="hulk" progress={p} />}
          caption="04 // hulk & sentry"
          captionColor="#4ADE80"
          arrow={{
            label: "kinetic battery",
            x: 1310,
            y: 230,
            curvePath: "M 1295 264 Q 1185 305 1105 395",
            tipX: 1102,
            tipY: 398,
            tipAngle: 136,
            accentColor: "#4ADE80",
          }}
        />
      </Sequence>

      {/* Seg 31-32a: Building a Living Infinity Gauntlet */}
      <Sequence from={7477} durationInFrames={370}>
        <DiagramBeat
          dur={370}
          renderVisual={(p) => <LivingGauntletMatrix mode="conduits" progress={p} />}
          caption="living infinity gauntlet"
          captionColor="#34FFA9"
        />
      </Sequence>

      {/* ================= ACT 3: THE CHESSBOARD TRAP (7847..9887) ================= */}
      {/* Seg 32b-33: Cannot win in a straight brawl */}
      <Sequence from={7847} durationInFrames={354}>
        <DoomPortraitBeat
          dur={354}
          scale={1.24}
          browMood="narrow"
          withCrowd
          crowdHeroes={["ironman", "cap_marvel", "hulk", "wanda", "strange", "wolverine"]}
          caption="the trap inside the plan"
          captionColor="#34FFA9"
        />
      </Sequence>

      {/* Seg 34-35: Heroes fighting each other until isolated */}
      <Sequence from={8201} durationInFrames={472}>
        <DiagramBeat
          dur={472}
          renderVisual={(p) => <ChessTrapVisual mode="collision" progress={p} />}
          caption="divide & exhaust"
          captionColor="#FF4D5E"
        />
      </Sequence>

      {/* Seg 36-37a: Pressure points — Guilt, Family, Fear */}
      <Sequence from={8673} durationInFrames={457}>
        <DiagramBeat
          dur={457}
          renderVisual={() => <PressureCardsVisual />}
          caption="steering pressure points"
        />
      </Sequence>

      {/* Seg 37b-39: Sentinels dropped into crisis to ignite old rivalries */}
      <Sequence from={9130} durationInFrames={357}>
        <SentinelsDropBeat dur={357} label="manufactured crisis" showIncursionBg />
      </Sequence>

      {/* Seg 40: Putting out fires Doom lit to buy time */}
      <Sequence from={9487} durationInFrames={186}>
        <DiagramBeat
          dur={186}
          bgColor="#150C0A"
          renderVisual={(p) => <ChessTrapVisual mode="fires" progress={p} />}
        />
      </Sequence>

      {/* Seg 41: Steps out of the smoke and takes targets one by one */}
      <Sequence from={9673} durationInFrames={214}>
        <DiagramBeat
          dur={214}
          renderVisual={(p) => <ChessTrapVisual mode="smoke_pluck" progress={p} />}
          arrow={{
            label: "clean extraction",
            x: 1320,
            y: 410,
            curvePath: "M 1300 445 Q 1160 490 1015 620",
            tipX: 1012,
            tipY: 623,
            tipAngle: 136,
            accentColor: "#34FFA9",
          }}
        />
      </Sequence>

      {/* ================= ACT 4: THE SAVIOR COMPLEX & OUTRO (9887..12468) ================= */}
      {/* Seg 42-43: Doom vs Thanos subtraction */}
      <Sequence from={9887} durationInFrames={434}>
        <DiagramBeat
          dur={434}
          renderVisual={(p) => <ThanosGauntletVisual mode="crack" progress={p} />}
          caption="balance vs reconstruction"
          captionColor="#F5C451"
        />
      </Sequence>

      {/* Seg 44-46: Only adult in a room full of reckless children */}
      <Sequence from={10321} durationInFrames={677}>
        <DoomPortraitBeat
          dur={677}
          scale={1.24}
          startZoom={1.0}
          endZoom={1.16}
          browMood="angry"
          eyeGlow={0.95}
          withCrowd
          crowdHeroes={["ironman", "wolverine", "cap_marvel", "strange", "wanda", "hulk"]}
          caption="only adult in the room"
          captionColor="#34FFA9"
        />
      </Sequence>

      {/* Seg 47-48: Grief and Ego lock together behind iron */}
      <Sequence from={10998} durationInFrames={698}>
        <DiagramBeat
          dur={698}
          renderVisual={(p) => <GriefEgoLockVisual progress={p} />}
          caption="sealed behind iron"
          arrow={{
            label: "grief + ego",
            x: 195,
            y: 152,
            curvePath: "M 410 186 Q 545 215 640 315",
            tipX: 643,
            tipY: 318,
            tipAngle: 44,
            accentColor: "#F5C451",
          }}
        />
      </Sequence>

      {/* Seg 49-51: The real tragedy — no line left he won't cross */}
      <Sequence from={11696} durationInFrames={471}>
        <DoomPortraitBeat
          dur={471}
          scale={1.36}
          startZoom={1.12}
          endZoom={1.42}
          yOffset={-65}
          browMood="narrow"
          eyeGlow={1.0}
          caption="no line left to cross"
          captionColor="#FF4D5E"
        />
      </Sequence>

      {/* 10s Outro (12167..12468) */}
      <Sequence from={12167} durationInFrames={301}>
        <Camera25DStage zoom={1.04} handheld={0.35} bgColor="#05080B">
          <DepthLayer z={-260} blur={4}>
            <CastleSkyBackdrop topColor="#0D1C18" bottomColor="#040709" />
          </DepthLayer>
          <DepthLayer z={0} opacity={0.42}>
            <div style={{ position: "absolute", left: "50%", top: 245, transform: "translateX(-50%)" }}>
              <Doom25DRig scale={1.1} browMood="calm" eyeGlow={0.5} breathSpeed={0.6} />
            </div>
          </DepthLayer>
          <BeatCaptionStamp text="anti-slop studio" color="#34FFA9" top={490} fontSize={44} startFrame={16} />
        </Camera25DStage>
      </Sequence>
    </AbsoluteFill>
  );
};
