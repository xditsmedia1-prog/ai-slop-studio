import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  DoomFullBodyRig25D,
  DoomPortraitRig25D,
  ThanosSnapRig25D,
  UnmaskedVictorRig25D,
} from "../explainer25d/ThanosAndDoomRigs";
import {
  ConduitId,
  ConduitPod25D,
  CyclopsRig25D,
  MagnetoRig25D,
  ReedAndSueRig25D,
  SamCapRig25D,
  SentinelRig25D,
  ThorRig25D,
} from "../explainer25d/MarvelRoster25D";
import {
  AshStairsToThrone25D,
  BattleClashScene25D,
  BattleworldReconstruction25D,
  CosmicIncursionScene25D,
  DoomVsThanosSplit25D,
  EditorialBadge,
  EmberParticles25D,
  LatverianThroneHallBackdrop25D,
  SanctumBreachScene25D,
  Stage25D,
  UndergroundBunkerScene25D,
  WundagoreRubbleScene25D,
  YggdrasilThroneScene25D,
} from "../explainer25d/LatveriaAndBattleworld";

export const DOOM_V2_TOTAL_FRAMES = 9704;
const FIVE_CONDUITS: ConduitId[] = ["hulk", "wanda", "marvel", "strange", "loki"];

const BeatHookIntro: React.FC = () => {
  const f = useCurrentFrame();
  const titleOp = interpolate(f, [18, 36, 138, 160], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <Stage25D bg="#0B1318" zoomFrom={1.06} zoomTo={1.0} durationInFrames={163} fadeInFrames={0}>
      {/* Atmospheric Gothic Citadel Silhouette + Emerald Arcane Horizon */}
      <path
        d="M 0 1080 L 0 650 L 140 650 L 185 320 L 235 650 L 420 650 L 455 470 L 490 650 L 1430 650 L 1465 460 L 1500 650 L 1685 650 L 1735 310 L 1785 650 L 1920 650 L 1920 1080 Z"
        fill="#0F1C22"
        opacity={0.75}
      />
      <circle cx={960} cy={520} r={470} fill="rgba(16, 185, 129, 0.14)" />
      <circle cx={960} cy={520} r={340} fill="none" stroke="#10B981" strokeWidth={2} strokeDasharray="16 14" opacity={0.28} />
      <DoomPortraitRig25D x={960} y={600} scale={1.25} mood="narrow" magicGlow={0.8} />
      <EmberParticles25D color="#34D399" count={26} />
      <g opacity={titleOp}>
        <text
          x={960}
          y={205}
          textAnchor="middle"
          fontFamily="JetBrains Mono, monospace"
          fontSize={24}
          fontWeight={700}
          letterSpacing="0.32em"
          fill="#34D399"
        >
          AVENGERS: DOOMSDAY // ANALYSIS
        </text>
        <text
          x={960}
          y={295}
          textAnchor="middle"
          fontFamily="Inter, sans-serif"
          fontSize={86}
          fontWeight={900}
          letterSpacing="-0.03em"
          fill="#F8FAFC"
        >
          DOCTOR DOOM: THE COLLECTOR
        </text>
      </g>
    </Stage25D>
  );
};

const BeatSentinelsAndClash: React.FC = () => {
  const f = useCurrentFrame();
  const dropY = interpolate(f, [0, 90], [-140, 290], { extrapolateRight: "clamp" });
  return (
    <Stage25D bg="#1E1722" zoomFrom={1.0} zoomTo={1.06} durationInFrames={171}>
      <rect width={1920} height={1080} fill="#221926" />
      <path d="M 0 540 L 1920 340" stroke="#F59E0B" strokeWidth={6} strokeDasharray="30 16" opacity={0.45} />
      <SentinelRig25D x={960} y={dropY} scale={0.95} thrusterOn />
      <SentinelRig25D x={1480} y={dropY - 70} scale={0.62} thrusterOn />
      <ThorRig25D x={440} y={710} scale={1.08} lightning />
      <MagnetoRig25D x={1480} y={710} scale={1.08} flipX />
      <EmberParticles25D color="#FB923C" count={28} />
      <EditorialBadge x={110} y={144} kicker="DYING UNIVERSES" label="IT LOOKS LIKE A WAR" accent="#F97316" />
    </Stage25D>
  );
};

const BeatNotAnInvasion: React.FC = () => {
  const f = useCurrentFrame();
  const flip = f > 80;
  return (
    <Stage25D bg="#0E151B" zoomFrom={1.02} zoomTo={1.09} durationInFrames={171}>
      {/* Subtle War-Room Gothic Columns & Tactical Emerald Grid Backdrop */}
      {[180, 420, 1520, 1780].map((px) => (
        <rect key={px} x={px} y={0} width={74} height={1080} fill="#141F27" opacity={0.65} />
      ))}
      <circle cx={620} cy={560} r={390} fill="rgba(16, 185, 129, 0.10)" />
      <g opacity={0.14} stroke="#34D399" strokeWidth={2}>
        <line x1={980} y1={260} x2={1820} y2={260} />
        <line x1={980} y1={520} x2={1820} y2={520} />
        <line x1={980} y1={780} x2={1820} y2={780} />
      </g>
      <DoomPortraitRig25D x={620} y={590} scale={1.25} mood={flip ? "smug" : "calm"} eyeX={4} magicGlow={0.5} />
      <EditorialBadge
        x={1060}
        y={380}
        kicker="LOOK CLOSER"
        label={flip ? "IT ISN'T AN INVASION." : "FRONT-DOOR ILLUSION"}
        accent="#10B981"
      />
      <EmberParticles25D color="#34D399" count={18} />
    </Stage25D>
  );
};

const BeatIntellectVsBrawl: React.FC = () => {
  const f = useCurrentFrame();
  const shake = Math.sin(f * 1.4) * 5;
  const boltJitter = Math.sin(f * 1.9) * 28;
  const boltMidY = 485 + Math.cos(f * 1.3) * 34;
  const boltPulse = 0.72 + Math.abs(Math.sin(f * 0.65)) * 0.28;
  const pullProgress = interpolate(f, [20, 250], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const arcOriginX = 530;
  const arcOriginY = 485;
  const sentinelTargetX = 910 + shake;
  const sentinelTargetY = 515;

  return (
    <Stage25D
      bg="#161B26"
      zoomFrom={1.0}
      zoomTo={1.08}
      panXFrom={-18}
      panXTo={22}
      panYFrom={6}
      panYTo={-8}
      durationInFrames={276}
    >
      {/* Distant Battle Skyline & Fractured Dusk Sky */}
      <rect width={1920} height={1080} fill="#191F2D" />
      <circle cx={960} cy={460} r={460} fill="rgba(56, 189, 248, 0.09)" />
      <path
        d="M 0 1080 L 0 700 L 180 540 L 290 680 L 540 500 L 720 690 L 1220 680 L 1410 510 L 1660 660 L 1920 530 L 1920 1080 Z"
        fill="#1E2638"
        opacity={0.75}
      />
      <rect x={0} y={840} width={1920} height={240} fill="#141925" opacity={0.9} />

      <ThorRig25D x={420} y={660} scale={1.12} lightning />
      <MagnetoRig25D x={1500} y={660} scale={1.12} flipX />

      {/* Central Sentinel Being Struck & Magnetically Contorted */}
      <g transform={`translate(${shake}, 0)`}>
        <SentinelRig25D x={960} y={540} scale={1.05} thrusterOn />
      </g>

      {/* Animated Thor Lightning Bolt Arcing Across Into Sentinel */}
      <g opacity={boltPulse}>
        <path
          d={`M ${arcOriginX} ${arcOriginY} L 650 ${470 + boltJitter} L 765 ${boltMidY} L ${sentinelTargetX} ${sentinelTargetY}`}
          fill="none"
          stroke="rgba(56, 189, 248, 0.45)"
          strokeWidth={18}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M ${arcOriginX} ${arcOriginY} L 650 ${470 + boltJitter} L 765 ${boltMidY} L ${sentinelTargetX} ${sentinelTargetY}`}
          fill="none"
          stroke="#7DD3FC"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={sentinelTargetX} cy={sentinelTargetY} r={22 + Math.sin(f * 0.9) * 6} fill="#BAE6FD" opacity={0.85} />
      </g>

      {/* Magneto Metallic Shards Orbiting & Pulling Toward Sentinel */}
      {[0, 1, 2, 3, 4].map((idx) => {
        const orbitAngle = (f * 0.065 + idx * 1.25) % (Math.PI * 2);
        const cx = interpolate(pullProgress, [0, 1], [1340, 1080]) + Math.cos(orbitAngle) * (130 - pullProgress * 45);
        const cy = 470 + Math.sin(orbitAngle) * 115 + idx * 12;
        return (
          <g key={`shard-${idx}`} transform={`translate(${cx}, ${cy}) rotate(${f * (idx % 2 === 0 ? 3.2 : -2.8)})`}>
            <polygon points="-18,-12 22,-8 14,16 -20,10" fill="#94A3B8" stroke="#0D1015" strokeWidth={3.5} />
            <circle cx={0} cy={0} r={26} fill="none" stroke="#C084FC" strokeWidth={2} strokeDasharray="7 5" opacity={0.75} />
          </g>
        );
      })}

      {/* Magnetic Energy Arcs From Magneto Toward Sentinel */}
      <path
        d={`M 1390 610 Q 1200 ${540 + Math.sin(f * 0.14) * 35} ${995 + shake} 540`}
        fill="none"
        stroke="#C084FC"
        strokeWidth={4.5}
        strokeDasharray="16 10"
        opacity={0.68}
      />

      <EmberParticles25D color="#7DD3FC" count={22} />
      <EditorialBadge x={690} y={144} kicker="A BRAWL HE COULD LOSE" label="WHY SEND ROBOTS?" accent="#38BDF8" />
    </Stage25D>
  );
};

const BeatFrontBackDoor: React.FC = () => {
  const f = useCurrentFrame();
  const strideX = interpolate(f, [150, 393], [1080, 1460], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <Stage25D bg="#0E141B" zoomFrom={1.0} zoomTo={1.03} durationInFrames={393}>
      {/* Left Half: Front Door Noise */}
      <rect x={0} y={0} width={956} height={1080} fill="#251A22" />
      <SentinelRig25D x={480} y={330} scale={0.78} thrusterOn />
      <SamCapRig25D x={250} y={760} scale={0.76} />
      <ReedAndSueRig25D x={670} y={770} scale={0.74} />
      <EditorialBadge x={80} y={144} kicker="FRONT DOOR" label="THE DISTRACTION" accent="#F97316" />

      {/* Right Half: Back Door Extraction of the 5 Conduits */}
      <rect x={964} y={0} width={956} height={1080} fill="#0D201B" />
      {FIVE_CONDUITS.map((id, i) => (
        <ConduitPod25D
          key={id}
          id={id}
          x={1110 + (i % 3) * 280 + (i >= 3 ? 140 : 0)}
          y={i < 3 ? 420 : 610}
          scale={0.76}
          captured
        />
      ))}
      <DoomFullBodyRig25D x={strideX} y={890} scale={0.78} mode="stride" />
      <EditorialBadge x={1040} y={144} kicker="BACK DOOR" label="THE FIVE WHO MATTER" accent="#10B981" />
      <line x1={960} y1={0} x2={960} y2={1080} stroke="#F8FAFC" strokeWidth={6} />
    </Stage25D>
  );
};

const BeatDoomStudiedThanos: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#121621" zoomFrom={1.0} zoomTo={1.05} durationInFrames={361}>
      <ThanosSnapRig25D x={470} y={620} scale={0.86} stonesCount={6} snapProgress={0.1} />
      <DoomPortraitRig25D x={1440} y={600} scale={1.08} mood="narrow" magicGlow={0.7} />
      <line x1={820} y1={540} x2={1100} y2={540} stroke="#10B981" strokeWidth={5} strokeDasharray="16 10" />
      <EditorialBadge
        x={960}
        y={144}
        kicker="SAME PLAYBOOK // UPGRADED ENGINE"
        label={f > 220 ? "DOOM SAW THE FLAW" : "LIVING POWER > STONES"}
        accent="#10B981"
        align="center"
      />
    </Stage25D>
  );
};

const BeatThanosSnapFlaw: React.FC = () => {
  const f = useCurrentFrame();
  const stones = Math.min(6, Math.max(1, Math.floor(f / 16) + 1));
  const snap = interpolate(f, [95, 165], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const dmg = interpolate(f, [155, 290], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const stamp = interpolate(f, [340, 365], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Stage25D bg="#1A1424" zoomFrom={1.0} zoomTo={1.07} durationInFrames={437}>
      {/* Fractured Cosmic Horizon & Shockwave Rings Behind Thanos */}
      <circle cx={960} cy={540} r={460} fill="rgba(168, 85, 247, 0.12)" />
      <path d="M 120 260 L 580 420 L 420 680 M 1800 220 L 1360 440 L 1520 740" fill="none" stroke="#7C3AED" strokeWidth={3} opacity={0.28} />
      {snap > 0.35 && (
        <circle
          cx={960}
          cy={540}
          r={180 + (snap - 0.35) * 620}
          fill="none"
          stroke={dmg > 0.25 ? "#FB923C" : "#FDE047"}
          strokeWidth={5}
          opacity={Math.max(0, 1 - (snap - 0.35) * 1.3)}
        />
      )}
      <polygon points="0,850 1920,850 1920,1080 0,1080" fill="#130E1C" />
      <ThanosSnapRig25D x={960} y={590} scale={1.18} stonesCount={stones} snapProgress={snap} damageProgress={dmg} />
      {stamp > 0.05 && (
        <g transform={`translate(960, 210) rotate(-3) scale(${1.15 - stamp * 0.15})`} opacity={stamp}>
          <rect x={-320} y={-48} width={640} height={96} rx={10} fill="rgba(127,29,29,0.9)" stroke="#EF4444" strokeWidth={5} />
          <text x={0} y={14} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={40} fontWeight={900} letterSpacing="0.08em" fill="#FEE2E2">
            TERRIBLE ENGINEERING
          </text>
        </g>
      )}
    </Stage25D>
  );
};

const BeatThanosOffConduitsOrbit: React.FC = () => {
  const f = useCurrentFrame();
  const thanosExitX = interpolate(f, [180, 310], [520, -450], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const orbitIn = interpolate(f, [280, 390], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <Stage25D bg="#0E171C" zoomFrom={1.0} zoomTo={1.04} durationInFrames={522}>
      {/* Thanos Physically Sliding Off Left */}
      <ThanosSnapRig25D x={thanosExitX} y={620} scale={0.92} stonesCount={6} snapProgress={1} damageProgress={1} />

      {/* Doom Rising Center With 5 Living Conduits Orbiting In */}
      <g opacity={orbitIn}>
        <DoomPortraitRig25D x={960} y={640} scale={0.95} mood="calm" magicGlow={0.8} />
        {FIVE_CONDUITS.map((id, idx) => {
          const angle = ((idx * 72 - 90 + f * 0.45) * Math.PI) / 180;
          const rx = 560 * orbitIn;
          const ry = 245 * orbitIn;
          return (
            <ConduitPod25D
              key={id}
              id={id}
              x={960 + Math.cos(angle) * rx}
              y={605 + Math.sin(angle) * ry}
              scale={0.78}
              captured
            />
          );
        })}
      </g>
      <EditorialBadge
        x={960}
        y={136}
        kicker="NO COSMIC JEWELRY"
        label={orbitIn > 0.3 ? "FIVE LIVING CONDUITS" : "OBJECTS CAN BE SHATTERED"}
        accent={orbitIn > 0.3 ? "#10B981" : "#F59E0B"}
        align="center"
      />
    </Stage25D>
  );
};

const BeatUnmaskedVictorGrief: React.FC = () => {
  const f = useCurrentFrame();
  const scar = interpolate(f, [110, 240], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const grief = interpolate(f, [250, 380], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const seal = interpolate(f, [440, 530], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <Stage25D bg="#14131A" zoomFrom={1.02} zoomTo={1.1} durationInFrames={549}>
      {/* Dim Gothic Archway & Warm Amber Hearth Memory Backdrop */}
      <path
        d="M 520 1080 L 520 340 Q 960 60 1400 340 L 1400 1080"
        fill="rgba(24, 22, 32, 0.85)"
        stroke="#2B2738"
        strokeWidth={10}
      />
      <circle cx={1040} cy={520} r={410} fill={`rgba(251, 191, 36, ${0.06 + grief * 0.08})`} />
      <UnmaskedVictorRig25D x={920} y={610} scale={1.25} scarProgress={scar} griefProgress={grief} maskSealProgress={seal} />
      <EmberParticles25D color="#FDE68A" count={16} />
      <EditorialBadge
        x={110}
        y={144}
        kicker="BENEATH THE IRON"
        label={grief > 0.4 ? "A MAN WHO LOST A CHILD" : "PROFOUNDLY DAMAGED"}
        accent="#F59E0B"
      />
    </Stage25D>
  );
};

const BeatFiveTargetBlueprint: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#0B1917" zoomFrom={1.0} zoomTo={1.04} durationInFrames={219}>
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={`v${i}`} x1={i * 128} y1={0} x2={i * 128} y2={1080} stroke="#10B981" strokeWidth={1} opacity={0.14} />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 128} x2={1920} y2={i * 128} stroke="#10B981" strokeWidth={1} opacity={0.14} />
      ))}
      <EditorialBadge x={960} y={144} kicker="POST-CREDITS BLUEPRINT" label="THE FIVE-TARGET HIT LIST" accent="#10B981" align="center" />
      {FIVE_CONDUITS.map((id, i) => {
        const appear = interpolate(f, [15 + i * 24, 35 + i * 24], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <g key={id} opacity={appear}>
            <ConduitPod25D id={id} x={240 + i * 360} y={610} scale={1.08} captured showSub />
          </g>
        );
      })}
    </Stage25D>
  );
};

const BeatLivingGauntletMatrix: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#0A1715" zoomFrom={1.05} zoomTo={1.0} durationInFrames={201}>
      <DoomFullBodyRig25D x={960} y={640} scale={1.15} mode="command" />
      {FIVE_CONDUITS.map((id, i) => {
        const rad = (((i * 72 - 90) + f * 0.4) * Math.PI) / 180;
        const px = 960 + Math.cos(rad) * 520;
        const py = 605 + Math.sin(rad) * 245;
        return (
          <g key={id}>
            <line x1={960} y1={605} x2={px} y2={py} stroke="#34D399" strokeWidth={4} strokeDasharray="12 8" opacity={0.75} />
            <ConduitPod25D id={id} x={px} y={py} scale={0.82} captured />
          </g>
        );
      })}
      <EditorialBadge x={960} y={136} kicker="NOT AN ARMY" label="A LIVING INFINITY GAUNTLET" accent="#10B981" align="center" />
    </Stage25D>
  );
};

const BeatChessboardTrap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#141923" zoomFrom={1.0} zoomTo={1.04} durationInFrames={560}>
      <polygon points="140,800 1780,800 1920,1080 0,1080" fill="#1E293B" stroke="#334155" strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((c) => (
        <line key={c} x1={260 + c * 200} y1={800} x2={c * 274} y2={1080} stroke="#334155" strokeWidth={3} />
      ))}
      <ThorRig25D x={290} y={680} scale={0.82} lightning={f > 180} />
      <SamCapRig25D x={630} y={700} scale={0.8} />
      <ReedAndSueRig25D x={960} y={705} scale={0.78} />
      <CyclopsRig25D x={1290} y={700} scale={0.8} flipX />
      <MagnetoRig25D x={1630} y={680} scale={0.82} flipX />
      <DoomPortraitRig25D x={960} y={320} scale={0.62} mood="smug" magicGlow={0.65} />
      <EditorialBadge x={110} y={140} kicker="ACT 3 // THE TRAP" label="DIVIDE, EXHAUST, ISOLATE" accent="#F59E0B" />
    </Stage25D>
  );
};

const BeatPressurePoints: React.FC = () => {
  const f = useCurrentFrame();
  const activePanel = f < 160 ? 0 : f < 290 ? 1 : 2;
  const panels = [
    { x: 110, title: "GUILT", color: "#38BDF8" },
    { x: 690, title: "PROTECT FAMILY", color: "#60A5FA" },
    { x: 1270, title: "FIRST PUNCH", color: "#EF4444" },
  ];
  return (
    <Stage25D bg="#10151E" zoomFrom={1.0} zoomTo={1.03} durationInFrames={432}>
      {panels.map((p, idx) => (
        <g key={p.title} opacity={idx <= activePanel ? 1 : 0.3}>
          <rect x={p.x} y={240} width={540} height={740} rx={18} fill="#18202C" stroke={idx === activePanel ? p.color : "#334155"} strokeWidth={5} />
          <text x={p.x + 270} y={315} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={36} fontWeight={900} fill={p.color}>
            {p.title}
          </text>
        </g>
      ))}
      <ThorRig25D x={380} y={690} scale={0.86} lightning={activePanel === 0} />
      <ReedAndSueRig25D x={960} y={700} scale={0.82} shieldActive={activePanel >= 1} />
      <CyclopsRig25D x={1540} y={700} scale={0.86} firingBeam={activePanel === 2} beamLength={160} />
      <EditorialBadge x={960} y={136} kicker="PSYCHOLOGICAL LEVERAGE" label="STEERING EVERY HERO" accent="#10B981" align="center" />
    </Stage25D>
  );
};

const BeatDoomSmokeExtraction: React.FC = () => {
  const f = useCurrentFrame();
  const capturedCount = Math.min(5, Math.floor(f / 36) + 1);
  return (
    <Stage25D bg="#151D22" zoomFrom={1.0} zoomTo={1.08} durationInFrames={211}>
      <ellipse cx={640 - f * 1.4} cy={620} rx={520} ry={340} fill="rgba(148, 163, 184, 0.16)" />
      <ellipse cx={1280 + f * 1.4} cy={620} rx={520} ry={340} fill="rgba(148, 163, 184, 0.16)" />
      <DoomFullBodyRig25D x={680 + f * 0.9} y={660} scale={1.16} mode="stride" />
      <g transform="translate(1320, 210)">
        <rect x={0} y={0} width={490} height={410} rx={14} fill="rgba(10,16,20,0.9)" stroke="#10B981" strokeWidth={3} />
        <text x={32} y={50} fontFamily="JetBrains Mono, monospace" fontSize={20} fontWeight={700} fill="#34D399">
          EXTRACTION LOG // ONE BY ONE
        </text>
        {["01 HULK", "02 SCARLET WITCH", "03 CAPTAIN MARVEL", "04 DR. STRANGE", "05 LOKI"].map((name, i) => {
          const done = i < capturedCount;
          return (
            <g key={name} transform={`translate(32, ${98 + i * 60})`}>
              <circle cx={10} cy={-7} r={9} fill={done ? "#10B981" : "#334155"} />
              <text x={34} y={0} fontFamily="Inter, sans-serif" fontSize={25} fontWeight={800} fill={done ? "#F8FAFC" : "#64748B"}>
                {name}
              </text>
              {done && (
                <text x={420} y={0} textAnchor="end" fontFamily="JetBrains Mono, monospace" fontSize={16} fontWeight={700} fill="#34D399">
                  SECURED
                </text>
              )}
            </g>
          );
        })}
      </g>
    </Stage25D>
  );
};

const BeatOnlyAdultInRoom: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#121E24" zoomFrom={1.0} zoomTo={1.05} durationInFrames={584}>
      <LatverianThroneHallBackdrop25D />
      <DoomPortraitRig25D x={540} y={620} scale={1.12} mood="narrow" magicGlow={0.6} />
      {[
        { label: "TOO EMOTIONAL", y: 310, start: 220 },
        { label: "TOO DIVIDED", y: 460, start: 275 },
        { label: "TOO SLOW", y: 610, start: 330 },
      ].map((item) => {
        const op = interpolate(f, [item.start, item.start + 22], [0.22, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <g key={item.label} opacity={op}>
            <EditorialBadge x={1120} y={item.y} label={item.label} accent="#EF4444" />
          </g>
        );
      })}
      <EditorialBadge
        x={1120}
        y={144}
        kicker="DOOM'S VERDICT"
        label={f > 400 ? "THE ONLY ADULT IN THE ROOM" : "DISGUST FOR CHAOS"}
        accent="#10B981"
      />
    </Stage25D>
  );
};

const BeatGriefAndEgoSeal: React.FC = () => {
  const f = useCurrentFrame();
  const seal = interpolate(f, [150, 260], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Stage25D bg="#11131B" zoomFrom={1.02} zoomTo={1.1} durationInFrames={420}>
      <UnmaskedVictorRig25D x={960} y={610} scale={1.28} scarProgress={1} griefProgress={0.9} maskSealProgress={seal} />
      <EditorialBadge x={110} y={144} kicker="GRIEF + EGO LOCKED" label="SEALED BEHIND IRON" accent="#10B981" />
    </Stage25D>
  );
};

const BeatCleanYouTubeOutro: React.FC = () => {
  return (
    <Stage25D bg="#0B1418" zoomFrom={1.0} zoomTo={1.02} durationInFrames={144} fadeOutFrames={18}>
      <LatverianThroneHallBackdrop25D />
      <g opacity={0.45}>
        <DoomFullBodyRig25D x={960} y={530} scale={0.95} mode="throne_sit" />
      </g>
      <text x={960} y={230} textAnchor="middle" fontFamily="Inter, sans-serif" fontSize={54} fontWeight={900} fill="#F8FAFC">
        WATCH NEXT
      </text>
      <rect x={260} y={360} width={600} height={338} rx={18} fill="rgba(15,23,42,0.75)" stroke="#34D399" strokeWidth={4} />
      <rect x={1060} y={360} width={600} height={338} rx={18} fill="rgba(15,23,42,0.75)" stroke="#34D399" strokeWidth={4} />
    </Stage25D>
  );
};

export const Doom25DEssayV2: React.FC = () => {
  const frame = useCurrentFrame();
  const bgmVol = interpolate(
    frame,
    [0, 30, DOOM_V2_TOTAL_FRAMES - 75, DOOM_V2_TOTAL_FRAMES],
    [0.02, 0.16, 0.16, 0.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1117" }}>
      <Audio src={staticFile("projects/doom_collector_v2/doom_v2_master.wav")} volume={1.0} />
      <Audio src={staticFile("projects/doom_collector_v2/doom_v2_bgm.wav")} volume={bgmVol} />

      {/* COLD OPEN (f0 -> f1535) */}
      <Sequence from={0} durationInFrames={163}><BeatHookIntro /></Sequence>
      <Sequence from={163} durationInFrames={171}><BeatSentinelsAndClash /></Sequence>
      <Sequence from={334} durationInFrames={171}><BeatNotAnInvasion /></Sequence>
      <Sequence from={505} durationInFrames={276}><BeatIntellectVsBrawl /></Sequence>
      <Sequence from={781} durationInFrames={393}><BeatFrontBackDoor /></Sequence>
      <Sequence from={1174} durationInFrames={361}><BeatDoomStudiedThanos /></Sequence>

      {/* ACT 1: WHY THE STONES FAILED & BATTLEWORLD (f1535 -> f3488) */}
      <Sequence from={1535} durationInFrames={437}><BeatThanosSnapFlaw /></Sequence>
      <Sequence from={1972} durationInFrames={522}><BeatThanosOffConduitsOrbit /></Sequence>
      <Sequence from={2494} durationInFrames={549}><BeatUnmaskedVictorGrief /></Sequence>
      <Sequence from={3043} durationInFrames={445}>
        <BattleworldSceneWrapper durationInFrames={445} />
      </Sequence>

      {/* ACT 2: THE FIVE CONDUITS (f3488 -> f6053) */}
      <Sequence from={3488} durationInFrames={219}><BeatFiveTargetBlueprint /></Sequence>
      <Sequence from={3707} durationInFrames={598}><HulkSceneWrapper durationInFrames={598} /></Sequence>
      <Sequence from={4305} durationInFrames={500}><WandaSceneWrapper durationInFrames={500} /></Sequence>
      <Sequence from={4805} durationInFrames={339}><MarvelSceneWrapper durationInFrames={339} /></Sequence>
      <Sequence from={5144} durationInFrames={515}><StrangeSceneWrapper durationInFrames={515} /></Sequence>
      <Sequence from={5659} durationInFrames={193}><LokiSceneWrapper durationInFrames={193} /></Sequence>
      <Sequence from={5852} durationInFrames={201}><BeatLivingGauntletMatrix /></Sequence>

      {/* ACT 3: THE CHESSBOARD TRAP (f6053 -> f7566) */}
      <Sequence from={6053} durationInFrames={560}><BeatChessboardTrap /></Sequence>
      <Sequence from={6613} durationInFrames={432}><BeatPressurePoints /></Sequence>
      <Sequence from={7045} durationInFrames={310}><ClashSceneWrapper durationInFrames={310} /></Sequence>
      <Sequence from={7355} durationInFrames={211}><BeatDoomSmokeExtraction /></Sequence>

      {/* ACT 4: THE SAVIOR COMPLEX & THRONE FINALE (f7566 -> f9704) */}
      <Sequence from={7566} durationInFrames={409}><VsSplitSceneWrapper durationInFrames={409} /></Sequence>
      <Sequence from={7975} durationInFrames={584}><BeatOnlyAdultInRoom /></Sequence>
      <Sequence from={8559} durationInFrames={420}><BeatGriefAndEgoSeal /></Sequence>
      <Sequence from={8979} durationInFrames={581}><FinaleStairsWrapper durationInFrames={581} /></Sequence>
      <Sequence from={9560} durationInFrames={144}><BeatCleanYouTubeOutro /></Sequence>
    </AbsoluteFill>
  );
};

const BattleworldSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#0B1117" zoomFrom={1.0} zoomTo={1.06} durationInFrames={durationInFrames}>
      <BattleworldReconstruction25D localFrame={f} />
      <EditorialBadge
        x={960}
        y={136}
        kicker="SALVAGING DYING EARTHS"
        label={f > 180 ? "PATCHWORK BATTLEWORLD" : "TEAR IT DOWN"}
        accent="#10B981"
        align="center"
      />
    </Stage25D>
  );
};

const HulkSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#141B22" zoomFrom={1.0} zoomTo={1.05} durationInFrames={durationInFrames}>
      <UndergroundBunkerScene25D localFrame={f} />
    </Stage25D>
  );
};

const WandaSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#18121B" zoomFrom={1.0} zoomTo={1.05} durationInFrames={durationInFrames}>
      <WundagoreRubbleScene25D localFrame={f} />
    </Stage25D>
  );
};

const MarvelSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#141828" zoomFrom={1.0} zoomTo={1.06} durationInFrames={durationInFrames}>
      <CosmicIncursionScene25D localFrame={f} />
    </Stage25D>
  );
};

const StrangeSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#1A171C" zoomFrom={1.0} zoomTo={1.05} durationInFrames={durationInFrames}>
      <SanctumBreachScene25D localFrame={f} />
    </Stage25D>
  );
};

const LokiSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#091418" zoomFrom={1.0} zoomTo={1.06} durationInFrames={durationInFrames}>
      <YggdrasilThroneScene25D localFrame={f} />
    </Stage25D>
  );
};

const ClashSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#241920" zoomFrom={1.0} zoomTo={1.06} durationInFrames={durationInFrames}>
      <BattleClashScene25D localFrame={f} />
    </Stage25D>
  );
};

const VsSplitSceneWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#0E141B" zoomFrom={1.0} zoomTo={1.04} durationInFrames={durationInFrames}>
      <DoomVsThanosSplit25D localFrame={f} />
    </Stage25D>
  );
};

const FinaleStairsWrapper: React.FC<{ durationInFrames: number }> = ({ durationInFrames }) => {
  const f = useCurrentFrame();
  return (
    <Stage25D bg="#0E151B" zoomFrom={1.0} zoomTo={1.07} durationInFrames={durationInFrames}>
      <AshStairsToThrone25D localFrame={f} />
      {f > 350 && (
        <EditorialBadge x={960} y={140} kicker="THE REAL TRAGEDY" label="NO LINE LEFT HE WON'T CROSS" accent="#10B981" align="center" />
      )}
    </Stage25D>
  );
};