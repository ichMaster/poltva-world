"""The page of the room with the telephone, for this machine only."""

from __future__ import annotations

import json
import logging
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from world.engine import World
from world.settings import ROOT
from world.voice import Silent, Voices

log = logging.getLogger("world.server")

TYPES = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
         ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".glb": "model/gltf-binary",
         ".ogg": "audio/ogg", ".wav": "audio/wav", ".mp3": "audio/mpeg"}
CALL_MAX, SAY_MAX, BODY_MAX = 400, 1500, 16_384


class Handler(BaseHTTPRequestHandler):
    world: World
    voices: Voices | None
    port: int
    protocol_version = "HTTP/1.1"
    server_version, sys_version = "poltva-world", ""

    def log_message(self, *args) -> None:  # requests hold what the owner has written to nobody else
        pass

    def _hosts(self) -> set[str]:
        return {f"127.0.0.1:{self.port}", f"localhost:{self.port}"}

    def _allowed(self) -> bool:
        """Only this page itself: another site open in the browser must not read the room or use the telephone."""
        origin = self.headers.get("Origin")
        return (self.headers.get("Host") in self._hosts()
                and (origin is None or origin.removeprefix("http://") in self._hosts()))

    def _json(self, value, status: int = 200) -> None:
        self._send(json.dumps(value, ensure_ascii=False).encode(), TYPES[".json"], status)

    def _send(self, body: bytes, kind: str, status: int = 200, cache: str = "no-store") -> None:
        self.send_response(status)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'self'; img-src 'self' data: blob:; connect-src 'self' blob:")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if not self._allowed():
            return self._json({"error": "not from here"}, 403)
        url = urlsplit(self.path)
        query = parse_qs(url.query)
        if url.path == "/api/events":
            return self._events()
        if url.path == "/api/state":
            return self._json(self.world.state() | {"voices": self.voices.why_not() if self.voices else "none"})
        if url.path == "/api/place":
            place = query.get("id", [""])[0]
            known = place in self.world.line.stations
            return self._json(self.world.place(place) if known else {"error": "no such place"}, 200 if known else 404)
        if url.path == "/api/listen":
            return self._listen(query.get("id", [""])[0])
        if url.path in ("/api/calls", "/api/room"):
            before = query.get("before", [""])[0]
            rows = self.world.calls if url.path == "/api/calls" else self.world.room
            return self._json(rows(int(before) if before.isdigit() else None))
        self._file(url.path)

    def _listen(self, which: str) -> None:
        call = self.world.call(int(which)) if which.isdigit() and len(which) < 12 else None
        if call is None:
            return self._json({"error": "no such call"}, 404)
        try:
            if self.voices is None:
                raise Silent("none")
            sound = self.voices.listen(call)
        except Silent as why:
            return self._json({"error": str(why)}, 503)
        self._send(sound, TYPES[".wav"])

    def _file(self, path: str) -> None:
        web = (ROOT / "web").resolve()
        file = (web / (path.lstrip("/") or "index.html")).resolve()
        if file.is_dir():
            file = file / "index.html"
        if not file.is_relative_to(web) or not file.is_file() or file.suffix not in TYPES:
            return self._json({"error": "nothing here"}, 404)
        self._send(Path(file).read_bytes(), TYPES[file.suffix], cache="no-cache")

    def _events(self) -> None:
        """Tells the page that something has changed; the page then asks for what it needs."""
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Connection", "close")
        self.end_headers()
        self.close_connection = True
        seen = -1
        try:
            while True:
                with self.world.changes:
                    if self.world.version == seen:
                        self.world.changes.wait(20)
                    seen = self.world.version
                self.wfile.write(f"data: {seen}\n\n".encode())
                self.wfile.flush()
        except OSError:
            return

    def do_POST(self) -> None:
        if not self._allowed() or self.headers.get_content_type() != "application/json":
            self.close_connection = True
            return self._json({"error": "not from here"}, 403)
        size = int(self.headers.get("Content-Length") or 0)
        if not 0 < size <= BODY_MAX:
            self.close_connection = True
            return self._json({"error": "too long"}, 413)
        try:
            got = json.loads(self.rfile.read(size))
            text, place = str(got.get("text") or "").strip(), got.get("place")
        except (ValueError, AttributeError):
            return self._json({"error": "not understood"}, 400)
        if place is not None and place not in self.world.line.stations:
            return self._json({"error": "no such place"}, 400)
        if self.path == "/api/arrive" and place:
            self.world.owner_arrives(place)
            return self._json(self.world.place(place))
        if self.path == "/api/say" and 0 < len(text) <= SAY_MAX:
            said = self.world.owner_say(text, place)
            return self._json({"id": said} if said else {"error": "nobody is there"}, 200 if said else 409)
        if self.path == "/api/call" and 0 < len(text) <= CALL_MAX:
            sent = self.world.owner_calls(str(got.get("to") or "all"), text)
            if sent:
                return self._json({"id": sent["id"]})
        self._json({"error": "nothing to send"}, 400)


class Server(ThreadingHTTPServer):
    daemon_threads = True


def serve(world: World, port: int, voices: Voices | None = None) -> Server:
    handler = type("PageHandler", (Handler,), {"world": world, "voices": voices, "port": port})
    server = Server(("127.0.0.1", port), handler)
    handler.port = server.server_address[1]
    return server
