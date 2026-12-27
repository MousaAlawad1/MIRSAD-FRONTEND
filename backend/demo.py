"""Synthetic observations only. Does not generate activity on any host."""

import random
import time
from datetime import timedelta
from sqlalchemy import select
from .store import Incident, ingest, iso, now
from .triage import MockProvider, context, persist


async def seed(db):
    if db.scalar(select(Incident.id).limit(1)):
        return 0
    rng = random.Random(42)
    end = now() - timedelta(minutes=4)
    provider = MockProvider()
    catalog = [
        (
            "Repeated SSH authentication failures",
            "sshd",
            10,
            "5712",
            "T1110",
            "edge-gateway",
            "10.20.4.18",
        ),
        (
            "Web request policy violation",
            "web",
            8,
            "31101",
            None,
            "web-prod-02",
            "10.20.4.32",
        ),
        (
            "Monitored configuration changed",
            "syscheck",
            6,
            "550",
            "T1565.001",
            "app-node-01",
            None,
        ),
        (
            "Unusual inbound connection pattern",
            "ufw",
            10,
            "100120",
            "T1046",
            "edge-gateway",
            "10.20.4.18",
        ),
        (
            "Administrative session opened",
            "pam",
            5,
            "5501",
            None,
            "core-auth",
            "10.20.4.21",
        ),
        (
            "Sensitive endpoint access observed",
            "web",
            10,
            "100100",
            None,
            "web-prod-02",
            "10.20.4.32",
        ),
        (
            "Privileged authentication sequence",
            "sshd",
            14,
            "100110",
            "T1078",
            "core-auth",
            "10.20.4.77",
        ),
    ]
    for n in range(36):
        index = 6 if n in (18, 35) else rng.randrange(6)
        title, group, level, rule, mitre, agent, ip = catalog[index]
        start = end - timedelta(minutes=(35 - n) * rng.choice([29, 32, 35]))
        count = 37 if n == 35 else rng.randint(3, 32)
        for j in range(count):
            raw = {
                "id": f"demo-{n}-{j}",
                "timestamp": iso(start + timedelta(seconds=j * 3)),
                "agent": {"id": str(index + 1), "name": agent},
                "rule": {
                    "id": rule,
                    "level": level,
                    "description": title,
                    "groups": [group],
                    "mitre": {"id": [mitre] if mitre else []},
                },
                "data": {"srcip": ip} if ip else {},
                "full_log": f"Synthetic observation {j+1}: {title}.",
                "is_demo": True,
            }
            _, i, _ = ingest(db, raw, demo=True)
        i.status = "New" if n > 30 else rng.choice(["New", "Investigating", "Resolved"])
        locs = {
            "10.20.4.77": ("Netherlands", 52.37, 4.90),
            "10.20.4.32": ("United States", 40.71, -74.01),
            "10.20.4.18": ("Singapore", 1.35, 103.82),
        }
        if ip in locs:
            country, lat, lon = locs[ip]
            i.geo = dict(
                country=country,
                lat=lat,
                lon=lon,
                lab=True,
                attribution="MIRSAD demo location override",
            )
        if level >= 7:
            t = time.perf_counter()
            ctx = context(db, i)
            r, _, _ = await provider.analyze(ctx)
            persist(
                db, i, ctx, r, provider.model, round((time.perf_counter() - t) * 1000)
            )
    db.commit()
    return 36
