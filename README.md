# World of Poltva

A world in the tunnels under Lviv that goes on by itself. You live with Myroslava in Сухий Брід. In nine settlements along the river somebody sits at the telephone and tells what happens there, and you can walk to all of them. What it is and why: [specification/Concept.md](specification/Concept.md).

## Start

```
tools/autostart.sh on        # macOS starts the world at login, and again after a crash
tools/autostart.sh restart   # after a change of world.toml or of the program
tools/autostart.sh status    # is it running, and the end of the log
tools/autostart.sh off       # stops it; what it holds stays in state/
```

Then open http://127.0.0.1:8065. The page is only for this computer.

Without the autostart, `uv run python -m world` starts the world in the terminal, and `Ctrl+C` stops it. `--state FILE --port N` starts a second one beside it, to try things.

The autostart is `~/Library/LaunchAgents/local.poltva-world.plist`, and the log is `state/world.log`. While the Mac sleeps, the world stands still. Afterwards it lives through what it has missed, at most 24 hours. Without a network it waits and then catches up. To begin a new world, switch the autostart off, move `state/` away, and switch it on again.

It needs the Gemini key of matrix-agora and the ElevenLabs key of lumi, which it reads from the files named in `world.toml` at the start. Without the first the pages open and the world stands still. Without the second the calls can only be read.

## The two pages

| Page | What it is |
| --- | --- |
| `/` | The room: the recorded calls, the line with its stations, and the chat with Myroslava |
| `/walk/` | The tunnels from the inside: 15 kilometres, the nine settlements, eight places where nobody lives, and 58 finds on the long ways between them. Made for a computer with keyboard and mouse |

The round button on a call plays it, with the noise of the line. A mark in the text stands for a word that the line has swallowed, and it is missing in the sound too. «Нові дзвінки вголос» rings when a new call comes in and plays it at once, as long as the page is open.

In the tunnels:

| Key | What it does |
| --- | --- |
| `W A S D`, arrows | Walk. Stairs are climbed by walking |
| `Shift` | Walk faster |
| `E` | Speak to whoever is near, read boards and books, turn or strike what can be turned or struck |
| `F` or `L` | The lamp in the left hand. A full charge lasts four minutes, the last 40 seconds get weaker, and then it is out. Without it the tunnels are black: light comes only from the settlements, from lamps, and by day through the gratings |
| `R`, held | Turns the crank of the lamp: a second gives eight seconds of light |
| `Space` | Into the water or out of it. Walking on at the edge of the quay does the same |
| `M` | The map of all the tunnels: the wheel zooms, dragging moves. The small one in the corner shows what lies round you |
| `Esc` | Frees the mouse, closes the map |

One begins in Сухий Брід, in another place, or where one stood last. The maps show a labyrinth only where one has walked, and a find only when one has been there; the browser remembers both.

**The water.** Where it is shallow one wades. Where it is deep one swims, for four and a half seconds. After that one goes under, and three and a half seconds later one is pulled out in Сухий Брід. The level is the one of the world when the page is opened.

**The people.** With the nine who sit at the telephones one can really talk: the model answers. They sleep at night, and some are now and then away. Everybody else in the settlements says something when one comes near, and more with `E`. These lines are written in `data/street.json` and recorded once.

## Settings

`world.toml`, read at the start.

| Setting | Meaning |
| --- | --- |
| `model.name` | The model for what happens and what is planned |
| `model.voice` | The model for everything people say, also on the telephone. Empty: the same one |
| `voice.model` | The ElevenLabs model that speaks the calls. A call is spoken when you listen to it for the first time, and then kept in `state/world.calls/` |
| `voice.noise` | How bad the line is: 1 as designed, 0 the best an old telephone can do |
| `owner.name` | How people call you. Empty: they say «сусід». A name is sent to the model |
| `world.*`, `water.*` | How much happens, how often the wire tears, the levels of the water |

## What leaves the computer

1. **Google Gemini** gets the description of the world, its latest events, and what you write to people or say on the telephone.
2. **ElevenLabs** gets the text of a call when you listen to it, never your own calls and never the chat. `tools/make_speech.py` sends it the lines of `data/street.json`.
3. **Open-Meteo** gets the coordinates of Lviv, for the rain. No key and no name.

## How it is made

| Part | What it does |
| --- | --- |
| `world/engine.py` | The clock of the world: a list of what is due, one thing after another |
| `world/line.py`, `water.py` | The wire with its breaks and lost words; the level from the rain |
| `world/phone.py`, `voice.py` | The sound of a bad line; the calls spoken once and kept. Who has which voice is in `data/voices.json` |
| `world/prompts.py`, `model.py` | What the model is asked, and the check of what it answers |
| `world/store.py` | The journal, SQLite in `state/`. Nobody in the world can read what really happened, and the page does not show it |
| `world/server.py` | The pages and their interface, only on 127.0.0.1 |
| `web/walk/plan.js`, `river.js`, `tunnel.js`, `forks.js` | Where everything lies, the real course of the river and its streams, the walls and the junctions |
| `web/walk/hall.js`, `middle.js`, `upper.js`, `lower.js`, `ruins.js` | The settlements, and the places where nobody lives |
| `web/walk/bunkers.js`, `water.js`, `odd.js`, `findtexts.js` | The finds: shelters and the labyrinth, collectors and sluices, everything else, and what is written there |
| `web/walk/torrents.js`, `torrenttexts.js`, `cascade.js` | The five great streams, what is written there, and the falling water, foam and spray they are made of |
| `web/walk/deepA.js`, `deepB.js`, `deeptextsA.js`, `deeptextsB.js` | The labyrinths behind the walls of five settlements, their machine rooms, and what is written there |
| `web/walk/noise.js` | What is heard of the people in each settlement, by day and by night |
| `web/walk/kit.js`, `parts.js`, `things.js`, `dress.js`, `people.js`, `texts.js` | What they are put together from, the people, and what can be read |
| `web/walk/surfaces.js` | The surfaces of the game, written again for the browser |
| `web/walk/walk.js`, `world.js`, `sound.js` | Walking, light, talk; what is built while one comes near; sound |
| `web/walk/lamp.js`, `wade.js`, `chart.js`, `street.js` | The lamp, wading and swimming, the two maps, what the people say in passing |
| `data/street.json` | The lines of the people one meets, and who says them with which voice |

```
uv run pytest -q                  # the tests, with a scripted model and voice, no key needed
python3 tools/draw_map.py         # the map again
python3 tools/make_speech.py      # records the lines of data/street.json that are new or have changed
python3 tools/make_walk.py        # models, textures and sounds again from ../poltva, and the route from the channels
```

## Where things come from

Models, textures and sounds in `web/walk/assets/` are copied from the game Poltva by `tools/make_walk.py`; change them there, not here. `web/walk/vendor/` is three.js 0.188 (MIT, licence beside it). The channels are © OpenStreetMap contributors, Open Database License.

The voices in `web/walk/assets/speech/` were made with ElevenLabs on a paid plan, from voices designed after written descriptions. No real person was recorded or imitated.

## Licence

[MIT](LICENSE), also for the models, textures and sounds in `web/walk/assets/` that come from the game Poltva. The licence of this repository does not reach the rest of that game. Two things here keep their own licence:

- `data/channels.json` and `web/walk/assets/route.json` are derived from OpenStreetMap and stay under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The map in `map/` is drawn from them; whoever passes it on keeps the line «© OpenStreetMap contributors» on it.
- `web/walk/vendor/` is three.js, MIT, © three.js authors, see [THREE-LICENSE](web/walk/vendor/THREE-LICENSE).
