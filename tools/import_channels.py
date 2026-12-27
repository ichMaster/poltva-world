"""Makes data/channels.json from an answer of the Overpass API.

    python3 tools/import_channels.py ways.json

The question to the API is: (way["waterway"](49.785,23.93,49.905,24.14);); out tags geom;
Coordinates are metres from Mickiewicz square: x to the east, y to the north.
"""
import json
import math
import sys
from pathlib import Path

LAT0, LON0 = 49.8389, 24.0300
M_PER_DEGREE = 111200.0
SMOOTH_M = 18.0
EAST_END_M = 3900.0

# id in the world: name in OpenStreetMap, and which of its ways
CHANNELS = {
    "poltva_centre": ("Полтва", [1195284130, 1195284131, 461475952]),
    "poltva_link": ("Полтва", [461475838]),
    "poltva_north_arm": ("Полтва", [461475860]),
    "poltva_south_arm": ("Полтва", [1270193806, 461475941, 461475937, 462160319]),
    "poltva_east": ("Полтва", [461475864]),
    "poltva_open": ("Полтва", [748554035, 748554034, 629951414]),
    "pasika": ("Потік Пасіка", [461475886, 461475885, 461475883, 461475882, 461475880, 461475879, 461475945]),
    "vorobliachyi": ("Потік Вороблячий", [461475947, 461475874, 461475873]),
    "soroka": ("Потік Сорока", [1195284129]),
    "zalizna_voda": ("Залізна вода", [679039137, 679039133]),
    "vuletskyi": ("Вулецький потік", [461475877]),
    "dykyi_riv": ("Дикий рів", [461475950]),
    "svitiaz": ("Потік Світязь", [461475896, 461475949, 461582949, 461582948]),
    "klepariv": ("Клепарівський потік", [416883133, 461475853]),
    "klepariv_north": ("Клепарівський потік", [622693863, 1451066041]),
    "holosko_west": ("Голосківський Потік", [461475857]),
    "holosko": ("Голосківський потік", [1177605886, 461475843]),
    "zamarstyniv": ("Потік Замарстинів", [461614034, 461614033, 461614032, 461614031, 461614030, 461614029]),
    "kryvavyi_riv": ("канал \"Кривавий рів\"", [461475914]),
    "kryvchytskyi": ("Кривчицький потік", None),
    "znesinnia": ("Потік Знесіння", [461475920]),
    "zboishcha": ("Потік Збоїща", None),
}


def metres(point):
    k = M_PER_DEGREE * math.cos(math.radians(LAT0))
    return ((point["lon"] - LON0) * k, (point["lat"] - LAT0) * M_PER_DEGREE)


def chained(pieces):
    """Joins pieces end to end, whatever their order and direction."""
    pieces = [list(p) for p in pieces]
    line = pieces.pop(0)
    while pieces:
        best = min(
            ((math.dist(line[e], p[f]), i, e, f) for i, p in enumerate(pieces) for e in (0, -1) for f in (0, -1)),
        )
        _, i, end, start = best
        piece = pieces.pop(i)
        if end == -1:
            line += piece if start == 0 else piece[::-1]
        else:
            line = (piece if start == -1 else piece[::-1]) + line
    return line


def simplified(line, tolerance):
    if len(line) < 3:
        return line
    (ax, ay), (bx, by) = line[0], line[-1]
    length = math.dist(line[0], line[-1]) or 1e-9
    far, at = max(
        (abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length, i) for i, (x, y) in enumerate(line[1:-1], 1)
    )
    if far <= tolerance:
        return [line[0], line[-1]]
    return simplified(line[: at + 1], tolerance)[:-1] + simplified(line[at:], tolerance)


def main():
    ways = {w["id"]: w for w in json.loads(Path(sys.argv[1]).read_text())["elements"]}
    channels = {}
    for key, (name, ids) in CHANNELS.items():
        ids = ids or [i for i, w in ways.items() if w["tags"].get("name") == name]
        line = chained([[metres(p) for p in ways[i]["geometry"]] for i in ids])
        if key == "poltva_open":
            line = [p for p in line if p[0] <= EAST_END_M]
        length = sum(math.dist(a, b) for a, b in zip(line, line[1:]))
        channels[key] = {
            "osm_name": name,
            "length_m": round(length),
            "points": [[round(x), round(y)] for x, y in simplified(line, SMOOTH_M)],
        }
        print(f"{key:18} {length:6.0f} m  {len(line):3} -> {len(channels[key]['points']):3} points")
    out = {
        "source": "© OpenStreetMap contributors, Open Database License (ODbL) 1.0, https://www.openstreetmap.org/copyright",
        "origin": {"name": "площа Міцкевича", "lat": LAT0, "lon": LON0},
        "channels": channels,
    }
    path = Path(__file__).resolve().parent.parent / "data" / "channels.json"
    text = json.dumps(out, ensure_ascii=False, indent=1)
    path.write_text(text + "\n")


if __name__ == "__main__":
    main()
