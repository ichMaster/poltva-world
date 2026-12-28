// Where everything lies: the rooms of every water, s in metres along it. L: half the length of a room, x1: how far it
// reaches to the side of the path, x0: to the other side, after: how the tunnel behind it is built.

const room = (id, s, L, x0, x1, more = {}) => ({ id, s, L, x0, x1, spring: 3.2, rise: 3, edge: 1, ...more });

/** A wide arch down to the bed in a side wall, z its middle. */
const arch = (z, half, spring, rise) => { const row = [[z - half, -1.55]]; for (let n = 0; n <= 20; n++) { const a = Math.PI * (1 - n / 20); row.push([z + Math.cos(a) * half, spring + Math.sin(a) * rise]); } return [...row, [z + half, -1.55]]; };
/** A smaller one whose foot stands at a height y. */
export const lip = (z, half, y, spring, rise) => { const row = [[z - half, y]]; for (let n = 0; n <= 18; n++) { const a = Math.PI * (1 - n / 18); row.push([z + Math.cos(a) * half, spring + Math.sin(a) * rise]); } return [...row, [z + half, y]]; };

export const PLAN = {
  trunk: [
    room("persha_voda", -3541, 22, 4.5, 11, { closed: -1, spring: 5.5, rise: 2.7, edge: 1.2, far: 2.4, wall: "whitewash", path: "zone_1_paving", ring: "whitewash", lived: 1, after: "white" }),
    room("fork_horobyna", -1278, 8, 6, 6, { gives: "horobyna", side: -1, far: 2.4, spring: 4.2 }),
    room("fork_soroka", -818, 9, 4, 6, { gives: "soroka", spring: 4.2 }),
    room("akademiia", -776, 20, 4, 13, { spring: 7.9, rise: 2.6, edge: 1.2, wall: "yellow_brick", lived: 1, bright: 1.3, deep: 21, doors: [{ z: 5.2, w: 1.1, h: 1.95 }, { z: -4, w: 1.1, h: 1.95 }], after: "ashlar" }),
    room("ostriv", -400, 12, 7.5, 7, { spring: 3.6, rise: 3.8, edge: 1.0, lived: 0.5, bright: 1.1, after: "brick" }),
    room("sukhyi_brid", 0, 27, 9, 9, { hall: true }),
    room("opera", 343, 22, 7.5, 13, { spring: 8, rise: 3, edge: -3, lived: 1, bright: 1.4, deep: 22.5, doors: [{ z: 8, w: 1.1, h: 1.95 }, { z: -7, w: 1.1, h: 1.95 }], after: "dark" }),
    room("dubova_stelia", 538, 15, 4, 8, { roof: "flat", over: "oak_black", spring: 4.9, edge: 1.1, wall: "zone_1_slabs", lived: 0.4, bright: 1.2, after: "ashlar" }),
    room("fork_klepariv", 1726, 9, 4, 6, { gives: "klepariv", spring: 4.2 }),
    room("pereviz", 2987, 26, 12, 13, { spring: 8, rise: 4, edge: 1, wall: "brick_wall", lived: 1, bright: 1.5, deep: 4, doors: [{ side: -1, mid: 7, outline: arch(7, 6, 2.2, 5) }], after: "egg" }),
    room("stari_mlyny", 4922, 26, 8, 12, { spring: 8.4, rise: 3, edge: 1, wall: "brick_wall", lived: 1, bright: 1.4, after: "brick", deep: 25, doors: [{ z: 19.5, w: 1.1, h: 1.95 }, { z: -10.5, w: 1.1, h: 1.95 }] }),
    room("nyzhni_mlyny", 5010, 22, 8, 10, { spring: 6.2, rise: 3, quay: false, wall: "brick_wall", lived: 0.3, bright: 1.4, after: "low" }),
    room("krai", 5897, 14, 5, 7, { closed: 1, spring: 5, rise: 2.6, lived: 0.5, bright: 1.4 }),
    // between them
    room("korin", -3330, 7, 5, 4.6, { after: "brick" }),
    room("kolektor_piat", -3130, 9, 9, 5, { spring: 4.4, rise: 3.2, wall: "zone_1_brick_dark", bright: 1.2, after: "pipe" }),
    room("skhody_vhoru", -2930, 6, 4, 4.5, { deep: 13, doors: [{ z: 0, w: 1.2, h: 2.1 }], wall: "zone_1_brick_dark", after: "low" }),
    room("bunker_stil", -2720, 7, 4, 5, { deep: 16, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.9, wall: "concrete", after: "slab" }),
    room("shandory", -2500, 8, 5, 5, { spring: 3.4, rise: 2.6, wall: "zone_1_slabs", after: "ashlar" }),
    room("labirynt", -2290, 16, 4, 5, { deep: 32, doors: [{ z: -12.5, w: 1.1, h: 1.95 }, { z: 12.5, w: 1.1, h: 1.95 }], wall: "brick_wall", after: "brick" }),
    room("lampa", -2060, 6, 4, 5, { wall: "zone_1_slabs", after: "egg" }),
    room("ventyliator", -1860, 7, 5.4, 4.6, { spring: 4, rise: 2.4, wall: "concrete", after: "slab" }),
    room("lift", -1660, 6, 4, 4.6, { deep: 3, doors: [{ z: 0, w: 1.1, h: 2.1 }], wall: "yellow_brick", after: "dark" }),
    room("luna", -1460, 12, 9, 6, { spring: 5.6, rise: 5.2, wall: "whitewash", after: "white" }),
    room("shakhy", -1050, 6, 4, 4.8, { after: "egg" }),
    room("pnevmoposhta", -590, 6, 4, 4.4, { wall: "yellow_brick", after: "ashlar" }),
    room("zahubleni", -210, 6, 4, 5, { wall: "zone_1_slabs", after: "dark" }),
    room("tramvai", 760, 12, 4.4, 6.2, { spring: 3.6, rise: 2.4, wall: "brick_wall", after: "pipe" }),
    room("svitlyi_kolodiaz", 960, 8, 7, 5, { roof: "none", spring: 4.8, wall: "yellow_brick", after: "brick" }),
    room("zasuvka", 1160, 10, 12, 5.6, { spring: 4.6, rise: 2.8, wall: "zone_1_slabs", after: "ashlar" }),
    room("kiosk", 1360, 6, 4, 5, { wall: "brick_wall", after: "low" }),
    room("kabeli", 1550, 8, 4.4, 4.6, { roof: "flat", spring: 3.7, wall: "concrete", path: "concrete", after: "slab" }),
    room("horlo", 1940, 8, 4, 5, { deep: 9, doors: [{ z: 0, w: 2.0, h: 2.45, arch: 0.6 }], wall: "zone_1_brick_dark", bright: 1.0, after: "dark" }),
    room("platforma", 2140, 14, 5, 8, { spring: 4.4, rise: 2.2, edge: 1.6, wall: "concrete", path: "zone_1_paving", after: "pipe" }),
    room("bunker_hodynnyk", 2340, 7, 4, 5, { deep: 12, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.9, wall: "concrete", after: "slab" }),
    room("mokh", 2560, 7, 5, 5, { wall: "brick", after: "brick" }),
    room("manekeny", 2770, 7, 4, 5, { wall: "yellow_brick", after: "low" }),
    room("perekis", 3220, 8, 5, 5.4, { spring: 4.4, rise: 2.4, wall: "zone_1_slabs", bright: 1.1, after: "dark" }),
    room("barzha", 3430, 11, 6, 5, { quay: false, spring: 3.6, rise: 2.8, wall: "brick_wall", after: "brick" }),
    room("pianino", 3640, 6, 4, 4.8, { wall: "whitewash", after: "white" }),
    room("bunker_mapa", 3860, 7, 4, 5, { deep: 13, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.9, wall: "concrete", after: "slab" }),
    room("kolony", 4070, 16, 14.5, 9, { roof: "flat", over: "brick_wall", spring: 4.9, wall: "yellow_brick", bright: 1.1, after: "ashlar" }),
    room("simdverei", 4290, 8, 4, 4.8, { deep: 3.4, doors: [{ z: 0, w: 0.95, h: 2.05 }], wall: "zone_1_slabs", after: "egg" }),
    room("foto", 4500, 6, 4, 4.8, { wall: "plaster", after: "low" }),
    room("dzvin", 4700, 7, 6, 4.8, { spring: 3.6, rise: 2.8, wall: "zone_1_brick_dark", after: "dark" }),
    room("klapany", 5240, 8, 4.6, 4.8, { wall: "concrete", spring: 3.6, after: "pipe" }),
    room("slidy", 5460, 6, 4, 4.8, { deep: 7, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.8, wall: "concrete", after: "slab" }),
    room("skrynka", 5670, 6, 4, 4.6, { wall: "yellow_brick", after: "low" }),
    // where much water arrives
    room("zalp", -2170, 11, 7.5, 4.8, { spring: 4.7, rise: 2.8, wall: "zone_1_brick_dark", bright: 1.2, after: "brick" }),
    room("velyka_arka", 2665, 11, 8, 5.6, { spring: 5.4, rise: 3, far: 6.3, wall: "brick_wall", bright: 1.2, deep: 5, doors: [{ side: -1, outline: lip(0, 2.5, 2.45, 3.3, 1.75) }], after: "ashlar" }),
    room("vodozlyv", 4395, 13, 12, 5.4, { spring: 5.7, rise: 3.6, wall: "zone_1_slabs", bright: 1.2, doors: [-9.5, 0, 9.5].map((z) => ({ side: -1, at: z, half: 2, outline: lip(z, 2, 2.3, 3.9, 1.3) })), after: "egg" }),
  ],
  soroka: [
    room("fork_zalizna", 752, 9, 4, 6, { gives: "zalizna", spring: 4.2 }),
    room("hrybnytsia", 1930, 24, 6, 12, { spring: 5.4, rise: 2.8, edge: 1.3, wall: "brick_wall", lived: 1, bright: 1.3, deep: 7, doors: [{ z: -8.2, w: 1.1, h: 2.0 }], after: "low" }),
    room("stara_huta", 2760, 18, 4, 12, { closed: 1, spring: 7, rise: 2.8, wall: "brick_wall", lived: 0.3, bright: 1.4 }),
    // between them
    room("protyvaha", 250, 8, 5, 6, { spring: 4.6, rise: 3, wall: "zone_1_slabs", after: "ashlar" }),
    room("mozaika", 490, 7, 4, 5, { wall: "concrete", after: "slab" }),
    room("bunker_zseredyny", 980, 7, 4, 5, { deep: 14, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.9, wall: "concrete", after: "low" }),
    room("apteka", 1210, 6, 4, 5, { wall: "tiles", after: "white" }),
    room("try_arky", 1440, 10, 7.5, 5, { spring: 4.8, rise: 2.8, wall: "brick_wall", bright: 1.3, after: "egg" }),
    room("vahonetka", 1670, 9, 4, 5, { wall: "soot_brick", bright: 1.0, after: "dark" }),
    room("skhody_vody", 2160, 8, 8, 5, { spring: 4.8, rise: 3, wall: "zone_1_slabs", after: "ashlar" }),
    room("kino", 2360, 7, 5.4, 6, { spring: 4.2, rise: 2, wall: "zone_1_brick_dark", after: "dark" }),
    room("pisok", 2560, 7, 5, 5, { wall: "yellow_brick", after: "low" }),
    room("zustrich", 1095, 11, 13, 5, { spring: 5.4, rise: 3.2, wall: "yellow_brick", bright: 1.2, after: "ashlar" }),   // much water
  ],
  zalizna: [
    room("zalizna_voda", 1290, 24, 5, 12.5, { spring: 8.2, rise: 2.4, edge: 1.3, wall: "soot_brick", path: "zone_1_paving", bed: "ochre", lived: 1, bright: 1.7, after: "rust", deep: 25, doors: [{ z: 14.2, w: 1.1, h: 1.95 }, { z: -3.8, w: 1.1, h: 1.95 }] }), room("rudyi_klyuch", 1350, 7, 4, 6, { closed: 1, spring: 5.2, rise: 2, wall: "soot_brick", path: "zone_1_paving", bed: "ochre", lived: 0.3, bright: 1.4 }),
    // between them
    room("ventyli", 220, 7, 5, 4.8, { spring: 3.8, wall: "soot_brick", after: "rust" }),
    room("vuhillia", 430, 6, 4, 4.6, { deep: 7, doors: [{ z: 0, w: 1.5, h: 2.1 }], wall: "soot_brick", after: "low" }),
    room("bunker_dzvinok", 650, 7, 4, 5, { deep: 11, doors: [{ z: 0, w: 1.1, h: 2 }], roof: "flat", spring: 3.9, wall: "concrete", after: "slab" }),
    room("zavisy", 860, 7, 5, 4.8, { spring: 3.8, wall: "soot_brick", bed: "ochre", after: "rust" }),
    room("lantsiuhy", 1060, 8, 8, 4.8, { spring: 4.6, rise: 3, wall: "soot_brick", bed: "ochre", bright: 1.2, after: "dark" }),
  ],
  klepariv: [
    room("brovarnia", 500, 24, 4, 13, { spring: 8.2, rise: 2.4, edge: 1.2, wall: "brick_wall", lived: 1, bright: 1.4, deep: 22.5, doors: [{ z: 6.4, w: 1.3, h: 2.1 }, { z: -10.9, w: 1.1, h: 1.95 }], after: "low" }), room("rohatka", 1150, 15, 4, 10, { closed: 1, spring: 5.6, rise: 2.6, wall: "brick_wall", lived: 0.3, bright: 1.4 }),
    // between them
    room("laznia", 240, 7, 5.4, 4.8, { wall: "tiles", after: "white" }),
    room("lodivnia", 730, 6, 4, 4.6, { deep: 8, doors: [{ z: 0, w: 1.3, h: 2.1 }], wall: "whitewash", after: "brick" }),
    room("sukha", 930, 6, 4, 4.6, { deep: 6, doors: [{ z: 0, w: 1.1, h: 2.1 }], wall: "brick_wall", bright: 0.9, after: "dark" }),
    room("proryv", 1035, 9, 5.4, 5.2, { spring: 4.3, rise: 2.6, wall: "brick_wall", bright: 1.2, after: "dark" }),   // much water
  ],
  horobyna: [
    room("horobyna", 560, 18, 4, 11, { closed: 1, spring: 6, rise: 2.4, wall: "concrete", lived: 0.3, bright: 1.4 }),
    // between them
    room("harderob", 190, 6, 4, 4.8, { wall: "whitewash", after: "slab" }),
    room("karusel", 370, 7, 4, 5.4, { wall: "concrete", after: "low" }),
  ],
};

/** Water of its own colour: red of iron, brown of yeast. */
export const COLOURS = { zalizna: 0x3a1206, klepariv: 0x1a1408 };

/** Where the wire of the telephone runs. */
export const WIRED = { trunk: [[-3541, 4922]], soroka: [[-1, 1930]], zalizna: [[-1, 1290]], klepariv: [[-1, 500]] };

/** Names for the line above and for the start. kind: settlement, ruin (nobody lives there), find, fork. */
export const NAMES = {
  persha_voda: { name: "Перша Вода", kind: "settlement" }, zalizna_voda: { name: "Залізна Вода", kind: "settlement" }, hrybnytsia: { name: "Грибниця", kind: "settlement" },
  akademiia: { name: "Академія", kind: "settlement" }, sukhyi_brid: { name: "Сухий Брід", kind: "settlement" }, opera: { name: "Опера", kind: "settlement" },
  brovarnia: { name: "Броварня", kind: "settlement" }, pereviz: { name: "Перевіз", kind: "settlement" }, stari_mlyny: { name: "Старі Млини", kind: "settlement" },
  ostriv: { name: "Острів", kind: "ruin" }, dubova_stelia: { name: "Дубова Стеля", kind: "ruin" }, krai: { name: "Край", kind: "ruin" },
  nyzhni_mlyny: { name: "Нижні Млини", kind: "ruin" }, horobyna: { name: "Горобина", kind: "ruin" }, stara_huta: { name: "Стара Гута", kind: "ruin" }, rohatka: { name: "Рогатка", kind: "ruin" }, rudyi_klyuch: { name: "Рудий Ключ", kind: "ruin" },
  // what one comes upon between them
  korin: { name: "Корінь", kind: "find" }, kolektor_piat: { name: "П’ять труб", kind: "find" }, skhody_vhoru: { name: "Сходи вгору", kind: "find" }, bunker_stil: { name: "Об’єкт 214", kind: "find" },
  shandory: { name: "Шандори", kind: "find" }, labirynt: { name: "Лабіринт", kind: "find" }, lampa: { name: "Ліхтар", kind: "find" }, ventyliator: { name: "Вентилятор", kind: "find" },
  lift: { name: "Ліфт", kind: "find" }, luna: { name: "Луна", kind: "find" }, shakhy: { name: "Партія", kind: "find" }, pnevmoposhta: { name: "Пневмопошта", kind: "find" },
  zahubleni: { name: "Стіл знахідок", kind: "find" }, tramvai: { name: "Трамвай", kind: "find" }, svitlyi_kolodiaz: { name: "Світлий колодязь", kind: "find" }, zasuvka: { name: "Засув № 12", kind: "find" },
  kiosk: { name: "Кіоск", kind: "find" }, kabeli: { name: "Кабельна", kind: "find" }, horlo: { name: "Горло", kind: "find" }, platforma: { name: "Полтва — Н", kind: "find" },
  bunker_hodynnyk: { name: "КП-3", kind: "find" }, mokh: { name: "Мох", kind: "find" }, manekeny: { name: "Зал очікування", kind: "find" }, perekis: { name: "Шлюз «Петро»", kind: "find" },
  barzha: { name: "«Надія»", kind: "find" }, pianino: { name: "Піаніно", kind: "find" }, bunker_mapa: { name: "Штаб", kind: "find" }, kolony: { name: "Колони", kind: "find" },
  simdverei: { name: "Сім дверей", kind: "find" }, foto: { name: "Фотографії", kind: "find" }, dzvin: { name: "Дзвін", kind: "find" }, klapany: { name: "Клапани", kind: "find" },
  slidy: { name: "Пост 31", kind: "find" }, skrynka: { name: "Поштова скринька", kind: "find" }, protyvaha: { name: "Противага", kind: "find" }, mozaika: { name: "Мозаїка", kind: "find" },
  bunker_zseredyny: { name: "Сховище 9", kind: "find" }, apteka: { name: "Аптека", kind: "find" }, try_arky: { name: "Три арки", kind: "find" }, vahonetka: { name: "Вагонетка", kind: "find" },
  skhody_vody: { name: "Водяні сходи", kind: "find" }, kino: { name: "Кіно", kind: "find" }, pisok: { name: "Пісок", kind: "find" }, ventyli: { name: "Вентилі", kind: "find" },
  vuhillia: { name: "Вугілля", kind: "find" }, bunker_dzvinok: { name: "Вузол «Вишня»", kind: "find" }, zavisy: { name: "Іржаві завіси", kind: "find" }, lantsiuhy: { name: "Ланцюги", kind: "find" },
  laznia: { name: "Лазня", kind: "find" }, lodivnia: { name: "Льодівня", kind: "find" }, sukha: { name: "Суха кімната", kind: "find" }, harderob: { name: "Гардероб", kind: "find" },
  karusel: { name: "Карусель", kind: "find" },
  zalp: { name: "Залп", kind: "find" }, velyka_arka: { name: "Велика арка", kind: "find" }, vodozlyv: { name: "Водозлив", kind: "find" }, zustrich: { name: "Дві води", kind: "find" }, proryv: { name: "Прорив", kind: "find" },
};
