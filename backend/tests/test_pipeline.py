import os
import tempfile
from datetime import timedelta
from pathlib import Path

# Select an isolated store before the app creates its engine.
tmp = tempfile.TemporaryDirectory()
os.environ.update(
    DATA_DIR=tmp.name,
    MIRSAD_MODE="replay",
    AI_PROVIDER="mock",
    MIRSAD_TOKEN="test-only",
)
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session
from backend.app import app
from backend.store import Base, engine, Incident, Analysis, iso, now
from backend.triage import Result, context, mask, persist


@pytest.fixture
def client():
    Base.metadata.drop_all(engine)
    with TestClient(app) as c:
        yield c


def row(id, t, ip="10.2.0.1", level=10, rule="5712", agent="gateway"):
    return {
        "id": id,
        "timestamp": iso(t),
        "agent": {"name": agent},
        "rule": {
            "id": rule,
            "level": level,
            "description": "Authentication observation",
            "groups": ["sshd"],
            "mitre": {"id": ["T1110"]},
        },
        "data": {"srcip": ip} if ip else {},
        "full_log": "untrusted evidence",
    }


def send(c, rows):
    return c.post(
        "/api/ingest/wazuh",
        headers={"X-MIRSAD-Token": "test-only"},
        json={"mode": "replay", "alerts": rows},
    )


def test_atomic_auth_dedupe_window_and_fallback(client):
    t = now() - timedelta(minutes=30)
    a = row("a", t)
    b = row("b", t + timedelta(minutes=5))
    c = row("c", t + timedelta(minutes=11))
    assert client.post("/api/ingest/wazuh", json=[a]).status_code == 401
    assert send(client, [a, {"id": "invalid"}]).status_code == 422
    assert client.get("/api/incidents").json()["items"] == []
    assert send(
        client,
        [
            a,
            b,
            c,
            row("d", t, None),
            row("e", t, None),
            row("f", t, None, rule="1"),
            row("g", t, agent="other"),
        ],
    ).json() == {"accepted": 7, "duplicates": 0}
    assert send(client, [a]).json()["duplicates"] == 1
    assert send(client, [{**a, "is_demo": True}]).status_code == 422
    results = client.get("/api/incidents").json()["items"]
    assert sorted(i["alert_count"] for i in results) == [1, 1, 1, 2, 2]
    d = client.get("/api/stats/overview").json()
    assert d["incidents"] == 5 and d["alerts"] == 7 and d["ratio"] == 1.4
    first = client.get("/api/incidents?limit=2").json()
    second = client.get(
        "/api/incidents", params={"limit": 2, "cursor": first["next_cursor"]}
    ).json()
    assert not {i["id"] for i in first["items"]} & {i["id"] for i in second["items"]}


def test_ws_status_and_analysis(client):
    with client.websocket_connect("/ws") as ws:
        assert send(client, [row("a", now())]).status_code == 200
        m = ws.receive_json()
        assert (
            m["type"] == "alert.received"
            and m["data"]["raw"]["full_log"] == "untrusted evidence"
        )
        id = ws.receive_json()["data"]["id"]
        path = f"/api/incidents/{id}"
        assert client.patch(path, json={"status": "Investigating"}).status_code == 200
        assert ws.receive_json()["type"] == "incident.updated"
        assert client.post(path + "/analyze").status_code == 200
        assert ws.receive_json()["type"] == "analysis.completed"
    data = client.get(path).json()
    assert data["incident"]["status"] == "Investigating"
    assert data["analysis"]["evidence"][0]["verified"]
    assert data["analysis"]["is_demo"] is False
    assert (
        client.post(
            path + "/analyze", headers={"Origin": "https://unrelated.example"}
        ).status_code
        == 403
    )


def test_ai_evidence_and_severity_floor(client):
    send(client, [row("a", now(), level=14)])
    with Session(engine) as db:
        i = db.scalar(select(Incident))
        ctx = context(db, i)
        assert "untrusted evidence" not in str(ctx) and i.src_ip not in str(ctx)
        r = Result(
            verdict="Benign",
            severity="Low",
            confidence=0.7,
            summary="Review needed.",
            explanation="Insufficient context.",
            mitre=["T0000"],
            recommended_actions=["Review", "Confirm"],
            evidence=[
                {"field": "max_level", "value": "13"},
                {"field": "max_level", "value": "14"},
            ],
        )
        a = persist(db, i, ctx, r, "test", 3)
        assert a.suggests_downgrade and i.final_severity == "Critical"
        assert [e["verified"] for e in a.evidence] == [False, True] and a.mitre == []


def test_masking():
    s = mask(
        'password="two words" token=abc user=a@example.test Authorization: Bearer secret'
    )
    for value in ("two words", "abc", "a@example.test", "secret"):
        assert value not in s
