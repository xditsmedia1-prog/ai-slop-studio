"""Anti-Slop Studio Environment & Connected-Model Healthcheck (`pipeline/doctor.py`).

Stdlib-only by default (safe to run before or after installing Python packages).
Reports runtime tools, Python/Node dependencies, cached local models, optional
external toolkits, GPU availability, and connected API/model providers without
EVER printing secret API key values (only SET / NOT SET).

Usage:
  python -m pipeline.doctor
  python -m pipeline.doctor --json
  python -m pipeline.doctor --probe-ollama
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import os
import platform
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from pipeline.brand_config import get_brand_watermark, get_env_setting

ROOT = Path(__file__).resolve().parent.parent
REMOTION_DIR = ROOT / "remotion-engine"
STUDIO_UI_DIST = ROOT / "studio-ui" / "dist" / "studio-ui.js"
REA_VENV_WIN = ROOT / ".venv-rea" / "Scripts" / "rea-video.exe"
REA_VENV_POSIX = ROOT / ".venv-rea" / "bin" / "rea-video"

CORE_PY_MODULES = ("numpy", "scipy", "cv2", "PIL", "matplotlib", "faster_whisper")
OPTIONAL_PY_MODULES = ("edge_tts", "sounddevice", "mutagen", "torch", "onnxruntime", "rembg", "mediapipe", "pytest", "ruff")
CLOUD_KEY_VARS = ("OPENAI_API_KEY", "GEMINI_API_KEY", "ANTHROPIC_API_KEY", "ELEVENLABS_API_KEY")


def _cmd_version(cmd: list[str]) -> str | None:
    try:
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=5, check=False)
        out = (proc.stdout or proc.stderr or "").strip().splitlines()
        return out[0][:120] if proc.returncode == 0 and out else None
    except (OSError, subprocess.SubprocessError):
        return None


def _has_module(name: str) -> bool:
    return importlib.util.find_spec(name) is not None


def _detect_whisper_cache() -> list[str]:
    candidates = [
        Path.home() / ".cache" / "huggingface" / "hub",
        Path(os.environ.get("HF_HOME", "")) / "hub" if os.environ.get("HF_HOME") else None,
    ]
    found: set[str] = set()
    for base in candidates:
        if not base or not base.is_dir():
            continue
        for entry in base.glob("models--*faster-whisper*"):
            found.add(entry.name.replace("models--Systran--", "").replace("models--", ""))
    return sorted(found)


def _probe_ollama(host: str) -> dict[str, Any]:
    url = host.rstrip("/") + "/api/tags"
    try:
        with urllib.request.urlopen(url, timeout=1.5) as resp:
            data = json.loads(resp.read().decode("utf-8", errors="replace"))
            models = [m.get("name", "") for m in data.get("models", []) if m.get("name")]
            return {"reachable": True, "host": host, "models": models}
    except (OSError, ValueError, urllib.error.URLError):
        return {"reachable": False, "host": host, "models": []}


def _detect_gpu() -> dict[str, Any]:
    cuda_available = False
    device_name = None
    if _has_module("torch"):
        try:
            import torch  # type: ignore

            cuda_available = bool(torch.cuda.is_available())
            if cuda_available:
                device_name = torch.cuda.get_device_name(0)
        except Exception:
            pass
    nvidia_smi = shutil.which("nvidia-smi") is not None
    return {
        "nvidiaSmiFound": nvidia_smi,
        "torchCudaAvailable": cuda_available,
        "deviceName": device_name,
        "whisperRecommendedDevice": "cpu (int8)",
    }


def collect_report(probe_ollama: bool = False) -> dict[str, Any]:
    node_bin = shutil.which("node")
    npm_bin = shutil.which("npm")
    ffmpeg_bin = shutil.which("ffmpeg")
    ffprobe_bin = shutil.which("ffprobe")
    git_bin = shutil.which("git")

    core_mods = {m: _has_module(m) for m in CORE_PY_MODULES}
    opt_mods = {m: _has_module(m) for m in OPTIONAL_PY_MODULES}
    api_providers = {k: bool(get_env_setting(k)) for k in CLOUD_KEY_VARS}

    index_tts_raw = get_env_setting("INDEX_TTS_DIR") or get_env_setting("INDEXTTS_DIR")
    viral_radar_raw = get_env_setting("VIRAL_RADAR_DIR")
    ollama_host = get_env_setting("OLLAMA_HOST", "http://127.0.0.1:11434")

    rea_ready = REA_VENV_WIN.is_file() or REA_VENV_POSIX.is_file() or (shutil.which("rea-video") is not None)
    remotion_ready = (REMOTION_DIR / "node_modules").is_dir()
    ui_ready = STUDIO_UI_DIST.is_file()
    whisper_models = _detect_whisper_cache()

    required_ok = (
        sys.version_info >= (3, 10)
        and node_bin is not None
        and ffmpeg_bin is not None
        and ffprobe_bin is not None
        and remotion_ready
        and all(core_mods.values())
    )

    ollama_info = _probe_ollama(ollama_host) if probe_ollama else {"reachable": None, "host": ollama_host, "models": []}

    return {
        "ready": required_ok,
        "platform": platform.platform(),
        "repoRoot": str(ROOT),
        "brandWatermark": get_brand_watermark(),
        "envFilePresent": (ROOT / ".env").is_file(),
        "tools": {
            "python": sys.version.split()[0],
            "node": _cmd_version([node_bin, "--version"]) if node_bin else None,
            "npm": _cmd_version([npm_bin, "--version"]) if npm_bin else None,
            "ffmpeg": _cmd_version([ffmpeg_bin, "-version"]) if ffmpeg_bin else None,
            "ffprobe": ffprobe_bin is not None,
            "git": _cmd_version([git_bin, "--version"]) if git_bin else None,
        },
        "workspace": {
            "remotionNodeModules": remotion_ready,
            "studioUiBuilt": ui_ready,
            "reaVideoInstalled": rea_ready,
        },
        "pythonCore": core_mods,
        "pythonOptional": opt_mods,
        "models": {
            "fasterWhisperCached": whisper_models,
            "indexTtsConfigured": bool(index_tts_raw),
            "indexTtsFound": bool(index_tts_raw and Path(index_tts_raw).exists()),
            "viralRadarConfigured": bool(viral_radar_raw),
            "viralRadarFound": bool(viral_radar_raw and Path(viral_radar_raw).exists()),
            "ollama": ollama_info,
            "cloudApiKeysSet": api_providers,
        },
        "gpu": _detect_gpu(),
    }


def print_human_report(rep: dict[str, Any]) -> None:
    status = "READY" if rep["ready"] else "ACTION NEEDED"
    print(f"=== Anti-Slop Studio Doctor: {status} ===")
    print(f"Platform       : {rep['platform']}")
    print(f"Brand Watermark: {rep['brandWatermark']} (.env present: {rep['envFilePresent']})")

    print("\n[Core Tools]")
    for k, v in rep["tools"].items():
        mark = "OK" if v else "MISSING"
        print(f"  [{mark:7s}] {k:10s}: {v or 'not found'}")

    print("\n[Workspace Build]")
    for k, v in rep["workspace"].items():
        mark = "OK" if v else "MISSING"
        print(f"  [{mark:7s}] {k}")

    print("\n[Python Core Packages]")
    missing_core = [k for k, v in rep["pythonCore"].items() if not v]
    print(f"  {'OK — all core modules installed' if not missing_core else 'MISSING: ' + ', '.join(missing_core)}")

    print("\n[Python Optional Packages]")
    installed_opt = [k for k, v in rep["pythonOptional"].items() if v]
    print(f"  Installed: {', '.join(installed_opt) if installed_opt else 'none (install with --with-tts / --with-gpu / --with-dev)'}")

    print("\n[Connected Models & Providers]")
    m = rep["models"]
    print(f"  Faster-Whisper cache : {', '.join(m['fasterWhisperCached']) if m['fasterWhisperCached'] else 'not pre-cached (downloads on first use or run setup --with-whisper-model)'}")
    print(f"  IndexTTS-2.5 local   : {'FOUND' if m['indexTtsFound'] else ('SET (missing path)' if m['indexTtsConfigured'] else 'not configured (optional)')}")
    print(f"  Viral Radar skills   : {'FOUND' if m['viralRadarFound'] else ('SET (missing path)' if m['viralRadarConfigured'] else 'not configured (optional)')}")
    ol = m["ollama"]
    if ol["reachable"] is True:
        print(f"  Ollama ({ol['host']}) : ONLINE — {len(ol['models'])} models ({', '.join(ol['models'][:5])})")
    elif ol["reachable"] is False:
        print(f"  Ollama ({ol['host']}) : offline / not running (optional)")
    else:
        print(f"  Ollama ({ol['host']}) : skipped (pass --probe-ollama to check)")
    set_keys = [k for k, v in m["cloudApiKeysSet"].items() if v]
    print(f"  Cloud API keys set   : {', '.join(set_keys) if set_keys else 'none (100% offline/local mode)'}")

    g = rep["gpu"]
    print(f"\n[Compute] nvidia-smi={g['nvidiaSmiFound']} | torchCUDA={g['torchCudaAvailable']} | Whisper={g['whisperRecommendedDevice']}")


def main() -> int:
    ap = argparse.ArgumentParser(description="Anti-Slop Studio environment & model healthcheck")
    ap.add_argument("--json", action="store_true", help="Print machine-readable JSON (for AI agents)")
    ap.add_argument("--probe-ollama", action="store_true", help="Check if local Ollama server is reachable")
    args = ap.parse_args()

    rep = collect_report(probe_ollama=args.probe_ollama)
    if args.json:
        print(json.dumps(rep, indent=2))
    else:
        print_human_report(rep)
    return 0 if rep["ready"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
