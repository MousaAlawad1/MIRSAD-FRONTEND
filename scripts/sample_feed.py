"""Write benign Wazuh-shaped JSONL observations with current UTC timestamps."""

import json
from datetime import UTC, datetime, timedelta

start = datetime.now(UTC) - timedelta(minutes=2)
for n, description in enumerate(
    [
        "Administrator session opened",
        "Administrator session closed",
        "Scheduled integrity check completed",
    ]
):
    print(
        json.dumps(
            {
                "id": f"sample-{int(start.timestamp())}-{n}",
                "timestamp": (start + timedelta(seconds=n * 15)).isoformat(),
                "agent": {"name": "dev-workstation"},
                "rule": {
                    "id": str(5501 + n),
                    "level": 5,
                    "groups": ["pam"] if n < 2 else ["syscheck"],
                    "description": description,
                },
                "data": {"srcip": "10.0.0.8"} if n < 2 else {},
            }
        )
    )
