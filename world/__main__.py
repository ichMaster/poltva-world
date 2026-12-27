"""Starts the world and its page: uv run python -m world"""

from __future__ import annotations

import argparse
import errno
import logging
import signal
import sys
import threading
from pathlib import Path

from world import settings as config
from world.engine import World
from world.model import Gemini
from world.server import serve
from world.store import Store
from world.voice import ElevenLabs, Voices


def main() -> None:
    args = argparse.ArgumentParser(prog="python -m world", description="The world of Poltva and its room with the telephone.")
    args.add_argument("--state", default=str(config.ROOT / "state" / "world.sqlite"), help="where the world is kept")
    args.add_argument("--port", type=int, help="another port than in world.toml")
    given = args.parse_args()
    logging.basicConfig(level=logging.WARNING, format="%(asctime)s %(name)s: %(message)s")
    logging.getLogger("world").setLevel(logging.INFO)
    logging.getLogger("httpx").setLevel(logging.WARNING)

    settings = config.load()
    key = config.read_key(settings)
    model = Gemini(key, settings["model"]["name"], settings["model"]["voice"]) if key else None
    if model is None:
        print("Нема ключа моделі: записи видно, але світ мовчить. Дивись [model] у world.toml.")
    store = Store(given.state)
    world = World(store, model, settings)
    key = config.read_key(settings, "voice")
    voices = Voices(store, Path(given.state).with_suffix(".calls"), settings,
                    ElevenLabs(key, settings["voice"]["model"]) if key else None, world.clock)
    port = given.port or settings["server"]["port"]
    try:
        server = serve(world, port, voices)  # first: a second start ends here, on the port
    except OSError as exc:
        if exc.errno != errno.EADDRINUSE:
            raise
        sys.exit(f"Порт {port} зайнятий. Мабуть, світ уже працює: http://127.0.0.1:{port}")
    signal.signal(signal.SIGTERM, lambda *_: world.stop())  # launchd stops it so
    world.begin()
    threading.Thread(target=server.serve_forever, daemon=True).start()
    print(f"Кімната з телефоном: http://127.0.0.1:{server.server_address[1]}  (Ctrl+C зупиняє світ)", flush=True)
    try:
        world.run()
    except KeyboardInterrupt:
        world.stop()
    print("Світ зупинено. Наступного разу він доживе пропущені години.")


if __name__ == "__main__":
    main()
