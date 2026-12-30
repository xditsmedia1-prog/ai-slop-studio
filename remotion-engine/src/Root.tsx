import { Doom25DEssayV2, DOOM_V2_TOTAL_FRAMES } from "./compositions/Doom25DEssayV2";
import { DoomPoc10s, DOOM_POC_10S_FRAMES } from "./compositions/DoomPoc10s";
import { SecretWarsEssay, SECRET_WARS_TOTAL_FRAMES } from "./compositions/SecretWarsEssay";
import { SecretWarsPart1, SECRET_WARS_PART1_TOTAL_FRAMES } from "./compositions/SecretWarsPart1";
import { SecretWarsPart2, SECRET_WARS_PART2_TOTAL_FRAMES } from "./compositions/SecretWarsPart2";
import {
  SecretWarsPart2Puppets,
  SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS,
  secretWarsPart2PuppetsSchema,
} from "./compositions/SecretWarsPart2Puppets";
import {
  SecretWarsPart2Thumb,
  SECRET_WARS_PART2_THUMB_DEFAULT_PROPS,
  secretWarsPart2ThumbSchema,
} from "./explainer25d/puppets/SecretWarsPart2Thumb";
import {
  LoreFramed16x9Short,
  LORE_FRAMED_16X9_DEFAULT_PROPS,
  loreFramed16x9ShortSchema,
} from "./compositions/LoreFramed16x9Short";
import {
  LoreFullVerticalShort,
  LORE_FULL_VERTICAL_DEFAULT_PROPS,
  loreFullVerticalShortSchema,
} from "./compositions/LoreFullVerticalShort";
import {
  HybridLoreEpisode,
  HYBRID_LORE_EPISODE_DEFAULT_PROPS,
  calculateHybridLoreEpisodeMetadata,
  hybridLoreEpisodeSchema,
} from "./compositions/HybridLoreEpisode";
import {
  HybridLoreShort,
  HYBRID_LORE_SHORT_DEFAULT_PROPS,
  calculateHybridLoreShortMetadata,
  hybridLoreShortSchema,
} from "./compositions/HybridLoreShort";
import {
  AnubisVerticalShort,
  ANUBIS_VERTICAL_DEFAULT_PROPS,
  calculateAnubisVerticalShortMetadata,
  anubisVerticalShortSchema,
} from "./compositions/AnubisVerticalShort";
import {
  BlackHoleVerticalShort,
  BLACK_HOLE_VERTICAL_DEFAULT_PROPS,
  calculateBlackHoleVerticalShortMetadata,
  blackHoleVerticalShortSchema,
} from "./compositions/BlackHoleVerticalShort";
import {
  BlackHoleThumb,
  BLACK_HOLE_COVER_9X16_DEFAULT_PROPS,
  BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS,
  blackHoleThumbSchema,
  calculateBlackHoleThumbMetadata,
} from "./explainer25d/puppets/BlackHoleThumb";
import {
  BattleworldVerticalShort,
  BATTLEWORLD_VERTICAL_DEFAULT_PROPS,
  calculateBattleworldVerticalShortMetadata,
  battleworldVerticalShortSchema,
} from "./compositions/BattleworldVerticalShort";
import {
  BattleworldThumb,
  BATTLEWORLD_COVER_9X16_DEFAULT_PROPS,
  BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS,
  battleworldThumbSchema,
  calculateBattleworldThumbMetadata,
} from "./explainer25d/puppets/BattleworldThumb";
import {
  DecemberSkyVerticalShort,
  DECEMBER_SKY_VERTICAL_DEFAULT_PROPS,
  calculateDecemberSkyVerticalShortMetadata,
  decemberSkyVerticalShortSchema,
} from "./compositions/DecemberSkyVerticalShort";
import {
  DecemberSkyThumb,
  DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS,
  DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS,
  decemberSkyThumbSchema,
  calculateDecemberSkyThumbMetadata,
} from "./explainer25d/puppets/DecemberSkyThumb";
import {
  InternetShutdownVerticalShort,
  INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS,
  calculateInternetShutdownVerticalShortMetadata,
  internetShutdownVerticalShortSchema,
} from "./compositions/InternetShutdownVerticalShort";
import {
  InternetShutdownThumb,
  INTERNET_SHUTDOWN_COVER_9X16_DEFAULT_PROPS,
  INTERNET_SHUTDOWN_THUMB_16X9_DEFAULT_PROPS,
  internetShutdownThumbSchema,
  calculateInternetShutdownThumbMetadata,
} from "./explainer25d/puppets/InternetShutdownThumb";
import {
  DoomsdaySecretsVerticalShort,
  DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS,
  calculateDoomsdaySecretsVerticalShortMetadata,
  doomsdaySecretsVerticalShortSchema,
} from "./compositions/DoomsdayVerticalShort";
import {
  DoomsdayThumb,
  DOOMSDAY_COVER_9X16_DEFAULT_PROPS,
  DOOMSDAY_THUMB_16X9_DEFAULT_PROPS,
  calculateDoomsdayThumbMetadata,
  doomsdayThumbSchema,
} from "./explainer25d/puppets/DoomsdayThumb";
import {
  IronManStarkSolutionsVerticalShort,
  IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS,
  calculateIronManStarkSolutionsMetadata,
  ironManStarkSolutionsVerticalShortSchema,
} from "./compositions/IronManVerticalShort";
import {
  IronManThumb,
  IRONMAN_COVER_9X16_DEFAULT_PROPS,
  IRONMAN_THUMB_16X9_DEFAULT_PROPS,
  calculateIronManThumbMetadata,
  ironManThumbSchema,
} from "./explainer25d/puppets/IronManThumb";
import {
  DoomsdayExplainedEssay,
  DOOMSDAY_EXPLAINED_TOTAL_FRAMES,
} from "./compositions/doomsdayExplained/DoomsdayExplainedEssay";
import {
  DoomsdayExplainedThumb,
  DoomsdayExplainedGodEmperorThumb,
  DoomsdayExplainedCoverVertical,
} from "./compositions/doomsdayExplained/DoomsdayExplainedThumb";
import {
  SpiderMan1127VerticalShort,
  SPIDERMAN_1127_DEFAULT_PROPS,
  calculateSpiderMan1127Metadata,
  spiderMan1127VerticalShortSchema,
} from "./compositions/spiderman1127Short/SpiderMan1127VerticalShort";
import { SPIDERMAN_1127_TOTAL_FRAMES } from "./compositions/spiderman1127Short/timelineData";
import {
  SpiderMan1127CoverVertical,
  SpiderMan1127Thumb16x9,
} from "./compositions/spiderman1127Short/SpiderMan1127Thumb";
import {
  TobeyPart2VerticalShort,
  TOBEY_PART2_DEFAULT_PROPS,
  calculateTobeyPart2Metadata,
  tobeyPart2VerticalShortSchema,
} from "./compositions/tobeyPart2Short/TobeyPart2VerticalShort";
import { TOBEY_PART2_TOTAL_FRAMES } from "./compositions/tobeyPart2Short/timelineData";
import {
  TobeyPart2CoverVertical,
  TobeyPart2Thumb16x9,
} from "./compositions/tobeyPart2Short/TobeyPart2Thumb";
import {
  DoomChessSpiderVerticalShort,
  DOOM_CHESS_SPIDER_DEFAULT_PROPS,
  calculateDoomChessSpiderMetadata,
  doomChessSpiderShortSchema,
} from "./compositions/doomChessSpiderShort/DoomChessSpiderVerticalShort";
import { DOOM_CHESS_STANDALONE_FRAMES } from "./compositions/doomChessSpiderShort/timelineData";
import {
  DoomChessSpiderCoverVertical,
  DoomChessSpiderThumb16x9,
} from "./compositions/doomChessSpiderShort/DoomChessSpiderThumb";
import {
  RoverV22Showcase,
  ROVER_V22_SHOWCASE_FRAMES,
  ROVER_V22_SHOWCASE_HEIGHT,
  ROVER_V22_SHOWCASE_WIDTH,
} from "./explainer25d/puppets/RoverV22Showcase";
import {
  RoverV23MotionTest,
  ROVER_V23_MOTION_FRAMES,
  ROVER_V23_MOTION_HEIGHT,
  ROVER_V23_MOTION_WIDTH,
} from "./explainer25d/puppets/RoverV23MotionTest";
import {
  SecretWarsBurgerVerticalShort,
  BURGER_DEFAULT_DURATION_FRAMES,
  BURGER_FPS,
  SECRET_WARS_BURGER_DEFAULT_PROPS,
  calculateSecretWarsBurgerMetadata,
  secretWarsBurgerShortSchema,
} from "./compositions/SecretWarsBurgerVerticalShort";
import {
  SecretWarsBurgerCoverVertical,
  SecretWarsBurgerThumb,
} from "./explainer25d/puppets/SecretWarsBurgerThumb";
import {
  SecretWarsThanosVerticalShort,
  SECRET_WARS_THANOS_DEFAULT_PROPS,
  THANOS_DEFAULT_TOTAL_FRAMES,
  THANOS_FPS,
  calculateSecretWarsThanosMetadata,
  secretWarsThanosShortSchema,
} from "./compositions/SecretWarsThanosVerticalShort";
import { SecretWarsThanosCoverVertical } from "./explainer25d/puppets/SecretWarsThanosThumb";
import {
  SecretWarsRoverLong2026,
  SECRET_WARS_LONG_DEFAULT_PROPS,
  calculateSecretWarsLongMetadata,
} from "./compositions/secretWarsLong/SecretWarsRoverLong2026";
import { secretWarsLongPropsSchema } from "./compositions/secretWarsLong/types";
import {
  SecretWarsLongThumbA,
  SecretWarsLongThumbB,
  SecretWarsLongThumbC,
} from "./explainer25d/puppets/SecretWarsLongThumbs";
import {
  BroPriceVerticalShort,
  BRO_PRICE_DEFAULT_PROPS,
  BRO_PRICE_DEFAULT_TOTAL_FRAMES,
  BRO_PRICE_FPS,
  broPriceShortSchema,
  calculateBroPriceMetadata,
} from "./compositions/BroPriceVerticalShort";
import {
  ThreeStepsBehindPart1Short,
  TSB_P1_DEFAULT_PROPS,
  calculateTsbMetadata,
} from "./compositions/ThreeStepsBehindPart1Short";
import {
  ThreeStepsBehindPart2Short,
  TSB_P2_DEFAULT_PROPS,
} from "./compositions/ThreeStepsBehindPart2Short";
import {
  TSB_FPS,
  TSB_HEIGHT,
  TSB_WIDTH,
  threeStepsBehindPropsSchema,
} from "./explainer25d/puppets/threeStepsBehind/tsbTypes";
import React from "react";
import { Composition } from "remotion";
import { MasterTalkingHead } from "./compositions/MasterTalkingHead";
import { DoomCollectorEssay } from "./compositions/DoomCollectorEssay";
import { StyleShowcase } from "./compositions/StyleShowcase";
import { masterPropsSchema, type MasterProps } from "./types";
import { Doom25DProof } from "./compositions/Doom25DProof";
import { Doom25DEssay } from "./compositions/Doom25DEssay";

const SAMPLE_PROPS: MasterProps = {
  projectTitle: "AntiSlopSample",
  fps: 30,
  width: 1080,
  height: 1920,
  durationInSeconds: 8,
  sourceWidth: 1080,
  sourceHeight: 1920,
  faceTrack: [{ t: 0, cx: 0.5, cy: 0.42 }],
  captionYNorm: 0.74,
  preferredOverlayZone: "top_banner",
  words: [
    { word: "Even", start: 0.2, end: 0.5 },
    { word: "if", start: 0.5, end: 0.8 },
    { word: "you", start: 0.85, end: 1.1 },
    { word: "record", start: 1.15, end: 1.65 },
    { word: "while", start: 1.7, end: 2.0 },
    { word: "unsure", start: 2.05, end: 2.7 },
  ],
  phrases: [
    {
      start: 0.2,
      end: 2.7,
      text: "even if you record while unsure",
      heroWord: "You record",
      heroIndex: 2,
      words: [
        { word: "even", start: 0.2, end: 0.5 },
        { word: "if", start: 0.5, end: 0.8 },
        { word: "You record", start: 0.85, end: 1.65 },
        { word: "you are", start: 1.7, end: 2.1 },
        { word: "unsure", start: 2.15, end: 2.7 },
      ],
    },
  ],
  cues: [
    {
      id: "cue_sample_1",
      t: 2.9,
      dur: 4.5,
      kind: "editorial_callout",
      preset: "agency-paper",
      layerMode: "split_card",
      headline: "3 THINGS",
      subtext: "Before you publish another reel fix these 3 things",
      badgeText: "DON'T SKIP THIS.",
      noteText: "DO THIS FIRST.",
    },
  ],
  config: {
    visualSystem: { editorialPreset: "agency-paper", palette: "agency-cream", useFilmGrain: true },
    captions: { style: "FOCAL_REC", showRecDot: true, accentColor: "#DDFB52" },
    motionAndArt: { proceduralEngine: "blueprint", enableGsapScrub: true },
  },
};

export const Root: React.FC = () => (
  <>
    <Composition
      id="MasterTalkingHead"
      component={MasterTalkingHead}
      schema={masterPropsSchema}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={240}
      defaultProps={SAMPLE_PROPS}
      calculateMetadata={({ props }) => {
        const fps = props.fps || 30;
        const durationInFrames = Math.max(30, Math.round((props.durationInSeconds || 8) * fps));
        return {
          fps,
          durationInFrames,
          width: props.width || 1080,
          height: props.height || 1920,
          props,
        };
      }}
    />
    <Composition
      id="StyleShowcase"
      component={StyleShowcase}
      width={1920}
      height={1600}
      fps={30}
      durationInFrames={90}
    />
    <Composition
      id="DoomCollectorEssay"
      component={DoomCollectorEssay}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={300}
      defaultProps={{
        audioSrc: "",
        durationInSeconds: 10,
        shots: [],
      }}
      calculateMetadata={({ props }: { props: any }) => {
        const fps = 30;
        const durationInFrames = Math.max(30, Math.round(((props?.durationInSeconds as number) || 10) * fps));
        return {
          fps,
          durationInFrames,
          width: 1920,
          height: 1080,
          props,
        };
      }}
    />
    <Composition
        id="Doom25DProof"
        component={Doom25DProof}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={450}
        defaultProps={{
          audioSrc: "projects/doom_collector/cold_open.wav",
        }}
      />
    <Composition
      id="Doom25DEssay"
      component={Doom25DEssay}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={12468}
      defaultProps={{
        audioSrc: "projects/doom_collector/doom_25d_master.wav",
        bgmSrc: "projects/doom_collector/doom_bgm_bed.wav",
      }}
    />
      <Composition
        id="Doom25DEssayV2"
        component={Doom25DEssayV2}
        durationInFrames={DOOM_V2_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="DoomPoc10s"
        component={DoomPoc10s}
        durationInFrames={DOOM_POC_10S_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          audioSrc: "projects/doom_collector_v2/doom_v2_master.wav",
          bgmSrc: "projects/doom_collector_v2/doom_v2_bgm.wav",
          startFrom: 3707,
        }}
      />
      <Composition
        id="SecretWarsEssay"
        component={SecretWarsEssay}
        durationInFrames={SECRET_WARS_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SecretWarsPart1"
        component={SecretWarsPart1}
        durationInFrames={SECRET_WARS_PART1_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SecretWarsPart2"
        component={SecretWarsPart2}
        durationInFrames={SECRET_WARS_PART2_TOTAL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="LoreFramed16x9Short"
        component={LoreFramed16x9Short}
        schema={loreFramed16x9ShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1200}
        defaultProps={LORE_FRAMED_16X9_DEFAULT_PROPS}
        calculateMetadata={({ props }) => {
          const fps = props.fps || 30;
          const durationInFrames = Math.max(90, Math.round((props.durationInSeconds || 40) * fps));
          return {
            fps,
            durationInFrames,
            width: 1080,
            height: 1920,
            props,
          };
        }}
      />
      <Composition
        id="LoreFullVerticalShort"
        component={LoreFullVerticalShort}
        schema={loreFullVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1200}
        defaultProps={LORE_FULL_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={({ props }) => {
          const fps = props.fps || 30;
          const durationInFrames = Math.max(90, Math.round((props.durationInSeconds || 40) * fps));
          return {
            fps,
            durationInFrames,
            width: 1080,
            height: 1920,
            props,
          };
        }}
      />
      <Composition
        id="HybridLoreEpisode"
        component={HybridLoreEpisode}
        schema={hybridLoreEpisodeSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={480}
        defaultProps={HYBRID_LORE_EPISODE_DEFAULT_PROPS}
        calculateMetadata={calculateHybridLoreEpisodeMetadata}
      />
      <Composition
        id="HybridLoreShort"
        component={HybridLoreShort}
        schema={hybridLoreShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={540}
        defaultProps={HYBRID_LORE_SHORT_DEFAULT_PROPS}
        calculateMetadata={calculateHybridLoreShortMetadata}
      />
      <Composition
        id="AnubisVerticalShort"
        component={AnubisVerticalShort}
        schema={anubisVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1275}
        defaultProps={ANUBIS_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateAnubisVerticalShortMetadata}
      />
      <Composition
        id="BlackHoleVerticalShort"
        component={BlackHoleVerticalShort}
        schema={blackHoleVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1624}
        defaultProps={BLACK_HOLE_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateBlackHoleVerticalShortMetadata}
      />
      <Composition
        id="BlackHoleThumb"
        component={BlackHoleThumb}
        schema={blackHoleThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={BLACK_HOLE_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateBlackHoleThumbMetadata}
      />
      <Composition
        id="BlackHoleCoverVertical"
        component={BlackHoleThumb}
        schema={blackHoleThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={BLACK_HOLE_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateBlackHoleThumbMetadata}
      />
      <Composition
        id="BattleworldVerticalShort"
        component={BattleworldVerticalShort}
        schema={battleworldVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1518}
        defaultProps={BATTLEWORLD_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateBattleworldVerticalShortMetadata}
      />
      <Composition
        id="BattleworldThumb"
        component={BattleworldThumb}
        schema={battleworldThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={BATTLEWORLD_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateBattleworldThumbMetadata}
      />
      <Composition
        id="BattleworldCoverVertical"
        component={BattleworldThumb}
        schema={battleworldThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={BATTLEWORLD_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateBattleworldThumbMetadata}
      />
      <Composition
        id="DecemberSkyVerticalShort"
        component={DecemberSkyVerticalShort}
        schema={decemberSkyVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1556}
        defaultProps={DECEMBER_SKY_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateDecemberSkyVerticalShortMetadata}
      />
      <Composition
        id="DecemberSkyThumb"
        component={DecemberSkyThumb}
        schema={decemberSkyThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={DECEMBER_SKY_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateDecemberSkyThumbMetadata}
      />
      <Composition
        id="DecemberSkyCoverVertical"
        component={DecemberSkyThumb}
        schema={decemberSkyThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={DECEMBER_SKY_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateDecemberSkyThumbMetadata}
      />
      <Composition
        id="InternetShutdownVerticalShort"
        component={InternetShutdownVerticalShort}
        schema={internetShutdownVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1588}
        defaultProps={INTERNET_SHUTDOWN_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateInternetShutdownVerticalShortMetadata}
      />
      <Composition
        id="InternetShutdownThumb"
        component={InternetShutdownThumb}
        schema={internetShutdownThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={INTERNET_SHUTDOWN_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateInternetShutdownThumbMetadata}
      />
      <Composition
        id="InternetShutdownCoverVertical"
        component={InternetShutdownThumb}
        schema={internetShutdownThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={INTERNET_SHUTDOWN_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateInternetShutdownThumbMetadata}
      />
      <Composition
        id="DoomsdaySecretsVerticalShort"
        component={DoomsdaySecretsVerticalShort}
        schema={doomsdaySecretsVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1210}
        defaultProps={DOOMSDAY_SECRETS_VERTICAL_DEFAULT_PROPS}
        calculateMetadata={calculateDoomsdaySecretsVerticalShortMetadata}
      />
      <Composition
        id="DoomsdaySecretsThumb"
        component={DoomsdayThumb}
        schema={doomsdayThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={DOOMSDAY_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateDoomsdayThumbMetadata}
      />
      <Composition
        id="DoomsdaySecretsCoverVertical"
        component={DoomsdayThumb}
        schema={doomsdayThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={DOOMSDAY_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateDoomsdayThumbMetadata}
      />
      <Composition
        id="IronManStarkSolutionsVerticalShort"
        component={IronManStarkSolutionsVerticalShort}
        schema={ironManStarkSolutionsVerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1178}
        defaultProps={IRONMAN_STARK_SOLUTIONS_DEFAULT_PROPS}
        calculateMetadata={calculateIronManStarkSolutionsMetadata}
      />
      <Composition
        id="IronManStarkSolutionsThumb"
        component={IronManThumb}
        schema={ironManThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={IRONMAN_THUMB_16X9_DEFAULT_PROPS}
        calculateMetadata={calculateIronManThumbMetadata}
      />
      <Composition
        id="IronManStarkSolutionsCoverVertical"
        component={IronManThumb}
        schema={ironManThumbSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={IRONMAN_COVER_9X16_DEFAULT_PROPS}
        calculateMetadata={calculateIronManThumbMetadata}
      />
      <Composition
        id="SecretWarsPart2Puppets"
        component={SecretWarsPart2Puppets}
        schema={secretWarsPart2PuppetsSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={SECRET_WARS_PART2_TOTAL_FRAMES}
        defaultProps={SECRET_WARS_PART2_PUPPETS_DEFAULT_PROPS}
      />
      <Composition
        id="SecretWarsPart2Thumb"
        component={SecretWarsPart2Thumb}
        schema={secretWarsPart2ThumbSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
        defaultProps={SECRET_WARS_PART2_THUMB_DEFAULT_PROPS}
      />
      <Composition
        id="DoomsdayExplainedEssay"
        component={DoomsdayExplainedEssay}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={DOOMSDAY_EXPLAINED_TOTAL_FRAMES}
      />
      <Composition
        id="DoomsdayExplainedThumb"
        component={DoomsdayExplainedThumb}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="DoomsdayExplainedThumbGodEmperor"
        component={DoomsdayExplainedGodEmperorThumb}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="DoomsdayExplainedCoverVertical"
        component={DoomsdayExplainedCoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SpiderMan1127VerticalShort"
        component={SpiderMan1127VerticalShort}
        schema={spiderMan1127VerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={SPIDERMAN_1127_TOTAL_FRAMES}
        defaultProps={SPIDERMAN_1127_DEFAULT_PROPS}
        calculateMetadata={calculateSpiderMan1127Metadata}
      />
      <Composition
        id="SpiderMan1127CoverVertical"
        component={SpiderMan1127CoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SpiderMan1127Thumb16x9"
        component={SpiderMan1127Thumb16x9}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="TobeyPart2VerticalShort"
        component={TobeyPart2VerticalShort}
        schema={tobeyPart2VerticalShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={TOBEY_PART2_TOTAL_FRAMES}
        defaultProps={TOBEY_PART2_DEFAULT_PROPS}
        calculateMetadata={calculateTobeyPart2Metadata}
      />
      <Composition
        id="TobeyPart2CoverVertical"
        component={TobeyPart2CoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="TobeyPart2Thumb16x9"
        component={TobeyPart2Thumb16x9}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="DoomChessSpiderVerticalShort"
        component={DoomChessSpiderVerticalShort}
        schema={doomChessSpiderShortSchema}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={DOOM_CHESS_STANDALONE_FRAMES}
        defaultProps={DOOM_CHESS_SPIDER_DEFAULT_PROPS}
        calculateMetadata={calculateDoomChessSpiderMetadata}
      />
      <Composition
        id="DoomChessSpiderCoverVertical"
        component={DoomChessSpiderCoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="DoomChessSpiderThumb16x9"
        component={DoomChessSpiderThumb16x9}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="RoverV22Showcase"
        component={RoverV22Showcase}
        width={ROVER_V22_SHOWCASE_WIDTH}
        height={ROVER_V22_SHOWCASE_HEIGHT}
        fps={30}
        durationInFrames={ROVER_V22_SHOWCASE_FRAMES}
      />
      <Composition
        id="RoverV23MotionTest"
        component={RoverV23MotionTest}
        width={ROVER_V23_MOTION_WIDTH}
        height={ROVER_V23_MOTION_HEIGHT}
        fps={30}
        durationInFrames={ROVER_V23_MOTION_FRAMES}
      />
      <Composition
        id="SecretWarsBurgerVerticalShort"
        component={SecretWarsBurgerVerticalShort}
        schema={secretWarsBurgerShortSchema}
        width={1080}
        height={1920}
        fps={BURGER_FPS}
        durationInFrames={BURGER_DEFAULT_DURATION_FRAMES}
        defaultProps={SECRET_WARS_BURGER_DEFAULT_PROPS}
        calculateMetadata={calculateSecretWarsBurgerMetadata}
      />
      <Composition
        id="SecretWarsBurgerCoverVertical"
        component={SecretWarsBurgerCoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SecretWarsBurgerThumb"
        component={SecretWarsBurgerThumb}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SecretWarsThanosVerticalShort"
        component={SecretWarsThanosVerticalShort}
        schema={secretWarsThanosShortSchema}
        width={1080}
        height={1920}
        fps={THANOS_FPS}
        durationInFrames={THANOS_DEFAULT_TOTAL_FRAMES}
        defaultProps={SECRET_WARS_THANOS_DEFAULT_PROPS}
        calculateMetadata={calculateSecretWarsThanosMetadata}
      />
      <Composition
        id="SecretWarsThanosCoverVertical"
        component={SecretWarsThanosCoverVertical}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SecretWarsRoverLong2026"
        component={SecretWarsRoverLong2026}
        schema={secretWarsLongPropsSchema}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={SECRET_WARS_LONG_DEFAULT_PROPS.totalFrames}
        defaultProps={SECRET_WARS_LONG_DEFAULT_PROPS}
        calculateMetadata={calculateSecretWarsLongMetadata}
      />
      <Composition
        id="SecretWarsLongThumbA"
        component={SecretWarsLongThumbA}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SecretWarsLongThumbB"
        component={SecretWarsLongThumbB}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="SecretWarsLongThumbC"
        component={SecretWarsLongThumbC}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={1}
      />
      <Composition
        id="BroPriceVerticalShort"
        component={BroPriceVerticalShort}
        schema={broPriceShortSchema}
        width={1080}
        height={1920}
        fps={BRO_PRICE_FPS}
        durationInFrames={BRO_PRICE_DEFAULT_TOTAL_FRAMES}
        defaultProps={BRO_PRICE_DEFAULT_PROPS}
        calculateMetadata={calculateBroPriceMetadata}
      />
      <Composition
        id="ThreeStepsBehindPart1Short"
        component={ThreeStepsBehindPart1Short}
        schema={threeStepsBehindPropsSchema}
        width={TSB_WIDTH}
        height={TSB_HEIGHT}
        fps={TSB_FPS}
        durationInFrames={TSB_P1_DEFAULT_PROPS.totalFrames}
        defaultProps={TSB_P1_DEFAULT_PROPS}
        calculateMetadata={calculateTsbMetadata}
      />
      <Composition
        id="ThreeStepsBehindPart2Short"
        component={ThreeStepsBehindPart2Short}
        schema={threeStepsBehindPropsSchema}
        width={TSB_WIDTH}
        height={TSB_HEIGHT}
        fps={TSB_FPS}
        durationInFrames={TSB_P2_DEFAULT_PROPS.totalFrames}
        defaultProps={TSB_P2_DEFAULT_PROPS}
        calculateMetadata={calculateTsbMetadata}
      />
  </>
);
