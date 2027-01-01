/* src/scene.js — лагерь Pine Hollow: черновая геометрия (пока нет места из Blender), вещи дел, мелочь под лапу, укрытия, люди. Одна функция и для браузера, и для sim.mjs. */
import { CFG, SPOTS, CAMP, HIDES, TRAPS, PEOPLE, FLOCK } from './content.js';
import { TABLE, CHAIR, tentParts, TENT_FLAT, BIG_TENT, BIG_FLAT, GRILL, OUTHOUSE, CANOE, GUITAR, BAG, TRAP, SHIRT, TRIPOD, RICKY, ITEMS } from './parts.js';
import { LOOKS } from './people.js';

export const THEME = {
  palette: { ground: '#5a4a36', moss: '#4c5a34', bark: '#5d4331', leaf: '#35512f', leaf2: '#2b452b', wood: '#8a5f3c', stone: '#77747a', water: '#35506e', dark: '#2a2830', sand: '#8a7656' }, sky: ['#2b3a6a', '#e08a6a'], fov: 64,
  light: { hemi: { sky: '#8fa4e0', ground: '#4a3a2c', power: 1.05 }, sun: { color: '#ff9a68', power: 1.3, dir: [0.75, 0.35, 0.5] } }, fog: { near: 22, far: 64, color: '#56608c' },
  hud: { ink: '#2b1d14', accent: '#ffb648', good: '#4f9a4a', paper: '#fff4de', soft: '#8a7868', bad: '#d8442f', round: 14 },
};
export const PLAYER = { ...CFG.player, at: SPOTS.start, yaw: -90 };
const TREES = [[-10.5, -7.5], [-7, 6.2], [-15, 9], [-19, 2], [-18.5, -10], [-3.2, -12.5], [4.4, -14.6], [12.6, -9.6], [20.5, -12.5], [23.5, -2], [26, 7], [14.6, 5.4], [-1.6, 8.2], [-12.5, 14], [-22, 9], [-24, -3], [22.5, -19], [13, -19], [2, -19], [-10, -18], [-17, -17], [27, 14], [-20, 16], [-27, 3]];

/** Черновой лес. Размеры — DESIGN.md. */
function grey(w) {
  const tree = (x, z, r = 0.3, h = 11) => w.model({ at: [x, 0, z], parts: [{ g: 'c', c: 'bark', s: [r, h, r], p: [0, h / 2, 0], top: 0.6 }, ...[0, 1, 2].map((i) => ({ g: 'k', c: i % 2 ? 'leaf' : 'leaf2', s: [2.5 - i * 0.6, 3.6, 2.5 - i * 0.6], p: [0, 5.6 + i * 2.2, 0], ghost: 1 }))], solid: 'parts' }), bush = (x, z, k = 1) => w.model({ at: [x, 0, z], parts: [[0, 0.9, 0, 1], [0.6, 0.6, 0.3, 0.75], [-0.6, 0.7, 0.2, 0.8], [0.1, 1.7, -0.1, 0.8], [0, 2.3, 0.1, 0.55], [-0.3, 0.5, -0.6, 0.7]].map(([a, y, b, r], i) => ({ g: 's', c: i % 2 ? 'leaf' : 'leaf2', s: r * k, p: [a * k, y * k, b * k] })), solid: false });
  w.plane({ at: [0, 0, -4.7], size: [60, 40.4], color: 'ground' }); w.plane({ at: [0, -0.02, 20], size: [60, 10], color: 'sand' }); w.box({ at: [0, -0.1, 41], size: [120, 0.1, 50], color: 'water', alpha: 0.96 });
  const wall = (x, z, sx, sz, h = 3) => w.box({ at: [x, 0, z], size: [sx, h, sz], color: 'leaf2', round: 0.3 }); wall(0, -24.8, 60, 1); wall(-29.8, 0, 1, 50); wall(29.8, 0, 1, 50);
  const S = CAMP.water, P = CAMP.pier; w.box({ at: [(-30 + P.x[0]) / 2, -0.4, S + 0.2], size: [P.x[0] + 30, 0.55, 0.4], color: 'stone' }); w.box({ at: [(30 + P.x[1]) / 2, -0.4, S + 0.2], size: [30 - P.x[1], 0.55, 0.4], color: 'stone' });
  w.box({ at: [(P.x[0] + P.x[1]) / 2, 0, (P.z[0] + P.z[1]) / 2], size: [P.x[1] - P.x[0], 0.14, P.z[1] - P.z[0]], color: 'wood' });
  for (const [x, z] of TREES) tree(x, z); tree(21.5, 3.5, 0.34, 10); w.box({ at: [20.6, 4.15, 3.5], size: [2, 0.16, 0.16], color: 'bark' }); w.box({ at: [21.5, 1.5, 3.9], size: [0.9, 0.5, 0.05], color: 'wood' });
  for (const h of HIDES) { if (h.front === 'fir') bush(h.at[0], h.at[2]); if (h.wood) w.box({ at: [h.at[0] - 0.9, 0, h.at[2]], size: [0.5, 1.5, 2.2], color: 'wood', round: 0.05 }); if (h.rock) w.model({ at: [h.at[0] + 0.9, 0, h.at[2] + 1], parts: [{ g: 's', c: 'stone', s: [1.1, 1.6, 0.9], p: [0, 0.5, 0] }], solid: 'parts' }); }
  for (const x of [-6.7, -3.3]) w.box({ at: [x, 0, -7], size: [0.14, 2.3, 0.14], color: 'wood' }); w.box({ at: [-5, 2.12, -7], size: [3.4, 0.02, 0.02], color: 'dark' });
  for (let i = 0; i < 10; i++) { const a = i * 0.628; w.model({ at: [8 + Math.sin(a) * 0.85, 0, 3 + Math.cos(a) * 0.85], parts: [{ g: 's', c: 'stone', s: [0.24, 0.2, 0.2], p: [0, 0.1, 0] }], solid: 'parts' }); } w.model({ at: [12.3, 0, 4.6], yaw: 10, parts: [{ g: 'c', c: 'bark', s: [0.24, 2.4, 0.24], p: [0, 0.24, 0], r: [0, 0, 90] }], solid: 'parts' });
  w.model({ at: [-13, 0, -2], parts: [{ g: 'c', c: '#3f3022', s: [2.4, 0.012, 2.4], p: [0, 0.006, 0] }], solid: false });
  w.box({ at: [-25, 0, -15.6], size: [6, 4, 1], color: 'stone', round: 0.4 }); w.box({ at: [-27.9, 0, -13], size: [1, 4, 5], color: 'stone', round: 0.4 }); w.box({ at: [-25, 3.6, -13.4], size: [6, 1, 4.6], color: 'stone', round: 0.4 }); w.box({ at: [26, 0, -17], size: [2, 1.7, 4.4], color: 'moss', round: 0.2 });
  for (const [x, z] of [[17, 7.6], [-9.4, -12]]) bush(x + 2.4, z, 0.5);
}

/** Мелочь лагеря: [вещь, x, y, z, поворот]. Пока нет места — стоит здесь; с местом приезжает своя. */
const LITTER = [['cooler', 0.9, 0, -1.2, 20], ['cooler', 10.2, 0, 0.2, -30], ['radio', 12.1, 0.47, 4.55, -60], ['gnome', 3.6, 0, -6.8, 10], ['gnome', 14.3, 0, -8.2, -20], ['gnome', -3, 0, 3.4, 60], ['lantern', 3.5, 0, -8.2, 0], ['lantern', 13, 0, -7.6, 0], ['lantern', 10, 0, 7.9, 0], ['lantern', -7.4, 0, 9, 0], ['bucket', 4.1, 0, 12.2, 0], ['bucket', 0.4, 0, 13.6, 0], ['ball', 14.8, 0, 2, 0], ['ball', 2.6, 0, 2.6, 0], ['rod', 12.3, 0.15, 17.5, 0], ['rod', 13.2, 0.15, 18.6, 30],
  ...Array.from({ length: 12 }, (_, i) => ['log', 9.9 + (i % 4) * 0.2, 0.17 * ((i / 4) | 0), 9.2, 0]), ...[[6.1, 2.2], [9.9, 4], [6.6, 5.6]].map(([x, z]) => ['mug', x, 0, z, 0]), ...[[3.9, -1.6], [6, -3.2]].map(([x, z], i) => ['can', x, 0, z, i * 9])];

/** Имя вещи → имя модели цеха (docs/NEED.md). */
const LOOK = { melon: 'watermelon', cam: 'trail_cam', marsh: 'marshmallow' };
/** Собрать лагерь. place — место из Blender или null. Возвращает точки, вещи дел, людей. */
export function buildScene(g, { place = null, have = () => false, models = () => null } = {}) {
  const S = { spots: {}, people: {}, chairs: [], traps: [], table: null, place }, at = (k) => S.spots[k]; for (const k in SPOTS) S.spots[k] = [...((k !== 'start' && place?.spots[k]?.at) || SPOTS[k])];      // старт свой: с него первый взмах достаёт до стола
  if (!place) grey(g.world); S.real = (look) => !!models(look);
  const add = S.add = (o) => { const m = models(o.look ?? LOOK[o.tag] ?? o.tag); return g.props.add({ ...o, ...(m ? { model: m, parts: undefined } : {}) }); };
  /** Мелочь по имени из ITEMS. */
  S.item = (tag, pos, o = {}) => { const d = ITEMS[tag]; return add({ tag, parts: d.parts, mat: d.mat, mass: d.mass, at: pos, breakable: d.brk, damp: 0.25, data: { food: !!d.food }, ...o }); };
  const big = (id, parts, pos, o = {}) => add({ id, tag: id, parts, at: pos, fixed: true, grab: false, mat: 'wood', mass: 24, shape: 'box', data: { own: true }, ...o });
  // ---------- вещи дел ----------
  const T = at('table'); S.table = big('picnic_table', TABLE, T, { mass: 30, yaw: 90 }); S.onTable = [['melon', 0, 0], ['plate', 0.35, 0.5], ['plate', -0.3, 0.5], ['plate', 0.3, -0.5], ['mug', -0.1, 0.35], ['mug', 0.15, -0.3], ['chips', -0.25, -0.55], ['can', 0.3, 0.1], ['apple', -0.3, 0.1], ['apple', -0.2, 0.2]].map(([t, x, z]) => S.item(t, [T[0] + x, 0.77, T[2] + z], { fixed: true }));
  S.grill = big('grill', GRILL, at('grill'), { mat: 'metal', mass: 14 }); S.sausages = [-0.13, 0, 0.13].map((z) => S.item('sausage', [at('grill')[0], 0.935, at('grill')[2] + z], { fixed: true }));
  const cols = ['#b8352c', '#2f5f9a', '#3f7d4a', '#c98a2e', '#6a4a8a']; for (let i = 0; i < 5; i++) S.chairs.push(big('chair-' + i, CHAIR(cols[i]), [at('chairs')[0] + i, 0, at('chairs')[2]], { tag: 'chair', look: 'camp_chair', mat: 'soft', mass: 3, yaw: 180 }));
  S.tent = big('tent', tentParts(), at('tent'), { mat: 'soft' }); S.big = big('big_tent', BIG_TENT, at('big'), { mat: 'soft', mass: 80, yaw: -90 });
  S.outhouse = big('outhouse', OUTHOUSE(), at('outhouse'), { mass: 80, yaw: 60 }); S.canoe = big('canoe', CANOE, at('canoe')); S.guitar = big('guitar', GUITAR, at('guitar'), { mass: 2, yaw: -90 });
  S.bag = big('food_bag', BAG, [at('bag')[0] - 1.5, 2.6, at('bag')[2]], { mat: 'soft', mass: 6 }); S.shirt = big('hawaiian_shirt', SHIRT, [at('shirt')[0], 1.42, at('shirt')[2]], { mat: 'soft', mass: 0.3 }); S.tripod = big('tripod', TRIPOD, at('tripod'), { mat: 'metal', mass: 3 });
  for (const [id, yaw] of TRAPS) S.traps.push({ id, yaw, p: big(id, TRAP, at(id), { tag: 'cam', look: 'trail_cam', mat: 'plastic', mass: 0.4, yaw }) });
  if (!place) for (const [id] of TRAPS) { const t = TRAPS.find((x) => x[0] === id)[1] / 57.3, p = at(id); g.world.box({ at: [p[0] - Math.sin(t) * 0.16, 0, p[2] - Math.cos(t) * 0.16], size: [0.12, 1.9, 0.12], color: 'bark' }); }
  S.ricky = big('ricky', RICKY, [at('canoe')[0], -3, at('canoe')[2]], { mat: 'soft' });
  S.flock = FLOCK.map(([x, z, yaw], i) => S.item('flamingo', [x, 0, z], { id: 'flock-' + i, yaw, fixed: true, grab: false, data: { own: true } }));
  // ---------- мелочь ----------
  if (!place) LITTER.forEach(([t, x, y, z, yaw], i) => S.item(t, [x, y, z], { id: `${t}-l${i}`, yaw }));
  else { for (const p of [...g.W.props]) if (p.place && /flamingo/.test(p.tag ?? p.id)) g.props.remove(p); const mine = ['table', 'grill', 'guitar', 'tent', 'outhouse', 'canoe', 'shirt', 'tripod']; for (const p of [...g.W.props]) if (p.place && !p.spec?.data?.own && mine.some((k) => Math.hypot(p.pos[0] - at(k)[0], p.pos[2] - at(k)[2]) < 0.9 && p.pos[1] < 1.4)) g.props.remove(p); }      // чужая мелочь не стоит в точках дел
  // ---------- укрытия ----------
  for (const h of HIDES) { const own = place?.spots['hide_' + h.id], p = own?.at ?? h.at, to = h.look, l = Math.hypot(to[0] - p[0], to[2] - p[2]) || 1, out = place?.spots[`hide_${h.id}_exit`]?.at ?? [p[0] + (to[0] - p[0]) / l * (h.tent ? 0 : h.rock || h.wood ? 0 : 1.5) + (h.tent ? 1.9 : 0) + (h.wood ? 1.3 : 0) - (h.rock ? 1.4 : 0), 0, p[2] + (to[2] - p[2]) / l * (h.tent || h.rock || h.wood ? 0 : 1.5)]; g.hides.add({ id: h.id, at: p, look: to, exit: out, eye: (place ? h.low : 0) || (h.eye ?? 2.1), reach: 2.2, lean: place ? h.lean ?? (h.front === 'fir' ? 1.15 : 0) : 0, turn: h.front === 'fir', width: 0.6, front: place || h.front === 'fir' ? 'fir' : h.wood ? { k: 'sofa', color: '#6b4a30' } : h.rock ? { k: 'sofa', color: '#6f6c72' } : { k: 'sofa', color: '#4f7d4a' } }); }
  // ---------- люди ----------
  S.home = (id) => at(PEOPLE[id].home); S.face = (id) => at(PEOPLE[id].face);
  for (const id in PEOPLE) { const d = PEOPLE[id], p = S.home(id), f = S.face(id), o = { id, tag: 'person', at: p, yaw: Math.atan2(f[0] - p[0], f[2] - p[2]) * 57.3, height: d.height, radius: 0.28, voice: d.voice, walk: d.walk, speed: 1.6, auto: false, tough: 1e9, grab: false, sight: 16, fov: 130 }; S.people[id] = g.npc.add(have(id) ? { ...o, model: id } : { ...o, look: LOOKS[id] }); }
  return S;
}
export const qYaw = (rad) => [0, Math.sin(rad / 2), 0, Math.cos(rad / 2)];
export { tentParts, TENT_FLAT, BIG_FLAT, OUTHOUSE };
