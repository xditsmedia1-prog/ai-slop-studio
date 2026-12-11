import React, { useState } from "react";
import { buildCompositionCommands } from "../data/presets";
import type { CompositionInfo, QaStillItem, StyleWindowSpec } from "../types";

interface StyleWindowViewProps {
  styleWindow: StyleWindowSpec;
  compositions: CompositionInfo[];
  qaStills: QaStillItem[];
  activeComposition: string;
  projectSlug: string;
  onSelectComposition: (compId: string) => void;
  onApplyStylePreset: (windowId: StyleWindowSpec["id"], compId?: string) => void;
  onCopyText: (text: string, label: string) => void;
  onOpenSection: (section: "audio" | "tools" | "visual") => void;
}

export const StyleWindowView: React.FC<StyleWindowViewProps> = ({
  styleWindow,
  compositions,
  qaStills,
  activeComposition,
  projectSlug,
  onSelectComposition,
  onApplyStylePreset,
  onCopyText,
  onOpenSection,
}) => {
  const [lightboxStill, setLightboxStill] = useState<QaStillItem | null>(null);
  const sectorCls = styleWindow.sector === "faceless" ? "faceless" : "talking";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className={`window-banner ${sectorCls}`}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
          <div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginBottom: 6 }}>
              <span className={`pill ${sectorCls === "faceless" ? "emerald" : "cobalt"}`}>
                {styleWindow.sectorLabel}
              </span>
              <span className="pill">{styleWindow.badge}</span>
            </div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, letterSpacing: "-0.025em" }}>
              {styleWindow.title}
            </h2>
            <p style={{ margin: "6px 0 0", color: "var(--sub)", fontSize: 13 }}>{styleWindow.summary}</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => onApplyStylePreset(styleWindow.id)}
            >
              Load Style Preset into Config
            </button>
            <button className="btn" type="button" onClick={() => onOpenSection("audio")}>
              Audio &amp; BGM
            </button>
            <button className="btn" type="button" onClick={() => onOpenSection("tools")}>
              CLI Builder
            </button>
          </div>
        </div>

        <div className={`boundary-alert ${sectorCls}`}>{styleWindow.boundaryWarning}</div>

        <div className="meta-grid">
          <div className="meta-chip">
            <div className="meta-chip-label">Active Skill Path</div>
            <div className="meta-chip-val">{styleWindow.skillPath}</div>
          </div>
          <div className="meta-chip">
            <div className="meta-chip-label">Mirror / Secondary Skill</div>
            <div className="meta-chip-val">{styleWindow.skillMirrorPath}</div>
          </div>
          <div className="meta-chip">
            <div className="meta-chip-label">Canonical Runtime Audio</div>
            <div className="meta-chip-val">{styleWindow.canonicalAudioDir}</div>
          </div>
          <div className="meta-chip">
            <div className="meta-chip-label">Canonical Output / QA</div>
            <div className="meta-chip-val">{styleWindow.canonicalOutputDir}</div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="section-head">
          <h2>Registered Compositions in {styleWindow.title} ({compositions.length})</h2>
          <span>
            {styleWindow.plannedTargets && styleWindow.plannedTargets.length > 0
              ? `Ready Pattern: ${styleWindow.plannedTargets.join(", ")}`
              : "Click Set Target to hydrate CLI Builder"}
          </span>
        </div>

        <div className="grid-2">
          {compositions.map((c) => {
            const isSelected = activeComposition === c.id;
            const slug = c.projectSlug || projectSlug || styleWindow.defaultProjectSlug;
            const cmds = buildCompositionCommands(c.id, slug);
            const ar = c.aspectRatio || (Number(c.width) > Number(c.height) ? "16:9" : "9:16");
            const runtime =
              c.durationSeconds != null
                ? `${Math.floor(c.durationSeconds / 60)}m ${Math.round(c.durationSeconds % 60)}s`
                : "dynamic";
            return (
              <div key={c.id} className={`comp-card ${isSelected ? "selected" : ""}`}>
                <div className="comp-head">
                  <div>
                    <div className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
                      {c.id}
                    </div>
                    <div className="mono" style={{ fontSize: 11, color: "var(--sub)" }}>
                      {String(c.width)}x{String(c.height)} · {String(c.fps)}fps · {String(c.durationInFrames)}f ({runtime})
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    <span className={`pill ${ar === "9:16" ? "accent" : "emerald"}`}>{ar}</span>
                    <button
                      type="button"
                      className={`btn btn-sm ${isSelected ? "btn-emerald" : "btn-primary"}`}
                      onClick={() => {
                        onSelectComposition(c.id);
                        onApplyStylePreset(styleWindow.id, c.id);
                      }}
                    >
                      {isSelected ? "Active Target" : "Set Target"}
                    </button>
                  </div>
                </div>

                <div className="cmd-row">
                  <div className="cmd-line">
                    <code>Preview: {cmds.previewCmd}</code>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onCopyText(cmds.previewCmd, `${c.id} Studio preview`)}
                    >
                      Copy
                    </button>
                  </div>
                  <div className="cmd-line">
                    <code>QA Still: {cmds.stillCmd}</code>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onCopyText(cmds.stillCmd, `${c.id} QA still`)}
                    >
                      Copy
                    </button>
                  </div>
                  <div className="cmd-line">
                    <code>Render MP4: {cmds.renderCmd}</code>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onCopyText(cmds.renderCmd, `${c.id} disk-safe MP4 render`)}
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel">
        <div className="section-head">
          <h2>Live QA Stills Gallery ({qaStills.length})</h2>
          <span>Served read-only from output/ via /api/studio/qa-still with strict path-traversal containment</span>
        </div>

        {qaStills.length === 0 ? (
          <div className="mono" style={{ color: "var(--sub)", fontSize: 12 }}>
            No QA PNG/JPG stills discovered yet for this style window. Render stills into{" "}
            <code>{styleWindow.canonicalOutputDir}qa/</code> to inspect them here.
          </div>
        ) : (
          <div className="qa-grid">
            {qaStills.map((st) => (
              <div
                key={st.path}
                className="qa-card"
                role="button"
                tabIndex={0}
                onClick={() => setLightboxStill(st)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") setLightboxStill(st);
                }}
              >
                <img src={st.url} alt={st.path} loading="lazy" />
                <div className="qa-card-meta">
                  <div style={{ color: "var(--ink)", fontWeight: 700 }}>{st.filename}</div>
                  <div>{st.path}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {lightboxStill && (
        <div className="lightbox-backdrop" onClick={() => setLightboxStill(null)}>
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <div className="json-drawer-head">
              <span>{lightboxStill.path}</span>
              <button type="button" className="btn btn-sm" onClick={() => setLightboxStill(null)}>
                Close
              </button>
            </div>
            <img src={lightboxStill.url} alt={lightboxStill.path} />
          </div>
        </div>
      )}
    </div>
  );
};
