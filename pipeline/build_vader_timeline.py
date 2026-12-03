"""Build synced 16:9 Remotion documentary timeline + restrained anti-slop SFX cues
for the 10-minute Darth Vader case study from Whisper word timestamps.

Every beat runs 2.2s - 4.8s synced directly to Whisper sentence pauses and cycles
through distinct camera/layout modes so no two consecutive cuts feel static.
"""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

STUDIO_ROOT = Path(__file__).resolve().parent.parent
WORK_DIR = STUDIO_ROOT / "output" / "vader_case_study"


def find_word_time(words: list[dict[str, Any]], phrase: str, after_t: float = 0.0) -> float | None:
    tokens = [re.sub(r"[^a-z0-9]", "", t.lower()) for t in phrase.split() if t.strip()]
    if not tokens:
        return None
    norm = [re.sub(r"[^a-z0-9]", "", w["word"].lower()) for w in words]
    for i in range(len(words) - len(tokens) + 1):
        if words[i]["start"] < after_t:
            continue
        if all(norm[i + j] == tokens[j] or tokens[j] in norm[i + j] for j in range(len(tokens))):
            return float(words[i]["start"])
    return None


def build_phrases(words: list[dict[str, Any]], max_words: int = 7) -> list[dict[str, Any]]:
    phrases: list[dict[str, Any]] = []
    buf: list[dict[str, Any]] = []
    power = {
        "torture", "flaws", "floors", "chains", "iron", "betrayals", "ownership", "bomb",
        "terror", "incomplete", "evil", "discipline", "loneliness", "listened",
        "warmth", "broken", "died", "monster", "medicine", "panic", "chokes",
        "coffin", "lightning", "agony", "loved", "vader", "mustafar", "shmi", "padme", "luke",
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
            "end": max(buf[-1]["end"], buf[0]["start"] + 0.4),
            "text": text,
            "heroWord": buf[hero_idx]["word"],
            "heroIndex": hero_idx,
            "words": list(buf),
        })
        buf.clear()

    for w in words:
        if buf:
            gap = w["start"] - buf[-1]["end"]
            ends_sent = buf[-1]["word"].endswith((".", "?", "!"))
            if len(buf) >= max_words or gap > 0.65 or (ends_sent and len(buf) >= 3):
                flush()
        buf.append(w)
    flush()
    return phrases


def build_sentences(words: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Group Whisper words into natural spoken sentences/beats (2.2s - 5.2s)."""
    sents: list[dict[str, Any]] = []
    buf: list[dict[str, Any]] = []

    def flush() -> None:
        if not buf:
            return
        text = re.sub(r"\s+-\s*", "-", " ".join(x["word"] for x in buf)).strip()
        sents.append({"start": float(buf[0]["start"]), "end": float(buf[-1]["end"]), "text": text})
        buf.clear()

    for w in words:
        if buf:
            dur = w["end"] - buf[0]["start"]
            gap = w["start"] - buf[-1]["end"]
            ends = buf[-1]["word"].endswith((".", "?", "!"))
            if (ends and dur >= 2.0) or gap >= 0.55 or dur >= 4.8:
                flush()
        buf.append(w)
    flush()
    return sents


def pick_headline(text: str) -> str:
    """Extract a punchy, grammatical 2-4 word editorial headline from a spoken sentence."""
    low = text.lower()
    known = [
        ("torture", "3 TORTURE FLAWS"), ("unstoppable monster", "UNSTOPPABLE MONSTER"),
        ("seven-foot shadow", "SEVEN-FOOT SHADOW"), ("medical schematic", "MEDICAL SCHEMATIC"),
        ("boots", "WEIGHTED BOOTS"), ("skin grafts", "24/7 BURNING GRAFTS"),
        ("chest box", "BLINKING CHEST BOX"), ("chains", "TRADED CHAINS"),
        ("hollow machine", "HOLLOW MACHINE"), ("betrayals", "4 QUIET BETRAYALS"),
        ("ownership", "BORN AS PROPERTY"), ("not metaphorically", "ON PAPER"),
        ("micro-explosive", "UNDER THEIR SKIN"), ("detonated", "50-YARD LIMIT"),
        ("nervous system", "CHILDHOOD FEAR"), ("love equals", "LOVE = TERROR"),
        ("pod race", "HALF A TICKET"), ("ticket", "INCOMPLETE FREEDOM"),
        ("dust", "LEFT BEHIND"), ("12 jedi", "12 MASTERS · 0 HELP"),
        ("10,000", "ZERO RESCUE"), ("missing shmi", "PATH TO EVIL"),
        ("sit with that", "NO SANCTUARY"), ("discipline", "BURIED ALIVE"),
        ("cult recruiter", "THE CRACK: LONELINESS"), ("he listened", "HE LISTENED"),
        ("warning labels", "JEDI VS PALPATINE"), ("warmth", "UNCONDITIONAL WARMTH"),
        ("tusken", "TATOOINE NIGHTMARE"), ("jedi code died", "THE CODE DIED"),
        ("hook was set", "THE HOOK WAS SET"), ("craved galactic", "NOT FOR POWER"),
        ("three in the morning", "3:00 AM NIGHTMARE"), ("rejoice", "PURE CRUELTY"),
        ("medicine", "HE HEARD MEDICINE"), ("mace windu", "2 SECONDS OF PANIC"),
        ("what have i done", "NO WAY BACK"), ("mustafar", "FINAL FRACTURE"),
        ("chokes", "THE CRUEL LOOP"), ("i hate you", "EVERYTHING LOST"),
        ("coffin", "SEALING A COFFIN"), ("lightning", "CONDUCTIVE ALLOY"),
        ("23 years", "23 YEARS IN PAIN"), ("self-hatred", "CONTAINED BY GUILT"),
        ("luke skywalker", "STILL ALIVE"), ("nobody loved him", "CHAINS BROKEN"),
    ]
    for needle, label in known:
        if needle in low:
            return label
    clean = re.sub(r"[^A-Za-z0-9'\s-]", "", text).strip()
    stop = {"you", "the", "and", "that", "this", "with", "from", "into", "for", "was", "were", "are", "his", "her", "they", "their", "just", "when", "what", "who", "about", "there", "never", "didn't", "don't", "couldn't", "have", "want"}
    words = [w for w in clean.split() if len(w) > 2 and w.lower() not in stop]
    picked = words[:3] if len(words) >= 3 else clean.split()[:3]
    return " ".join(picked).upper() or "CASE EVIDENCE"


def main() -> None:
    words = json.loads((WORK_DIR / "transcript_words.json").read_text(encoding="utf-8"))
    total_dur = 620.71

    t_act1 = find_word_time(words, "born into ownership", 35.0) or 55.6
    t_act2 = find_word_time(words, "cult recruiter", 120.0) or 171.6
    t_act3 = find_word_time(words, "craved galactic power", 240.0) or 294.2
    t_act4 = find_word_time(words, "turned frantic", 360.0) or 416.5
    t_climax = find_word_time(words, "hidden flaws inside", 460.0) or 504.3

    chapters = [
        (0.0, t_act1, "CASE FILE 04 · COLD OPEN", "dark"),
        (t_act1, t_act2, "ACT 1 · THE PROPERTY TAG", "paper"),
        (t_act2, t_act3, "ACT 2 · THE GROOMING TRAP", "dark"),
        (t_act3, t_act4, "ACT 3 · PROPHECY OF GRIEF", "blueprint"),
        (t_act4, t_climax, "ACT 4 · THE MIRROR ON MUSTAFAR", "dark"),
        (t_climax, total_dur, "CLIMAX · THE LIVING COFFIN", "dark"),
    ]

    def chapter_for(t: float) -> tuple[str, str, int]:
        for idx, (a, b, label, base_theme) in enumerate(chapters):
            if a <= t < b:
                return label, base_theme, idx
        return chapters[-1][2], chapters[-1][3], len(chapters) - 1

    sents = build_sentences(words)
    # Build continuous non-overlapping scenes across 0 .. total_dur
    mode_cycle_open = ["dossier_slam", "wireframe_3d_hero", "closeup_stickman", "full_blueprint", "dossier_slam", "vhs_rewind"]
    mode_cycle_acts = ["closeup_stickman", "dossier_slam", "full_blueprint", "comparison_split", "wireframe_3d_hero", "dossier_slam"]

    scenes: list[dict[str, Any]] = []
    sfx_cues: list[dict[str, Any]] = []
    prev_chap_idx = -1

    for i, s in enumerate(sents):
        t0 = 0.0 if i == 0 else scenes[-1]["t"] + scenes[-1]["dur"]
        t1 = sents[i + 1]["start"] if i + 1 < len(sents) else total_dur
        dur = max(1.6, round(t1 - t0, 2))
        if t0 >= total_dur - 0.5:
            break

        chap_label, chap_theme, chap_idx = chapter_for(t0)
        low = s["text"].lower()

        # Context-aware mode selection (never repeat the same layout twice in a row)
        if "rewind" in low or "cannot start" in low or "13 years" in low or "desert nightmare" in low or "twenty years" in low:
            mode = "vhs_rewind"
        elif any(k in low for k in ("schematic", "blueprint", "armor", "helmet", "boots", "chest", "coffin", "lightning", "alloy")):
            mode = "wireframe_3d_hero"
        elif any(k in low for k in ("jedi", "palpatine", "warmth", "warning labels", "both", "instead")):
            mode = "comparison_split"
        elif any(k in low for k in ("micro", "transmitter", "wire", "yards", "code", "loop", "trap")):
            mode = "full_blueprint"
        elif i % 3 == 0:
            mode = "closeup_stickman"
        else:
            pool = mode_cycle_open if chap_idx == 0 else mode_cycle_acts
            mode = pool[i % len(pool)]

        if scenes and scenes[-1]["mode"] == mode:
            mode = "closeup_stickman" if mode != "closeup_stickman" else "dossier_slam"

        # Theme & Pose (mix paper + blueprint + dark intentionally so visuals stay fresh)
        theme = "blueprint" if mode in ("full_blueprint", "wireframe_3d_hero") else ("paper" if (mode in ("dossier_slam", "comparison_split") or i % 3 == 1) else "dark")
        if mode == "vhs_rewind":
            theme = "dark"

        pose = "dossier"
        if any(k in low for k in ("terrified", "panic", "slaughtered", "snaps", "chokes", "detonated")):
            pose = "shocked"
        elif any(k in low for k in ("mother", "shmi", "grief", "died", "wept", "hated", "hatred", "screaming", "chains")):
            pose = "somber"
        elif any(k in low for k in ("luke", "son", "warmth", "loved", "refused")):
            pose = "warm"
        elif mode == "vhs_rewind":
            pose = "rewind"
        elif "incomplete" in low or "property" in low or "contained" in low:
            pose = "stamp"
        elif i % 2 == 0:
            pose = "pointer"

        stamp = ""
        if "incomplete" in low or "half a ticket" in low:
            stamp = "INCOMPLETE"
        elif "contained" in low or "coffin" in low:
            stamp = "CONTAINED"
        elif "ownership" in low or "property" in low:
            stamp = "PROPERTY"
        elif "love" in low and "terror" in low:
            stamp = "LOVE = TERROR"
        elif chap_idx != prev_chap_idx:
            stamp = f"FILE 0{chap_idx + 1}"

        # Restrained anti-slop SFX: ONLY on chapter transitions, VHS rewind, stamp slams, or key 3D reveals (~3-4/min max)
        sfx = None
        if chap_idx != prev_chap_idx:
            sfx = "reveal"
        elif mode == "vhs_rewind":
            sfx = "error_or_tech"
        elif stamp in ("INCOMPLETE", "CONTAINED", "PROPERTY"):
            sfx = "click"
        elif mode == "wireframe_3d_hero" and i % 4 == 1:
            sfx = "hover_or_small_ui"

        prev_chap_idx = chap_idx
        scenes.append({
            "id": f"sc_{len(scenes) + 1:03d}",
            "t": round(t0, 2),
            "dur": dur,
            "mode": mode,
            "chapter": chap_label,
            "title": pick_headline(s["text"]),
            "subtitle": s["text"],
            "pose": pose,
            "stamp": stamp,
            "theme": theme,
        })
        if sfx:
            sfx_cues.append({"t": round(t0, 2), "type": sfx, "reason": scenes[-1]["title"]})

    # Ensure final scene reaches exact total_dur
    if scenes:
        scenes[-1]["dur"] = round(max(1.5, total_dur - scenes[-1]["t"]), 2)

    phrases = build_phrases(words, max_words=7)
    props = {
        "projectTitle": "CaseFile04_Vader",
        "fps": 30,
        "width": 1920,
        "height": 1080,
        "durationInSeconds": total_dur,
        "scenes": scenes,
        "phrases": phrases,
    }

    (WORK_DIR / "vader_props.json").write_text(json.dumps(props, indent=2), encoding="utf-8")
    (WORK_DIR / "cues.json").write_text(json.dumps(sfx_cues, indent=2), encoding="utf-8")
    print(f"Wrote vader_props.json ({len(scenes)} visual scenes, avg {total_dur/len(scenes):.2f}s/beat, {len(phrases)} phrases)")
    print(f"Wrote cues.json ({len(sfx_cues)} restrained anti-slop SFX cues)")


if __name__ == "__main__":
    main()
