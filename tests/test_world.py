"""The world with a scripted model: no network, no key."""

from __future__ import annotations

import io
import json
import random
import subprocess
import sys
import time
import urllib.error
import urllib.request
import wave
from datetime import datetime
from threading import Thread

import numpy as np
import pytest

from world import phone, water
from world import settings as config
from world.clock import HOUR, is_awake, next_waking, spoken
from world.engine import HERS, ME, World
from world.line import LOST, Line, lose, plain, read
from world.model import checked
from world.prompts import HAPPENING, TALK
from world.server import serve
from world.store import Store
from world.voice import Silent, Voices

NOON = datetime(2026, 12, 27, 12, 0).timestamp()


class Script:
    """Answers by kind; `off` makes it fail."""

    def __init__(self) -> None:
        self.asked: list[tuple[str, str, str]] = []
        self.report = None
        self.off = False
        self.over: dict[str, dict] = {}

    def ask(self, kind, system, prompt, schema, max_tokens=700, voice=False):
        self.asked.append((kind, system, prompt))
        if self.report:
            self.report(kind, not self.off, 100, 10)
        if self.off:
            return None
        n = len(self.asked)
        base = {"what": f"Подія {n}.", "title": f"Історія {n}", "state": "Триває.", "worth": 2, "text": f"Дзвінок {n}.",
                "to": "all", "say": f"Кажу {n}.", "guest": "Поговорили.", "host": "Поговорили.", "digest": f"День {n}.",
                "silent": False}
        return checked({**{k: v for k, v in base.items() if k in schema["properties"]}, **self.over.get(kind, {})},
                       schema)


class Clock:
    def __init__(self, t: float) -> None:
        self.t = t

    def __call__(self) -> float:
        return self.t


@pytest.fixture
def made():
    def make(t: float = NOON, seed: int = 1, begin: bool = True, **world):
        s = config.load()
        s["world"].update(world)
        clock, model = Clock(t), Script()
        w = World(Store(":memory:"), model, s, rng=random.Random(seed), clock=clock, weather=lambda _: {})
        if begin:
            w.begin()
        return w, clock, model
    return make


def live(w: World, clock: Clock, hours: float = 0) -> None:
    """Until nothing is due, then hour by hour."""
    end = clock.t + hours * HOUR
    while True:
        while w.step():
            pass
        if clock.t >= end:
            return
        clock.t = min(end, clock.t + 0.25 * HOUR)


# ---- the canon ----

def test_every_station_and_person_has_a_card():
    line = Line()
    assert read("", "world")
    for s in line.stations.values():
        assert line.operators[s["operator"]]["name"].split()[0] in read("places", s["id"])
        assert read("people", s["operator"]).startswith("Ти ")
    for o in line.operators.values():
        assert all(trip["to"] in line.stations for trip in o["trips"])


def test_the_opening_names_what_exists():
    opening = json.loads((config.ROOT / "data" / "opening.json").read_text())
    line, stories = Line(), {s["id"] for s in opening["stories"]}
    assert opening["break"]["segment"] in line.segments
    for m in opening["calls"]:
        assert m["from"] in line.stations and m["story"] in stories
        assert m["to"] == "all" or m["to"] in line.stations


# ---- the line ----

def test_the_wire_joins_all_and_a_break_cuts_off_what_lies_beyond():
    line = Line()
    assert line.reach("opera", set()) == set(line.stations)
    assert line.reach("sukhyi_brid", {"pasika"}) == set(line.stations) - {"persha_voda"}
    assert line.reach("sukhyi_brid", {"soroka"}) == set(line.stations) - {"hrybnytsia", "zalizna_voda"}
    assert line.nearest_to_break("pasika") == "akademiia"
    assert line.nearest_to_break("soroka") == "akademiia"
    assert line.metres("sukhyi_brid", "stari_mlyny") == 343 + 1401 + 1269 + 1959
    assert 2.5 < line.hours("sukhyi_brid", "stari_mlyny") < 3.2


@pytest.mark.parametrize(("written", "said"), [
    ("  «Алло, це Опера!\n Чуєте?» ", "Алло, це Опера! Чуєте?"),
    ("Читали «Кобзаря»", "Читали «Кобзаря»"),
    ("Причал [сміється] знесло (уночі) *зовсім*.", "Причал сміється знесло уночі зовсім."),
    ("Він… пішов", "Він, пішов"),
    ("Не знаю….", "Не знаю."),
    (" \n ", ""),
])
def test_only_what_can_be_said_goes_into_the_receiver(written, said):
    assert plain(written) == said


def test_a_bad_line_swallows_whole_words():
    text = "Алло, це Старі Млини. Третє колесо пішло, крутиться рівно, і Матвій спить поруч."
    came = lose(text, 0.5, random.Random(1)).split(" ")
    assert len(came) == len(text.split(" ")) and came[0] == "Алло,"
    assert LOST in came and not any(a == b == LOST for a, b in zip(came, came[1:]))
    assert all(a in (b, LOST) for a, b in zip(came, text.split(" ")))
    assert lose(text, 0, random.Random(1)) == text


# ---- the sound of a call ----

class Speaker:
    """A voice that hums, a tenth of a second for each character."""

    def __init__(self) -> None:
        self.asked: list[tuple[str, str]] = []
        self.off = False

    def speak(self, voice, text, seed):
        self.asked.append((voice, text))
        if self.off:
            raise OSError("no way")
        n = len(text)
        x = 0.3 * np.sin(np.arange(int(n * 0.1 * phone.RATE)) * 2 * np.pi * 700 / phone.RATE)
        return (x * 32767).astype("<i2").tobytes(), {
            "characters": list(text), "character_start_times_seconds": [k * 0.1 for k in range(n)],
            "character_end_times_seconds": [(k + 1) * 0.1 for k in range(n)]}


@pytest.fixture
def voiced(made, tmp_path):
    w, clock, _ = made(begins_hours_ago=1)
    s = config.load()
    speaker = Speaker()
    return w, Voices(w.store, tmp_path / "calls", s, speaker, clock), speaker, s


def hum(sound: np.ndarray, start: float, end: float) -> float:
    """How much of the voice of Speaker is in there."""
    x = sound[int(start * phone.RATE):int(end * phone.RATE)]
    power = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2
    f = np.fft.rfftfreq(len(x), 1 / phone.RATE)
    return float(power[(f > 640) & (f < 760)].sum() / power.sum())


def test_everybody_has_a_voice_of_their_own():
    cast = json.loads((config.ROOT / "data" / "voices.json").read_text())["voices"]
    assert set(cast) == set(Line().operators) and len({v["id"] for v in cast.values()}) == len(cast)


def test_a_lost_word_is_not_in_the_recording(voiced):
    w, voices, speaker, _ = voiced
    call = w.call(w.calls()[0]["id"]) | {"text": "Алло, причал знесло сьогодні вночі", "noise": 0.2,
                                          "heard": f"Алло, причал знесло {LOST} вночі"}
    raw = voices.listen(call)
    with wave.open(io.BytesIO(raw)) as f:
        assert f.getframerate() == phone.RATE and f.getnchannels() == 1
        sound = np.frombuffer(f.readframes(f.getnframes()), "<i2") / 32768
    # the direction before the words is cut off; "сьогодні" is said from 2.0 to 2.8 s after "Алло"
    at = phone.LEAD + 0.05
    assert hum(sound, at + 0.6, at + 1.8) > 0.5 and hum(sound, at + 2.95, at + 3.3) > 0.5
    assert hum(sound, at + 2.05, at + 2.75) < 0.1


def test_a_call_is_spoken_once_and_kept(voiced):
    w, voices, speaker, s = voiced
    a, b = (w.call(c["id"]) for c in w.calls()[:2])
    assert voices.listen(a) == voices.listen(a) and len(speaker.asked) == 1
    assert speaker.asked[0][1].endswith("] " + a["text"])
    speaker.off = True
    with pytest.raises(Silent, match="model"):
        voices.listen(b)
    assert voices.listen(a)  # what is kept can still be heard
    speaker.off = False
    assert voices.listen(b) and voices.why_not() is None
    voices.speaker = None
    assert voices.why_not() == "none"


def test_far_away_and_at_low_water_the_line_is_worse(made):
    w, clock, _ = made()
    noise = {s: sum(w._noise(clock.t, s) for _ in range(40)) / 40 for s in w.line.stations}
    assert noise["sukhyi_brid"] < noise["opera"] < noise["stari_mlyny"] <= 0.8


def test_everybody_knows_who_sits_at_the_other_telephones(made):
    w, _, _ = made()
    assert "Опера: Зеня Соловій, жінка, звертаються «Зеню»." in w._person("myroslava")
    assert "Перевіз: Юзьо Весло, чоловік, звертаються «Юзю»." in w._person("zenia")


def test_everybody_knows_the_places_beside_them_where_nobody_lives(made):
    w, _, _ = made()
    assert "Северин Окалина прийшов сюди" in w._person("hordii") and "Марко Гутник" not in w._person("hordii")
    cards = {p.stem for p in (config.ROOT / "canon" / "places").glob("*.md")}
    assert cards == set(w.line.stations) | {n for s in w.line.stations.values() for n in s["near"]}


def test_everybody_knows_what_stands_in_the_tunnels_around_them(made):
    w, _, _ = made()
    assert "Вугілля: Вугільна пивниця" in w._person("hordii") and "Шлюз «Петро»" in w._person("yuzio")
    assert "Вугільна пивниця" not in w._person("yuzio")


def test_the_key_is_read_from_env_and_yaml(tmp_path):
    (tmp_path / "a.yaml").write_text('other: 1\nelevenlabs_api_key: "abc"  # mine\n')
    (tmp_path / "b.env").write_text("export GEMINI_API_KEY=xyz # mine\n")
    s = {"voice": {"key": "elevenlabs_api_key", "key_file": str(tmp_path / "a.yaml")},
         "model": {"key": "GEMINI_API_KEY_OF_THE_TEST", "key_file": str(tmp_path / "b.env")}}
    assert config.read_key(s, "voice") == "abc" and config.read_key(s) is None
    s["model"]["key"] = "GEMINI_API_KEY"
    assert config.read_key(s) == "xyz"


# ---- the clock and the water ----

def test_the_clock_is_65_years_ahead():
    assert spoken(NOON, 65) == "27 грудня 2091, 12:00, день"


def test_sleep_past_midnight():
    night = datetime(2026, 12, 27, 0, 30).timestamp()
    assert is_awake(night, 10, 25) and not is_awake(night, 7, 24)
    assert next_waking(night, 7, 24) == datetime(2026, 12, 27, 7, 0).timestamp()


def test_rain_lifts_the_water_and_then_it_falls():
    s = config.load()
    rain = {"2026-12-27T08:00": 6.0, "2026-12-27T09:00": 6.0}
    levels = [water.level_cm(rain, NOON + h * HOUR, s["water"]["base_cm"]) for h in (-5, 0, 24, 24 * 8)]
    assert levels[0] == levels[3] == s["water"]["base_cm"]
    assert levels[1] > levels[2] > levels[0]
    assert [water.state(x, s) for x in (levels[0], levels[1])] == ["low", "high"]


# ---- life ----

def test_a_new_world_has_calls_in_order(made):
    w, clock, model = made()
    live(w, clock)
    calls = w.calls()
    assert len(calls) > 12
    assert [x["t"] for x in calls] == sorted(x["t"] for x in calls)
    assert all(x["t"] <= clock.t for x in calls)
    assert all(x["story"] for x in calls if not x["mine"])
    assert any(r["who"] == "Мирослава" for r in w.room())
    assert not w.store.next_due(clock.t)


def test_a_beginning_at_any_hour_lies_in_the_past(made):
    for hour in range(24):
        w, clock, _ = made(datetime(2026, 12, 27, hour, 30).timestamp())
        start = w.store.get("begun")
        assert max(x["t"] for x in w.calls()) < start, hour


def test_the_silent_station_is_not_heard_until_the_wire_is_mended(made):
    w, clock, _ = made(begins_hours_ago=1, break_per_day=0)
    w.store.run("DELETE FROM due WHERE kind = 'mend'")
    live(w, clock, 30)
    assert not [x for x in w.calls(limit=500) if x["station"] == "persha_voda"]
    assert next(s for s in w.state()["stations"] if s["id"] == "persha_voda")["silent"]
    w.store.push(clock.t, "mend", segment="pasika")
    live(w, clock, 24)
    assert [x for x in w.calls(limit=500) if x["station"] == "persha_voda"]
    assert not any(s["silent"] for s in w.state()["stations"])
    assert "Обрив дроту" in {x["story"] for x in w.calls(limit=500)}


def test_a_week_goes_on_without_mistakes(made, caplog):
    w, clock, model = made(seed=7)
    live(w, clock, 7 * 24)
    assert "went wrong" not in caplog.text
    per_day = w.store.row("SELECT count(*) AS n FROM usage")["n"] / 8
    assert 40 < per_day < 200
    heard = w.store.rows("SELECT * FROM wire WHERE heard IS NOT NULL")
    assert len(heard) > 80
    assert max(x["depth"] for x in heard) <= 3
    assert {r["kind"] for r in w.store.rows("SELECT DISTINCT kind FROM room")} >= {"life", "home", "news", "event", "visit"}
    hers = w.store.row("SELECT count(*) AS n FROM room WHERE who = 'myroslava'")["n"] / 8
    assert 5 < hers < 30


def test_nobody_is_told_what_only_the_chronicle_knows(made):
    w, clock, model = made(seed=3)
    model.over["happening"] = {"what": "Таємниця місця.", "worth": 0}
    live(w, clock, 24)
    assert "ТАЄМНИЦЯ" not in json.dumps([w.calls(limit=500), w.state()], ensure_ascii=False)


def test_a_pause_is_lived_through_but_a_long_one_only_in_part(made):
    w, clock, model = made()
    live(w, clock)
    asked = len(model.asked)
    clock.t += 10 * 24 * HOUR
    live(w, clock)
    assert 0 < len(model.asked) - asked < 250
    last = w.calls(limit=500)[-1]
    assert clock.t - last["t"] < 24 * HOUR


def test_what_is_sent_arrives_later_at_the_other_place(made):
    w, clock, model = made(begins_hours_ago=1, happenings_per_day=[0])
    live(w, clock)
    model.over["happening"] = {"sent_to": "pereviz", "sent_what": "Мішок цвяхів", "what": "Цвяхи готові."}
    w.store.push(clock.t, "happening", place="zalizna_voda")
    w.step()
    model.over.clear()
    due = [d for d in w.store.rows("SELECT * FROM due WHERE kind = 'happening'") if "Мішок цвяхів" in d["data"]]
    assert len(due) == 1 and json.loads(due[0]["data"])["place"] == "pereviz"
    assert due[0]["t"] - clock.t >= w.line.hours("zalizna_voda", "pereviz") * HOUR


# ---- the owner ----

def test_the_station_the_owner_calls_answers_within_minutes(made):
    w, clock, model = made(datetime(2026, 12, 27, 14, 0).timestamp(), begins_hours_ago=1, happenings_per_day=[0])
    live(w, clock)
    w.store.run("DELETE FROM due")
    sent = w.owner_calls("pereviz", "Як причал?")
    assert sent["text"] == "Як причал?" and w.calls()[-1]["mine"]
    live(w, clock, 0.25)
    answer = next(x for x in w.calls() if x["reply_to"] == sent["id"])
    assert answer["station"] == "pereviz"
    prompt = next(p for k, _, p in model.asked if k == "answer")
    assert "Як причал?" in prompt and "Відповісти треба" in prompt


def test_at_night_the_knocking_wakes_somebody(made):
    w, clock, model = made(datetime(2026, 12, 27, 3, 0).timestamp(), begins_hours_ago=1, happenings_per_day=[0])
    w.store.run("DELETE FROM due")
    one, all_ = w.owner_calls("stari_mlyny", "Чуєте мене?"), w.owner_calls("all", "Хто не спить?")
    live(w, clock, 0.5)
    assert {one["id"], all_["id"]} <= {x["reply_to"] for x in w.calls()}
    assert any("розбудив" in p for k, _, p in model.asked if k == "answer")


def test_a_torn_wire_brings_no_answer(made):
    w, clock, _ = made(begins_hours_ago=1, happenings_per_day=[0])
    w.store.run("DELETE FROM due")
    sent = w.owner_calls("persha_voda", "Параско, що у вас?")
    live(w, clock, 2)
    assert not [x for x in w.calls() if x["reply_to"] == sent["id"] and x["station"] == "persha_voda"]


def test_myroslava_answers_first_and_makes_the_call_when_asked(made):
    w, clock, model = made()
    model.over["talk"] = {"say": "Дзвоню.", "call_to": "opera", "call_text": "Зеню, маєш юшку?"}
    w.owner_say("Подзвони Зені, чи має юшку")
    w.step()  # before the eighteen hours that are still due
    assert [m[0] for m in model.asked] == ["talk"]
    assert w.room()[-1]["text"] == "Дзвоню." and not w.room()[-1]["mine"]
    assert w.calls()[-1]["text"] == "Зеню, маєш юшку?" and w.calls()[-1]["who"] == "Мирослава"
    assert "Подзвони Зені" in model.asked[0][2]


def test_a_guest_who_is_named_answers(made):
    w, clock, model = made(happenings_per_day=[0], begins_hours_ago=1)
    w.store.run("DELETE FROM due")
    w.store.push(clock.t, "trip_go", who="zenia", to="sukhyi_brid", stay_h=1.5)
    live(w, clock, 0.5)
    assert w.state()["guests"] == ["Зеня"]
    w.owner_say("Зеню, а що пан Модест?")
    w.step()
    assert w.room()[-1]["who"] == "Зеня"
    live(w, clock, 4)
    assert w.state()["guests"] == [] and w.where("zenia") == "opera"


def test_without_a_network_the_world_waits_and_loses_nothing(made):
    w, clock, model = made()
    there = False
    model.reachable = lambda: there
    due = w.store.row("SELECT count(*) AS n FROM due")["n"]
    runs = Thread(target=w.run, daemon=True)
    runs.start()
    deadline = time.monotonic() + 5
    while not w.state()["trouble"] and time.monotonic() < deadline:
        time.sleep(0.01)
    assert w.state()["trouble"]["why"] == "offline"
    w.stop()  # also while it waits it stops at once
    runs.join(3)
    assert not runs.is_alive() and not model.asked
    assert w.store.row("SELECT count(*) AS n FROM due")["n"] == due
    there = True
    assert not w._cut_off() and w.state()["trouble"] is None


def test_without_the_model_the_world_is_silent_and_says_so(made):
    w, clock, model = made()
    model.off = True
    live(w, clock)
    assert len(w.calls()) == 6
    w.owner_say("Є хто?")
    w.step()
    assert w.room()[-1]["mine"] and w.state()["trouble"]["why"] == "model"
    model.off = False
    w.owner_say("А тепер?")
    w.step()
    assert not w.room()[-1]["mine"] and w.state()["trouble"] is None


def test_she_does_not_talk_without_a_pause(made):
    w, clock, _ = made(seed=5, happenings_per_day=[3])
    live(w, clock, 48)
    hers = [r["t"] for r in w.store.rows("SELECT t FROM room WHERE who = 'myroslava' ORDER BY t")]
    assert len(hers) > 10 and min(b - a for a, b in zip(hers, hers[1:])) >= 20 * 60


def test_the_model_is_told_nothing_about_the_owner_but_his_neighbourhood(made):
    w, clock, model = made()
    w.owner_say("Добрий вечір")
    live(w, clock)
    everything = " ".join(s + p for _, s, p in model.asked)
    for word in ("Vitalii", "ichland", "Віталій", "штучний інтелект", "модель"):
        assert word not in everything
    w.settings["owner"]["name"] = "Орко"
    assert "Його звати Орко." in w._person(HERS)


def test_on_a_visit_one_hears_more_than_by_wire(made):
    w, clock, model = made(happenings_per_day=[0], begins_hours_ago=1)
    w.store.run("DELETE FROM due")
    w.owner_arrives("akademiia")
    w.owner_arrives("akademiia")
    live(w, clock)
    there = w.place("akademiia")
    assert [r["who"] for r in there["talk"]] == ["Уляна"] and there["here"] and not there["talking"]
    w.owner_say("Що за помилка в книзі?", "akademiia")
    assert w.place("akademiia")["talking"] and not w.state()["talking"]
    w.step()
    assert len(w.place("akademiia")["talk"]) == 3
    assert "Помилка в книзі 2051 року" in model.asked[-1][2] and "Сусід: Що за помилка" in model.asked[-1][2]
    assert not [r for r in w.room() if "помилка" in r["text"]], "what is said there is not heard at home"
    assert "Сусід пішов із дому до Академії." in w._knows(HERS, clock.t, w.line.home)


def test_nobody_answers_where_nobody_is(made):
    w, clock, _ = made(happenings_per_day=[0], begins_hours_ago=1)
    w._set_away("zenia", "brovarnia", clock.t + HOUR)
    w.owner_arrives("opera")
    assert w.owner_say("Зеню!", "opera") is None and not w.place("opera")["here"]


# ---- the model's answer, the page ----

def test_an_answer_is_checked():
    assert checked({"say": " Так. "}, TALK) == {"say": "Так.", "call_to": "", "call_text": ""}
    with pytest.raises(ValueError, match="what"):
        checked({"title": "x", "state": "y", "worth": 1}, HAPPENING)
    with pytest.raises(ValueError, match="worth"):
        checked({"what": "x", "title": "x", "state": "y", "worth": True}, HAPPENING)


@pytest.fixture
def page(made):
    w, clock, model = made(begins_hours_ago=1)
    server = serve(w, 0)
    Thread(target=server.serve_forever, daemon=True).start()
    port = server.server_address[1]

    def ask(path, body=None, **headers):
        data = None if body is None else json.dumps(body).encode()
        r = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data=data,
                                   headers={"Content-Type": "application/json", **headers})
        try:
            with urllib.request.urlopen(r, timeout=5) as answer:
                return answer.status, answer.read()
        except urllib.error.HTTPError as e:
            return e.code, e.read()
    yield w, ask
    server.shutdown()
    server.server_close()


def test_the_page(page):
    w, ask = page
    assert ask("/")[0] == 200
    status, calls = ask("/api/calls")
    assert status == 200 and json.loads(calls)[0]["name"] == "Грибниця"
    assert ask("/api/say", {"text": "Привіт"})[0] == 200 and w.room()[-1]["text"] == "Привіт"
    assert ask("/api/call", {"to": "opera", "text": "Привіт"})[0] == 200 and w.calls()[-1]["to_name"] == "Опера"


def test_the_page_is_for_this_machine_and_itself_only(page):
    w, ask = page
    before = len(w.room())
    assert ask("/api/say", {"text": "x"}, Origin="https://example.org")[0] == 403
    assert ask("/api/room", Host="example.org")[0] == 403
    assert ask("/api/say", {"text": "x"}, **{"Content-Type": "text/plain"})[0] == 403
    assert ask("/api/say", {"text": "x", "place": "kyiv"})[0] == 400 and ask("/api/place?id=kyiv")[0] == 404
    assert ask("/api/say", [1])[0] == 400
    assert ask("/api/say", {"text": "  "})[0] == 400
    assert ask("/api/say", {"text": "x" * 20000})[0] == 413
    assert ask("/../world.toml")[0] == 404 and ask("/%2e%2e/world.toml")[0] == 404
    assert len(w.room()) == before


def test_the_key_is_read_without_its_comment(tmp_path, monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    s = config.load()
    env = tmp_path / ".env"
    s["model"]["key_file"] = str(env)
    for text, key in (("A=1\nGEMINI_API_KEY=abc   # which\n", "abc"), ('export GEMINI_API_KEY="a b"\n', "a b"),
                      ("GEMINI_API_KEY=\n", None), ("OTHER=1\n", None)):
        env.write_text(text)
        assert config.read_key(s) == key
    assert ME == "owner"


def test_whatever_is_said_on_the_walk_is_recorded(page):
    _, ask = page
    checked_ = subprocess.run([sys.executable, str(config.ROOT / "tools" / "make_speech.py"), "--check"], capture_output=True, text=True, check=False)
    assert checked_.returncode == 0, checked_.stdout
    status, index = ask("/walk/assets/speech/index.json")
    said, street = json.loads(index), json.loads((config.ROOT / "data" / "street.json").read_text(encoding="utf-8"))
    assert status == 200 and said.keys() == street["people"].keys()
    assert all("\u0301" not in line["text"] for person in said.values() for line in person["lines"])
    status, sound = ask("/walk/assets/speech/" + said["opera_0"]["lines"][0]["file"])
    assert status == 200 and len(sound) > 5000
