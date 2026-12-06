"""Local Live Workbench Server for Anti-Slop Studio.

Serves `studio_picker.html`, `pipeline/sfx/` CC0/cinematic audio previews, generated Anidoodle
BGM WAV previews (`output/studio_bgm_previews/`), and exposes JSON APIs for:
  - GET/POST /api/config          Read or save pipeline_config.json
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
import mimetypes
import os
import re
import shutil
import socketserver
import subprocess
import sys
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

VALID_BGM_STYLES = ("cinematic", "orchestral", "ambient", "chiptune")

mimetypes.add_type("audio/ogg", ".ogg")
mimetypes.add_type("audio/wav", ".wav")
mimetypes.add_type("font/woff2", ".woff2")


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
        # Single-line or YAML folded (>-) description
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
    skills = [_parse_skill_frontmatter(p) for p in sorted(SKILL_DIR.rglob("SKILL.md"))]
    return skills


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
                    "note": meta.get("attribution") or meta.get("note") or ("Procedural / drop-in foley stem" if cat == "cinematic" else "Bundled UI/motion SFX"),
                }
            )
    return {"total": len(items), "categories": categories, "items": items}


def _collect_bgm_previews() -> list[dict[str, Any]]:
    if not BGM_PREVIEW_DIR.exists():
        return []
    out: list[dict[str, Any]] = []
    for wav in sorted(BGM_PREVIEW_DIR.glob("*.wav"), key=lambda p: p.stat().st_mtime, reverse=True)[:12]:
        out.append(
            {
                "name": wav.name,
                "url": wav.relative_to(ROOT).as_posix(),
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
    def _send_json(self, status: int, payload: Any) -> None:
        raw = json.dumps(payload, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json_body(self) -> dict[str, Any]:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8"))
        if not isinstance(data, dict):
            raise ValueError("JSON body must be an object")
        return data

    def do_GET(self) -> None:
        req_path = urlparse(self.path).path
        if req_path in ("/", "/index.html"):
            self.path = "/studio_picker.html"
        elif req_path == "/api/config":
            try:
                data = CONFIG_FILE.read_bytes() if CONFIG_FILE.exists() else b"{}"
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(data)
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return
        elif req_path == "/api/workspace-info":
            try:
                self._send_json(200, _workspace_snapshot())
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
            return
        elif req_path == "/api/showcase-still":
            still = ROOT / "output" / "showcase_preview" / "styleshowcase_still.jpg"
            if still.exists():
                self.send_response(200)
                self.send_header("Content-Type", "image/jpeg")
                self.end_headers()
                self.wfile.write(still.read_bytes())
                return
            self.send_error(404, "Showcase still not rendered yet")
            return
        super().do_GET()

    def do_POST(self) -> None:
        req_path = urlparse(self.path).path
        try:
            body = self._read_json_body()
        except Exception as exc:
            self._send_json(400, {"ok": False, "error": f"Invalid JSON request: {exc}"})
            return

        if req_path == "/api/config":
            try:
                CONFIG_FILE.write_text(json.dumps(body, indent=2) + "\n", encoding="utf-8")
                self._send_json(200, {"ok": True, "saved": str(CONFIG_FILE)})
            except Exception as exc:
                self._send_json(500, {"ok": False, "error": str(exc)})
            return

        if req_path == "/api/bgm/preview":
            style = str(body.get("style", "cinematic")).strip().lower()
            if style not in VALID_BGM_STYLES:
                self._send_json(
                    400,
                    {"ok": False, "error": f"Invalid BGM style '{style}'. Choose one of {VALID_BGM_STYLES}."},
                )
                return
            try:
                duration = max(10, min(60, int(body.get("duration", 24))))
                seed = int(body.get("seed", 42))
            except (TypeError, ValueError):
                self._send_json(400, {"ok": False, "error": "duration and seed must be integers"})
                return

            BGM_PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
            out_wav = BGM_PREVIEW_DIR / f"bgm_{style}_s{seed}_{duration}s.wav"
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
                str(out_wav),
            ]
            t0 = time.monotonic()
            proc = subprocess.run(
                cmd,
                cwd=str(REMOTION_DIR),
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=60,
                check=False,
            )
            elapsed_ms = round((time.monotonic() - t0) * 1000)
            if proc.returncode != 0 or not out_wav.exists():
                self._send_json(
                    500,
                    {
                        "ok": False,
                        "error": proc.stderr or proc.stdout or "Failed to synthesize Anidoodle BGM",
                        "exitCode": proc.returncode,
                    },
                )
                return
            rel_url = out_wav.relative_to(ROOT).as_posix()
            self._send_json(
                200,
                {
                    "ok": True,
                    "style": style,
                    "duration": duration,
                    "seed": seed,
                    "bytes": out_wav.stat().st_size,
                    "url": rel_url,
                    "durationMs": elapsed_ms,
                    "stdout": proc.stdout.strip(),
                    "command": f"node remotion-engine/render_anidoodle_bgm.mjs --style {style} --duration {duration} --seed {seed} --out {rel_url}",
                },
            )
            return

        if req_path == "/api/preflight/tsc":
            npx_bin = shutil.which("npx.cmd") or shutil.which("npx") or "npx"
            t0 = time.monotonic()
            proc = subprocess.run(
                [npx_bin, "tsc", "--noEmit"],
                cwd=str(REMOTION_DIR),
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=90,
                check=False,
            )
            elapsed_ms = round((time.monotonic() - t0) * 1000)
            combined = "\n".join(s for s in (proc.stdout.strip(), proc.stderr.strip()) if s)
            self._send_json(
                200,
                {
                    "ok": proc.returncode == 0,
                    "exitCode": proc.returncode,
                    "durationMs": elapsed_ms,
                    "output": combined or "TSC_EXIT:0 (no TypeScript errors)",
                },
            )
            return

        if req_path == "/api/preflight/tools":
            t0 = time.monotonic()
            proc = subprocess.run(
                ["node", "pipeline/copy_style.mjs", "check"],
                cwd=str(ROOT),
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=60,
                check=False,
            )
            elapsed_ms = round((time.monotonic() - t0) * 1000)
            combined = "\n".join(s for s in (proc.stdout.strip(), proc.stderr.strip()) if s)
            self._send_json(
                200,
                {
                    "ok": proc.returncode == 0,
                    "exitCode": proc.returncode,
                    "durationMs": elapsed_ms,
                    "output": combined,
                },
            )
            return

        self._send_json(404, {"ok": False, "error": f"Unknown endpoint: {req_path}"})


class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main() -> None:
    ap = argparse.ArgumentParser(description="Serve Anti-Slop Studio Live Workbench Portal")
    ap.add_argument("--port", type=int, default=8788)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()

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
