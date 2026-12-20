export type StyleWindowId =
  | "refined-comic-noir"
  | "flat-vector-puppet-studio"
  | "procedural-comic-25d"
  | "track7-flat-vector-hybrid"
  | "agency-talking-head";

export type SectorId = "faceless" | "talking-head";

export type WorkbenchSectionId =
  | "style-window"
  | "visual"
  | "audio"
  | "explorer"
  | "tools";

export interface DeliveryPresetTargets {
  targetLufs: number;
  truePeakLimit: number;
}

export interface PipelineConfig {
  name: string;
  project: {
    aspect: "9:16" | "16:9" | "1:1";
    width: number;
    height: number;
    fps: number;
  };
  talkingHead: {
    reframeMode: "single_track" | "split_dual";
    smoothEma: number;
    depthCutout: boolean;
    cutoutBackend: "grabcut" | "sam2";
    analyzeEmptySpace: boolean;
    whisperModel: string;
  };
  visualSystem: {
    editorialPreset: string;
    palette: string;
    antiSlopGuard: boolean;
    useFilmGrain: boolean;
  };
  motionAndArt: {
    proceduralEngine: string;
    explainerGrammar: string;
    enableGsapScrub: boolean;
    brollInsertDensity: string;
  };
  captions: {
    style: string;
    position: string;
    showRecDot: boolean;
    accentColor: string;
  };
  audio: {
    enableSfx: boolean;
    sfxKit: string;
    beatSync: boolean;
    deliveryPreset: string | null;
    deliveryPresets: Record<string, DeliveryPresetTargets>;
    targetLufs: number;
    truePeakLimit: number;
    musicDuckDb: number;
    musicPath: string | null;
  };
  qualityGate: {
    enabled: boolean;
    minFastMotionRatio: number;
    maxBlankRunSec: number;
    maxSlopBluePurpleShare: number;
  };
}

export interface SkillInfo {
  name: string;
  version: string;
  description: string;
  path: string;
  lines: number;
  references: string[];
  mirrorInSync?: boolean;
}

export interface CompositionInfo {
  id: string;
  width: number | string;
  height: number | string;
  fps: number | string;
  durationInFrames: number | string;
  durationSeconds: number | null;
  dynamicMetadata: boolean;
  styleWindowId?: StyleWindowId;
  sector?: SectorId;
  aspectRatio?: string;
  sourceFile?: string;
  projectSlug?: string;
}

export interface SfxItem {
  category: string;
  name: string;
  relPath?: string;
  url: string;
  duration_s?: number | null;
  license?: string;
  note?: string;
}

export interface BgmPreviewItem {
  name: string;
  url: string;
  bytes: number;
}

export interface EnvironmentInfo {
  root: string;
  pythonVersion: string;
  nodeFound: boolean;
  ffmpegFound: boolean;
  remotionNodeModules: boolean;
  anidoodleBgmReady: boolean;
  indexTtsAvailable: boolean;
  indexTtsPath: string;
  viralRadarAvailable: boolean;
  viralRadarPath: string;
}

export interface WorkspaceInfo {
  skills: SkillInfo[];
  compositions: CompositionInfo[];
  sfx: {
    total: number;
    categories: Record<string, number>;
    items: SfxItem[];
  };
  bgmPreviews: BgmPreviewItem[];
  environment: EnvironmentInfo | null;
}

export interface QaStillItem {
  path: string;
  url: string;
  project: string;
  filename: string;
  bytes: number;
  styleWindowId: StyleWindowId;
}

export interface StyleWindowSpec {
  id: StyleWindowId;
  sector: SectorId;
  sectorLabel: string;
  title: string;
  badge: string;
  summary: string;
  boundaryWarning: string;
  skillName: string;
  skillPath: string;
  skillMirrorPath: string;
  canonicalAudioDir: string;
  canonicalAssetsDir: string;
  canonicalOutputDir: string;
  compositionIds: string[];
  plannedTargets?: string[];
  defaultComposition: string;
  defaultProjectSlug: string;
  qaStills?: QaStillItem[];
}

export interface StudioCatalog {
  styleWindows: StyleWindowSpec[];
  compositions: CompositionInfo[];
  qaStills: QaStillItem[];
  skillsParity: {
    inSyncCount: number;
    totalAuthored: number;
  };
}
