import React, {useId} from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  interpolateColors,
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
  {from: 6069, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.22},
  {from: 6260, durationInFrames: 55, file: 'audio/secret_wars/sfx/cinematic/_synth_force_lightning.wav', volume: 0.28},
  {from: 6719, durationInFrames: 60, file: 'audio/secret_wars/sfx/cinematic/_synth_act_swell_dark.wav', volume: 0.30},
  {from: 7260, durationInFrames: 90, file: 'audio/secret_wars/sfx/whoosh/fs-264777-swoosh.ogg', volume: 0.22},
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
  {from: 25250, durationInFrames: 45, file: 'audio/secret_wars/sfx/transition/fs-683096-woosh.ogg', volume: 0.22},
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
      fadeInFrames={10}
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
  fadeInFrames?: number;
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
  fadeInFrames = 0,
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
      fadeInFrames={fadeInFrames}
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

const MacroRadialBackdrop: React.FC<{
  innerColor: string;
  midColor?: string;
  outerColor?: string;
  innerOpacity?: number;
}> = ({innerColor, midColor = '#0B111C', outerColor = '#04060A', innerOpacity = 0.34}) => {
  const uid = useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <radialGradient id={`macroBg-${uid}`} cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor={innerColor} stopOpacity={innerOpacity} />
          <stop offset="52%" stopColor={midColor} stopOpacity={0.92} />
          <stop offset="100%" stopColor={outerColor} stopOpacity={1} />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill={outerColor} />
      <rect width={1920} height={1080} fill={`url(#macroBg-${uid})`} />
    </g>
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
  const uid = useId().replace(/:/g, '');
  const f = useCurrentFrame();
  const p = Math.max(0, Math.min(1, progress));
  const spin = f * 0.35;
  const INK = '#07080D';
  const breath = Math.sin(f * 0.06) * 4;

  if (mode === 'maker_dome') {
    return (
      <g>
        <defs>
          <linearGradient id={`makerHelmL-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="52%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={`makerHelmR-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="65%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`makerSuit-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="58%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
        </defs>
        <CrimsonStormCloudsBG intensity={1.1} tiltY={-25} />
        <polygon points="740,0 820,0 640,1080 510,1080" fill="rgba(245, 158, 11, 0.22)" />
        <polygon points="1180,0 1260,0 1410,1080 1280,1080" fill="rgba(56, 189, 248, 0.2)" />

        {/* Cel-Shaded The Maker Chest-Up Portrait */}
        <g transform={`translate(960, ${810 + breath})`}>
          {/* Ribbed Dark Containment Suit Torso & Articulated Shoulders */}
          <path
            d="M -210 290 L -184 18 C -162 -68 -108 -108 -46 -122 L 46 -122 C 108 -108 162 -68 184 18 L 210 290 Z"
            fill={`url(#makerSuit-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 8 -122 C 98 -106 162 -66 184 18 L 210 290 L 6 290 Z" fill="#0B111C" opacity={0.82} />
          {/* Left Shoulder Amber Rim Catchlight */}
          <path d="M -184 18 C -162 -68 -108 -108 -46 -122" fill="none" stroke="#F59E0B" strokeWidth={5} opacity={0.85} />
          {/* Armored Ribbed Chest Harness & Glowing Amber Core Conduit */}
          <polygon points="-86,-96 86,-96 68,136 -68,136" fill="#0F172A" stroke={INK} strokeWidth={5} />
          {[-42, -8, 26, 60].map((ry) => (
            <line key={ry} x1={-66} y1={ry} x2={66} y2={ry} stroke="#334155" strokeWidth={4.5} />
          ))}
          <polygon points="0,-68 24,-34 0,0 -24,-34" fill="#FDE047" stroke={INK} strokeWidth={4} />
          {/* Articulated Forearms Framing Chest */}
          <path d="M -178 44 L -124 210 L -56 196 L -102 36 Z" fill="#1E293B" stroke={INK} strokeWidth={5.5} />
          <path d="M 178 44 L 124 210 L 56 196 L 102 36 Z" fill="#0F172A" stroke={INK} strokeWidth={5.5} />

          {/* Connected Armored Neck & Collar Seal */}
          <path
            d="M -46 -110 L -40 -174 L 40 -174 L 46 -110 C 20 -92 -20 -92 -46 -110 Z"
            fill="#1E293B"
            stroke={INK}
            strokeWidth={5.5}
          />
          <rect x={-56} y={-124} width={112} height={24} rx={8} fill="#475569" stroke={INK} strokeWidth={4.5} />

          {/* Brushed Silver-Slate Elongated Dome Helmet + Curved Visor Glare */}
          <g transform="translate(0, -172)">
            <path
              d="M -62 12 C -74 -58 -68 -148 -44 -208 C -26 -252 26 -252 44 -208 C 68 -148 74 -58 62 12 C 44 42 22 54 0 54 C -22 54 -44 42 -62 12 Z"
              fill={`url(#makerHelmL-${uid})`}
              stroke={INK}
              strokeWidth={6.5}
              strokeLinejoin="round"
            />
            {/* Deep Cel Shadow Plane Across Right Dome */}
            <path
              d="M 4 -244 C 24 -242 36 -226 44 -208 C 68 -148 74 -58 62 12 C 44 42 22 54 0 54 Z"
              fill={`url(#makerHelmR-${uid})`}
              opacity={0.88}
            />
            {/* Left Dome Amber Rim & Specular Highlight */}
            <path d="M -58 -16 C -68 -78 -62 -148 -42 -204" fill="none" stroke="#F59E0B" strokeWidth={5} opacity={0.86} />
            <path d="M -42 -170 C -34 -208 -16 -228 -4 -228 L -14 -120 L -48 -116 Z" fill="#FFFFFF" opacity={0.32} />
            {/* Curved Luminous Golden Visor Band & Glare */}
            <path
              d="M -56 -56 Q 0 -32 56 -56 L 48 -18 Q 0 4 -48 -18 Z"
              fill="#090D16"
              stroke={INK}
              strokeWidth={4.5}
            />
            <path
              d="M -46 -48 Q 0 -28 46 -48 L 42 -28 Q 0 -10 -42 -28 Z"
              fill="#FACC15"
              opacity={0.86 + Math.sin(f * 0.14) * 0.12}
            />
            <path d="M -38 -42 Q -12 -32 10 -34" fill="none" stroke="#FEF9C3" strokeWidth={4} strokeLinecap="round" />
            {/* Metallic Jaw Seam Lines */}
            <path d="M -44 10 L -18 28 L 18 28 L 44 10" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        </g>
      </g>
    );
  }

  if (mode === 'steve_vs_tony') {
    const clashShift = Math.sin(f * 0.14) * 24;
    const capX = 680 + clashShift * 0.4;
    const tonyX = 1240 - clashShift * 0.4;
    const impactX = 960;
    const impactY = 610;
    const sparkPulse = 0.72 + Math.sin(f * 0.55) * 0.28;

    return (
      <g>
        <defs>
          <linearGradient id={`capBlue-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id={`ironRed-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#450A0A" />
          </linearGradient>
          <linearGradient id={`ironGold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="48%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </linearGradient>
          <linearGradient id={`capSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5D0B5" />
            <stop offset="65%" stopColor="#C98F6D" />
            <stop offset="100%" stopColor="#7C4D34" />
          </linearGradient>
        </defs>

        <CrimsonStormCloudsBG intensity={1.25} tiltY={-40} />
        <ProceduralCollidingEarth x={960} y={240} radius={260} descentProgress={0.88} theme="crimson" />

        {/* LEFT: CEL-SHADED CAPTAIN AMERICA (3/4 TORSO + STAR CREST + METALLIC VIBRANIUM SHIELD) */}
        <g transform={`translate(${capX}, ${825 + breath * 0.7})`}>
          {/* Cobalt Scale-Armor 3/4 Torso */}
          <path
            d="M -185 270 L -164 12 C -144 -72 -92 -112 -32 -124 L 46 -120 C 110 -104 156 -64 176 22 L 194 270 Z"
            fill={`url(#capBlue-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M 18 -122 C 98 -106 154 -62 176 22 L 194 270 L 8 270 Z" fill="#0B1633" opacity={0.76} />
          {/* Crimson & White Vertical Stripes */}
          {[-72, -36, 0, 36].map((sx, idx) => (
            <rect
              key={sx}
              x={sx}
              y={34}
              width={26}
              height={170}
              fill={idx % 2 === 0 ? '#DC2626' : '#F8FAFC'}
              stroke={INK}
              strokeWidth={3.5}
            />
          ))}
          {/* White Star Chest Crest */}
          <polygon
            points="0,-88 12,-58 44,-58 18,-38 28,-8 0,-26 -28,-8 -18,-38 -44,-58 -12,-58"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={3.5}
          />
          {/* Connected Shaded Neck & Helmeted Jaw */}
          <path d="M -30 -116 L -24 -168 L 28 -168 L 36 -116 Z" fill={`url(#capSkin-${uid})`} stroke={INK} strokeWidth={5} />
          <g transform="translate(8, -214) rotate(4)">
            <path
              d="M -46 14 C -54 -36 -38 -78 4 -82 C 42 -84 62 -52 58 -8 C 54 32 34 60 4 62 C -24 62 -40 42 -46 14 Z"
              fill={`url(#capBlue-${uid})`}
              stroke={INK}
              strokeWidth={6}
            />
            <path d="M -10 14 L 54 4 L 48 44 C 32 60 12 64 -10 52 Z" fill={`url(#capSkin-${uid})`} stroke={INK} strokeWidth={4.5} />
            <polygon points="-24,-54 -14,-54 -6,-26 -14,-26 -19,-40 -24,-26 -32,-26" fill="#F8FAFC" />
            <polygon points="10,-20 42,-26 38,-14 14,-10" fill="#F8FAFC" stroke={INK} strokeWidth={2} />
            <path d="M -38 -24 L -56 -48 L -34 -38" fill="#F8FAFC" stroke={INK} strokeWidth={3} />
          </g>
          {/* Articulated Forearm & Crimson Gauntlet Holding Vibranium Shield */}
          <path d="M 88 -64 L 182 -128 L 204 -92 L 116 -18 Z" fill={`url(#capBlue-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M 164 -116 L 214 -142 L 228 -102 L 180 -82 Z" fill="#B91C1C" stroke={INK} strokeWidth={5} />
        </g>

        {/* METALLIC VIBRANIUM SHIELD AT IMPACT CONTACT */}
        <g transform={`translate(${impactX - 72}, ${impactY}) scale(0.92, 1.06)`}>
          <circle cx={0} cy={0} r={126} fill="#DC2626" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={0} r={96} fill="#E2E8F0" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={66} fill="#DC2626" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={0} r={40} fill="#1D4ED8" stroke={INK} strokeWidth={4.5} />
          <polygon
            points="0,-32 9,-9 34,-9 14,6 21,30 0,15 -21,30 -14,6 -34,-9 -9,-9"
            fill="#F8FAFC"
            stroke={INK}
            strokeWidth={2.5}
          />
          <path d="M -92 -64 A 110 110 0 0 1 68 -88" fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.55} />
        </g>

        {/* RIGHT: CEL-SHADED IRON MAN (CRIMSON & GOLD ARMOR + ARC REACTOR + REPULSOR GAUNTLET) */}
        <g transform={`translate(${tonyX}, ${825 - breath * 0.7})`}>
          {/* Crimson & Gold Armor Torso */}
          <path
            d="M -182 270 L -162 20 C -144 -68 -96 -108 -38 -122 L 42 -124 C 102 -112 154 -68 174 20 L 194 270 Z"
            fill={`url(#ironRed-${uid})`}
            stroke={INK}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <path d="M -20 -122 L -182 270 L 8 270 L 12 -122 Z" fill="#450A0A" opacity={0.62} />
          {/* Sculpted Gold Pauldrons & Chest Armor Plates */}
          <path d="M -166 12 C -146 -68 -98 -108 -42 -122 L -36 -56 L -144 -14 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M 166 14 C 148 -66 102 -106 44 -120 L 38 -54 L 146 -12 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5.5} />
          <polygon points="-74,36 74,36 58,154 -58,154" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5} />
          {/* Blazing Arc-Reactor Core */}
          <polygon points="0,-78 36,-44 0,-10 -36,-44" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={5} />
          <polygon points="0,-64 20,-44 0,-24 -20,-44" fill="#FFFFFF" />
          {/* Connected Armored Neck & Crimson-Gold Iron Man Helmet */}
          <path d="M -34 -116 L -28 -166 L 28 -166 L 34 -116 Z" fill="#991B1B" stroke={INK} strokeWidth={5} />
          <g transform="translate(-8, -214) rotate(-4)">
            <path
              d="M -54 10 C -58 -42 -42 -84 0 -86 C 42 -84 58 -42 54 10 C 42 48 22 64 0 64 C -22 64 -42 48 -54 10 Z"
              fill={`url(#ironRed-${uid})`}
              stroke={INK}
              strokeWidth={6}
            />
            <polygon points="-46,-18 -24,-54 24,-54 44,-18 36,38 0,56 -36,38" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={4.5} />
            <polygon points="-38,-14 -10,-6 -14,4 -36,-2" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={2.5} />
            <polygon points="28,-16 4,-6 8,4 26,-4" fill="#E0F2FE" stroke="#38BDF8" strokeWidth={2.5} />
            <line x1={-22} y1={28} x2={18} y2={28} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
          {/* Articulated Left Arm & Repulsor Gauntlet Firing Flush at Shield */}
          <path d="M -92 -64 L -206 -196 L -184 -236 L -62 -106 Z" fill={`url(#ironRed-${uid})`} stroke={INK} strokeWidth={5.5} />
          <path d="M -198 -226 L -246 -226 L -246 -184 L -186 -188 Z" fill={`url(#ironGold-${uid})`} stroke={INK} strokeWidth={5} />
        </g>

        {/* Directional Starburst Repulsor Impact at Exact Shield Contact Point */}
        <g transform={`translate(${impactX + 26}, ${impactY})`} opacity={sparkPulse}>
          <polygon
            points="0,-108 18,-28 96,-64 34,-8 124,18 28,22 72,96 6,34 -26,104 -18,24 -94,46 -32,-2 -88,-56 -16,-24"
            fill="#FFFFFF"
            stroke="#38BDF8"
            strokeWidth={4}
          />
          <polygon
            points="0,-64 12,-16 56,-38 20,-4 72,10 16,14 42,56 4,20 -16,60 -10,14 -54,28 -18,-2 -52,-32 -10,-14"
            fill="#FEF08A"
          />
          <line x1={0} y1={0} x2={tonyX - impactX - 240} y2={12} stroke="#BAE6FD" strokeWidth={12} strokeLinecap="round" opacity={0.88} />
          <line x1={0} y1={0} x2={tonyX - impactX - 240} y2={12} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        </g>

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

  // cellar_core: Cel-shaded hunched Owen Reece in tattered olive lab coat with glowing violet/emerald veins
  const veinColor = burgerGlow ? '#FBBF24' : '#34D399';
  const veinPulse = 0.78 + Math.sin(f * 0.18) * 0.22;

  return (
    <g>
      <defs>
        <linearGradient id={`cellarCoat-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3B6E57" />
          <stop offset="55%" stopColor="#1E3F31" />
          <stop offset="100%" stopColor="#0A1A14" />
        </linearGradient>
        <linearGradient id={`cellarSkin-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F1C7AB" />
          <stop offset="65%" stopColor="#BD8867" />
          <stop offset="100%" stopColor="#7C4E35" />
        </linearGradient>
        <radialGradient id={`cellarAura-${uid}`} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor={burgerGlow ? '#FDE047' : '#34D399'} stopOpacity={burgerGlow ? 0.42 : 0.3} />
          <stop offset="55%" stopColor={burgerGlow ? '#F59E0B' : '#7C3AED'} stopOpacity={0.14} />
          <stop offset="100%" stopColor="#04070B" stopOpacity={0} />
        </radialGradient>
      </defs>

      <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={burgerGlow ? 0.55 : 0.95} />

      <g transform={`translate(960, ${705 + breath * 0.6})`}>
        {/* Soft Grounded Contact Shadow on Cellar Stone Floor */}
        <ellipse cx={0} cy={175} rx={210} ry={28} fill="rgba(0,0,0,0.52)" />
        <circle cx={0} cy={-30} r={250} fill={`url(#cellarAura-${uid})`} />

        {/* Grounded Folded Knees & Boots */}
        <path
          d="M -146 168 L -98 86 L 98 86 L 146 168 Z"
          fill="#1E293B"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <polygon points="0,86 98,86 146,168 0,168" fill="#0F172A" opacity={0.78} />

        {/* Hunched Tattered Olive Lab Coat Torso */}
        <path
          d="M -138 148 L -116 -64 C -98 -122 -52 -146 -18 -152 L 24 -152 C 58 -144 102 -118 118 -62 L 140 148 L 78 134 L 38 152 L 0 136 L -40 152 L -82 134 Z"
          fill={`url(#cellarCoat-${uid})`}
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M 10 -150 C 56 -142 100 -116 118 -62 L 140 148 L 12 148 Z" fill="#091612" opacity={0.78} />
        {/* Lapels & Undershirt */}
        <polygon points="-28,-146 28,-146 0,-28" fill="#0F172A" stroke={INK} strokeWidth={4.5} />
        <polygon points="-50,-144 -18,-144 -4,-44 -64,-68" fill="#4D8B6F" stroke={INK} strokeWidth={4} />
        <polygon points="50,-144 18,-144 4,-44 64,-68" fill="#173329" stroke={INK} strokeWidth={4} />

        {/* Glowing Violet/Emerald (or Golden Burger) Power Veins */}
        <g opacity={veinPulse}>
          <path
            d="M -94 -92 L -56 -58 L -74 -12 L -32 24 M 94 -92 L 56 -58 L 74 -12 L 32 24"
            fill="none"
            stroke={burgerGlow ? '#FCD34D' : '#C084FC'}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <path
            d="M -78 -36 L -44 -10 L -56 36 M 78 -36 L 44 -10 L 56 36"
            fill="none"
            stroke={veinColor}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>

        {/* Articulated Hunched Coat Sleeves & Hands Reaching Forward */}
        <path d="M -112 -74 L -132 16 L -54 44 L -36 10 L -86 -20 Z" fill={`url(#cellarCoat-${uid})`} stroke={INK} strokeWidth={5.5} />
        <path d="M 112 -74 L 132 16 L 54 44 L 36 10 L 86 -20 Z" fill="#0F261D" stroke={INK} strokeWidth={5.5} />
        <polygon points="-58,12 -18,22 -24,54 -64,46" fill={`url(#cellarSkin-${uid})`} stroke={INK} strokeWidth={4} />
        <polygon points="58,12 18,22 24,54 64,46" fill="#9A6648" stroke={INK} strokeWidth={4} />

        {/* Connected Neck & Hunched Owen Reece Head */}
        <path d="M -24 -140 L -22 -178 L 22 -178 L 26 -140 Z" fill={`url(#cellarSkin-${uid})`} stroke={INK} strokeWidth={4.5} />
        <g transform="translate(0, -196)">
          <path
            d="M -38 8 L -34 -38 C -24 -56 24 -56 34 -38 L 38 8 L 20 40 L 0 48 L -20 40 Z"
            fill={`url(#cellarSkin-${uid})`}
            stroke={INK}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
          <path d="M 4 -52 L 34 -38 L 38 8 L 20 40 L 0 48 Z" fill="#7C4E35" opacity={0.58} />
          <path
            d="M -40 -18 L -50 -44 L -28 -50 L -36 -72 L -8 -58 L 10 -76 L 24 -54 L 48 -60 L 40 -16 L 26 -38 L 6 -50 L -16 -34 L -28 -44 Z"
            fill="#291D18"
            stroke={INK}
            strokeWidth={4.5}
          />
          <path d="M -20 -28 L -6 -14 M 20 -28 L 6 -14" fill="none" stroke={burgerGlow ? '#FBBF24' : '#C084FC'} strokeWidth={2.5} />
          <polygon points="-24,-15 -7,-10 -12,-4 -24,-8" fill={burgerGlow ? '#FEF08A' : '#A7F3D0'} stroke={INK} strokeWidth={1.8} />
          <polygon points="24,-15 7,-10 12,-4 24,-8" fill={burgerGlow ? '#FEF08A' : '#A7F3D0'} stroke={INK} strokeWidth={1.8} />
          <path d="M -14 26 Q 0 18 14 26" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        </g>

        {/* Warm Golden Cheeseburger Held in Hands When burgerGlow=true */}
        {burgerGlow && (
          <g transform="translate(0, 26)">
            <circle cx={0} cy={0} r={48} fill="#FEF08A" opacity={0.62} />
            <path d="M -26 2 C -26 -20 26 -20 26 2 Z" fill="#D97706" stroke={INK} strokeWidth={3.5} />
            <path d="M -28 2 L 28 2 L 24 10 L -24 10 Z" fill="#22C55E" stroke={INK} strokeWidth={2.5} />
            <polygon points="-24,6 24,6 10,18 -14,14" fill="#FACC15" stroke={INK} strokeWidth={2.5} />
            <rect x={-26} y={10} width={52} height={10} rx={4} fill="#78350F" stroke={INK} strokeWidth={3} />
            <rect x={-24} y={20} width={48} height={9} rx={4} fill="#F59E0B" stroke={INK} strokeWidth={3} />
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
  const clockStr = formatCountdown(252, 240, f / durationInFrames);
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
          <EightHourClockHUD timeText={clockStr} sublabel="DETONATOR ARMED" accent="#EF4444" />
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
              <MacroRadialBackdrop innerColor="#10B981" midColor="#06281E" outerColor="#04070B" innerOpacity={0.36} />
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
        const mod = subIdx % 4;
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
        if (mod === 3) {
          return (
            <g transform="translate(960, 540) scale(1.52) translate(-420, -680)">
              <WarRoomHologramEnv collisionProgress={0.32 + p * 0.65} showDetonator councilMode="illuminati" />
            </g>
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
      renderSvg={(subIdx) => {
        const mod = subIdx % 4;
        if (darkCast > 0.25) {
          if (mod === 0) {
            return (
              <>
                <CrimsonStormCloudsBG intensity={1.15} />
                <ArcaneMandalaLayer color="#C084FC" wipeProgress={darkCast} darkMagic />
                <SilhouettedSkylineAndCliff rimColor="#A855F7" />
              </>
            );
          }
          if (mod === 1) {
            return (
              <g transform="translate(960, 540) scale(1.48) translate(-960, -520)">
                <CrimsonStormCloudsBG intensity={1.2} />
                <ArcaneMandalaLayer color="#E879F9" wipeProgress={darkCast} darkMagic />
              </g>
            );
          }
          if (mod === 2) {
            return <WarRoomHologramEnv collisionProgress={0.86} showDetonator hologramTint="#A855F7" councilMode="illuminati" />;
          }
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.25} tiltY={-40} />
              <ArcaneMandalaLayer color="#C084FC" wipeProgress={darkCast} darkMagic />
              <RealityFractureOverlay progress={0.78} color="#A855F7" coreColor="#F3E8FF" />
            </>
          );
        }
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.42) translate(-1120, -340)">
              <CrimsonStormCloudsBG intensity={1.15} tiltY={-35} />
              <ProceduralCollidingEarth x={1120} y={320} radius={275} descentProgress={0.62} />
              <RealityFractureOverlay progress={0.45} color="#F59E0B" coreColor="#FEF08A" />
            </g>
          );
        }
        if (mod === 2) {
          return <WarRoomHologramEnv collisionProgress={0.68} showDetonator hologramTint="#F59E0B" councilMode="illuminati" />;
        }
        if (mod === 3) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.2} tiltY={-25} />
              <TactileTriggerMacro thumbPressProgress={0.25} tremorAmp={4.5} />
            </>
          );
        }
        return (
          <>
            <CrimsonStormCloudsBG intensity={1.15} />
            <ProceduralCollidingEarth x={1150} y={320} radius={260} descentProgress={0.55} />
            <SilhouettedSkylineAndCliff rimColor="#F59E0B" />
          </>
        );
      }}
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
      const mod = subIdx % 4;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.48) translate(-960, -455)">
            <WarRoomHologramEnv collisionProgress={0.9} showDetonator hologramTint="#F59E0B" councilMode="cabal" />
          </g>
        );
      }
      if (mod === 2) {
        return (
          <g transform="translate(960, 540) scale(1.46) translate(-1380, -680)">
            <WarRoomHologramEnv collisionProgress={0.88} showDetonator hologramTint="#F59E0B" councilMode="cabal" />
          </g>
        );
      }
      if (mod === 3) {
        return (
          <g transform="translate(960, 540) scale(1.46) translate(-460, -680)">
            <WarRoomHologramEnv collisionProgress={0.92} showDetonator hologramTint="#F59E0B" councilMode="cabal" />
          </g>
        );
      }
      return <WarRoomHologramEnv collisionProgress={0.84} showDetonator hologramTint="#F59E0B" councilMode="cabal" />;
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
      const mod = subIdx % 5;
      if (mod === 0) return <IvoryKingsMonolithRig shatterProgress={0.12 + (subF / 134) * 0.14} />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.42) translate(-960, -340)">
            <IvoryKingsMonolithRig shatterProgress={0.22} />
          </g>
        );
      }
      if (mod === 2) {
        return (
          <>
            <IvoryKingsMonolithRig shatterProgress={0.35} />
            <ArcaneMandalaLayer color="#A855F7" wipeProgress={0.75} darkMagic />
          </>
        );
      }
      if (mod === 3) {
        return (
          <g transform="translate(960, 540) scale(1.62) translate(-960, -760)">
            <IvoryKingsMonolithRig shatterProgress={0.42} />
          </g>
        );
      }
      return <MakerClashLayer mode="cellar_core" />;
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
        const mod = subIdx % 5;
        if (mod === 0) return <LibraryOfWorldsProceduralBG revealRabum shardGlow={0.92} />;
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.52) translate(-960, -560)">
              <LibraryOfWorldsProceduralBG revealRabum shardGlow={1} />
            </g>
          );
        }
        if (mod === 2) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={shrunk ? 1.3 : 0.85} />
              <ProceduralCollidingEarth x={960} y={480} radius={290} descentProgress={shrunk ? 0.82 : 0.45} />
              <RealityFractureOverlay progress={shrunk ? 0.88 : 0.4} color="#10B981" coreColor="#A7F3D0" />
            </>
          );
        }
        if (mod === 3) {
          return (
            <>
              <MacroRadialBackdrop innerColor={shrunk ? '#F59E0B' : '#10B981'} midColor="#071F17" outerColor="#04070B" innerOpacity={0.34} />
              <DoomMaskMacroRig eyeIgniteProgress={0.92} rimColor={shrunk ? '#F59E0B' : '#10B981'} />
            </>
          );
        }
        return (
          <g transform="translate(960, 540) scale(1.72) translate(-1165, -720)">
            <LibraryOfWorldsProceduralBG revealRabum shardGlow={1} />
          </g>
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
      renderSvg={(subIdx) => {
        const mod = subIdx % 3;
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.52) translate(-960, -420)">
              <MakerClashLayer mode="maker_dome" progress={p} />
            </g>
          );
        }
        if (mod === 2) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.25} />
              <ProceduralCollidingEarth x={960} y={460} radius={320} descentProgress={0.6 + p * 0.35} theme="crimson" />
              <RealityFractureOverlay progress={0.5 + p * 0.4} color="#F59E0B" coreColor="#FEF08A" />
            </>
          );
        }
        return <MakerClashLayer mode="maker_dome" progress={p} />;
      }}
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
      renderSvg={(subIdx) => {
        const mod = subIdx % 3;
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.48) translate(-960, -580)">
              <MakerClashLayer mode="steve_vs_tony" progress={p} />
            </g>
          );
        }
        if (mod === 2) {
          return (
            <g transform="translate(960, 540) scale(1.82) translate(-960, -610)">
              <MakerClashLayer mode="steve_vs_tony" progress={p} />
            </g>
          );
        }
        return <MakerClashLayer mode="steve_vs_tony" progress={p} />;
      }}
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
      const mod = subIdx % 5;
      if (mod === 0) return <IvoryKingsMonolithRig shatterProgress={0} />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.42) translate(-960, -320)">
            <IvoryKingsMonolithRig shatterProgress={0} />
          </g>
        );
      }
      if (mod === 2) {
        return (
          <g transform="translate(960, 540) scale(1.46) translate(-960, -760)">
            <IvoryKingsMonolithRig shatterProgress={0.12} />
          </g>
        );
      }
      if (mod === 3) {
        return (
          <>
            <MacroRadialBackdrop innerColor="#7C3AED" midColor="#1E1B4B" outerColor="#070512" innerOpacity={0.42} />
            <DoomMaskMacroRig eyeIgniteProgress={0.92} rimColor="#A855F7" />
          </>
        );
      }
      return (
        <>
          <IvoryKingsMonolithRig shatterProgress={0.22} />
          <ArcaneMandalaLayer color="#A855F7" wipeProgress={0.78} darkMagic />
          <RealityFractureOverlay progress={0.62} color="#A855F7" coreColor="#FFFFFF" />
        </>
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
      renderSvg={(subIdx) => {
        const mod = subIdx % 3;
        if (mod === 0) {
          return (
            <>
              <MacroRadialBackdrop innerColor="#10B981" midColor="#0A221B" outerColor="#05080D" innerOpacity={0.38} />
              <DoomMaskMacroRig eyeIgniteProgress={0.4 + p * 0.6} rimColor="#10B981" />
            </>
          );
        }
        if (mod === 1) {
          return <BattleworldThroneSilhouette emeraldFlare={1} />;
        }
        return (
          <g transform="translate(960, 540) scale(1.38) translate(-960, -560)">
            <BattleworldThroneSilhouette emeraldFlare={1} />
          </g>
        );
      }}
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
    renderSvg={(subIdx) => {
      const mod = subIdx % 4;
      if (mod === 0) {
        return (
          <>
            <CrimsonStormCloudsBG intensity={0.85} />
            <SilhouettedSkylineAndCliff rimColor="#34D399" />
          </>
        );
      }
      if (mod === 1) {
        return <BattleworldThroneSilhouette strangePresent emeraldFlare={0.75} />;
      }
      if (mod === 2) {
        return <MakerClashLayer mode="battleworld_globe" />;
      }
      return (
        <g transform="translate(960, 540) scale(1.42) translate(-480, -680)">
          <CrimsonStormCloudsBG intensity={0.95} />
          <SilhouettedSkylineAndCliff rimColor="#10B981" />
          <RealityFractureOverlay progress={0.65} color="#10B981" coreColor="#FEF08A" />
        </g>
      );
    }}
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
      if (mod === 0) return <BattleworldThroneSilhouette strangePresent={true} emeraldFlare={0.78} />;
      if (mod === 1) {
        return (
          <>
            <MacroRadialBackdrop innerColor="#34D399" midColor="#0A1F1A" outerColor="#05080C" innerOpacity={0.34} />
            <DoomMaskMacroRig eyeIgniteProgress={0.88} rimColor="#34D399" />
          </>
        );
      }
      return (
        <g transform="translate(960, 540) scale(1.38) translate(-960, -640)">
          <BattleworldThroneSilhouette strangePresent={true} emeraldFlare={0.9} />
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
    renderSvg={(subIdx) => {
      const mod = subIdx % 4;
      if (mod === 0) return <MakerClashLayer mode="cellar_core" />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.42) translate(-960, -610)">
            <MakerClashLayer mode="cellar_core" />
          </g>
        );
      }
      if (mod === 2) {
        return (
          <>
            <LibraryOfWorldsProceduralBG revealRabum={false} shardGlow={0.95} />
            <ArcaneMandalaLayer color="#10B981" wipeProgress={0.72} />
          </>
        );
      }
      return (
        <>
          <MacroRadialBackdrop innerColor="#10B981" midColor="#061E17" outerColor="#04070B" innerOpacity={0.36} />
          <DoomMaskMacroRig eyeIgniteProgress={0.86} rimColor="#10B981" />
        </>
      );
    }}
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
    renderSvg={(subIdx) => {
      const mod = subIdx % 3;
      if (mod === 0) return <LifeRaftHullSplitMacro splitProgress={0.96} reachProgress={0.9} />;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.46) translate(-1240, -535)">
            <LifeRaftHullSplitMacro splitProgress={0.98} reachProgress={0.95} />
          </g>
        );
      }
      return (
        <g transform="translate(960, 540) scale(1.38) translate(-660, -520)">
          <LifeRaftHullSplitMacro splitProgress={0.94} reachProgress={0.92} />
        </g>
      );
    }}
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
          {!isBlast && subIdx % 2 === 0 && <BattleworldThroneSilhouette strangePresent={true} emeraldFlare={0.82} />}
          {!isBlast && subIdx % 2 === 1 && (
            <>
              <MacroRadialBackdrop innerColor="#F97316" midColor="#241008" outerColor="#080506" innerOpacity={0.38} />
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
  const smoothRimColor = interpolateColors(0.5 + 0.5 * Math.sin(f * 0.08), [0, 1], ['#F97316', '#FACC15']);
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
              <SilhouettedSkylineAndCliff rimColor={smoothRimColor} heroVariant="panther_gauntlet" />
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
              <MacroRadialBackdrop innerColor="#64748B" midColor="#0B1018" outerColor="#04060A" innerOpacity={0.28} />
              <DoomMaskMacroRig eyeIgniteProgress={0.18} rimColor="#64748B" />
            </>
          );
        }
        const mod = subIdx % 3;
        if (mod === 0) {
          return (
            <>
              <MakerClashLayer mode="cellar_core" />
              <RealityFractureOverlay
                progress={0.25 + drainP * 0.7}
                color="#E2E8F0"
                coreColor="#FFFFFF"
                crackPaths={[
                  'M 340 240 L 620 420 L 960 660',
                  'M 1580 260 L 1280 440 L 960 660',
                ]}
              />
            </>
          );
        }
        if (mod === 1) {
          return (
            <g transform="translate(960, 540) scale(1.42) translate(-960, -610)">
              <MakerClashLayer mode="cellar_core" />
            </g>
          );
        }
        return (
          <>
            <MacroRadialBackdrop innerColor="#F97316" midColor="#1F1009" outerColor="#06070B" innerOpacity={0.34} />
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
    fadeInFrames={10}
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
    renderSvg={(subIdx) => {
      const mod = subIdx % 3;
      if (mod === 1) {
        return (
          <g transform="translate(960, 540) scale(1.36) translate(-960, -680)">
            <EpilogueDawnAndPillars mode="victor_balcony" />
          </g>
        );
      }
      if (mod === 2) {
        return (
          <g transform="translate(960, 540) scale(1.75) translate(-960, -590)">
            <EpilogueDawnAndPillars mode="victor_balcony" />
          </g>
        );
      }
      return <EpilogueDawnAndPillars mode="victor_balcony" />;
    }}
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
      renderSvg={(subIdx) => {
        const mod = subIdx % 4;
        if (mod === 0) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.15} strobeFrame={48} />
              <ProceduralCollidingEarth x={1080} y={295} radius={260} descentProgress={0.42 + p * 0.35} />
              <SilhouettedSkylineAndCliff rimColor="#E63946" />
            </>
          );
        }
        if (mod === 1) {
          return (
            <>
              <MacroRadialBackdrop innerColor="#E63946" midColor="#1C090D" outerColor="#05070B" innerOpacity={0.38} />
              <DoomMaskMacroRig eyeIgniteProgress={0.88} rimColor="#E63946" />
            </>
          );
        }
        if (mod === 2) {
          return (
            <>
              <CrimsonStormCloudsBG intensity={1.05} />
              <TactileTriggerMacro thumbPressProgress={0.4 + p * 0.45} tremorAmp={4.2} />
            </>
          );
        }
        return <WarRoomHologramEnv collisionProgress={0.78 + p * 0.18} showDetonator hologramTint="#E63946" />;
      }}
      hud={
        <>
          <EditorialBadgeHTML kicker="PICK AGAIN IN THE COMMENTS" label="VILLAIN OR ONLY MAN BRAVE ENOUGH?" accent="#E63946" />
          <EightHourClockHUD timeText="00:00:01" sublabel="FINAL VERDICT" accent="#E63946" pulseTime />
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
