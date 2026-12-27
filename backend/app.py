import asyncio
import hmac
import json
import os
import time
from contextlib import asynccontextmanager
from datetime import datetime, timedelta
from typing import Literal
from urllib.parse import urlsplit

import httpx
from fastapi import (
    FastAPI,
    Header,
    HTTPException,
    Query,
    Request,
    WebSocket,
)
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ValidationError
from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from . import demo
from .store import (
    Alert,
    Analysis,
    Base,
    Incident,
    LEVELS,
    MODE,
    detail,
    engine,
    event_record,
    ingest,
    iso,
    now,
    record,
)
from .triage import PROVIDER, Triage

clients = set()
notification_tasks = {}


async def broadcast(kind, data):
    for queue in tuple(clients):
        if queue.full():
            # Force a reconnect + REST resync instead of dropping evidence silently.
            while not queue.empty():
                queue.get_nowait()
            queue.put_nowait(None)
            clients.discard(queue)
        else:
            queue.put_nowait({"type": kind, "data": data})


async def telegram(id):
    try:
        while True:
            with Session(engine) as db:
                i = db.get(Incident, id)
                level = LEVELS.index(i.final_severity)
                if level < 2 or level <= i.notified_level:
                    return
                # Only allowlisted summary fields leave the local environment.
                msg = f'MIRSAD · {i.final_severity} · INC-{id:04d}\n{i.alert_count} related alerts. Source: {i.src_ip or "unknown"}\n{os.getenv("DASHBOARD_URL","http://localhost:8080")}/incidents?id={id}'
            async with httpx.AsyncClient(timeout=8) as c:
                r = await c.post(
                    f'https://api.telegram.org/bot{os.environ["TELEGRAM_TOKEN"]}/sendMessage',
                    json={"chat_id": os.environ["TELEGRAM_CHAT_ID"], "text": msg},
                )
                r.raise_for_status()
            with Session(engine) as db:
                db.get(Incident, id).notified_level = level
                db.commit()
    except (httpx.HTTPError, KeyError):
        return
    finally:
        notification_tasks.pop(id, None)


def notify(id):
    if (
        MODE == "live"
        and os.getenv("TELEGRAM_TOKEN")
        and os.getenv("TELEGRAM_CHAT_ID")
        and id not in notification_tasks
    ):
        notification_tasks[id] = asyncio.create_task(telegram(id))


triage = Triage(broadcast, notify)


@asynccontextmanager
async def lifespan(_):
    global triage
    triage = Triage(broadcast, notify)
    Base.metadata.create_all(engine)
    if MODE == "demo":
        with Session(engine) as db:
            await demo.seed(db)
    triage.start()
    try:
        yield
    finally:
        await triage.stop()
        tasks = list(notification_tasks.values())
        for t in tasks:
            t.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)


app = FastAPI(title="MIRSAD Neural Observatory", lifespan=lifespan)


def origin_ok(headers):
    origin = headers.get("origin")
    return (
        not origin
        or urlsplit(origin).netloc == headers.get("host")
        or origin
        in os.getenv(
            "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
    )


@app.middleware("http")
async def origin_guard(r, call_next):
    if not origin_ok(r.headers):
        return JSONResponse({"detail": "Origin not allowed"}, 403)
    response = await call_next(r)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.exception_handler(RequestValidationError)
async def invalid(_, exc):
    return JSONResponse({"detail": "Invalid request parameters"}, 422)


def get_case(db, id):
    i = db.get(Incident, id)
    if not i:
        raise HTTPException(404, "Incident not found")
    return i


@app.get("/api/health")
def health():
    return dict(status="ok", mode=MODE, provider=PROVIDER, ai_state=triage.state)


@app.get("/api/stats/ai")
async def ai_stats():
    with Session(engine) as db:
        return dict(
            provider=PROVIDER,
            state=triage.state,
            completed=db.scalar(
                select(func.count(Analysis.id)).where(Analysis.error.is_(None))
            ),
            queue=triage.queue.qsize(),
            calls_last_hour=sum(1 for t in triage.calls if time.monotonic() - t < 3600),
        )


@app.post("/api/ingest/wazuh")
async def batch(r: Request, x_mirsad_token: str | None = Header(None)):
    token = os.getenv("MIRSAD_TOKEN")
    if not token or not hmac.compare_digest(
        token.encode(), (x_mirsad_token or "").encode()
    ):
        raise HTTPException(401, "Ingestion authentication required")
    if MODE == "demo":
        raise HTTPException(409, "Select live or replay mode for ingestion")
    buf = bytearray()
    async for chunk in r.stream():
        if len(buf) + len(chunk) > 2_000_000:
            raise HTTPException(413, "Batch is too large")
        buf.extend(chunk)
    try:

        def invalid_number(_):
            raise ValueError("Non-finite JSON number")

        body = json.loads(buf, parse_constant=invalid_number)
        items = body["alerts"] if isinstance(body, dict) else body
        if not isinstance(items, list) or not 1 <= len(items) <= 50:
            raise ValueError()
        if isinstance(body, dict) and body.get("mode", MODE) != MODE:
            raise HTTPException(409, "Shipper mode does not match workspace")
        messages = []
        affected = {}
        with Session(engine) as db:
            for item in items:
                if not isinstance(item, dict) or item.get("is_demo"):
                    raise ValueError()
                result = ingest(db, item)
                if result:
                    a, i, new = result
                    messages.append(event_record(a))
                    affected[i.id] = (
                        affected.get(i.id, (False, 0))[0] or new,
                        i.max_level,
                    )
            db.commit()
    except (
        ValidationError,
        ValueError,
        KeyError,
        TypeError,
        OverflowError,
        RecursionError,
    ):
        raise HTTPException(
            422, "Invalid Wazuh batch; no records were committed"
        ) from None
    for m in messages:
        await broadcast("alert.received", m)
    for id, (created, level) in affected.items():
        await broadcast(
            "incident.created" if created else "incident.updated", {"id": id}
        )
        notify(id)
        if level >= 7:
            triage.observe(id)
    return {"accepted": len(messages), "duplicates": len(items) - len(messages)}


@app.get("/api/incidents")
def incidents(
    severity: str = "",
    status: str = "",
    category: str = "",
    q: str = Query("", max_length=300),
    hours: int | None = Query(None, ge=1, le=87600),
    since: datetime | None = Query(None, alias="from"),
    until: datetime | None = Query(None, alias="to"),
    limit: int = Query(30, ge=1, le=100),
    cursor: int | None = None,
):
    stmt = select(Incident)
    for field, v in (
        (Incident.final_severity, severity),
        (Incident.status, status),
        (Incident.category, category),
    ):
        if v:
            stmt = stmt.where(field == v)
    if hours:
        stmt = stmt.where(Incident.last_seen >= iso(now() - timedelta(hours=hours)))
    if since:
        stmt = stmt.where(Incident.last_seen >= iso(since))
    if until:
        stmt = stmt.where(Incident.first_seen <= iso(until))
    if q:
        terms = [
            field.contains(q, autoescape=True)
            for field in (
                Incident.title,
                Incident.agent_name,
                Incident.src_ip,
                Incident.category,
            )
        ]
        n = q.upper().removeprefix("INC-")
        if n.isascii() and n.isdecimal() and len(n) < 16:
            terms.append(Incident.id == int(n))
        stmt = stmt.where(or_(*terms))
    with Session(engine) as db:
        if cursor:
            i = get_case(db, cursor)
            stmt = stmt.where(
                or_(
                    Incident.last_seen < i.last_seen,
                    and_(Incident.last_seen == i.last_seen, Incident.id < i.id),
                )
            )
        rows = db.scalars(
            stmt.order_by(Incident.last_seen.desc(), Incident.id.desc()).limit(
                limit + 1
            )
        ).all()
        return dict(
            items=[record(db, i) for i in rows[:limit]],
            next_cursor=rows[limit - 1].id if len(rows) > limit else None,
            categories=db.scalars(
                select(Incident.category).distinct().order_by(Incident.category)
            ).all(),
        )


@app.get("/api/incidents/{id}")
def incident(id: int):
    with Session(engine) as db:
        return detail(db, get_case(db, id))


class Change(BaseModel):
    status: Literal["New", "Investigating", "Resolved", "False Positive"]


@app.patch("/api/incidents/{id}")
async def update(id: int, body: Change):
    with Session(engine) as db:
        i = get_case(db, id)
        i.status = body.status
        db.commit()
    await broadcast("incident.updated", {"id": id})
    return body


@app.post("/api/incidents/{id}/analyze")
async def analyze(id: int):
    with Session(engine) as db:
        get_case(db, id)
    try:
        return await triage.request(id)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from None


@app.get("/api/alerts")
def alerts(
    hours: int = Query(24, ge=1, le=87600), limit: int = Query(250, ge=1, le=500)
):
    where = Alert.ts >= iso(now() - timedelta(hours=hours))
    with Session(engine) as db:
        return dict(
            items=[
                event_record(a)
                for a in db.scalars(
                    select(Alert)
                    .where(where)
                    .order_by(Alert.ts.desc(), Alert.id.desc())
                    .limit(limit)
                )
            ],
            total=db.scalar(select(func.count(Alert.id)).where(where)),
        )


def sources(rows):
    index = {}
    for i in rows:
        if not i.src_ip:
            continue
        s = index.setdefault(
            i.src_ip,
            dict(
                ip=i.src_ip, count=0, severity=i.final_severity, geo=i.geo, incidents=[]
            ),
        )
        s["count"] += 1
        s["incidents"].append(i.id)
        s["severity"] = max(s["severity"], i.final_severity, key=LEVELS.index)
    return sorted(index.values(), key=lambda s: (-s["count"], s["ip"]))


@app.get("/api/map/sources")
def map_sources(hours: int = Query(24, ge=1, le=87600), severity: str = ""):
    with Session(engine) as db:
        data = sources(
            db.scalars(
                select(Incident)
                .where(Incident.last_seen >= iso(now() - timedelta(hours=hours)))
                .order_by(Incident.last_seen.desc())
            )
        )
        return [s for s in data if not severity or s["severity"] == severity]


@app.get("/api/stats/overview")
def overview(hours: int = Query(24, ge=1, le=87600)):
    end = now()
    start = end - timedelta(hours=hours)
    cut = iso(start)
    bins = 12
    step = (end - start) / bins
    trend = [
        {"time": iso(start + step * n), **dict.fromkeys(LEVELS, 0)} for n in range(bins)
    ]
    with Session(engine) as db:
        rows = db.scalars(
            select(Incident)
            .where(Incident.last_seen >= cut, Incident.first_seen <= iso(end))
            .order_by(Incident.last_seen.desc(), Incident.id.desc())
        ).all()
        dist = dict.fromkeys(LEVELS, 0)
        for i in rows:
            dist[i.final_severity] += 1
            n = int((datetime.fromisoformat(i.first_seen) - start) // step)
            if 0 <= n < bins:
                trend[n][i.final_severity] += 1
        spotlight = max(
            (i for i in rows if i.status not in ("Resolved", "False Positive")),
            key=lambda i: (LEVELS.index(i.final_severity), i.last_seen),
            default=None,
        )
        count = db.scalar(
            select(func.count(Alert.id)).where(Alert.ts.between(cut, iso(end)))
        )
        mean = db.scalar(
            select(func.avg(Analysis.latency_ms)).where(
                Analysis.error.is_(None), Analysis.created_at.between(cut, iso(end))
            )
        )
        today = db.scalar(
            select(func.count(Incident.id)).where(
                Incident.first_seen.between(
                    iso(end.replace(hour=0, minute=0, second=0, microsecond=0)),
                    iso(end),
                )
            )
        )
        return dict(
            alerts=count,
            incidents=len(rows),
            today=today,
            critical=dist["Critical"],
            ratio=count / len(rows) if rows else None,
            mean_ms=mean,
            updated=iso(end),
            field=[
                record(db, i) for i in sorted(rows, key=lambda i: -i.alert_count)[:4]
            ],
            recent=[record(db, i) for i in rows[:5]],
            spotlight=detail(db, spotlight, False) if spotlight else None,
            trend=trend,
            distribution=dist,
            sources=sources(rows)[:5],
        )


@app.websocket("/ws")
async def stream(ws: WebSocket):
    if not origin_ok(ws.headers):
        await ws.close(code=1008)
        return
    await ws.accept()
    queue = asyncio.Queue(maxsize=512)
    clients.add(queue)

    async def send():
        while True:
            msg = await queue.get()
            if msg is None:
                await ws.close(code=1013)
                return
            await ws.send_json(msg)

    async def receive():
        while True:
            if (await ws.receive())["type"] == "websocket.disconnect":
                return

    tasks = [asyncio.create_task(f()) for f in (send, receive)]
    try:
        await asyncio.wait(tasks, return_when=asyncio.FIRST_COMPLETED)
    finally:
        clients.discard(queue)
        for t in tasks:
            t.cancel()
        await asyncio.gather(*tasks, return_exceptions=True)
