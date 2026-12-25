import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  useCurrentFrame,
  type CalculateMetadataFunction,
} from "remotion";
import { resolveMediaSrc } from "../../explainer25d/IllustratedBeatStage";
import { PaperGrainOverlay } from "../../explainer25d/puppets/PaperCraftPrimitives";
import { StageWatermark16x9 } from "../../explainer25d/puppets/PuppetStage16x9";
import { loadStudioFonts } from "../../theme/palettes";
import { Acts0To4Renderer } from "./Acts0To4";
import { Acts5To9Renderer } from "./Acts5To9";
import { BgmController } from "./BgmController";
import {
  LONG_FPS,
  LONG_HEIGHT,
  LONG_WIDTH,
  SECRET_WARS_LONG_DEFAULT_PROPS,
  type SecretWarsLongProps,
} from "./types";

export const calculateSecretWarsLongMetadata: CalculateMetadataFunction<
  SecretWarsLongProps
> = ({ props }) => {
  const fps = props.fps || LONG_FPS;
  const lastBlockEnd =
    props.blocks.length > 0
      ? Math.max(...props.blocks.map((b) => b.endFrame))
      : props.totalFrames;
  const durationInFrames = Math.max(90, props.totalFrames || lastBlockEnd);
  return {
    fps,
    durationInFrames,
    width: LONG_WIDTH,
    height: LONG_HEIGHT,
    props,
  };
};

/**
 * Asset B: SecretWarsRoverLong2026 (`1920x1080 @ 30fps`, ~14-15 min)
 * 100% pure-code SVG faceless Rover v2.3.0 video essay covering Jonathan Hickman's
 * 2015 Secret Wars (Acts 0-9, 40 blocks, all 10 PuppetStage16x9 color worlds).
 * - Multi-mood BgmController with 9 automated silence drops (`<= 0.015` floor)
 * - ZERO burned-in Shorts captions (ships BOM-free English .srt instead)
 * - Ghosted `SABLE EXPLAINS` watermark at y=50, opacity=0.34 (hidden on end screen)
 */
export const SecretWarsRoverLong2026: React.FC<SecretWarsLongProps> = (props) => {
  const frame = useCurrentFrame();
  const [fontHandle] = useState(() => delayRender("Load SecretWarsRoverLong2026 fonts"));
  useEffect(() => {
    loadStudioFonts().finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const activeBlock =
    props.blocks.find((b) => frame >= b.startFrame && frame < b.endFrame) ??
    props.blocks[props.blocks.length - 1];
  const localFrame = Math.max(0, frame - activeBlock.startFrame);
  const isEndScreenActive = frame >= props.endScreenStartFrame;

  return (
    <AbsoluteFill style={{ backgroundColor: "#1E2846", overflow: "hidden" }}>
      {/* Mastered -14.0 LUFS / -1.0 dBTP 10-act stitched voiceover */}
      {props.audioSrc && props.audioSrc.trim().length > 0 ? (
        <Audio src={resolveMediaSrc(props.audioSrc)} />
      ) : null}

      {/* Multi-mood BGM Controller with 30f intro fade, 24f mood crossfades, 9 silence drops & end swell */}
      <BgmController
        bgmEnabled={props.bgmEnabled}
        bgmVolume={props.bgmVolume}
        bgmTracks={props.bgmTracks}
        totalFrames={props.totalFrames}
        endScreenStartFrame={props.endScreenStartFrame}
        acts={props.acts}
        silenceDropWindows={props.silenceDropWindows}
      />

      {/* Tactile word-locked foley SFX cues (<= 0.42 volume) */}
      {props.sfxCues.map((cue, idx) =>
        cue.src && cue.src.trim().length > 0 ? (
          <Sequence key={`swl-sfx-${idx}-${cue.startFrame}`} from={cue.startFrame} layout="none">
            <Audio src={resolveMediaSrc(cue.src)} volume={Math.min(0.42, cue.volume)} />
          </Sequence>
        ) : null
      )}

      {/* Active 16:9 v2.3.0 act renderer (Acts 0-4 vs Acts 5-9) */}
      {activeBlock.act <= 4 ? (
        <Acts0To4Renderer
          block={activeBlock}
          localFrame={localFrame}
          globalFrame={frame}
        />
      ) : (
        <Acts5To9Renderer
          block={activeBlock}
          localFrame={localFrame}
          globalFrame={frame}
          isEndScreenActive={isEndScreenActive}
        />
      )}

      {/* Two-layer H.264-surviving cardstock grain overlay (non-camera screen space) */}
      <PaperGrainOverlay
        width={LONG_WIDTH}
        height={LONG_HEIGHT}
        grainOpacity={0.18}
        fiberOpacity={0.12}
        baseFrequency="0.032 0.042"
        frame={frame}
        vignetteOpacity={0.34}
        vignetteColor="#1A151B"
        mode="html"
        zIndex={36}
      />

      {/* Ghosted text-only channel watermark + soft top-center radial scrim for clean contrast */}
      {!isEndScreenActive && props.watermarkText ? (
        <div style={{ position: "absolute", inset: 0, zIndex: 48, pointerEvents: "none" }}>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: "50%",
              transform: "translateX(-50%)",
              width: 560,
              height: 118,
              background:
                "radial-gradient(ellipse at 50% 34%, rgba(20, 15, 22, 0.42) 0%, rgba(20, 15, 22, 0.16) 46%, rgba(20, 15, 22, 0) 76%)",
              pointerEvents: "none",
            }}
          />
          <StageWatermark16x9
            watermark={{
              text: props.watermarkText,
              opacity: props.watermarkOpacity,
              y: 50,
              align: "center",
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export { SECRET_WARS_LONG_DEFAULT_PROPS };
