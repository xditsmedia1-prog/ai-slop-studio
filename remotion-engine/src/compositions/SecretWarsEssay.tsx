import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {noise2D} from '@remotion/noise';
import {
  type ActThemeId,
  EditorialBadgeHTML,
  EightHourClockHUD,
  Stage25DPro,
} from '../explainer25d/Stage25DPro';
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  DoomMaskMacroRig,
  DoomVsThanosClimaxSilhouette,
  EpilogueDawnAndPillars,
  FilmGrainAndLightLeak,
  GauntletShatterMacro,
  IvoryKingsMonolithRig,
  LibraryOfWorldsProceduralBG,
  LifeRaftHullSplitMacro,
  ProceduralCollidingEarth,
  RealityFractureOverlay,
  SilhouettedSkylineAndCliff,
  TactileTriggerMacro,
  WarRoomHologramEnv,
} from '../explainer25d/ProceduralBackgrounds';
import {
  FreezeVoteOverlay,
  LikeCTAPill,
  UniverseCounterHUD,
  WatchNextEndScreen,
} from '../explainer25d/SecretWarsHUD';
import alignment from '../explainer25d/secretWarsAlignment.json';

export const SECRET_WARS_TOTAL_FRAMES = alignment.totalFrames30fps; // 41472

const SvgLayer: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

const formatCountdown = (startMinutes: number, endMinutes: number, progress: number): string => {
  const totalSec = Math.max(0, Math.round(interpolate(progress, [0, 1], [startMinutes * 60, endMinutes * 60])));
  const hh = Math.floor(totalSec / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
};

interface SfxCueSpec {
  from: number;
  durationInFrames: number;
  file: string;
  volume: number;
}

const SFX_CUES: readonly SfxCueSpec[] = [
  {from: 415, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.34},
  {from: 886, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.30},
  {from: 1316, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.28},
  {from: 2023, durationInFrames: 60, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.32},
  {from: 2202, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg', volume: 0.35},
  {from: 2623, durationInFrames: 150, file: 'audio/secret_wars/sfx/riser/fs-396161-scary-hits-risers-001.ogg', volume: 0.26},
  {from: 3286, durationInFrames: 60, file: 'audio/secret_wars/sfx/transition/fs-856168-cyberpunk-glitch-hologram-tran.ogg', volume: 0.30},
  {from: 5058, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.30},
  {from: 5187, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg', volume: 0.36},
  {from: 6260, durationInFrames: 55, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.28},
  {from: 6719, durationInFrames: 60, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.30},
  {from: 7838, durationInFrames: 120, file: 'audio/secret_wars/sfx/riser/fs-464250-echo-chromatic-riser-wav.ogg', volume: 0.26},
  {from: 8564, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_heartbeat_thump.wav', volume: 0.34},
  {from: 9562, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-347561-micheal-bay-hit.ogg', volume: 0.38},
  {from: 10567, durationInFrames: 45, file: 'audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg', volume: 0.34},
  {from: 11729, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.32},
  {from: 12469, durationInFrames: 60, file: 'audio/secret_wars/sfx/transition/fs-856168-cyberpunk-glitch-hologram-tran.ogg', volume: 0.28},
  {from: 13660, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.34},
  {from: 15538, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-177242-cinematic-impact.ogg', volume: 0.35},
  {from: 17054, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.32},
  {from: 17418, durationInFrames: 40, file: 'audio/secret_wars/sfx/glitch/kenney-interface-glitch-002.ogg', volume: 0.34},
  {from: 18732, durationInFrames: 40, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.26},
  {from: 18916, durationInFrames: 60, file: 'audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg', volume: 0.36},
  {from: 20261, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.32},
  {from: 21362, durationInFrames: 75, file: 'audio/secret_wars/sfx/riser/fs-685256-riser-sound-effect-short-wav.ogg', volume: 0.30},
  {from: 22770, durationInFrames: 90, file: 'audio/secret_wars/sfx/impact/fs-222517-dramatic-hit.ogg', volume: 0.38},
  {from: 23772, durationInFrames: 75, file: 'audio/secret_wars/sfx/impact/kenney-sci-lowfrequency-explosion-000.ogg', volume: 0.36},
  {from: 24708, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.28},
  {from: 26687, durationInFrames: 110, file: 'audio/secret_wars/sfx/impact/fs-347561-micheal-bay-hit.ogg', volume: 0.38},
  {from: 26989, durationInFrames: 65, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.32},
  {from: 27726, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.34},
  {from: 28544, durationInFrames: 70, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.34},
  {from: 31655, durationInFrames: 50, file: 'audio/secret_wars/sfx/cinematic/_synth_heartbeat_thump.wav', volume: 0.32},
  {from: 32694, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_iron_clank.wav', volume: 0.32},
  {from: 33389, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.30},
  {from: 33646, durationInFrames: 55, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.35},
  {from: 34611, durationInFrames: 55, file: 'audio/secret_wars/sfx/impact/kenney-impact-impactpunch-heavy-000.ogg', volume: 0.38},
  {from: 34855, durationInFrames: 75, file: 'audio/secret_wars/sfx/riser/fs-685256-riser-sound-effect-short-wav.ogg', volume: 0.28},
  {from: 36265, durationInFrames: 85, file: 'audio/secret_wars/sfx/riser/fs-174363-rewind.ogg', volume: 0.32},
  {from: 38084, durationInFrames: 75, file: 'audio/secret_wars/sfx/cinematic/_synth_act_chime_warm.wav', volume: 0.35},
  {from: 38805, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_mask_seal.wav', volume: 0.30},
  {from: 39489, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.26},
  {from: 40206, durationInFrames: 45, file: 'audio/secret_wars/sfx/cinematic/_synth_bomb_tick.wav', volume: 0.30},
];

/* ================= ACT 0: COLD OPEN — 7 KINETIC SHOTS (0..900) + CONTINUATION (900..2202) ================= */

const Shot01DoomMacro: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const zoomScale = interpolate(f, [0, durationInFrames], [1.24, 1.06], {
    easing: Easing.out(Easing.exp),
    extrapolateRight: 'clamp',
  });
  const eyeIgnite = interpolate(f, [32, 46], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const flashCut = interpolate(f, [83, 88], [0, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[-8, 10]}
      zoom={[1.0, 1.02]}
      particleCount={14}
      backdrop={<SvgLayer><CrimsonStormCloudsBG intensity={0.95} /></SvgLayer>}
      characters={
        <SvgLayer>
          <g transform={`translate(${960 * (1 - zoomScale)}, ${540 * (1 - zoomScale)}) scale(${zoomScale})`}>
            <DoomMaskMacroRig eyeIgniteProgress={eyeIgnite} rimColor="#F43F5E" />
          </g>
        </SvgLayer>
      }
      foreground={
        <SvgLayer>
          {/* Fast Foreground White Ash Sweeping 1.4x */}
          {Array.from({length: 18}).map((_, idx) => {
            const ax = ((idx * 170 + f * (24 + (idx % 4) * 7)) % 2240) - 160;
            const ay = 140 + ((idx * 113) % 820) - f * 2.2;
            const len = 18 + (idx % 4) * 14;
            return (
              <line
                key={idx}
                x1={ax}
                y1={ay}
                x2={ax + len}
                y2={ay - len * 0.25}
                stroke="#FFE4E6"
                strokeWidth={2 + (idx % 2)}
                opacity={0.45}
                strokeLinecap="round"
              />
            );
          })}
          {flashCut > 0.02 && <rect width={1920} height={1080} fill="#E11D48" opacity={flashCut} />}
        </SvgLayer>
      }
      hud={<FilmGrainAndLightLeak leakColor="#FB7185" leakOpacity={0.28} />}
    />
  );
};

const Shot02BloodSky: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const tiltY = interpolate(f, [0, durationInFrames], [60, -30], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const isStrobe = f >= 55 && f <= 66;
  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[12, -12]}
      zoom={[1.02, 1.08]}
      backdrop={<SvgLayer><CrimsonStormCloudsBG strobeFrame={57} tiltY={tiltY} /></SvgLayer>}
      midground={
        <SvgLayer>
          <SilhouettedSkylineAndCliff
            tiltY={tiltY}
            rimColor={isStrobe ? '#FFE4E6' : '#F43F5E'}
            showHeroSilhouette
          />
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML kicker="MARVEL COMICS // 2015" label="THE SKY TURNS TO BLOOD" accent="#E63946" />
          <FilmGrainAndLightLeak leakColor="#F43F5E" leakOpacity={0.22} />
        </>
      }
    />
  );
};

const Shot03EarthReveal: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  const heroDropY = interpolate(f, [0, durationInFrames], [0, 52], {extrapolateRight: 'clamp'});
  const heroBlur = interpolate(f, [18, 96], [0, 4.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[-10, 10]}
      zoom={[1.0, 1.05]}
      backdrop={<SvgLayer><CrimsonStormCloudsBG intensity={0.85} /></SvgLayer>}
      midground={
        <SvgLayer>
          <ProceduralCollidingEarth x={960} y={310} radius={345} descentProgress={p} theme="crimson" />
        </SvgLayer>
      }
      foreground={
        <SvgLayer>
          <SilhouettedSkylineAndCliff
            tiltY={18}
            heroDropY={heroDropY}
            heroBlurPx={heroBlur}
            rimColor="#FB7185"
            showHeroSilhouette
          />
        </SvgLayer>
      }
      hud={<FilmGrainAndLightLeak leakColor="#FB7185" leakOpacity={0.2} />}
    />
  );
};

const Shot04ClockFracture: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const shakeIn = f < 14 ? Math.exp(-f * 0.25) * 7 : 0;
  const shakeTick = f >= 98 ? Math.exp(-(f - 98) * 0.22) * 7 : 0;
  const shakeAmp = Math.max(shakeIn, shakeTick);
  const shakeX = Math.sin(f * 2.7) * shakeAmp;
  const shakeY = Math.cos(f * 3.1) * shakeAmp * 0.7;
  const fracP = interpolate(f, [0, 95], [0.06, 1], {extrapolateRight: 'clamp'});
  const clockStr = formatCountdown(480, 476, f / durationInFrames);

  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[-8, 8]}
      zoom={[1.02, 1.07]}
      backdrop={
        <SvgLayer>
          <g transform={`translate(${shakeX}, ${shakeY})`}>
            <CrimsonStormCloudsBG intensity={0.95} />
            <ProceduralCollidingEarth x={960} y={340} radius={320} descentProgress={0.85} theme="crimson" />
          </g>
        </SvgLayer>
      }
      midground={
        <SvgLayer>
          <g transform={`translate(${shakeX}, ${shakeY})`}>
            <RealityFractureOverlay progress={fracP} color="#F43F5E" coreColor="#FFF1F2" />
          </g>
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML kicker="INCURSION WINDOW" label="EIGHT HOURS TO LIVE" accent="#EF4444" />
          <EightHourClockHUD timeText={clockStr} sublabel="COUNTDOWN ACTIVE" accent="#EF4444" />
          <FilmGrainAndLightLeak leakColor="#EF4444" leakOpacity={0.26} />
        </>
      }
    />
  );
};

const Shot05CosmicCollision: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const closeP = interpolate(f, [0, 75, durationInFrames], [0, 0.84, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateRight: 'clamp',
  });
  const xLeft = interpolate(closeP, [0, 1], [360, 525]);
  const xRight = interpolate(closeP, [0, 1], [1560, 1395]);
  const shockR = interpolate(closeP, [0.55, 1], [30, 520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const countVal = f >= 95 ? '0' : '2';

  return (
    <Stage25DPro
      themeId="incursion_red"
      durationInFrames={durationInFrames}
      panX={[0, 0]}
      zoom={[1.0, 1.06]}
      backdrop={<SvgLayer><CrimsonStormCloudsBG intensity={0.7} /></SvgLayer>}
      midground={
        <SvgLayer>
          <ProceduralCollidingEarth x={xLeft} y={540} radius={435} descentProgress={0.5} theme="blue" />
          <ProceduralCollidingEarth x={xRight} y={540} radius={435} descentProgress={0.5} theme="crimson" />
        </SvgLayer>
      }
      foreground={
        <SvgLayer>
          {closeP > 0.55 && (
            <g transform="translate(960, 540)">
              <circle cx={0} cy={0} r={shockR} fill="none" stroke="#FEF08A" strokeWidth={6} opacity={0.75} />
              <circle cx={0} cy={0} r={shockR * 0.68} fill="none" stroke="#F43F5E" strokeWidth={10} opacity={0.55} />
            </g>
          )}
          <RealityFractureOverlay
            progress={Math.min(1, closeP * 1.15)}
            color="#FB7185"
            coreColor="#FFFFFF"
            crackPaths={['M 960 90 L 940 310 L 975 540 L 945 770 L 960 990']}
          />
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML kicker="TOTAL ANNIHILATION" label="BOTH UNIVERSES DIE" accent="#EF4444" />
          <UniverseCounterHUD count={countVal} accent="#EF4444" />
          <FilmGrainAndLightLeak leakColor="#FB7185" leakOpacity={0.24} />
        </>
      }
    />
  );
};

const Shot06TactileTrigger: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const thumbP = interpolate(f, [0, durationInFrames - 15], [0.15, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[0, 0]}
      zoom={[1.0, 1.18]}
      backdrop={<SvgLayer><CrimsonStormCloudsBG intensity={0.65} /></SvgLayer>}
      characters={<SvgLayer><TactileTriggerMacro thumbPressProgress={thumbP} tremorAmp={3.2} /></SvgLayer>}
      hud={
        <>
          <EditorialBadgeHTML kicker="ONE WAY OUT" label="PRESS IT. MURDER BILLIONS." accent="#EF4444" />
          <FilmGrainAndLightLeak leakColor="#EF4444" leakOpacity={0.25} />
        </>
      }
    />
  );
};

const Shot07BinarySplit: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const slideP = interpolate(f, [0, 18], [0, 1], {
    easing: Easing.out(Easing.exp),
    extrapolateRight: 'clamp',
  });
  const leftOffset = (1 - slideP) * -120;
  const rightOffset = (1 - slideP) * 120;

  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[0, 0]}
      zoom={[1.0, 1.05]}
      backdrop={
        <SvgLayer>
          <defs>
            <clipPath id="act0LeftSplit">
              <polygon points="0,0 1080,0 840,1080 0,1080" />
            </clipPath>
            <clipPath id="act0RightSplit">
              <polygon points="1080,0 1920,0 1920,1080 840,1080" />
            </clipPath>
          </defs>
          <g clipPath="url(#act0LeftSplit)" transform={`translate(${leftOffset}, 0)`}>
            <rect width={1920} height={1080} fill="#0A1628" />
            <ProceduralCollidingEarth x={420} y={560} radius={330} descentProgress={0.5} theme="blue" />
          </g>
          <g clipPath="url(#act0RightSplit)" transform={`translate(${rightOffset}, 0)`}>
            <rect width={1920} height={1080} fill="#26070D" />
            <g transform="translate(470, 30) scale(0.82)">
              <TactileTriggerMacro thumbPressProgress={0.85} tremorAmp={2.2} />
            </g>
          </g>
        </SvgLayer>
      }
      foreground={
        <SvgLayer>
          <RealityFractureOverlay
            progress={interpolate(f, [0, 30], [0.1, 1], {extrapolateRight: 'clamp'})}
            color="#F43F5E"
            coreColor="#FFFFFF"
            crackPaths={['M 1080 0 L 1015 260 L 965 510 L 910 780 L 840 1080']}
          />
        </SvgLayer>
      }
      hud={
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
            }}
          >
            {/* Top-Center Title Slam */}
            <div
              style={{
                position: 'absolute',
                top: 136,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 'fit-content',
                padding: '12px 34px',
                background: 'rgba(7, 10, 16, 0.92)',
                border: '2px solid rgba(255,255,255,0.22)',
                boxShadow: '0 14px 36px rgba(0,0,0,0.65)',
                textAlign: 'center',
              }}
            >
              <div style={{fontSize: 13, fontWeight: 800, letterSpacing: '0.24em', color: '#FACC15', marginBottom: 4}}>
                SO WHAT DO YOU DO?
              </div>
              <div style={{fontSize: 38, fontWeight: 900, letterSpacing: '0.06em', color: '#F8FAFC', whiteSpace: 'nowrap'}}>
                THE EIGHT-HOUR CHOICE
              </div>
            </div>

            {/* Left Choice Panel */}
            <div
              style={{
                position: 'absolute',
                left: 84,
                bottom: 112,
                width: 'fit-content',
                padding: '16px 28px',
                background: 'rgba(10, 22, 40, 0.9)',
                borderLeft: '5px solid #38BDF8',
                boxShadow: '0 12px 28px rgba(0,0,0,0.55)',
              }}
            >
              <div style={{fontSize: 13, fontWeight: 800, letterSpacing: '0.18em', color: '#38BDF8'}}>REFUSE</div>
              <div style={{fontSize: 28, fontWeight: 900, color: '#F8FAFC', whiteSpace: 'nowrap'}}>
                KEEP YOUR HANDS CLEAN
              </div>
            </div>

            {/* Right Choice Panel */}
            <div
              style={{
                position: 'absolute',
                right: 84,
                bottom: 112,
                width: 'fit-content',
                padding: '16px 28px',
                background: 'rgba(38, 7, 13, 0.9)',
                borderRight: '5px solid #EF4444',
                boxShadow: '0 12px 28px rgba(0,0,0,0.55)',
                textAlign: 'right',
              }}
            >
              <div style={{fontSize: 13, fontWeight: 800, letterSpacing: '0.18em', color: '#EF4444'}}>DETONATE</div>
              <div style={{fontSize: 28, fontWeight: 900, color: '#F8FAFC', whiteSpace: 'nowrap'}}>
                PRESS THE TRIGGER
              </div>
            </div>
          </div>
          <FilmGrainAndLightLeak leakColor="#F43F5E" leakOpacity={0.22} />
        </>
      }
    />
  );
};

/* ================= PROCEDURAL MOTION HELPERS FOR ACTS 1-9 ================= */

const ProceduralBeatShell: React.FC<{
  themeId: ActThemeId;
  durationInFrames: number;
  panX?: [number, number];
  zoom?: [number, number];
  cutLen?: number;
  leakColor?: string;
  leakOpacity?: number;
  shakeAmp?: number;
  renderSvg: (subIdx: number, subF: number, f: number) => React.ReactNode;
  hud: React.ReactNode;
}> = ({
  themeId,
  durationInFrames,
  panX = [-14, 14],
  zoom = [1.0, 1.06],
  cutLen = 135,
  leakColor = '#EF4444',
  leakOpacity = 0.2,
  shakeAmp = 2.2,
  renderSvg,
  hud,
}) => {
  const f = useCurrentFrame();
  const subIdx = Math.floor(f / cutLen);
  const subF = f - subIdx * cutLen;
  const snapScale = interpolate(subF, [0, 12, cutLen], [1.07, 1.0, 1.035], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const sx = noise2D(`shx-${themeId}`, f * 0.14, subIdx) * shakeAmp;
  const sy = noise2D(`shy-${themeId}`, f * 0.17, subIdx + 3) * shakeAmp;

  return (
    <Stage25DPro
      themeId={themeId}
      durationInFrames={durationInFrames}
      panX={panX}
      zoom={zoom}
      backdrop={
        <SvgLayer>
          <g transform={`translate(${(960 + sx).toFixed(1)}, ${(540 + sy).toFixed(1)}) scale(${snapScale.toFixed(4)}) translate(-960, -540)`}>
            {renderSvg(subIdx, subF, f)}
          </g>
        </SvgLayer>
      }
      hud={
        <>
          {hud}
          <FilmGrainAndLightLeak leakColor={leakColor} leakOpacity={leakOpacity} />
        </>
      }
    />
  );
};

const ArcaneMandalaLayer: React.FC<{
  color?: string;
  wipeProgress?: number;
  darkMagic?: boolean;
}> = ({color = '#F59E0B', wipeProgress = 0.5, darkMagic = false}) => {
  const f = useCurrentFrame();
  const spinA = f * 0.7;
  const spinB = -f * 0.5;
  const r = 175 + wipeProgress * 190;
  return (
    <g>
      {darkMagic && (
        <ellipse cx={960} cy={540} rx={520} ry={340} fill="rgba(126, 34, 206, 0.26)" />
      )}
      <g transform="translate(960, 520)">
        <g transform={`rotate(${spinA})`}>
          <circle cx={0} cy={0} r={r} fill="none" stroke={color} strokeWidth={4} strokeDasharray="24 12" opacity={0.82} />
          <polygon points={`0,${-r * 0.88} ${r * 0.76},${r * 0.44} ${-r * 0.76},${r * 0.44}`} fill="none" stroke={color} strokeWidth={3} opacity={0.7} />
        </g>
        <g transform={`rotate(${spinB})`}>
          <rect x={-r * 0.56} y={-r * 0.56} width={r * 1.12} height={r * 1.12} fill="none" stroke="#FEF08A" strokeWidth={2.5} opacity={0.65} />
          <circle cx={0} cy={0} r={r * 0.34} fill="none" stroke={color} strokeWidth={5} />
        </g>
      </g>
    </g>
  );
};

const MakerClashLayer: React.FC<{
  mode: 'maker_dome' | 'steve_vs_tony' | 'battleworld_globe' | 'cellar_core';
  progress?: number;
  burgerGlow?: boolean;
}> = ({mode, progress = 0.5, burgerGlow = false}) => {
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const spin = f * 0.35;

  if (mode === 'maker_dome') {
    return (
      <g>
        <CrimsonStormCloudsBG intensity={1.1} tiltY={-25} />
        {/* Incursion Orbital Beams Cleaving Clouds */}
        <polygon points="740,0 820,0 640,1080 510,1080" fill="rgba(245, 158, 11, 0.22)" />
        <polygon points="1180,0 1260,0 1410,1080 1280,1080" fill="rgba(56, 189, 248, 0.2)" />
        {/* Silhouette of Elongated Helmeted Architect Facing Skyline */}
        <g transform="translate(960, 790)">
          <path
            d="M -62 290 L -54 -35 C -96 -65 -112 -145 -84 -205 L -52 -232 C -58 -335 -28 -415 0 -418 C 28 -415 58 -335 52 -232 L 84 -205 C 112 -145 96 -65 54 -35 L 62 290 Z"
            fill="#06080E"
            stroke="#F59E0B"
            strokeWidth={3.5}
          />
          <path d="M -34 -248 L 34 -248 L 24 -226 L -24 -226 Z" fill="#FDE047" opacity={0.82} />
        </g>
      </g>
    );
  }

  if (mode === 'steve_vs_tony') {
    const clashShift = Math.sin(f * 0.14) * 28;
    return (
      <g>
        <CrimsonStormCloudsBG intensity={1.25} tiltY={-40} />
        <ProceduralCollidingEarth x={960} y={240} radius={260} descentProgress={0.88} theme="crimson" />
        {/* Left: Backlit Soldier Silhouette Raising Vibranium Rim Shield */}
        <g transform={`translate(${660 + clashShift * 0.5}, 810)`}>
          <path d="M -90 270 L -75 -110 C -95 -195 -40 -230 0 -230 C 40 -230 90 -185 75 -110 L 90 270 Z" fill="#05070C" stroke="#38BDF8" strokeWidth={3} />
          <g transform="translate(135, -130)">
            <circle cx={0} cy={0} r={116} fill="#081226" stroke="#EF4444" strokeWidth={8} />
            <circle cx={0} cy={0} r={78} fill="none" stroke="#F8FAFC" strokeWidth={6} />
            <circle cx={0} cy={0} r={42} fill="none" stroke="#38BDF8" strokeWidth={6} />
          </g>
        </g>
        {/* Right: Backlit Armored Silhouette Charging Blazing Chest Core */}
        <g transform={`translate(${1260 - clashShift * 0.5}, 810)`}>
          <path d="M -90 270 L -85 -125 C -95 -205 -45 -242 0 -242 C 45 -242 95 -205 85 -125 L 90 270 Z" fill="#08060B" stroke="#F97316" strokeWidth={3.5} />
          <polygon points="0,-162 24,-124 0,-94 -24,-124" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={4} />
          <circle cx={0} cy={-128} r={48} fill="#38BDF8" opacity={0.32} />
        </g>
        {/* Mid-Frame Sparks Collision */}
        <circle cx={960} cy={595} r={54 + p * 44} fill="#FEF08A" opacity={0.55 + Math.sin(f * 0.6) * 0.25} />
        <RealityFractureOverlay progress={0.4 + p * 0.5} color="#EF4444" coreColor="#FEF08A" />
      </g>
    );
  }

  if (mode === 'battleworld_globe') {
    return (
      <g>
        <rect width={1920} height={1080} fill="#050911" />
        <BattleworldThroneSilhouette emeraldFlare={0.35} />
        <rect width={1920} height={1080} fill="rgba(5, 9, 17, 0.72)" />
        {/* Rotating Patchwork Battleworld Sphere */}
        <g transform="translate(960, 520)">
          <circle cx={0} cy={0} r={285} fill="rgba(16, 185, 129, 0.14)" stroke="#F8FAFC" strokeWidth={4} />
          <g transform={`rotate(${spin})`}>
            {Array.from({length: 10}).map((_, i) => {
              const a0 = (i / 10) * Math.PI * 2;
              const x1 = Math.cos(a0) * 265;
              const y1 = Math.sin(a0) * 265;
              return (
                <g key={i}>
                  <line x1={0} y1={0} x2={x1} y2={y1} stroke="#34D399" strokeWidth={2.5} opacity={0.65} />
                  <circle cx={x1 * 0.62} cy={y1 * 0.62} r={26} fill="none" stroke="#F8FAFC" strokeWidth={1.8} opacity={0.45} />
                </g>
              );
            })}
          </g>
          <circle cx={0} cy={0} r={145} fill="none" stroke="#34D399" strokeWidth={3} strokeDasharray="16 10" />
          <circle cx={0} cy={0} r={28} fill="#ECFEFF" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={burgerGlow ? 0.55 : 0.95} />
      {/* Warm Subterranean Battery Conduit Core */}
      <g transform="translate(960, 625)">
        <circle cx={0} cy={0} r={190} fill={burgerGlow ? '#F59E0B' : '#10B981'} opacity={0.2} />
        <ellipse cx={0} cy={0} rx={210} ry={66} fill="none" stroke={burgerGlow ? '#FCD34D' : '#34D399'} strokeWidth={3} transform={`rotate(${spin * 0.5})`} />
        <ellipse cx={0} cy={0} rx={210} ry={66} fill="none" stroke="#10B981" strokeWidth={2.5} transform={`rotate(${-spin * 0.4})`} />
        {/* Backlit Cross-Legged Silhouette Conduit */}
        <path
          d="M 0 -132 C 32 -132 42 -92 24 -70 L 72 -32 L 96 68 L 138 118 L -138 118 L -96 68 L -72 -32 L -24 -70 C -42 -92 -32 -132 0 -132 Z"
          fill="#05070B"
          stroke={burgerGlow ? '#FBBF24' : '#34D399'}
          strokeWidth={3.5}
        />
        {burgerGlow && (
          <g transform="translate(0, -10)">
            <circle cx={0} cy={0} r={34} fill="#FEF08A" opacity={0.75} />
            <polygon points="-24,8 24,8 16,-14 -16,-14" fill="#F59E0B" stroke="#FFFBEB" strokeWidth={2.5} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ================= ACT 0 CONTINUATION (900..2202) ================= */

const Beat02TriggerChoice: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const press = interpolate(f, [145, 290], [0.22, 0.72], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="cold_open"
      durationInFrames={durationInFrames}
      cutLen={140}
      leakColor="#EF4444"
      renderSvg={(subIdx, subF) => (
        <>
          {subIdx === 0 && (
            <WarRoomHologramEnv collisionProgress={0.55 + subF * 0.002} showDetonator triggerPressProgress={0.35} />
          )}
          {subIdx === 1 && (
            <>
              <CrimsonStormCloudsBG intensity={0.9} />
              <TactileTriggerMacro thumbPressProgress={press} tremorAmp={6} />
            </>
          )}
          {subIdx >= 2 && (
            <>
              <CrimsonStormCloudsBG intensity={1.1} />
              <DoomMaskMacroRig eyeIgniteProgress={0.85} rimColor="#EF4444" />
            </>
          )}
        </>
      )}
      hud={
        <>
          <EditorialBadgeHTML kicker="THE ONLY WAY OUT" label="ONE TRIGGER IN YOUR PALM" accent="#EF4444" />
          <EightHourClockHUD timeText="04:12:00" sublabel="DETONATOR ARMED" accent="#EF4444" />
        </>
      }
    />
  );
};

const Beat03Flashforward: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const beat = f < 173 ? 0 : f < 428 ? 1 : 2;
  const sub = f < 173 ? 0 : f < 300 ? 1 : f < 428 ? 2 : f < 568 ? 3 : 4;
  return (
    <Stage25DPro
      themeId={beat === 2 ? 'battleworld_white' : 'cold_open'}
      durationInFrames={durationInFrames}
      panX={[-18, 18]}
      zoom={[1.0, 1.06]}
      backdrop={
        <SvgLayer>
          {sub === 0 && (
            <>
              <CrimsonStormCloudsBG intensity={1.3} strobeFrame={80} />
              <ProceduralCollidingEarth x={960} y={480} radius={330} descentProgress={0.82} theme="crimson" />
              <RealityFractureOverlay progress={0.68} />
            </>
          )}
          {sub === 1 && <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.9} />}
          {sub === 2 && <IvoryKingsMonolithRig shatterProgress={0.35} />}
          {sub === 3 && <BattleworldThroneSilhouette strangePresent={false} emeraldFlare={0.85} />}
          {sub === 4 && (
            <>
              <BattleworldThroneSilhouette emeraldFlare={0.95} />
              <rect width={1920} height={1080} fill="rgba(5, 8, 12, 0.55)" />
              <DoomMaskMacroRig eyeIgniteProgress={1} rimColor="#10B981" />
            </>
          )}
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML
            kicker={beat === 0 ? 'BROKEN VOWS' : beat === 1 ? '25 YEARS OF WAR' : 'BLINDING WHITE MARBLE'}
            label={beat === 0 ? 'HEROES BREAK EVERY OATH' : beat === 1 ? 'A BOMB OF LIVING MEN' : 'GOD EMPEROR DOOM'}
            accent={beat === 2 ? '#059669' : '#E63946'}
          />
          <FilmGrainAndLightLeak leakColor={beat === 2 ? '#10B981' : '#EF4444'} leakOpacity={0.22} />
        </>
      }
    />
  );
};

const Beat04BinaryTitleCard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const splitOp = interpolate(f, [0, 18], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <Stage25DPro
      themeId="cold_open"
      durationInFrames={durationInFrames}
      panX={[0, 0]}
      zoom={[1.0, 1.05]}
      backdrop={
        <SvgLayer>
          <defs>
            <clipPath id="binSplitLeft">
              <rect x={0} y={0} width={960} height={1080} />
            </clipPath>
            <clipPath id="binSplitRight">
              <rect x={960} y={0} width={960} height={1080} />
            </clipPath>
          </defs>
          <rect x={0} y={0} width={960} height={1080} fill="#09101E" />
          <g clipPath="url(#binSplitLeft)">
            <SilhouettedSkylineAndCliff rimColor="#38BDF8" tiltY={18} />
          </g>
          <rect x={960} y={0} width={960} height={1080} fill="#210910" />
          <g clipPath="url(#binSplitRight)">
            <g transform="translate(460, 0)">
              <DoomMaskMacroRig eyeIgniteProgress={0.92} rimColor="#EF4444" />
            </g>
          </g>
          <line x1={960} y1={0} x2={960} y2={1080} stroke="#F8FAFC" strokeWidth={6} opacity={0.88} />
        </SvgLayer>
      }
      hud={
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              paddingTop: 148,
              opacity: splitOp,
              fontFamily: 'Inter, Segoe UI, system-ui, sans-serif',
            }}
          >
            <div
              style={{
                width: 'fit-content',
                padding: '14px 36px',
                background: 'rgba(9, 13, 20, 0.92)',
                border: '2px solid rgba(255,255,255,0.22)',
                boxShadow: '0 14px 40px rgba(0,0,0,0.65)',
                textAlign: 'center',
              }}
            >
              <div style={{fontSize: 15, fontWeight: 800, letterSpacing: '0.24em', color: '#FACC15', marginBottom: 6}}>
                HERO OR MONSTER?
              </div>
              <div style={{fontSize: 44, fontWeight: 900, letterSpacing: '0.06em', color: '#F8FAFC', whiteSpace: 'nowrap'}}>
                THE EIGHT-HOUR CHOICE
              </div>
            </div>
          </div>
          <FilmGrainAndLightLeak leakColor="#F43F5E" leakOpacity={0.18} />
        </>
      }
    />
  );
};

/* ================= ACT 1: INCURSION & GAUNTLET (2202..6719) ================= */

const Beat05WakandaMorning: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  return (
    <ProceduralBeatShell
      themeId="incursion_red"
      durationInFrames={durationInFrames}
      cutLen={135}
      leakColor="#FF4444"
      renderSvg={(subIdx, subF) => {
        const mod = subIdx % 3;
        return (
          <>
            <CrimsonStormCloudsBG intensity={1.1} tiltY={mod === 1 ? -40 : 0} strobeFrame={42} />
            {mod === 0 && (
              <>
                <ProceduralCollidingEarth x={1180} y={290} radius={250} descentProgress={0.28 + f * 0.0005} />
                <SilhouettedSkylineAndCliff rimColor="#FF5252" />
              </>
            )}
            {mod === 1 && (
              <g transform={`translate(960, 540) scale(${1.35 + subF * 0.001}) translate(-960, -480)`}>
                <ProceduralCollidingEarth x={960} y={470} radius={320} descentProgress={0.62} />
                <RealityFractureOverlay progress={0.45 + (f / durationInFrames) * 0.5} />
              </g>
            )}
            {mod === 2 && (
              <g transform="translate(960, 540) scale(1.42) translate(-460, -640)">
                <SilhouettedSkylineAndCliff rimColor="#EF4444" />
              </g>
            )}
          </>
        );
      }}
      hud={
        <EditorialBadgeHTML
          kicker="ACT I // WAKANDA"
          label={f > 540 ? 'BLACK SWAN ARRIVES' : 'THE FIRST INCURSION'}
          accent="#FF4444"
        />
      }
    />
  );
};

const Beat06IlluminatiIncursion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="incursion_red"
      durationInFrames={durationInFrames}
      cutLen={138}
      leakColor="#EF4444"
      renderSvg={(subIdx) => {
        const mod = subIdx % 3;
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.62) translate(-960, -455)">
              <WarRoomHologramEnv collisionProgress={0.25 + p * 0.72} showDetonator={false} councilMode="illuminati" />
            </g>
          );
        }
        if (mod === 2) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.15} />
              <ProceduralCollidingEarth x={960} y={495} radius={320} descentProgress={0.3 + p * 0.65} theme="crimson" />
              <RealityFractureOverlay progress={0.2 + p * 0.7} />
            </>
          );
        }
        return <WarRoomHologramEnv collisionProgress={0.18 + p * 0.78} showDetonator={false} councilMode="illuminati" />;
      }}
      hud={
        <>
          <EditorialBadgeHTML kicker="THE ILLUMINATI" label="EIGHT HOURS PER COLLISION" accent="#FF4444" />
          <UniverseCounterHUD count="∞" accent="#FF4444" />
        </>
      }
    />
  );
};

const Beat07GauntletShatter: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const clearSky = f >= 248 && f < 377;
  const shatterP = interpolate(f, [377, 642], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoomToHand = f >= 545 && f < 720;
  const afterMathMod = f >= 720 ? Math.floor((f - 720) / 135) % 2 : -1;

  return (
    <Stage25DPro
      themeId="incursion_red"
      durationInFrames={durationInFrames}
      panX={[-12, 12]}
      zoom={[1.0, 1.07]}
      backdrop={
        <SvgLayer>
          <CrimsonStormCloudsBG intensity={clearSky ? 0.45 : 1.2} strobeFrame={385} />
          {afterMathMod === 1 ? (
            <>
              <ProceduralCollidingEarth x={960} y={480} radius={340} descentProgress={0.78} />
              <RealityFractureOverlay progress={0.85} />
            </>
          ) : (
            <g
              transform={
                zoomToHand
                  ? 'translate(960, 540) scale(1.42) translate(-960, -560)'
                  : f >= 124 && f < 248
                  ? 'translate(960, 540) scale(1.18) translate(-960, -540)'
                  : undefined
              }
            >
              <GauntletShatterMacro shatterProgress={shatterP} skyFlash={clearSky ? 0.35 : 0} />
            </g>
          )}
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML
            kicker={shatterP > 0.25 ? 'NO MIRACLES LEFT' : 'THE NOBLE ANSWER'}
            label={shatterP > 0.25 ? 'INFINITY STONES SHATTER' : 'THE INFINITY GAUNTLET'}
            accent={shatterP > 0.25 ? '#EF4444' : '#FACC15'}
          />
          <FilmGrainAndLightLeak leakColor={shatterP > 0.2 ? '#FACC15' : '#EF4444'} leakOpacity={0.22} />
        </>
      }
    />
  );
};

const Beat08StrangeWipesCap: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const wipe = interpolate(f, [150, 460], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="incursion_red"
      durationInFrames={durationInFrames}
      cutLen={130}
      leakColor="#F59E0B"
      renderSvg={(subIdx) => (
        <>
          <WarRoomHologramEnv collisionProgress={0.44} hologramTint="#F59E0B" councilMode="illuminati" />
          <g transform={subIdx % 2 === 1 ? 'translate(960, 540) scale(1.38) translate(-960, -520)' : undefined}>
            <ArcaneMandalaLayer color="#FACC15" wipeProgress={wipe} />
          </g>
        </>
      )}
      hud={<EditorialBadgeHTML kicker="FIRST LINE CROSSED" label="STEVE ROGERS MIND-WIPED" accent="#F59E0B" />}
    />
  );
};

/* ================= ACT 2: NAMOR & THE CABAL (6719..11729) ================= */

const Beat09DeadEarths: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="namor_amber"
      durationInFrames={durationInFrames}
      cutLen={135}
      leakColor="#F59E0B"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <>
              <CrimsonStormCloudsBG intensity={1.05} />
              <ProceduralCollidingEarth x={960} y={480} radius={330} descentProgress={0.6 + p * 0.35} theme="crimson" />
              <RealityFractureOverlay progress={0.45 + p * 0.45} color="#F59E0B" coreColor="#FEF08A" />
            </>
          ) : (
            <WarRoomHologramEnv collisionProgress={0.85} showDetonator hologramTint="#F59E0B" councilMode="illuminati" />
          )}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="ACT II // DEAD EARTHS" label="EMPTY WORLDS DESTROYED" accent="#F59E0B" />}
    />
  );
};

const Beat10GreatSociety: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const darkCast = interpolate(f, [560, 960], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="namor_amber"
      durationInFrames={durationInFrames}
      cutLen={145}
      leakColor={darkCast > 0.3 ? '#A855F7' : '#F59E0B'}
      renderSvg={(subIdx) => (
        <>
          <CrimsonStormCloudsBG intensity={1.15} tiltY={subIdx % 2 === 0 ? 0 : -35} />
          {darkCast > 0.25 ? (
            <>
              <ArcaneMandalaLayer color="#C084FC" wipeProgress={darkCast} darkMagic />
              {subIdx % 2 === 0 && <SilhouettedSkylineAndCliff rimColor="#A855F7" />}
            </>
          ) : (
            <>
              <ProceduralCollidingEarth x={1150} y={320} radius={260} descentProgress={0.55} />
              <SilhouettedSkylineAndCliff rimColor="#F59E0B" />
            </>
          )}
        </>
      )}
      hud={
        <EditorialBadgeHTML
          kicker="7 BILLION INNOCENTS"
          label={darkCast > 0.3 ? 'FORBIDDEN BLACK MAGIC' : 'THE GREAT SOCIETY'}
          accent="#F59E0B"
        />
      }
    />
  );
};

const Beat11TChallaFreezes: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="namor_amber"
    durationInFrames={durationInFrames}
    cutLen={138}
    leakColor="#F59E0B"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <WarRoomHologramEnv collisionProgress={0.82} showDetonator triggerPressProgress={0.1} hologramTint="#F59E0B" />
        ) : (
          <>
            <CrimsonStormCloudsBG intensity={0.9} />
            <TactileTriggerMacro thumbPressProgress={0.14} tremorAmp={7.5} />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="THE MORAL LINE" label="T'CHALLA DROPS THE TRIGGER" accent="#F59E0B" />}
  />
);

const Beat12NamorPresses: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const press = interpolate(f, [255, 315], [0.2, 1.0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const flash = interpolate(f, [306, 330, 420], [0, 0.92, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="namor_amber"
      durationInFrames={durationInFrames}
      cutLen={135}
      leakColor="#EF4444"
      shakeAmp={f > 280 && f < 420 ? 12 : 2.5}
      renderSvg={(subIdx) => (
        <>
          {subIdx === 2 ? (
            <>
              <CrimsonStormCloudsBG intensity={1.35} />
              <TactileTriggerMacro thumbPressProgress={press} tremorAmp={9} />
            </>
          ) : subIdx % 2 === 0 ? (
            <WarRoomHologramEnv collisionProgress={0.94} showDetonator triggerPressProgress={press} hologramTint="#EF4444" councilMode="cabal" />
          ) : (
            <>
              <CrimsonStormCloudsBG intensity={1.4} strobeFrame={315} />
              <RealityFractureOverlay progress={0.92} color="#EF4444" coreColor="#FFF7ED" />
            </>
          )}
          {flash > 0.02 && <rect width={1920} height={1080} fill="#FFF7ED" opacity={flash} />}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="NO HESITATION" label="NAMOR PRESSES THE BUTTON" accent="#EF4444" />}
    />
  );
};

const Beat13CabalReleased: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="namor_amber"
    durationInFrames={durationInFrames}
    cutLen={140}
    leakColor="#F59E0B"
    renderSvg={(subIdx) => {
      if (subIdx === 0 || subIdx % 3 === 0) {
        return <WarRoomHologramEnv collisionProgress={0.84} showDetonator hologramTint="#F59E0B" councilMode="cabal" />;
      }
      if (subIdx % 3 === 1) {
        return (
          <g transform="translate(960, 540) scale(1.48) translate(-960, -455)">
            <WarRoomHologramEnv collisionProgress={0.9} hologramTint="#F59E0B" councilMode="cabal" />
          </g>
        );
      }
      return (
        <>
          <CrimsonStormCloudsBG intensity={1.25} />
          <RealityFractureOverlay progress={0.75} color="#F59E0B" coreColor="#FEF08A" />
        </>
      );
    }}
    hud={<EditorialBadgeHTML kicker="MONSTERS WITH THE KNIFE" label="NAMOR & THE CABAL" accent="#F59E0B" />}
  />
);

const Beat14DoomAsksQuestion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const eyeP = interpolate(f, [60, 320], [0.25, 0.95], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="rabum_emerald"
      durationInFrames={durationInFrames}
      cutLen={118}
      leakColor="#10B981"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.75} />
          ) : (
            <>
              <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={0.45} />
              <DoomMaskMacroRig eyeIgniteProgress={eyeP} rimColor="#10B981" />
            </>
          )}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="LATVERIA" label="VICTOR ASKS A DIFFERENT QUESTION" accent="#10B981" />}
    />
  );
};

/* ================= ACT 3: RABUM ALAL & MOLECULE MAN (11729..17418) ================= */

const Beat15LatveriaShard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="rabum_emerald"
    durationInFrames={durationInFrames}
    cutLen={123}
    leakColor="#10B981"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 3 === 0 && <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.95} />}
        {subIdx % 3 === 1 && (
          <g transform="translate(960, 540) scale(1.65) translate(-1158, -660)">
            <LibraryOfWorldsProceduralBG revealRabum shardGlow={1.0} />
          </g>
        )}
        {subIdx % 3 === 2 && (
          <>
            <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={0.7} />
            <DoomMaskMacroRig eyeIgniteProgress={0.85} rimColor="#10B981" />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="ACT III // THE ANOMALY" label="EXECUTED REALITY" accent="#10B981" />}
  />
);

const Beat16MoleculeManOrigin: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="rabum_emerald"
    durationInFrames={durationInFrames}
    cutLen={132}
    leakColor="#E879F9"
    renderSvg={(subIdx, subF) => {
      const mod = subIdx % 3;
      if (mod === 0) return <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.8} />;
      if (mod === 1) return <IvoryKingsMonolithRig shatterProgress={0.18 + subF * 0.001} />;
      return <MakerClashLayer mode="cellar_core" />;
    }}
    hud={<EditorialBadgeHTML kicker="LIVING BOMB" label="OWEN REECE // MOLECULE MAN" accent="#E879F9" />}
  />
);

const Beat17BeyondersBomb: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="ivory_void"
    durationInFrames={durationInFrames}
    cutLen={134}
    leakColor="#7C3AED"
    renderSvg={(subIdx, subF) => {
      const mod = subIdx % 3;
      if (mod === 0) return <IvoryKingsMonolithRig shatterProgress={0.12 + (subF / 134) * 0.14} />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.42) translate(-960, -340)">
            <IvoryKingsMonolithRig shatterProgress={0.22} />
          </g>
        );
      }
      return (
        <>
          <IvoryKingsMonolithRig shatterProgress={0.35} />
          <ArcaneMandalaLayer color="#A855F7" wipeProgress={0.75} darkMagic />
        </>
      );
    }}
    hud={<EditorialBadgeHTML kicker="OUTSIDE CREATION" label="THE BEYONDERS' DOOMSDAY BOMB" accent="#7C3AED" />}
  />
);

const Beat18RabumAlal22Worlds: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const shrunk = f >= 17054 - 15538;
  return (
    <ProceduralBeatShell
      themeId="rabum_emerald"
      durationInFrames={durationInFrames}
      cutLen={145}
      leakColor={shrunk ? '#F59E0B' : '#10B981'}
      renderSvg={(subIdx) => {
        const mod = subIdx % 3;
        if (mod === 0) return <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.92} />;
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.52) translate(-960, -560)">
              <LibraryOfWorldsProceduralBG revealRabum shardGlow={1} />
            </g>
          );
        }
        return (
          <>
            <CrimsonStormCloudsBG intensity={shrunk ? 1.3 : 0.85} />
            <ProceduralCollidingEarth x={960} y={480} radius={290} descentProgress={shrunk ? 0.82 : 0.45} />
            <RealityFractureOverlay progress={shrunk ? 0.88 : 0.4} color="#10B981" coreColor="#A7F3D0" />
          </>
        );
      }}
      hud={
        <>
          <EditorialBadgeHTML kicker="25-YEAR SECRET WAR" label="RABUM ALAL // THE GREAT DESTROYER" accent="#10B981" />
          <UniverseCounterHUD count={shrunk ? '22' : '∞'} accent={shrunk ? '#F59E0B' : '#10B981'} />
        </>
      }
    />
  );
};

/* ================= ACT 4: FREEZE VOTE & FINAL INCURSION (17418..21362) ================= */

const Beat19FreezeVote: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="freeze_vote"
    durationInFrames={durationInFrames}
    cutLen={150}
    leakColor="#38BDF8"
    renderSvg={(subIdx, subF) => (
      <>
        {subIdx % 2 === 0 ? (
          <WarRoomHologramEnv collisionProgress={0.88} showDetonator triggerPressProgress={0.4 + Math.sin(subF * 0.06) * 0.15} hologramTint="#38BDF8" />
        ) : (
          <>
            <CrimsonStormCloudsBG intensity={0.9} />
            <TactileTriggerMacro thumbPressProgress={0.5} tremorAmp={3} />
          </>
        )}
      </>
    )}
    hud={
      <>
        <FreezeVoteOverlay durationInFrames={durationInFrames} />
        <Sequence from={18732 - 17418} durationInFrames={135}>
          <LikeCTAPill durationInFrames={135} />
        </Sequence>
      </>
    }
  />
);

const Beat20FinalIncursionSky: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="liferaft_collapse"
      durationInFrames={durationInFrames}
      cutLen={126}
      leakColor="#EF4444"
      renderSvg={(subIdx) => (
        <>
          <CrimsonStormCloudsBG intensity={1.35} strobeFrame={80} />
          {subIdx % 2 === 0 ? (
            <>
              <ProceduralCollidingEarth x={1080} y={280} radius={340} descentProgress={0.4 + p * 0.55} />
              <SilhouettedSkylineAndCliff rimColor="#EF4444" />
            </>
          ) : (
            <g transform="translate(960, 540) scale(1.45) translate(-960, -450)">
              <ProceduralCollidingEarth x={960} y={450} radius={340} descentProgress={0.75} />
              <RealityFractureOverlay progress={0.65 + p * 0.3} />
            </g>
          )}
        </>
      )}
      hud={
        <>
          <EditorialBadgeHTML kicker="ACT IV // FINAL INCURSION" label="EARTH-616 VS. EARTH-1610" accent="#EF4444" />
          <UniverseCounterHUD count="2" accent="#EF4444" />
        </>
      }
    />
  );
};

const Beat21TheMakerInvasion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="liferaft_collapse"
      durationInFrames={durationInFrames}
      cutLen={142}
      leakColor="#F59E0B"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <MakerClashLayer mode="maker_dome" progress={p} />
          ) : (
            <g transform="translate(960, 540) scale(1.52) translate(-960, -420)">
              <MakerClashLayer mode="maker_dome" progress={p} />
            </g>
          )}
        </>
      )}
      hud={
        <>
          <EditorialBadgeHTML kicker="EARTH-1610 INVASION" label="THE MAKER" accent="#F59E0B" />
          <UniverseCounterHUD count="2" accent="#EF4444" />
        </>
      }
    />
  );
};

const Beat22SteveVsTony: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="liferaft_collapse"
      durationInFrames={durationInFrames}
      cutLen={128}
      leakColor="#EF4444"
      shakeAmp={5}
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <MakerClashLayer mode="steve_vs_tony" progress={p} />
          ) : (
            <g transform="translate(960, 540) scale(1.48) translate(-960, -580)">
              <MakerClashLayer mode="steve_vs_tony" progress={p} />
            </g>
          )}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="BENEATH FALLING SKY" label="STEVE ROGERS VS. TONY STARK" accent="#EF4444" />}
    />
  );
};

const Beat23LifeRaftIntro: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="liferaft_collapse"
    durationInFrames={durationInFrames}
    cutLen={110}
    leakColor="#60A5FA"
    renderSvg={(subIdx) => (
      <g transform={subIdx % 2 === 1 ? 'translate(960, 540) scale(1.36) translate(-1120, -540)' : undefined}>
        <LifeRaftHullSplitMacro splitProgress={0} reachProgress={0.1} />
      </g>
    )}
    hud={<EditorialBadgeHTML kicker="FINAL GAMBLE" label="THE LIFE RAFT" accent="#60A5FA" />}
  />
);

/* ================= ACT 5: LIFE RAFT COLLAPSE (21362..24708) ================= */

const Beat24LifeRaftCrew: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="liferaft_collapse"
    durationInFrames={durationInFrames}
    cutLen={133}
    leakColor="#60A5FA"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 3 === 0 && <LifeRaftHullSplitMacro splitProgress={0.04} reachProgress={0.15} />}
        {subIdx % 3 === 1 && (
          <g transform="translate(960, 540) scale(1.48) translate(-1280, -540)">
            <LifeRaftHullSplitMacro splitProgress={0.08} reachProgress={0.25} />
          </g>
        )}
        {subIdx % 3 === 2 && (
          <>
            <CrimsonStormCloudsBG intensity={1.3} />
            <RealityFractureOverlay progress={0.45} color="#60A5FA" coreColor="#E0F2FE" />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="ACT V // THE ARK" label="SEED FOR REBUILDING REALITY" accent="#60A5FA" />}
  />
);

const Beat25ShockwaveTearsHull: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const splitP = f < 342 ? (f / 342) * 0.15 : interpolate(f, [342, durationInFrames], [0.15, 0.92], {extrapolateRight: 'clamp'});
  const zoomCrack = f >= 140 && f < 280;
  return (
    <Stage25DPro
      themeId="liferaft_collapse"
      durationInFrames={durationInFrames}
      panX={[12, -14]}
      zoom={[1.0, 1.07]}
      backdrop={
        <SvgLayer>
          <g transform={zoomCrack ? 'translate(960, 540) scale(1.38) translate(-960, -540)' : undefined}>
            <LifeRaftHullSplitMacro splitProgress={splitP} reachProgress={0.25 + splitP * 0.55} />
          </g>
        </SvgLayer>
      }
      hud={
        <>
          <EditorialBadgeHTML
            kicker={splitP > 0.2 ? 'HULL BREACH' : 'ASCENT'}
            label={splitP > 0.2 ? 'SHOCKWAVE RIPS THE ARK IN HALF' : 'BLASTING THROUGH THE STORM'}
            accent="#EF4444"
          />
          <FilmGrainAndLightLeak leakColor={splitP > 0.2 ? '#FFFFFF' : '#60A5FA'} leakOpacity={0.25} />
        </>
      }
    />
  );
};

const Beat26ReedMissesByInches: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="liferaft_collapse"
      durationInFrames={durationInFrames}
      cutLen={148}
      leakColor="#E0F2FE"
      shakeAmp={4}
      renderSvg={(subIdx) => (
        <g
          transform={
            subIdx % 2 === 1
              ? 'translate(960, 540) scale(1.52) translate(-1120, -545)'
              : 'translate(960, 540) scale(1.18) translate(-960, -540)'
          }
        >
          <LifeRaftHullSplitMacro splitProgress={0.86 + p * 0.12} reachProgress={0.55 + p * 0.42} />
        </g>
      )}
      hud={<EditorialBadgeHTML kicker="HULL SEPARATION" label="MISSES BY INCHES" accent="#EF4444" />}
    />
  );
};

const Beat27WhiteoutZeroUniverses: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const flashOut = interpolate(f, [0, 35, 190], [0.95, 0.88, 0], {extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="ivory_void"
      durationInFrames={durationInFrames}
      cutLen={134}
      leakColor="#7C3AED"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <IvoryKingsMonolithRig shatterProgress={0.04} />
          ) : (
            <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.45} />
          )}
          {flashOut > 0.02 && <rect width={1920} height={1080} fill="#FFFFFF" opacity={flashOut} />}
        </>
      )}
      hud={
        <>
          <EditorialBadgeHTML kicker="EVERYTHING SINCE 1961" label="CEASES TO EXIST" accent="#7C3AED" />
          <UniverseCounterHUD count="0" accent="#7C3AED" />
        </>
      }
    />
  );
};

/* ================= ACT 6: IVORY VOID & BEYONDERS (24708..28544) ================= */

const Beat28StrangeJoinsDoom: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="ivory_void"
    durationInFrames={durationInFrames}
    cutLen={135}
    leakColor="#7C3AED"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <>
            <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.85} />
            <ArcaneMandalaLayer color="#A855F7" wipeProgress={0.6} darkMagic />
          </>
        ) : (
          <>
            <IvoryKingsMonolithRig shatterProgress={0.05} />
            <DoomMaskMacroRig eyeIgniteProgress={0.85} rimColor="#A855F7" />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="THE BACK DOOR" label="STRANGE JOINS DOOM" accent="#7C3AED" />}
  />
);

const Beat29ThreeMortalsVsBeyonders: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="ivory_void"
    durationInFrames={durationInFrames}
    cutLen={144}
    leakColor="#7C3AED"
    renderSvg={(subIdx) => {
      const mod = subIdx % 3;
      if (mod === 0) return <IvoryKingsMonolithRig shatterProgress={0} />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.42) translate(-960, -320)">
            <IvoryKingsMonolithRig shatterProgress={0} />
          </g>
        );
      }
      return (
        <g transform="translate(960, 540) scale(1.46) translate(-960, -760)">
          <IvoryKingsMonolithRig shatterProgress={0.12} />
        </g>
      );
    }}
    hud={<EditorialBadgeHTML kicker="ACT VI // THE IVORY VOID" label="THREE MORTALS VS. BEYONDERS" accent="#7C3AED" />}
  />
);

const Beat30DoomDetonatesBomb: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const sh = interpolate(f, [40, durationInFrames - 40], [0.08, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoomMid = f >= 120 && f < 240;
  const zoomEnd = f >= 390;
  return (
    <ProceduralBeatShell
      themeId="ivory_void"
      durationInFrames={durationInFrames}
      cutLen={135}
      leakColor="#10B981"
      shakeAmp={sh > 0.25 ? 7 : 3}
      renderSvg={() => (
        <g
          transform={
            zoomMid
              ? 'translate(960, 540) scale(1.38) translate(-960, -450)'
              : zoomEnd
              ? 'translate(960, 540) scale(1.46) translate(-960, -770)'
              : undefined
          }
        >
          <IvoryKingsMonolithRig shatterProgress={sh} />
        </g>
      )}
      hud={<EditorialBadgeHTML kicker="COSMIC DETONATION" label="BEYONDERS SHATTER INTO OWEN" accent="#10B981" />}
    />
  );
};

const Beat31StrangeBlinks: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="ivory_void"
    durationInFrames={durationInFrames}
    cutLen={127}
    leakColor="#7C3AED"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <IvoryKingsMonolithRig shatterProgress={0.92} />
        ) : (
          <>
            <IvoryKingsMonolithRig shatterProgress={0.85} />
            <ArcaneMandalaLayer color="#E879F9" wipeProgress={0.45} darkMagic />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="OFFERED GODHOOD" label="STEPHEN STRANGE BLINKS" accent="#7C3AED" />}
  />
);

const Beat32DoomClaimsGodhood: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="ivory_void"
      durationInFrames={durationInFrames}
      cutLen={136}
      leakColor="#10B981"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <>
              <BattleworldThroneSilhouette emeraldFlare={0.9} />
              <rect width={1920} height={1080} fill="rgba(5, 10, 14, 0.58)" />
              <DoomMaskMacroRig eyeIgniteProgress={0.4 + p * 0.6} rimColor="#10B981" />
            </>
          ) : (
            <BattleworldThroneSilhouette emeraldFlare={1} />
          )}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="NO HESITATION" label="DOCTOR DOOM DOES NOT BLINK" accent="#10B981" />}
    />
  );
};

/* ================= ACT 7: BATTLEWORLD & CASTLE DOOM (28544..32694) ================= */

const Beat33BattleworldPatchwork: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="battleworld_white"
    durationInFrames={durationInFrames}
    cutLen={145}
    leakColor="#059669"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <MakerClashLayer mode="battleworld_globe" />
        ) : (
          <BattleworldThroneSilhouette emeraldFlare={0.68} />
        )}
      </>
    )}
    hud={
      <>
        <EditorialBadgeHTML kicker="ACT VII // YEAR 8" label="PATCHWORK BATTLEWORLD" accent="#059669" />
        <UniverseCounterHUD count="1" accent="#059669" />
      </>
    }
  />
);

const Beat34ShieldWall: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="battleworld_white"
    durationInFrames={durationInFrames}
    cutLen={146}
    leakColor="#059669"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <>
            <CrimsonStormCloudsBG intensity={0.85} />
            <SilhouettedSkylineAndCliff rimColor="#34D399" />
          </>
        ) : (
          <BattleworldThroneSilhouette emeraldFlare={0.75} />
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="THE SOUTHERN SHIELD" label="THOR CORPS & EXILES" accent="#059669" />}
  />
);

const Beat35CastleDoomThrone: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="battleworld_white"
    durationInFrames={durationInFrames}
    cutLen={136}
    leakColor="#10B981"
    renderSvg={(subIdx) => {
      const mod = subIdx % 3;
      if (mod === 0) return <BattleworldThroneSilhouette strangePresent emeraldFlare={0.78} />;
      if (mod === 1) {
        return (
          <>
            <BattleworldThroneSilhouette emeraldFlare={0.88} />
            <rect width={1920} height={1080} fill="rgba(6, 12, 18, 0.56)" />
            <DoomMaskMacroRig eyeIgniteProgress={0.88} rimColor="#34D399" />
          </>
        );
      }
      return (
        <g transform="translate(960, 540) scale(1.38) translate(-960, -640)">
          <BattleworldThroneSilhouette strangePresent={false} emeraldFlare={0.9} />
        </g>
      );
    }}
    hud={<EditorialBadgeHTML kicker="CASTLE DOOM" label="GOD EMPEROR DOOM" accent="#059669" />}
  />
);

const Beat36SubterraneanCellar: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="rabum_emerald"
    durationInFrames={durationInFrames}
    cutLen={130}
    leakColor="#10B981"
    renderSvg={(subIdx) => (
      <g transform={subIdx % 2 === 1 ? 'translate(960, 540) scale(1.34) translate(-960, -610)' : undefined}>
        <MakerClashLayer mode="cellar_core" />
      </g>
    )}
    hud={<EditorialBadgeHTML kicker="BENEATH THE MARBLE" label="THE LIVING BATTERY" accent="#10B981" />}
  />
);

/* ================= ACT 8: REBELLION, THANOS & BRAWL (32694..38084) ================= */

const Beat37LifeRaftOpens: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="rebellion_orange"
    durationInFrames={durationInFrames}
    cutLen={139}
    leakColor="#F97316"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <LifeRaftHullSplitMacro splitProgress={0.96} reachProgress={0.9} />
        ) : (
          <>
            <CrimsonStormCloudsBG intensity={1.1} />
            <SilhouettedSkylineAndCliff rimColor="#F97316" />
          </>
        )}
      </>
    )}
    hud={<EditorialBadgeHTML kicker="ACT VIII // SURVIVORS" label="THE LIFE RAFT OPENS" accent="#F97316" />}
  />
);

const Beat38StrangeBetrayal: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const isBlast = f >= 33646 - 33389;
  const ashP = interpolate(f, [33646 - 33389, durationInFrames - 60], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <ProceduralBeatShell
      themeId="rebellion_orange"
      durationInFrames={durationInFrames}
      cutLen={134}
      leakColor={isBlast ? '#F97316' : '#10B981'}
      shakeAmp={isBlast && ashP < 0.35 ? 10 : 2.5}
      renderSvg={(subIdx) => (
        <>
          {!isBlast && subIdx % 2 === 0 && <BattleworldThroneSilhouette strangePresent emeraldFlare={0.82} />}
          {!isBlast && subIdx % 2 === 1 && (
            <>
              <BattleworldThroneSilhouette emeraldFlare={0.9} />
              <rect width={1920} height={1080} fill="rgba(12, 8, 6, 0.55)" />
              <DoomMaskMacroRig eyeIgniteProgress={0.98} rimColor="#F97316" />
            </>
          )}
          {isBlast && (
            <>
              <BattleworldThroneSilhouette strangePresent={false} emeraldFlare={0.5} />
              <rect width={1920} height={1080} fill={`rgba(234, 88, 12, ${0.28 + Math.sin(ashP * Math.PI) * 0.38})`} />
              <ArcaneMandalaLayer color="#F97316" wipeProgress={ashP} />
            </>
          )}
        </>
      )}
      hud={
        <EditorialBadgeHTML
          kicker={isBlast ? 'HEARTBREAK & RAGE' : 'BETRAYAL'}
          label={isBlast ? 'SHERIFF STRANGE TURNED TO ASH' : 'SURVIVORS TELEPORTED SAFE'}
          accent="#F97316"
        />
      }
    />
  );
};

const Beat39DoomKillsThanos: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const prog = interpolate(f, [20, 340], [0.05, 0.96], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const zoomClose = f >= 275;
  return (
    <ProceduralBeatShell
      themeId="rebellion_orange"
      durationInFrames={durationInFrames}
      cutLen={132}
      leakColor="#F97316"
      shakeAmp={prog > 0.34 && prog < 0.68 ? 10 : 3}
      renderSvg={() => (
        <g transform={zoomClose ? 'translate(960, 540) scale(1.36) translate(-1020, -560)' : undefined}>
          <DoomVsThanosClimaxSilhouette progress={prog} />
        </g>
      )}
      hud={<EditorialBadgeHTML kicker="THAT APPEARS UNTRUE" label="GOD EMPEROR DOOM VS. THANOS" accent="#F97316" />}
    />
  );
};

const Beat40BlackPantherGauntlet: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  return (
    <ProceduralBeatShell
      themeId="rebellion_orange"
      durationInFrames={durationInFrames}
      cutLen={138}
      leakColor="#FACC15"
      renderSvg={(subIdx) => (
        <>
          {subIdx % 2 === 0 ? (
            <>
              <CrimsonStormCloudsBG intensity={1.15} />
              <GauntletShatterMacro shatterProgress={0.04} skyFlash={0.12} />
            </>
          ) : (
            <>
              <CrimsonStormCloudsBG intensity={1.2} />
              <SilhouettedSkylineAndCliff rimColor={f % 20 < 10 ? '#FACC15' : '#F97316'} />
            </>
          )}
        </>
      )}
      hud={<EditorialBadgeHTML kicker="BUYING TIME" label="INFINITY GAUNTLET T'CHALLA" accent="#FACC15" />}
    />
  );
};

const Beat41CheeseburgerKindness: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="rebellion_orange"
    durationInFrames={durationInFrames}
    cutLen={145}
    leakColor="#F59E0B"
    renderSvg={(subIdx) => (
      <g transform={subIdx % 2 === 1 ? 'translate(960, 540) scale(1.42) translate(-960, -610)' : undefined}>
        <MakerClashLayer mode="cellar_core" burgerGlow />
      </g>
    )}
    hud={<EditorialBadgeHTML kicker="EIGHT YEARS ALONE" label="A THREE-WEEK-OLD CHEESEBURGER" accent="#F59E0B" />}
  />
);

const Beat42OmnipotenceStrippedAndConfession: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const isConfession = f >= 37758 - 36265;
  const drainP = interpolate(f, [20, 420], [0.1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <ProceduralBeatShell
      themeId="rebellion_orange"
      durationInFrames={durationInFrames}
      cutLen={140}
      leakColor={isConfession ? '#10B981' : '#F97316'}
      renderSvg={(subIdx) => {
        if (isConfession) {
          return (
            <>
              <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={0.25} />
              <rect width={1920} height={1080} fill="rgba(4, 7, 12, 0.55)" />
              <DoomMaskMacroRig eyeIgniteProgress={0.18} rimColor="#64748B" />
            </>
          );
        }
        if (subIdx % 3 === 0) return <IvoryKingsMonolithRig shatterProgress={drainP} />;
        if (subIdx % 3 === 1) return <MakerClashLayer mode="cellar_core" />;
        return (
          <>
            <CrimsonStormCloudsBG intensity={1.1} />
            <DoomMaskMacroRig eyeIgniteProgress={Math.max(0.15, 0.9 - drainP * 0.6)} rimColor="#F97316" />
          </>
        );
      }}
      hud={
        <EditorialBadgeHTML
          kicker={isConfession ? 'QUIET CONFESSION' : 'FAIR FIGHT'}
          label={isConfession ? '"YES. DAMN YOU."' : 'MORTAL MEN IN THE DARK'}
          accent={isConfession ? '#10B981' : '#F97316'}
        />
      }
    />
  );
};

/* ================= ACT 9: REBIRTH, PILLARS & OUTRO (38084..41472) ================= */

const Beat43MultiverseReborn: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="epilogue_dawn"
    durationInFrames={durationInFrames}
    cutLen={134}
    leakColor="#10B981"
    renderSvg={(subIdx) => (
      <>
        {subIdx % 2 === 0 ? (
          <EpilogueDawnAndPillars mode="dawn" />
        ) : (
          <>
            <EpilogueDawnAndPillars mode="dawn" />
            <ArcaneMandalaLayer color="#34D399" wipeProgress={0.85} />
          </>
        )}
      </>
    )}
    hud={
      <>
        <EditorialBadgeHTML kicker="ACT IX // REBIRTH" label="MULTIVERSE RESTORED" accent="#10B981" />
        <UniverseCounterHUD count="∞" accent="#10B981" />
      </>
    }
  />
);

const Beat44HealedVictorBalcony: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
  <ProceduralBeatShell
    themeId="epilogue_dawn"
    durationInFrames={durationInFrames}
    cutLen={147}
    leakColor="#FDE68A"
    renderSvg={(subIdx) => (
      <g transform={subIdx % 2 === 1 ? 'translate(960, 540) scale(1.36) translate(-960, -680)' : undefined}>
        <EpilogueDawnAndPillars mode="victor_balcony" />
      </g>
    )}
    hud={<EditorialBadgeHTML kicker="LATVERIA // DAWN" label="THE SCARS ARE GONE" accent="#10B981" />}
  />
);

const Beat45ThreePillarsMCU: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const rev = interpolate(f, [15, 220], [0.05, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const subTransform =
    f >= 145 && f < 290
      ? 'translate(960, 540) scale(1.22) translate(-670, -560)'
      : f >= 470 && f < 605
      ? 'translate(960, 540) scale(1.24) translate(-1250, -560)'
      : undefined;
  return (
    <ProceduralBeatShell
      themeId="epilogue_dawn"
      durationInFrames={durationInFrames}
      cutLen={145}
      leakColor="#38BDF8"
      shakeAmp={1.2}
      renderSvg={() => (
        <g transform={subTransform}>
          <EpilogueDawnAndPillars mode="pillars" revealProgress={rev} />
        </g>
      )}
      hud={<EditorialBadgeHTML kicker="MCU DOOMSDAY & SECRET WARS" label="THE THREE-PILLAR BLUEPRINT" accent="#38BDF8" />}
    />
  );
};

const Beat46FullCircleVerdict: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
  const f = useCurrentFrame();
  const p = f / durationInFrames;
  return (
    <ProceduralBeatShell
      themeId="cold_open"
      durationInFrames={durationInFrames}
      cutLen={143}
      leakColor="#E63946"
      renderSvg={(subIdx) => (
        <>
          <CrimsonStormCloudsBG intensity={1.15} strobeFrame={48} />
          {subIdx % 2 === 0 ? (
            <>
              <ProceduralCollidingEarth x={1080} y={295} radius={260} descentProgress={0.42 + p * 0.35} />
              <SilhouettedSkylineAndCliff rimColor="#E63946" />
            </>
          ) : (
            <DoomMaskMacroRig eyeIgniteProgress={0.88} rimColor="#E63946" />
          )}
        </>
      )}
      hud={
        <>
          <EditorialBadgeHTML kicker="PICK AGAIN IN THE COMMENTS" label="VILLAIN OR ONLY MAN BRAVE ENOUGH?" accent="#E63946" />
          <EightHourClockHUD timeText="00:00:01" sublabel="FINAL VERDICT" accent="#E63946" />
        </>
      }
    />
  );
};

/* ================= MASTER COMPOSITION ================= */

export const SecretWarsEssay: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#07090E'}}>
      {/* Mastered Narration Track (-14.1 LUFS / -1.1 dBTP) */}
      <Audio src={staticFile('audio/secret_wars/secret_wars_master_vo.wav')} volume={1.0} />

      {/* Dynamic BGM Bed with Two Dramatic Silence Drops + Outro Swell */}
      <Audio
        src={staticFile('audio/secret_wars/secret_wars_bgm.wav')}
        volume={(f) => {
          const introGain = interpolate(f, [0, 45], [0, 0.145], {extrapolateRight: 'clamp'});
          const drop1 = interpolate(f, [23700, 23730, 23785, 23830], [1, 0.1, 0.1, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const drop2 = interpolate(f, [37985, 38005, 38068, 38110], [1, 0.06, 0.06, 1.14], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
          const outroGain =
            f >= 41352
              ? interpolate(f, [41352, 41425, 41472], [0.165, 0.21, 0], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 1;
          if (f >= 41352) return outroGain;
          return introGain * drop1 * drop2;
        }}
      />

      {/* Word-Locked SFX Layer */}
      {SFX_CUES.map((cue, idx) => (
        <Sequence key={`sfx-${idx}-${cue.from}`} from={cue.from} durationInFrames={cue.durationInFrames}>
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}

      {/* ACT 0: COLD OPEN — 7 KINETIC SHOTS (0..900) + CONTINUATION (900..2202) */}
      <Sequence from={0} durationInFrames={88}><Shot01DoomMacro durationInFrames={88} /></Sequence>
      <Sequence from={88} durationInFrames={97}><Shot02BloodSky durationInFrames={97} /></Sequence>
      <Sequence from={185} durationInFrames={130}><Shot03EarthReveal durationInFrames={130} /></Sequence>
      <Sequence from={315} durationInFrames={110}><Shot04ClockFracture durationInFrames={110} /></Sequence>
      <Sequence from={425} durationInFrames={140}><Shot05CosmicCollision durationInFrames={140} /></Sequence>
      <Sequence from={565} durationInFrames={175}><Shot06TactileTrigger durationInFrames={175} /></Sequence>
      <Sequence from={740} durationInFrames={160}><Shot07BinarySplit durationInFrames={160} /></Sequence>
      <Sequence from={900} durationInFrames={416}><Beat02TriggerChoice durationInFrames={416} /></Sequence>
      <Sequence from={1316} durationInFrames={707}><Beat03Flashforward durationInFrames={707} /></Sequence>
      <Sequence from={2023} durationInFrames={179}><Beat04BinaryTitleCard durationInFrames={179} /></Sequence>

      {/* ACT 1: INCURSION & GAUNTLET (2202..6719) */}
      <Sequence from={2202} durationInFrames={1084}><Beat05WakandaMorning durationInFrames={1084} /></Sequence>
      <Sequence from={3286} durationInFrames={1524}><Beat06IlluminatiIncursion durationInFrames={1524} /></Sequence>
      <Sequence from={4810} durationInFrames={1259}><Beat07GauntletShatter durationInFrames={1259} /></Sequence>
      <Sequence from={6069} durationInFrames={650}><Beat08StrangeWipesCap durationInFrames={650} /></Sequence>

      {/* ACT 2: NAMOR & THE CABAL (6719..11729) */}
      <Sequence from={6719} durationInFrames={541}><Beat09DeadEarths durationInFrames={541} /></Sequence>
      <Sequence from={7260} durationInFrames={1304}><Beat10GreatSociety durationInFrames={1304} /></Sequence>
      <Sequence from={8564} durationInFrames={692}><Beat11TChallaFreezes durationInFrames={692} /></Sequence>
      <Sequence from={9256} durationInFrames={951}><Beat12NamorPresses durationInFrames={951} /></Sequence>
      <Sequence from={10207} durationInFrames={1051}><Beat13CabalReleased durationInFrames={1051} /></Sequence>
      <Sequence from={11258} durationInFrames={471}><Beat14DoomAsksQuestion durationInFrames={471} /></Sequence>

      {/* ACT 3: RABUM ALAL & MOLECULE MAN (11729..17418) */}
      <Sequence from={11729} durationInFrames={740}><Beat15LatveriaShard durationInFrames={740} /></Sequence>
      <Sequence from={12469} durationInFrames={1191}><Beat16MoleculeManOrigin durationInFrames={1191} /></Sequence>
      <Sequence from={13660} durationInFrames={1878}><Beat17BeyondersBomb durationInFrames={1878} /></Sequence>
      <Sequence from={15538} durationInFrames={1880}><Beat18RabumAlal22Worlds durationInFrames={1880} /></Sequence>

      {/* ACT 4: FREEZE VOTE & FINAL INCURSION (17418..21362) */}
      <Sequence from={17418} durationInFrames={1498}><Beat19FreezeVote durationInFrames={1498} /></Sequence>
      <Sequence from={18916} durationInFrames={633}><Beat20FinalIncursionSky durationInFrames={633} /></Sequence>
      <Sequence from={19549} durationInFrames={712}><Beat21TheMakerInvasion durationInFrames={712} /></Sequence>
      <Sequence from={20261} durationInFrames={769}><Beat22SteveVsTony durationInFrames={769} /></Sequence>
      <Sequence from={21030} durationInFrames={332}><Beat23LifeRaftIntro durationInFrames={332} /></Sequence>

      {/* ACT 5: LIFE RAFT COLLAPSE (21362..24708) */}
      <Sequence from={21362} durationInFrames={1066}><Beat24LifeRaftCrew durationInFrames={1066} /></Sequence>
      <Sequence from={22428} durationInFrames={749}><Beat25ShockwaveTearsHull durationInFrames={749} /></Sequence>
      <Sequence from={23177} durationInFrames={595}><Beat26ReedMissesByInches durationInFrames={595} /></Sequence>
      <Sequence from={23772} durationInFrames={936}><Beat27WhiteoutZeroUniverses durationInFrames={936} /></Sequence>

      {/* ACT 6: IVORY VOID & BEYONDERS (24708..28544) */}
      <Sequence from={24708} durationInFrames={542}><Beat28StrangeJoinsDoom durationInFrames={542} /></Sequence>
      <Sequence from={25250} durationInFrames={1437}><Beat29ThreeMortalsVsBeyonders durationInFrames={1437} /></Sequence>
      <Sequence from={26687} durationInFrames={531}><Beat30DoomDetonatesBomb durationInFrames={531} /></Sequence>
      <Sequence from={27218} durationInFrames={508}><Beat31StrangeBlinks durationInFrames={508} /></Sequence>
      <Sequence from={27726} durationInFrames={818}><Beat32DoomClaimsGodhood durationInFrames={818} /></Sequence>

      {/* ACT 7: BATTLEWORLD & CASTLE DOOM (28544..32694) */}
      <Sequence from={28544} durationInFrames={726}><Beat33BattleworldPatchwork durationInFrames={726} /></Sequence>
      <Sequence from={29270} durationInFrames={1025}><Beat34ShieldWall durationInFrames={1025} /></Sequence>
      <Sequence from={30295} durationInFrames={1360}><Beat35CastleDoomThrone durationInFrames={1360} /></Sequence>
      <Sequence from={31655} durationInFrames={1039}><Beat36SubterraneanCellar durationInFrames={1039} /></Sequence>

      {/* ACT 8: CIVIL WAR, THANOS & BRAWL (32694..38084) */}
      <Sequence from={32694} durationInFrames={695}><Beat37LifeRaftOpens durationInFrames={695} /></Sequence>
      <Sequence from={33389} durationInFrames={1070}><Beat38StrangeBetrayal durationInFrames={1070} /></Sequence>
      <Sequence from={34459} durationInFrames={396}><Beat39DoomKillsThanos durationInFrames={396} /></Sequence>
      <Sequence from={34855} durationInFrames={828}><Beat40BlackPantherGauntlet durationInFrames={828} /></Sequence>
      <Sequence from={35683} durationInFrames={582}><Beat41CheeseburgerKindness durationInFrames={582} /></Sequence>
      <Sequence from={36265} durationInFrames={1819}><Beat42OmnipotenceStrippedAndConfession durationInFrames={1819} /></Sequence>

      {/* ACT 9: EPILOGUE & OUTRO (38084..41472) */}
      <Sequence from={38084} durationInFrames={669}><Beat43MultiverseReborn durationInFrames={669} /></Sequence>
      <Sequence from={38753} durationInFrames={736}><Beat44HealedVictorBalcony durationInFrames={736} /></Sequence>
      <Sequence from={39489} durationInFrames={717}><Beat45ThreePillarsMCU durationInFrames={717} /></Sequence>
      <Sequence from={40206} durationInFrames={1146}><Beat46FullCircleVerdict durationInFrames={1146} /></Sequence>
      <Sequence from={41352} durationInFrames={120}><WatchNextEndScreen /></Sequence>
    </AbsoluteFill>
  );
};
