# World of Poltva: concept

Dec 27, 2026

A world in the tunnels under Lviv that goes on by itself. Agents live there, work, walk from place to place and meet. Their settlements are joined by a telephone wire. The owner lives in one of these places together with Myroslava: the telephone at home brings news from the others, and now and then they go somewhere and hear the rest from the people there.

It is a place to live in, like [Agora House](../../agora-house/README.md). It is no game: there are no quests, no plot, no points and no end. The game [Poltva](../../poltva/specification/Vision.md) is one story that happened in this world, in one of its settlements.

The owner accepted this concept on Dec 27, 2026, and added the wire between the settlements, first as a telegraph and on the same day as a telephone. All settlements are built, see [Order of work](#order-of-work). Names of places and people are in Ukrainian, as they are said in the world.

![Map of the world](../map/world_map.png)

## How it works

1. **The world runs all the time**, also when nobody looks. Its clock is the owner's clock, 65 years ahead: on December 27, 2026, it is December 27, 2091, at the same hour.
2. **Every agent is somewhere.** They have a home, a trade and habits, plan their day in the morning, and then really go: a way takes as long as it is on the map. Along the river it is about three hours from Dry Ford to Old Mills.
3. **Settlements talk by telephone.** A wire hangs along the tunnels and joins all stations. What is said at one is heard at once at every other.
4. **A call is short, a visit tells the rest.** On the telephone one learns that the landing is gone. How it happened, who is to blame and what people really think of it one hears only from somebody in person.
5. **The owner is himself**, a neighbour among neighbours. Nobody waits for him with a task. If he does nothing, life goes on without him.

## Home

Home is **Сухий Брід (Dry Ford)**. It lies in the middle of the river, so news from both ends passes through it, and its hall, its people and its water already exist as models.

**Myroslava** lives there too, as an agent. For now life is kept to this one settlement: she stays at home, and what she knows of the rest she knows from the telephone and from guests. She writes to the owner about her day, the household, her own stories, and what has been said on the line.

**The telephone** hangs in the room. A recorder beside it keeps every call, so whoever was asleep can hear it later. The owner hears and reads every call himself, and sees who called and which story it belongs to. He can call too, one settlement or all.

## The telephone

1. **One wire, one line.** All stations hang on it, as on the old railway lines. A call is meant for somebody, but everybody who lifts the receiver can hear it. So there are no secrets on the wire, and people know that.
2. **Said once, in plain speech.** Nobody talks long on a bad line: who, what has happened, how it ended. Each of the nine has a voice of their own.
3. **Somebody has to be at the telephone.** At night and at work a station may not answer. The recorder keeps what has come in.
4. **The wire can break.** Water, a fallen brick or somebody's hand is enough. Then every settlement beyond the break is silent, and nobody knows why until somebody has walked along the wire and found the place.
5. **The line is bad.** It hums and crackles, the voice fades, and the further the station, the worse. The current comes from the water wheels: at low water it is weak, and whole words get lost, in the sound and in the text.

## The map is drawn while one walks

The channels are the real ones: the Poltva and its streams under Lviv, with their true course and length from OpenStreetMap. The settlements are invented. The map is flat, one level.

A place has three degrees of detail, and gets the next one only when it is needed:

| Degree | What exists | When it comes |
| --- | --- | --- |
| **Name** | One sentence, as on the map now | From the beginning |
| **Card** | What it looks like, who lives there, what has happened there. What agents have once seen and told stays true | When agents begin to go there |
| **Tunnels to walk in** | Models, light, water, sound | When the owner wants to go there |

The dotted channels have no places yet. Somebody may go there one day and come back with a new name.

| Place | One sentence |
| --- | --- |
| **Перша Вода** | Springs with the cleanest water of the river |
| **Залізна Вода** | Smiths, and water red with iron |
| **Грибниця** | Warm side tunnels with mushroom beds, and a healer |
| **Академія** | People who have measured the water every day for sixty years |
| **Острів** | An old chapel, where nobody lives |
| **Сухий Брід** | Home |
| **Опера** | A theatre on the widest embankment |
| **Дубова Стеля** | A stretch under old oak planks |
| **Броварня** | Beer from mushrooms and bread crusts |
| **Перевіз** | Boats and the post |
| **Старі Млини** | Water wheels, and houses that have stood empty since the flood |
| **Нижні Млини** | The lower part of the Mills, under water since the flood of 2090 |
| **Горобина** | A school shelter of 2028, left in 2062 when the water turned bitter |
| **Стара Гута** | A glassworks, cold since the sand ran out in 2074 |
| **Рогатка** | A toll bar, where a match was the price of the way, until the vault fell in 2077 |
| **Рудий Ключ** | The first forge of the smiths, with the first nail on the wall |
| **Край** | The tunnels end, and nobody goes further |

Every settlement has the work place of its trade, homes on wooden tiers that one can climb, and a history. The places where nobody lives have one too. It stands in the card of the place in `canon/places/`, so the people tell the same as what one reads there on boards and in books. Whoever sits at a telephone also knows the empty places beside their settlement. Behind a door in the wall of five of them, Залізна Вода, Академія, Опера, Броварня and Старі Млини, lies a labyrinth of dark passages with machine rooms and workshops. Marks on the corners show the way out.

On the long ways between them stand 58 finds, one about every 200 metres: military shelters, five places where a great stream breaks in and is heard eighty metres off, collectors, sluices, a labyrinth of narrow tunnels, and things that nobody can explain, such as a telephone without a line that rings once when somebody comes in. Each has something to read. None is a task, and nothing is ever explained. Those that people know are on the map, the strangest are not. `data/world.json` holds them all, and the people of a station know the seven nearest.

## The first residents

There are nine, one at the telephone of each station. The recorded calls are what these nine say.

| Who | Lives | Goes | Is like |
| --- | --- | --- | --- |
| **Параска Криниця**, keeper of the springs | Перша Вода | Nowhere | Sparing with words, notices tracks, smells and changed sounds |
| **Гордій Окалина**, smith | Залізна Вода | Seldom, to the Academy | Loud, proud of his work, half deaf from the hammer |
| **Настя Глива**, healer | Грибниця | Now and then, to the Academy or Залізна Вода | Gentle, a little strange, talks to her mushroom beds |
| **Уляна Риска**, who measures the water | Академія | To Dry Ford about once a week | Exact, impatient, corrects others |
| **Мирослава** | Сухий Брід | Stays at home for now | Young, sarcastic, afraid of deep water |
| **Зеня Соловій**, singer | Опера | To Dry Ford every second day, it is ten minutes away | Mocking, curious, knows everybody |
| **Тадзьо Пінка**, brewer | Броварня | Seldom. The others come to him | Jolly, talkative, exaggerates |
| **Юзьо Весло**, ferryman | Перевіз | Along the river by boat | Few words, dry jokes. Carries goods and letters |
| **Лукія Жорно**, elder | Старі Млини | Nowhere | Tired, just, remembers everything |

The places where nobody lives have no station. The others appear as people who are talked about: the neighbours in Dry Ford, the children of the Academy, the players of the Opera.

## Events

Things happen in the world, at one place and at one time. Whoever is there sees it, and decides whether it is worth a call.

| Kind | How often | For example |
| --- | --- | --- |
| **Everyday** | Every day, everywhere | Somebody has quarrelled, a net is torn, the soup is burnt, a cat has turned up |
| **Water** | With the weather | It rises after rain, boats stay at the landing, lamps burn brighter; it falls, and the bed gives something back |
| **Work** | A few times a week | A wheel stands still, the wire is torn, coal runs out, a new passage is dug |
| **People** | A few times a month | Birth, wedding, illness, death, somebody moves, somebody is gone and comes back |
| **Holidays** | By the calendar | New Year, carols, a first night at the Opera, a market at the Ferry, the anniversary of the great flood |
| **Strange things** | Seldom | Rings on black water, a light behind a grating, a voice in a pipe, a bottle with a letter |

Four rules:

1. **Events have consequences.** Without coal there are no nails, without nails no new landing, and without the landing the post is late.
2. **They stay.** What is broken is broken until somebody repairs it. Who is born grows up.
3. **They are not tasks.** The owner can help, watch or never hear of it.
4. **Great things are rare**, one in a month or two for the whole river, so that they are remembered.

The level of the water follows the real rain in Lviv: if it pours above today, it rises below.

### What is going on at the start

| Where | What has happened | Heard at home |
| --- | --- | --- |
| Перевіз | The water has carried the landing away. A new one is waiting for nails from Залізна Вода | «Причал уночі знесло. Човни цілі. Гордію, треба двісті цвяхів.» |
| Залізна Вода | The forge stands still, they have run out of coal | «Юзю, це Гордій! Вугілля нема! Цвяхів поки не буде!» |
| Опера | The players of the nativity play walk up the river, from settlement to settlement | «Вертеп вийшов угору річкою. Грійте юшку!» |
| Броварня | The barrel for New Year has gone sour, or it has not. There are two parties | «Бочка не скисла, чуєте? Не слухайте нікого, крім мене!» |
| Старі Млини | One more wheel turns, the first since the flood | «Третє колесо пішло. Крутиться рівно.» |
| Грибниця | A girl was born, and the parents cannot agree on a name | «Дівчинка здорова, і мати теж. Імені ще нема, сперечаються.» |
| Академія | Uliana has found a mistake in a ledger forty years old, and nobody wants to hear of it | Nothing. She will tell it to whoever comes |
| Перша Вода | Somebody has been at the upper grating at night, and left wet footprints | Nothing. The station has been silent for two days, and nobody knows why |

## What it is made of

It is a small program of its own, in Python, with its own journal. The agents speak through Gemini, like Ada and Bruno in [matrix-agora](../../matrix-agora/README.md), with the key from that project. Their voices on the telephone come from ElevenLabs. Three things carry it:

1. **Places and ways.** The code knows who is where and who is on the way, and computes it without a model.
2. **The telephone.** One line with its stations, who is at which telephone, where the wire is torn, and what each station has heard.
3. **Meetings.** Two who are in the same place can talk, and tell more than was said on the line. The model is asked for talks and calls, not for every step, so the costs stay in proportion to what is said.

What really happened stands in a journal of the world that no agent can read.

## Order of work

| Step | What there is then | State |
| --- | --- | --- |
| 1 | The room with the wire, without 3D: nine operators live and tell what happens, the owner talks with Myroslava and calls the others himself | Built Dec 27, 2026, first with a telegraph, then with a telephone whose calls can be heard |
| 2 | Home in 3D: the owner walks through the hall of Dry Ford and talks with Myroslava | Built Dec 27, 2026, with its three tiers |
| 3 | The way out to both neighbours: the Opera, 343 metres down the river, and the Academy, 782 metres up, past the Island. Зеня and Уляна can be spoken to there | Built Dec 27, 2026 |
| 4 | All other settlements, and the places where nobody lives | Built Dec 27, 2026 |
| 5 | Something to come upon on the long ways between them: old military bunkers, collectors, sluices, a labyrinth | Built Dec 27, 2026: 53 finds, and 5 more in step 6 |
| 6 | A walk one can get lost and drown in: a map, a lamp that runs out, darkness without it, water to wade and swim in, five places where the river breaks out with a roar, settlements that can be heard, people who say something in passing, and labyrinths of old passages with machine rooms behind the walls of five settlements | Built Dec 27, 2026 |

## Decisions

Made by the owner on Dec 27, 2026:

1. **Home is Dry Ford.**
2. **The owner does not see what really happened**, only what has reached him.
3. **The water follows the real rain in Lviv.**
4. **Settlements talk by telephone, over a wire.** It was a telegraph at first. Nobody is shown moving on the map.
5. **The calls can be heard**, spoken, with the interference of a bad telephone line. They tell what has happened at the operators' places.
6. **Home stays Dry Ford.** The owner and Myroslava live there and learn of the rest by wire, or by walking there.
7. **Myroslava writes to the owner** about her life, her household, her stories, and what was said on the telephone.
8. **All settlements are drawn**, and the abandoned places too. Each has tiers to live on, production by its trade, and a history.
9. **The long ways hold something mysterious**: abandoned military bunkers, collectors, sluices, a labyrinth.
10. **The model is Gemini**, as with Ada and Bruno. There is no limit on requests or on voices.
11. **The dark is real.** The lamp of the game goes out when it is not wound, and then there is no light but that of the settlements and of the gratings. By day light falls in only where an opening to the street is drawn.
12. **The water can be entered.** Whoever swims longer than a few seconds goes under and wakes up in Dry Ford. Nothing else is lost by it.
13. **People in the settlements speak when one comes near.** Their lines are written and recorded beforehand. Only the operators and Myroslava are agents.

## Sources

- **Course and names of the channels:** © OpenStreetMap contributors, [Open Database License](https://www.openstreetmap.org/copyright). `data/channels.json` is derived from it and stays under the same licence.
- **History of the river:** [Wikipedia, Полтва](https://uk.wikipedia.org/wiki/Полтва_(річка)): Pasika and Soroka meet under the former Academic street, an island with a chapel stood where Mickiewicz square is, oak planks covered the channel at Rizni square in 1890.
- **The tunnels today:** [Radio Svoboda, 2021](https://www.radiosvoboda.org/a/pidzemna-richka-poltva-lʹviv/31496316.html): the embankment below the Opera is the widest.

## Files

| File | What it holds |
| --- | --- |
| `data/channels.json` | The real channels in metres from Mickiewicz square, made by `tools/import_channels.py` |
| `data/world.json` | Places, state of the ways, the wire, labels of the map |
| `data/stations.json`, `voices.json`, `opening.json`, `sparks.json`, `calendar.json` | Stations, operators and wire; their voices; the stories open at the start; what can happen; holidays |
| `data/street.json` | What the other people in the settlements say in passing, and with which voice |
| `canon/` | What is true of the world, its places and its people, in Ukrainian. The agents are told this |
| `world/`, `web/` | The program and its pages, see [README.md](../README.md) |
| `map/world_map.svg`, `.png` | The map, drawn from both by `python3 tools/draw_map.py` |
