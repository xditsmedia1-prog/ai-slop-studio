---
name: sound-design-director
description: Cinema audio mastering and dynamic multi-mood scoring architecture (v3.0.0) locking pipeline/bgm_director.py, silence_drop twist beats, beat-locked SFX mix levels/counts, and pipeline/audio_master.py 4-stem STFT vocal-pocket EQ + EBU R128 normalization.
version: 3.0.0
---

# Sound Design Director (`bgm_director.py` + `audio_master.py` v3.0.0)

This skill locks the two complementary audio engines in `anti-slop-studio`:
- **`pipeline/bgm_director.py`** — dynamic multi-mood score generator for Track 1/2 faceless essays & Shorts (`bgm_dynamic_master.wav` + `audio_energy.json`).
- **`pipeline/audio_master.py`** — 4-stem theatrical cinema mastering engine with SciPy STFT vocal "ears", dynamic vocal-pocket EQ, ambience beds, foley cues, and EBU R128 loudness normalization.

---

## 1. Dynamic Multi-Mood Scoring (`pipeline/bgm_director.py` — v3.0 Lock)
- **Drop-In Priority:** Place copyright-safe `.wav`/`.mp3`/`.ogg` stems under `pipeline/bgm/<mood>/` (**highest priority**).
- **Upgraded Deterministic Synth Fallback:** When a mood folder is empty, `synthesize_mood_stem()` renders rich 48 kHz stereo musical beds — **sub-brass additive swells + orchestral perfect fifths + heavy filtered war-drum pulses** (taiko sub + skin) for `dread_doom` / `combat_surge` / `hero_march`, never flat single-tone drones.
- **6 Mood Buckets:** `mystery_pulse` (74 BPM), `lore_wonder` (68 BPM), `hero_march` (96 BPM), `dread_doom` (62 BPM), `combat_surge` (124 BPM), `twist_drop` (`-26 dB` floor).
- **3 Transitions:** equal-power `crossfade`, J-cut `impact_cut` (manifest + onset aligned), and **`silence_drop`** (`-26 dB` drop, `~0.05` linear).
- **Mandatory Outputs:** `bgm_dynamic_master.wav` (`48 kHz` stereo `pcm_s16le`) + BOM-free **`audio_energy.json`** driving `AmbientWorldFX` and rim-light pulses via `sampleAudioEnergy`.
- **Mandatory `silence_drop` Beats:** Emit explicit **`silence_drop`** transitions right before **every major twist/reveal** and **final punchline** so dry narration lands alone before the score blooms back.

```powershell
py -3.14 pipeline/bgm_director.py `
  --timeline output/<project>/bgm_timeline.json `
  --vo remotion-engine/public/audio/<project>/<project>_master_vo.wav `
  --out-wav remotion-engine/public/audio/<project>/bgm_dynamic_master.wav `
  --out-energy remotion-engine/public/audio/<project>/audio_energy.json `
  --fps 30
```

---

## 2. Beat-Locked Transient SFX Mix Standards (v3.0 Lock)
Verify every essay and Short cue array in automated unit tests:

| Cue Category | Remotion Volume Range | Notes |
| --- | --- | --- |
| **Hero impacts, explosions, stabs, reveals** | **`0.34–0.46`** | Lock to exact impact/flash frame (`flashFrame`) |
| **Whooshes, risers, ticks, clicks** | **`0.20–0.28`** | J-cut risers `4–6f` early (`apply_jcut_sfx_prelap`) |
| **Hard Ceiling (Speech Clarity)** | **`<= 0.50` cap** | Protects **`-14.0 LUFS / -1.0 dBTP`** VO intelligibility |

- **Minimum Cue Density:**
  - **10+ min essays:** **`>= 45` cues** distributed across every act (no empty final acts).
  - **45–60s Shorts:** **`>= 10` cues** aligned to whip cuts, reveals, and punchlines.
- **Asset Verification:** Every referenced `cue.file` must exist under `remotion-engine/public/` with `0 <= cue.from < outroStart`.

---

## 3. 4-Stem Cinema Mastering (`pipeline/audio_master.py`)

| Stem | Source | Signal Processing | Level / Target |
| --- | --- | --- | --- |
| **Stem 1 — Dialogue** | `--voice-source` WAV or video audio | `highpass_dialogue()` (75 Hz 4th-order Butterworth HPF) + SciPy STFT vocal presence (`300–3400 Hz`) | Anchor stem (`-16.0 LUFS` documentary / `-14.0 LUFS` Shorts) |
| **Stem 2 — Environment Ambience** | `--props <json>` `shots[].environment` -> `pipeline/sfx/ambience/<env>.ogg\|wav\|mp3` or synth bed | Band-shaped stereo room tone, `0.4s` equal-power crossfades | `-28 dB` base, `-4 dB` speech duck |
| **Stem 3 — Action & Foley SFX** | `--cues <json>` (`file`, `gain_db`, `max_dur_s`) | CC0 `pipeline/sfx/`, drop-in `pipeline/sfx/cinematic/<name>.wav`, or cached `_synth_<name>.wav`; `30ms` fade-out | `-13 dB` to `-4 dB` |
| **Stem 4 — BGM / Score** | `--music <file\|dir>` or `--cinematic-score` | `65 Hz` HPF + felt-piano motifs + `apply_vocal_pocket_eq()` + STFT speech ducking + silence drops + Climax major-key resolution | `-20.5 dB` base score |

- **STFT Vocal "Ears" & Pocket EQ:** `compute_vocal_presence()` (`48 kHz`, `nperseg=1024`, `noverlap=512`, `300–3400 Hz`, 50 ms attack / 280 ms release); `apply_vocal_pocket_eq()` carves `-5.0 dB` at `380–2800 Hz` under active speech.
- **Varied Act Stingers:** Rotate tone-matched stingers (`impact/fs-177242-cinematic-impact.ogg`, `cinematic/act_chime_warm.wav`, `cinematic/act_swell_dark.wav`, `cinematic/heartbeat_thump.wav`) — never repeat the same harsh boom on every Act card.
- **Climax Major-Key Resolution:** For redemption finales, smoothly modulate minor tension to warm major resolution (`Eb major7 → Ab major9 → Bb`).
- **Two-Pass Loudness Gate:** Iterative FFmpeg `ebur128` normalization to target LUFS (`-16.0 LUFS` / `<= -4.0 dBFS` documentary master; `-14.0 LUFS` / `-1.0 dBTP` Shorts VO).

```powershell
py -3.14 pipeline/audio_master.py `
  --video output/<project>/<raw>.mp4 `
  --voice-source output/<project>/<vo_master>.wav `
  --cues output/<project>/cues.json `
  --props output/<project>/props.json `
  --cinematic-score `
  --out output/<project>/<master>.mp4 `
  --target-lufs -16.0
```
