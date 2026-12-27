"""What a bad telephone line does to a voice. The recorder at home keeps the call as it arrived, faults and all."""

from __future__ import annotations

import io
import wave

import numpy as np

RATE = 16_000
LOW, HIGH = 320, 2_900  # what an old receiver lets through, in hertz
LEAD, TAIL = 0.55, 0.35  # seconds of bare line before and after the voice


def _through(x: np.ndarray, low: float, high: float, bumps: tuple[tuple[float, float, float], ...] = ()) -> np.ndarray:
    """The band from low to high, with resonances: (hertz, width, times as loud)."""
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    gain = 1 / np.sqrt(1 + (low / np.maximum(f, 1)) ** 8) / np.sqrt(1 + (f / high) ** 14)
    for at, width, times in bumps:
        gain *= 1 + (times - 1) * np.exp(-(((f - at) / width) ** 2))
    return np.fft.irfft(np.fft.rfft(x) * gain, len(x))


def _wander(n: int, hertz: float, rng: np.random.Generator) -> np.ndarray:
    """A curve that wanders between 0 and 1, about so many times a second."""
    points = rng.random(max(4, int(n / RATE * hertz) + 4))
    at = np.linspace(0, len(points) - 1.001, n)
    k, part = at.astype(int), at % 1
    return points[k] + (points[k + 1] - points[k]) * (part * part * (3 - 2 * part))


def _crackle(n: int, per_second: float, rng: np.random.Generator) -> np.ndarray:
    """Single sparks, each with its own strength and a short ring."""
    out = np.zeros(n + 200)
    for at in rng.integers(0, n, rng.poisson(per_second * n / RATE)):
        size = int(rng.integers(8, 90))
        out[at:at + size] += rng.normal(0, 1, size) * np.exp(-np.arange(size) / (size / 4)) * rng.pareto(2.6)
    return np.clip(out[:n], -4, 4)


def over_the_line(voice: np.ndarray, noise: float, seed: int, lost: list[tuple[float, float]] = ()) -> np.ndarray:
    """`voice`: samples from -1 to 1. `noise`: 0 a good line, 1 one can hardly follow. `lost`: seconds in which the
    voice does not arrive at all; there is nothing of it in what comes back."""
    rng = np.random.default_rng(seed)
    lead, n = int(LEAD * RATE), int((LEAD + TAIL) * RATE) + len(voice)
    x = np.zeros(n)
    x[lead:lead + len(voice)] = voice
    level = np.sqrt(np.mean(voice ** 2)) if len(voice) else 0
    x *= 0.12 / max(level, 1e-4)

    gone = np.zeros(n)
    for start, end in lost:
        gone[max(0, lead + int((start - 0.03) * RATE)):lead + int((end + 0.03) * RATE)] = 1
    edge = np.hanning(int(0.03 * RATE))
    gone = np.clip(np.convolve(gone, edge / edge.sum(), "same") * 1.6, 0, 1)
    x *= 1 - gone

    # the speed of the recorder is not quite even
    drift = np.cumsum((_wander(n, 0.8, rng) - 0.5) * 0.012 + (_wander(n, 6, rng) - 0.5) * 0.004)
    x = np.interp(np.arange(n) + drift, np.arange(n), x)

    # a carbon microphone: narrow, uneven, and it clips when somebody shouts
    x = _through(x, LOW, HIGH, ((1_050, 260, 1.7), (2_150, 380, 2.3)))
    push = 3.5 + 4 * noise
    x = (np.tanh(push * x + 0.25) - np.tanh(0.25)) / push * 1.5
    x += 0.16 * np.concatenate([np.zeros(1_350), x[:-1_350]])  # the far end sends a little of it back

    # the contact comes and goes
    fading = 1 - (0.35 + 0.5 * noise) * np.clip(_wander(n, 1.6, rng) * 1.9 - 0.75, 0, 1)
    flutter = 1 - (0.06 + 0.3 * noise) * _wander(n, 14, rng)
    x *= fading * flutter

    # what the wire adds: the hum of the water wheel, hiss, sparks
    t = np.arange(n) / RATE
    turn = 2 * np.pi * np.cumsum(47 + 5 * _wander(n, 0.5, rng)) / RATE
    hum = sum(a * np.sin(k * turn + k) for k, a in ((3, 0.5), (5, 1.0), (7, 0.8), (9, 0.5), (13, 0.25)))
    hum *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)
    hiss = rng.normal(0, 1, n) * (0.5 + _wander(n, 3, rng) ** 2)
    sparks = _crackle(n, 5 + 34 * noise, rng) * (0.25 + 1.6 * _wander(n, 1.2, rng) ** 3)
    storm = _crackle(n, 420, rng) + 0.8 * rng.normal(0, 1, n) * _wander(n, 35, rng)
    added = (0.016 + 0.022 * noise) * hum + (0.009 + 0.05 * noise) * hiss + (0.13 + 0.3 * noise) * sparks
    added += 0.17 * storm * gone  # where a word is lost one hears why
    x = _through(np.tanh(1.7 * (x + added)), 280, 3_100)

    # the receiver is lifted, and hung up again
    for at, loud in ((0.06, 0.3), (0.13, 0.16), (n / RATE - 0.2, 0.34), (n / RATE - 0.12, 0.2)):
        k, size = int(at * RATE), 420
        x[k:k + size] += (rng.normal(0, 1, size) * np.exp(-np.arange(size) / 60) * loud)[:max(0, n - k)]
    x *= np.minimum(1, np.minimum(np.arange(n), np.arange(n)[::-1]) / 200)
    return x * 0.85 / max(0.85, np.abs(x).max())


def samples(pcm: bytes) -> np.ndarray:
    return np.frombuffer(pcm[:len(pcm) // 2 * 2], "<i2").astype(float) / 32_768


def wav(x: np.ndarray) -> bytes:
    out = io.BytesIO()
    with wave.open(out, "wb") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(RATE)
        f.writeframes((np.clip(x, -1, 1) * 32_767).astype("<i2").tobytes())
    return out.getvalue()
