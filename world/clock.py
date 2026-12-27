"""The world's calendar: the owner's clock, some years ahead. Times are kept as real timestamps everywhere."""

from __future__ import annotations

from datetime import datetime, timedelta

MONTHS = ("січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня",
          "листопада", "грудня")
HOUR = 3600.0
DAY = 24 * HOUR


def local(t: float) -> datetime:
    return datetime.fromtimestamp(t)


def part_of_day(hour: int) -> str:
    if hour < 5:
        return "ніч"
    if hour < 11:
        return "ранок"
    if hour < 17:
        return "день"
    if hour < 22:
        return "вечір"
    return "пізній вечір"


def spoken(t: float, years: int) -> str:
    """27 грудня 2091, 06:12, ранок"""
    d = local(t)
    return f"{d.day} {MONTHS[d.month - 1]} {d.year + years}, {d:%H:%M}, {part_of_day(d.hour)}"


def short(t: float) -> str:
    d = local(t)
    return f"{d.day} {MONTHS[d.month - 1]} {d:%H:%M}"


def midnight(t: float, days: int = 0) -> float:
    d = local(t).replace(hour=0, minute=0, second=0, microsecond=0) + timedelta(days=days)
    return d.timestamp()


def at_hour(t: float, hour: float) -> float:
    """That hour of the day `t` lies in; an hour past 24 is in the night after it."""
    return midnight(t) + hour * HOUR


def is_awake(t: float, wakes: float, sleeps: float) -> bool:
    d = local(t)
    hour = d.hour + d.minute / 60
    return wakes <= hour < sleeps or hour + 24 < sleeps


def next_waking(t: float, wakes: float, sleeps: float) -> float:
    if is_awake(t, wakes, sleeps):
        return t
    today = at_hour(t, wakes)
    return today if today > t else midnight(t, 1) + wakes * HOUR
