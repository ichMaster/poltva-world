"""The calls as sound: spoken by ElevenLabs, and then sent through the bad line. Spoken once, when somebody wants to
hear them, and kept beside the world.

Neither the key nor a text is ever logged.
"""

from __future__ import annotations

import base64
import json
import logging
import threading
import urllib.error
import urllib.request
from collections.abc import Callable
from pathlib import Path

from world import phone
from world.line import LOST
from world.settings import ROOT
from world.store import Store

log = logging.getLogger("world.voice")

URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=pcm_16000"
TIMEOUT_S = 60


class Silent(Exception):
    """Why a call cannot be heard: "none" no key, "model" the service does not answer."""


class ElevenLabs:
    def __init__(self, key: str, model: str) -> None:
        self._key, self._model = key, model

    def speak(self, voice: str, text: str, seed: int) -> tuple[bytes, dict]:
        """PCM with 16 kHz, and when each character of the text is said."""
        body = {"text": text, "model_id": self._model, "language_code": "uk", "seed": seed,
                "voice_settings": {"stability": 0.4, "similarity_boost": 0.75}}
        request = urllib.request.Request(URL.format(voice=voice), data=json.dumps(body).encode(),
                                         headers={"xi-api-key": self._key, "Content-Type": "application/json"})
        with urllib.request.urlopen(request, timeout=TIMEOUT_S) as answer:
            got = json.load(answer)
        return base64.b64decode(got["audio_base64"]), got["alignment"]


def lost_seconds(said: str, heard: str, times: dict, skip: int) -> list[tuple[float, float]]:
    """When the words were said that did not arrive. `skip`: characters before the words, the direction."""
    out, at = [], skip
    start, end = times["character_start_times_seconds"], times["character_end_times_seconds"]
    for word, came in zip(said.split(" "), heard.split(" "), strict=True):
        if came == LOST and at + len(word) <= len(start):
            out.append((start[at], end[at + len(word) - 1]))
        at += len(word) + 1
    return out


class Voices:
    def __init__(self, store: Store, folder: Path, settings: dict, speaker: ElevenLabs | None,
                 clock: Callable[[], float]) -> None:
        self.store, self.folder, self.settings, self.speaker, self.clock = store, folder, settings, speaker, clock
        self.cast = json.loads((ROOT / "data" / "voices.json").read_text(encoding="utf-8"))["voices"]
        self._one = threading.Lock()  # two who want the same call must not have it spoken twice

    def why_not(self) -> str | None:
        return "none" if self.speaker is None else None

    def listen(self, call: dict) -> bytes:
        """The recording of a call as WAV; raises Silent."""
        who = self.cast.get(call["who"])
        if who is None:  # the owner, who has a voice without us
            raise Silent("none")
        path = self.folder / f"{call['id']}.wav"
        with self._one:
            if path.is_file():
                return path.read_bytes()
            why = self.why_not()
            if why:
                raise Silent(why)
            direction = f"[{who['how']}] "
            text = direction + call["text"]
            try:
                pcm, times = self.speaker.speak(who["id"], text, call["id"])
                if "".join(times["characters"]) != text:
                    raise ValueError("the times belong to another text")
                gone = lost_seconds(call["text"], call["heard"], times, len(direction))
                begins = times["character_start_times_seconds"][len(direction)]
            except (OSError, ValueError, KeyError, TypeError, urllib.error.HTTPError) as exc:
                log.warning("a call was not spoken: %s %s", type(exc).__name__, getattr(exc, "code", ""))
                raise Silent("model") from None
            self.store.insert("spoken", t=self.clock(), call=call["id"], characters=len(text))
            voice = phone.samples(pcm)[int(max(0.0, begins - 0.05) * phone.RATE):]
            gone = [(a - max(0.0, begins - 0.05), b - max(0.0, begins - 0.05)) for a, b in gone]
            sound = phone.wav(phone.over_the_line(voice, call["noise"] * self.settings["voice"]["noise"], call["id"],
                                                  gone))
            self.folder.mkdir(parents=True, exist_ok=True)
            half = path.with_suffix(".part")
            half.write_bytes(sound)
            half.replace(path)
            return sound
