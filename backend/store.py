"""Local evidence store. All mutations run on the one application event loop."""

import ipaddress
import json
import os
import re
from datetime import UTC, datetime, timedelta
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import (
    JSON,
    Boolean,
    Column,
    Float,
    ForeignKey,
    Integer,
    String,
    create_engine,
    event,
    select,
)
from sqlalchemy.orm import DeclarativeBase, Session

LEVELS = ["Low", "Medium", "High", "Critical"]
STATUSES = ["New", "Investigating", "Resolved", "False Positive"]
MODE = os.getenv("MIRSAD_MODE", "demo")
if MODE not in {"live", "replay", "demo"}:
    raise ValueError("Unknown MIRSAD_MODE")
DATA = Path(os.getenv("DATA_DIR", "data"))
DATA.mkdir(parents=True, exist_ok=True)
engine = create_engine(
    f'sqlite:///{DATA / (MODE + ".sqlite3")}', connect_args={"check_same_thread": False}
)


@event.listens_for(engine, "connect")
def pragmas(conn, _):
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    conn.execute("PRAGMA busy_timeout=5000")


class Base(DeclarativeBase):
    pass


class Incident(Base):
    __tablename__ = "incidents"
    id = Column(Integer, primary_key=True)
    key = Column(String, index=True, nullable=False)
    status = Column(String, default="New", nullable=False)
    category = Column(String, nullable=False)
    agent_name = Column(String)
    src_ip = Column(String)
    first_seen = Column(String, nullable=False)
    last_seen = Column(String, nullable=False, index=True)
    alert_count = Column(Integer, nullable=False)
    max_level = Column(Integer, nullable=False)
    wazuh_severity = Column(String, nullable=False)
    final_severity = Column(String, nullable=False)
    title = Column(String, nullable=False)
    geo = Column(JSON)
    mitre = Column(JSON, nullable=False)
    is_demo = Column(Boolean, nullable=False)
    notified_level = Column(Integer, default=-1, nullable=False)


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True)
    wazuh_id = Column(String, unique=True, nullable=False)
    incident_id = Column(
        Integer, ForeignKey("incidents.id"), nullable=False, index=True
    )
    ts = Column(String, nullable=False, index=True)
    rule_id = Column(String, nullable=False)
    rule_level = Column(Integer, nullable=False)
    rule_description = Column(String, nullable=False)
    agent_name = Column(String)
    agent_ip = Column(String)
    src_ip = Column(String)
    src_user = Column(String)
    url = Column(String)
    full_log = Column(String)
    groups = Column(JSON)
    mitre_ids = Column(JSON)
    raw = Column(JSON, nullable=False)
    category = Column(String, nullable=False)
    is_demo = Column(Boolean, nullable=False)


class Analysis(Base):
    __tablename__ = "analyses"
    id = Column(Integer, primary_key=True)
    incident_id = Column(
        Integer, ForeignKey("incidents.id"), nullable=False, index=True
    )
    model = Column(String)
    prompt_version = Column(String)
    verdict = Column(String)
    severity = Column(String)
    confidence = Column(Float)
    summary = Column(String)
    explanation = Column(String)
    mitre = Column(JSON)
    actions = Column(JSON)
    evidence = Column(JSON)
    suggests_downgrade = Column(Boolean)
    latency_ms = Column(Integer)
    tokens_in = Column(Integer)
    tokens_out = Column(Integer)
    error = Column(String)
    created_at = Column(String, nullable=False)
    sampled_count = Column(Integer)
    is_demo = Column(Boolean, nullable=False)


def now():
    return datetime.now(UTC)


def iso(t):
    return t.astimezone(UTC).isoformat(timespec="microseconds").replace("+00:00", "Z")


def severity(level):
    return LEVELS[3 if level >= 13 else 2 if level >= 10 else 1 if level >= 7 else 0]


def higher(a, b):
    return max((a, b), key=LEVELS.index)


class Rule(BaseModel):
    id: str = Field(pattern=r"^\d{1,12}$", coerce_numbers_to_str=True)
    level: int = Field(ge=0, le=16, strict=True)
    description: str = Field(default="No rule description", max_length=4096)
    groups: list[str] = Field(default_factory=list, max_length=100)
    mitre: dict = Field(default_factory=dict)


class Wazuh(BaseModel):
    model_config = ConfigDict(extra="allow")
    id: str = Field(min_length=1, max_length=150)
    timestamp: datetime
    rule: Rule
    agent: dict = Field(default_factory=dict)
    data: dict = Field(default_factory=dict)
    full_log: str | None = Field(default=None, max_length=131072)

    @field_validator("timestamp")
    @classmethod
    def aware(cls, v):
        if v.tzinfo is None:
            raise ValueError("Timestamp needs a UTC offset")
        return v


def text(value):
    return value[:4096] if isinstance(value, str) and value else None


def geo(ip):
    if not ip or not ipaddress.ip_address(ip).is_global or not os.getenv("GEOIP_DB"):
        return None
    import maxminddb

    try:
        with maxminddb.open_database(os.environ["GEOIP_DB"]) as db:
            data = db.get(ip) or {}
            loc = data.get("location", {})
            name = data.get("country", {}).get("names", {}).get("en")
            if (
                name
                and loc.get("latitude") is not None
                and loc.get("longitude") is not None
            ):
                return dict(
                    country=name,
                    lat=loc["latitude"],
                    lon=loc["longitude"],
                    lab=False,
                    attribution=db.metadata().database_type,
                )
    except (OSError, ValueError):
        pass
    return None


def ingest(db: Session, raw: dict, *, demo=False):
    w = Wazuh.model_validate(raw)
    if db.scalar(select(Alert.id).where(Alert.wazuh_id == w.id)):
        return None
    src = text(w.data.get("srcip"))
    name = text(w.agent.get("name"))
    agent = name or text(w.agent.get("id"))
    if src:
        try:
            src = str(ipaddress.ip_address(src))
        except ValueError:
            src = None
    groups = [s[:100] for s in w.rule.groups if s]
    category = next(
        (
            label
            for keys, label in [
                (("sshd", "authentication"), "Authentication"),
                (("web", "apache", "nginx"), "Web activity"),
                (("syscheck", "fim"), "File integrity"),
                (("firewall", "ufw"), "Network"),
                (("sudo", "pam"), "Privilege"),
            ]
            if set(keys) & set(groups)
        ),
        groups[0] if groups else "Uncategorized",
    )
    key = json.dumps(
        [agent or f"unknown:{w.id}", src, category]
        if src
        else [agent or f"unknown:{w.id}", w.rule.id]
    )
    ts = iso(w.timestamp)
    ids = w.rule.mitre.get("id", [])
    ids = (
        [s for s in ids if isinstance(s, str) and re.fullmatch(r"T\d{4}(\.\d{3})?", s)]
        if isinstance(ids, list)
        else []
    )
    i = db.scalar(
        select(Incident)
        .where(
            Incident.key == key,
            Incident.is_demo == demo,
            Incident.last_seen >= iso(w.timestamp - timedelta(minutes=5)),
            Incident.first_seen <= iso(w.timestamp + timedelta(minutes=5)),
        )
        .order_by(Incident.last_seen.desc())
        .limit(1)
    )
    created = i is None
    sev = severity(w.rule.level)
    if i is None:
        i = Incident(
            key=key,
            category=category,
            agent_name=name,
            src_ip=src,
            first_seen=ts,
            last_seen=ts,
            alert_count=0,
            max_level=w.rule.level,
            wazuh_severity=sev,
            final_severity=sev,
            title=w.rule.description,
            mitre=[],
            geo=geo(src),
            is_demo=demo,
        )
        db.add(i)
    if w.rule.level >= i.max_level:
        i.title = w.rule.description
    i.first_seen = min(i.first_seen, ts)
    i.last_seen = max(i.last_seen, ts)
    i.alert_count += 1
    i.max_level = max(i.max_level, w.rule.level)
    i.wazuh_severity = severity(i.max_level)
    i.final_severity = higher(i.final_severity, i.wazuh_severity)
    i.mitre = sorted(set(i.mitre + ids))
    db.flush()
    a = Alert(
        wazuh_id=w.id,
        ts=ts,
        incident_id=i.id,
        rule_id=w.rule.id,
        rule_level=w.rule.level,
        rule_description=w.rule.description,
        agent_name=name,
        agent_ip=text(w.agent.get("ip")),
        src_ip=src,
        src_user=text(w.data.get("srcuser")),
        url=text(w.data.get("url")),
        full_log=w.full_log,
        groups=groups,
        mitre_ids=ids,
        category=category,
        raw=raw,
        is_demo=demo,
    )
    db.add(a)
    db.flush()
    return a, i, created


def fields(row, skip=()):
    return {
        c.name: getattr(row, c.name)
        for c in row.__table__.columns
        if c.name not in skip
    }


def latest(db, id):
    return db.scalar(
        select(Analysis)
        .where(Analysis.incident_id == id, Analysis.error.is_(None))
        .order_by(Analysis.id.desc())
        .limit(1)
    )


def record(db, i):
    a = latest(db, i.id)
    return {**fields(i, ("key", "notified_level")), "verdict": a.verdict if a else None}


def event_record(a):
    return {**fields(a), "severity": severity(a.rule_level)}


def detail(db, i, with_alerts=True):
    a = latest(db, i.id)
    return dict(
        incident=record(db, i),
        alerts=(
            [
                event_record(r)
                for r in db.scalars(
                    select(Alert)
                    .where(Alert.incident_id == i.id)
                    .order_by(Alert.ts, Alert.id)
                )
            ]
            if with_alerts
            else []
        ),
        analysis=fields(a) if a else None,
    )
