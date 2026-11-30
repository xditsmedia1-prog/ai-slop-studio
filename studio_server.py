"""Lightweight local server for Anti-Slop Studio Visual Style & Pipeline Picker.
Serves studio_picker.html, live CC0 SFX audio previews from pipeline/sfx/, and allows
one-click saving of pipeline_config.json inside D:\Github repo audits\anti-slop-studio\.
"""
from __future__ import annotations

import argparse
import functools
import http.server
import json
import mimetypes
import socketserver
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CONFIG_FILE = ROOT / "pipeline_config.json"

mimetypes.add_type("audio/ogg", ".ogg")


class StudioHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self) -> None:
        if self.path in ("/", "/index.html"):
            self.path = "/studio_picker.html"
        if self.path == "/api/config":
            data = CONFIG_FILE.read_bytes() if CONFIG_FILE.exists() else b"{}"
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(data)
            return
        if self.path == "/api/showcase-still":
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
        if self.path == "/api/config":
            length = int(self.headers.get("Content-Length", "0"))
            raw = self.rfile.read(length)
            parsed = json.loads(raw.decode("utf-8"))
            CONFIG_FILE.write_text(json.dumps(parsed, indent=2), encoding="utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"saved": str(CONFIG_FILE)}).encode("utf-8"))
            return
        self.send_error(404, "Unknown endpoint")


class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


def main() -> None:
    ap = argparse.ArgumentParser(description="Serve Anti-Slop Studio Visual Style & Pipeline Picker")
    ap.add_argument("--port", type=int, default=8788)
    ap.add_argument("--no-browser", action="store_true")
    args = ap.parse_args()

    handler = functools.partial(StudioHandler, directory=str(ROOT))
    srv = ThreadedServer(("127.0.0.1", args.port), handler)
    url = f"http://127.0.0.1:{args.port}/studio_picker.html"
    print(f"Anti-Slop Studio Picker running at {url}")
    print("Press Ctrl+C to stop.")
    if not args.no_browser:
        webbrowser.open(url)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
