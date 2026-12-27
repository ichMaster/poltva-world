"""The level of the water in Dry Ford, from the real rain in Lviv (Open-Meteo, no key)."""

from __future__ import annotations

import json
import logging
import math
import urllib.request
from datetime import datetime

log = logging.getLogger("world.water")

URL = ("https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&hourly=rain,temperature_2m"
       "&past_days=7&forecast_days=2&timezone=Europe%2FKyiv")


def fetch(settings: dict) -> dict[str, float] | None:
    """Millimetres of rain by hour ("2026-12-27T05:00"), or None."""
    url = URL.format(lat=settings["water"]["latitude"], lon=settings["water"]["longitude"])
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            hourly = json.load(r)["hourly"]
        return {t: float(mm or 0) for t, mm in zip(hourly["time"], hourly["rain"], strict=True)}
    except Exception as exc:  # noqa: BLE001 - without the weather the water keeps its last rain
        log.warning("no weather: %s", type(exc).__name__)
        return None


def level_cm(rain: dict[str, float], t: float, base: float) -> int:
    """A quick wave after the rain and a slow one that stays for days."""
    quick = slow = 0.0
    for hour, mm in rain.items():
        age = (t - datetime.fromisoformat(hour).timestamp()) / 3600
        if mm and 0 <= age <= 7 * 24:
            quick += mm * math.exp(-age / 7)
            slow += mm * math.exp(-age / 48)
    return round(base + 5.0 * quick + 3.0 * slow)


def state(cm: float, settings: dict) -> str:
    if cm < settings["water"]["low_cm"]:
        return "low"
    return "high" if cm > settings["water"]["high_cm"] else "normal"


def raining(rain: dict[str, float], t: float) -> float:
    hour = datetime.fromtimestamp(t).strftime("%Y-%m-%dT%H:00")
    return rain.get(hour, 0.0)
