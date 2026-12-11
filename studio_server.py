"""Local Live Workbench Server for Anti-Slop Studio.

Serves `studio_picker.html`, `pipeline/sfx/` CC0/cinematic audio previews, generated Anidoodle
BGM WAV previews (`output/studio_bgm_previews/`), and exposes loopback-hardened JSON APIs for:
  - GET/POST /api/config          Read or atomically save validated pipeline_config.json
  - GET /api/workspace-info       Dynamic inventory of skills, Remotion compositions, SFX bank, & environment checks
  - GET /api/showcase-still       Optional rendered StyleShowcase frame
  - POST /api/bgm/preview         Synthesize deterministic BGM preview WAV via render_anidoodle_bgm.mjs
  - POST /api/preflight/tsc       Run TypeScript check (`tsc --noEmit`) inside remotion-engine/
  - POST /api/preflight/tools     Run toolchain readiness check (`node pipeline/copy_style.mjs check`)
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import math
import mimetypes
import os
import re
import shutil
import socketserver
import subprocess
import sys
import tempfile
import time
import webbrowser
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
CONFIG_FILE = ROOT / "pipeline_config.json"
REMOTION_DIR = ROOT / "remotion-engine"
SKILL_DIR = ROOT / "skill"
SFX_DIR = ROOT / "pipeline" / "sfx"
BGM_PREVIEW_DIR = ROOT / "output" / "studio_bgm_previews"

MAX_BODY_BYTES = 262_144  # 256 KB
SUBPROCESS_TIMEOUT_BGM_SEC = 60
SUBPROCESS_TIMEOUT_TSC_SEC = 90
SUBPROCESS_TIMEOUT_TOOLS_SEC = 60

VALID_BGM_STYLES = ("cinematic", "orchestral", "ambient", "chiptune")
VALID_ASPECTS = frozenset({"9:16", "16:9", "1:1"})
VALID_FPS = frozenset({24, 25, 30, 50, 60})
VALID_REFRAME_MODES = frozenset({"single_track", "split_dual"})
VALID_CUTOUT_BACKENDS = frozenset({"grabcut", "sam2"})
VALID_WHISPER_MODELS = frozenset({"tiny.en", "base.en", "small.en", "medium.en", "tiny", "base", "small"})
VALID_EDITORIAL_PRESETS = frozenset(
    {"agency-paper", "cobalt-handle", "periwinkle-tape", "aubergine-print", "focal-rec"}
)
VALID_PALETTES = frozenset(
    {
        "agency-cream",
        "aubergine-cream",
        "cobalt-light",
        "periwinkle-editorial",
        "huashu-paper",
        "huashu-poster",
        "huashu-ink",
        "huashu-bauhaus",
    }
)
VALID_PROCEDURAL_ENGINES = frozenset({"blueprint", "pocketWatch", "moonPhases", "fox", "halftone", "scrapbook"})
VALID_EXPLAINER_GRAMMARS = frozenset({"vox-collage", "editorial", "25d-stage", "cinematic-motion"})
VALID_BROLL_DENSITIES = frozenset({"smart-beats", "low", "medium", "high", "none"})
VALID_CAPTION_STYLES = frozenset({"FOCAL_REC", "MARKER", "MINIMAL", "HORMOZI"})
VALID_CAPTION_POSITIONS = frozenset({"lower-third", "top-banner", "center-low"})
VALID_SFX_KITS = frozenset(
    {
        "kit",
        "bundled",
        "ambience",
        "cinematic",
        "click",
        "ding",
        "glitch",
        "impact",
        "pop",
        "riser",
        "tick",
        "transition",
        "typing",
        "ui-blip",
        "whoosh",
    }
)
REQUIRED_DELIVERY_PRESETS = frozenset({"youtube_longform", "reels_shortform", "broadcast_safe"})
HEX_COLOR_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")
PRESET_KEY_RE = re.compile(r"^[a-z0-9_]{1,40}$")

mimetypes.add_type("audio/ogg", ".ogg")
mimetypes.add_type("audio/wav", ".wav")
mimetypes.add_type("font/woff2", ".woff2")


class ConfigValidationError(ValueError):
    """Raised when an incoming pipeline_config.json payload fails strict schema validation."""


def _is_bool(val: Any) -> bool:
    return isinstance(val, bool)


def _is_int(val: Any) -> bool:
    return isinstance(val, int) and not isinstance(val, bool)


def _is_finite_number(val: Any) -> bool:
    return isinstance(val, (int, float)) and not isinstance(val, bool) and math.isfinite(float(val))


def _require_exact_keys(obj: Any, expected: set[str], section: str) -> dict[str, Any]:
    if not isinstance(obj, dict):
        raise ConfigValidationError(f"'{section}' must be an object")
    actual = set(obj.keys())
    missing = sorted(expected - actual)
    extra = sorted(actual - expected)
    if missing:
        raise ConfigValidationError(f"'{section}' is missing required field(s): {', '.join(missing)}")
    if extra:
        raise ConfigValidationError(f"'{section}' contains unknown field(s): {', '.join(extra)}")
    return obj


def _require_bool(obj: dict[str, Any], key: str, section: str) -> bool:
    val = obj[key]
    if not _is_bool(val):
        raise ConfigValidationError(f"'{section}.{key}' must be a boolean")
    return val


def _require_int_range(obj: dict[str, Any], key: str, section: str, low: int, high: int) -> int:
    val = obj[key]
    if not _is_int(val) or not (low <= val <= high):
        raise ConfigValidationError(f"'{section}.{key}' must be an integer between {low} and {high}")
    return val


def _require_num_range(obj: dict[str, Any], key: str, section: str, low: float, high: float) -> float:
    val = obj[key]
    if not _is_finite_number(val) or not (low <= float(val) <= high):
        raise ConfigValidationError(f"'{section}.{key}' must be a finite number between {low} and {high}")
    return float(val) if isinstance(val, float) else val


def _require_enum(obj: dict[str, Any], key: str, section: str, allowed: frozenset[str]) -> str:
    val = obj[key]
    if not isinstance(val, str) or val not in allowed:
        raise ConfigValidationError(f"'{section}.{key}' must be one of: {', '.join(sorted(allowed))}")
    return val


def _validate_safe_rel_path(val: Any, field: str) -> str:
    if not isinstance(val, str) or not val.strip() or len(val) > 260:
        raise ConfigValidationError(f"'{field}' must be a non-empty string up to 260 characters")
    if "\x00" in val:
        raise ConfigValidationError(f"'{field}' contains invalid null bytes")
    normalized = val.replace("\\", "/")
    if ".." in normalized.split("/"):
        raise ConfigValidationError(f"'{field}' must not contain parent-directory traversal ('..')")
    return val


def validate_pipeline_config(data: Any) -> dict[str, Any]:
    """Validate incoming pipeline_config.json payload against strict studio schema."""
    root = _require_exact_keys(
        data,
        {"name", "project", "talkingHead", "visualSystem", "motionAndArt", "captions", "audio", "qualityGate"},
        "config",
    )

    name = root["name"]
    if not isinstance(name, str) or not name.strip() or len(name) > 120:
        raise ConfigValidationError("'name' must be a non-empty string up to 120 characters")

    proj = _require_exact_keys(root["project"], {"aspect", "width", "height", "fps"}, "project")
    aspect = _require_enum(proj, "aspect", "project", VALID_ASPECTS)
    width = _require_int_range(proj, "width", "project", 240, 7680)
    height = _require_int_range(proj, "height", "project", 240, 7680)
    fps = proj["fps"]
    if not _is_int(fps) or fps not in VALID_FPS:
        raise ConfigValidationError(f"'project.fps' must be one of: {', '.join(str(x) for x in sorted(VALID_FPS))}")

    th = _require_exact_keys(
        root["talkingHead"],
        {"reframeMode", "smoothEma", "depthCutout", "cutoutBackend", "analyzeEmptySpace", "whisperModel"},
        "talkingHead",
    )
    th_validated = {
        "reframeMode": _require_enum(th, "reframeMode", "talkingHead", VALID_REFRAME_MODES),
        "smoothEma": _require_num_range(th, "smoothEma", "talkingHead", 0.01, 1.0),
        "depthCutout": _require_bool(th, "depthCutout", "talkingHead"),
        "cutoutBackend": _require_enum(th, "cutoutBackend", "talkingHead", VALID_CUTOUT_BACKENDS),
        "analyzeEmptySpace": _require_bool(th, "analyzeEmptySpace", "talkingHead"),
        "whisperModel": _require_enum(th, "whisperModel", "talkingHead", VALID_WHISPER_MODELS),
    }

    vs = _require_exact_keys(
        root["visualSystem"],
        {"editorialPreset", "palette", "antiSlopGuard", "useFilmGrain"},
        "visualSystem",
    )
    vs_validated = {
        "editorialPreset": _require_enum(vs, "editorialPreset", "visualSystem", VALID_EDITORIAL_PRESETS),
        "palette": _require_enum(vs, "palette", "visualSystem", VALID_PALETTES),
        "antiSlopGuard": _require_bool(vs, "antiSlopGuard", "visualSystem"),
        "useFilmGrain": _require_bool(vs, "useFilmGrain", "visualSystem"),
    }

    ma = _require_exact_keys(
        root["motionAndArt"],
        {"proceduralEngine", "explainerGrammar", "enableGsapScrub", "brollInsertDensity"},
        "motionAndArt",
    )
    ma_validated = {
        "proceduralEngine": _require_enum(ma, "proceduralEngine", "motionAndArt", VALID_PROCEDURAL_ENGINES),
        "explainerGrammar": _require_enum(ma, "explainerGrammar", "motionAndArt", VALID_EXPLAINER_GRAMMARS),
        "enableGsapScrub": _require_bool(ma, "enableGsapScrub", "motionAndArt"),
        "brollInsertDensity": _require_enum(ma, "brollInsertDensity", "motionAndArt", VALID_BROLL_DENSITIES),
    }

    cap = _require_exact_keys(
        root["captions"],
        {"style", "position", "showRecDot", "accentColor"},
        "captions",
    )
    accent = cap["accentColor"]
    if not isinstance(accent, str) or not HEX_COLOR_RE.fullmatch(accent):
        raise ConfigValidationError("'captions.accentColor' must be a 6-digit hex color (e.g. #DDFB52)")
    cap_validated = {
        "style": _require_enum(cap, "style", "captions", VALID_CAPTION_STYLES),
        "position": _require_enum(cap, "position", "captions", VALID_CAPTION_POSITIONS),
        "showRecDot": _require_bool(cap, "showRecDot", "captions"),
        "accentColor": accent,
    }

    aud = _require_exact_keys(
        root["audio"],
        {
            "enableSfx",
            "sfxKit",
            "beatSync",
            "deliveryPreset",
            "deliveryPresets",
            "targetLufs",
            "truePeakLimit",
            "musicDuckDb",
            "musicPath",
        },
        "audio",
    )
    raw_presets = aud["deliveryPresets"]
    if not isinstance(raw_presets, dict):
        raise ConfigValidationError("'audio.deliveryPresets' must be an object")
    missing_presets = sorted(REQUIRED_DELIVERY_PRESETS - set(raw_presets.keys()))
    if missing_presets:
        raise ConfigValidationError(
            f"'audio.deliveryPresets' is missing required preset(s): {', '.join(missing_presets)}"
        )
    validated_presets: dict[str, dict[str, float]] = {}
    for pkey, pval in raw_presets.items():
        if not isinstance(pkey, str) or not PRESET_KEY_RE.fullmatch(pkey):
            raise ConfigValidationError(f"'audio.deliveryPresets' has invalid preset name '{pkey}'")
        pobj = _require_exact_keys(pval, {"targetLufs", "truePeakLimit"}, f"audio.deliveryPresets.{pkey}")
        validated_presets[pkey] = {
            "targetLufs": float(_require_num_range(pobj, "targetLufs", f"audio.deliveryPresets.{pkey}", -30.0, -5.0)),
            "truePeakLimit": float(
                _require_num_range(pobj, "truePeakLimit", f"audio.deliveryPresets.{pkey}", -12.0, 0.0)
            ),
        }

    delivery_preset = aud["deliveryPreset"]
    if delivery_preset is not None:
        if not isinstance(delivery_preset, str) or delivery_preset not in validated_presets:
            raise ConfigValidationError(
                "'audio.deliveryPreset' must be null or one of the keys defined in 'audio.deliveryPresets'"
            )

    music_path = aud["musicPath"]
    if music_path is not None:
        music_path = _validate_safe_rel_path(music_path, "audio.musicPath")

    aud_validated = {
        "enableSfx": _require_bool(aud, "enableSfx", "audio"),
        "sfxKit": _require_enum(aud, "sfxKit", "audio", VALID_SFX_KITS),
        "beatSync": _require_bool(aud, "beatSync", "audio"),
        "deliveryPreset": delivery_preset,
        "deliveryPresets": validated_presets,
        "targetLufs": float(_require_num_range(aud, "targetLufs", "audio", -30.0, -5.0)),
        "truePeakLimit": float(_require_num_range(aud, "truePeakLimit", "audio", -12.0, 0.0)),
        "musicDuckDb": _require_num_range(aud, "musicDuckDb", "audio", -40.0, 0.0),
        "musicPath": music_path,
    }

    qg = _require_exact_keys(
        root["qualityGate"],
        {"enabled", "minFastMotionRatio", "maxBlankRunSec", "maxSlopBluePurpleShare"},
        "qualityGate",
    )
    qg_validated = {
        "enabled": _require_bool(qg, "enabled", "qualityGate"),
        "minFastMotionRatio": _require_num_range(qg, "minFastMotionRatio", "qualityGate", 0.0, 1.0),
        "maxBlankRunSec": _require_num_range(qg, "maxBlankRunSec", "qualityGate", 0.0, 30.0),
        "maxSlopBluePurpleShare": _require_num_range(qg, "maxSlopBluePurpleShare", "qualityGate", 0.0, 1.0),
    }

    return {
        "name": name.strip(),
        "project": {
            "aspect": aspect,
            "width": width,
            "height": height,
            "fps": fps,
        },
        "talkingHead": th_validated,
        "visualSystem": vs_validated,
        "motionAndArt": ma_validated,
        "captions": cap_validated,
        "audio": aud_validated,
        "qualityGate": qg_validated,
    }


def _atomic_write_json(path: Path, payload: Any) -> None:
    """Persist JSON atomically via temp file in target directory + os.replace."""
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(payload, indent=2) + "\n"
    fd, tmp_name = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
            fh.flush()
            os.fsync(fh.fileno())
        os.replace(tmp_path, path)
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def _validate_host(host_header: str | None, port: int) -> tuple[bool, str]:
    """Validate Host header strictly against loopback IPv4/localhost and bound port."""
    if not host_header:
        return False, "Forbidden: missing Host header"
    host = host_header.strip().lower()
    if host not in (f"127.0.0.1:{port}", f"localhost:{port}"):
        return False, "Forbidden: invalid Host header"
    return True, host


def _validate_sec_fetch_site(sec_fetch_site: str | None) -> tuple[bool, str | None]:
    """Reject cross-site Fetch requests."""
    if sec_fetch_site is None:
        return True, None
    val = sec_fetch_site.strip().lower()
    if val == "cross-site":
        return False, "Forbidden: cross-site request rejected"
    if val not in ("same-origin", "same-site", "none", ""):
        return False, "Forbidden: invalid Sec-Fetch-Site header"
    return True, None


def _validate_origin(origin_header: str | None, validated_host: str) -> tuple[bool, str | None]:
    """Require exact same-origin http://<validated_host> Origin header on mutations."""
    if not origin_header:
        return False, "Forbidden: missing Origin header"
    origin = origin_header.strip()
    parsed = urlparse(origin)
    if parsed.scheme.lower() != "http" or parsed.netloc.lower() != validated_host:
        return False, "Forbidden: Origin must match exact loopback origin"
    if parsed.path or parsed.params or parsed.query or parsed.fragment:
        return False, "Forbidden: invalid Origin header"
    return True, None


def _validate_json_content_type(content_type: str | None) -> tuple[bool, str | None]:
    """Require application/json Content-Type on JSON mutation endpoints."""
    if not content_type:
        return False, "Unsupported Media Type: Content-Type must be application/json"
    media_type = content_type.split(";", 1)[0].strip().lower()
    if media_type != "application/json":
        return False, "Unsupported Media Type: Content-Type must be application/json"
    return True, None


def _run_subprocess(cmd: list[str], cwd: Path, timeout_sec: int) -> dict[str, Any]:
    """Run a bounded subprocess and return structured status without leaking tracebacks."""
    t0 = time.monotonic()
    try:
        proc = subprocess.run(
            cmd,
            cwd=str(cwd),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout_sec,
            check=False,
        )
    except subprocess.TimeoutExpired:
        return {
            "ok": False,
            "timedOut": True,
            "status": 504,
            "error": f"Subprocess timed out after {timeout_sec}s",
        }
    except OSError:
        return {
            "ok": False,
            "timedOut": False,
            "status": 500,
            "error": "Failed to launch subprocess executable",
        }

    elapsed_ms = round((time.monotonic() - t0) * 1000)
    return {
        "ok": True,
        "timedOut": False,
        "status": 200,
        "returncode": proc.returncode,
        "stdout": proc.stdout,
        "stderr": proc.stderr,
        "durationMs": elapsed_ms,
    }


def _parse_skill_frontmatter(skill_md: Path) -> dict[str, Any]:
    text = skill_md.read_text(encoding="utf-8", errors="replace")
    lines = text.splitlines()
    name = skill_md.parent.name
    desc = ""
    version = ""
    if len(lines) >= 3 and lines[0].strip() == "---":
        fm_lines: list[str] = []
        for ln in lines[1:]:
            if ln.strip() == "---":
                break
            fm_lines.append(ln)
        raw_fm = "\n".join(fm_lines)
        m_name = re.search(r"(?m)^name:\s*(.+)$", raw_fm)
        if m_name:
            name = m_name.group(1).strip().strip("\"'")
        m_ver = re.search(r"(?m)^version:\s*(.+)$", raw_fm)
        if m_ver:
            version = m_ver.group(1).strip().strip("\"'")
        m_block = re.search(r"(?ms)^description:\s*[>|]-?\s*\n((?:[ \t]+.+\n?)+)", raw_fm)
        if m_block:
            desc = " ".join(s.strip() for s in m_block.group(1).splitlines())
        else:
            m_single = re.search(r"(?m)^description:\s*(.+)$", raw_fm)
            if m_single:
                desc = m_single.group(1).strip().strip("\"'")

    refs_dir = skill_md.parent / "references"
    refs = sorted(p.name for p in refs_dir.glob("*.md")) if refs_dir.exists() else []
    sibling_docs = [
        p.name
        for p in sorted(skill_md.parent.glob("*.md"))
        if p.name != "SKILL.md"
    ]
    return {
        "name": name,
        "version": version or "1.0",
        "description": desc,
        "path": skill_md.relative_to(ROOT).as_posix(),
        "lines": len(lines),
        "references": [*refs, *sibling_docs],
    }


def _collect_skills() -> list[dict[str, Any]]:
    if not SKILL_DIR.exists():
        return []
    return [_parse_skill_frontmatter(p) for p in sorted(SKILL_DIR.rglob("SKILL.md"))]


def _resolve_numeric_const(symbol: str, src_root: Path) -> int | None:
    pattern = re.compile(rf"export\s+const\s+{re.escape(symbol)}\s*=\s*(\d+)\s*;")
    for tsx in src_root.rglob("*.ts*"):
        try:
            content = tsx.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        m = pattern.search(content)
        if m:
            return int(m.group(1))
    return None


def _collect_compositions() -> list[dict[str, Any]]:
    root_tsx = REMOTION_DIR / "src" / "Root.tsx"
    if not root_tsx.exists():
        return []
    raw = root_tsx.read_text(encoding="utf-8", errors="replace")
    comps: list[dict[str, Any]] = []
    for match in re.finditer(r"<Composition\b([\s\S]*?)/>", raw):
        block = match.group(1)
        m_id = re.search(r'id\s*=\s*"([^"]+)"', block)
        if not m_id:
            continue
        cid = m_id.group(1)

        def _num_attr(attr: str, fallback: str = "dynamic") -> int | str:
            m_int = re.search(rf"{attr}\s*=\s*\{{(\d+)\}}", block)
            if m_int:
                return int(m_int.group(1))
            m_sym = re.search(rf"{attr}\s*=\s*\{{([A-Za-z0-9_]+)\}}", block)
            if m_sym:
                resolved = _resolve_numeric_const(m_sym.group(1), REMOTION_DIR / "src")
                return resolved if resolved is not None else m_sym.group(1)
            return fallback

        width = _num_attr("width")
        height = _num_attr("height")
        fps = _num_attr("fps", "30")
        frames = _num_attr("durationInFrames")
        dynamic_meta = "calculateMetadata" in block

        duration_s: float | None = None
        if isinstance(frames, int) and isinstance(fps, int) and fps > 0:
            duration_s = round(frames / fps, 1)

        comps.append(
            {
                "id": cid,
                "width": width,
                "height": height,
                "fps": fps,
                "durationInFrames": frames,
                "durationSeconds": duration_s,
                "dynamicMetadata": dynamic_meta,
            }
        )
    return comps


def _collect_sfx() -> dict[str, Any]:
    manifest_meta: dict[str, dict[str, Any]] = {}
    manifest_file = SFX_DIR / "manifest.json"
    if manifest_file.exists():
        try:
            data = json.loads(manifest_file.read_text(encoding="utf-8"))
            for item in data.get("bundled", []):
                rel = str(item.get("file", "")).replace("\\", "/")
                if rel:
                    manifest_meta[rel] = item
        except Exception:
            pass

    items: list[dict[str, Any]] = []
    categories: dict[str, int] = {}
    if SFX_DIR.exists():
        for audio_file in sorted(SFX_DIR.rglob("*")):
            if not audio_file.is_file() or audio_file.suffix.lower() not in (".ogg", ".wav", ".mp3"):
                continue
            rel = audio_file.relative_to(SFX_DIR).as_posix()
            cat = rel.split("/")[0] if "/" in rel else "root"
            meta = manifest_meta.get(rel, {})
            categories[cat] = categories.get(cat, 0) + 1
            items.append(
                {
                    "category": cat,
                    "name": audio_file.stem,
                    "relPath": rel,
                    "url": f"pipeline/sfx/{rel}",
                    "duration_s": meta.get("duration_s"),
                    "license": meta.get("license", "Local Synth" if cat == "cinematic" else "CC0 / Bundled"),
                    "note": meta.get("attribution")
                    or meta.get("note")
                    or ("Procedural / drop-in foley stem" if cat == "cinematic" else "Bundled UI/motion SFX"),
                }
            )
    return {"total": len(items), "categories": categories, "items": items}


def _collect_bgm_previews() -> list[dict[str, Any]]:
    if not BGM_PREVIEW_DIR.exists():
        return []
    out: list[dict[str, Any]] = []
    for wav in sorted(BGM_PREVIEW_DIR.glob("*.wav"), key=lambda p: p.stat().st_mtime, reverse=True)[:12]:
        rel = wav.relative_to(ROOT).as_posix() if wav.is_relative_to(ROOT) else wav.name
        out.append(
            {
                "name": wav.name,
                "url": rel,
                "bytes": wav.stat().st_size,
            }
        )
    return out


def _collect_environment() -> dict[str, Any]:
    index_tts_dir = Path(os.environ.get("INDEX_TTS_DIR", r"D:\tools\index-tts"))
    viral_radar_dir = Path(os.environ.get("VIRAL_RADAR_DIR", r"H:\viral radar"))
    node_bin = shutil.which("node")
    ffmpeg_bin = shutil.which("ffmpeg")
    ffprobe_bin = shutil.which("ffprobe")
    return {
        "root": str(ROOT),
        "pythonVersion": sys.version.split()[0],
        "nodeFound": node_bin is not None,
        "ffmpegFound": ffmpeg_bin is not None and ffprobe_bin is not None,
        "remotionNodeModules": (REMOTION_DIR / "node_modules").exists(),
        "anidoodleBgmReady": (REMOTION_DIR / "render_anidoodle_bgm.mjs").exists(),
        "indexTtsAvailable": index_tts_dir.exists(),
        "indexTtsPath": str(index_tts_dir),
        "viralRadarAvailable": viral_radar_dir.exists(),
        "viralRadarPath": str(viral_radar_dir),
    }


def _workspace_snapshot() -> dict[str, Any]:
    return {
        "skills": _collect_skills(),
        "compositions": _collect_compositions(),
        "sfx": _collect_sfx(),
        "bgmPreviews": _collect_bgm_previews(),
        "environment": _collect_environment(),
    }


class StudioHandler(http.server.SimpleHTTPRequestHandler):
    """HTTP handler enforcing loopback Host/Origin/Sec-Fetch-Site and strict JSON validation."""

    def _bound_port(self) -> int:
        return int(self.server.server_address[1])

    def _drain_small_body(self, max_drain: int = 65536) -> None:
        """Drain small unread request bodies before rejecting so Windows Winsock avoids TCP RST."""
        if self.headers.get("Transfer-Encoding"):
            return
        raw_len = self.headers.get("Content-Length")
        if not raw_len:
            return
        try:
            length = int(raw_len.strip())
        except ValueError:
            return
        if 0 < length <= max_drain:
            try:
                self.rfile.read(length)
            except OSError:
                pass

    def _send_json(self, status: int, payload: Any, *, close_connection: bool = False) -> None:
        raw = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        if close_connection or status == 413:
            self.close_connection = True
            self.send_header("Connection", "close")
        self.end_headers()
        self.wfile.write(raw)
        self.wfile.flush()

    def _check_loopback_host(self) -> str | None:
        ok, host_or_err = _validate_host(self.headers.get("Host"), self._bound_port())
        if not ok:
            self._drain_small_body()
            self._send_json(403, {"ok": False, "error": host_or_err})
            return None
        return host_or_err

    def _check_post_security(self) -> bool:
        validated_host = self._check_loopback_host()
        if validated_host is None:
            return False

        ok_sfs, err_sfs = _validate_sec_fetch_site(self.headers.get("Sec-Fetch-Site"))
        if not ok_sfs:
            self._drain_small_body()
            self._send_json(403, {"ok": False, "error": err_sfs})
            return False

        ok_origin, err_origin = _validate_origin(self.headers.get("Origin"), validated_host)
        if not ok_origin:
            self._drain_small_body()
            self._send_json(403, {"ok": False, "error": err_origin})
            return False

        ok_ct, err_ct = _validate_json_content_type(self.headers.get("Content-Type"))
        if not ok_ct:
            self._drain_small_body()
            self._send_json(415, {"ok": False, "error": err_ct})
            return False

        return True

    def _read_json_body(self) -> tuple[dict[str, Any] | None, tuple[int, str] | None]:
        if self.headers.get("Transfer-Encoding"):
            self.close_connection = True
            return None, (400, "Transfer-Encoding is not supported; provide Content-Length")

        raw_len = self.headers.get("Content-Length")
        if raw_len is None or not raw_len.strip():
            return None, (400, "Missing Content-Length header")
        try:
            length = int(raw_len.strip())
        except ValueError:
            return None, (400, "Invalid Content-Length header")

        if length < 0:
            return None, (400, "Invalid Content-Length header")
        if length > MAX_BODY_BYTES:
            self.close_connection = True
            return None, (413, f"Payload Too Large: maximum body size is {MAX_BODY_BYTES} bytes")
        if length == 0:
            return None, (400, "Invalid JSON request: empty body")

        raw = self.rfile.read(length)
        if len(raw) != length:
            return None, (400, "Incomplete request body")

        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, (400, "Invalid JSON request body")

        if not isinstance(data, dict):
            return None, (400, "JSON body must be an object")
        return data, None

    def do_HEAD(self) -> None:
        if self._check_loopback_host() is None:
            return
        req_path = urlparse(self.path).path
        if req_path in ("/", "/index.html"):
            self.path = "/studio_picker.html"
        super().do_HEAD()

    def do_GET(self) -> None:
        if self._check_loopback_host() is None:
            return
        req_path = urlparse(self.path).path
        try:
            if req_path in ("/", "/index.html"):
                self.path = "/studio_picker.html"
            elif req_path == "/api/config":
                data = CONFIG_FILE.read_bytes() if CONFIG_FILE.exists() else b"{}"
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
                return
            elif req_path == "/api/workspace-info":
                self._send_json(200, _workspace_snapshot())
                return
            elif req_path == "/api/showcase-still":
                still = ROOT / "output" / "showcase_preview" / "styleshowcase_still.jpg"
                if still.exists():
                    img_bytes = still.read_bytes()
                    self.send_response(200)
                    self.send_header("Content-Type", "image/jpeg")
                    self.send_header("Content-Length", str(len(img_bytes)))
                    self.end_headers()
                    self.wfile.write(img_bytes)
                    return
                self._send_json(404, {"ok": False, "error": "Showcase still not rendered yet"})
                return
            elif req_path.startswith("/api/"):
                self._send_json(404, {"ok": False, "error": f"Unknown endpoint: {req_path}"})
                return
            super().do_GET()
        except Exception:
            self._send_json(500, {"ok": False, "error": "Internal server error"})

    def do_POST(self) -> None:
        if not self._check_post_security():
            return

        req_path = urlparse(self.path).path
        body, err = self._read_json_body()
        if err is not None:
            self._send_json(err[0], {"ok": False, "error": err[1]}, close_connection=(err[0] == 413))
            return
        assert body is not None

        try:
            if req_path == "/api/config":
                try:
                    validated = validate_pipeline_config(body)
                except ConfigValidationError as exc:
                    self._send_json(400, {"ok": False, "error": str(exc)})
                    return
                _atomic_write_json(CONFIG_FILE, validated)
                self._send_json(200, {"ok": True, "saved": str(CONFIG_FILE)})
                return

            if req_path == "/api/bgm/preview":
                self._handle_bgm_preview(body)
                return

            if req_path == "/api/preflight/tsc":
                npx_bin = shutil.which("npx.cmd") or shutil.which("npx") or "npx"
                res = _run_subprocess([npx_bin, "tsc", "--noEmit"], REMOTION_DIR, SUBPROCESS_TIMEOUT_TSC_SEC)
                if not res["ok"]:
                    self._send_json(res["status"], {"ok": False, "error": res["error"], "timedOut": res["timedOut"]})
                    return
                combined = "\n".join(s for s in (res["stdout"].strip(), res["stderr"].strip()) if s)
                self._send_json(
                    200,
                    {
                        "ok": res["returncode"] == 0,
                        "exitCode": res["returncode"],
                        "durationMs": res["durationMs"],
                        "output": combined or "TSC_EXIT:0 (no TypeScript errors)",
                    },
                )
                return

            if req_path == "/api/preflight/tools":
                res = _run_subprocess(
                    ["node", "pipeline/copy_style.mjs", "check"],
                    ROOT,
                    SUBPROCESS_TIMEOUT_TOOLS_SEC,
                )
                if not res["ok"]:
                    self._send_json(res["status"], {"ok": False, "error": res["error"], "timedOut": res["timedOut"]})
                    return
                combined = "\n".join(s for s in (res["stdout"].strip(), res["stderr"].strip()) if s)
                self._send_json(
                    200,
                    {
                        "ok": res["returncode"] == 0,
                        "exitCode": res["returncode"],
                        "durationMs": res["durationMs"],
                        "output": combined,
                    },
                )
                return

            self._send_json(404, {"ok": False, "error": f"Unknown endpoint: {req_path}"})
        except Exception:
            self._send_json(500, {"ok": False, "error": "Internal server error"})

    def _handle_bgm_preview(self, body: dict[str, Any]) -> None:
        style = str(body.get("style", "cinematic")).strip().lower()
        if style not in VALID_BGM_STYLES:
            self._send_json(
                400,
                {"ok": False, "error": f"Invalid BGM style '{style}'. Choose one of {VALID_BGM_STYLES}."},
            )
            return

        raw_dur = body.get("duration", 24)
        raw_seed = body.get("seed", 42)
        if _is_bool(raw_dur) or _is_bool(raw_seed):
            self._send_json(400, {"ok": False, "error": "duration and seed must be integers"})
            return
        try:
            duration = max(10, min(60, int(raw_dur)))
            seed = int(raw_seed)
        except (TypeError, ValueError):
            self._send_json(400, {"ok": False, "error": "duration and seed must be integers"})
            return
        if not (0 <= seed <= 2_147_483_647):
            self._send_json(400, {"ok": False, "error": "seed must be between 0 and 2147483647"})
            return

        BGM_PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
        out_wav = BGM_PREVIEW_DIR / f"bgm_{style}_s{seed}_{duration}s.wav"
        fd, tmp_name = tempfile.mkstemp(dir=BGM_PREVIEW_DIR, prefix=f".{out_wav.stem}.", suffix=".wav")
        os.close(fd)
        tmp_wav = Path(tmp_name)
        try:
            cmd = [
                "node",
                "render_anidoodle_bgm.mjs",
                "--style",
                style,
                "--duration",
                str(duration),
                "--seed",
                str(seed),
                "--out",
                str(tmp_wav),
            ]
            res = _run_subprocess(cmd, REMOTION_DIR, SUBPROCESS_TIMEOUT_BGM_SEC)
            if not res["ok"]:
                self._send_json(res["status"], {"ok": False, "error": res["error"], "timedOut": res["timedOut"]})
                return
            if res["returncode"] != 0 or not tmp_wav.exists() or tmp_wav.stat().st_size == 0:
                err_msg = res["stderr"].strip() or res["stdout"].strip() or "Failed to synthesize Anidoodle BGM"
                self._send_json(
                    500,
                    {
                        "ok": False,
                        "error": err_msg,
                        "exitCode": res["returncode"],
                    },
                )
                return
            os.replace(tmp_wav, out_wav)
        finally:
            tmp_wav.unlink(missing_ok=True)

        rel_url = out_wav.relative_to(ROOT).as_posix() if out_wav.is_relative_to(ROOT) else out_wav.name
        self._send_json(
            200,
            {
                "ok": True,
                "style": style,
                "duration": duration,
                "seed": seed,
                "bytes": out_wav.stat().st_size,
                "url": rel_url,
                "durationMs": res["durationMs"],
                "stdout": res["stdout"].strip(),
                "command": (
                    f"node remotion-engine/render_anidoodle_bgm.mjs --style {style} "
                    f"--duration {duration} --seed {seed} --out {rel_url}"
                ),
            },
        )


class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main() -> None:
    ap = argparse.ArgumentParser(description="Serve Anti-Slop Studio Live Workbench Portal")
    ap.add_argument("--port", type=int, default=8788)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()
    if not (1 <= args.port <= 65535):
        ap.error("--port must be between 1 and 65535")

    handler = functools.partial(StudioHandler, directory=str(ROOT))
    srv = ThreadedServer(("127.0.0.1", args.port), handler)
    url = f"http://127.0.0.1:{args.port}/studio_picker.html"
    print(f"Anti-Slop Studio Live Workbench running at {url}")
    print("Press Ctrl+C to stop.")
    if not args.no_browser:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
