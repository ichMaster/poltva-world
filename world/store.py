"""Everything the world keeps, in one SQLite file."""

from __future__ import annotations

import json
import sqlite3
import threading
from pathlib import Path
from typing import Any

SCHEMA = """
CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL);
-- What really happened. Only the chronicler reads it, never a person and never the page.
CREATE TABLE IF NOT EXISTS journal (id INTEGER PRIMARY KEY, t REAL, place TEXT, story TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS stories (id TEXT PRIMARY KEY, place TEXT, title TEXT, state TEXT, open INTEGER, t REAL);
-- Every call on the line. `reach`: the stations that heard it; `heard`: the words as they arrived at home, NULL if they
-- did not; `noise`: how bad the line was, 0 to 1.
CREATE TABLE IF NOT EXISTS wire (id INTEGER PRIMARY KEY, t REAL, station TEXT, who TEXT, addressee TEXT, text TEXT,
  heard TEXT, reach TEXT, story TEXT, reply_to INTEGER, depth INTEGER, kind TEXT, noise REAL);
-- What was made into sound: a record of what it has cost, nothing depends on it.
CREATE TABLE IF NOT EXISTS spoken (id INTEGER PRIMARY KEY, t REAL, call INTEGER, characters INTEGER);
-- What is said aloud. `place`: the station it was said at, NULL for home.
CREATE TABLE IF NOT EXISTS room (id INTEGER PRIMARY KEY, t REAL, who TEXT, kind TEXT, text TEXT, about INTEGER,
  place TEXT);
CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, t REAL, who TEXT, kind TEXT, text TEXT);
CREATE TABLE IF NOT EXISTS due (id INTEGER PRIMARY KEY, t REAL, kind TEXT, data TEXT);
CREATE TABLE IF NOT EXISTS usage (id INTEGER PRIMARY KEY, t REAL, kind TEXT, owner INTEGER, ok INTEGER,
  tokens_in INTEGER, tokens_out INTEGER);
CREATE INDEX IF NOT EXISTS due_t ON due (t, id);
CREATE INDEX IF NOT EXISTS wire_t ON wire (t, id);
CREATE INDEX IF NOT EXISTS room_t ON room (t, id);
"""


class Store:
    def __init__(self, path: Path | str) -> None:
        if path != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._db = sqlite3.connect(path, check_same_thread=False, isolation_level=None)
        self._db.row_factory = sqlite3.Row
        self._lock = threading.RLock()
        self._db.executescript(SCHEMA)
        # a world from before the owner could walk: everything was said at home
        if "place" not in {r["name"] for r in self._db.execute("PRAGMA table_info(room)")}:
            self._db.execute("ALTER TABLE room ADD COLUMN place TEXT")

    def rows(self, sql: str, *args: Any) -> list[dict]:
        with self._lock:
            return [dict(r) for r in self._db.execute(sql, args).fetchall()]

    def row(self, sql: str, *args: Any) -> dict | None:
        found = self.rows(sql, *args)
        return found[0] if found else None

    def run(self, sql: str, *args: Any) -> int:
        with self._lock:
            return self._db.execute(sql, args).lastrowid or 0

    def insert(self, table: str, **values: Any) -> int:
        names = ", ".join(values)
        marks = ", ".join("?" * len(values))
        return self.run(f"INSERT INTO {table} ({names}) VALUES ({marks})", *values.values())

    def get(self, key: str, default: Any = None) -> Any:
        found = self.row("SELECT value FROM kv WHERE key = ?", key)
        return json.loads(found["value"]) if found else default

    def put(self, key: str, value: Any) -> None:
        self.run("INSERT INTO kv VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value", key,
                 json.dumps(value, ensure_ascii=False))

    # what is still to come

    def push(self, t: float, kind: str, **data: Any) -> int:
        return self.insert("due", t=t, kind=kind, data=json.dumps(data, ensure_ascii=False))

    def next_due(self, until: float) -> dict | None:
        found = self.row("SELECT * FROM due WHERE t <= ? ORDER BY t, id LIMIT 1", until)
        return found | {"data": json.loads(found["data"])} if found else None

    def done(self, due_id: int) -> None:
        self.run("DELETE FROM due WHERE id = ?", due_id)

    def close(self) -> None:
        with self._lock:
            self._db.close()
