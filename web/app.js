// The room with the telephone: the calls the recorder has kept, the talk with Myroslava, and the line with its stations.

const $ = (id) => document.getElementById(id);
const MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня",
  "листопада", "грудня"];
// where each station hangs on the wire, in the units of the picture
const SCHEME = {
  persha_voda: [20, 24], zalizna_voda: [48, 70], hrybnytsia: [76, 116], akademiia: [20, 172], sukhyi_brid: [20, 218],
  opera: [20, 264], brovarnia: [48, 310], pereviz: [20, 356], stari_mlyny: [20, 402],
};
const WIRES = [["persha_voda", "M20 24V172"], ["zalizna_voda", "M48 70V116"], ["hrybnytsia", "M76 116H48"],
  ["hrybnytsia zalizna_voda", "M48 116V144L20 172"], ["akademiia", "M20 172V218"], ["opera", "M20 218V264"],
  ["brovarnia pereviz", "M20 264V310"], ["brovarnia", "M20 310H48"], ["pereviz", "M20 310V356"],
  ["stari_mlyny", "M20 356V402"]];

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lists = { calls: new Map(), room: new Map() };
let state = null, years = 65, story = null, first = true, to = "all";

// ---- small helpers ----

function make(tag, name, text) {
  const e = document.createElement(tag);
  if (name) e.className = name;
  if (text != null) e.textContent = text;
  return e;
}
const svg = (tag, set) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(set)) e.setAttribute(k, v);
  return e;
};
const two = (n) => String(n).padStart(2, "0");
const time = (t) => { const d = new Date(t * 1000); return `${two(d.getHours())}:${two(d.getMinutes())}`; };
const day = (t) => { const d = new Date(t * 1000); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const year = (t) => new Date(t * 1000).getFullYear() + years;
const inOrder = (map) => [...map.values()].sort((a, b) => a.t - b.t || a.id - b.id);
const atEnd = (box) => box.scrollHeight - box.scrollTop - box.clientHeight < 90;
const stored = (key, value) => {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch { return null; }
};

async function ask(path, body) {
  const r = await fetch(path, body && { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body) });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

// ---- the sound of the calls ----

const BARS = 96, KEPT = 12, RINGS_FOR = 600;  // a call older than this many seconds is not rung any more
const sounds = new Map();  // call -> its recording, the last few
const waiting = [];        // new calls that are still to be heard aloud
let audio = null, aloud = stored("aloud") === "yes", ringing = false;
const player = { id: null, source: null, from: 0, began: 0 };

const awake = () => { audio ??= new AudioContext(); return audio.resume(); };

function showAloud() {
  $("aloud").setAttribute("aria-pressed", aloud);
  $("aloud").textContent = aloud ? "Нові дзвінки вголос: так" : "Нові дзвінки вголос: ні";
}
$("aloud").onclick = async () => {
  aloud = !aloud; stored("aloud", aloud ? "yes" : "no"); showAloud();
  await awake();
  if (aloud) bell(0.5); else waiting.length = 0;
};
// a browser lets a page make sounds only after the first click on it
addEventListener("pointerdown", () => { if (aloud) awake(); }, { once: true });
showAloud();

/** The bell of the telephone: a hammer between two cups, twenty strokes a second. */
function bell(seconds) {
  const t = audio.currentTime + 0.02, out = audio.createGain();
  out.gain.value = 0.16; out.connect(audio.destination);
  for (let n = 0; n < seconds * 20; n++) {
    const at = t + n / 20;
    for (const [k, part] of [1, 2.76, 5.4].entries()) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = (n % 2 ? 1120 : 940) * part;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.3 / (k + 1), at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0002, at + 0.55 / (k + 1));
      o.connect(g).connect(out); o.start(at); o.stop(at + 0.6 / (k + 1));
    }
  }
  return new Promise((done) => setTimeout(done, seconds * 1000 + 450));
}

/** The recording of a call, with the loudness of each of its parts for the picture. */
async function recording(id) {
  if (sounds.has(id)) return sounds.get(id);
  const r = await fetch(`/api/listen?id=${id}`);
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? "model");
  const buffer = await audio.decodeAudioData(await r.arrayBuffer());
  const data = buffer.getChannelData(0), step = Math.floor(data.length / BARS), loud = [];
  for (let n = 0; n < BARS; n++) {
    let sum = 0;
    for (let k = n * step; k < (n + 1) * step; k += 4) sum += data[k] * data[k];
    loud.push(Math.sqrt(sum / (step / 4)));
  }
  const top = Math.max(...loud, 0.001), got = { buffer, loud: loud.map((x) => x / top) };
  sounds.set(id, got);
  for (const old of sounds.keys()) if (sounds.size > KEPT && old !== player.id && old !== id) sounds.delete(old);
  return got;
}

const place = () => (player.source ? player.from + audio.currentTime - player.began : player.from);

function halt(keep = 0) {
  const { source, id } = player;
  if (source) { source.onended = null; source.stop(); }
  Object.assign(player, { source: null, from: keep });
  if (id != null) dress(id, "still");
}

async function play(id, from = 0) {
  halt();
  player.id = id;
  dress(id, "loading");
  let got;
  try { await awake(); got = await recording(id); } catch (e) {
    if (player.id === id) dress(id, "still", e.message);
    return false;
  }
  if (player.id !== id) return false;  // another one was chosen while this one was on its way
  const source = audio.createBufferSource();
  source.buffer = got.buffer; source.connect(audio.destination);
  Object.assign(player, { source, from, began: audio.currentTime });
  source.start(0, from);
  dress(id, "playing");
  return new Promise((done) => {
    source.onended = () => { halt(); done(true); };
    const run = () => {
      if (player.source !== source) return done(false);
      drawWave(id); requestAnimationFrame(run);
    };
    run();
  });
}

function press(id) {
  waiting.length = 0;
  if (player.id === id && player.source) halt(place());
  else play(id, player.id === id ? player.from : 0);
}

async function ringNew() {
  if (ringing) return;
  ringing = true;
  while (waiting.length && aloud) {
    if (player.source) { await new Promise((r) => setTimeout(r, 400)); continue; }
    const id = waiting.shift();
    if (audio?.state !== "running") continue;  // nobody has clicked on the page yet, so it may not sound
    await bell(1.3);
    if (aloud && !player.source) await play(id);
  }
  ringing = false;
}

const WHY = { none: "Нема ключа голосів, тож дзвінок можна лише прочитати.",
  model: "Запис не відкрився. Спробуй ще раз." };

function dress(id, how, error) {
  const li = $(`c${id}`), button = li?.querySelector(".play");
  if (!button) return;
  li.dataset.sound = how;
  button.setAttribute("aria-label", how === "playing" ? "Спинити" : how === "loading" ? "З'єднання…" : "Слухати дзвінок");
  li.querySelector(".fault").textContent = error ? WHY[error] ?? WHY.model : "";
  drawWave(id);
}

const minutes = (s) => `${Math.floor(s / 60)}:${two(Math.floor(s % 60))}`;

function drawWave(id) {
  const li = $(`c${id}`), canvas = li?.querySelector("canvas");
  if (!canvas || !canvas.clientWidth) return;
  const wide = canvas.clientWidth, high = canvas.clientHeight, scale = devicePixelRatio || 1, got = sounds.get(id);
  if (canvas.width !== Math.round(wide * scale)) { canvas.width = Math.round(wide * scale); canvas.height = Math.round(high * scale); }
  const c = canvas.getContext("2d"), css = getComputedStyle(li);
  c.setTransform(scale, 0, 0, scale, 0, 0); c.clearRect(0, 0, wide, high);
  const said = css.getPropertyValue("--said"), unsaid = css.getPropertyValue("--unsaid");
  const now = player.id === id && got ? place() / got.buffer.duration : 0, step = wide / BARS;
  for (let n = 0; n < BARS; n++) {
    const h = got ? Math.max(2, got.loud[n] * (high - 4)) : 2;
    c.fillStyle = n / BARS < now ? said : unsaid;
    c.fillRect(n * step, (high - h) / 2, Math.max(1.5, step - 1.6), h);
  }
  li.querySelector(".length").textContent = !got ? "" : now ? `${minutes(place())} / ${minutes(got.buffer.duration)}`
    : minutes(got.buffer.duration);
}
addEventListener("resize", () => { for (const id of lists.calls.keys()) drawWave(id); });

// ---- the calls ----

const heardHow = (noise) => (noise < 0.3 ? "чути добре" : noise < 0.5 ? "чути погано" : "ледве чути");

/** What was heard, with a mark for each word that the line has swallowed. */
function fillText(p, text) {
  for (const [n, part] of text.split(/(?<=^|\s)…(?=\s|$)/u).entries()) {
    if (n) {
      const gap = make("i", "lost");
      gap.title = "Слово загубилося на лінії"; gap.append(make("span", "away", "нерозбірливо"));
      p.append(gap);
    }
    p.append(part);
  }
}

function record(w) {
  const li = make("li", `record${w.mine ? " mine" : ""}`);
  li.id = `c${w.id}`; li.dataset.sound = "still";
  const head = make("div", "head"), left = make("div"), meta = make("div", "meta");
  left.append(make("div", "from", w.name), make("div", "who", w.mine ? "твій дзвінок" : w.who));
  meta.append(make("div", "", `${day(w.t)} ${year(w.t)}, ${time(w.t)}`), make("div", "", `Кому: ${w.to_name}`),
    make("div", "", w.mine ? `№ ${w.id}` : `№ ${w.id}, ${heardHow(w.noise)}`));
  head.append(left, meta);
  li.append(head);
  if (!w.mine) {
    const row = make("div", "player"), button = make("button", "play"), wave = make("canvas"), length = make("span", "length");
    button.type = "button"; button.setAttribute("aria-label", "Слухати дзвінок"); button.append(make("span"));
    button.onclick = () => press(w.id);
    wave.setAttribute("aria-hidden", "true");
    wave.onclick = (e) => {
      waiting.length = 0;
      play(w.id, sounds.has(w.id) ? e.offsetX / wave.clientWidth * sounds.get(w.id).buffer.duration : 0);
    };
    row.append(button, wave, length);
    const fault = make("p", "fault"); fault.setAttribute("role", "status");
    li.append(row, fault);
  }
  const before = w.reply_to && lists.calls.get(w.reply_to);
  if (before) li.append(make("p", "answer", `У відповідь на № ${before.id}, ${before.name}, ${time(before.t)}`));
  if (w.story) {
    const about = make("button", "story", `Про що: ${w.story}`);
    about.type = "button"; about.title = "Показати лише цю історію";
    about.onclick = () => choose(w.story);
    li.append(about);
  }
  const p = make("p", "text");
  fillText(p, w.text); li.append(p);
  if (silentNow(w)) li.append(make("p", "unheard", `${w.to_name} мовчить. Може, дріт урвався, і тебе там не почули.`));
  return li;
}
const silentNow = (w) => Boolean(w.mine && state?.stations.find((s) => s.id === w.to)?.silent);

const drawn = new Map();  // call -> its card and what the card depends on
function card(w) {
  const on = `${lists.calls.has(w.reply_to)} ${silentNow(w)}`, old = drawn.get(w.id);
  if (old?.on === on || (old && player.id === w.id)) return old.li;
  const li = record(w);
  drawn.set(w.id, { li, on });
  return li;
}

function drawCalls(fresh = []) {
  const box = $("calls-scroll"), follow = first || atEnd(box), from = box.scrollHeight - box.scrollTop;
  const shown = inOrder(lists.calls).filter((w) => !story || w.story === story);
  const list = [];
  let last = "";
  for (const w of shown) {
    if (day(w.t) !== last) list.push(make("li", "day", `${last = day(w.t)} ${year(w.t)}`));
    list.push(card(w));
  }
  $("records").replaceChildren(...list);
  for (const w of shown) drawWave(w.id);
  if (follow) box.scrollTop = box.scrollHeight;
  else if (fresh.length) $("calls-fresh").hidden = false;
  else box.scrollTop = box.scrollHeight - from;
  if (first) return;
  for (const w of fresh) {
    $(`c${w.id}`)?.classList.add("new");
    if (aloud && !w.mine && !state.voices && Date.now() / 1000 - w.t < RINGS_FOR) waiting.push(w.id);
  }
  ringNew();
}

function choose(name) {
  story = name;
  $("filter").hidden = !name;
  $("filter").firstElementChild.textContent = name ? `Лише історія «${name}»` : "";
  drawCalls();
  $("calls-scroll").scrollTop = $("calls-scroll").scrollHeight;
}
$("filter").lastElementChild.onclick = () => choose(null);
$("calls-fresh").onclick = () => { if (story) choose(null); $("calls-scroll").scrollTo({ top: 1e9, behavior: calm ? "auto" : "smooth" }); };
$("calls-scroll").onscroll = () => { if (atEnd($("calls-scroll"))) $("calls-fresh").hidden = true; };

// ---- the room ----

function drawRoom() {
  const box = $("room-scroll"), follow = first || atEnd(box), from = box.scrollHeight - box.scrollTop;
  const list = [];
  let last = "";
  for (const r of inOrder(lists.room)) {
    if (day(r.t) !== last) list.push(make("li", "day", last = day(r.t)));
    if (r.kind === "event") { list.push(make("li", "event", `${r.text} ${time(r.t)}`)); continue; }
    const li = make("li", r.mine ? "mine" : r.who === "Мирослава" ? "" : "guest");
    li.append(make("small", "", r.mine ? time(r.t) : `${r.who}, ${time(r.t)}`), make("p", "", r.text));
    if (r.about && lists.calls.has(r.about)) {
      const a = make("a", "", `Дзвінок № ${r.about}`);
      a.href = `#c${r.about}`;
      a.onclick = (e) => {
        e.preventDefault(); choose(null); view("calls"); $(`c${r.about}`)?.scrollIntoView({ block: "center" });
      };
      const small = make("small"); small.append(a); li.append(small);
    }
    list.push(li);
  }
  $("talk").replaceChildren(...list);
  $("talking").hidden = !state?.talking;
  if (follow) box.scrollTop = box.scrollHeight; else box.scrollTop = box.scrollHeight - from;
}

// ---- the line ----

function drawLine() {
  const silent = new Set(state.stations.filter((s) => s.silent).map((s) => s.id)), parts = [];
  for (const [beyond, d] of WIRES) {
    // a wire is drawn as dead when everything beyond it is silent
    parts.push(svg("path", { d, class: `wire${beyond.split(" ").every((s) => silent.has(s)) ? " cut" : ""}` }));
  }
  for (const s of state.stations) {
    const [x, y] = SCHEME[s.id], home = s.id === state.home;
    const g = svg("g", { class: `${s.silent ? "silent" : ""}${home ? " home" : ""}${s.id === to ? " chosen" : ""}` });
    const name = svg("text", { x: x + 15, y: y + 2 }), last = svg("text", { x: x + 15, y: y + 18, class: "last" });
    name.textContent = s.name;
    last.textContent = home ? "ми тут" : s.silent ? `мовчить${s.last ? ` від ${day(s.last)}` : ""}`
      : s.last ? `${s.short}, ${day(s.last)}, ${time(s.last)}` : s.short;
    g.append(svg("circle", { cx: x, cy: y, r: 7 }), name, last);
    if (!home) {
      g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", `Подзвонити: ${s.name}`);
      g.onclick = () => { address(s.id); view("calls"); $("call-text").focus(); };
      g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); g.onclick(); } };
    } else g.style.cursor = "default";
    parts.push(g);
  }
  $("scheme").replaceChildren(...parts);
}

function address(id) { to = id; $("to").value = id; if (state) drawLine(); }
$("to").onchange = () => address($("to").value);

// ---- the head ----

function drawHead() {
  const now = Date.now() / 1000, w = state.water;
  $("clock").textContent = `${day(now)} ${year(now)}, ${time(now)}`;
  $("water").textContent = `Вода ${w.cm} см, ${{ low: "мала", normal: "звичайна", high: "висока" }[w.state]}`
    + (w.rain ? ", нагорі дощ" : "");
  const why = state.trouble?.why, notice = $("notice");
  notice.textContent = why === "none" ? "Світ мовчить: нема ключа моделі. Дивись розділ [model] у world.toml."
    : why === "offline" ? "Нема мережі. Світ чекає і надолужить, коли вона з'явиться."
    : why === "model" ? "Модель не відповідає. Нових дзвінків поки не буде."
    : state.behind ? `Світ доживає пропущене: зараз там ${day(state.behind)}, ${time(state.behind)}.`
    : state.voices === "none" ? "Дзвінки можна лише читати: нема ключа голосів. Дивись розділ [voice] у world.toml."
    : "";
  notice.hidden = !notice.textContent;
  $("talking").hidden = !state.talking;
}

// ---- together ----

async function refresh() {
  const [s, calls, room] = await Promise.all([ask("/api/state"), ask("/api/calls"), ask("/api/room")]);
  const roomNew = room.some((r) => !lists.room.has(r.id)), fresh = calls.filter((w) => !lists.calls.has(w.id));
  const wasTalking = state?.talking, silence = state && JSON.stringify(state.stations.map((x) => x.silent));
  state = s; years = s.years;
  for (const w of calls) lists.calls.set(w.id, w);
  for (const r of room) lists.room.set(r.id, r);
  if (first) {
    $("to").replaceChildren(new Option("Усім", "all"), ...s.stations.filter((x) => x.id !== s.home)
      .map((x) => new Option(x.name, x.id)));
    $("calls-more").hidden = calls.length < 60; $("room-more").hidden = room.length < 60;
  }
  drawHead(); drawLine();
  if (first || fresh.length || silence !== JSON.stringify(s.stations.map((x) => x.silent))) drawCalls(fresh);
  if (first || roomNew || fresh.length || wasTalking !== s.talking) drawRoom();
  first = false;
}

let running = false, again = false;
async function update() {
  if (running) { again = true; return; }
  running = true;
  try {
    do { again = false; await refresh(); } while (again);
  } catch {
    $("notice").textContent = "Світ не запущено або зв'язок із ним урвався."; $("notice").hidden = false;
  } finally { running = false; }
}

async function older(name, draw) {
  const list = lists[name], got = await ask(`/api/${name}?before=${inOrder(list)[0].id}`);
  for (const x of got) list.set(x.id, x);
  $(`${name}-more`).hidden = got.length < 60;
  draw();
}
$("calls-more").onclick = () => older("calls", () => drawCalls());
$("room-more").onclick = () => older("room", drawRoom);

function form(id, field, send) {
  const area = $(field), button = $(id).querySelector("button");
  const fit = () => { area.style.height = "42px"; area.style.height = `${Math.min(150, area.scrollHeight + 2)}px`; };
  area.oninput = fit;
  area.onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $(id).requestSubmit(); } };
  $(id).onsubmit = async (e) => {
    e.preventDefault();
    const text = area.value.trim();
    if (!text || button.disabled) return;
    button.disabled = true;
    try { await send(text); area.value = ""; fit(); await update(); $(field === "say-text" ? "room-scroll" : "calls-scroll").scrollTop = 1e9; }
    catch { $("notice").textContent = "Не вдалося передати. Текст лишився в полі."; $("notice").hidden = false; }
    button.disabled = false; area.focus();
  };
}
form("ring", "call-text", (text) => ask("/api/call", { to, text }));
form("say", "say-text", (text) => ask("/api/say", { text }));

function view(name) {
  document.body.dataset.view = name;
  for (const b of document.querySelectorAll("nav button")) b.setAttribute("aria-current", b.dataset.show === name);
  const box = $(`${name}-scroll`);
  if (box && !box.dataset.seen && lists[name].size) { box.scrollTop = 1e9; box.dataset.seen = "yes"; }
}
for (const b of document.querySelectorAll("nav button")) b.onclick = () => view(b.dataset.show);

view("calls");
await update();
const events = new EventSource("/api/events");
events.onmessage = update;
events.onerror = () => { $("notice").textContent = "Світ не запущено або зв'язок із ним урвався."; $("notice").hidden = false; };
setInterval(() => state && drawHead(), 15000);
