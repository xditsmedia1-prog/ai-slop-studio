"""Build 100% ground-truth script-aligned 3D Cartoon Short timeline + per-cue SFX cues
for the Darth Vader psychological case study (VaderCartoonShort, 1920x1080 @ 30fps).

Reads output/vader_case_study/transcript_words_aligned.json (falling back to
transcript_words.json only if aligned transcript does not exist), emits:
  - output/vader_case_study/vader_3d_props.json
  - output/vader_case_study/cues.json
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

STUDIO_ROOT = Path(__file__).resolve().parent.parent
WORK_DIR = STUDIO_ROOT / "output" / "vader_case_study"

CONJUNCTIONS = {
    "and", "but", "or", "yet", "so", "because", "while", "when", "until",
    "before", "after", "that", "who", "which", "where", "instead", "just",
}

CAMERA_MOVES = [
    "dolly_in_slow",
    "orbit_left_3q",
    "low_angle_push",
    "orbit_right_3q",
    "crane_down_reveal",
    "whip_track_lateral",
    "macro_detail_tilt",
    "pull_back_wide",
]

ACT_ENV_DEFAULTS = {
    "01_cold_open": "imperial_corridor",
    "02_act_1": "tatooine_dunes",
    "03_act_2": "jedi_council",
    "04_act_3": "coruscant_opera",
    "05_act_4": "mustafar_ridge",
    "06_climax": "med_bay_slab",
}

ENV_LIGHTING = {
    "imperial_corridor": "cold_imperial_noir",
    "tatooine_dunes": "harsh_twin_sun_amber",
    "jedi_council": "sterile_temple_teal",
    "coruscant_opera": "velvet_crimson_chiaroscuro",
    "tusken_camp": "blood_moon_sandstorm",
    "mustafar_ridge": "volcanic_ember_rim",
    "med_bay_slab": "surgical_arc_cyan",
    "death_star_throne": "reactor_shaft_cobalt_gold",
}


def pick_sparse_callout(text: str) -> str:
    """Return a sparse lowercase reference-style pointer tag ONLY for specific characters, props, or locations; otherwise empty string."""
    low = text.lower()
    known = [
        ("micro-explosive", "micro-explosive"),
        ("detonated", "50-yard limit"),
        ("pod race", "mos espa · half freedom"),
        ("boarding ramp", "shmi · left behind"),
        ("12 jedi masters", "12 jedi masters"),
        ("missing shmi", "master yoda"),
        ("cult recruiter", "palpatine · coruscant"),
        ("he listened", "senator palpatine"),
        ("warning labels", "jedi vs palpatine"),
        ("tusken camp", "tusken camp"),
        ("shmi skywalker", "shmi skywalker"),
        ("opera box", "coruscant opera"),
        ("mace windu", "mace windu"),
        ("501st legion", "jedi temple · 501st"),
        ("chrome skiff", "mustafar landing pad"),
        ("obi-wan kenobi", "obi-wan kenobi"),
        ("her lungs", "padme amidala"),
        ("river bank", "mustafar lava bank"),
        ("medical droids", "med bay · coruscant"),
        ("copper wire", "conductive alloy"),
        ("lead-weighted", "lead-weighted boots"),
        ("helmet finally sealed", "the living coffin"),
        ("luke skywalker", "luke skywalker"),
        ("reactor shaft", "death star reactor"),
        ("watto", "tatooine · watto"),
    ]
    for needle, label in known:
        if needle in low:
            return label
    return ""


def build_phrases(words: list[dict[str, Any]], max_words: int = 7) -> list[dict[str, Any]]:
    phrases: list[dict[str, Any]] = []
    buf: list[dict[str, Any]] = []
    power = {
        "torture", "flaws", "chains", "iron", "betrayals", "ownership", "bomb",
        "terror", "incomplete", "evil", "discipline", "loneliness", "listened",
        "warmth", "broken", "died", "monster", "medicine", "panic", "chokes",
        "coffin", "lightning", "agony", "loved", "vader", "mustafar", "shmi",
        "padme", "luke", "tusken", "501st", "slaughtered",
    }

    def flush() -> None:
        if not buf:
            return
        text = " ".join(x["word"] for x in buf)
        hero_idx = 0
        best_score = -1.0
        for idx, x in enumerate(buf):
            cw = re.sub(r"[^a-z0-9]", "", x["word"].lower())
            sc = (10 if cw in power else 0) + (4 if any(ch.isdigit() for ch in cw) else 0) + len(cw) * 0.2
            if sc > best_score:
                best_score = sc
                hero_idx = idx
        phrases.append({
            "start": buf[0]["start"],
            "end": max(buf[-1]["end"], buf[0]["start"] + 0.35),
            "text": text,
            "heroWord": buf[hero_idx]["word"],
            "heroIndex": hero_idx,
            "words": list(buf),
        })
        buf.clear()

    for w in words:
        if buf:
            gap = w["start"] - buf[-1]["end"]
            same_sent = w.get("sentenceId") == buf[-1].get("sentenceId")
            ends_sent = buf[-1]["word"].endswith((".", "?", "!"))
            if not same_sent or len(buf) >= max_words or gap > 0.65 or (ends_sent and len(buf) >= 3):
                flush()
        buf.append(w)
    flush()
    return phrases


def split_words_clause_safe(words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Split word stream into natural beats without ever cutting mid-clause."""
    beats: list[dict[str, Any]] = []

    # First group strictly by sentenceId when available (one script line per group)
    groups: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []
    for w in words:
        sid = w.get("sentenceId")
        if cur and sid and cur[-1].get("sentenceId") != sid:
            groups.append(cur)
            cur = []
        elif cur and not sid and (cur[-1]["word"].endswith((".", "?", "!")) or (w["start"] - cur[-1]["end"]) >= 0.65):
            groups.append(cur)
            cur = []
        cur.append(w)
    if cur:
        groups.append(cur)

    for grp in groups:
        act = grp[0].get("act", "01_cold_open")
        emotion = grp[0].get("emotion", "serious")
        sid = grp[0].get("sentenceId", "")
        grp_dur = grp[-1]["end"] - grp[0]["start"]

        if act == "01_cold_open":
            # Hand-authored split at "reminding" inside the chest box / 9-year-old slave boy beat
            split_idx = next((idx for idx, x in enumerate(grp) if x["word"].lower().startswith("reminding")), None)
            if split_idx is not None and split_idx > 0:
                a, b = grp[:split_idx], grp[split_idx:]
                beats.append({
                    "act": act,
                    "emotion": emotion,
                    "sentenceId": f"{sid}a",
                    "start": float(a[0]["start"]),
                    "end": float(a[-1]["end"]),
                    "text": " ".join(x["word"] for x in a),
                    "words": a,
                })
                beats.append({
                    "act": act,
                    "emotion": "somber",
                    "sentenceId": f"{sid}b",
                    "start": float(b[0]["start"]),
                    "end": float(b[-1]["end"]),
                    "text": " ".join(x["word"] for x in b),
                    "words": b,
                })
                continue
            beats.append({
                "act": act,
                "emotion": emotion,
                "sentenceId": sid,
                "start": float(grp[0]["start"]),
                "end": float(grp[-1]["end"]),
                "text": " ".join(x["word"] for x in grp),
                "words": grp,
            })
            continue

        if grp_dur < 4.8:
            beats.append({
                "act": act,
                "emotion": emotion,
                "sentenceId": sid,
                "start": float(grp[0]["start"]),
                "end": float(grp[-1]["end"]),
                "text": " ".join(x["word"] for x in grp),
                "words": grp,
            })
            continue

        # Only split when dur >= 4.8s at punctuation OR before a conjunction, ensuring >= 2.2s remaining
        sub: list[dict[str, Any]] = []
        for idx, w in enumerate(grp):
            if sub:
                dur_so_far = sub[-1]["end"] - sub[0]["start"]
                rem_dur = grp[-1]["end"] - w["start"]
                prev_word = sub[-1]["word"]
                clean_next = re.sub(r"[^a-z]", "", w["word"].lower())
                at_punct = prev_word.endswith((",", ";", ":", "—", ".", "?", "!"))
                at_conj = clean_next in CONJUNCTIONS
                if dur_so_far >= 4.8 and rem_dur >= 2.0 and (at_punct or at_conj):
                    beats.append({
                        "act": act,
                        "emotion": emotion,
                        "sentenceId": sid,
                        "start": float(sub[0]["start"]),
                        "end": float(sub[-1]["end"]),
                        "text": " ".join(x["word"] for x in sub),
                        "words": list(sub),
                    })
                    sub.clear()
            sub.append(w)
        if sub:
            beats.append({
                "act": act,
                "emotion": emotion,
                "sentenceId": sid,
                "start": float(sub[0]["start"]),
                "end": float(sub[-1]["end"]),
                "text": " ".join(x["word"] for x in sub),
                "words": list(sub),
            })

    return beats


def resolve_cold_open_shot(beat: dict[str, Any]) -> dict[str, Any] | None:
    """Hand-authored 3D cartoon choreography for all Cold Open beats."""
    low = beat["text"].lower()
    emotion = beat["emotion"]

    # 1) Imperial corridor + Vader + 3 target pins ("three torture flaws")
    if "three torture flaws" in low:
        return {
            "shotId": "shot_001",
            "environment": "imperial_corridor",
            "cameraMove": "dolly_in_slow",
            "lightingMood": "cold_imperial_noir",
            "actors": [
                {"id": "vader", "character": "darth_vader", "position": [0.0, 0.0, 0.0], "rotationY": 0.18, "expression": "stoic_mask", "action": "idle_breathing", "scale": 1.12}
            ],
            "heroProp": "vader_suit_3pins",
            "calloutLabel": "darth vader",
            "calloutTag": "CASE FILE 04",
            "calloutSide": "left",
            "calloutTarget3D": [-0.42, 1.48, 0.22],
            "sfxBeatTag": "act_header",
        }

    # 2a) Low-angle Vader march ("unstoppable monster in a black cape")
    if "unstoppable monster" in low:
        return {
            "shotId": "shot_002",
            "environment": "imperial_corridor",
            "cameraMove": "low_angle_push",
            "lightingMood": "cold_imperial_noir",
            "actors": [
                {"id": "vader", "character": "darth_vader", "position": [0.0, -0.15, 0.45], "rotationY": -0.12, "expression": "menacing_mask", "action": "heavy_march_cape", "scale": 1.24}
            ],
            "heroProp": "blaster_bolts_incoming",
            "calloutLabel": "",
            "calloutTag": "",
            "calloutSide": "right",
            "calloutTarget3D": [0.15, 1.45, 0.35],
            "sfxBeatTag": "blaster_incoming",
        }

    # 2b) Low-angle Vader march + blaster bolt ricochets ("seven-foot shadow ... blaster fire")
    if "blaster fire" in low or "seven-foot shadow" in low:
        return {
            "shotId": "shot_003",
            "environment": "imperial_corridor",
            "cameraMove": "whip_track_lateral",
            "lightingMood": "crimson_spark_noir",
            "actors": [
                {"id": "vader", "character": "darth_vader", "position": [-0.25, -0.1, 0.35], "rotationY": 0.25, "expression": "menacing_mask", "action": "deflect_blaster_fire", "scale": 1.22}
            ],
            "heroProp": "blaster_ricochet_sparks",
            "calloutLabel": "",
            "calloutTag": "",
            "calloutSide": "right",
            "calloutTarget3D": [0.55, 1.25, 0.55],
            "sfxBeatTag": "blaster_ricochet",
        }

    # 3) Orbit reveal darkening corridor ("medical schematic")
    if "medical schematic" in low:
        return {
            "shotId": "shot_004",
            "environment": "imperial_corridor",
            "cameraMove": "orbit_left_3q",
            "lightingMood": "surgical_arc_cyan",
            "actors": [
                {"id": "vader", "character": "darth_vader", "position": [0.45, 0.0, 0.0], "rotationY": -0.45, "expression": "wireframe_overlay", "action": "tpose_diagnostic_scan", "scale": 1.05}
            ],
            "heroProp": "vader_medical_holo",
            "calloutLabel": "medical schematic",
            "calloutTag": "DIAGNOSTIC",
            "calloutSide": "right",
            "calloutTarget3D": [0.22, 1.25, 0.42],
        }

    # 4) Floor macro close-up lead weights clamping onto boots ("boots carried lead weights")
    if "lead weights" in low or "boots" in low:
        return {
            "shotId": "shot_005",
            "environment": "imperial_corridor",
            "cameraMove": "macro_detail_tilt",
            "lightingMood": "steel_floor_amber",
            "actors": [
                {"id": "vader_boots", "character": "darth_vader", "position": [0.0, -0.85, 0.9], "rotationY": 0.28, "expression": "none", "action": "boot_lead_clamp_slam", "scale": 1.45}
            ],
            "heroProp": "weighted_boots_clamps",
            "calloutLabel": "lead weights",
            "calloutTag": "FLAW 01",
            "calloutSide": "left",
            "calloutTarget3D": [-0.42, 0.22, 0.25],
            "sfxBeatTag": "lead_boots_thud",
        }

    # 5) Shoulder close-up peeling plate + burning orange skin grafts ("synthetic skin grafts")
    if "skin grafts" in low:
        return {
            "shotId": "shot_006",
            "environment": "med_bay_slab",
            "cameraMove": "orbit_right_3q",
            "lightingMood": "ember_burn_macro",
            "actors": [
                {"id": "vader_shoulder", "character": "darth_vader", "position": [-0.3, 0.25, 0.85], "rotationY": -0.35, "expression": "pain_flinch", "action": "peel_shoulder_plate", "scale": 1.38}
            ],
            "heroProp": "burning_skin_grafts",
            "calloutLabel": "skin grafts",
            "calloutTag": "FLAW 02",
            "calloutSide": "left",
            "calloutTarget3D": [-0.40, 0.22, 0.42],
        }

    # 6a) Pitch-dark macro close-up blinking chest box with real pulsing LEDs ("blinking chest box ... dark,")
    if "chest box" in low:
        return {
            "shotId": "shot_007a",
            "environment": "med_bay_slab",
            "cameraMove": "dolly_in_slow",
            "lightingMood": "pitch_dark_led_pulse",
            "actors": [
                {"id": "vader_torso", "character": "darth_vader", "position": [0.0, 0.05, 1.1], "rotationY": 0.05, "expression": "none", "action": "chest_led_triple_pulse", "scale": 1.48}
            ],
            "heroProp": "chest_box_leds",
            "calloutLabel": "chest unit",
            "calloutTag": "FLAW 03",
            "calloutSide": "right",
            "calloutTarget3D": [0.26, 0.14, 0.30],
            "sfxBeatTag": "chest_box_3pips",
        }

    # 6b) 9-year-old slave boy from Tatooine flashback beat ("reminding a 9-year-old slave boy...")
    if "reminding" in low or "slave boy" in low:
        return {
            "shotId": "shot_007b",
            "environment": "tatooine_dunes",
            "cameraMove": "low_angle_push",
            "lightingMood": "harsh_twin_sun_amber",
            "actors": [
                {"id": "anakin_kid", "character": "young_anakin", "position": [0.0, 0.0, 0.2], "rotationY": 0.14, "expression": "sad", "action": "stand_guarded", "scale": 1.02}
            ],
            "heroProp": "slave_collar_shadow",
            "calloutLabel": "anakin · age 9",
            "calloutTag": "TATOOINE",
            "calloutSide": "left",
            "calloutTarget3D": [-0.26, 0.92, 0.22],
        }

    # 7) Tatooine dunes + twin suns + Young Anakin + closing black iron bars ("traded desert sand for cold black iron")
    if "wearing chains" in low or "desert sand" in low:
        return {
            "shotId": "shot_008",
            "environment": "tatooine_dunes",
            "cameraMove": "pull_back_wide",
            "lightingMood": "harsh_twin_sun_amber",
            "actors": [
                {"id": "anakin_kid", "character": "young_anakin", "position": [0.0, 0.0, 0.0], "rotationY": 0.1, "expression": "sad", "action": "look_up_twin_suns", "scale": 1.0}
            ],
            "heroProp": "closing_iron_bars",
            "calloutLabel": "",
            "calloutTag": "",
            "calloutSide": "left",
            "calloutTarget3D": [0.0, 1.05, 0.45],
            "sfxBeatTag": "iron_bars_clank",
        }

    # 8) Mustafar lava ridge + whip-back rewind ("can't start on Mustafar at age 22")
    if "can't start on mustafar" in low or "age 22" in low:
        return {
            "shotId": "shot_009",
            "environment": "mustafar_ridge",
            "cameraMove": "vhs_rewind",
            "lightingMood": "volcanic_ember_rim",
            "actors": [
                {"id": "anakin_mustafar", "character": "anakin_knight", "position": [0.0, 0.0, 0.0], "rotationY": -0.25, "expression": "haunted_amber", "action": "whip_back_stance", "scale": 1.12}
            ],
            "heroProp": "mustafar_ember_ash",
            "calloutLabel": "anakin · age 22",
            "calloutTag": "MUSTAFAR",
            "calloutSide": "left",
            "calloutTarget3D": [-0.36, 1.15, 0.15],
            "sfxBeatTag": "vhs_rewind_mustafar",
        }

    # 9) Dark timeline corridor + 4 glowing monoliths + igniting red saber ("four quiet betrayals ... red blade")
    if "four quiet betrayals" in low or "red blade" in low:
        return {
            "shotId": "shot_010",
            "environment": "imperial_corridor",
            "cameraMove": "crane_down_reveal",
            "lightingMood": "crimson_monolith_corridor",
            "actors": [
                {"id": "vader", "character": "darth_vader", "position": [0.55, 0.0, 0.3], "rotationY": -0.32, "expression": "menacing_mask", "action": "ignite_crimson_saber", "scale": 1.1}
            ],
            "heroProp": "four_glowing_monoliths",
            "calloutLabel": "4 betrayals",
            "calloutTag": "TIMELINE",
            "calloutSide": "left",
            "calloutTarget3D": [-0.65, 1.35, -1.6],
            "sfxBeatTag": "saber_ignite_turn",
        }

    return {
        "environment": "imperial_corridor",
        "cameraMove": "orbit_left_3q",
        "lightingMood": "cold_imperial_noir",
        "actors": [{"id": "vader", "character": "darth_vader", "position": [0.0, 0.0, 0.0], "rotationY": 0.12, "expression": emotion, "action": "idle_breathing", "scale": 1.1}],
        "heroProp": "vader_suit_3pins",
        "calloutLabel": pick_sparse_callout(beat["text"]),
        "calloutTarget3D": [0.0, 1.3, 0.2],
    }


def map_act_shot(beat: dict[str, Any], shot_idx: int, prev_cam: str) -> dict[str, Any]:
    """Programmatically map Acts 1-4 and Climax sentences to the 7 cinematic 3D environments + bespoke props."""
    act = beat["act"]
    low = beat["text"].lower()
    emotion = beat["emotion"]

    # Choose environment by keyword + act context
    env = ACT_ENV_DEFAULTS.get(act, "jedi_council")
    if any(k in low for k in ("tusken", "hanging", "tent", "slaughtered", "camp", "died in his arms", "finish her sentence")):
        env = "tusken_camp"
    elif any(k in low for k in ("tatooine", "watto", "hutt", "pod race", "mos espa", "desert", "50 yards", "slave", "mother's freedom")):
        env = "tatooine_dunes"
    elif any(k in low for k in ("opera", "chancellor", "fairy tale", "cheating death", "three in the morning", "pregnant", "warning labels", "he listened", "patient grandfather", "cult recruiter", "hook was set", "mace windu raised a blade", "save padme", "two seconds of panic")):
        env = "coruscant_opera"
    elif any(k in low for k in ("12 jedi", "coruscant temple", "yoda", "10,000 knights", "mace windu", "jedi temple", "501st", "what have i done")):
        env = "jedi_council"
    elif any(k in low for k in ("mustafar", "skiff", "landing pad", "oxygen", "chokes", "river bank", "severed limbs", "i hate you")):
        env = "mustafar_ridge"
    elif any(k in low for k in ("medical droids", "coffin", "copper wire", "alloy", "lead-weighted", "breathing box", "helmet finally sealed", "23 years", "torture chamber")):
        env = "med_bay_slab"
    elif any(k in low for k in ("luke", "death star", "reactor shaft", "crown", "throne", "threw his lightsaber")):
        env = "death_star_throne"

    # Choose actors from mentioned characters + environment context
    actors: list[dict[str, Any]] = []
    if env == "tatooine_dunes":
        if "boarding ramp" in low:
            actors.append({"id": "anakin_kid", "character": "young_anakin", "position": [-0.72, 0.35, -0.35], "rotationY": 0.42, "expression": emotion, "action": "look_back_sad", "scale": 0.94})
            actors.append({"id": "shmi", "character": "shmi_skywalker", "position": [0.78, 0.0, 0.35], "rotationY": -0.45, "expression": "somber", "action": "reach_out", "scale": 1.0})
        else:
            actors.append({"id": "anakin_kid", "character": "young_anakin", "position": [-0.35, 0.0, 0.2], "rotationY": 0.22, "expression": emotion, "action": "stand_guarded", "scale": 0.95})
            if any(k in low for k in ("shmi", "mother", "both", "dust", "ticket")):
                actors.append({"id": "shmi", "character": "shmi_skywalker", "position": [0.55, 0.0, -0.25], "rotationY": -0.25, "expression": "somber", "action": "reach_out", "scale": 1.0})
            elif any(k in low for k in ("watto", "ownership", "hutt", "explosive", "50 yards")):
                actors.append({"id": "watto", "character": "watto_sil", "position": [0.75, 0.35, -0.15], "rotationY": -0.35, "expression": "calculating", "action": "hover_detonator", "scale": 0.95})
            elif "qui-gon" in low or "jedi tunic" in low:
                actors.append({"id": "quigon", "character": "qui_gon", "position": [0.65, 0.0, -0.1], "rotationY": -0.3, "expression": "stoic", "action": "board_ramp", "scale": 1.08})
    elif env == "jedi_council":
        hero_char = "young_anakin" if act == "02_act_1" else "anakin_knight"
        actors.append({"id": "anakin", "character": hero_char, "position": [-0.55, 0.0, 0.25], "rotationY": 0.28, "expression": emotion, "action": "look_to_masters" if hero_char == "young_anakin" else "kneel_conflicted", "scale": 0.98 if hero_char == "young_anakin" else 1.06})
        if "yoda" in low or "12 jedi" in low:
            actors.append({"id": "yoda", "character": "master_yoda", "position": [0.65, 0.1, -0.2], "rotationY": -0.35, "expression": "stern", "action": "council_lecture", "scale": 0.72})
        elif "mace windu" in low or "chancellor's door" in low:
            actors.append({"id": "windu", "character": "mace_windu", "position": [0.6, 0.0, 0.1], "rotationY": -0.4, "expression": "tense", "action": "raise_violet_blade", "scale": 1.1})
        else:
            actors.append({"id": "council", "character": "jedi_masters_trio", "position": [0.7, 0.0, -0.4], "rotationY": -0.3, "expression": "suspicious", "action": "loom_over", "scale": 1.05})
    elif env == "coruscant_opera":
        anakin_act = "anakin_padawan" if act == "03_act_2" else "anakin_knight"
        if any(k in low for k in ("mace windu", "chancellor's door", "raised a blade", "two seconds of panic")):
            actors.append({"id": "anakin", "character": "anakin_knight", "position": [-0.85, 0.0, 0.35], "rotationY": 0.45, "expression": "scared", "action": "whip_back_stance", "scale": 1.04})
            actors.append({"id": "windu", "character": "mace_windu", "position": [0.15, 0.0, 0.15], "rotationY": 0.35, "expression": "angry", "action": "raise_violet_blade", "scale": 1.08})
            actors.append({"id": "palpatine", "character": "chancellor_palpatine", "position": [0.9, -0.22, -0.15], "rotationY": -0.45, "expression": "smirk", "action": "lean_in_whisper", "scale": 1.0})
        else:
            actors.append({"id": "anakin", "character": anakin_act, "position": [-0.45, 0.0, 0.25], "rotationY": 0.35, "expression": emotion, "action": "listen_intently", "scale": 1.05})
            if "padme" in low and "palpatine" not in low:
                actors.append({"id": "padme", "character": "padme_amidala", "position": [0.45, 0.0, 0.2], "rotationY": -0.35, "expression": "tender", "action": "comfort_embrace", "scale": 1.02})
            else:
                actors.append({"id": "palpatine", "character": "chancellor_palpatine", "position": [0.48, 0.0, -0.05], "rotationY": -0.45, "expression": "warm_predator", "action": "lean_in_whisper", "scale": 1.06})
    elif env == "tusken_camp":
        actors.append({"id": "anakin", "character": "anakin_knight", "position": [-0.25, 0.0, 0.2], "rotationY": 0.2, "expression": "intense_grief", "action": "cradle_or_ignite_saber", "scale": 1.08})
        actors.append({"id": "shmi", "character": "shmi_skywalker", "position": [0.35, -0.25, 0.15], "rotationY": -0.2, "expression": "fading", "action": "collapse_in_arms", "scale": 0.98})
    elif env == "mustafar_ridge":
        actors.append({"id": "anakin", "character": "anakin_knight", "position": [-0.4, 0.0, 0.15], "rotationY": 0.35, "expression": "unhinged_amber", "action": "force_choke_or_duel", "scale": 1.08})
        if "padme" in low or "her lungs" in low or "stopped her heart" in low:
            actors.append({"id": "padme", "character": "padme_amidala", "position": [0.55, 0.05, 0.25], "rotationY": -0.35, "expression": "terrified", "action": "clutch_throat", "scale": 1.0})
        else:
            actors.append({"id": "obiwan", "character": "obi_wan", "position": [0.6, 0.12, -0.15], "rotationY": -0.4, "expression": "heartbroken", "action": "high_ground_guard", "scale": 1.08})
    elif env == "med_bay_slab":
        actors.append({"id": "vader", "character": "darth_vader", "position": [0.0, 0.0, 0.1], "rotationY": 0.12, "expression": emotion, "action": "slab_assembly_or_lightning", "scale": 1.15})
        if "palpatine" in low or "emperor" in low or "lightning" in low:
            actors.append({"id": "emperor", "character": "emperor_palpatine", "position": [0.85, 0.0, -0.25], "rotationY": -0.5, "expression": "cruel_grin", "action": "watch_mask_seal", "scale": 1.05})
    else:  # death_star_throne
        actors.append({"id": "vader", "character": "darth_vader", "position": [-0.35, 0.0, 0.15], "rotationY": 0.25, "expression": "conflicted_mask", "action": "lift_hand" if "reactor shaft" in low else "idle_breathe", "scale": 1.16})
        if "luke" in low or "son" in low:
            actors.append({"id": "luke", "character": "luke_skywalker", "position": [0.65, -0.05, 0.3], "rotationY": -0.38, "expression": "calm_resolve", "action": "toss_green_saber", "scale": 1.02})
        else:
            palp_y = 0.85 if "reactor shaft" in low else 0.25
            actors.append({"id": "emperor", "character": "emperor_palpatine", "position": [0.38, palp_y, -0.15], "rotationY": -0.45, "expression": "shocked", "action": "throne_arc_lightning", "scale": 1.04})

    # Choose bespoke Act 1-6 heroProp
    hero_prop = "none"
    if "50 yards" in low:
        hero_prop = "perimeter_red_line"
    elif any(k in low for k in ("pod race", "half a ticket", "boarding ramp")):
        hero_prop = "half_ticket_ramp"
    elif any(k in low for k in ("explosive", "bomb", "detonated", "capsule")):
        hero_prop = "slave_tracker_capsule"
    elif "12 jedi" in low or "yoda" in low or "10,000 knights" in low:
        hero_prop = "jedi_council_ring"
    elif env == "tusken_camp":
        hero_prop = "tusken_camp_embers"
    elif "hook was set" in low or "smiled in the shadows" in low:
        hero_prop = "palpatine_shadow_hook"
    elif any(k in low for k in ("three in the morning", "dying in childbirth", "ignored a dream", "same warning")):
        hero_prop = "nightmare_vignette_ring"
    elif any(k in low for k in ("fairy tale", "opera box", "heard medicine")):
        hero_prop = "opera_luminous_orbs"
    elif any(k in low for k in ("mace windu", "raised a blade", "two seconds of panic")):
        hero_prop = "windu_violet_saber"
    elif "501st" in low:
        hero_prop = "march_501st_shadows"
    elif any(k in low for k in ("chrome skiff", "ship's ramp", "landing pad")):
        hero_prop = "naboo_skiff_ramp"
    elif any(k in low for k in ("severed limbs", "i hate you", "crack in his voice", "destroyed everything")):
        hero_prop = "mustafar_river_ash"
    elif any(k in low for k in ("lightning", "copper wire", "conductive", "alloy")):
        hero_prop = "force_lightning_arcs"
    elif any(k in low for k in ("bolted that mask", "sealing a coffin", "helmet finally sealed")):
        hero_prop = "vader_mask_descent"
    elif any(k in low for k in ("boots", "breathing box", "helmet", "mask")):
        hero_prop = "vader_helmet_clamp"
    elif "threw his lightsaber" in low:
        hero_prop = "throne_saber_toss"
    elif "reactor shaft" in low:
        hero_prop = "reactor_shaft_glow"
    elif any(k in low for k in ("saber", "blade", "duel", "jedi code")):
        hero_prop = "saber_clash_sparks"
    elif any(k in low for k in ("chains", "45 years")):
        hero_prop = "broken_chains_halo"

    # Choose dramatic Act-appropriate lightingMood
    lighting_mood = ENV_LIGHTING.get(env, "cold_imperial_noir")
    if act == "03_act_2" and any(k in low for k in ("warning labels", "unconditional warmth", "held back", "patient grandfather", "praised anakin")):
        lighting_mood = "split_amber_steel"
    elif "hook was set" in low or "smiled in the shadows" in low:
        lighting_mood = "shadow_smile_rim"
    elif any(k in low for k in ("three in the morning", "dying in childbirth", "same warning")):
        lighting_mood = "nightmare_3am_red"
    elif env == "tusken_camp":
        lighting_mood = "tusken_ember_night"

    # Rotate cameraMove strictly so consecutive shots NEVER share a camera angle (never emit vhs_rewind here)
    candidates = [m for m in CAMERA_MOVES if m != prev_cam]
    camera_move = candidates[shot_idx % len(candidates)]

    callout_target = [0.0, 1.18, 0.25] if hero_prop == "none" else [0.22, 0.95, 0.45]

    return {
        "environment": env,
        "cameraMove": camera_move,
        "lightingMood": lighting_mood,
        "actors": actors,
        "heroProp": hero_prop,
        "calloutLabel": pick_sparse_callout(beat["text"]),
        "calloutTarget3D": callout_target,
    }


def build_sfx_cues(shots: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Emit restrained, story-driven per-cue SFX using exact files inside pipeline/sfx/."""
    cues: list[dict[str, Any]] = []
    prev_act = ""

    for idx, sh in enumerate(shots):
        t = float(sh["t"])
        act = sh["act"]
        tag = sh.get("sfxBeatTag", "")
        low = sh["spokenLine"].lower()

        if act != prev_act:
            cues.append({
                "t": round(t, 2),
                "type": "reveal",
                "file": "impact/fs-177242-cinematic-impact.ogg",
                "gain_db": -6.5,
                "max_dur_s": 1.6,
                "reason": f"Chapter header: {act} ({sh['calloutLabel']})",
            })
            prev_act = act
            continue

        if tag == "blaster_incoming":
            cues.append({
                "t": round(t + 0.55, 2),
                "type": "impact",
                "file": "cinematic/blaster_ricochet.wav",
                "gain_db": -12.0,
                "max_dur_s": 0.38,
                "reason": "Incoming blaster bolt zip & metallic deflection",
            })
        elif tag == "blaster_ricochet":
            for offset_s in (0.35, 1.45, 2.55):
                cues.append({
                    "t": round(t + offset_s, 2),
                    "type": "impact",
                    "file": "cinematic/blaster_ricochet.wav",
                    "gain_db": -12.0,
                    "max_dur_s": 0.38,
                    "reason": "Blaster bolt armor ricochet spark",
                })
        elif tag == "lead_boots_thud":
            cues.append({
                "t": round(t + 0.35, 2),
                "type": "movement",
                "file": "impact/kenney-impact-impactpunch-heavy-000.ogg",
                "gain_db": -4.0,
                "max_dur_s": 0.45,
                "reason": "Lead boots heavy clamp thud",
            })
        elif tag == "chest_box_3pips":
            for offset_s, pip_num in ((0.3, 1), (1.4, 2), (2.5, 3)):
                cues.append({
                    "t": round(t + offset_s, 2),
                    "type": "appear",
                    "file": "cinematic/medical_pip.wav",
                    "gain_db": -13.0,
                    "max_dur_s": 0.12,
                    "reason": f"Chest box LED pip #{pip_num}",
                })
        elif tag == "iron_bars_clank":
            cues.append({
                "t": round(t + 1.8, 2),
                "type": "impact",
                "file": "cinematic/iron_clank.wav",
                "gain_db": -11.0,
                "max_dur_s": 0.45,
                "reason": "Closing black iron bars heavy clank",
            })
        elif tag == "vhs_rewind_mustafar":
            cues.append({
                "t": 46.2,
                "type": "error_or_tech",
                "file": "glitch/fs-339521-vhs-rewind-forward-and-eject.ogg",
                "gain_db": -5.5,
                "max_dur_s": 0.75,
                "reason": "Mustafar age 22 flashback rewind",
            })
        elif tag == "saber_ignite_turn":
            cues.append({
                "t": 52.1,
                "type": "riser",
                "file": "riser/fs-685256-riser-sound-effect-short-wav.ogg",
                "gain_db": -9.0,
                "max_dur_s": 2.3,
                "reason": "4 betrayals crimson saber ignition riser peaking at 54.3s",
            })
            cues.append({
                "t": 54.3,
                "type": "impact",
                "file": "cinematic/saber_ignite.wav",
                "gain_db": -9.0,
                "max_dur_s": 2.0,
                "reason": "4 betrayals crimson saber plasma ignition",
            })
            cues.append({
                "t": 54.4,
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -7.0,
                "max_dur_s": 1.2,
                "reason": "Red blade ignite dramatic impact",
            })
        elif "50 yards past the compound gate" in low:
            cues.append({
                "t": round(t + 1.4, 2),
                "type": "appear",
                "file": "cinematic/medical_pip.wav",
                "gain_db": -12.0,
                "max_dur_s": 0.14,
                "reason": "Act 1 perimeter tracker warning pip",
            })
        elif "pod race" in low:
            cues.append({
                "t": round(t + 2.1, 2),
                "type": "whoosh",
                "file": "whoosh/fs393811.ogg",
                "gain_db": -12.5,
                "max_dur_s": 0.45,
                "reason": "Act 1 Mos Espa pod race pass",
            })
        elif "12 jedi masters" in low:
            cues.append({
                "t": round(t + 2.4, 2),
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -10.5,
                "max_dur_s": 1.1,
                "reason": "Act 1 Jedi Council chamber solemn weight",
            })
        elif "tusken camp" in low:
            cues.append({
                "t": round(t + 1.2, 2),
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -9.0,
                "max_dur_s": 1.1,
                "reason": "Act 2 Tusken camp shock reveal",
            })
        elif "slaughtered every man" in low:
            cues.append({
                "t": round(t + 0.6, 2),
                "type": "impact",
                "file": "cinematic/saber_ignite.wav",
                "gain_db": -11.0,
                "max_dur_s": 1.5,
                "reason": "Act 2 dark saber ignition in Tusken night",
            })
        elif "hook was set" in low:
            cues.append({
                "t": round(t + 5.2, 2),
                "type": "riser",
                "file": "riser/fs-685256-riser-sound-effect-short-wav.ogg",
                "gain_db": -12.5,
                "max_dur_s": 1.8,
                "reason": "Act 2 Palpatine shadow hook swell",
            })
        elif "three in the morning" in low:
            cues.append({
                "t": round(t + 1.6, 2),
                "type": "movement",
                "file": "cinematic/heartbeat_thump.wav",
                "gain_db": -7.5,
                "max_dur_s": 0.8,
                "reason": "Act 3 3:00 AM nightmare heartbeat pulse",
            })
        elif "mace windu raised a blade" in low:
            cues.append({
                "t": round(t + 2.2, 2),
                "type": "impact",
                "file": "cinematic/saber_ignite.wav",
                "gain_db": -10.5,
                "max_dur_s": 1.4,
                "reason": "Act 3 Windu amethyst blade ignite",
            })
        elif "two seconds of panic" in low:
            cues.append({
                "t": round(t + 0.4, 2),
                "type": "movement",
                "file": "cinematic/heartbeat_thump.wav",
                "gain_db": -7.0,
                "max_dur_s": 0.8,
                "reason": "Act 3 two seconds of panic double-pulse",
            })
        elif "501st legion" in low:
            cues.append({
                "t": round(t + 1.4, 2),
                "type": "movement",
                "file": "impact/kenney-impact-impactpunch-heavy-000.ogg",
                "gain_db": -7.5,
                "max_dur_s": 0.5,
                "reason": "Act 4 501st Temple march heavy stomp",
            })
        elif "chokes the oxygen" in low:
            cues.append({
                "t": round(t + 2.8, 2),
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -8.5,
                "max_dur_s": 1.1,
                "reason": "Act 4 Mustafar Force choke impact",
            })
        elif "i hate you" in low:
            cues.append({
                "t": round(t + 1.2, 2),
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -7.0,
                "max_dur_s": 1.3,
                "reason": "Act 4 Mustafar river bank emotional climax",
            })
        elif "bolted that mask" in low:
            cues.append({
                "t": round(t + 2.4, 2),
                "type": "error_or_tech",
                "file": "cinematic/mask_seal.wav",
                "gain_db": -8.0,
                "max_dur_s": 0.9,
                "reason": "Climax Vader mask surgical bolt & seal",
            })
        elif "force lightning was palpatine" in low:
            cues.append({
                "t": round(t + 0.6, 2),
                "type": "impact",
                "file": "cinematic/force_lightning.wav",
                "gain_db": -8.5,
                "max_dur_s": 1.2,
                "reason": "Climax Force lightning copper-wire arc",
            })
        elif "helmet finally sealed" in low:
            cues.append({
                "t": round(t + 1.2, 2),
                "type": "error_or_tech",
                "file": "cinematic/mask_seal.wav",
                "gain_db": -8.5,
                "max_dur_s": 0.9,
                "reason": "Climax permanent helmet lock seal",
            })
        elif "threw his lightsaber" in low:
            cues.append({
                "t": round(t + 1.4, 2),
                "type": "impact",
                "file": "cinematic/iron_clank.wav",
                "gain_db": -10.5,
                "max_dur_s": 0.45,
                "reason": "Climax Luke tossed lightsaber clatter on obsidian floor",
            })
        elif "broke 45 years" in low:
            cues.append({
                "t": round(t + 0.4, 2),
                "type": "impact",
                "file": "impact/fs-222517-dramatic-hit.ogg",
                "gain_db": -7.5,
                "max_dur_s": 1.2,
                "reason": "Climax breaking 45 years of chains",
            })

    return cues


def main() -> None:
    aligned_path = WORK_DIR / "transcript_words_aligned.json"
    legacy_path = WORK_DIR / "transcript_words.json"

    if aligned_path.exists():
        data = json.loads(aligned_path.read_text(encoding="utf-8"))
        words: list[dict[str, Any]] = data["words"]
        acts: list[dict[str, Any]] = data.get("acts", [])
        total_dur = float(data.get("totalDuration") or (words[-1]["end"] + 0.5))
        source_name = aligned_path.name
    elif legacy_path.exists():
        words = json.loads(legacy_path.read_text(encoding="utf-8"))
        acts = []
        total_dur = round(float(words[-1]["end"]) + 0.35, 3) if words else 620.71
        source_name = legacy_path.name
    else:
        raise FileNotFoundError(f"Missing both {aligned_path} and {legacy_path}")

    beats = split_words_clause_safe(words)
    shots: list[dict[str, Any]] = []
    prev_cam = ""

    for i, beat in enumerate(beats):
        t0 = 0.0 if i == 0 else round(shots[-1]["t"] + shots[-1]["dur"], 3)
        t1 = float(beats[i + 1]["start"]) if i + 1 < len(beats) else total_dur
        dur = max(1.6, round(t1 - t0, 3))
        if t0 >= total_dur - 0.35:
            break

        if beat["act"] == "01_cold_open":
            spec = resolve_cold_open_shot(beat)
            assert spec is not None
            if spec["cameraMove"] == prev_cam and spec["cameraMove"] != "vhs_rewind":
                spec["cameraMove"] = next(m for m in CAMERA_MOVES if m != prev_cam)
        else:
            spec = map_act_shot(beat, i, prev_cam)

        # Enforce zero vhs_rewind outside explicit flashback lines
        low = beat["text"].lower()
        if spec["cameraMove"] == "vhs_rewind" and ("can't start on mustafar" not in low and "13 years" not in low):
            spec["cameraMove"] = "orbit_left_3q" if prev_cam != "orbit_left_3q" else "dolly_in_slow"

        prev_cam = spec["cameraMove"]
        default_id = f"shot_{len(shots) + 1:03d}"
        if any(s["id"] == "shot_007b" for s in shots) and beat["act"] != "01_cold_open":
            default_id = f"shot_{len(shots):03d}"
        shot_obj: dict[str, Any] = {
            "id": spec.get("shotId", default_id),
            "act": beat["act"],
            "t": round(t0, 3),
            "dur": round(dur, 3),
            "environment": spec["environment"],
            "cameraMove": spec["cameraMove"],
            "lightingMood": spec["lightingMood"],
            "actors": spec["actors"],
            "heroProp": spec["heroProp"],
            "calloutLabel": spec["calloutLabel"],
            "calloutTag": spec.get("calloutTag", ""),
            "calloutSide": spec.get("calloutSide", "left"),
            "calloutTarget3D": spec["calloutTarget3D"],
            "emotion": beat["emotion"],
            "spokenLine": beat["text"],
        }
        if "sfxBeatTag" in spec:
            shot_obj["sfxBeatTag"] = spec["sfxBeatTag"]
        shots.append(shot_obj)

    if shots:
        shots[-1]["dur"] = round(max(1.5, total_dur - shots[-1]["t"]), 3)

    cues = build_sfx_cues(shots)
    # Remove internal sfxBeatTag from final Remotion props JSON
    clean_shots = [{k: v for k, v in sh.items() if k != "sfxBeatTag"} for sh in shots]

    phrases = build_phrases(words, max_words=7)
    props = {
        "projectTitle": "DarthVader_3DCartoonShort",
        "sourceTranscript": source_name,
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "durationInSeconds": round(total_dur, 3),
        "acts": acts,
        "shots": clean_shots,
        "phrases": phrases,
    }

    out_props = WORK_DIR / "vader_3d_props.json"
    out_cues = WORK_DIR / "cues.json"
    out_props.write_text(json.dumps(props, indent=2), encoding="utf-8")
    out_cues.write_text(json.dumps(cues, indent=2), encoding="utf-8")

    # Also write Cold Open cues slice for preview convenience
    cold_end = next((a["end"] for a in acts if a["act"] == "01_cold_open"), 60.0)
    cues_co = [c for c in cues if c["t"] < cold_end]
    (WORK_DIR / "cues_cold_open.json").write_text(json.dumps(cues_co, indent=2), encoding="utf-8")

    print(f"Loaded {source_name} ({len(words)} words, {total_dur:.2f}s)")
    print(f"Wrote {out_props} ({len(clean_shots)} 3D shots, {len(phrases)} caption phrases)")
    print(f"Wrote {out_cues} ({len(cues)} per-cue SFX entries; {len(cues_co)} in Cold Open)")


if __name__ == "__main__":
    main()
