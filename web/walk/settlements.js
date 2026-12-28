import { PATH_Y } from "./river.js";
import { sukhyiBrid } from "./hall.js";
import { akademiia, brovarnia, dubovaStelia, opera, ostriv } from "./middle.js";
import { pereviz, stariMlyny } from "./lower.js";
import { horobyna, krai, nyzhniMlyny, rohatka, rudyiKlyuch, staraHuta } from "./ruins.js";
import * as bunkers from "./bunkers.js";
import * as forks from "./forks.js";
import * as odd from "./odd.js";
import * as torrents from "./torrents.js";
import * as water from "./water.js";
import { hrybnytsia, pershaVoda, zaliznaVoda } from "./upper.js";
export const BUILDERS = {
  ...forks, ...bunkers, ...water, ...odd, ...torrents,
  sukhyi_brid: sukhyiBrid, persha_voda: pershaVoda, zalizna_voda: zaliznaVoda, hrybnytsia, akademiia, ostriv, opera, dubova_stelia: dubovaStelia, brovarnia, pereviz, stari_mlyny: stariMlyny,
  nyzhni_mlyny: nyzhniMlyny, horobyna, stara_huta: staraHuta, rohatka, rudyi_klyuch: rudyiKlyuch, krai,
  empty(k, room) {
    k.shell();
    for (let z = -room.L + 3; z < room.L; z += 9) k.lamp(room.x1 / 2, room.spring + room.rise * 0.8, z, { rope: 1.5 });
    k.text(room.id, room.x1 - 0.03, 2.4, 0, { ry: -Math.PI / 2, height: 0.5 });
  },
};
