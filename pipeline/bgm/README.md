# Dynamic Multi-Mood BGM Drop-In Library (`pipeline/bgm/`)

Drop user-supplied, copyright-safe `.wav`, `.mp3`, or `.ogg` music loops/tracks into the 6 standard mood buckets below. Do **not** commit large binary audio files to git (already ignored by `.gitignore`).

When a mood folder is empty, `pipeline/bgm_director.py` automatically falls back to deterministic, musical NumPy/SciPy stereo 48 kHz synthesis matching each mood's tempo, chord voicing, and harmonic texture.

## 6 Mood Buckets

| Folder | Mood ID | Typical Use |
|---|---|---|
| `pipeline/bgm/mystery_pulse/` | `mystery_pulse` | Hooks, theories, investigative setups (74 BPM pulsing tension) |
| `pipeline/bgm/lore_wonder/` | `lore_wonder` | Backstory, origins, cosmic reveals (68 BPM warm pads & keys) |
| `pipeline/bgm/hero_march/` | `hero_march` | Rallies, heroic entrances, turning points (96 BPM orchestral fifths) |
| `pipeline/bgm/dread_doom/` | `dread_doom` | Villain reveals, incursions, threats (62 BPM sub-brass minor dread) |
| `pipeline/bgm/combat_surge/` | `combat_surge` | Battles, chase beats, clashing powers (124 BPM percussive bass drive) |
| `pipeline/bgm/twist_drop/` | `twist_drop` | Near-silence tension floor (`-26 dB`) right before twists/punchlines |

## Example `bgm_timeline.json`

```json
[
  { "mood": "mystery_pulse", "startSec": 0.0, "endSec": 12.0 },
  { "mood": "dread_doom", "startSec": 12.0, "endSec": 26.0, "transition": "impact_cut" },
  { "mood": "lore_wonder", "startSec": 26.0, "endSec": 40.0, "transition": "crossfade", "transitionSec": 1.8 },
  { "mood": "twist_drop", "startSec": 40.0, "endSec": 42.5, "transition": "silence_drop", "dropSec": 0.9 }
]
```

## CLI Usage

```powershell
py -3.14 pipeline/bgm_director.py `
  --timeline output/my_ep/bgm_timeline.json `
  --vo remotion-engine/public/audio/my_ep/my_ep_master_vo.wav `
  --out-wav remotion-engine/public/audio/my_ep/bgm_dynamic_master.wav `
  --out-energy output/my_ep/audio_energy.json `
  --fps 30
```
