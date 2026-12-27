"""Exercise follow, rotation and restart against a real local HTTP server."""

import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
from datetime import datetime, UTC

import httpx

ROOT = Path(__file__).resolve().parents[2]


def eventually(check):
    end = time.monotonic() + 12
    while time.monotonic() < end:
        try:
            if check():
                return
        except (OSError, httpx.TransportError, ValueError):
            pass
        time.sleep(0.1)
    raise AssertionError("Expected live pipeline state did not arrive")


def test_follow_rotation_and_checkpoint(tmp_path):
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    url = f"http://127.0.0.1:{port}/api"
    env = {
        **os.environ,
        "DATA_DIR": str(tmp_path / "data"),
        "MIRSAD_MODE": "live",
        "AI_PROVIDER": "mock",
        "MIRSAD_TOKEN": "local-test",
        "MIRSAD_URL": url + "/ingest/wazuh",
        "TELEGRAM_TOKEN": "",
    }
    server = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "backend.app:app",
            "--port",
            str(port),
            "--log-level",
            "warning",
        ],
        cwd=ROOT,
        env=env,
    )
    proc = None
    log = tmp_path / "alerts.json"
    checkpoint = tmp_path / "position.json"

    def add(id, level):
        with log.open("a") as f:
            f.write(
                json.dumps(
                    {
                        "id": id,
                        "timestamp": datetime.now(UTC).isoformat(),
                        "rule": {
                            "id": "5501",
                            "level": level,
                            "groups": ["pam"],
                            "description": "Administrator session",
                        },
                        "agent": {"name": "workstation"},
                        "data": {"srcip": "10.0.0.8"},
                    }
                )
                + "\n"
            )

    def follow():
        return subprocess.Popen(
            [
                sys.executable,
                str(ROOT / "shipper/mirsad_shipper.py"),
                "follow",
                "--file",
                str(log),
                "--checkpoint",
                str(checkpoint),
            ],
            env=env,
        )

    try:
        with httpx.Client(timeout=2) as client:
            eventually(lambda: client.get(url + "/health").json()["mode"] == "live")
            add("one", 5)
            add("below-threshold", 3)
            proc = follow()

            def caught_up():
                return checkpoint.exists() and json.loads(checkpoint.read_text()) == {
                    "inode": log.stat().st_ino,
                    "offset": log.stat().st_size,
                }

            eventually(caught_up)
            log.rename(tmp_path / "alerts.json.1")
            add("two", 5)
            eventually(caught_up)
            proc.terminate()
            proc.wait(timeout=4)
            proc = follow()
            add("three", 5)
            eventually(caught_up)
            stats = client.get(url + "/stats/overview").json()
            assert (stats["alerts"], stats["incidents"], stats["ratio"]) == (3, 1, 3)
            records = client.get(url + "/alerts").json()["items"]
            assert [a["wazuh_id"] for a in records] == ["three", "two", "one"]
            assert not any(a["is_demo"] for a in records)
    finally:
        for p in (proc, server):
            if p is not None:
                p.terminate()
                p.wait(timeout=5)
