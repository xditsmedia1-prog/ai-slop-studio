import React from 'react';
import {interpolate, interpolateColors, useCurrentFrame} from 'remotion';
import {EditorialBadgeHTML, EightHourClockHUD} from '../../explainer25d/Stage25DPro';
import {
  BattleworldThroneSilhouette,
  CrimsonStormCloudsBG,
  DoomMaskMacroRig,
  DoomVsThanosClimaxSilhouette,
  EpilogueDawnAndPillars,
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
import {UniverseCounterHUD} from '../../explainer25d/SecretWarsHUD';
import {
  ArcaneMandalaLayer,
  MacroRadialBackdrop,
  MakerClashLayer,
  ProceduralBeatShell,
} from './shared';

/* ================= ACT 6: IVORY VOID & BEYONDERS (24708..28544) ================= */

export const Beat28StrangeJoinsDoom: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat29ThreeMortalsVsBeyonders: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat30DoomDetonatesBomb: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat31StrangeBlinks: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat32DoomClaimsGodhood: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat33BattleworldPatchwork: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat34ShieldWall: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat35CastleDoomThrone: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat36SubterraneanCellar: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat37LifeRaftOpens: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat38StrangeBetrayal: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat39DoomKillsThanos: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat40BlackPantherGauntlet: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat41CheeseburgerKindness: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat42OmnipotenceStrippedAndConfession: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat43MultiverseReborn: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat44HealedVictorBalcony: React.FC<{durationInFrames: number}> = ({durationInFrames}) => (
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

export const Beat45ThreePillarsMCU: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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

export const Beat46FullCircleVerdict: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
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
