"""Initialize the demo store without touching live or replay records."""

import asyncio
import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
os.environ["MIRSAD_MODE"] = "demo"
from sqlalchemy.orm import Session
from backend.demo import seed
from backend.store import Base, engine

if __name__ == "__main__":
    Base.metadata.create_all(engine)
    with Session(engine) as db:
        print(
            "Demo initialized."
            if asyncio.run(seed(db))
            else "Demo already initialized."
        )
