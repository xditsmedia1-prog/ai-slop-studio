import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { AnidoodleCanvas } from "../anidoodle/AnidoodleCanvas";
import { ANIDOODLE_REGISTRY } from "../anidoodle/registry";
import { AgencyPaperCallout } from "../editorial/AgencyPaperCallout";
import { AubergineEditorialCard } from "../editorial/AubergineEditorialCard";
import { CobaltHandleBlock } from "../editorial/CobaltHandleBlock";
import { EditorialBrollPanel } from "../editorial/EditorialBrollPanel";
import { PeriwinkleTapeBlock } from "../editorial/PeriwinkleTapeBlock";
import { PALETTES, loadStudioFonts } from "../theme/palettes";

/**
 * Multi-Panel Remotion Composition letting you inspect ALL 5 reference aesthetics
 * + Anidoodle Procedural Engines + Anti-Slop Charts side by side inside Remotion Studio or rendered PNG.
 */
export const StyleShowcase: React.FC = () => {
  const [fontHandle] = useState(() => delayRender("Load showcase fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#E8E6E0",
        padding: 40,
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gridTemplateRows: "1fr 1fr 1fr",
        gap: 28,
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* 1. Reference: typography 3.png */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#ECEBE6", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(0,0,0,0.08)" }}>
        <AgencyPaperCallout
          topCapsLine1="BEFORE YOU"
          topCapsLine2="PUBLISH"
          selectionLine="ANOTHER AI-SLOP REEL..."
          bottomLinePrefix="— FIX THESE"
          circledFocus="3 THINGS"
          compact
        />
      </div>

      {/* 2. Reference: typography 1.png */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#FAFAFA", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(0,0,0,0.08)" }}>
        <CobaltHandleBlock
          topLine="your brand"
          midLine="deserves"
          heroItalic="better design."
          compact
        />
      </div>

      {/* 3. Reference: typography 2.png */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#EFEFEF", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(0,0,0,0.08)" }}>
        <PeriwinkleTapeBlock
          lines={[
            { text: "Marketing isn't a", highlightWord: "Marketing" },
            { text: "luxury. It's a", highlightWord: "luxury." },
            { text: "business essential.", highlightWord: "essential." },
          ]}
          compact
        />
      </div>

      {/* 4. Reference: color 1.png + Finance Chart */}
      <div style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center", justifyContent: "center", background: "#5B2A86", borderRadius: 24, padding: 24 }}>
        <AubergineEditorialCard title="Aubergine" kicker="REF: COLOR 1 · MATTE PRINT" compact />
      </div>

      {/* 5. Anidoodle Deterministic Blueprint */}
      <div style={{ display: "flex", flexDirection: "column", background: "#123A63", borderRadius: 24, overflow: "hidden", border: "2px solid #0B2542", padding: 18 }}>
        <div style={{ color: "#A7D8EC", fontFamily: "JetBrainsMono, monospace", fontSize: 18, marginBottom: 8 }}>
          ANIDOODLE CANVAS · CYANOTYPE BLUEPRINT
        </div>
        <div style={{ flex: 1, borderRadius: 12, overflow: "hidden" }}>
          <AnidoodleCanvas film={ANIDOODLE_REGISTRY.blueprint.film} scale={0.6} startAtProgress={0.55} />
        </div>
      </div>

      {/* 6. Huashu Anti-Slop Finance & Vox Card */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "#F3EDE2", borderRadius: 24, padding: 24 }}>
        <EditorialBrollPanel
          headline="+75% RETENTION"
          subtext="Visual-verbal sync locks eye focus before the voice catches up."
          badgeText="HUASHU DATA GRAMMAR"
          palette={PALETTES["huashu-paper"]}
          kind="chart"
          compact
        />
      </div>
    </AbsoluteFill>
  );
};
