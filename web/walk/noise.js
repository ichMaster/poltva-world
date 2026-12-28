// What one hears of the people of a settlement: many voices from several places of the hall, and over them single sounds of
// their trade and of their homes. At night they sleep, and little more than the water is left.

/** voices: what goes on all the time: [name, loudness, along, across]. alone: single sounds: [name, kind, loudness, seconds
 *  between them, places as [along, across, height], more]. along: -1 at the upper end of the hall to 1 at the lower one,
 *  across: -1 at the far wall to 1 at the wall of the path. kinds: work, home, and water, which never sleeps. */
const overhead = (every, places, volume = 1.5) => ["step_wood_", "home", volume, every, places, { run: [4, 11, 0.54], pitch: 0.9 }];
const coughs = (every, places) => ["ambience_cough_", "sleep", 2.4, every, places], shuffles = (every, places) => ["ambience_shuffle_", "home", 2.2, every, places];
const calls = (every, places, pitch = 1) => ["ambience_call_", "home", 3.0, every, places, { pitch }], pots = (every, places) => ["ambience_pot_", "home", 3.0, every, places, { run: [1, 4, 0.7] }];
const creaks = (every, places) => ["ambience_creak_", "sleep", 1.8, every, places], chains = (every, places, kind = "work") => ["ambience_chain_", kind, 2.4, every, places];
export const NOISE = {
  // three hundred people on three tiers round the river
  sukhyi_brid: {
    voices: [["ambience_crowd@0.96", 3.0, -0.5, 0.5], ["ambience_crowd@1.07", 2.7, 0.55, -0.5], ["ambience_whispers", 1.9, 0, 0.7], ["stove", 0.8, 0.15, 0.7]],
    alone: [calls([7, 19], [[-0.6, 0.5, 3], [0.6, -0.6, 5]]), pots([5, 14], [[-0.2, 0.7, 1], [0.5, 0.7, 4], [0.2, -0.8, 1]]), coughs([12, 34], [[-0.7, 0.8, 4], [0.7, -0.8, 1]]), shuffles([4, 11], [[-0.3, 0.6, 1], [0.4, 0.5, 1]]), overhead([9, 22], [[-0.4, 0.8, 4], [0.5, -0.8, 5]]), creaks([8, 20], [[0, 0.8, 4]]), chains([15, 40], [[0.3, -0.7, 5]]), ["ambience_hammer_", "work", 2.2, [14, 34], [[0.8, 0.7, 1]], { run: [3, 7, 0.6] }], ["bell", "home", 0.4, [240, 520], [[-0.1, 0.2, 7]]], ["ambience_paddle_", "work", 2.0, [14, 32], [[0.7, 0, 0]], { run: [2, 5, 1.1] }]],
  },
  // twenty-three people, basins, and quiet round the spring
  persha_voda: {
    voices: [["ambience_crowd@1.05", 1.5, 0.35, 0.6], ["ambience_whispers@0.95", 1.9, -0.4, 0.5], ["ambience_trickle@0.9", 1.6, -0.85, -0.2]],
    alone: [calls([18, 44], [[0.5, 0.7, 2]], 1.08), pots([8, 22], [[0.4, 0.8, 1]]), coughs([18, 48], [[0.1, 0.8, 1]]), shuffles([6, 17], [[-0.3, 0.4, 1], [0.6, 0.5, 1]]), overhead([14, 34], [[0.2, 0.8, 4]], 1.2), ["ambience_gurgle_", "water", 1.9, [5, 13], [[-0.8, 0, 0], [-0.4, 0.3, 0]]], ["load_splash", "work", 0.5, [22, 55], [[-0.7, 0.2, 0]], { pitch: 1.3 }], ["bell", "home", 0.16, [260, 560], [[0.6, 0.8, 3]], { pitch: 1.6 }]],
  },
  // forges: iron on iron from morning to evening
  zalizna_voda: {
    voices: [["ambience_crowd@0.9", 2.0, 0.4, 0.6], ["stove@0.8", 2.2, -0.35, 0.75], ["ambience_whispers@0.88", 1.1, 0.7, 0.6], ["ambience_wind@0.7", 1.0, -0.3, 0.8]],
    alone: [["ambience_hammer_", "work", 4.6, [3, 9], [[-0.4, 0.6, 1]], { run: [4, 12, 0.62] }], ["ambience_hammer_", "work", 3.4, [5, 15], [[0.15, 0.7, 1]], { run: [3, 9, 0.47], pitch: 1.28 }], ["step_metal_", "work", 1.5, [6, 18], [[-0.6, 0.6, 1]], { run: [2, 5, 0.33], pitch: 0.75 }], chains([8, 22], [[-0.1, 0.4, 4]]), calls([14, 36], [[0.3, 0.6, 2]], 0.9), coughs([12, 30], [[0.6, 0.8, 4], [-0.5, 0.7, 1]]), pots([12, 30], [[0.75, 0.8, 1]]), overhead([12, 30], [[0.6, 0.8, 4]]), ["sluice_groan", "work", 0.28, [40, 100], [[-0.7, 0.2, 2]], { pitch: 1.3 }]],
  },
  // low rooms full of beds of mushrooms: people speak softly there
  hrybnytsia: {
    voices: [["ambience_crowd@0.93", 1.6, -0.45, 0.6], ["ambience_whispers@1.06", 2.2, 0.4, 0.6], ["ambience_trickle@0.8", 1.0, 0.8, -0.6]],
    alone: [shuffles([4, 11], [[-0.5, 0.6, 1], [0.3, 0.5, 1]]), pots([8, 22], [[0.65, 0.8, 1]]), calls([20, 50], [[-0.6, 0.6, 2]], 0.96), coughs([11, 30], [[0.1, 0.8, 1], [0.7, 0.8, 3]]), ["knock", "work", 1.5, [7, 20], [[-0.2, 0.7, 1]], { run: [2, 6, 0.8] }], ["saw", "work", 1.0, [24, 60], [[-0.75, 0.6, 1]], { run: [5, 11, 0.62] }], creaks([10, 26], [[-0.35, 1.0, 1]]), ["ambience_drop_water_", "water", 1.6, [1.5, 5], [[0.3, 0, 0], [-0.4, -0.3, 0]]], overhead([16, 40], [[0.5, 0.8, 3]], 1.2)],
  },
  // three galleries of books: voices are kept low, pages turn, a chair is moved
  akademiia: {
    voices: [["ambience_whispers@0.92", 2.6, -0.4, 0.6], ["ambience_crowd@1.02", 1.7, 0.5, 0.5], ["ambience_whispers@1.1", 1.8, 0.7, 0.7]],
    alone: [["page", "home", 2.6, [2.5, 8], [[-0.5, 0.6, 1], [0.2, 0.7, 4]], { run: [1, 4, 0.9] }], shuffles([6, 16], [[0, 0.5, 1]]), coughs([9, 24], [[-0.7, 0.8, 4], [0.5, 0.7, 1]]), overhead([10, 26], [[-0.2, 0.8, 4], [0.6, 0.8, 7]]), ["knock", "home", 1.1, [14, 38], [[0.35, 0.6, 1]], { run: [1, 3, 0.25], pitch: 0.7 }], creaks([9, 24], [[-0.4, 0.9, 4]]), calls([30, 80], [[0.8, 0.6, 2]], 1.04), pots([20, 50], [[0.75, 0.8, 1]]), ["bell", "home", 0.2, [300, 620], [[0, 0.4, 6]], { pitch: 1.25 }]],
  },
  // the stage: something is always being built there, and somebody rehearses
  opera: {
    voices: [["ambience_crowd@1.0", 2.8, 0.5, 0.6], ["ambience_crowd@1.12", 2.2, -0.5, 0.4], ["ambience_whispers@0.97", 1.5, 0.1, 0.8]],
    alone: [calls([6, 17], [[-0.6, 0.2, 2]], 1.0), calls([11, 28], [[0.6, 0.7, 5]], 1.15), ["saw", "work", 1.6, [10, 28], [[-0.75, 0.5, 1]], { run: [6, 14, 0.58] }], ["ambience_hammer_", "work", 2.8, [9, 25], [[-0.7, 0.4, 2]], { run: [3, 8, 0.5], pitch: 1.4 }], ["knock", "work", 1.7, [8, 22], [[-0.5, 0.3, 1]], { run: [2, 5, 0.4] }], shuffles([4, 12], [[0.3, 0.6, 1], [-0.3, 0.3, 1]]), overhead([8, 20], [[-0.2, 0.8, 5], [0.7, 0.8, 5]]), coughs([13, 34], [[0.6, 0.6, 1]]), pots([12, 30], [[0.8, 0.8, 1]]), ["rope_creak_", "work", 1.3, [16, 40], [[-0.6, 0, 6]]]],
  },
  // vats and kettles, and the loudest table on the river
  brovarnia: {
    voices: [["ambience_crowd@0.92", 3.2, 0.45, 0.6], ["ambience_crowd@1.04", 2.6, -0.5, 0.7], ["stove@0.9", 1.6, -0.2, 0.7], ["ambience_whispers@0.9", 1.0, 0.1, 0.4]],
    alone: [calls([6, 16], [[0.5, 0.6, 1], [-0.4, 0.6, 3]], 0.94), ["pop", "home", 2.4, [5, 16], [[0.4, 0.7, 1]], { run: [1, 3, 0.8] }], ["ambience_gurgle_", "water", 3.0, [2.5, 7], [[-0.5, 0.7, 1], [0, 0.6, 1]]], ["knock", "work", 2.0, [8, 22], [[-0.7, 0.5, 1]], { run: [2, 6, 0.55], pitch: 0.62 }], pots([5, 14], [[0.6, 0.7, 1], [0.2, 0.8, 1]]), coughs([13, 34], [[0.7, 0.8, 4]]), overhead([10, 26], [[0.3, 0.8, 4]]), shuffles([6, 15], [[-0.2, 0.4, 1]]), chains([18, 44], [[-0.6, 0.4, 4]])],
  },
  // the pier: ropes, oars, sacks, and somebody who shouts across the water
  pereviz: {
    voices: [["ambience_crowd@1.03", 2.7, -0.45, 0.6], ["ambience_crowd@0.94", 2.2, 0.55, 0.7], ["ambience_canal@0.85", 1.4, 0.2, -0.6]],
    alone: [calls([5, 13], [[-0.2, 0.1, 1], [0.6, 0.5, 2]], 0.97), calls([12, 30], [[0.3, -0.7, 1]], 0.88), ["ambience_paddle_", "work", 3.2, [6, 18], [[0.2, -0.3, 0], [-0.6, -0.2, 0]], { run: [3, 8, 1.15] }], ["rope_creak_", "water", 1.6, [5, 14], [[0.1, 0, 1], [-0.5, 0, 1]]], ["winch", "work", 0.9, [26, 60], [[0.7, 0.4, 3]]], chains([9, 24], [[0.65, 0.3, 2]]), ["knock", "work", 1.8, [6, 18], [[-0.3, 0.5, 1]], { run: [1, 4, 0.7], pitch: 0.7 }], ["load_splash", "work", 0.55, [30, 80], [[0.1, -0.4, 0]]], pots([13, 32], [[0.8, 0.8, 1]]), overhead([12, 28], [[0.5, 0.8, 4]]), coughs([15, 38], [[-0.7, 0.8, 1]]), ["bell", "work", 0.3, [120, 300], [[-0.1, 0.2, 3]], { pitch: 1.35 }]],
  },
  // wheels, stones and the fall that drives them: here one has to raise one's voice
  stari_mlyny: {
    voices: [["ambience_crowd@0.98", 2.4, 0.5, 0.7], ["ambience_crowd@1.1", 1.8, -0.4, 0.7], ["overflow@0.95", 2.6, -0.5, -0.5, "water"], ["dam_flood@1.05", 2.2, 0.3, -0.5, "water"], ["roar@1.15", 0.16, -0.3, -0.5, "water"], ["wheel_rattle@0.8", 1.5, 0, -0.2, "work"]],
    alone: [["knock", "work", 1.7, [3, 9], [[-0.1, 0.6, 1], [0.4, 0.6, 1]], { run: [9, 22, 0.31], pitch: 0.85 }], ["wheel_rusted", "water", 0.7, [4, 11], [[-0.5, -0.4, 1], [0.35, -0.4, 1]], { run: [1, 3, 1.4] }], creaks([4, 11], [[-0.2, 0, 2]]), calls([9, 24], [[0.6, 0.6, 2]], 0.95), shuffles([7, 18], [[0.3, 0.6, 1]]), coughs([12, 30], [[0.5, 0.8, 4]]), pots([13, 32], [[0.8, 0.8, 1]]), overhead([12, 30], [[0.2, 0.8, 4]]), ["saw", "work", 1.0, [28, 70], [[-0.8, 0.6, 1]], { run: [5, 10, 0.64] }]],
  },
};

const HOURS = { ambience_crowd: "voices", ambience_whispers: "voices", ambience_call_: "home", ambience_pot_: "home", ambience_hammer_: "work", saw: "work", winch: "work" };
const asked = new URLSearchParams(globalThis.location?.search ?? "").get("hour"), ramp = (h, a, b) => Math.min(1, Math.max(0, (h - a) / (b - a)));
/** The hour here, or the one that the address of the page asks for. */
export const hour = (now = new Date()) => (asked === null ? now.getHours() + now.getMinutes() / 60 : Number(asked));
/** How much is heard of each kind at an hour. They get up from six, work from seven to eight in the evening and are asleep at eleven. */
export function awake(h) {
  const up = Math.min(ramp(h, 6, 8), 1 - ramp(h, 21, 23));
  return { voices: 0.035 + 0.965 * up, home: 0.04 + 0.96 * up, work: Math.min(ramp(h, 6.8, 7.6), 1 - ramp(h, 19.5, 20.5)), sleep: 0.42 + 0.58 * up, water: 0.55 + 0.45 * up };
}

/** Gives a settlement its noise. It gets quieter and louder as the day goes. */
export function noise(k, room) {
  const list = NOISE[room.id], all = []; if (!list) return;
  // what its builder has put there already keeps the same hours
  for (const s of k.sounds) { const kind = HOURS[s.name.split("@")[0]]; if (kind) { s.kind = kind; s.loud = s.volume; if (s.every) s.often = s.every; all.push(s); } }
  const x = (a) => (a < 0 ? a * room.x0 : a * room.x1) * 0.9;
  const put = (kind, loud, ...o) => { const s = k.sound(...o); s.kind = kind; s.loud = loud; if (s.every) s.often = s.every; all.push(s); };
  for (const [name, loud, along, across, kind = "voices"] of list.voices) put(kind, loud, name, x(across), 1.6, along * room.L, loud, 75, null, { half: 15 });
  for (const [name, kind, loud, every, places, more = {}] of list.alone) for (const [along, across, y] of places) put(kind, loud, name, x(across), y, along * room.L, loud, 48, every.map((v) => v * places.length), { half: 11, ...more });
  let next = 0;
  const now = () => { const share = awake(hour()); for (const s of all) { s.volume = s.loud * share[s.kind]; if (s.often) s.every = s.often.map((v) => v / Math.max(0.35, share[s.kind])); } };
  now(); k.update((dt, t) => { if (t > next) { next = t + 20; now(); } });
}
