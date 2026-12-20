import React, { useCallback, useEffect, useMemo, useState } from "react";
import { StyleWindowView } from "./components/StyleWindowView";
import { WorkbenchControls } from "./components/WorkbenchControls";
import {
  DEFAULT_COMPOSITIONS,
  DEFAULT_STYLE_WINDOWS,
  FALLBACK_SFX,
  applyStylePresetToConfig,
  buildCompositionCommands,
  defaultConfig,
} from "./data/presets";
import type {
  PipelineConfig,
  StudioCatalog,
  StyleWindowId,
  WorkbenchSectionId,
  WorkspaceInfo,
} from "./types";

function mergeConfig(base: PipelineConfig, incoming: Partial<PipelineConfig>): PipelineConfig {
  const out = structuredClone(base);
  const outRec = out as unknown as Record<string, unknown>;
  for (const k of Object.keys(incoming) as Array<keyof PipelineConfig>) {
    const incVal = incoming[k];
    const baseVal = out[k];
    if (
      incVal &&
      typeof incVal === "object" &&
      !Array.isArray(incVal) &&
      baseVal &&
      typeof baseVal === "object"
    ) {
      outRec[k] = {
        ...(baseVal as Record<string, unknown>),
        ...(incVal as Record<string, unknown>),
      };
    } else if (incVal !== undefined) {
      outRec[k] = incVal;
    }
  }
  return out;
}

export const App: React.FC = () => {
  const [config, setConfig] = useState<PipelineConfig>(() => defaultConfig());
  const [activeWindowId, setActiveWindowId] = useState<StyleWindowId>("flat-vector-puppet-studio");
  const [activeSection, setActiveSection] = useState<WorkbenchSectionId>("style-window");
  const [activeComposition, setActiveComposition] = useState<string>("AnubisVerticalShort");
  const [projectSlug, setProjectSlug] = useState<string>("anubis_short");
  const [bgmStyle, setBgmStyle] = useState<string>("cinematic");
  const [bgmSeed, setBgmSeed] = useState<number>(42);
  const [jsonDrawerOpen, setJsonDrawerOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string>("");
  const [serverOnline, setServerOnline] = useState<boolean>(false);

  const [workspaceInfo, setWorkspaceInfo] = useState<WorkspaceInfo>({
    skills: [],
    compositions: DEFAULT_COMPOSITIONS,
    sfx: { total: FALLBACK_SFX.length, categories: { kit: FALLBACK_SFX.length }, items: FALLBACK_SFX },
    bgmPreviews: [],
    environment: null,
  });

  const [catalog, setCatalog] = useState<StudioCatalog>({
    styleWindows: DEFAULT_STYLE_WINDOWS,
    compositions: DEFAULT_COMPOSITIONS,
    qaStills: [],
    skillsParity: { inSyncCount: 0, totalAuthored: 0 },
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const refreshAll = useCallback(async () => {
    try {
      const [wsRes, catRes] = await Promise.all([
        fetch("/api/workspace-info"),
        fetch("/api/studio/catalog"),
      ]);
      if (wsRes.ok) {
        const ws = (await wsRes.json()) as WorkspaceInfo;
        setWorkspaceInfo(ws);
        setServerOnline(true);
      }
      if (catRes.ok) {
        const cat = (await catRes.json()) as StudioCatalog;
        setCatalog(cat);
      }
    } catch {
      setServerOnline(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => (r.ok ? r.json() : null))
      .then((c) => {
        if (c && c.visualSystem) {
          setConfig((prev) => mergeConfig(prev, c));
        }
      })
      .catch(() => {});
    refreshAll();
  }, [refreshAll]);

  const styleWindows = catalog.styleWindows?.length ? catalog.styleWindows : DEFAULT_STYLE_WINDOWS;
  const allCompositions = catalog.compositions?.length ? catalog.compositions : DEFAULT_COMPOSITIONS;

  const activeWindow = useMemo(
    () => styleWindows.find((w) => w.id === activeWindowId) || styleWindows[0],
    [styleWindows, activeWindowId]
  );

  const windowCompositions = useMemo(
    () =>
      allCompositions.filter(
        (c) => activeWindow.compositionIds.includes(c.id) || c.styleWindowId === activeWindow.id
      ),
    [allCompositions, activeWindow]
  );

  const windowQaStills = useMemo(() => {
    if (activeWindow.qaStills && activeWindow.qaStills.length > 0) return activeWindow.qaStills;
    return (catalog.qaStills || []).filter((q) => q.styleWindowId === activeWindow.id);
  }, [activeWindow, catalog.qaStills]);

  const facelessWindows = styleWindows.filter((w) => w.sector === "faceless");
  const talkingWindows = styleWindows.filter((w) => w.sector === "talking-head");

  const copyText = useCallback(
    async (text: string, label: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied ${label}`);
      } catch {
        window.prompt(`Copy ${label}:`, text);
      }
    },
    [showToast]
  );

  const handleSelectWindow = (winId: StyleWindowId) => {
    const win = styleWindows.find((w) => w.id === winId);
    setActiveWindowId(winId);
    setActiveSection("style-window");
    if (win) {
      setActiveComposition(win.defaultComposition);
      setProjectSlug(win.defaultProjectSlug);
    }
  };

  const handleApplyPreset = (winId: StyleWindowId, compId?: string) => {
    const applied = applyStylePresetToConfig(config, winId, compId);
    setConfig(applied.config);
    setActiveComposition(applied.composition);
    const compMeta = allCompositions.find((c) => c.id === applied.composition);
    if (compMeta?.projectSlug) setProjectSlug(compMeta.projectSlug);
    showToast(`Applied ${winId} (${applied.composition}) into config`);
  };

  const handleSaveConfig = async () => {
    try {
      const r = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config, null, 2),
      });
      const res = await r.json().catch(() => ({}));
      if (r.ok && res.ok) {
        showToast("Saved pipeline_config.json!");
        return;
      }
      showToast(`Save rejected (${r.status}): ${res.error || "Invalid config"}`);
    } catch {
      showToast("Connect via py -3.14 studio_server.py to save pipeline_config.json");
    }
  };

  const activeCmds = buildCompositionCommands(activeComposition, projectSlug);

  return (
    <div>
      <header className="studio-header">
        <div>
          <div className="studio-kicker">
            <span className={`status-dot ${serverOnline ? "online" : ""}`} />
            <span>
              {serverOnline
                ? `Workbench Online · ${workspaceInfo.environment?.root || "127.0.0.1"}`
                : 'Offline Mode · Launch "py -3.14 studio_server.py" for live APIs'}
            </span>
          </div>
          <h1>Anti-Slop Studio Multi-Window Workbench</h1>
          <p className="studio-subtitle">
            Strict separation between <strong>100% Faceless Full-Screen Animation</strong> (Refined Comic-Noir v2.0,
            Flat-Vector Puppets, Procedural Comic 2.5D, Track 7 Hybrid) and <strong>Agency Talking-Head Reels</strong>.
          </p>
        </div>

        <div className="header-pills">
          <span className="pill accent">Compositions: {allCompositions.length}</span>
          <span className="pill">Skills: {workspaceInfo.skills.length}</span>
          <span className="pill">SFX Bank: {workspaceInfo.sfx?.total || 0}</span>
          <span className={`pill ${workspaceInfo.environment?.ffmpegFound ? "emerald" : "warn"}`}>
            FFmpeg: {workspaceInfo.environment?.ffmpegFound ? "Ready" : "Check"}
          </span>
        </div>
      </header>

      <div className="studio-shell">
        <aside className="window-sidebar">
          <div className="sector-block">
            <div className="sector-title faceless">
              Sector 1 · 100% Faceless Full-Screen
            </div>
            {facelessWindows.map((w) => (
              <button
                key={w.id}
                type="button"
                className={`window-nav-btn faceless ${activeWindowId === w.id ? "active" : ""}`}
                onClick={() => handleSelectWindow(w.id)}
              >
                <div className="window-nav-top">
                  <span>{w.title}</span>
                  <span className="pill">{w.compositionIds.length}</span>
                </div>
                <div className="window-nav-sub">{w.badge}</div>
              </button>
            ))}
          </div>

          <div className="sector-block">
            <div className="sector-title talking">
              Sector 2 · Agency Talking-Head Reels
            </div>
            {talkingWindows.map((w) => (
              <button
                key={w.id}
                type="button"
                className={`window-nav-btn talking ${activeWindowId === w.id ? "active" : ""}`}
                onClick={() => handleSelectWindow(w.id)}
              >
                <div className="window-nav-top">
                  <span>{w.title}</span>
                  <span className="pill">{w.compositionIds.length}</span>
                </div>
                <div className="window-nav-sub">{w.badge}</div>
              </button>
            ))}
          </div>

          <div className="meta-chip">
            <div className="meta-chip-label">Skills Parity (.agents ↔ skill)</div>
            <div className="meta-chip-val">
              {catalog.skillsParity.totalAuthored > 0
                ? `${catalog.skillsParity.inSyncCount}/${catalog.skillsParity.totalAuthored} byte-identical`
                : "Offline / Local"}
            </div>
          </div>
        </aside>

        <main className="workspace-main">
          <div className="subnav-bar">
            <div className="subnav-tabs" role="tablist">
              {(
                [
                  ["style-window", `01 · ${activeWindow.title}`],
                  ["visual", "02 · Visual Stack & Film Gate"],
                  ["audio", "03 · Audio, SFX & BGM"],
                  ["explorer", `04 · All ${allCompositions.length} Compositions & Skills`],
                  ["tools", "05 · Preflight & CLI Builder"],
                ] as Array<[WorkbenchSectionId, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`tab-btn ${activeSection === id ? "active" : ""}`}
                  onClick={() => setActiveSection(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mono" style={{ fontSize: 11.5, color: "var(--sub)" }}>
              Target: {activeComposition} ({config.project.aspect} @ {config.project.fps}fps)
            </div>
          </div>

          {activeSection === "style-window" ? (
            <StyleWindowView
              styleWindow={activeWindow}
              compositions={windowCompositions}
              qaStills={windowQaStills}
              activeComposition={activeComposition}
              projectSlug={projectSlug}
              onSelectComposition={(cid) => {
                setActiveComposition(cid);
                const compMeta = allCompositions.find((c) => c.id === cid);
                if (compMeta?.projectSlug) setProjectSlug(compMeta.projectSlug);
              }}
              onApplyStylePreset={handleApplyPreset}
              onCopyText={copyText}
              onOpenSection={(sec) => setActiveSection(sec)}
            />
          ) : (
            <WorkbenchControls
              section={activeSection}
              config={config}
              workspaceInfo={workspaceInfo}
              allCompositions={allCompositions}
              activeComposition={activeComposition}
              bgmStyle={bgmStyle}
              bgmSeed={bgmSeed}
              projectSlug={projectSlug}
              onUpdateConfig={(updater) => setConfig((prev) => updater(prev))}
              onSelectComposition={(cid) => {
                setActiveComposition(cid);
                const compMeta = allCompositions.find((c) => c.id === cid);
                if (compMeta?.styleWindowId) setActiveWindowId(compMeta.styleWindowId);
                if (compMeta?.projectSlug) setProjectSlug(compMeta.projectSlug);
                showToast(`Selected composition: ${cid}`);
              }}
              onChangeBgmStyle={setBgmStyle}
              onChangeBgmSeed={setBgmSeed}
              onChangeProjectSlug={setProjectSlug}
              onRefreshWorkspace={refreshAll}
              onCopyText={copyText}
              onToast={showToast}
            />
          )}
        </main>
      </div>

      {jsonDrawerOpen && (
        <div className="json-drawer">
          <div className="json-drawer-head">
            <span>pipeline_config.json (Live Preview)</span>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => copyText(JSON.stringify(config, null, 2), "pipeline_config.json")}
              >
                Copy JSON
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setJsonDrawerOpen(false)}>
                Close
              </button>
            </div>
          </div>
          <pre>{JSON.stringify(config, null, 2)}</pre>
        </div>
      )}

      <div className="dock">
        <div className="dock-summary">
          {activeWindow.title} · {activeComposition} · {config.project.aspect} ({config.project.width}x
          {config.project.height}) · {config.visualSystem.palette} ·{" "}
          {config.audio.deliveryPreset || "custom"} ({config.audio.targetLufs} LUFS)
        </div>
        <div className="dock-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setConfig(defaultConfig());
              showToast("Reset pipeline_config.json to defaults");
            }}
          >
            Reset Default
          </button>
          <button type="button" className="btn" onClick={() => setJsonDrawerOpen((v) => !v)}>
            Inspect JSON
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => copyText(activeCmds.renderCmd, `${activeComposition} render command`)}
          >
            Copy Active CLI
          </button>
          <button type="button" className="btn btn-primary" onClick={handleSaveConfig}>
            Save pipeline_config.json
          </button>
          {toast && <span className="toast">{toast}</span>}
        </div>
      </div>
    </div>
  );
};
