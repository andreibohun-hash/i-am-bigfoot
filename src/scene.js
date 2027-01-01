/* src/scene.js — сцена любой главы: точки, вещи, укрытия, люди. Что стоит в самой главе, ставит её build (camp.js, trailer.js). Одна функция и для браузера, и для sim.mjs. */
import { CFG } from './content.js';
import { ITEMS } from './parts.js';
import { LOOKS } from './people.js';

/** Где глава начинается. */
export const playerOf = (book) => ({ ...CFG.player, at: book.SPOTS[book.start], yaw: book.startYaw ?? -90 });
/** Имя вещи → имя модели цеха (docs/NEED.md). */
const LOOK = { melon: 'watermelon', cam: 'trail_cam', marsh: 'marshmallow', energy: 'energy_can', merch: 'merch_mug', photo: 'evidence/photo2', stream_cam: 'selfie_cam' };
/** Собрать сцену. book — таблицы главы, build — её вещи, place — место из Blender или null. Возвращает точки, вещи дел, людей. */
export function buildScene(g, { book, build, place = null, have = () => false, models = () => null } = {}) {
  const { SPOTS, HIDES, PEOPLE } = book, S = { book, spots: {}, people: {}, traps: [], place }, at = (k) => S.spots[k]; for (const k in SPOTS) S.spots[k] = [...((k !== book.start && place?.spots[k]?.at) || SPOTS[k])];      // старт свой: с него первый взмах достаёт до стола
  S.real = (look) => !!models(look);
  const add = S.add = (o) => { const m = models(LOOK[o.look ?? o.tag] ?? o.look ?? o.tag); return g.props.add({ ...o, ...(m ? { model: m, parts: undefined } : {}) }); };
  /** Мелочь по имени из ITEMS. */
  S.item = (tag, pos, o = {}) => { const d = ITEMS[tag]; return add({ tag, parts: d.parts, mat: d.mat, mass: d.mass, at: pos, breakable: d.brk, damp: 0.25, data: { food: !!d.food }, ...o }); };
  const big = (id, parts, pos, o = {}) => add({ id, tag: id, parts, at: pos, fixed: true, grab: false, mat: 'wood', mass: 24, shape: 'box', data: { own: true }, ...o });
  build({ g, S, at, big, place });
  // ---------- укрытия ----------
  for (const h of HIDES) { const own = place?.spots['hide_' + h.id], p = own?.at ?? h.at, to = h.look, l = Math.hypot(to[0] - p[0], to[2] - p[2]) || 1, out = place?.spots[`hide_${h.id}_exit`]?.at ?? [p[0] + (to[0] - p[0]) / l * (h.tent ? 0 : h.rock || h.wood ? 0 : 1.5) + (h.tent ? 1.9 : 0) + (h.wood ? 1.3 : 0) - (h.rock ? 1.4 : 0), 0, p[2] + (to[2] - p[2]) / l * (h.tent || h.rock || h.wood ? 0 : 1.5)]; g.hides.add({ id: h.id, at: p, look: to, exit: out, eye: (place ? h.low : 0) || (h.eye ?? 2.1), reach: 2.2, lean: place ? h.lean ?? (h.front === 'fir' ? 1.15 : 0) : 0, turn: h.front === 'fir', width: 0.6, front: place || h.front === 'fir' ? 'fir' : h.wood ? { k: 'sofa', color: '#6b4a30' } : h.rock ? { k: 'sofa', color: '#6f6c72' } : { k: 'sofa', color: '#4f7d4a' } }); }
  // ---------- люди ----------
  S.home = (id) => at(PEOPLE[id].home); S.face = (id) => at(PEOPLE[id].face);
  for (const id in PEOPLE) { const d = PEOPLE[id], p = S.home(id), f = S.face(id), o = { id, tag: 'person', at: p, yaw: Math.atan2(f[0] - p[0], f[2] - p[2]) * 57.3, height: d.height, radius: 0.28, voice: d.voice, walk: d.walk, speed: 1.6, auto: false, tough: 1e9, grab: false, sight: 16, fov: 130 }; S.people[id] = g.npc.add(have(id) ? { ...o, model: id } : { ...o, look: LOOKS[id] }); }
  return S;
}
