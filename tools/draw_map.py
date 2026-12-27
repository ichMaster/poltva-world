"""Draws map/world_map.svg and .png from data/channels.json and data/world.json, and prints the lengths.

    python3 tools/draw_map.py        # the picture needs rsvg-convert
"""
import json
import math
import subprocess
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SCALE = 0.29
LEFT_M, TOP_M = -3450.0, 5050.0
WIDTH, HEIGHT = 2240, 2330

GROUND, INK, FAINT, LAMP, NEWS, WIRE = "#16120f", "#eadfc8", "#857866", "#f2b84b", "#8fd3c4", "#ffe9a8"
STATUS = {
    "open": ("#8f7a5c", 9, ""),
    "river": ("#3fa796", 15, ""),
    "boat": ("#2b6f86", 15, ""),
    "danger": ("#b5452c", 9, ""),
    "unknown": ("#5d5347", 5, "3 11"),
}
RIVER = "poltva"
SERIF = "font-family=\"Georgia, 'PT Serif', serif\""
SANS = "font-family=\"'Helvetica Neue', Arial, sans-serif\""

channels = json.loads((ROOT / "data/channels.json").read_text())
world = json.loads((ROOT / "data/world.json").read_text())


def spot(point):
    return (point[0] - LEFT_M) * SCALE, (TOP_M - point[1]) * SCALE


def path(points):
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in map(spot, points))


def piece(section):
    points = channels["channels"][section["channel"]]["points"]
    return points[section.get("from", 0) : section.get("to", len(points) - 1) + 1]


def length(points):
    return sum(math.dist(a, b) for a, b in zip(points, points[1:]))


def text(x, y, words, size, colour, anchor="start", family=SERIF, extra=""):
    """Text with an edge in the colour of the ground, so that lines behind it do not disturb it."""
    return (
        f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{colour}" text-anchor="{anchor}" {family} '
        f'stroke="{GROUND}" stroke-width="6" stroke-linejoin="round" paint-order="stroke" {extra}>{escape(words)}</text>'
    )


def line(points, colour, width, dash="", opacity=1.0):
    dashes = f' stroke-dasharray="{dash}"' if dash else ""
    return (
        f'<polyline points="{path(points)}" fill="none" stroke="{colour}" stroke-width="{width}" '
        f'stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"{dashes}/>'
    )


def draw_channels(out):
    order = ["unknown", "open", "danger", "boat", "river"]
    sections = sorted(world["sections"], key=lambda s: order.index(s["status"]))
    for section in sections:
        colour, width, dash = STATUS[section["status"]]
        if section["status"] == "danger" and section["channel"].startswith(RIVER):
            width = 15
        if not dash:
            out.append(line(piece(section), "#000000", width + 8, opacity=0.55))
    for section in sections:
        colour, width, dash = STATUS[section["status"]]
        if section["status"] == "danger" and section["channel"].startswith(RIVER):
            width = 15
        out.append(line(piece(section), colour, width, dash))
    out.append(line(world["dry_road"]["points"], "#c9a36a", 4, "14 10"))
    for section in world["wire"]["sections"]:
        out.append(line(piece(section), WIRE, 2.5))


def draw_places(out):
    for place in world["places"]:
        x, y = spot(place["at"])
        kind = place["kind"]
        if kind in ("settlement", "home"):
            r = 15 if kind == "home" else 11
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r * 3.4:.0f}" fill="url(#glow)"/>')
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{LAMP}" stroke="{GROUND}" stroke-width="4"/>')
        elif kind == "ruin":
            out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="9" fill="{GROUND}" stroke="{INK}" stroke-width="4"/>')
    for place in world["places"]:
        x, y = spot(place["at"])
        dx, dy, anchor = place["label"]
        size = 36 if place["kind"] == "home" else 29
        colour = LAMP if place["kind"] in ("settlement", "home") else INK
        out.append(text(x + dx, y + dy, place["name"], size, colour, anchor, extra='font-weight="bold"'))
        out.append(text(x + dx, y + dy + 23, place["note"], 19, INK, anchor))
        if place["above"]:
            out.append(text(x + dx, y + dy + 44, place["above"], 16, FAINT, anchor, SANS))


def draw_finds(out):
    """What one meets on the way: only what people know about."""
    for find in world.get("finds", []):
        if not find.get("known"):
            continue
        x, y = spot(find["at"])
        out.append(
            f'<rect x="{x - 6:.1f}" y="{y - 6:.1f}" width="12" height="12" fill="{GROUND}" stroke="#c7a56a" stroke-width="3" '
            f'transform="rotate(45 {x:.1f} {y:.1f})"/>'
        )
        dx, dy, anchor = find.get("label", (14, 6, "start"))
        out.append(text(x + dx, y + dy, find["name"], 17, "#c7a56a", anchor))


def draw_words(out):
    for name in world["channel_names"]:
        x, y = spot(name["at"])
        turn = f'transform="rotate({name["turn"]} {x:.1f} {y:.1f})" font-style="italic"'
        out.append(text(x, y, name["text"], 19, "#b7a88e", extra=turn))
    for name in world["surface"]:
        x, y = spot(name["at"])
        out.append(text(x, y, name["text"], 16, FAINT, "middle", SANS))
    x, y = spot((1290, 1330))
    out.append(text(x, y, world["dry_road"]["name"], 19, "#c9a36a", extra='font-style="italic"'))
    x, y = spot((3420, 2560))
    out.append(text(x, y, "до Бугу →", 19, "#b7a88e", extra='font-style="italic"'))


def number(x, y, n):
    return (
        f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="{NEWS}" stroke="{GROUND}" stroke-width="3"/>'
        f'<text x="{x:.1f}" y="{y + 6:.1f}" font-size="17" font-weight="bold" fill="{GROUND}" text-anchor="middle" {SANS}>{n}</text>'
    )


def draw_news(out):
    """What the telephone at home brought: a number at the station, and a list."""
    places = {p["id"]: p for p in world["places"]}
    x, y = 1420, 1300
    out.append(text(x - 14, y, "Телефон удома", 30, NEWS, extra='font-weight="bold"'))
    for n, item in enumerate(world["news"], 1):
        px, py = spot(places[item["at"]]["at"])
        dx, dy = item.get("side", (17, -19))
        out.append(number(px + dx, py + dy, n))
        y += 52
        out.append(number(x, y - 7, n))
        out.append(text(x + 26, y - 6, f"«{item['text']}»", 19, INK, extra='font-style="italic"'))
        out.append(text(x + 26, y + 15, item["heard"], 16, FAINT, family=SANS))


def draw_legend(out):
    out.append(text(70, 110, world["title"], 74, INK, extra='font-weight="bold"'))
    out.append(text(72, 154, world["subtitle"], 27, "#b7a88e"))
    x, y = 72, 1050
    for status, meaning in world["statuses"].items():
        colour, width, dash = STATUS[status]
        dashes = f' stroke-dasharray="{dash}"' if dash else ""
        out.append(
            f'<line x1="{x}" y1="{y}" x2="{x + 74}" y2="{y}" stroke="{colour}" stroke-width="{width}" '
            f'stroke-linecap="round"{dashes}/>'
        )
        out.append(text(x + 98, y + 7, meaning, 21, INK))
        y += 38
    out.append(f'<line x1="{x}" y1="{y}" x2="{x + 74}" y2="{y}" stroke="#c9a36a" stroke-width="4" stroke-dasharray="14 10"/>')
    out.append(text(x + 98, y + 7, "Стежка обхідників, без води", 21, INK))
    y += 38
    out.append(f'<line x1="{x}" y1="{y}" x2="{x + 74}" y2="{y}" stroke="{WIRE}" stroke-width="2.5"/>')
    out.append(text(x + 98, y + 7, "Телефонний дріт", 21, INK))
    y += 42
    out.append(f'<circle cx="{x + 37}" cy="{y}" r="11" fill="{LAMP}"/>')
    out.append(text(x + 98, y + 7, "Поселення", 21, INK))
    y += 38
    out.append(f'<circle cx="{x + 37}" cy="{y}" r="9" fill="{GROUND}" stroke="{INK}" stroke-width="4"/>')
    out.append(text(x + 98, y + 7, "Місце без мешканців", 21, INK))
    y += 38
    out.append(f'<rect x="{x + 31}" y="{y - 6}" width="12" height="12" fill="{GROUND}" stroke="#c7a56a" stroke-width="3" transform="rotate(45 {x + 37} {y})"/>')
    out.append(text(x + 98, y + 7, "Споруда на шляху, порожня", 21, INK))
    y += 52
    kilometre = 1000 * SCALE
    out.append(f'<path d="M{x} {y - 8}V{y}H{x + kilometre:.0f}V{y - 8}" fill="none" stroke="{INK}" stroke-width="3"/>')
    out.append(text(x + kilometre + 16, y + 5, "1 км", 20, INK))
    out.append(text(x, y + 44, "Сірим: що стоїть нагорі. Північ угорі.", 17, FAINT, family=SANS))
    out.append(text(x, y + 68, "Русла: © OpenStreetMap contributors, ODbL. Поселення вигадані.", 17, FAINT, family=SANS))


def report():
    total = {}
    for section in world["sections"]:
        total[section["status"]] = total.get(section["status"], 0.0) + length(piece(section))
    print({k: round(v / 1000, 1) for k, v in total.items()}, "km, all", round(sum(total.values()) / 1000, 1))
    print("dry road", round(length(world["dry_road"]["points"]) / 1000, 1), "km")
    centre = channels["channels"]["poltva_centre"]["points"]
    south = channels["channels"]["poltva_south_arm"]["points"]
    east = channels["channels"]["poltva_east"]["points"]
    river = centre + south[1:] + east[1:]
    along = {p["id"]: distance_along(river, p["at"]) for p in world["places"]}
    home = along["sukhyi_brid"][0]
    for name, (at, off) in sorted(along.items(), key=lambda item: item[1]):
        if off < 60.0:
            print(f"  {name:16} {at - home:+6.0f} m along the river from Dry Ford")
    print("off the river:", ", ".join(name for name, (_, off) in along.items() if off >= 60.0))


def distance_along(points, target):
    best, done = (math.inf, 0.0), 0.0
    for a, b in zip(points, points[1:]):
        size = math.dist(a, b)
        t = max(0.0, min(1.0, ((target[0] - a[0]) * (b[0] - a[0]) + (target[1] - a[1]) * (b[1] - a[1])) / size**2))
        near = (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
        best = min(best, (math.dist(near, target), done + t * size))
        done += size
    return best[1], best[0]


def main():
    out = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT}" width="{WIDTH}" height="{HEIGHT}">',
        f'<defs><radialGradient id="glow"><stop offset="0" stop-color="{LAMP}" stop-opacity="0.55"/>'
        f'<stop offset="1" stop-color="{LAMP}" stop-opacity="0"/></radialGradient></defs>',
        f'<rect width="100%" height="100%" fill="{GROUND}"/>',
    ]
    draw_channels(out)
    draw_words(out)
    draw_finds(out)
    draw_places(out)
    draw_legend(out)
    draw_news(out)
    out.append("</svg>")
    svg = ROOT / "map/world_map.svg"
    svg.write_text("\n".join(out) + "\n")
    subprocess.run(["rsvg-convert", str(svg), "-o", str(svg.with_suffix(".png"))], check=True)
    report()


if __name__ == "__main__":
    main()
