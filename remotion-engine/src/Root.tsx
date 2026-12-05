import React from "react";
import { Composition } from "remotion";
import { MasterTalkingHead } from "./compositions/MasterTalkingHead";
import { ArchivistDocumentary } from "./compositions/ArchivistDocumentary";
import { VaderCartoonShort } from "./compositions/VaderCartoonShort";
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
      id="ArchivistDocumentary"
      component={ArchivistDocumentary}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={900}
      defaultProps={{
        projectTitle: "CaseFile04",
        fps: 30,
        width: 1920,
        height: 1080,
        durationInSeconds: 30,
        scenes: [
          {
            id: "sample_1",
            t: 0,
            dur: 30,
            mode: "wireframe_3d",
            chapter: "CASE FILE 04",
            title: "3 TORTURE FLAWS",
            subtitle: "Inside Darth Vader's Life-Support Suit",
            pose: "dossier",
            stamp: "CASE #04",
            theme: "dark",
          },
        ],
        phrases: [],
      }}
      calculateMetadata={({ props }: { props: any }) => {
        const fps = props.fps || 30;
        const durationInFrames = Math.max(30, Math.round((props.durationInSeconds || 30) * fps));
        return {
          fps,
          durationInFrames,
          width: props.width || 1920,
          height: props.height || 1080,
          props,
        };
      }}
    />
    <Composition
      id="VaderCartoonShort"
      component={VaderCartoonShort}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={1695}
      defaultProps={{
        projectTitle: "DarthVader_3DCartoonShort",
        audioSrc: "projects/vader_case_study/vader_vo_master.wav",
        fps: 30,
        width: 1920,
        height: 1080,
        durationInSeconds: 56.5,
        showCaptions: false,
        shots: [],
        phrases: [],
      }}
      calculateMetadata={({ props }: { props: any }) => {
        const fps = props.fps || 30;
        const durationInFrames = Math.max(30, Math.round((props.durationInSeconds || 56.5) * fps));
        return {
          fps,
          durationInFrames,
          width: props.width || 1920,
          height: props.height || 1080,
          props,
        };
      }}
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
  </>
);
