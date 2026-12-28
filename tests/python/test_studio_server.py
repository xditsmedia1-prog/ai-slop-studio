"""Security and API regression tests for the loopback-hardened studio_server."""
from __future__ import annotations

import copy
import functools
import http.client
import json
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from typing import Any
from unittest import mock

REPO_ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO_ROOT))

import studio_server  # noqa: E402


def _load_canonical_config() -> dict[str, Any]:
    return json.loads((REPO_ROOT / "pipeline_config.json").read_text(encoding="utf-8"))


class TestStudioServerSecurityAndAPI(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp_dir = Path(self._tmp.name)
        self.cfg_path = self.tmp_dir / "pipeline_config.json"
        self.initial_cfg = _load_canonical_config()
        self.cfg_path.write_text(json.dumps(self.initial_cfg, indent=2) + "\n", encoding="utf-8")

        self.bgm_dir = self.tmp_dir / "studio_bgm_previews"
        self._cfg_patch = mock.patch.object(studio_server, "CONFIG_FILE", self.cfg_path)
        self._bgm_patch = mock.patch.object(studio_server, "BGM_PREVIEW_DIR", self.bgm_dir)
        self._cfg_patch.start()
        self._bgm_patch.start()

        handler = functools.partial(studio_server.StudioHandler, directory=str(REPO_ROOT))
        self.server = studio_server.ThreadedServer(("127.0.0.1", 0), handler)
        self.port = int(self.server.server_address[1])
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self) -> None:
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=3)
        self._bgm_patch.stop()
        self._cfg_patch.stop()
        self._tmp.cleanup()

    def _raw_request(
        self,
        method: str,
        path: str,
        *,
        body: bytes | None = None,
        headers: dict[str, str] | None = None,
    ) -> tuple[int, dict[str, Any], bytes]:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            req_headers = dict(headers or {})
            try:
                conn.request(method, path, body=body, headers=req_headers)
            except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
                # Server may respond early (e.g. 413) and close before body write completes.
                pass
            resp = conn.getresponse()
            raw = resp.read()
            parsed: dict[str, Any] = {}
            if raw:
                try:
                    decoded = json.loads(raw.decode("utf-8"))
                    if isinstance(decoded, dict):
                        parsed = decoded
                except (UnicodeDecodeError, json.JSONDecodeError):
                    parsed = {}
            return resp.status, parsed, raw
        finally:
            conn.close()

    def _post_headers_only(
        self,
        path: str,
        declared_length: int,
        *,
        content_type: str = "application/json",
    ) -> tuple[int, dict[str, Any], bytes]:
        """Send POST headers (including declared Content-Length) without jamming >256 KB into Winsock."""
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        try:
            conn.putrequest("POST", path)
            conn.putheader("Host", f"127.0.0.1:{self.port}")
            conn.putheader("Origin", f"http://127.0.0.1:{self.port}")
            conn.putheader("Sec-Fetch-Site", "same-origin")
            conn.putheader("Content-Type", content_type)
            conn.putheader("Content-Length", str(declared_length))
            conn.putheader("Expect", "100-continue")
            conn.endheaders()
            resp = conn.getresponse()
            raw = resp.read()
            parsed: dict[str, Any] = {}
            if raw:
                try:
                    decoded = json.loads(raw.decode("utf-8"))
                    if isinstance(decoded, dict):
                        parsed = decoded
                except (UnicodeDecodeError, json.JSONDecodeError):
                    parsed = {}
            return resp.status, parsed, raw
        finally:
            conn.close()

    def _post_json(
        self,
        path: str,
        payload: Any,
        *,
        host: str | None = None,
        origin: str | None = None,
        sec_fetch_site: str | None = "same-origin",
        content_type: str | None = "application/json",
    ) -> tuple[int, dict[str, Any], bytes]:
        effective_host = host if host is not None else f"127.0.0.1:{self.port}"
        headers: dict[str, str] = {"Host": effective_host}
        if origin is not None:
            headers["Origin"] = origin
        elif host is None:
            headers["Origin"] = f"http://127.0.0.1:{self.port}"
        if sec_fetch_site is not None:
            headers["Sec-Fetch-Site"] = sec_fetch_site
        if content_type is not None:
            headers["Content-Type"] = content_type

        raw_body = payload if isinstance(payload, bytes) else json.dumps(payload).encode("utf-8")
        return self._raw_request("POST", path, body=raw_body, headers=headers)

    def test_valid_loopback_get_and_post_config_persist_atomically(self) -> None:
        status, data, _ = self._raw_request(
            "GET",
            "/api/config",
            headers={"Host": f"localhost:{self.port}"},
        )
        self.assertEqual(status, 200)
        self.assertEqual(data["audio"]["deliveryPreset"], "reels_shortform")

        updated = copy.deepcopy(self.initial_cfg)
        updated["name"] = "Broadcast Verified Config"
        updated["audio"]["deliveryPreset"] = "broadcast_safe"
        updated["audio"]["targetLufs"] = -16.0
        updated["audio"]["truePeakLimit"] = -2.0

        status, resp, _ = self._post_json(
            "/api/config",
            updated,
            host=f"localhost:{self.port}",
            origin=f"http://localhost:{self.port}",
        )
        self.assertEqual(status, 200)
        self.assertTrue(resp["ok"])

        saved = json.loads(self.cfg_path.read_text(encoding="utf-8"))
        self.assertEqual(saved["name"], "Broadcast Verified Config")
        self.assertEqual(saved["audio"]["deliveryPreset"], "broadcast_safe")
        self.assertEqual(list(self.tmp_dir.glob("*.tmp")), [])

    def test_invalid_host_header_rejected_with_403_on_get_and_post(self) -> None:
        for bad_host in ("evil.com:8788", f"127.0.0.1:{self.port + 1}", "127.0.0.1", "0.0.0.0:8788"):
            status_g, data_g, raw_g = self._raw_request("GET", "/api/config", headers={"Host": bad_host})
            self.assertEqual(status_g, 403, f"Expected 403 on GET for Host={bad_host}")
            self.assertFalse(data_g.get("ok", True))
            self.assertNotIn(b"Traceback", raw_g)

            status_p, data_p, raw_p = self._post_json(
                "/api/config",
                self.initial_cfg,
                host=bad_host,
                origin=f"http://{bad_host}",
            )
            self.assertEqual(status_p, 403, f"Expected 403 on POST for Host={bad_host}")
            self.assertFalse(data_p.get("ok", True))
            self.assertNotIn(b"Traceback", raw_p)

    def test_cross_origin_and_sec_fetch_site_rejected_on_all_post_endpoints(self) -> None:
        endpoints = (
            ("/api/config", self.initial_cfg),
            ("/api/bgm/preview", {"style": "cinematic", "duration": 15, "seed": 42}),
            ("/api/preflight/tsc", {}),
            ("/api/preflight/tools", {}),
        )
        for ep, payload in endpoints:
            # Sec-Fetch-Site: cross-site -> 403
            st_sfs, data_sfs, _ = self._post_json(ep, payload, sec_fetch_site="cross-site")
            self.assertEqual(st_sfs, 403, f"Expected 403 for cross-site on {ep}")
            self.assertFalse(data_sfs["ok"])

            # Missing Origin -> 403 (bypass helper default by sending raw)
            st_missing, _, _ = self._raw_request(
                "POST",
                ep,
                body=json.dumps(payload).encode("utf-8"),
                headers={
                    "Host": f"127.0.0.1:{self.port}",
                    "Content-Type": "application/json",
                },
            )
            self.assertEqual(st_missing, 403, f"Expected 403 for missing Origin on {ep}")

            # Mismatched Origin -> 403 (evil domain, wrong port, or localhost vs 127.0.0.1 mismatch)
            for bad_origin in (
                "https://evil.example",
                f"http://localhost:{self.port}",
                f"http://127.0.0.1:{self.port + 1}",
                f"http://127.0.0.1:{self.port}/path",
            ):
                st_org, _, _ = self._post_json(ep, payload, origin=bad_origin)
                self.assertEqual(st_org, 403, f"Expected 403 for Origin={bad_origin} on {ep}")

    def test_wrong_or_missing_content_type_rejected_with_415(self) -> None:
        for ep in ("/api/config", "/api/bgm/preview", "/api/preflight/tsc", "/api/preflight/tools"):
            st_text, data_text, _ = self._post_json(ep, {}, content_type="text/plain")
            self.assertEqual(st_text, 415)
            self.assertFalse(data_text["ok"])

            st_none, _, _ = self._post_json(ep, {}, content_type=None)
            self.assertEqual(st_none, 415)

        # application/json; charset=utf-8 must be accepted
        st_ok, data_ok, _ = self._post_json(
            "/api/config",
            self.initial_cfg,
            content_type="application/json; charset=utf-8",
        )
        self.assertEqual(st_ok, 200)
        self.assertTrue(data_ok["ok"])

    def test_oversized_body_rejected_with_413(self) -> None:
        oversized_len = studio_server.MAX_BODY_BYTES + 2
        self.assertGreater(oversized_len, studio_server.MAX_BODY_BYTES)

        for ep in ("/api/config", "/api/bgm/preview", "/api/preflight/tsc", "/api/preflight/tools"):
            status, data, raw = self._post_headers_only(ep, oversized_len)
            self.assertEqual(status, 413, f"Expected 413 on {ep}")
            self.assertFalse(data["ok"])
            self.assertNotIn(b"Traceback", raw)

    def test_malformed_json_and_empty_body_rejected_with_400_without_traceback(self) -> None:
        for bad_body in (b"{not valid json", b"[1, 2, 3]", b"", b"\xff\xfe"):
            status, data, raw = self._post_json("/api/config", bad_body)
            self.assertEqual(status, 400)
            self.assertFalse(data["ok"])
            self.assertNotIn(b"Traceback", raw)

    def test_invalid_config_schema_rejected_and_leaves_saved_config_intact(self) -> None:
        before_bytes = self.cfg_path.read_bytes()

        invalid_cases = []

        c1 = copy.deepcopy(self.initial_cfg)
        c1["unexpectedKey"] = "injected"
        invalid_cases.append(("unknown top-level key", c1))

        c2 = copy.deepcopy(self.initial_cfg)
        c2["audio"]["deliveryPreset"] = "nonexistent_preset"
        invalid_cases.append(("unknown deliveryPreset", c2))

        c3 = copy.deepcopy(self.initial_cfg)
        del c3["audio"]["deliveryPresets"]["broadcast_safe"]
        invalid_cases.append(("missing required deliveryPresets entry", c3))

        c4 = copy.deepcopy(self.initial_cfg)
        c4["audio"]["targetLufs"] = 5.0  # out of [-30, -5]
        invalid_cases.append(("out of range targetLufs", c4))

        c5 = copy.deepcopy(self.initial_cfg)
        c5["project"]["fps"] = True  # bool is not int
        invalid_cases.append(("bool disguised as fps int", c5))

        c6 = copy.deepcopy(self.initial_cfg)
        c6["audio"]["musicPath"] = "../escape/evil.wav"
        invalid_cases.append(("path traversal in musicPath", c6))

        c7 = copy.deepcopy(self.initial_cfg)
        c7["qualityGate"]["maxSlopBluePurpleShare"] = 1.5
        invalid_cases.append(("out of range qualityGate threshold", c7))

        c8 = copy.deepcopy(self.initial_cfg)
        c8["brand"]["watermark"] = ""
        invalid_cases.append(("empty brand watermark", c8))

        c9 = copy.deepcopy(self.initial_cfg)
        c9["brand"]["extraField"] = "nope"
        invalid_cases.append(("unknown brand subfield", c9))

        for label, bad_cfg in invalid_cases:
            status, data, raw = self._post_json("/api/config", bad_cfg)
            self.assertEqual(status, 400, f"Expected 400 for {label}")
            self.assertFalse(data["ok"])
            self.assertNotIn(b"Traceback", raw)

        self.assertEqual(self.cfg_path.read_bytes(), before_bytes)

    def test_atomic_write_cleans_temp_file_on_replace_failure(self) -> None:
        before_bytes = self.cfg_path.read_bytes()
        with mock.patch("studio_server.os.replace", side_effect=OSError("simulated replace failure")):
            with self.assertRaises(OSError):
                studio_server._atomic_write_json(self.cfg_path, {"broken": True})

        self.assertEqual(self.cfg_path.read_bytes(), before_bytes)
        self.assertEqual(list(self.tmp_dir.glob("*.tmp")), [])

    def test_subprocess_timeouts_bound_and_timeout_expired_returns_504(self) -> None:
        seen_timeouts: list[int] = []

        def fake_success_run(cmd, **kwargs):
            seen_timeouts.append(kwargs.get("timeout"))
            cmd_str = " ".join(str(x) for x in cmd)
            if "render_anidoodle_bgm.mjs" in cmd_str:
                out_idx = cmd.index("--out") + 1
                Path(cmd[out_idx]).write_bytes(b"RIFFdemoWAVE")
            return subprocess.CompletedProcess(cmd, 0, stdout="OK", stderr="")

        with mock.patch("studio_server.subprocess.run", side_effect=fake_success_run):
            st_bgm, d_bgm, _ = self._post_json(
                "/api/bgm/preview",
                {"style": "cinematic", "duration": 15, "seed": 7},
            )
            st_tsc, d_tsc, _ = self._post_json("/api/preflight/tsc", {})
            st_tools, d_tools, _ = self._post_json("/api/preflight/tools", {})

        self.assertEqual(st_bgm, 200)
        self.assertTrue(d_bgm["ok"])
        self.assertEqual(st_tsc, 200)
        self.assertTrue(d_tsc["ok"])
        self.assertEqual(st_tools, 200)
        self.assertTrue(d_tools["ok"])
        self.assertEqual(seen_timeouts, [60, 90, 60])
        for t in seen_timeouts:
            self.assertGreaterEqual(t, 60)
            self.assertLessEqual(t, 90)

        # Simulate TimeoutExpired -> clean 504 JSON error, zero stack trace, no orphaned temp WAV
        with mock.patch(
            "studio_server.subprocess.run",
            side_effect=subprocess.TimeoutExpired(cmd=["node"], timeout=60),
        ):
            for ep, payload in (
                ("/api/bgm/preview", {"style": "cinematic", "duration": 15, "seed": 99}),
                ("/api/preflight/tsc", {}),
                ("/api/preflight/tools", {}),
            ):
                st_to, d_to, raw_to = self._post_json(ep, payload)
                self.assertEqual(st_to, 504, f"Expected 504 timeout on {ep}")
                self.assertFalse(d_to["ok"])
                self.assertTrue(d_to["timedOut"])
                self.assertNotIn(b"Traceback", raw_to)

        self.assertEqual(list(self.bgm_dir.glob(".*.wav")), [])

    def test_studio_ui_assets_and_catalog_endpoints(self) -> None:
        dist_dir = self.tmp_dir / "studio-ui-dist"
        dist_dir.mkdir(parents=True, exist_ok=True)
        (dist_dir / "studio-ui.js").write_text("console.log('studio-ui');", encoding="utf-8")
        (dist_dir / "studio-ui.css").write_text("body{color:#fff;}", encoding="utf-8")

        with mock.patch.object(studio_server, "STUDIO_UI_DIST_DIR", dist_dir):
            st_html, _, raw_html = self._raw_request(
                "GET",
                "/",
                headers={"Host": f"127.0.0.1:{self.port}"},
            )
            self.assertEqual(st_html, 200)
            self.assertIn(b"/studio-ui/studio-ui.js", raw_html)
            self.assertIn(b"/studio-ui/studio-ui.css", raw_html)

            st_js, _, raw_js = self._raw_request(
                "GET",
                "/studio-ui/studio-ui.js",
                headers={"Host": f"127.0.0.1:{self.port}"},
            )
            self.assertEqual(st_js, 200)
            self.assertIn(b"studio-ui", raw_js)

            st_css, _, raw_css = self._raw_request(
                "GET",
                "/studio-ui/studio-ui.css",
                headers={"Host": f"127.0.0.1:{self.port}"},
            )
            self.assertEqual(st_css, 200)
            self.assertIn(b"color:#fff", raw_css)

        st_cat, cat_data, _ = self._raw_request(
            "GET",
            "/api/studio/catalog",
            headers={"Host": f"127.0.0.1:{self.port}"},
        )
        self.assertEqual(st_cat, 200)
        windows = cat_data["styleWindows"]
        self.assertEqual(len(windows), 5)
        self.assertEqual([w["id"] for w in windows if w["sector"] == "faceless"], [
            "refined-comic-noir",
            "flat-vector-puppet-studio",
            "procedural-comic-25d",
            "track7-flat-vector-hybrid",
        ])
        self.assertEqual([w["id"] for w in windows if w["sector"] == "talking-head"], [
            "agency-talking-head",
        ])
        self.assertGreaterEqual(len(cat_data["compositions"]), 35)
        comp_ids = {c["id"] for c in cat_data["compositions"]}
        self.assertIn("SecretWarsPart2Puppets", comp_ids)
        self.assertIn("IronManStarkSolutionsVerticalShort", comp_ids)
        self.assertIn("DoomsdaySecretsVerticalShort", comp_ids)
        puppet_win = next(w for w in windows if w["id"] == "flat-vector-puppet-studio")
        self.assertIn("SecretWarsPart2Puppets", puppet_win["compositionIds"])
        noir_win = next(w for w in windows if w["id"] == "refined-comic-noir")
        self.assertIn("IronManStarkSolutionsVerticalShort", noir_win["compositionIds"])
        self.assertIn("DoomsdaySecretsVerticalShort", noir_win["compositionIds"])
        self.assertIn("SecretWarsPart2Thumb", puppet_win["compositionIds"])

    def test_qa_still_endpoint_serves_output_images_and_rejects_traversal(self) -> None:
        fake_output = self.tmp_dir / "output"
        qa_dir = fake_output / "anubis_short" / "qa"
        qa_dir.mkdir(parents=True, exist_ok=True)
        png_bytes = b"\x89PNG\r\n\x1a\nfake_qa_image"
        (qa_dir / "01_hook.png").write_bytes(png_bytes)

        with mock.patch.object(studio_server, "OUTPUT_DIR", fake_output):
            st_ok, _, raw_ok = self._raw_request(
                "GET",
                "/api/studio/qa-still?path=output/anubis_short/qa/01_hook.png",
                headers={"Host": f"127.0.0.1:{self.port}"},
            )
            self.assertEqual(st_ok, 200)
            self.assertEqual(raw_ok, png_bytes)

            st_404, d_404, _ = self._raw_request(
                "GET",
                "/api/studio/qa-still?path=output/anubis_short/qa/missing.png",
                headers={"Host": f"127.0.0.1:{self.port}"},
            )
            self.assertEqual(st_404, 404)
            self.assertFalse(d_404["ok"])

            for bad_path in (
                "../pipeline_config.json",
                "output/../../pipeline_config.json",
                "output/%2e%2e/README.md",
                "output\\anubis_short\\qa\\01_hook.png",
                "/output/anubis_short/qa/01_hook.png",
                "pipeline/audio_master.py",
                "output/anubis_short/anubis_props.json",
                "C:/Windows/win.ini",
            ):
                st_bad, d_bad, raw_bad = self._raw_request(
                    "GET",
                    f"/api/studio/qa-still?path={bad_path}",
                    headers={"Host": f"127.0.0.1:{self.port}"},
                )
                self.assertEqual(st_bad, 403, f"Expected 403 for traversal/invalid path {bad_path!r}")
                self.assertFalse(d_bad["ok"])
                self.assertNotIn(b"Traceback", raw_bad)

            st_host, _, _ = self._raw_request(
                "GET",
                "/api/studio/qa-still?path=output/anubis_short/qa/01_hook.png",
                headers={"Host": "evil.com:8788"},
            )
            self.assertEqual(st_host, 403)


if __name__ == "__main__":
    unittest.main()
