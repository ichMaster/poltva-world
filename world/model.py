"""The language model: one call, a text or a checked dict back, None when anything goes wrong.

Neither the key nor a prompt nor an answer is ever logged.
"""

from __future__ import annotations

import json
import logging
import socket
import time
from collections.abc import Callable
from typing import Any

log = logging.getLogger("world.model")

TIMEOUT_MS = 60_000
TRIES = 2
HOST = ("generativelanguage.googleapis.com", 443)
TRUSTED_S = 60  # so long a found connection counts without a new look


class Gemini:
    def __init__(self, key: str, name: str, voice: str = "",
                 report: Callable[[str, bool, int, int], None] | None = None) -> None:
        from google import genai
        from google.genai import types

        self._types = types
        self._client = genai.Client(api_key=key, http_options=types.HttpOptions(timeout=TIMEOUT_MS))
        self._name, self._voice = name, voice or name
        self.report = report
        self._reached = float("-inf")

    def reachable(self) -> bool:
        """Whether there is a way to the model at all; the computer may have just woken without a network."""
        if time.monotonic() - self._reached < TRUSTED_S:
            return True
        try:
            socket.create_connection(HOST, timeout=4).close()
        except OSError:
            return False
        self._reached = time.monotonic()
        return True

    def ask(self, kind: str, system: str, prompt: str, schema: dict, max_tokens: int = 700,
            voice: bool = False) -> dict | None:
        """`voice`: what a person says or sends, on the model set for it."""
        t = self._types
        name = self._voice if voice else self._name
        # the 2.5 models take a budget and can go without thinking, the later ones a level
        old = name.startswith("gemini-2.5")
        thinking = t.ThinkingConfig(thinking_budget=0) if old else t.ThinkingConfig(thinking_level="low")
        config = t.GenerateContentConfig(
            system_instruction=system, max_output_tokens=max_tokens if old else max_tokens + 1500,
            temperature=0.7 if old else 1.0,
            response_mime_type="application/json", response_schema=schema,
            thinking_config=thinking,
            automatic_function_calling=t.AutomaticFunctionCallingConfig(disable=True))
        for attempt in range(TRIES):
            tokens = (0, 0)
            try:
                answer = self._client.models.generate_content(model=name, contents=prompt, config=config)
                usage: Any = answer.usage_metadata
                tokens = (getattr(usage, "prompt_token_count", 0) or 0, getattr(usage, "candidates_token_count", 0) or 0)
                found = checked(json.loads(answer.text or ""), schema)
            except Exception as exc:  # noqa: BLE001 - a failure is silence on the wire, never a crash
                log.warning("%s: %s (try %d)", kind, type(exc).__name__, attempt + 1)
                found = None
            if self.report:
                self.report(kind, found is not None, *tokens)
            if found is not None:
                return found
        return None


KINDS = {"STRING": str, "INTEGER": int, "BOOLEAN": bool}


def checked(value: Any, schema: dict) -> dict:
    """The answer with every field of the schema and of its type; raises when a required one is missing."""
    if not isinstance(value, dict):
        raise ValueError("not an object")
    out = {}
    for name, field in schema["properties"].items():
        kind = KINDS[field["type"]]
        got = value.get(name)
        if not isinstance(got, kind) or (kind is int and isinstance(got, bool)):
            if name in schema.get("required", ()):
                raise ValueError(f"{name} is missing")
            got = kind()
        out[name] = got.strip() if isinstance(got, str) else got
    return out
