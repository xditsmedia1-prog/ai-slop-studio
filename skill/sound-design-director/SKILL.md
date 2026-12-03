---
name: sound-design-director
description: 4-stem cinema audio mastering architecture for anti-slop-studio using native SciPy STFT vocal "ears", dynamic vocal-pocket EQ, per-environment stereo ambience beds, CC0/cinematic/procedural foley cues, and EBU R128 loudness normalization. Works seamlessly across cartoon-3d-documentary, pixel-2d-story, and talking-head skills.
---

# Sound Design Director (`pipeline/audio_master.py`)

This skill documents the reusable **4-stem cinema audio mastering engine** in [`pipeline/audio_master.py`](../../pipeline/audio_master.py). It upgrades talking-head and narrative documentary videos to clean theatrical mixing while staying **100% backward compatible** with existing single-track talking-head CLI calls.

## 1. The 4-Stem Bus Architecture

| Stem | Source | Signal Processing | Level / Target |
|---|---|---|---|
| **Stem 1 — Dialogue** | `--voice-source` WAV or video audio stream | `highpass_dialogue()` (75 Hz 4th-order Butterworth HPF) + SciPy STFT vocal presence analysis (`300–3400 Hz`) | Anchor stem (`-16.0 LUFS` master target) |
| **Stem 2 — Environment Ambience** | `--props <json>` `shots[].environment` -> `pipeline/sfx/ambience/<env>.ogg\|wav\|mp3` or procedural bed | Band-shaped stereo room tone with `0.4s` equal-power crossfades on environment switches | `-28 dB` base bed, `-4 dB` speech duck |
| **Stem 3 — Action & Foley SFX** | `--cues <json>` (`"file"`, `"gain_db"`, `"max_dur_s"`) | Resolves CC0 `pipeline/sfx/<relpath>`, drop-in `pipeline/sfx/cinematic/<name>.wav`, or cached `_synth_<name>.wav`; `30ms` linear fade-out | Cue-specific `-14 dB` to `-4 dB` |
| **Stem 4 — BGM / Cinematic Score** | `--music <file\|dir>` or `--cinematic-score` (`--ambient-drone` alias) | `apply_vocal_pocket_eq()` + STFT speech ducking (`-7.5 dB`) | `-20 dB` base score + warm lows/highs |

> **Mastering Gate:** Mixed stereo buffer is normalized via iterative FFmpeg `ebur128` two-pass measurement/adjustment to **`-16.0 LUFS`** with peaks clamped **`<= -4.0 dBFS`**.

---

## 2. SciPy STFT Vocal "Ears" & Dynamic Vocal-Pocket EQ

Instead of brittle threshold-only RMS duckers or heavy `librosa`/`numba` installs:

1. **`compute_vocal_presence()`**:
   - Uses `scipy.signal.stft` at `48 kHz` (`nperseg=1024`, `noverlap=512`), or an optional lazy `librosa` STFT path if `librosa` is ever installed.
   - Integrates energy strictly inside the vocal intelligibility band (`300–3400 Hz`), ignoring low rumble, breaths, and sub-bass.
   - Smooths the normalized `[0..1]` presence curve with fast **50 ms attack** and musical **280 ms release** envelopes.
2. **`apply_vocal_pocket_eq()`**:
   - Splits music/score into the competing midrange (`380–2800 Hz`) and outer bands using 4th-order Butterworth SOS filters (`scipy.signal.butter` + `sosfiltfilt`).
   - Attenuates only the `380–2800 Hz` pocket by up to **`-5.0 dB`** when vocal presence is active, keeping sub-bass warmth and airy top-end shimmer steady underneath narration.

---

## 3. Drop-In SFX & Ambience Overrides (`EditAtlas/sfx` or `elevenlabs/skills`)

Both ambience beds and hero cinematic foley support zero-code drop-in replacement by filename:

- **Per-Environment Ambience (`pipeline/sfx/ambience/<env>.{ogg,wav,mp3}`)**  
  Supported scene tags include `imperial_corridor`, `death_star_throne`, `tatooine_dunes`, `mustafar_ridge`, `med_bay_slab`, `jedi_council`, `coruscant_opera`, `tusken_camp`.  
  If a studio drop-in file from `EditAtlas/sfx` or `elevenlabs/skills` is absent, `render_environment_ambience()` synthesizes a deterministic stereo band-filtered bed per environment.

- **Cinematic Foley (`"cinematic/<name>.wav"` in `cues.json`)**  
  `resolve_cinematic_foley()` checks real files under `pipeline/sfx/cinematic/<name>.wav` (or `.ogg`/`.mp3`) first. When missing, it synthesizes clean bespoke foley and caches it as `pipeline/sfx/cinematic/_synth_<name>.wav`:
  - `cinematic/blaster_ricochet.wav` — downward plasma laser sweep + metallic zing ping + grit burst
  - `cinematic/saber_ignite.wav` — crisp sub-punch transient + twin detuned buzz oscillators (`118 Hz` + `121 Hz`) + sizzle tail
  - `cinematic/iron_clank.wav` — heavy clank noise burst + inharmonic metallic mode partials (`420 Hz`, `690 Hz`, `1085 Hz`)
  - `cinematic/medical_pip.wav` — ultra-clean `1480 Hz` chest-box surgical telemetry pip

---

## 4. CLI Usage & Cross-Skill Pluggability

### Talking-Head Mode (100% Backward Compatible)
```powershell
py -3.14 pipeline/audio_master.py `
  --video output/talk_raw.mp4 `
  --cues output/cues.json `
  --out output/talk_master.mp4 `
  --target-lufs -16.0
```

### Narrative / 3D Cartoon / 2D Pixel Documentary Mode
```powershell
py -3.14 pipeline/audio_master.py `
  --video output/vader_case_study/vader_3d_cold_open_raw.mp4 `
  --voice-source output/vader_case_study/vader_vo_master.wav `
  --cues output/vader_case_study/cues.json `
  --props output/vader_case_study/vader_3d_props.json `
  --cinematic-score `
  --out output/vader_case_study/vader_3d_cold_open_MASTER.mp4 `
  --target-lufs -16.0
```

Any visual skill (`cartoon-3d-documentary`, `pixel-2d-story`, or custom Remotion storyboards) plugs directly into `audio_master.py` simply by emitting:
1. A timeline `--props` JSON whose `shots[]` array carries `{ t, dur, environment, emotion }`.
2. A `--cues` JSON list whose entries carry `{ t, type, file, gain_db, max_dur_s, reason }`.
