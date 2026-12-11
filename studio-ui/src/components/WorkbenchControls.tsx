import React, { useMemo, useRef, useState } from "react";
import {
  BGM_STYLES,
  CAPTION_LIST,
  CLI_RECIPES,
  EDITORIAL_PRESETS,
  FALLBACK_SFX,
  PALETTE_LIST,
  PROCEDURAL_LIST,
} from "../data/presets";
import type {
  CompositionInfo,
  PipelineConfig,
  WorkbenchSectionId,
  WorkspaceInfo,
} from "../types";

interface WorkbenchControlsProps {
  section: Exclude<WorkbenchSectionId, "style-window">;
  config: PipelineConfig;
  workspaceInfo: WorkspaceInfo;
  allCompositions: CompositionInfo[];
  activeComposition: string;
  bgmStyle: string;
  bgmSeed: number;
  projectSlug: string;
  onUpdateConfig: (updater: (prev: PipelineConfig) => PipelineConfig) => void;
  onSelectComposition: (compId: string) => void;
  onChangeBgmStyle: (style: string) => void;
  onChangeBgmSeed: (seed: number) => void;
  onChangeProjectSlug: (slug: string) => void;
  onRefreshWorkspace: () => void;
  onCopyText: (text: string, label: string) => void;
  onToast: (msg: string) => void;
}

export const WorkbenchControls: React.FC<WorkbenchControlsProps> = ({
  section,
  config,
  workspaceInfo,
  allCompositions,
  activeComposition,
  bgmStyle,
  bgmSeed,
  projectSlug,
  onUpdateConfig,
  onSelectComposition,
  onChangeBgmStyle,
  onChangeBgmSeed,
  onChangeProjectSlug,
  onRefreshWorkspace,
  onCopyText,
  onToast,
}) => {
  const [previewDur, setPreviewDur] = useState(20);
  const [fullDur, setFullDur] = useState(320);
  const [bgmLoading, setBgmLoading] = useState(false);
  const [bgmResult, setBgmResult] = useState<{ url: string; meta: string } | null>(null);
  const [sfxCat, setSfxCat] = useState("all");
  const [sfxSearch, setSfxSearch] = useState("");
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [preflightStatus, setPreflightStatus] = useState("Ready.");
  const [preflightOutput, setPreflightOutput] = useState(
    "Click a preflight button above to inspect live output inside remotion-engine/ or pipeline/."
  );

  const [cliVideo, setCliVideo] = useState("raw-footage/talking_head.mp4");
  const [cliScript, setCliScript] = useState("script/episode_draft.md");
  const [cliRefUrl, setCliRefUrl] = useState("https://www.youtube.com/watch?v=...");
  const [refVoice, setRefVoice] = useState("assets/ref_voice.wav");
  const [activeCliRecipe, setActiveCliRecipe] = useState("puppet-short");

  const activePalette =
    PALETTE_LIST.find((p) => p.id === config.visualSystem.palette) || PALETTE_LIST[0];

  const sfxData = workspaceInfo.sfx?.items?.length
    ? workspaceInfo.sfx
    : { total: FALLBACK_SFX.length, categories: { kit: FALLBACK_SFX.length }, items: FALLBACK_SFX };

  const filteredSfx = useMemo(() => {
    const q = sfxSearch.trim().toLowerCase();
    return sfxData.items.filter((it) => {
      if (sfxCat !== "all" && it.category !== sfxCat) return false;
      if (!q) return true;
      return `${it.name} ${it.category} ${it.note || ""}`.toLowerCase().includes(q);
    });
  }, [sfxData.items, sfxCat, sfxSearch]);

  const togglePlaySfx = (url: string) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (playingUrl === url) {
      setPlayingUrl(null);
      return;
    }
    setPlayingUrl(url);
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.onended = () => setPlayingUrl(null);
    audio.play().catch(() => {
      setPlayingUrl(null);
      onToast('Run via "py -3.14 studio_server.py" to audition local SFX.');
    });
  };

  const generateBgm = async () => {
    setBgmLoading(true);
    try {
      const r = await fetch("/api/bgm/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: bgmStyle,
          duration: previewDur,
          seed: bgmSeed,
        }),
      });
      const res = await r.json();
      if (!r.ok || !res.ok) throw new Error(res.error || "Synthesis failed");
      setBgmResult({
        url: `${res.url}?t=${Date.now()}`,
        meta: `Ready (${res.durationMs}ms · ${(res.bytes / 1024).toFixed(0)} KB): ${res.command}`,
      });
      onRefreshWorkspace();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Start studio_server.py for live BGM synth");
    } finally {
      setBgmLoading(false);
    }
  };

  const runPreflight = async (endpoint: string, label: string) => {
    setPreflightStatus(`Running ${label}...`);
    setPreflightOutput(`Executing ${label}...\n`);
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const res = await r.json();
      if (!r.ok) {
        setPreflightStatus(`${label}: HTTP ${r.status}`);
        setPreflightOutput(res.error || `HTTP ${r.status}`);
        return;
      }
      setPreflightStatus(`${label}: exit=${res.exitCode} (${res.durationMs}ms)`);
      setPreflightOutput(res.output || "(no output)");
    } catch (err) {
      setPreflightStatus("Error connecting to studio_server.py");
      setPreflightOutput(String(err));
    }
  };

  const builtRecipe = useMemo(() => {
    const proj = projectSlug.trim() || "my_studio_episode";
    const comp = activeComposition || "MasterTalkingHead";
    const presetKey = config.audio.deliveryPreset;
    const presetObj = presetKey ? config.audio.deliveryPresets[presetKey] : undefined;
    const lufs = presetObj ? presetObj.targetLufs : config.audio.targetLufs;
    const tp = presetObj ? presetObj.truePeakLimit : config.audio.truePeakLimit;

    if (activeCliRecipe === "puppet-short") {
      return {
        title: `Flat-Vector Puppet Studio (Pure-Code SVG · ${comp})`,
        cmd:
          `py -3.14 pipeline/sync_anubis_short.py\n` +
          `Push-Location remotion-engine\n` +
          `npx.cmd tsc --noEmit\n` +
          `npx.cmd remotion still src/index.ts ${comp} "..\\output\\${proj}\\qa\\still_f45.png" --frame=45 --props="..\\output\\${proj}\\anubis_props.json"\n` +
          `Pop-Location`,
      };
    }
    if (activeCliRecipe === "talking-head") {
      return {
        title: "Unified Talking-Head Master Pipeline (run_pipeline.py)",
        cmd: `py -3.14 pipeline/run_pipeline.py --video "${cliVideo}" --config pipeline_config.json --out output/${proj}`,
      };
    }
    if (activeCliRecipe === "essay-25d") {
      const preStep =
        comp === "SecretWarsPart1" || comp === "SecretWarsPart2"
          ? "py -3.14 pipeline/split_secret_wars_parts.py\n"
          : "";
      return {
        title: `16:9 Essay / Procedural Comic Typecheck, Still QA & Encode (${comp})`,
        cmd: `${preStep}Push-Location remotion-engine\nnpx.cmd tsc --noEmit\nnpx.cmd remotion still src/index.ts ${comp} "..\\output\\${proj}\\qa\\qa_f150.png" --frame=150\nnpx.cmd remotion render src/index.ts ${comp} "..\\output\\${proj}\\${proj}_master.mp4" --codec=h264 --concurrency=4\nPop-Location`,
      };
    }
    if (activeCliRecipe === "hybrid-lore") {
      const isVert =
        comp === "HybridLoreShort" ||
        comp === "LoreFramed16x9Short" ||
        comp === "LoreFullVerticalShort";
      const targetComp =
        comp === "HybridLoreEpisode" || isVert ? comp : "HybridLoreEpisode";
      const profile = isVert ? "9:16" : "16:9";
      const validateLine =
        targetComp === "HybridLoreEpisode" || targetComp === "HybridLoreShort"
          ? `py -3.14 -m pipeline.validate_clips output/${proj}/timeline.json --profile ${profile}\n`
          : "";
      return {
        title: `Track 7 Illustrated Hybrid / Faceless Lore Shorts (${targetComp})`,
        cmd: `${validateLine}Push-Location remotion-engine\nnpx.cmd tsc --noEmit\nnpx.cmd remotion still src/index.ts ${targetComp} "..\\output\\${proj}\\qa\\qa_f45.png" --frame=45\nPop-Location`,
      };
    }
    if (activeCliRecipe === "hybrid-cutout") {
      return {
        title: "Hybrid 2.5D Illustrated Cutout Prep (cutout_doom_art.py)",
        cmd: `py -3.14 pipeline/cutout_doom_art.py\nPush-Location remotion-engine\nnpx.cmd remotion still src/index.ts DoomPoc10s "..\\output\\${proj}\\qa\\poc_still.png" --frame=120\nPop-Location`,
      };
    }
    if (activeCliRecipe === "bgm-audio") {
      const presetArg = presetKey
        ? ` --delivery-preset ${presetKey}`
        : ` --target-lufs ${lufs} --true-peak ${tp}`;
      return {
        title: `Offline Anidoodle BGM (${bgmStyle}) + 4-Stem Audio Mastering (${lufs} LUFS)`,
        cmd: `node remotion-engine/render_anidoodle_bgm.mjs --style ${bgmStyle} --duration ${fullDur} --seed ${bgmSeed} --out output/${proj}/bgm.wav\npy -3.14 pipeline/audio_master.py --video output/${proj}/video_remotion_raw.mp4 --music output/${proj}/bgm.wav --out output/${proj}/${proj}_master.mp4${presetArg}`,
      };
    }
    if (activeCliRecipe === "tts-voiceover") {
      return {
        title: "Script Prep (viral-radar) + Local Unlimited IndexTTS-2.5 Synthesis",
        cmd: `py -3.14 pipeline/prep_voiceover.py --script "${cliScript}"\npy -3.14 pipeline/local_tts.py --script "${cliScript}" --voice "${refVoice}" --out assets/voiceover_${proj}`,
      };
    }
    if (activeCliRecipe === "copy-style") {
      return {
        title: "Reference Video Study & Remotion Config Emitter (copy_style.mjs)",
        cmd: `node pipeline/copy_style.mjs init ${proj}_style\nPush-Location output/styles/${proj}_style\nnode ../../../pipeline/copy_style.mjs reference "${cliRefUrl}" --seconds 60\nnode ../../../pipeline/copy_style.mjs cuts\nnode ../../../pipeline/copy_style.mjs sheet\nnode ../../../pipeline/copy_style.mjs colors\nnode ../../../pipeline/copy_style.mjs review\nnode ../../../pipeline/copy_style.mjs emit-config --preset ${config.visualSystem.editorialPreset} --palette ${config.visualSystem.palette}\nPop-Location`,
      };
    }
    return {
      title: "Analytical Review, Huashu Film Gate QA & Remotion Studio GUI (Port 3005)",
      cmd: `py -3.14 pipeline/review_video.py --video "output/${proj}/${proj}_master.mp4" --out "output/${proj}/review.json"\npy -3.14 pipeline/quality_gate.py --video "output/${proj}/${proj}_master.mp4" --config pipeline_config.json --out "output/${proj}"\nPush-Location remotion-engine; npx.cmd remotion studio src/index.ts --port=3005; Pop-Location`,
    };
  }, [activeCliRecipe, activeComposition, bgmSeed, bgmStyle, cliRefUrl, cliScript, cliVideo, config, fullDur, projectSlug, refVoice]);

  if (section === "visual") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="panel">
          <div className="section-head">
            <h2>1. Project Aspect, FPS &amp; Talking-Head Pipeline Controls</h2>
            <span>Synced into pipeline_config.json</span>
          </div>
          <div className="control-row">
            <div className="field">
              <label htmlFor="inp-config-name">Stack Profile Name</label>
              <input
                id="inp-config-name"
                type="text"
                value={config.name}
                onChange={(e) => onUpdateConfig((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="field" style={{ maxWidth: 160 }}>
              <label htmlFor="sel-aspect">Aspect Ratio</label>
              <select
                id="sel-aspect"
                value={config.project.aspect}
                onChange={(e) => {
                  const asp = e.target.value as "9:16" | "16:9" | "1:1";
                  const dims = asp === "16:9" ? [1920, 1080] : asp === "1:1" ? [1080, 1080] : [1080, 1920];
                  onUpdateConfig((p) => ({
                    ...p,
                    project: { ...p.project, aspect: asp, width: dims[0], height: dims[1] },
                  }));
                }}
              >
                <option value="9:16">9:16 (1080x1920)</option>
                <option value="16:9">16:9 (1920x1080)</option>
                <option value="1:1">1:1 (1080x1080)</option>
              </select>
            </div>
            <div className="field" style={{ maxWidth: 140 }}>
              <label htmlFor="sel-fps">FPS</label>
              <select
                id="sel-fps"
                value={config.project.fps}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    project: { ...p.project, fps: Number(e.target.value) },
                  }))
                }
              >
                <option value={30}>30 fps</option>
                <option value={24}>24 fps</option>
                <option value={60}>60 fps</option>
              </select>
            </div>
            <div className="field" style={{ maxWidth: 180 }}>
              <label htmlFor="sel-whisper">Whisper Model (CPU int8)</label>
              <select
                id="sel-whisper"
                value={config.talkingHead.whisperModel}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    talkingHead: { ...p.talkingHead, whisperModel: e.target.value },
                  }))
                }
              >
                <option value="base.en">base.en</option>
                <option value="small.en">small.en</option>
                <option value="tiny.en">tiny.en</option>
              </select>
            </div>
            <div className="field" style={{ maxWidth: 150 }}>
              <label htmlFor="inp-ema">EMA Smoothing</label>
              <input
                id="inp-ema"
                type="number"
                step={0.02}
                min={0.05}
                max={0.6}
                value={config.talkingHead.smoothEma}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    talkingHead: { ...p.talkingHead, smoothEma: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </div>
          <div className="toggle-row">
            <label>
              <input
                type="checkbox"
                checked={config.talkingHead.depthCutout}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    talkingHead: { ...p.talkingHead, depthCutout: e.target.checked },
                  }))
                }
              />
              2.5D Behind-Speaker GrabCut Alpha Matte (`speaker_alpha.mov`)
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.motionAndArt.enableGsapScrub}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    motionAndArt: { ...p.motionAndArt, enableGsapScrub: e.target.checked },
                  }))
                }
              />
              Deterministic GSAP Scrubbing
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.visualSystem.useFilmGrain}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    visualSystem: { ...p.visualSystem, useFilmGrain: e.target.checked },
                  }))
                }
              />
              Film Grain Texture
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.visualSystem.antiSlopGuard}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    visualSystem: { ...p.visualSystem, antiSlopGuard: e.target.checked },
                  }))
                }
              />
              Anti-Slop Hue Guard
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.qualityGate.enabled}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    qualityGate: { ...p.qualityGate, enabled: e.target.checked },
                  }))
                }
              />
              Huashu Film Gate Enabled
            </label>
          </div>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>2. Editorial Visual Systems (remotion-engine/src/editorial/)</h2>
            <span>Agency Reels &amp; callout typography presets</span>
          </div>
          <div className="grid-3">
            {EDITORIAL_PRESETS.map((ep) => (
              <div
                key={ep.id}
                className={`select-card ${config.visualSystem.editorialPreset === ep.id ? "selected" : ""}`}
                onClick={() =>
                  onUpdateConfig((p) => ({
                    ...p,
                    visualSystem: { ...p.visualSystem, editorialPreset: ep.id },
                  }))
                }
              >
                <div className="comp-head">
                  <strong>{ep.name}</strong>
                  <span className="pill">{ep.ref}</span>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  <span className="pill" style={{ background: ep.bg, color: ep.fg }}>{ep.bg}</span>
                  <span className="pill" style={{ background: ep.accent, color: "#111" }}>{ep.accent}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--sub)" }}>{ep.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>3. Matte Anti-Slop Palettes (8 Palettes)</h2>
            <span>Active: {activePalette.name} ({activePalette.colors.join(" · ")})</span>
          </div>
          <div className="grid-4">
            {PALETTE_LIST.map((pal) => (
              <div
                key={pal.id}
                className={`select-card ${config.visualSystem.palette === pal.id ? "selected" : ""}`}
                onClick={() =>
                  onUpdateConfig((p) => ({
                    ...p,
                    visualSystem: { ...p.visualSystem, palette: pal.id },
                  }))
                }
              >
                <div className="pal-swatches">
                  {pal.colors.map((hex) => (
                    <div key={hex} style={{ background: hex }} title={hex} />
                  ))}
                </div>
                <div className="comp-head">
                  <strong>{pal.name}</strong>
                  <span className="pill">{pal.ref}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>4. Anidoodle Procedural Canvases, Captions &amp; Film Gate Thresholds</h2>
            <span>huashu_film_gate.py enforcement</span>
          </div>
          <div className="grid-3">
            {PROCEDURAL_LIST.map((pr) => (
              <div
                key={pr.id}
                className={`select-card ${config.motionAndArt.proceduralEngine === pr.id ? "selected" : ""}`}
                onClick={() =>
                  onUpdateConfig((p) => ({
                    ...p,
                    motionAndArt: { ...p.motionAndArt, proceduralEngine: pr.id },
                  }))
                }
              >
                <div className="comp-head">
                  <strong>{pr.name}</strong>
                  <span className="pill">{pr.tag}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--sub)" }}>{pr.desc}</div>
              </div>
            ))}
          </div>
          <div className="grid-4">
            {CAPTION_LIST.map((cap) => (
              <div
                key={cap.id}
                className={`select-card ${config.captions.style === cap.id ? "selected" : ""}`}
                onClick={() =>
                  onUpdateConfig((p) => ({
                    ...p,
                    captions: { ...p.captions, style: cap.id },
                  }))
                }
              >
                <div className="comp-head">
                  <strong>{cap.name}</strong>
                  <span className="pill">{cap.tag}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--sub)" }}>{cap.desc}</div>
              </div>
            ))}
          </div>
          <div className="control-row">
            <div className="field" style={{ maxWidth: 160 }}>
              <label htmlFor="sel-cap-pos">Caption Zone</label>
              <select
                id="sel-cap-pos"
                value={config.captions.position}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    captions: { ...p.captions, position: e.target.value },
                  }))
                }
              >
                <option value="lower-third">lower-third</option>
                <option value="top-banner">top-banner</option>
                <option value="center-low">center-low</option>
              </select>
            </div>
            <div className="field" style={{ maxWidth: 150 }}>
              <label htmlFor="inp-cap-accent">Caption Accent</label>
              <input
                id="inp-cap-accent"
                type="text"
                value={config.captions.accentColor}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    captions: { ...p.captions, accentColor: e.target.value },
                  }))
                }
              />
            </div>
            <div className="field" style={{ maxWidth: 170 }}>
              <label htmlFor="inp-gate-motion">Min Fast Motion Ratio</label>
              <input
                id="inp-gate-motion"
                type="number"
                step={0.005}
                min={0.01}
                max={0.25}
                value={config.qualityGate.minFastMotionRatio}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    qualityGate: { ...p.qualityGate, minFastMotionRatio: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="field" style={{ maxWidth: 160 }}>
              <label htmlFor="inp-gate-blank">Max Blank Run (s)</label>
              <input
                id="inp-gate-blank"
                type="number"
                step={0.05}
                min={0.1}
                max={5}
                value={config.qualityGate.maxBlankRunSec}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    qualityGate: { ...p.qualityGate, maxBlankRunSec: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="field" style={{ maxWidth: 170 }}>
              <label htmlFor="inp-gate-slop">Max Purple Slop Share</label>
              <input
                id="inp-gate-slop"
                type="number"
                step={0.05}
                min={0.05}
                max={0.8}
                value={config.qualityGate.maxSlopBluePurpleShare}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    qualityGate: { ...p.qualityGate, maxSlopBluePurpleShare: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section === "audio") {
    const presetVal =
      config.audio.deliveryPreset && config.audio.deliveryPresets[config.audio.deliveryPreset]
        ? config.audio.deliveryPreset
        : "custom";

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="panel">
          <div className="section-head">
            <h2>1. Offline Anidoodle BGM Synthesizer (render_anidoodle_bgm.mjs)</h2>
            <span>Zero-API 48 kHz stereo PCM score</span>
          </div>
          <div className="grid-4">
            {BGM_STYLES.map((b) => (
              <div
                key={b.id}
                className={`select-card ${bgmStyle === b.id ? "selected" : ""}`}
                onClick={() => onChangeBgmStyle(b.id)}
              >
                <div className="comp-head">
                  <strong>{b.name}</strong>
                  <span className="pill">{b.tag}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--sub)" }}>{b.desc}</div>
              </div>
            ))}
          </div>
          <div className="control-row">
            <div className="field" style={{ maxWidth: 150 }}>
              <label htmlFor="inp-bgm-seed">Seed</label>
              <input
                id="inp-bgm-seed"
                type="number"
                value={bgmSeed}
                onChange={(e) => onChangeBgmSeed(Number(e.target.value))}
              />
            </div>
            <div className="field" style={{ maxWidth: 180 }}>
              <label htmlFor="inp-bgm-preview-dur">Audition Length (10–60s)</label>
              <input
                id="inp-bgm-preview-dur"
                type="number"
                min={10}
                max={60}
                value={previewDur}
                onChange={(e) => setPreviewDur(Number(e.target.value))}
              />
            </div>
            <div className="field" style={{ maxWidth: 180 }}>
              <label htmlFor="inp-bgm-full-dur">Full Video Duration (s)</label>
              <input
                id="inp-bgm-full-dur"
                type="number"
                min={15}
                max={3600}
                value={fullDur}
                onChange={(e) => setFullDur(Number(e.target.value))}
              />
            </div>
            <button
              type="button"
              className="btn btn-primary"
              disabled={bgmLoading}
              onClick={generateBgm}
            >
              {bgmLoading ? "Synthesizing 48 kHz WAV..." : "Synthesize & Audition WAV"}
            </button>
          </div>
          {bgmResult && (
            <div className="meta-chip">
              <div className="meta-chip-val" style={{ marginBottom: 8 }}>{bgmResult.meta}</div>
              <audio src={bgmResult.url} controls style={{ width: "100%", height: 34 }} />
            </div>
          )}
          {workspaceInfo.bgmPreviews?.length > 0 && (
            <div className="mono" style={{ fontSize: 11.5, color: "var(--sub)" }}>
              Recent studio previews:{" "}
              {workspaceInfo.bgmPreviews.slice(0, 4).map((p) => (
                <a
                  key={p.url}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--cobalt)", marginRight: 10 }}
                >
                  {p.name}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>2. 4-Stem Cinema Audio Mastering (pipeline/audio_master.py)</h2>
            <span>75 Hz HPF · SciPy STFT Vocal-Pocket EQ · EBU R128</span>
          </div>
          <div className="toggle-row">
            <label>
              <input
                type="checkbox"
                checked={config.audio.enableSfx}
                onChange={(e) =>
                  onUpdateConfig((p) => ({ ...p, audio: { ...p.audio, enableSfx: e.target.checked } }))
                }
              />
              Auto-Place CC0 / Cinematic SFX on Cues
            </label>
            <label>
              <input
                type="checkbox"
                checked={config.audio.beatSync}
                onChange={(e) =>
                  onUpdateConfig((p) => ({ ...p, audio: { ...p.audio, beatSync: e.target.checked } }))
                }
              />
              SciPy Sub-120 Hz Kick Beat Alignment
            </label>
          </div>
          <div className="control-row">
            <div className="field">
              <label htmlFor="sel-lufs-preset">Delivery Preset</label>
              <select
                id="sel-lufs-preset"
                value={presetVal}
                onChange={(e) => {
                  const val = e.target.value;
                  onUpdateConfig((p) => {
                    if (val === "custom") return { ...p, audio: { ...p.audio, deliveryPreset: null } };
                    const targets = p.audio.deliveryPresets[val];
                    return {
                      ...p,
                      audio: {
                        ...p.audio,
                        deliveryPreset: val,
                        targetLufs: targets ? targets.targetLufs : p.audio.targetLufs,
                        truePeakLimit: targets ? targets.truePeakLimit : p.audio.truePeakLimit,
                      },
                    };
                  });
                }}
              >
                <option value="reels_shortform">reels_shortform (-14.0 LUFS / -1.0 dBTP)</option>
                <option value="youtube_longform">youtube_longform (-14.0 LUFS / -1.0 dBTP)</option>
                <option value="broadcast_safe">broadcast_safe (-16.0 LUFS / -2.0 dBTP)</option>
                <option value="custom">Custom (deliveryPreset: null)</option>
              </select>
            </div>
            <div className="field" style={{ maxWidth: 160 }}>
              <label htmlFor="sel-sfx-kit">SFX Kit</label>
              <select
                id="sel-sfx-kit"
                value={config.audio.sfxKit}
                onChange={(e) =>
                  onUpdateConfig((p) => ({ ...p, audio: { ...p.audio, sfxKit: e.target.value } }))
                }
              >
                {["kit", "bundled", "cinematic", "impact", "transition", "ui-blip"].map((k) => (
                  <option key={k} value={k}>{k}</option>
                ))}
              </select>
            </div>
            <div className="field" style={{ maxWidth: 140 }}>
              <label htmlFor="inp-target-lufs">Target LUFS</label>
              <input
                id="inp-target-lufs"
                type="number"
                step={0.5}
                min={-24}
                max={-9}
                value={config.audio.targetLufs}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    audio: { ...p.audio, deliveryPreset: null, targetLufs: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="field" style={{ maxWidth: 140 }}>
              <label htmlFor="inp-true-peak">True Peak (dBTP)</label>
              <input
                id="inp-true-peak"
                type="number"
                step={0.5}
                min={-6}
                max={0}
                value={config.audio.truePeakLimit}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    audio: { ...p.audio, deliveryPreset: null, truePeakLimit: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="field" style={{ maxWidth: 140 }}>
              <label htmlFor="inp-music-duck">Music Duck (dB)</label>
              <input
                id="inp-music-duck"
                type="number"
                step={1}
                min={-30}
                max={0}
                value={config.audio.musicDuckDb}
                onChange={(e) =>
                  onUpdateConfig((p) => ({
                    ...p,
                    audio: { ...p.audio, musicDuckDb: Number(e.target.value) },
                  }))
                }
              />
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>3. Categorized CC0 &amp; Procedural Foley Bank ({sfxData.total} SFX)</h2>
            <span>pipeline/sfx/manifest.json</span>
          </div>
          <div className="filter-bar">
            {["all", ...Object.keys(sfxData.categories || {}).sort()].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-filter ${sfxCat === cat ? "active" : ""}`}
                onClick={() => setSfxCat(cat)}
              >
                {cat} ({cat === "all" ? sfxData.total : sfxData.categories[cat]})
              </button>
            ))}
          </div>
          <div className="control-row">
            <div className="field" style={{ maxWidth: 340 }}>
              <input
                type="text"
                placeholder="Search SFX by name, category, or note..."
                value={sfxSearch}
                onChange={(e) => setSfxSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current = null;
                }
                setPlayingUrl(null);
              }}
            >
              Stop Audio
            </button>
          </div>
          <div className="sfx-grid">
            {filteredSfx.map((s) => {
              const isPlaying = playingUrl === s.url;
              return (
                <div
                  key={s.url}
                  className={`sfx-btn ${isPlaying ? "playing" : ""}`}
                  onClick={() => togglePlaySfx(s.url)}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 12.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {s.name}
                    </div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--sub)" }}>
                      {s.category} · {s.duration_s ? `${s.duration_s}s` : "stem"}
                    </div>
                  </div>
                  <button type="button" className="btn btn-sm">
                    {isPlaying ? "Stop" : "Play"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (section === "explorer") {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div className="panel">
          <div className="section-head">
            <h2>1. All Registered Remotion Compositions ({allCompositions.length})</h2>
            <span>Scanned live from remotion-engine/src/Root.tsx</span>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table className="studio-table">
              <thead>
                <tr>
                  <th>Composition ID</th>
                  <th>Sector</th>
                  <th>Style Window</th>
                  <th>Resolution</th>
                  <th>FPS</th>
                  <th>Frames</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allCompositions.map((c) => (
                  <tr key={c.id}>
                    <td className="mono" style={{ fontWeight: 700 }}>{c.id}</td>
                    <td>
                      <span className={`pill ${c.sector === "talking-head" ? "cobalt" : "emerald"}`}>
                        {c.sector === "talking-head" ? "Agency Talking-Head" : "Faceless Animation"}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 11 }}>{c.styleWindowId || "—"}</td>
                    <td className="mono">{String(c.width)}x{String(c.height)}</td>
                    <td className="mono">{String(c.fps)}</td>
                    <td className="mono">{String(c.durationInFrames)}</td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button
                        type="button"
                        className={`btn btn-sm ${activeComposition === c.id ? "btn-emerald" : "btn-primary"}`}
                        onClick={() => onSelectComposition(c.id)}
                      >
                        {activeComposition === c.id ? "Active" : "Use Target"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() =>
                          onCopyText(
                            `Push-Location remotion-engine; npx.cmd remotion render src/index.ts ${c.id} "..\\output\\${c.projectSlug || projectSlug}\\${c.id}.mp4" --codec=h264 --concurrency=4; Pop-Location`,
                            `${c.id} render CLI`
                          )
                        }
                      >
                        Copy Render CLI
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="section-head">
            <h2>2. Installed Workspace Skills ({workspaceInfo.skills.length})</h2>
            <span>Scanned from skill/**/SKILL.md (mirrored with .agents/skills/)</span>
          </div>
          <div className="grid-3">
            {workspaceInfo.skills.map((s) => (
              <div key={s.path} className="select-card" style={{ cursor: "default" }}>
                <div className="comp-head">
                  <strong className="mono">{s.name}</strong>
                  <span className={`pill ${s.mirrorInSync ? "emerald" : ""}`}>
                    {s.mirrorInSync ? "Parity 100%" : `${s.lines} lines`}
                  </span>
                </div>
                <div className="mono" style={{ fontSize: 10.5, color: "var(--cobalt)" }}>{s.path}</div>
                <div style={{ fontSize: 12, color: "var(--sub)" }}>{s.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const env = workspaceInfo.environment;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div className="panel">
        <div className="section-head">
          <h2>1. Local Environment &amp; Safe Preflight Diagnostics</h2>
          <span>Zero video/PNG renders · Loopback-hardened subprocess checks</span>
        </div>
        {env && (
          <div className="grid-3">
            {[
              { label: "Python Runtime", val: env.pythonVersion, ok: true },
              { label: "Node.js & node_modules", val: env.nodeFound && env.remotionNodeModules ? "Ready" : "Check Install", ok: env.nodeFound && env.remotionNodeModules },
              { label: "FFmpeg & FFprobe", val: env.ffmpegFound ? "On PATH" : "Missing", ok: env.ffmpegFound },
              { label: "Anidoodle BGM Engine", val: env.anidoodleBgmReady ? "Ready" : "Missing", ok: env.anidoodleBgmReady },
              { label: "IndexTTS-2.5 Folder", val: env.indexTtsAvailable ? env.indexTtsPath : "Optional (Not Found)", ok: env.indexTtsAvailable },
              { label: "Viral Radar Hooks", val: env.viralRadarAvailable ? env.viralRadarPath : "Optional (Not Found)", ok: env.viralRadarAvailable },
            ].map((it) => (
              <div key={it.label} className="meta-chip">
                <div className="comp-head" style={{ marginBottom: 4 }}>
                  <strong style={{ fontSize: 12.5 }}>{it.label}</strong>
                  <span className={`pill ${it.ok ? "emerald" : "warn"}`}>{it.ok ? "OK" : "INFO"}</span>
                </div>
                <div className="meta-chip-val">{it.val}</div>
              </div>
            ))}
          </div>
        )}
        <div className="control-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => runPreflight("/api/preflight/tsc", "tsc --noEmit")}
          >
            Run TypeScript Check (npx.cmd tsc --noEmit)
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => runPreflight("/api/preflight/tools", "copy_style.mjs check")}
          >
            Run Toolchain Check (copy_style.mjs check)
          </button>
          <span className="mono" style={{ fontSize: 11.5, color: "var(--sub)" }}>{preflightStatus}</span>
        </div>
        <pre className="cli-box">{preflightOutput}</pre>
      </div>

      <div className="panel">
        <div className="section-head">
          <h2>2. Multi-Workflow PowerShell CLI Generator</h2>
          <span>Hydrated from active Mode, Palette, BGM Style, Composition &amp; Loudness</span>
        </div>
        <div className="control-row">
          <div className="field">
            <label htmlFor="inp-cli-proj">Project Slug</label>
            <input id="inp-cli-proj" type="text" value={projectSlug} onChange={(e) => onChangeProjectSlug(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="inp-cli-video">Source Video</label>
            <input id="inp-cli-video" type="text" value={cliVideo} onChange={(e) => setCliVideo(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="inp-cli-script">Script / VO File</label>
            <input id="inp-cli-script" type="text" value={cliScript} onChange={(e) => setCliScript(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="inp-cli-refurl">Reference URL</label>
            <input id="inp-cli-refurl" type="text" value={cliRefUrl} onChange={(e) => setCliRefUrl(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="inp-ref-voice">Reference Voice</label>
            <input id="inp-ref-voice" type="text" value={refVoice} onChange={(e) => setRefVoice(e.target.value)} />
          </div>
        </div>
        <div className="filter-bar">
          {CLI_RECIPES.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`pill-filter ${activeCliRecipe === r.id ? "active" : ""}`}
              onClick={() => setActiveCliRecipe(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="comp-head">
          <span className="mono" style={{ fontSize: 12, color: "var(--sub)" }}>{builtRecipe.title}</span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onCopyText(builtRecipe.cmd, builtRecipe.title)}
          >
            Copy Full Command Block
          </button>
        </div>
        <pre className="cli-box">{builtRecipe.cmd}</pre>
      </div>
    </div>
  );
};
