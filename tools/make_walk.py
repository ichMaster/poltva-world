"""Puts together what the walk through the tunnels needs, from the game Poltva beside this folder and from the map:

    python3 tools/make_walk.py [path to poltva]

Models, textures and sounds are copied from the game into web/walk/assets/. The colours of the game's materials go
into materials.json, the course of the river and of the streams one walks along into route.json. Nothing is written into the game.
"""

from __future__ import annotations

import json
import math
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GAME = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT.parent / "poltva"
OUT = ROOT / "web" / "walk" / "assets"

MODELS = ("hall_structure", "hall_tiers", "hall_props", "hall_boards", "figure", "lamp", "oil_lantern", "sych_things",
          "hanging_loads", "basket", "small_things", "zone_4_supper", "sluice_works_gates", "left_behind", "player_things")
TEXTURES = ("brick_relief", "slab_relief", "wood_grain", "wall_stains", "wall_runs", "surface_noise", "surface_relief",
            "cloth_weave", "water_trickle")
SOUNDS = ("ambience_canal", "ambience_crowd", "ambience_trickle", "ambience_wind", "ambience_rush", "wheel_rattle",
          *(f"step_stone_{n}" for n in range(1, 6)), *(f"step_wood_{n}" for n in range(1, 6)),
          *(f"ambience_drop_water_{n}" for n in range(1, 6)), *(f"ambience_drop_stone_{n}" for n in range(1, 5)),
          *(f"ambience_creak_{n}" for n in range(1, 5)), *(f"ambience_hammer_{n}" for n in (1, 2)), *(f"ambience_chain_{n}" for n in range(1, 4)),
          *(f"ambience_gurgle_{n}" for n in range(1, 4)), *(f"ambience_pot_{n}" for n in range(1, 4)), *(f"ambience_paddle_{n}" for n in range(1, 4)),
          *(f"ambience_cough_{n}" for n in range(1, 4)), *(f"ambience_shuffle_{n}" for n in range(1, 4)), "ambience_rain", "ambience_whispers", "bell",
          "crank", "lamp_click_1", "lamp_click_2", "load_splash", "breath_strained", "breath_gasp_1", "breath_gasp_2", "map_fold", "map_unfold", "stove",
          "winch", "overflow", "dam_flood", "sluice_groan", "wheel_rusted", "rope_creak_1", "rope_creak_2", *(f"swim_{n}" for n in range(1, 4)),
          *(f"step_water_{n}" for n in range(1, 6)), *(f"step_metal_{n}" for n in range(1, 6)), *(f"ambience_call_{n}" for n in range(1, 5)))
HALL_AT = (-160, 319)      # Dry Ford on the map


def materials() -> dict:
    """Kind and numbers of every material of the game, by its name."""
    found = {}
    for path in sorted((GAME / "materials").glob("*.tres")):
        text = path.read_text(encoding="utf-8")
        shader = re.search(r'type="Shader" path="res://shaders/(\w+)\.gdshader"', text)
        one: dict = {"kind": shader[1].removeprefix("surface_") if shader else "plain"}
        for name, value in re.findall(r"^(?:shader_parameter/)?(\w+) = (.+)$", text, flags=re.M):
            numbers = re.fullmatch(r"(?:Color|Vector\d)\((.+)\)", value)
            if numbers:
                one[name] = [float(x) for x in numbers[1].split(",")]
            elif re.fullmatch(r"-?[\d.]+(e-?\d+)?", value):
                one[name] = float(value)
            elif value in ("true", "false"):
                one[name] = value == "true"
        found[path.stem] = one
    return found


def rivers() -> tuple[list[dict], dict, list[float]]:
    """The waters one walks along, as points in the frame of the hall: z along its canal, down the river, x to the left of
    that way. The first one is the river itself, from the springs to the end of the tunnels; the others leave it or each
    other at a place given and are drawn away from it. With them the places of the map in the same frame, and the way to the north."""
    channels = json.loads((ROOT / "data" / "channels.json").read_text(encoding="utf-8"))["channels"]
    world = json.loads((ROOT / "data" / "world.json").read_text(encoding="utf-8"))
    line = {name: [tuple(p) for p in c["points"]] for name, c in channels.items()}
    a, b = line["poltva_centre"][4:6]  # the part of the river that is the canal of the hall
    length = math.dist(a, b)
    dx, dy = ((q - p) / length for p, q in zip(a, b))
    share = sum((h - p) * d for h, p, d in zip(HALL_AT, a, (dx, dy)))
    mx, my = a[0] + dx * share, a[1] + dy * share

    def local(p: tuple[float, float]) -> list[float]:
        ox, oy = p[0] - mx, p[1] - my
        return [round(-(ox * dy - oy * dx), 2), round(ox * dx + oy * dy, 2)]

    out = lambda name, first=0, last=None: list(reversed(line[name][first:last]))
    drawn = [
        ("trunk", None, line["pasika"][1:] + line["poltva_centre"][1:] + line["poltva_south_arm"][1:] + line["poltva_east"][1:] + line["poltva_open"][1:2]),
        ("soroka", ("trunk", line["soroka"][-1]), out("soroka", 0, -1) + out("vuletskyi", 0, -1) + out("svitiaz", 3, -1)),
        ("zalizna", ("soroka", line["zalizna_voda"][-1]), out("zalizna_voda", 6, -1)),
        ("klepariv", ("trunk", line["klepariv"][-1]), out("klepariv", 5, -1)),
        ("horobyna", ("trunk", line["vorobliachyi"][-1]), out("vorobliachyi", 0, -1)),
    ]
    # the hall is straight
    points = drawn[0][2]
    points[points.index(b):points.index(b)] = [(mx + dx * d, my + dy * d) for d in (-90, -60, -30, 0, 30, 60, 90)]
    found = [{"id": name, "leaves": leaves and [leaves[0], *local(leaves[1])], "points": [local(p) for p in points]} for name, leaves, points in drawn]
    return found, {p["id"]: local(p["at"]) for p in world["places"]}, [round(dx, 5), round(dy, 5)]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name in MODELS:
        shutil.copyfile(GAME / "models" / f"{name}.glb", OUT / f"{name}.glb")
    for name in TEXTURES:
        shutil.copyfile(GAME / "materials" / "textures" / f"{name}.png", OUT / f"{name}.png")
    for name in SOUNDS:
        shutil.copyfile(GAME / "audio" / "effects" / f"{name}.wav", OUT / f"{name}.wav")
    (OUT / "materials.json").write_text(json.dumps(materials(), indent=1), encoding="utf-8")
    layout = json.loads((GAME / "level" / "hall_layout.json").read_text(encoding="utf-8"))
    waters, places, north = rivers()
    route = {"source": "© OpenStreetMap contributors, ODbL 1.0", "north": north, "rivers": waters, "places": places,
             "lamps": [p for group in layout["lamps"].values() for p in group]}
    (OUT / "route.json").write_text(json.dumps(route, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(list(OUT.iterdir()))} files, {sum(f.stat().st_size for f in OUT.iterdir()) / 1e6:.0f} MB in {OUT}")
    for water in waters:
        print(f"{water['id']:10} {sum(math.dist(p, q) for p, q in zip(water['points'], water['points'][1:])):7.0f} m")


if __name__ == "__main__":
    main()
