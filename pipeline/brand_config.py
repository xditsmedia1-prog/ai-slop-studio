"""Portable brand & local-env helpers (stdlib-only, zero python-dotenv dependency).

Reads optional overrides from process environment, gitignored ``.env`` at repo root,
or ``pipeline_config.json`` (``brand.watermark``), defaulting to ``"YOUR CHANNEL"``
so public clones contain zero personal brand names or local paths.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_WATERMARK = "YOUR CHANNEL"


def load_dotenv_map(env_path: Path | None = None) -> dict[str, str]:
    """Parse key=value pairs from ``.env`` safely (ignores comments and blanks)."""
    path = env_path or (ROOT / ".env")
    if not path.is_file():
        return {}
    out: dict[str, str] = {}
    for raw_line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        if key.startswith("export "):
            key = key[7:].strip()
        val = val.strip()
        if len(val) >= 2 and val[0] == val[-1] and val[0] in ('"', "'"):
            val = val[1:-1]
        if key:
            out[key] = val
    return out


def get_env_setting(key: str, default: str = "") -> str:
    """Resolve setting from process env first, then ``.env``, else ``default``."""
    val = os.environ.get(key)
    if val is not None and val.strip():
        return val.strip()
    dotenv_val = load_dotenv_map().get(key)
    if dotenv_val is not None and dotenv_val.strip():
        return dotenv_val.strip()
    return default


def get_brand_watermark(fallback: str = DEFAULT_WATERMARK) -> str:
    """Resolve channel watermark from ``BRAND_WATERMARK`` env/`.env`, then ``pipeline_config.json``."""
    env_wm = get_env_setting("BRAND_WATERMARK")
    if env_wm:
        return env_wm
    cfg_path = ROOT / "pipeline_config.json"
    if cfg_path.is_file():
        try:
            cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
            wm = cfg.get("brand", {}).get("watermark")
            if isinstance(wm, str) and wm.strip():
                return wm.strip()
        except (OSError, ValueError):
            pass
    return fallback
