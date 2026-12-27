"""The telephone line: stations, the wire between them, where it is torn, and who hears whom."""

from __future__ import annotations

import json
import math
import random
import re
from pathlib import Path

from world.settings import ROOT

WALK_KMH = 1.7  # along the ledge beside the river: about three hours from Dry Ford to Old Mills
BOAT_KMH = 3.0
FINDS_KNOWN = 7  # so many of the finds in the tunnels the people of a station talk about


class Line:
    def __init__(self, data: dict | None = None) -> None:
        data = data or json.loads((ROOT / "data" / "stations.json").read_text(encoding="utf-8"))
        self.home: str = data["home"]
        self.stations: dict[str, dict] = {s["id"]: s for s in data["stations"]}
        self.operators: dict[str, dict] = data["operators"]
        self.segments: dict[str, dict] = {s["id"]: s for s in data["segments"]}
        self.station_of = {s["operator"]: s["id"] for s in data["stations"]}
        drawn = json.loads((ROOT / "data" / "world.json").read_text(encoding="utf-8"))
        at = {p["id"]: p["at"] for p in drawn["places"]}
        for s in self.stations.values():  # what one comes upon in the tunnels around it, the nearest first
            finds = sorted(drawn["finds"], key=lambda f: math.dist(f["at"], at[s["id"]]))
            s["finds"] = [f"{f['name']}: {f['note']}" for f in finds[:FINDS_KNOWN]]

    def name(self, station: str) -> str:
        return self.stations[station]["name"]

    def operator(self, station: str) -> str:
        return self.stations[station]["operator"]

    def path(self, a: str, b: str) -> list[str]:
        """The segments between two stations; the wire is a tree, so there is one way."""
        stack: list[tuple[str, list[str]]] = [(a, [])]
        seen = {a}
        while stack:
            at, way = stack.pop()
            if at == b:
                return way
            for seg in self.segments.values():
                if at in seg["ends"]:
                    other = seg["ends"][1] if seg["ends"][0] == at else seg["ends"][0]
                    if other not in seen:
                        seen.add(other)
                        stack.append((other, [*way, seg["id"]]))
        raise ValueError(f"no wire between {a} and {b}")

    def metres(self, a: str, b: str) -> int:
        return sum(self.segments[s]["length_m"] for s in self.path(a, b))

    def hours(self, a: str, b: str, boat: bool = False) -> float:
        return self.metres(a, b) / 1000 / (BOAT_KMH if boat else WALK_KMH)

    def reach(self, station: str, torn: set[str]) -> set[str]:
        """Every station that hears this one, itself included."""
        return {s for s in self.stations if not torn & set(self.path(station, s))}

    def nearest_to_break(self, segment: str) -> str:
        """The station whose operator walks out to look for a break."""
        ends = self.segments[segment]["ends"]
        torn = {segment}
        side = self.reach(self.home, torn)
        return min(side, key=lambda s: min(self._to_end(s, e, torn) for e in ends))

    def _to_end(self, station: str, end: str, torn: set[str]) -> float:
        way = self.path(station, end)
        return float("inf") if torn & set(way) else sum(self.segments[s]["length_m"] for s in way)


LOST = "…"  # stands in what was heard for one word that did not arrive


def plain(text: str) -> str:
    """What is said into the receiver, as one paragraph without signs that nobody can say. Square brackets go too: the
    voice would take what stands in them for a stage direction."""
    text = re.sub(r"[\[\](){}<>*_#|\\]", " ", text.replace(LOST, ", "))
    text = re.sub(r"\s+", " ", text).strip()
    text = re.sub(r'^[«"“„]([^«»"“”„]*)[»"”“]$', r"\1", text).strip()  # the whole of it put in quotation marks
    return re.sub(r"\s+([,.!?;:])", r"\1", re.sub(r"(,\s*)+(?=[,.!?])", "", text))


def lose(text: str, chance: float, rng: random.Random) -> str:
    """The same words, with LOST for each that the line has swallowed; never two in a row, and never the first."""
    out: list[str] = []
    for w in text.split(" "):
        out.append(LOST if out and out[-1] != LOST and re.search(r"\w", w) and rng.random() < chance else w)
    return " ".join(out)


def read(folder: str, name: str) -> str:
    """A text of the canon: the world, a place or a person."""
    return (Path(ROOT) / "canon" / folder / f"{name}.md").read_text(encoding="utf-8").strip()
