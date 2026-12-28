"""Records what the people of the settlements say on the walk, from data/street.json, with ElevenLabs:

    python3 tools/make_speech.py            # the lines that are new or have changed; removes recordings nobody says
    python3 tools/make_speech.py --check    # only tells which these are

The recordings and their list lie in web/walk/assets/speech/. The key is read as the world reads it, see world.toml, and
is never written anywhere. A line that came out badly gets another take: "takes": {"opera_0_1": 2} in data/street.json.
"""

from __future__ import annotations

import hashlib
import json
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from world import settings  # noqa: E402

OUT = ROOT / "web" / "walk" / "assets" / "speech"
URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_64"
MODEL, STRESS = "eleven_v4", "\u0301"
SETTINGS = {"stability": 0.35, "similarity_boost": 0.75}
TRIES, AT_ONCE = 4, 4


def record(key: str, voice: str, text: str, seed: int) -> bytes:
    body = {"text": text, "model_id": MODEL, "language_code": "uk", "seed": seed, "voice_settings": SETTINGS}
    request = urllib.request.Request(URL.format(voice=voice), data=json.dumps(body).encode(),
                                     headers={"xi-api-key": key, "Content-Type": "application/json"})
    for at in range(TRIES):
        try:
            with urllib.request.urlopen(request, timeout=90) as answer:
                return answer.read()
        except urllib.error.HTTPError as error:
            if error.code not in (429, 500, 502, 503) or at == TRIES - 1:
                raise SystemExit(f"ElevenLabs answers {error.code}") from None
        except (urllib.error.URLError, TimeoutError, ConnectionError):
            if at == TRIES - 1:
                raise SystemExit("ElevenLabs does not answer") from None
        time.sleep(2 * 2**at)
    raise AssertionError


def main() -> None:
    street = json.loads((ROOT / "data" / "street.json").read_text(encoding="utf-8"))
    takes, people, wanted = street.get("takes", {}), {}, {}
    for who, person in street["people"].items():
        lines = []
        for n, text in enumerate(person["lines"]):
            name, voice = f"{who}_{n}", street["voices"][person["voice"]]
            said, take = f"[{person['how']}] {text}", takes.get(f"{who}_{n}", 0)
            mark = hashlib.sha256(json.dumps([voice, said, take, MODEL, SETTINGS]).encode()).hexdigest()[:10]
            wanted[f"{name}_{mark}.mp3"] = (voice, said, int(mark[:6], 16))
            lines.append({"text": text.replace(STRESS, ""), "file": f"{name}_{mark}.mp3"})
        people[who] = {"name": person["name"], "lines": lines}
    OUT.mkdir(parents=True, exist_ok=True)
    there = {p.name for p in OUT.glob("*.mp3")}
    new, old = sorted(set(wanted) - there), sorted(there - set(wanted))
    print(f"{len(wanted)} lines of {len(people)} people, to record {len(new)}, nobody says {len(old)}")
    if "--check" in sys.argv:
        print("\n".join(new + old))
        sys.exit(1 if new or old else 0)
    if new:
        config = settings.load()
        key = settings.read_key(config, "voice")
        if not key:
            raise SystemExit("no key for ElevenLabs, see world.toml")
        with ThreadPoolExecutor(AT_ONCE) as pool:
            for name, sound in zip(new, pool.map(lambda n: record(key, *wanted[n]), new), strict=True):
                (OUT / name).write_bytes(sound)
    for name in old:
        (OUT / name).unlink()
    (OUT / "index.json").write_text(json.dumps(people, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"{sum(p.stat().st_size for p in OUT.iterdir()) / 1e6:.1f} MB in {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
