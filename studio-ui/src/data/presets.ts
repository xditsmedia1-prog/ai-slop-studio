import type {
  CompositionInfo,
  PipelineConfig,
  SfxItem,
  StyleWindowId,
  StyleWindowSpec,
} from "../types";

export const DEFAULT_STYLE_WINDOWS: StyleWindowSpec[] = [
  {
    id: "refined-comic-noir",
    sector: "faceless",
    sectorLabel: "Sector 1 · 100% Faceless Full-Screen Animation",
    title: "Refined Comic-Noir v2.0",
    badge: "TRACK 1 · PURE-CODE SVG + IK",
    summary:
      "Serious movie/lore Reels powered by noirMotionV2, noirShotKit (2-bone IK, 9-shape visemes, <=2f impact flash, diagonal splits, 3-plane parallax), and NoirAnatomyKit chiaroscuro close-ups.",
    boundaryWarning:
      "100% faceless pure-code SVG Track 1 ONLY. Zero external PNGs, zero talking heads, zero 50/50 splits, zero O_O eyes.",
    skillName: "refined-comic-noir",
    skillPath: ".agents/skills/refined-comic-noir/SKILL.md",
    skillMirrorPath: "skill/refined-comic-noir/SKILL.md",
    canonicalAudioDir: "remotion-engine/public/audio/<project>/",
    canonicalAssetsDir: "remotion-engine/src/explainer25d/puppets/",
    canonicalOutputDir: "output/<project>/",
    compositionIds: [
      "DoomsdaySecretsVerticalShort",
      "DoomsdaySecretsThumb",
      "DoomsdaySecretsCoverVertical",
      "IronManStarkSolutionsVerticalShort",
      "IronManStarkSolutionsThumb",
      "IronManStarkSolutionsCoverVertical",
    ],
    defaultComposition: "IronManStarkSolutionsVerticalShort",
    defaultProjectSlug: "doomsday_short_2",
  },
  {
    id: "flat-vector-puppet-studio",
    sector: "faceless",
    sectorLabel: "Sector 1 · 100% Faceless Full-Screen Animation",
    title: "Flat-Vector Puppet Studio",
    badge: "PURE-CODE SVG · JOINT RIGS",
    summary:
      "Articulated SVG puppet performances with variable-weight warm ink (#241726), lowered horizons (72–76%), continuous computeShotCamera drift, and Faster-Whisper kinetic captions.",
    boundaryWarning:
      "100% faceless pure-code SVG ONLY. Zero external PNGs, zero talking heads, zero 50/50 split panels.",
    skillName: "flat-vector-puppet-studio",
    skillPath: ".agents/skills/flat-vector-puppet-studio/SKILL.md",
    skillMirrorPath: "skill/flat-vector-puppet-studio/SKILL.md",
    canonicalAudioDir: "remotion-engine/public/audio/<project>/",
    canonicalAssetsDir: "remotion-engine/src/explainer25d/puppets/",
    canonicalOutputDir: "output/<project>/",
    compositionIds: [
      "AnubisVerticalShort",
      "BlackHoleVerticalShort",
      "BlackHoleThumb",
      "BlackHoleCoverVertical",
      "BattleworldVerticalShort",
      "BattleworldThumb",
      "BattleworldCoverVertical",
      "DecemberSkyVerticalShort",
      "DecemberSkyThumb",
      "DecemberSkyCoverVertical",
      "InternetShutdownVerticalShort",
      "InternetShutdownThumb",
      "InternetShutdownCoverVertical",
      "SecretWarsPart2Puppets",
      "SecretWarsPart2Thumb",
    ],
    defaultComposition: "AnubisVerticalShort",
    defaultProjectSlug: "anubis_short",
  },
  {
    id: "procedural-comic-25d",
    sector: "faceless",
    sectorLabel: "Sector 1 · 100% Faceless Full-Screen Animation",
    title: "Procedural Comic 2.5D",
    badge: "STAGE25DPRO · SECRET WARS + DOOM",
    summary:
      "Cel-shaded graphic-novel documentaries and full-screen Shorts funnels powered by Stage25DPro 4-plane parallax, @remotion/noise storms, @remotion/paths fractures, and Cinema 3D.",
    boundaryWarning:
      "100% faceless full-screen animation ONLY. Never render flat-black blob silhouettes or 50/50 talking-head splits.",
    skillName: "cinematic-motion-bg",
    skillPath: "skill/cinematic-motion-bg/SKILL.md",
    skillMirrorPath: ".agents/skills/remotion-25d-video-essay/SKILL.md",
    canonicalAudioDir: "remotion-engine/public/audio/<project>/",
    canonicalAssetsDir: "remotion-engine/src/explainer25d/procedural/",
    canonicalOutputDir: "output/<project>/",
    compositionIds: [
      "SecretWarsEssay",
      "SecretWarsPart1",
      "SecretWarsPart2",
      "LoreFullVerticalShort",
      "LoreFramed16x9Short",
      "Doom25DEssayV2",
      "Doom25DEssay",
      "Doom25DProof",
      "DoomPoc10s",
      "DoomCollectorEssay",
    ],
    defaultComposition: "SecretWarsPart1",
    defaultProjectSlug: "secret_wars",
  },
  {
    id: "track7-flat-vector-hybrid",
    sector: "faceless",
    sectorLabel: "Sector 1 · 100% Faceless Full-Screen Animation",
    title: "Track 7 Flat-Vector Hybrid",
    badge: "TIER 2 · ROVER HYBRID",
    summary:
      "Opt-in Tier 2 hybrid staging combining bright illustrated still plates, ffprobe-validated video shots (validate_clips.py), 3-scale camera staging, and CurvedCalloutLabel arrows.",
    boundaryWarning:
      "100% faceless full-screen Track 7 ONLY (16:9 & 9:16). Zero talking heads, zero 50/50 splits; inspect 320x180 thumbnail legibility before encode.",
    skillName: "rover-hybrid-25d",
    skillPath: ".agents/skills/rover-hybrid-25d/SKILL.md",
    skillMirrorPath: "skill/rover-hybrid-25d/SKILL.md",
    canonicalAudioDir: "remotion-engine/public/audio/<project>/",
    canonicalAssetsDir: "remotion-engine/public/assets/<project>/",
    canonicalOutputDir: "output/<project>/",
    compositionIds: ["HybridLoreEpisode", "HybridLoreShort"],
    defaultComposition: "HybridLoreEpisode",
    defaultProjectSlug: "hybrid_lore",
  },
  {
    id: "agency-talking-head",
    sector: "talking-head",
    sectorLabel: "Sector 2 · Agency Talking-Head Reels (Strictly Isolated)",
    title: "Agency Talking-Head Reels",
    badge: "YUNET EMA · EDITORIAL 9:16",
    summary:
      "Daily agency talking-head Reels pipeline with OpenCV YuNet face tracking, GrabCut 2.5D speaker alpha mattes, Frame-0 HookSlam, 2-line split_5050 panels, and Anidoodle canvases.",
    boundaryWarning:
      "STRICTLY ISOLATED from animated lore tracks. Never mix SecretWars, Puppet Studio, or Rover Explains animations into split_5050 talking-head panels.",
    skillName: "daily-reel-pipeline",
    skillPath: ".agents/skills/daily-reel-pipeline/SKILL.md",
    skillMirrorPath: "skill/daily-reel-pipeline/SKILL.md",
    canonicalAudioDir: "remotion-engine/public/audio/<project>/",
    canonicalAssetsDir: "remotion-engine/public/assets/<project>/",
    canonicalOutputDir: "output/<project>/",
    compositionIds: ["MasterTalkingHead", "StyleShowcase"],
    defaultComposition: "MasterTalkingHead",
    defaultProjectSlug: "test_reel",
  },
];

export const DEFAULT_COMPOSITIONS: CompositionInfo[] = [
  { id: "DoomsdaySecretsVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1210, durationSeconds: 40.3, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "9:16", projectSlug: "doomsday_short" },
  { id: "DoomsdaySecretsThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "16:9", projectSlug: "doomsday_short" },
  { id: "DoomsdaySecretsCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "9:16", projectSlug: "doomsday_short" },
  { id: "IronManStarkSolutionsVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1178, durationSeconds: 39.3, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "9:16", projectSlug: "doomsday_short_2" },
  { id: "IronManStarkSolutionsThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "16:9", projectSlug: "doomsday_short_2" },
  { id: "IronManStarkSolutionsCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "refined-comic-noir", sector: "faceless", aspectRatio: "9:16", projectSlug: "doomsday_short_2" },
  { id: "AnubisVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1275, durationSeconds: 42.5, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "anubis_short" },
  { id: "BlackHoleVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1624, durationSeconds: 54.1, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "black_hole_short" },
  { id: "BlackHoleThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "black_hole_short" },
  { id: "BlackHoleCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "black_hole_short" },
  { id: "BattleworldVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1518, durationSeconds: 50.6, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "battleworld_short" },
  { id: "BattleworldThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "battleworld_short" },
  { id: "BattleworldCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "battleworld_short" },
  { id: "DecemberSkyVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1556, durationSeconds: 51.9, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "december_sky_short" },
  { id: "DecemberSkyThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "december_sky_short" },
  { id: "DecemberSkyCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "december_sky_short" },
  { id: "InternetShutdownVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1588, durationSeconds: 52.9, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "internet_shutdown_short" },
  { id: "InternetShutdownThumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "internet_shutdown_short" },
  { id: "InternetShutdownCoverVertical", width: 1080, height: 1920, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: true, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "9:16", projectSlug: "internet_shutdown_short" },
  { id: "SecretWarsPart2Puppets", width: 1920, height: 1080, fps: 30, durationInFrames: 17760, durationSeconds: 592.0, dynamicMetadata: false, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "secret_wars_part2_puppets" },
  { id: "SecretWarsPart2Thumb", width: 1920, height: 1080, fps: 30, durationInFrames: 1, durationSeconds: 0.0, dynamicMetadata: false, styleWindowId: "flat-vector-puppet-studio", sector: "faceless", aspectRatio: "16:9", projectSlug: "secret_wars_part2_puppets" },
  { id: "SecretWarsPart1", width: 1920, height: 1080, fps: 30, durationInFrames: 23360, durationSeconds: 778.7, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "secret_wars" },
  { id: "SecretWarsPart2", width: 1920, height: 1080, fps: 30, durationInFrames: 17760, durationSeconds: 592.0, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "secret_wars" },
  { id: "SecretWarsEssay", width: 1920, height: 1080, fps: 30, durationInFrames: 41472, durationSeconds: 1382.4, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "secret_wars" },
  { id: "LoreFramed16x9Short", width: 1080, height: 1920, fps: 30, durationInFrames: 1200, durationSeconds: 40.0, dynamicMetadata: true, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "9:16", projectSlug: "secret_wars" },
  { id: "LoreFullVerticalShort", width: 1080, height: 1920, fps: 30, durationInFrames: 1200, durationSeconds: 40.0, dynamicMetadata: true, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "9:16", projectSlug: "secret_wars" },
  { id: "Doom25DEssayV2", width: 1920, height: 1080, fps: 30, durationInFrames: 9704, durationSeconds: 323.5, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "doom_collector_v2" },
  { id: "Doom25DEssay", width: 1920, height: 1080, fps: 30, durationInFrames: 12468, durationSeconds: 415.6, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "doom_collector" },
  { id: "Doom25DProof", width: 1920, height: 1080, fps: 30, durationInFrames: 450, durationSeconds: 15.0, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "doom_collector" },
  { id: "DoomPoc10s", width: 1920, height: 1080, fps: 30, durationInFrames: 320, durationSeconds: 10.7, dynamicMetadata: false, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "doom_collector_v2" },
  { id: "DoomCollectorEssay", width: 1920, height: 1080, fps: 30, durationInFrames: 300, durationSeconds: 10.0, dynamicMetadata: true, styleWindowId: "procedural-comic-25d", sector: "faceless", aspectRatio: "16:9", projectSlug: "doom_collector" },
  { id: "HybridLoreEpisode", width: 1920, height: 1080, fps: 30, durationInFrames: 480, durationSeconds: 16.0, dynamicMetadata: true, styleWindowId: "track7-flat-vector-hybrid", sector: "faceless", aspectRatio: "16:9", projectSlug: "hybrid_lore" },
  { id: "HybridLoreShort", width: 1080, height: 1920, fps: 30, durationInFrames: 540, durationSeconds: 18.0, dynamicMetadata: true, styleWindowId: "track7-flat-vector-hybrid", sector: "faceless", aspectRatio: "9:16", projectSlug: "hybrid_lore" },
  { id: "MasterTalkingHead", width: 1080, height: 1920, fps: 30, durationInFrames: 240, durationSeconds: 8.0, dynamicMetadata: true, styleWindowId: "agency-talking-head", sector: "talking-head", aspectRatio: "9:16", projectSlug: "test_reel" },
  { id: "StyleShowcase", width: 1920, height: 1600, fps: 30, durationInFrames: 90, durationSeconds: 3.0, dynamicMetadata: false, styleWindowId: "agency-talking-head", sector: "talking-head", aspectRatio: "6:5", projectSlug: "showcase_preview" },
];

export const EDITORIAL_PRESETS = [
  { id: "agency-paper", name: "Agency Paper Ink", ref: "Ref: Typo 3", bg: "#ECEBE6", fg: "#121212", accent: "#D92D20", desc: "Warm paper, floating pill, curved red SVG arrow & Caveat margin note." },
  { id: "cobalt-handle", name: "Cobalt Handle", ref: "Ref: Typo 1", bg: "#FAFAFA", fg: "#141C24", accent: "#003EE5", desc: "Tight dark grotesque paired with Electric Cobalt italic block & caliper handles." },
  { id: "periwinkle-tape", name: "Periwinkle Tape", ref: "Ref: Typo 2", bg: "#EFEFEF", fg: "#080808", accent: "#9D92FF", desc: "Heavy condensed grotesque + tilted -1.8deg periwinkle highlighter strips." },
  { id: "aubergine-print", name: "Aubergine Print", ref: "Ref: Color 1", bg: "#5B2A86", fg: "#F3EAD8", accent: "#DDFB52", desc: "Matte print Aubergine #5B2A86 + Cream #F3EAD8 display. Zero neon glow." },
  { id: "focal-rec", name: "Focal Lockup REC", ref: "Ref: Shot 22", bg: "#1E1D1B", fg: "#FFFFFF", accent: "#DDFB52", desc: "Kicker + chartreuse hero + live pulsing REC dot anchored outside eye boxes." },
];

export const PALETTE_LIST = [
  { id: "agency-cream", name: "Agency Paper", ref: "Ref: Typo 3", colors: ["#ECEBE6", "#FFFFFF", "#121212", "#D92D20", "#0077FF"], labels: ["bg", "surface", "ink", "accent", "accent2"] },
  { id: "aubergine-cream", name: "Aubergine Print", ref: "Ref: Color 1", colors: ["#5B2A86", "#471F6B", "#F3EAD8", "#DDFB52", "#D8C5EC"], labels: ["bg", "surface", "ink", "accent", "sub"] },
  { id: "cobalt-light", name: "Cobalt Crisp", ref: "Ref: Typo 1", colors: ["#FAFAFA", "#F2F4F8", "#141C24", "#003EE5", "#5B6470"], labels: ["bg", "surface", "ink", "accent", "sub"] },
  { id: "periwinkle-editorial", name: "Periwinkle Mag", ref: "Ref: Typo 2", colors: ["#EFEFEF", "#FFFFFF", "#080808", "#9D92FF", "#595959"], labels: ["bg", "surface", "ink", "accent", "sub"] },
  { id: "huashu-paper", name: "Huashu Vox Paper", ref: "Anti-Slop", colors: ["#F3EDE2", "#FBF8F2", "#1B1A17", "#C8402F", "#2F5D62"], labels: ["bg", "surface", "ink", "accent", "accent2"] },
  { id: "huashu-poster", name: "Poster Yellow", ref: "Anti-Slop", colors: ["#FFD23F", "#FFF6D6", "#111111", "#FF5A36", "#14213D"], labels: ["bg", "surface", "ink", "accent", "accent2"] },
  { id: "huashu-ink", name: "Deep Charcoal", ref: "Anti-Slop Dark", colors: ["#121417", "#1E2226", "#F2EFE8", "#F2B33D", "#5FB3A1"], labels: ["bg", "surface", "ink", "accent", "accent2"] },
  { id: "huashu-bauhaus", name: "Bauhaus Grid", ref: "Anti-Slop", colors: ["#EFE9DD", "#FFFFFF", "#111111", "#D62828", "#1D4E89"], labels: ["bg", "surface", "ink", "accent", "accent2"] },
];

export const PROCEDURAL_LIST = [
  { id: "blueprint", name: "Cyanotype Blueprint", tag: "Anidoodle CAD", bg: "#123A63", fg: "#F1F7FB", desc: "Deterministic ruling pen & gear kinematics on Prussian blue." },
  { id: "pocketWatch", name: "Ballpoint Sketch", tag: "Anidoodle Ink", bg: "#F7F2E4", fg: "#1E3A8A", desc: "Blue biro cross-hatching and mechanical engineering notes." },
  { id: "moonPhases", name: "Chalkboard Teaching", tag: "Anidoodle Chalk", bg: "#23302B", fg: "#F1EFE6", desc: "Side-of-chalk scumble, smudge & progressive lesson steps." },
  { id: "fox", name: "Cut-Paper Collage", tag: "Anidoodle Collage", bg: "#E9DFC9", fg: "#B8433F", desc: "Layered fibrous torn craft paper sheets with crisp shadows." },
  { id: "halftone", name: "Newsprint Halftone", tag: "Anidoodle Print", bg: "#DFD9CE", fg: "#D9531E", desc: "45deg monochrome AM dot screen + orange spot print accent." },
  { id: "scrapbook", name: "Archival Scrapbook", tag: "Anidoodle Archival", bg: "#EFE6D5", fg: "#9A2E25", desc: "Foxed rag paper, tape, typewriter labels & red ink stamps." },
];

export const CAPTION_LIST = [
  { id: "FOCAL_REC", name: "Focal Lockup + REC", tag: "Ref: Shot 22", desc: "Signature 3-tier typographic lockup with pulsing REC indicator." },
  { id: "MARKER", name: "Highlighter Marker", tag: "Editorial", desc: "Clean rotated marker accent behind active spoken word." },
  { id: "MINIMAL", name: "Editorial Minimal", tag: "Clean / Essay", desc: "Restrained subtitle strip or editorial badge clarity." },
  { id: "HORMOZI", name: "Single-Word Punch", tag: "High Energy", desc: "Bold punch keyword anchored safely outside face/eye boxes." },
];

export const BGM_STYLES = [
  { id: "cinematic", name: "Cinematic", tag: "Dark Documentary", desc: "Subtle brooding minor pulses, moody bass textures & sparse dramatic accents." },
  { id: "orchestral", name: "Orchestral", tag: "Warm Strings/Keys", desc: "Evolving layered acoustic chord arcs suited for long narrative turns." },
  { id: "ambient", name: "Ambient", tag: "Spacious Minimal", desc: "Wide low-fatigue atmospheric pads leaving vocal clarity completely untouched." },
  { id: "chiptune", name: "Chiptune", tag: "Retro Synth", desc: "Deterministic 8-bit arpeggio drive for high-tempo game/tech explainers." },
];

export const FALLBACK_SFX: SfxItem[] = [
  { category: "kit", name: "pop", url: "pipeline/sfx/kit/pop.ogg", duration_s: 0.2, note: "Hook & text cues", license: "CC0" },
  { category: "kit", name: "click", url: "pipeline/sfx/kit/click.ogg", duration_s: 0.1, note: "Selection caliper handle", license: "CC0" },
  { category: "kit", name: "whoosh", url: "pipeline/sfx/kit/whoosh.ogg", duration_s: 0.5, note: "Panel slide / card enter", license: "CC0" },
  { category: "kit", name: "impact", url: "pipeline/sfx/kit/impact.ogg", duration_s: 0.7, note: "Chart / stat hit", license: "CC0" },
  { category: "kit", name: "riser", url: "pipeline/sfx/kit/riser.ogg", duration_s: 1.8, note: "Build-up before turn", license: "CC0" },
  { category: "kit", name: "tick", url: "pipeline/sfx/kit/tick.ogg", duration_s: 0.1, note: "Hover / counter tick", license: "CC0" },
];

export const CLI_RECIPES = [
  { id: "puppet-short", label: "Flat-Vector Puppet Short" },
  { id: "talking-head", label: "Talking-Head Master" },
  { id: "essay-25d", label: "16:9 2.5D Essay Render" },
  { id: "hybrid-lore", label: "Track 7 Hybrid & Lore Shorts" },
  { id: "hybrid-cutout", label: "Hybrid PNG Cutout Prep" },
  { id: "bgm-audio", label: "Anidoodle BGM + 4-Stem Master" },
  { id: "tts-voiceover", label: "Script Prep + IndexTTS-2.5" },
  { id: "copy-style", label: "Study Reference Video" },
  { id: "qa-studio", label: "QA Gate & Remotion Studio" },
];

export function defaultConfig(): PipelineConfig {
  return {
    name: "Editorial Anti-Slop Default",
    project: { aspect: "9:16", width: 1080, height: 1920, fps: 30 },
    talkingHead: {
      reframeMode: "single_track",
      smoothEma: 0.18,
      depthCutout: false,
      cutoutBackend: "grabcut",
      analyzeEmptySpace: true,
      whisperModel: "base.en",
    },
    visualSystem: {
      editorialPreset: "agency-paper",
      palette: "agency-cream",
      antiSlopGuard: true,
      useFilmGrain: true,
    },
    motionAndArt: {
      proceduralEngine: "blueprint",
      explainerGrammar: "vox-collage",
      enableGsapScrub: true,
      brollInsertDensity: "smart-beats",
    },
    captions: {
      style: "FOCAL_REC",
      position: "lower-third",
      showRecDot: true,
      accentColor: "#DDFB52",
    },
    audio: {
      enableSfx: true,
      sfxKit: "kit",
      beatSync: true,
      deliveryPreset: "reels_shortform",
      deliveryPresets: {
        youtube_longform: { targetLufs: -14.0, truePeakLimit: -1.0 },
        reels_shortform: { targetLufs: -14.0, truePeakLimit: -1.0 },
        broadcast_safe: { targetLufs: -16.0, truePeakLimit: -2.0 },
      },
      targetLufs: -14.0,
      truePeakLimit: -1.0,
      musicDuckDb: -14,
      musicPath: null,
    },
    qualityGate: {
      enabled: true,
      minFastMotionRatio: 0.035,
      maxBlankRunSec: 0.3,
      maxSlopBluePurpleShare: 0.3,
    },
  };
}

export function applyStylePresetToConfig(
  prev: PipelineConfig,
  windowId: StyleWindowId,
  targetComp?: string
): { config: PipelineConfig; composition: string; recipe: string } {
  const next = structuredClone(prev);
  if (windowId === "refined-comic-noir") {
    const isThumb = Boolean(targetComp && targetComp.endsWith("Thumb"));
    next.project = isThumb
      ? { aspect: "16:9", width: 1920, height: 1080, fps: 30 }
      : { aspect: "9:16", width: 1080, height: 1920, fps: 30 };
    next.visualSystem.editorialPreset = "aubergine-print";
    next.visualSystem.palette = "huashu-ink";
    next.motionAndArt.proceduralEngine = "halftone";
    next.captions.style = "MINIMAL";
    next.audio.deliveryPreset = "reels_shortform";
    next.audio.targetLufs = -14.0;
    next.audio.truePeakLimit = -1.0;
    return {
      config: next,
      composition: targetComp || "IronManStarkSolutionsVerticalShort",
      recipe: "puppet-short",
    };
  }
  if (windowId === "flat-vector-puppet-studio") {
    const is16x9 = targetComp === "SecretWarsPart2Puppets" || targetComp === "SecretWarsPart2Thumb";
    next.project = is16x9
      ? { aspect: "16:9", width: 1920, height: 1080, fps: 30 }
      : { aspect: "9:16", width: 1080, height: 1920, fps: 30 };
    next.visualSystem.editorialPreset = "huashu-paper";
    next.visualSystem.palette = "huashu-poster";
    next.motionAndArt.proceduralEngine = "fox";
    next.captions.style = "MINIMAL";
    next.audio.deliveryPreset = is16x9 ? "youtube_longform" : "reels_shortform";
    next.audio.targetLufs = -14.0;
    next.audio.truePeakLimit = -1.0;
    return {
      config: next,
      composition: targetComp || "AnubisVerticalShort",
      recipe: is16x9 ? "essay-25d" : "puppet-short",
    };
  }
  if (windowId === "procedural-comic-25d") {
    const isVert = targetComp === "LoreFramed16x9Short" || targetComp === "LoreFullVerticalShort";
    next.project = isVert
      ? { aspect: "9:16", width: 1080, height: 1920, fps: 30 }
      : { aspect: "16:9", width: 1920, height: 1080, fps: 30 };
    next.visualSystem.editorialPreset = "aubergine-print";
    next.visualSystem.palette = "huashu-ink";
    next.motionAndArt.proceduralEngine = "scrapbook";
    next.captions.style = "MINIMAL";
    next.audio.deliveryPreset = isVert ? "reels_shortform" : "youtube_longform";
    next.audio.targetLufs = -14.0;
    next.audio.truePeakLimit = -1.0;
    return { config: next, composition: targetComp || "SecretWarsPart1", recipe: "essay-25d" };
  }
  if (windowId === "track7-flat-vector-hybrid") {
    const isShort = targetComp === "HybridLoreShort";
    next.project = isShort
      ? { aspect: "9:16", width: 1080, height: 1920, fps: 30 }
      : { aspect: "16:9", width: 1920, height: 1080, fps: 30 };
    next.visualSystem.editorialPreset = "huashu-paper";
    next.visualSystem.palette = "huashu-paper";
    next.motionAndArt.proceduralEngine = "halftone";
    next.captions.style = "MINIMAL";
    next.audio.deliveryPreset = isShort ? "reels_shortform" : "youtube_longform";
    next.audio.targetLufs = -14.0;
    next.audio.truePeakLimit = -1.0;
    return { config: next, composition: targetComp || "HybridLoreEpisode", recipe: "hybrid-lore" };
  }
  next.project = { aspect: "9:16", width: 1080, height: 1920, fps: 30 };
  next.visualSystem.editorialPreset = "agency-paper";
  next.visualSystem.palette = "agency-cream";
  next.motionAndArt.proceduralEngine = "blueprint";
  next.captions.style = "FOCAL_REC";
  next.audio.deliveryPreset = "reels_shortform";
  next.audio.targetLufs = -14.0;
  next.audio.truePeakLimit = -1.0;
  return { config: next, composition: targetComp || "MasterTalkingHead", recipe: "talking-head" };
}

export function buildCompositionCommands(compId: string, projectSlug: string) {
  const safeSlug = projectSlug.trim() || "project";
  const previewCmd = `Push-Location remotion-engine; npx.cmd remotion studio src/index.ts --port=3005; Pop-Location`;
  const propsFlag = compId === "AnubisVerticalShort"
    ? ` --props="..\\output\\${safeSlug}\\anubis_props.json"`
    : "";
  const frameNum = compId === "SecretWarsPart2Thumb" ? 0 : 45;
  const stillCmd = `Push-Location remotion-engine; npx.cmd remotion still src/index.ts ${compId} "..\\output\\${safeSlug}\\qa\\still_f${frameNum}.png" --frame=${frameNum}${propsFlag}; Pop-Location`;
  const renderCmd =
    `$env:TEMP = "D:\\remotion-tmp"; $env:TMP = "D:\\remotion-tmp"; New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null; ` +
    `Push-Location remotion-engine; npx.cmd remotion render src/index.ts ${compId} "..\\output\\${safeSlug}\\${safeSlug}_master.mp4"${propsFlag} --codec=h264 --concurrency=4; Pop-Location`;
  return { previewCmd, stillCmd, renderCmd };
}
