# QA, Audio & Faster-Whisper Pipeline Reference

Follow these verified pipeline conventions when producing a new 16:9 2.5D video essay (using `pipeline/prepare_episode.py` as the current production standard).

---

## 1. Voiceover Prep, Mastering & BGM Mix

1. **Sanitize Before TTS:** Strip all stage directions, act banners (`=== ACT 1 ===`), and bracketed mood tags (`[somber]`, `[intense]`) prior to synthesis so TTS never reads structural metadata aloud.
2. **Consistent Voice Lock:** Synthesize every act take using one fixed reference voice WAV (`assets/ref_voice.wav` or project reference) and one steady documentary delivery prompt/emotion profile across acts so tone never jumps abruptly between scenes.
3. **Edge-Only Silence Trim:** Trim ONLY leading and trailing silence per act take (`silenceremove` at start, `areverse -> silenceremove -> areverse` for tail). Never strip mid-sentence pauses inside a take so natural documentary cadence and breath timing stay intact.
4. **Master Stitch & Loudness Normalize (`48 kHz` Stereo PCM WAV):**
   - Structure: `0.40s` cold-open lead-in -> Acts separated by `0.65s` clean silence gaps -> `4.00s` end-screen outro pad.
   - Mastering chain: `highpass=f=75` -> `loudnorm=I=-14.0:TP=-1.0:LRA=11` -> `-ar 48000 -ac 2 -c:a pcm_s16le`.
5. **Cinematic BGM Bed:**
   - Generate matching duration instrumental score via `node remotion-engine/render_anidoodle_bgm.mjs --style cinematic --duration <sec> --out <bgm.wav>` (or mastered synth stem).
   - Mix inside `<Composition>` at subtle `volume={bgmVol}` peaking near `0.16` (smooth fade-in over first `30` frames from `0.02 -> 0.16`, fade-out over final `75` frames `0.16 -> 0.0`).

---

## 2. Faster-Whisper Alignment Gotcha (Windows)

- **Always initialize CPU `int8` directly:** On Windows Python 3.14 environments without CUDA runtime DLLs (`cublas64_12.dll`), `WhisperModel(..., device="cuda")` may succeed at construction time and crash lazily inside the generator loop during transcription even inside a `try/except` around `WhisperModel()`.
- Always instantiate cleanly as:
  ```python
  model = WhisperModel("base.en", device="cpu", compute_type="int8")
  ```
- Export `segments` and `words` JSON, then compute exact Remotion frame indices directly via `Math.round(sec * 30)` so every `<Sequence from={...} durationInFrames={...}>` cuts cleanly at clause boundaries.

---

## 3. Remotion Studio & Verification Checklist

- **Port Conflict Avoidance:** If another app occupies port `3000`, pass `--port=3005` when launching Remotion Studio (`npx.cmd remotion studio src/index.ts --port=3005`), or render directly via CLI (`remotion still` / `remotion render`).
- **Typecheck Gate:** Run `npx.cmd tsc --noEmit` inside `remotion-engine/` and confirm `TSC_EXIT:0` after every code edit before rendering stills or video.
- **Motion Rhythm & Track Gate:** Confirm continuous micro-life at all times, zero static holds > `3.5s` (`105` frames), camera/cut resets every `3.5–5.0s` (`105–150` frames), hard cuts (`fadeInFrames = 0`) by default in `Stage25DPro` (`0.45x` backdrop / `0.75x` midground / `1.0x` characters / `1.30x` foreground), and zero external PNGs or flat-black blob silhouettes in pure-code comic tracks (`cinematic-motion-bg`; Hybrid Illustrated Parallax is strictly an opt-in Tier 2 track).
- **Mandatory Still QA Coverage:** Before running the full H.264 encode, render and visually inspect **6–8 targeted PNG stills** for 16:9 long-form episodes (or **4 PNG stills** for 9:16 Reels) covering:
  1. Opening hook portrait & title typography
  2. Close-up transformation / emotional scar or memory beat
  3. Floor-grounded full-body scene with sigils/props
  4. Beam / lightning / shield action clash (verifying exact contact coordinates)
  5. Orbital conduits or split-screen extraction with dense `EditorialBadge` cards
  6. Stair/throne finale or clean `WATCH NEXT` outro
- **Final Encode Command Pattern:**
  ```powershell
  Push-Location remotion-engine
  npx.cmd remotion render src/index.ts <CompositionId> "..\output\<project>\<video>.mp4" --codec=h264 --concurrency=4
  Pop-Location
  ```
