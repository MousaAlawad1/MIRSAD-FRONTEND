"""Read Wazuh JSONL; checkpoint only after the API acknowledges the batch."""

import argparse
import json
import os
import sys
import time
from datetime import datetime
from pathlib import Path
from urllib import error, request


class NoRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def submit(rows, mode):
    if not rows:
        return
    token = os.environ.get("MIRSAD_TOKEN")
    url = os.environ.get("MIRSAD_URL", "http://localhost:8080/api/ingest/wazuh")
    if not token:
        raise SystemExit("Set MIRSAD_TOKEN to the configured ingestion token.")
    req = request.Request(
        url,
        data=json.dumps({"mode": mode, "alerts": rows}).encode(),
        headers={"Content-Type": "application/json", "X-MIRSAD-Token": token},
    )
    delay = 1
    while True:
        try:
            with request.build_opener(NoRedirect).open(req, timeout=15) as r:
                ack = json.load(r)
                if ack["accepted"] + ack["duplicates"] != len(rows):
                    raise RuntimeError("Incomplete acknowledgement")
            return
        except error.HTTPError as exc:
            if exc.code < 500 and exc.code != 429:
                raise SystemExit(
                    f"Ingestion rejected (HTTP {exc.code}); checkpoint retained."
                ) from None
        except (error.URLError, TimeoutError, ConnectionError):
            pass
        print(f"Connection unavailable; retrying in {delay}s.", file=sys.stderr)
        time.sleep(delay)
        delay = min(delay * 2, 30)


def run(path: Path, checkpoint: Path | None, min_level: int, speed: float):
    follow = checkpoint is not None
    state = json.loads(checkpoint.read_text()) if follow and checkpoint.exists() else {}
    last_ts = None
    current = path
    if follow and state.get("inode"):
        for p in [path, *path.parent.glob(path.name + ".*")]:
            if p.exists() and p.stat().st_ino == state["inode"]:
                current = p
                break
    while True:
        with current.open("rb") as f:
            stat = os.fstat(f.fileno())
            inode = stat.st_ino
            if state.get("inode") == inode and stat.st_size >= state["offset"]:
                f.seek(state["offset"])
            batch = []
            size = 0
            start = time.monotonic()
            acked = f.tell()
            consumed = acked

            def flush():
                nonlocal size, start, acked
                submit(batch, "live" if follow else "replay")
                batch.clear()
                size = 0
                start = time.monotonic()
                if checkpoint and consumed != acked:
                    tmp = checkpoint.with_suffix(".tmp")
                    tmp.write_text(json.dumps({"inode": inode, "offset": consumed}))
                    tmp.replace(checkpoint)
                acked = consumed

            while True:
                pos = f.tell()
                line = f.readline(1_000_001)
                if len(line) > 1_000_000:
                    raise SystemExit(
                        f"Oversize record at byte {pos}; checkpoint retained."
                    )
                if follow and line and not line.endswith(b"\n"):
                    f.seek(pos)
                    line = b""
                if line:
                    try:
                        row = json.loads(line)
                        level = int(row["rule"]["level"])
                    except (ValueError, KeyError, TypeError):
                        raise SystemExit(
                            f"Invalid record at byte {pos}; checkpoint retained."
                        ) from None
                    if level >= min_level:
                        if size + len(line) > 1_500_000:
                            flush()
                        if not follow and speed > 0:
                            ts = datetime.fromisoformat(row["timestamp"]).timestamp()
                            if last_ts is not None and ts > last_ts:
                                flush()
                                time.sleep((ts - last_ts) / speed)
                            last_ts = ts
                        batch.append(row)
                        size += len(line)
                    consumed = f.tell()
                if len(batch) >= 50 or time.monotonic() - start >= 1 or not line:
                    flush()
                if not line:
                    if not follow:
                        return
                    try:
                        live = path.stat()
                    except FileNotFoundError:
                        time.sleep(0.25)
                        continue
                    if live.st_ino != inode or live.st_size < f.tell():
                        break
                    time.sleep(0.2)
        state = {}
        current = path


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--min-level", type=int, default=int(os.getenv("MIN_LEVEL", "5")))
    s = p.add_subparsers(dest="mode", required=True)
    follow = s.add_parser("follow")
    follow.add_argument(
        "--file", type=Path, default=Path("/var/ossec/logs/alerts/alerts.json")
    )
    follow.add_argument(
        "--checkpoint", type=Path, default=Path("/var/lib/mirsad-shipper/position.json")
    )
    replay = s.add_parser("replay")
    replay.add_argument("file", type=Path)
    replay.add_argument(
        "--speed",
        type=float,
        default=0,
        help="Time multiplier; zero submits immediately",
    )
    a = p.parse_args()
    run(a.file, getattr(a, "checkpoint", None), a.min_level, getattr(a, "speed", 0))


if __name__ == "__main__":
    main()
