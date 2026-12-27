"""The running world: a queue of what is due, lived through in order, each thing at its own time.

Whatever the world does stands in the queue with the time it happens at. After a pause the world lives through the
hours it has missed, so the calls have no holes. What the owner says is answered first.
"""

from __future__ import annotations

import json
import logging
import random
import threading
import time
from collections.abc import Callable

from world import prompts, water
from world.clock import DAY, HOUR, at_hour, is_awake, local, midnight, next_waking, short, spoken
from world.line import Line, lose, plain
from world.settings import ROOT
from world.store import Store

log = logging.getLogger("world")

MINUTE = 60.0
ME = "owner"
HERS = "myroslava"
TELL_CHANCE = {0: 0.2, 1: 0.85}  # by the worth of what happened; 2 and 3 always
DEPTH = 3                        # an exchange on the line ends after so many answers
# after a longer pause these are left out, everything else is caught up
FLEETING = {"happening", "tell", "answer", "life", "news", "home_event", "meeting", "visit", "restored", "digest"}
BEHIND = {"happening", "digest", "meeting"}  # what is only kept, and never read by the owner
CAUSES = ("дріт перетерся об іржаву скобу", "щур перегриз обмотку", "зі склепіння випала цеглина",
          "гак випав з муру, і дріт ліг у воду", "хтось повісив на дріт мокру білизну, і він урвався",
          "паводок приніс балку, вона зачепила дріт")


def _json(name: str):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


class World:
    def __init__(self, store: Store, model, settings: dict, line: Line | None = None,
                 rng: random.Random | None = None, clock: Callable[[], float] = time.time,
                 weather: Callable[[dict], dict | None] = water.fetch) -> None:
        self.store, self.model, self.settings = store, model, settings
        self.line = line or Line()
        self.rng = rng or random.Random()
        self.clock, self.weather = clock, weather
        self.years = settings["world"]["years_ahead"]
        self.sparks, self.calendar = _json("sparks.json"), _json("calendar.json")
        self.version = 0
        self.changes = threading.Condition()
        self._wake = threading.Event()
        self._stop = threading.Event()
        self._weather_at = 0.0
        self._owner_call = False
        if model is not None:
            model.report = self._report

    # ---- the beginning ----

    def begin(self) -> None:
        if self.store.get("begun"):
            return
        opening = _json("opening.json")
        start = self.clock() - self.settings["world"]["begins_hours_ago"] * HOUR
        last_day = midnight(start) if local(start).hour >= 11 else midnight(start, -1)

        def moment(days: int, at: str) -> float:
            hour, minute = at.split(":")
            return midnight(last_day, 1 - days) + int(hour) * HOUR + int(minute) * MINUTE

        for s in opening["stories"]:
            self.store.insert("stories", id=s["id"], place=s["place"], title=s["title"], state=s["state"], open=1,
                              t=start - DAY)
        torn = opening["break"]
        since = moment(torn["days"], torn["time"])
        self.store.put("torn", {torn["segment"]: since})
        for m in sorted(opening["calls"], key=lambda m: -m["days"]):
            t = moment(m["days"], m["time"])
            cut = {torn["segment"]} if t >= since else set()
            self._put_on_line(t, m["from"], self.line.operator(m["from"]), m["to"], m["text"], m["story"], "story",
                              None, DEPTH, cut)
        for n in opening["notes"]:
            self.store.insert("notes", t=start - HOUR, who=n["who"], kind="seen", text=n["text"])
        self.store.put("told", self.store.row("SELECT max(id) AS id FROM wire")["id"])
        self.store.push(start, "plan")
        self.store.push(start + torn["mended_after_hours"] * HOUR, "mend", segment=torn["segment"])
        self.store.put("begun", start)

    # ---- the loop ----

    def run(self) -> None:
        while not self._stop.is_set():
            if self._cut_off():  # nothing is lost: what is due stays due
                self._stop.wait(10)
                continue
            self._refresh_weather()
            if not self.step():
                self._wake.wait(5)
                self._wake.clear()

    def _cut_off(self) -> bool:
        """Something is due, but there is no network to ask the model over."""
        look = getattr(self.model, "reachable", None)
        if look is None or not self.store.row("SELECT id FROM due WHERE t <= ? LIMIT 1", self.clock()):
            return False
        cut, known = not look(), (self.store.get("trouble") or {}).get("why") == "offline"
        if cut != known:
            self.store.put("trouble", {"t": self.clock(), "why": "offline"} if cut else None)
            self._changed()
        return cut

    def stop(self) -> None:
        self._stop.set()
        self._wake.set()

    def step(self) -> bool:
        """The next thing that is due; False when there is none."""
        now = self.clock()
        first = self.store.row("SELECT id FROM due WHERE kind IN ('talk', 'greet') ORDER BY id LIMIT 1")
        item = (self.store.row("SELECT * FROM due WHERE id = ?", first["id"]) if first
                else self.store.next_due(now))
        if item is None:
            return False
        if isinstance(item["data"], str):
            item["data"] = json.loads(item["data"])
        late = now - item["t"] > self.settings["world"]["catch_up_hours"] * HOUR
        try:
            if not (late and item["kind"] in FLEETING):
                getattr(self, f"_do_{item['kind']}")(item["t"], **item["data"])
        except Exception:
            log.exception("%s went wrong", item["kind"])
        self.store.done(item["id"])
        self._changed()
        return True

    def _changed(self) -> None:
        with self.changes:
            self.version += 1
            self.changes.notify_all()

    def _refresh_weather(self) -> None:
        if self.clock() - self._weather_at < HOUR:
            return
        fresh = self.weather(self.settings)
        self._weather_at = self.clock() - (0 if fresh else 0.9 * HOUR)  # after a failure soon again
        if fresh:
            old = self.store.get("rain", {})
            merged = {**old, **fresh}
            self.store.put("rain", dict(sorted(merged.items())[-24 * 12:]))
            self._changed()

    # ---- the model ----

    def _report(self, kind: str, ok: bool, tokens_in: int, tokens_out: int) -> None:
        self.store.insert("usage", t=self.clock(), kind=kind, owner=int(self._owner_call), ok=int(ok),
                          tokens_in=tokens_in, tokens_out=tokens_out)

    def _ask(self, kind: str, system: str, prompt: str, schema: dict, owner: bool = False,
             max_tokens: int = 700) -> dict | None:
        """One answer, or None when there is no model or it does not answer."""
        if self.model is None:
            self.store.put("trouble", {"t": self.clock(), "why": "none"})
            return None
        self._owner_call = owner
        got = self.model.ask(kind, system, prompt, schema, max_tokens, voice=kind not in BEHIND)
        self.store.put("trouble", None if got else {"t": self.clock(), "why": "model"})
        return got

    # ---- what a person knows ----

    def torn(self) -> set[str]:
        return set(self.store.get("torn", {}))

    def where(self, who: str) -> str | None:
        """The station somebody is at, None while they are on the way."""
        trip = self.store.get("away", {}).get(who)
        return trip["place"] if trip else self.line.station_of[who]

    def _back(self, who: str) -> float | None:
        trip = self.store.get("away", {}).get(who)
        return trip["back"] if trip else None

    def _at_key(self, station: str, t: float) -> bool:
        who = self.line.operator(station)
        return self.where(who) == station and self._awake(who, t)

    def _awake(self, who: str, t: float) -> bool:
        o = self.line.operators[who]
        return is_awake(t, o["wakes"], o["sleeps"])

    def _waking(self, who: str, t: float) -> float:
        """That moment, or some minutes after they get up."""
        o = self.line.operators[who]
        up = next_waking(t, o["wakes"], o["sleeps"])
        return up if up == t else up + self.rng.uniform(3, 40) * MINUTE

    def water(self, t: float) -> dict:
        rain = self.store.get("rain", {})
        cm = water.level_cm(rain, t, self.settings["water"]["base_cm"])
        return {"cm": cm, "state": water.state(cm, self.settings), "rain": water.raining(rain, t) > 0}

    def _water_words(self, t: float) -> str:
        w = self.water(t)
        words = {"low": "Вода мала, лампи жовкнуть, у телефоні тріщить", "normal": "Вода звичайна",
                 "high": "Вода висока, лампи яскраві, човни стоять"}[w["state"]]
        return f"{words}: {w['cm']} см на позначці Сухого Броду. Нагорі {'йде дощ' if w['rain'] else 'без дощу'}."

    def _holiday(self, t: float) -> dict | None:
        today = local(t).strftime("%m-%d")
        return next((h for h in self.calendar if h["date"] == today), None)

    def _call_line(self, w: dict, heard: bool = False) -> str:
        to = "всім" if w["addressee"] == "all" else self.line.name(w["addressee"])
        return f"[{short(w['t'])}] {self.line.name(w['station'])}, {self._who(w['who'])} → {to}: " \
               f"{w['heard'] if heard else w['text']}"

    def _who(self, who: str) -> str:
        return "сусід Мирослави" if who == ME else self.line.operators[who]["short"]

    def _calls(self, station: str, t: float, limit: int = 14) -> list[str]:
        rows = self.store.rows("SELECT * FROM wire WHERE t <= ? AND reach LIKE ? ORDER BY t DESC, id DESC LIMIT ?", t,
                               f'%"{station}"%', limit)
        return [self._call_line(w, station == self.line.home) for w in reversed(rows)]

    def _room(self, t: float, limit: int = 24, place: str | None = None) -> list[str]:
        rows = self.store.rows("SELECT * FROM room WHERE t <= ? AND place IS ? ORDER BY t DESC, id DESC LIMIT ?", t,
                               place, limit)
        names = {ME: "Сусід"}
        return [f"[{short(r['t'])}] " + (r["text"] if r["kind"] == "event" else
                f"{names.get(r['who']) or self.line.operators[r['who']]['short']}: {r['text']}") for r in reversed(rows)]

    def _knows(self, who: str, t: float, station: str, room: bool = False, there: bool = False) -> str:
        """`room`: with the talk at home; `there`: with what the owner has said to them on a visit."""
        notes = self.store.rows("SELECT * FROM notes WHERE who = ? AND kind != 'digest' AND t <= ? ORDER BY t DESC, "
                                "id DESC LIMIT 12", who, t)
        digests = self.store.rows("SELECT * FROM notes WHERE who = ? AND kind = 'digest' AND t <= ? ORDER BY t DESC "
                                  "LIMIT 10", who, t)
        day = self._holiday(t)
        silent = [self.line.name(s) for s in self.line.stations if s not in self.line.reach(station, self.torn())]
        extra = (f" Сьогодні {day['name']}: {day['what']}." if day else "") + (
            f" Цих станцій зараз не чути, ніхто не знає чому: {', '.join(silent)}." if silent else "")
        return prompts.knows(spoken(t, self.years), self._water_words(t), [d["text"] for d in reversed(digests)],
                             [f"[{short(n['t'])}] {n['text']}" for n in reversed(notes)], self._calls(station, t),
                             self._room(t) if room else self._room(t, 16, station) if there else None, extra)

    def _person(self, who: str) -> str:
        name = self.settings["owner"]["name"].strip()
        operators = "\n".join(
            f"{self.line.name(self.line.station_of[o])}: {x['name']}, {'жінка' if x['gender'] == 'f' else 'чоловік'}, "
            f"звертаються «{x['address']}»." for o, x in self.line.operators.items())
        return prompts.person(who, self.line.stations[self.line.station_of[who]],
                              f" Його звати {name}." if name else "", operators)

    def _ids(self, station: str) -> str:
        return ", ".join(f"{k} = {s['name']}" for k, s in self.line.stations.items() if k != station) + ", all = усі"

    def _note(self, t: float, who: str, text: str, kind: str = "seen") -> None:
        self.store.insert("notes", t=t, who=who, kind=kind, text=text)

    # ---- the day ----

    def _do_plan(self, t: float) -> None:
        tomorrow = midnight(t, 1)
        self.store.push(tomorrow + 5 * MINUTE, "plan")
        self.store.push(midnight(t) + 27.5 * HOUR, "digest")
        if self.clock() - tomorrow > self.settings["world"]["catch_up_hours"] * HOUR:
            return
        self.store.run("UPDATE stories SET open = 0 WHERE open = 1 AND t < ?", t - 14 * DAY)

        def later(at: float, kind: str, **data) -> None:
            if at > t:
                self.store.push(at, kind, **data)

        for place in self.line.stations:
            for _ in range(self.rng.choice(self.settings["world"]["happenings_per_day"])):
                later(at_hour(t, self.rng.uniform(6, 22.5)), "happening", place=place)
        holiday = self._holiday(t)
        if holiday:
            for place in self.rng.sample(sorted(self.line.stations), 3):
                later(at_hour(t, self.rng.uniform(9, 21)), "happening", place=place,
                      hint=f"Сьогодні {holiday['name']}: {holiday['what']}. Подія пов'язана зі святом.")
        for hour in (8.2, 12, 16, 20.5):
            later(at_hour(t, hour + self.rng.uniform(-0.6, 1.8)), "life")
        for who, o in self.line.operators.items():
            for trip in o["trips"]:
                if self.rng.random() < trip["chance"]:
                    later(at_hour(t, self.rng.uniform(trip["from"], trip["until"])), "trip_go", who=who,
                          to=trip["to"], stay_h=trip["stay_h"])
                    break
        high = self.water(t)["state"] == "high"
        if self.rng.random() < self.settings["world"]["break_per_day_high" if high else "break_per_day"]:
            segments = list(self.line.segments.values())
            torn = self.rng.choices(segments, [s["length_m"] for s in segments])[0]
            later(at_hour(t, self.rng.uniform(0, 24)), "tear", segment=torn["id"])

    # ---- what happens ----

    def _do_happening(self, t: float, place: str, hint: str = "", hops: int = 0, again: bool = False) -> None:
        stories = self.store.rows("SELECT * FROM stories WHERE place = ? AND open = 1 ORDER BY t", place)
        story, kind = None, hint
        if not hint:
            story, kind = self._kind(t, stories)
        before = self.store.rows("SELECT * FROM journal WHERE place = ? ORDER BY t DESC, id DESC LIMIT 8", place)
        others = self.store.rows("SELECT * FROM stories WHERE place != ? AND open = 1 ORDER BY t DESC LIMIT 10", place)
        got = self._ask("happening", prompts.chronicler(), prompts.happening(
            place, self.line.stations[place]["at_place"], spoken(t, self.years), self._water_words(t), story, stories,
            [f"[{short(b['t'])}] {b['text']}" for b in reversed(before)],
            [f"{self.line.name(o['place'])}, «{o['title']}»: {o['state']}" for o in others], kind,
            self.line.stations), prompts.HAPPENING)
        if got is None:
            if not again:
                self.store.push(t + 20 * MINUTE, "happening", place=place, hint=hint, hops=hops, again=True)
            return
        if not got["what"]:
            return
        story_id = story["id"] if story else self._same_story(stories, got["title"])
        event = self.store.insert("journal", t=t, place=place, story=story_id, text=got["what"])
        if story_id is None:
            story_id = f"{place}-{event}"
            self.store.run("UPDATE journal SET story = ? WHERE id = ?", story_id, event)
            self.store.insert("stories", id=story_id, place=place, title=got["title"][:80], state=got["state"],
                              open=int(not got["closed"]), t=t)
        else:
            self.store.run("UPDATE stories SET state = ?, open = ?, t = ? WHERE id = ?", got["state"],
                           int(not got["closed"]), t, story_id)
        if got["sent_to"] in self.line.stations and got["sent_to"] != place and got["sent_what"] and hops < 3:
            self.store.push(t + self.line.hours(place, got["sent_to"]) * HOUR + self.rng.uniform(5, 40) * MINUTE,
                            "happening", place=got["sent_to"], hops=hops + 1,
                            hint=f"Сюди щойно прибуло, вирушивши з поселення {self.line.name(place)}: "
                                 f"{got['sent_what']}. Передісторія: {got['what']} Що з цього вийшло тут?")
        who = self.line.operator(place)
        self._note(t, who, got["what"])
        if place == self.line.home:
            self.store.push(self._waking(who, t + self.rng.uniform(4, 45) * MINUTE), "home_event", event=event)
        elif self.rng.random() < TELL_CHANCE.get(got["worth"], 1.0):
            self.store.push(self._waking(who, t + self.rng.uniform(5, 50) * MINUTE), "tell", place=place, event=event)

    def _kind(self, t: float, stories: list[dict]) -> tuple[dict | None, str]:
        """Which of the open stories goes on, or what sort of new thing happens."""
        roll = self.rng.random()
        if stories and (roll < 0.55 or len(stories) >= 5):
            # the one that has waited longest is the likeliest
            return self.rng.choices(stories, range(len(stories), 0, -1))[0], ""
        if roll < 0.65 and self.water(t)["state"] != "normal":
            return None, "Нова історія, пов'язана з водою, яка зараз стоїть не так, як завжди."
        if roll > 0.96:
            return None, "Нова історія, трохи дивна: щось незвичне, чому ніхто поки не має пояснення."
        if roll > 0.95 and t - self.store.get("great", 0) > 30 * DAY and stories:
            self.store.put("great", t)
            return None, "Велика подія, яку згадуватимуть роками. Вона може бути сумна або радісна."
        subjects = " і ".join(self.rng.sample(self.sparks["subjects"], 2))
        return None, (f"Нова історія з буднів. Від чого можна відштовхнутися (візьми одне або обидва): {subjects}. "
                      f"Відтінок: {self.rng.choice(self.sparks['tones'])}.")

    @staticmethod
    def _same_story(stories: list[dict], title: str) -> str | None:
        return next((s["id"] for s in stories if s["title"].casefold() == title.casefold()), None)

    # ---- the line ----

    def _noise(self, t: float, station: str) -> float:
        """How bad the line from there is: the longer the wire and the weaker the current, the worse."""
        if station == self.line.home:
            return 0.05
        weak = {"low": 0.22, "normal": 0.05, "high": 0.12}[self.water(t)["state"]]
        far = self.line.metres(station, self.line.home) / 1000 * 0.06
        return round(min(0.8, max(0.05, 0.1 + far + weak + self.rng.uniform(-0.08, 0.08))), 3)

    def _put_on_line(self, t: float, station: str, who: str, to: str, text: str, story: str | None, kind: str,
                     reply_to: int | None, depth: int, torn: set[str]) -> int | None:
        text = plain(text)
        if not text:
            return None
        if to != "all" and (to not in self.line.stations or to == station):
            to = "all"
        reach = self.line.reach(station, torn)
        noise = self._noise(t, station)
        heard = None
        if self.line.home in reach:
            heard = text if station == self.line.home else lose(text, noise * 0.09, self.rng)
        return self.store.insert("wire", t=t, station=station, who=who, addressee=to, text=text, heard=heard,
                                 reach=json.dumps(sorted(reach)), story=story, reply_to=reply_to, depth=depth, kind=kind,
                                 noise=noise)

    def _transmit(self, t: float, station: str, who: str, to: str, text: str, story: str | None = None,
                  kind: str = "story", reply_to: int | None = None, depth: int = 0) -> int | None:
        sent = self._put_on_line(t, station, who, to, text, story, kind, reply_to, depth, self.torn())
        if sent is not None:
            self._reactions(t, self.store.row("SELECT * FROM wire WHERE id = ?", sent))
            self._changed()
        return sent

    def _reactions(self, t: float, w: dict) -> None:
        home, mine = self.line.home, w["who"] == ME
        reach = set(json.loads(w["reach"])) - {w["station"]}
        if home in reach and not self.store.row("SELECT id FROM due WHERE kind = 'news'"):
            after = max(t + self.rng.uniform(6, 25) * MINUTE, self.store.get("news_at", 0) + 40 * MINUTE)
            self.store.push(self._waking(HERS, after), "news")
        if w["depth"] >= DEPTH:
            return
        if w["addressee"] in reach:
            station = w["addressee"]
            who = self.line.operator(station)
            if station == home:
                self.store.push(self._waking(HERS, t + self.rng.uniform(25, 60) * MINUTE), "answer", station=home,
                                to=w["id"])
            elif self.where(who) != station:
                self.store.push(self._back(who) + self.rng.uniform(5, 30) * MINUTE, "answer", station=station,
                                to=w["id"], must=mine)
            elif self._awake(who, t):
                wait = self.rng.uniform(0.7, 3) if mine else self.rng.uniform(2, 12)
                self.store.push(t + wait * MINUTE, "answer", station=station, to=w["id"], must=mine)
            elif mine:  # it rings beside the bed until somebody gets up
                self.store.push(t + self.rng.uniform(3, 8) * MINUTE, "answer", station=station, to=w["id"], must=True,
                                woken=True)
            else:
                self.store.push(self._waking(who, t) + self.rng.uniform(5, 40) * MINUTE, "answer", station=station,
                                to=w["id"])
            return
        up = [s for s in sorted(reach - {home}) if self._at_key(s, t)]
        if mine:
            some = self.rng.sample(up, min(len(up), self.rng.choice((1, 2, 2))))
            woken = not some
            if woken:
                at_home = [s for s in sorted(reach - {home}) if self.where(self.line.operator(s)) == s]
                some = self.rng.sample(at_home, min(1, len(at_home)))
            for n, station in enumerate(some):
                wait = self.rng.uniform(4, 9) if woken else self.rng.uniform(0.7, 3) + n * self.rng.uniform(1, 4)
                self.store.push(t + wait * MINUTE, "answer", station=station, to=w["id"], must=n == 0, woken=woken)
        elif up and self.rng.random() < (0.45 if w["depth"] == 0 else 0.15):
            self.store.push(t + self.rng.uniform(4, 35) * MINUTE, "answer", station=self.rng.choice(up), to=w["id"])

    def _do_tell(self, t: float, place: str, event: int) -> None:
        who = self.line.operator(place)
        if self.where(who) != place:
            self.store.push(self._waking(who, self._back(who) + 15 * MINUTE), "tell", place=place, event=event)
            return
        e = self.store.row("SELECT journal.*, stories.title FROM journal JOIN stories ON stories.id = journal.story "
                           "WHERE journal.id = ?", event)
        got = self._ask("tell", self._person(who) + prompts.PHONE, self._knows(who, t, place) + "\n\n"
                        + prompts.tell(e["text"], e["title"], self._ids(place)), prompts.CALL)
        if got:
            self._transmit(t, place, who, got["to"], got["text"], e["story"])

    def _do_answer(self, t: float, station: str, to: int, must: bool = False, woken: bool = False) -> None:
        who, w = self.line.operator(station), self.store.row("SELECT * FROM wire WHERE id = ?", to)
        if station == self.line.home and self.store.row(
                "SELECT id FROM wire WHERE station = ? AND t > ? AND id > ?", station, w["t"], to):
            return  # the owner has answered it already
        if self.where(who) != station or station not in self.line.reach(w["station"], self.torn()):
            return
        mine = w["who"] == ME
        line = self._call_line(w, station == self.line.home)
        knows = self._knows(who, t, station, room=station == self.line.home)
        if woken:
            knows += "\n\nТи спиш, тебе щойно розбудив телефон."
        got = self._ask("answer", self._person(who) + prompts.PHONE, knows + "\n\n" + prompts.answer(line, must, mine),
                        prompts.ANSWER, owner=mine)
        if got and got["text"] and (must or not got["silent"]):
            self._transmit(t, station, who, w["station"], got["text"], w["story"], "answer", to, w["depth"] + 1)

    # ---- the wire tears and is mended ----

    def _do_tear(self, t: float, segment: str) -> None:
        torn = self.store.get("torn", {})
        if torn:
            return
        self.store.put("torn", {segment: t})
        self.store.push(t + self.rng.uniform(7, 34) * HOUR, "mend", segment=segment)

    def _do_mend(self, t: float, segment: str) -> None:
        torn = self.store.get("torn", {})
        since = torn.pop(segment, None)
        if since is None:
            return
        cut = set(self.line.stations) - self.line.reach(self.line.home, {segment})
        self.store.put("torn", torn)
        finder = self.line.operator(self.line.nearest_to_break(segment))
        place = self.line.station_of[finder]
        what = (f"{self.line.operators[finder]['name']} іде вздовж дроту, бо частина станцій мовчить, і знаходить обрив: "
                f"{self.line.segments[segment]['name']}, {self.rng.choice(CAUSES)}. Дріт скручено й знову підвішено, "
                f"лінія ціла. Знову чути: {', '.join(self.line.name(s) for s in sorted(cut))}.")
        story = f"obryv-{int(since)}"
        self.store.insert("stories", id=story, place=place, title="Обрив дроту", state="Дріт полагоджено.", open=0, t=t)
        event = self.store.insert("journal", t=t, place=place, story=story, text=what)
        self._note(t, finder, what)
        soon = t + self.rng.uniform(5, 15) * MINUTE
        if place == self.line.home:
            self.store.push(self._waking(HERS, soon), "home_event", event=event)
        else:
            self.store.push(self._waking(finder, soon), "tell", place=place, event=event)
        for station in self.rng.sample(sorted(cut), min(3, len(cut))):
            who = self.line.operator(station)
            # what they were going to tell goes into the one long call
            self.store.run("DELETE FROM due WHERE kind = 'tell' AND json_extract(data, '$.place') = ?", station)
            self.store.push(self._waking(who, soon + self.rng.uniform(5, 40) * MINUTE), "restored", station=station,
                            since=since)

    def _do_restored(self, t: float, station: str, since: float) -> None:
        who = self.line.operator(station)
        if self.where(who) != station:
            return
        events = self.store.rows("SELECT * FROM journal WHERE place = ? AND t BETWEEN ? AND ? ORDER BY t", station,
                                 since, t)
        told = [f"[{short(e['t'])}] {e['text']}" for e in events[-5:]]
        got = self._ask("restored", self._person(who) + prompts.PHONE, self._knows(who, t, station) + "\n\n"
                        + prompts.restored(short(since), told, self._ids(station)), prompts.CALL)
        if got:
            story = events[-1]["story"] if events else self._open_story(station)
            self._transmit(t, station, who, "all", got["text"], story)

    def _open_story(self, place: str) -> str | None:
        found = self.store.row("SELECT id FROM stories WHERE place = ? AND open = 1 ORDER BY t DESC LIMIT 1", place)
        return found["id"] if found else None

    # ---- the room at home ----

    def _say(self, t: float, who: str, text: str, kind: str = "talk", about: int | None = None,
             place: str | None = None) -> None:
        text = text.strip().strip("«»\"").strip()
        if text:
            self.store.insert("room", t=t, who=who, kind=kind, text=text, about=about, place=place)
            self._changed()

    def _speak(self, kind: str, t: float, who: str, task: str, about: int | None = None) -> bool:
        got = self._ask(kind, self._person(who) + prompts.ROOM,
                        self._knows(who, t, self.line.home, room=True) + "\n\n" + task, prompts.SPOKEN)
        if got:
            self._say(t, who, got["say"], kind, about)
        return bool(got)

    def _too_soon(self, t: float, kind: str, **data) -> bool:
        """She does not start again right after she has said something; what she wants to say comes later."""
        last = self.store.row("SELECT max(t) AS t FROM room WHERE who = ? AND t <= ?", HERS, t)["t"]
        if last is None or t - last >= 20 * MINUTE:
            return False
        later = self._waking(HERS, last + self.rng.uniform(21, 50) * MINUTE)
        self.store.push(later, kind, **data)
        return True

    def _do_life(self, t: float) -> None:
        if self._too_soon(t, "life"):
            return
        last = self.store.row("SELECT t FROM room WHERE who = ? AND t <= ? ORDER BY t DESC LIMIT 1", ME, t)
        quiet = "" if last and t - last["t"] < 3 * HOUR else "Він сьогодні мовчазний, і це нормально, не дорікай. "
        self._speak("life", t, HERS, prompts.life(self.rng.choice(self.sparks["home_life"]), quiet))

    def _do_home_event(self, t: float, event: int) -> None:
        if self._too_soon(t, "home_event", event=event):
            return
        self._speak("home", t, HERS, prompts.event_at_home(
            self.store.row("SELECT text FROM journal WHERE id = ?", event)["text"]))

    def _do_news(self, t: float) -> None:
        rows = self.store.rows("SELECT * FROM wire WHERE id > ? AND t <= ? AND heard IS NOT NULL AND station != ? "
                               "ORDER BY t, id", self.store.get("told", 0), t, self.line.home)
        if not rows or self._too_soon(t, "news"):
            return
        titles = {s["id"]: s["title"] for s in self.store.rows("SELECT id, title FROM stories")}
        lines = [self._call_line(w, True) + (f" (історія «{titles[w['story']]}»)" if w["story"] in titles else "")
                 for w in rows[-8:]]
        slept = local(t).hour < 9 and t - rows[0]["t"] > 3 * HOUR
        if self._speak("news", t, HERS, prompts.news(lines, slept), rows[-1]["id"]):
            self.store.put("told", rows[-1]["id"])
            self.store.put("news_at", t)

    def _do_talk(self, t: float, line: int, place: str | None = None) -> None:
        said = self.store.row("SELECT * FROM room WHERE id = ?", line)
        now = self.clock()
        if said["place"]:
            self._face(said["place"], lambda woken: prompts.talk_there(said["text"], woken))
            return
        guests = [who for who in self.line.operators if who != HERS and self.where(who) == self.line.home]
        low = said["text"].casefold()
        named = [g for g in guests if any(stem in low for stem in self.line.operators[g]["stems"])]
        speaker = named[0] if named else HERS
        others = f"У кімнаті також {', '.join(self.line.operators[g]['short'] for g in guests)}. " if guests else ""
        got = self._ask("talk", self._person(speaker) + prompts.ROOM, self._knows(speaker, now, self.line.home, True)
                        + "\n\n" + prompts.talk(said["text"], not self._awake(speaker, now), others)
                        + f"\nІдентифікатори станцій: {self._ids(self.line.home)}.", prompts.TALK, owner=True)
        if got is None:
            return
        self._say(self.clock(), speaker, got["say"])
        if got["call_text"] and speaker == HERS:
            self._transmit(self.clock(), self.line.home, HERS, got["call_to"] or "all", got["call_text"], kind="ours")
        if guests and not named and self.rng.random() < 0.4:
            guest, now = self.rng.choice(guests), self.clock()
            also = self._ask("talk", self._person(guest) + prompts.ROOM, self._knows(guest, now, self.line.home, True)
                             + "\n\n# Завдання\n\nТи в гостях у цій кімнаті. Докинь своє до розмови.\nsay: 1–3 речення.",
                             prompts.SPOKEN, owner=True)
            if also:
                self._say(self.clock(), guest, also["say"])

    # ---- the owner on a visit ----

    def _face(self, place: str, task: Callable[[bool], str]) -> None:
        who, now = self.line.operator(place), self.clock()
        if self.where(who) != place:
            return
        stories = self.store.rows("SELECT * FROM stories WHERE place = ? AND open = 1 ORDER BY t DESC LIMIT 6", place)
        lives = "\n\n# Про що зараз говорять у вас удома\n\n" + "\n".join(
            f"- {s['title']}: {s['state']}" for s in stories) if stories else ""
        got = self._ask("face", self._person(who) + prompts.FACE, self._knows(who, now, place, there=True) + lives
                        + "\n\n" + task(not self._awake(who, now)), prompts.SPOKEN, owner=True)
        if got:
            self._say(self.clock(), who, got["say"], place=place)

    def _do_greet(self, t: float, place: str) -> None:
        self._face(place, lambda woken: prompts.greet("Ти спиш, і він тебе розбудив. " if woken else ""))

    # ---- on the way ----

    def _set_away(self, who: str, place: str | None, back: float) -> None:
        self.store.put("away", {**self.store.get("away", {}), who: {"place": place, "back": back}})

    def _do_trip_go(self, t: float, who: str, to: str, stay_h: float) -> None:
        if self.where(who) != self.line.station_of[who]:
            return
        o = self.line.operators[who]
        way = self.line.hours(self.line.station_of[who], to, o.get("by_boat", False)) * HOUR
        stay = stay_h * self.rng.uniform(0.7, 1.4) * HOUR
        back = t + 2 * way + stay
        self._set_away(who, None, back)
        self.store.push(t + way, "trip_arrive", who=who, to=to, back=back)
        self.store.push(t + way + stay, "trip_leave", who=who, came_from=to, back=back)
        self.store.push(back, "trip_back", who=who)

    def _do_trip_arrive(self, t: float, who: str, to: str, back: float) -> None:
        self._set_away(who, to, back)
        if to == self.line.home:
            o = self.line.operators[who]
            self._say(t, who, f"{o['short']} заходить у кімнату.", "event")
            self.store.push(t + 2 * MINUTE, "visit", who=who)
        else:
            self.store.push(t + 10 * MINUTE, "meeting", guest=who, place=to)

    def _do_trip_leave(self, t: float, who: str, came_from: str, back: float) -> None:
        if came_from == self.line.home:
            o = self.line.operators[who]
            heard = "\n".join(self._room(t, 10))
            self._note(t, who, f"Гостини в Сухому Броді, розмова в кімнаті: {heard}", "talk")
            self._say(t, who, f"{o['short']} збирається і йде додому.", "event")
        self._set_away(who, None, back)

    def _do_trip_back(self, t: float, who: str) -> None:
        away = self.store.get("away", {})
        away.pop(who, None)
        self.store.put("away", away)

    def _do_visit(self, t: float, who: str) -> None:
        if self.where(who) == self.line.home:
            self._speak("visit", t, who, prompts.visit(""))

    def _do_meeting(self, t: float, guest: str, place: str) -> None:
        host = self.line.operator(place)
        if self.where(host) != place or self.where(guest) != place:
            return
        knows = "\n\n".join(f"## Що знає {self.line.operators[who]['short']}\n\n"
                            + self._knows(who, t, self.line.station_of[who]) for who in (guest, host))
        got = self._ask("meeting", prompts.meeting(guest, host, self.line.stations[place]["at_place"]), knows,
                        prompts.MEETING)
        if got:
            self._note(t, guest, f"Розмова, {self.line.operators[host]['short']}: {got['guest']}", "talk")
            self._note(t, host, f"Розмова, {self.line.operators[guest]['short']}: {got['host']}", "talk")

    def _do_digest(self, t: float) -> None:
        """At night everybody keeps what is worth keeping of the day."""
        for who, station in self.line.station_of.items():
            since = self.store.row("SELECT max(t) AS t FROM notes WHERE who = ? AND kind = 'digest'", who)["t"] or 0
            notes = self.store.rows("SELECT text FROM notes WHERE who = ? AND kind != 'digest' AND t > ?", who, since)
            if not notes and who != HERS:
                continue
            got = self._ask("digest", self._person(who), self._knows(who, t, station, room=who == HERS) + "\n\n"
                            + prompts.digest(short(t - 4 * HOUR).rsplit(" ", 1)[0]), prompts.DIGEST)
            if got:
                self._note(t, who, got["digest"], "digest")

    # ---- the owner ----

    def owner_calls(self, to: str, text: str) -> dict | None:
        """The owner lifts the receiver. Returns the call as it went out."""
        sent = self._transmit(self.clock(), self.line.home, ME, to, text, kind="ours",
                              story=self._answered_story(to), depth=0)
        self._wake.set()
        return self.store.row("SELECT * FROM wire WHERE id = ?", sent) if sent else None

    def _answered_story(self, to: str) -> str | None:
        """A call to a station goes on with what that station has told last, for an hour or so."""
        last = self.store.row("SELECT story FROM wire WHERE station = ? AND heard IS NOT NULL AND t > ? "
                              "ORDER BY t DESC, id DESC LIMIT 1", to, self.clock() - 1.5 * HOUR)
        return last["story"] if last else None

    def owner_say(self, text: str, place: str | None = None) -> int | None:
        """At home, or to the operator of another station when the owner is there; None when nobody is."""
        now = self.clock()
        if place == self.line.home:
            place = None
        if place and self.where(self.line.operator(place)) != place:
            return None
        line = self.store.insert("room", t=now, who=ME, kind="talk", text=text, about=None, place=place)
        self.store.push(now, "talk", line=line, place=place)
        self._changed()
        self._wake.set()
        return line

    def owner_arrives(self, place: str) -> None:
        """The owner stands before somebody in another settlement, who then speaks first."""
        now, who = self.clock(), self.line.operator(place)
        last = self.store.row("SELECT max(t) AS t FROM room WHERE place = ?", place)["t"]
        if place == self.line.home or self.where(who) != place or (last and now - last < 2 * HOUR) or self.store.row(
                "SELECT id FROM due WHERE kind = 'greet'"):
            return
        self._note(now, HERS, f"Сусід пішов із дому {self.line.stations[place]['to_place']}.")
        self.store.push(now, "greet", place=place)
        self._changed()
        self._wake.set()

    # ---- what the page may know ----

    def place(self, place: str) -> dict:
        """Somebody the owner visits, and what the two have said to each other."""
        who = self.line.operator(place)
        o = self.line.operators[who]
        return {"id": place, "name": self.line.name(place), "who": o["name"], "short": o["short"],
                "here": self.where(who) == place, "awake": self._awake(who, self.clock()),
                "talking": bool(self.store.row("SELECT id FROM due WHERE kind IN ('talk', 'greet') "
                                               "AND json_extract(data, '$.place') = ?", place)),
                "talk": self.room(place=place)}

    def state(self) -> dict:
        now = self.clock()
        reach = self.line.reach(self.line.home, self.torn())
        last = {r["station"]: r["t"] for r in self.store.rows(
            "SELECT station, max(t) AS t FROM wire WHERE heard IS NOT NULL GROUP BY station")}
        waiting = self.store.row("SELECT min(t) AS t, count(*) AS n FROM due WHERE t <= ? AND kind NOT IN ('talk', 'greet')", now)
        return {
            "version": self.version, "now": now, "years": self.years, "water": self.water(now),
            "home": self.line.home,
            "stations": [{"id": s["id"], "name": s["name"], "operator": self.line.operators[s["operator"]]["name"],
                          "short": self.line.operators[s["operator"]]["short"], "silent": s["id"] not in reach,
                          "last": last.get(s["id"])} for s in self.line.stations.values()],
            "guests": [self.line.operators[w]["short"] for w in self.line.operators
                       if w != HERS and self.where(w) == self.line.home],
            "talking": bool(self.store.row("SELECT id FROM due WHERE kind = 'talk' "
                                           "AND json_extract(data, '$.place') IS NULL")),
            "behind": waiting["t"] if waiting["n"] and now - waiting["t"] > 10 * MINUTE else None,
            "trouble": self.store.get("trouble"),
        }

    def call(self, id: int) -> dict | None:
        """One call that somebody else has made and that has arrived at home."""
        return self.store.row("SELECT * FROM wire WHERE id = ? AND heard IS NOT NULL AND who != ?", id, ME)

    def calls(self, before: int | None = None, limit: int = 60) -> list[dict]:
        """What the recorder at home has kept, oldest first: only what has arrived there, as it arrived."""
        rows = self.store.rows(
            "SELECT wire.*, stories.title FROM wire LEFT JOIN stories ON stories.id = wire.story "
            "WHERE heard IS NOT NULL AND (? IS NULL OR wire.t < (SELECT t FROM wire WHERE id = ?)) "
            "ORDER BY wire.t DESC, wire.id DESC LIMIT ?", before, before, limit)
        return [{"id": w["id"], "t": w["t"], "station": w["station"], "name": self.line.name(w["station"]),
                 "who": "Ти" if w["who"] == ME else self.line.operators[w["who"]]["name"], "mine": w["who"] == ME,
                 "to": w["addressee"], "to_name": "всім станціям" if w["addressee"] == "all"
                 else self.line.name(w["addressee"]), "text": w["heard"], "story": w["title"], "reply_to": w["reply_to"],
                 "noise": w["noise"]}
                for w in reversed(rows)]

    def room(self, before: int | None = None, limit: int = 60, place: str | None = None) -> list[dict]:
        rows = self.store.rows("SELECT * FROM room WHERE place IS ? AND (? IS NULL OR t < (SELECT t FROM room "
                               "WHERE id = ?)) ORDER BY t DESC, id DESC LIMIT ?", place, before, before, limit)
        return [{"id": r["id"], "t": r["t"], "kind": r["kind"], "text": r["text"], "about": r["about"],
                 "mine": r["who"] == ME, "who": "Ти" if r["who"] == ME else self.line.operators[r["who"]]["short"]}
                for r in reversed(rows)]
