"""Settings from world.toml, and the model's key, read from another project's .env when the world starts."""

from __future__ import annotations

import os
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load(path: Path | None = None) -> dict:
    with open(path or ROOT / "world.toml", "rb") as f:
        return tomllib.load(f)


def read_key(settings: dict, section: str = "model") -> str | None:
    """The key from the environment, else from the file named in the settings, .env or a flat YAML. It is never written
    anywhere."""
    name = settings[section]["key"]
    if os.environ.get(name):
        return os.environ[name].strip()
    path = (ROOT / settings[section]["key_file"]).resolve()
    if not path.is_file():
        return None
    for line in path.read_text(encoding="utf-8").splitlines():
        left, sep, right = line.partition(":" if path.suffix in (".yaml", ".yml") else "=")
        if sep and left.removeprefix("export ").strip() == name:
            value = right.strip()
            if value[:1] in ("'", '"'):
                return value[1:].partition(value[0])[0] or None
            return value.split(" #")[0].split("\t#")[0].strip() or None
    return None
