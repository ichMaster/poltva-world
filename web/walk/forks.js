// The four places where a stream meets another water: boards for the ways, a lamp, and what travellers leave there.

import { PATH_Y } from "./river.js";
import { lamps, R, shaft } from "./parts.js";
import { barrel, bench, bottle, bucket, chain, crate, cup, gauge, pipe, plank, post, sack, shelf, stool, table } from "./things.js";

const Y = PATH_Y;
/** A post with boards that point both ways and into the stream. */
const ways = (k, x, z, list) => { post(k, x, z, 2.5, { y: Y, w: 0.13 }); list.forEach(([words, turn], n) => k.sub(x, Y + 2.3 - n * 0.27, z, turn, () => { k.board(words, 0.35, 0, 0.09, { height: 0.15 }); k.board(words, 0.35, 0, -0.09, { height: 0.15, ry: Math.PI }); })); };
/** The shelf of the way: one takes what one needs and leaves what one can spare. */
const wayShelf = (k, room, z, things) => { shelf(k, room.x1 - 0.18, z, 1.3, 1.5, 3, { ry: -R, y: Y, d: 0.28, fill: things }); k.text("БЕРИ, ЩО ТРЕБА.\nЛИШИ, ЩО МОЖЕШ", room.x1 - 0.03, 2.2, z, { ry: -R, height: 0.13, hand: true }); };

export function* fork_soroka(k, room, about) {
  k.shell(); k.text("СОРОКА", room.x1 - 0.03, 3.6, 5.8, { ry: -R, height: 0.5 });
  ways(k, 5.2, -5.2, [["ПЕРША ВОДА 2720", R], ["АКАДЕМІЯ 40", -R], ["ГРИБНИЦЯ 1930", 0], ["ЗАЛІЗНА ВОДА 2040", 0]]);
  // the Academy measures here what each of the two brings
  k.box("paint:0.8,0.77,0.68", 0.05, 2.6, 0.2, 0.9, -0.2, 6.4); for (let n = 0; n < 25; n++) k.box("darkness", 0.055, 0.012, n % 5 ? 0.08 : 0.18, 0.9, -1.4 + n * 0.1, 6.4 + (n % 5 ? 0.05 : 0));
  table(k, 5.4, 6.8, 0.6, 1.1, { y: Y, m: "oak" }); k.box("paper", 0.24, 0.012, 0.34, 5.35, Y + 0.79, 6.7, { ry: 0.2 }); gauge(k, 5.94, 1.7, 6.5, { ry: -R, r: 0.16, hand: 0.6, glow: true }); gauge(k, 5.94, 1.7, 7.1, { ry: -R, r: 0.16, hand: 1.7, glow: true }); k.text("ПАСІКА", 5.95, 2.0, 6.5, { ry: -R, height: 0.1 }); k.text("СОРОКА", 5.95, 2.0, 7.1, { ry: -R, height: 0.1 });
  wayShelf(k, room, -7.2, (q, a, b, y) => { for (let x = a + 0.1; x < b; x += 0.2) q.pick([() => cup(q, x, y, 0), () => q.cyl("paint:0.86,0.8,0.66", 0.024, 0.02, 0.12, x, y + 0.06, 0, { seg: 8 }), () => bottle(q, x, y, 0, { s: 0.7 }), () => {}])(); });
  k.read("fork_soroka", 5.7, 1.3, 6.8, 1.7); lamps(k, room, [[2.6, -5, 3.4], [3, 6, 3.4]]); shaft(k, room, 0.4, 0.5, about.day, { w: 1.2 });
}
export function* fork_zalizna(k, room, about) {
  k.shell(); k.text("ЗАЛІЗНА ВОДА", room.x1 - 0.03, 3.6, 5.6, { ry: -R, height: 0.42, colour: "#c98a5a" });
  ways(k, 5.2, -5.2, [["ГРИБНИЦЯ 1180", R], ["АКАДЕМІЯ 795", -R], ["ЗАЛІЗНА ВОДА 1290", 0]]);
  // an arch of rails that the smiths set up, with their mark
  for (const x of [1.2, 5.6]) { k.box("iron", 0.12, 3.4, 0.12, x, 1.9, 7.4, { solid: true }); k.box("rust", 0.3, 0.05, 0.3, x, Y + 0.02, 7.4); } k.box("iron", 4.6, 0.14, 0.12, 3.4, 3.6, 7.4); for (let n = 0; n < 9; n++) k.box("rust", 0.03, 0.4, 0.03, 1.6 + n * 0.45, 3.82, 7.4); k.sub(3.4, 3.2, 7.4, Math.PI, () => { k.cyl("iron", 0.36, 0.36, 0.04, 0, 0, 0, { along: "z", open: true, seg: 22 }); k.text("О", 0, 0, 0.03, { height: 0.5, colour: "#c98a5a" }); }); for (const x of [2.2, 4.6]) { chain(k, x, 2.8, 3.55, 7.4); k.cyl("rust", 0.12, 0.04, 0.03, x, 2.75, 7.4, { seg: 10 }); }
  for (let n = 0; n < 14; n++) k.ball("ochre", k.between(0.1, 0.3), k.between(3.8, 5.6), -0.4 + k.between(-0.2, 0.2), k.between(-1.6, 1.4), { sy: 0.5 }); crate(k, 5.3, Y, 5.4, { w: 0.6 }); k.text("ВУГІЛЛЯ\nВГОРУ", 4.98, Y + 0.22, 5.4, { ry: -R, height: 0.12 }); sack(k, 5.4, Y, 6.2, { s: 0.8 });
  k.text("руда вода дужча —\nбуде дощ", room.x1 - 0.03, 1.7, 6.0, { ry: -R, height: 0.15, hand: true }); lamps(k, room, [[2.6, -5, 3.4], [3, 5.4, 3.3]]); shaft(k, room, 0.4, -1, about.day, { w: 1.2 });
}
export function* fork_klepariv(k, room, about) {
  k.shell(); k.text("БРОВАРНЯ — СЮДИ", room.x1 - 0.03, 3.6, 5.8, { ry: -R, height: 0.42, colour: "#dcb765" });
  ways(k, 5.2, -5.2, [["ПЕРЕВІЗ 1260", R], ["ДУБОВА СТЕЛЯ 1190", -R], ["БРОВАРНЯ 500", 0]]);
  for (const [x, z, y, s] of [[5.4, 7.6, 0, 1], [5.4, 6.8, 0, 1], [4.7, 7.3, 0, 1], [5.2, 7.2, 0.86, 0.8]]) barrel(k, x, z, { y: Y + y, s }); k.text("порожні — вгору\nповні — нікому", room.x1 - 0.03, 2.1, 7.2, { ry: -R, height: 0.14, hand: true });
  bench(k, 5.6, -7.4, 1.9, { y: Y, ry: R }); for (let n = 0; n < 4; n++) k.cyl("wood", 0.05, 0.055, 0.13, 5.6, Y + 0.53, -8 + n * 0.4, { seg: 10 }); k.cyl("wood", 0.05, 0.055, 0.13, 5.0, Y + 0.05, -7.0, { seg: 10, along: "x" }); for (let n = 0; n < 7; n++) k.text(["дійшов", "майже дійшов", "сиджу", "сиджу другий день", "іду", "Лесько був тут", "ще один і йду"][n], room.x1 - 0.03, 1.2 + (n % 4) * 0.22, -7.9 + Math.floor(n / 4) * 1.1 + (n % 2) * 0.1, { ry: -R, height: 0.1, hand: true });
  lamps(k, room, [[2.6, -5, 3.4], [3, 6, 3.4]]); shaft(k, room, 0.4, 0.5, about.day, { w: 1.2 });
}
export function* fork_horobyna(k, room, about) {
  const x = -room.x0;
  k.shell(); k.text("УКРИТТЯ № 17  →", x + 0.03, 3.0, -5.2, { ry: R, height: 0.34, colour: "#c9b23a", worn: 1.3 }); k.text("560 м. ІТИ ПАРАМИ, ТРИМАТИСЯ ЗА РУКИ", x + 0.03, 2.55, -5.2, { ry: R, height: 0.15, colour: "#c9b23a", worn: 1.2 });
  ways(k, 5.3, -5.2, [["АКАДЕМІЯ 500", R], ["ПЕРША ВОДА 2260", -R], ["ГОРОБИНА 560 (нікого)", Math.PI]]);
  k.box("wood_dark", 0.06, 0.9, 0.06, x + 0.2, Y + 0.45, 5.2); for (let n = 0; n < 6; n++) k.box("small_things_tin", 0.1, 0.16, 0.12, x + 0.35, Y + 0.08, 4.8 + n * 0.2, { ry: k.between(-0.4, 0.4) }); k.text("коробки зібрати\nпісля відбою", x + 0.03, 1.2, 5.3, { ry: R, height: 0.12, hand: true });
  wayShelf(k, room, 6.4, (q, a, b, y) => { for (let n = a + 0.12; n < b; n += 0.24) q.pick([() => q.box("cloth:0.4,0.36,0.3", 0.16, 0.05, 0.12, n, y + 0.025, 0), () => bottle(q, n, y, 0, { s: 0.7, m: "glass_blue" }), () => q.cyl("paint:0.86,0.8,0.66", 0.024, 0.02, 0.1, n, y + 0.05, 0, { seg: 8 })])(); });
  pipe(k, [[x + 0.15, 2.0, -7.8], [x + 0.15, 2.0, -5.0], [x + 0.15, 3.8, -5.0]], 0.05); lamps(k, room, [[3, -5, 3.4], [-4, 3.4, 3.4]]); shaft(k, room, 3, 4, about.day, { w: 1.2 });
}
