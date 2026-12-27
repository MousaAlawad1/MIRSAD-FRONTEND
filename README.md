# MIRSAD · Neural Observatory

A local investigation workspace for Wazuh alerts. The Signal Field connects recorded alert membership to selectable incidents. The same cases power the register, live event inspector, source atlas, and side-by-side comparison.

**Workspace controls:** Use **Ctrl+K** (or **⌘K**) to jump to a page or find an incident by ID, source, agent, or title. In Overview, isolate a bundle or pause trace playback; the field honors your system’s reduced-motion preference. Open **Compare** to scrub or play the selected incident’s records in order. Playback illustrates stored evidence and does not generate alerts.

## Start in demo mode

```sh
docker compose up --build
```

Open **http://localhost:8080**. The first demo startup seeds a separate SQLite store with synthetic observations and clearly labeled mock assessments. The demo is a snapshot, not a simulated stream. Dates age normally; expand the time window to inspect older cases. Demo startup requires no tokens or external services.

### Local development without Docker

From the repository root, using Python 3.12+ and Node 18.19+:

```sh
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.txt
.venv/bin/uvicorn backend.app:app --reload
```

In a second terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/api` and `/ws` to port 8000. All fonts and map geometry are served locally. `docs/design.md` records the repository audit and original art directions.

## Replay real records or a benign sample

Stop the backend, then start it with these variables (use `.env` for Compose, or export them for local development):

```sh
export MIRSAD_MODE=replay AI_PROVIDER=mock
export MIRSAD_TOKEN="$(python3 -c 'import secrets; print(secrets.token_urlsafe(32))')"
.venv/bin/uvicorn backend.app:app
```

From another shell **with the same token**, run:

```sh
python3 scripts/sample_feed.py > /tmp/mirsad-sample.jsonl
MIRSAD_URL=http://localhost:8000/api/ingest/wazuh \
  python3 shipper/mirsad_shipper.py replay /tmp/mirsad-sample.jsonl --speed 10
```

The sample contains two administrative events from one source and one file-integrity event without a source: three alerts, two incidents. The shipper preserves original timestamps; archived replay records may be outside the Overview window. The API accepts `from`/`to` for historical incident queries. Replay, live, and demo each use a separate database in `DATA_DIR` (default `data/`). The API rejects demo-marked records and mismatched shipper modes. No demo data is used to calculate live or replay metrics.

## Connect Wazuh

- Run the backend in `MIRSAD_MODE=live`, with a private `MIRSAD_TOKEN`. Use one backend worker for the in-process queue and WebSocket broadcaster.
- Install `shipper/mirsad_shipper.py` in `/opt/mirsad` on the manager. Create a `mirsad-shipper` service account with read access to `alerts.json`, install `shipper/mirsad-shipper.service`, and set `MIRSAD_URL` and `MIRSAD_TOKEN` in a root-owned `/etc/mirsad-shipper.env` (mode 0600). The service's state directory holds its acknowledged offset. Failures retain the checkpoint; duplicate Wazuh IDs are idempotent.
- The dashboard is a trusted local analyst console. Compose binds only to loopback. To connect a VM shipper, forward **only** the ingestion endpoint over an authenticated private transport. Analyst read/write endpoints have no multiuser authentication.
- Claude uses `ANTHROPIC_API_KEY` and configurable `CLAUDE_MODEL`; confirm the chosen model is available to your account. Live ingestion works without AI credentials. `AI_PROVIDER=mock` is available for offline development. External requests use a narrow structured context, excluding raw logs, free-form descriptions, hostnames, IPs, and usernames. Validated output is advisory; evidence values are checked and severity cannot fall automatically.
- Optionally mount a local city-level GeoLite2 or DB-IP `.mmdb` and set `GEOIP_DB`. Unlocated sources stay in the index; illustrative private-IP demo locations are explicitly marked LAB. DB-IP Lite data, when supplied, is from [DB-IP](https://db-ip.com), CC BY 4.0. Basemap: Natural Earth via `world-atlas`.
- `assets.yaml` accepts entries keyed by agent name, for example `assets: {core-auth: {role: identity, criticality: high, environment: lab}}`. Only recognized context values enter triage.
- `wazuh/` contains candidate local detection rules and an application decoder. On a manager, `sudo bash wazuh/deploy.sh representative.log` stages them, runs `wazuh-analysisd -t` and `wazuh-logtest`, and restores the prior files on validation failure. Confirm expected matches with your actual manager logs before restarting; manager-level validation requires Wazuh 4.14.x.
- Telegram is opt-in with `TELEGRAM_TOKEN`, `TELEGRAM_CHAT_ID`, and `DASHBOARD_URL`. Only live high/critical incidents are notified, once per recorded severity increase. Original logs never leave through this integration.

## API and data semantics

Interactive API docs: `http://localhost:8000/docs` during development. The ingest body is `{"mode":"live","alerts":[...]}` (1–50 records), authenticated with `X-MIRSAD-Token`. `/api/alerts` provides a bounded REST snapshot for initial connection and reconnect. `/ws` carries JSON `{type,data}` messages. Data is committed before broadcast.

Grouping uses agent + source IP + category, or agent + rule ID without a source, with a sliding five-minute observation window. Missing agent identity prevents cross-alert correlation. The Overview counts incidents overlapping the window and alerts timestamped inside it; the chart bins first observations. “Today” is measured from UTC midnight. Noise reduction is alerts divided by incidents. The field shows the four largest matching incident bundles, up to 48 actual alert strands per bundle. Open Compare for the complete membership.

## Checks

```sh
.venv/bin/pip install pytest
.venv/bin/python -m pytest backend/tests
cd frontend
npm run build
npx playwright install chromium --only-shell
npm run qa
```

Browser checks use the running Vite and demo API servers and write screenshots to `frontend/test-results/`. Run against a disposable demo store for interaction QA.
