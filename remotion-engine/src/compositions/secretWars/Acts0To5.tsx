import React from 'react';
import {Easing, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {
  EditorialBadgeHTML,
  EightHourClockHUD,
  Stage25DPro,
} from '../../explainer25d/Stage25DPro';
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  DoomMaskMacroRig,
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
} from '../../explainer25d/ProceduralBackgrounds';
import {
  FreezeVoteOverlay,
  LikeCTAPill,
  UniverseCounterHUD,
} from '../../explainer25d/SecretWarsHUD';
import {
  ArcaneMandalaLayer,
  MacroRadialBackdrop,
  MakerClashLayer,
  ProceduralBeatShell,
  SvgLayer,
} from './shared';
import {formatCountdown} from './timelineData';

/* ================= ACT 0: COLD OPEN — 7 KINETIC SHOTS (0..900) + CONTINUATION (900..2202) ================= */

export const Shot01DoomMacro: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot02BloodSky: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot03EarthReveal: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot04ClockFracture: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot05CosmicCollision: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot06TactileTrigger: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Shot07BinarySplit: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

/* ================= ACT 0 CONTINUATION (900..2202) ================= */

export const Beat02TriggerChoice: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat03Flashforward: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat04BinaryTitleCard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat05WakandaMorning: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat06IlluminatiIncursion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat07GauntletShatter: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat08StrangeWipesCap: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat09DeadEarths: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat10GreatSociety: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat11TChallaFreezes: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat12NamorPresses: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat13CabalReleased: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat14DoomAsksQuestion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat15LatveriaShard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat16MoleculeManOrigin: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat17BeyondersBomb: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat18RabumAlal22Worlds: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat19FreezeVote: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat20FinalIncursionSky: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat21TheMakerInvasion: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat22SteveVsTony: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat23LifeRaftIntro: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat24LifeRaftCrew: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat25ShockwaveTearsHull: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat26ReedMissesByInches: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat27WhiteoutZeroUniverses: React.FC<{
  durationInFrames: number;
  fadeInFrames?: number;
  recapKicker?: string;
}> = ({durationInFrames, fadeInFrames = 0, recapKicker}) => {
  const f = useCurrentFrame();
  const flashOut = interpolate(f, [0, 35, 190], [0.95, 0.88, 0], {extrapolateRight: 'clamp'});
  const recapOpacity = recapKicker
    ? interpolate(f, [0, 12, 68, 90], [0, 1, 1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  return (
    <ProceduralBeatShell
      themeId="ivory_void"
      durationInFrames={durationInFrames}
      fadeInFrames={fadeInFrames}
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
          {recapKicker && recapOpacity > 0.01 ? (
            <div
              style={{
                position: 'absolute',
                top: 140,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 'fit-content',
                padding: '10px 24px',
                background: 'rgba(11, 15, 22, 0.88)',
                border: '1.5px solid #A855F7',
                boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                fontFamily: 'JetBrains Mono, Consolas, monospace',
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: '0.2em',
                color: '#E9D5FF',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
                opacity: recapOpacity,
                pointerEvents: 'none',
              }}
            >
              {recapKicker}
            </div>
          ) : null}
        </>
      }
    />
  );
};
