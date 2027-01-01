/* src/camp.js — лагерь Pine Hollow (глава 1): черновая геометрия (пока нет места из Blender), вещи дел, мелочь под лапу. Точки и укрытия — deeds1.js, общая сцена — scene.js. */
import { SPOTS, CAMP, HIDES, TRAPS, FLOCK, DECOY } from './deeds1.js';
import { TABLE, CHAIR, tentParts, TENT_FLAT, BIG_TENT, BIG_FLAT, GRILL, OUTHOUSE, CANOE, GUITAR, BAG, TRAP, SHIRT, TRIPOD, RICKY } from './parts.js';

export const THEME = {
  palette: { ground: '#5a4a36', moss: '#4c5a34', bark: '#5d4331', leaf: '#35512f', leaf2: '#2b452b', wood: '#8a5f3c', stone: '#77747a', water: '#35506e', dark: '#2a2830', sand: '#8a7656' }, sky: ['#2b3a6a', '#e08a6a'], fov: 64,
  light: { hemi: { sky: '#8fa4e0', ground: '#4a3a2c', power: 1.05 }, sun: { color: '#ff9a68', power: 1.3, dir: [0.75, 0.35, 0.5] } }, fog: { near: 22, far: 64, color: '#56608c' },
  hud: { ink: '#2b1d14', accent: '#ffb648', good: '#4f9a4a', paper: '#fff4de', soft: '#8a7868', bad: '#d8442f', round: 14 },
};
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

/** Носки Джоша сушатся на рогатине: пахнут громче сосисок. */
const SOCKS = [...[-0.34, 0.34].map((x) => ({ g: 'c', c: 'bark', s: [0.022, 0.95, 0.022], p: [x, 0.47, 0] })), { g: 'c', c: 'bark', s: [0.016, 0.8, 0.016], p: [0, 0.93, 0], r: [0, 0, 90] }, ...[-0.14, 0.14].flatMap((x, i) => [{ g: 'b', c: '#d9d4b8', s: [0.11, 0.36, 0.05], p: [x, 0.76, 0], round: 0.02 }, { g: 'b', c: '#d9d4b8', s: [0.11, 0.1, 0.2], p: [x, 0.6, 0.08], round: 0.03 }, { g: 'b', c: i ? '#b8352c' : '#2f5f9a', s: [0.114, 0.05, 0.054], p: [x, 0.88, 0], round: 0.01 }, { g: 's', c: '#8a9a52', s: [0.04, 0.05, 0.012], p: [x, 0.7, 0.03] }])];

/** Мелочь лагеря: [вещь, x, y, z, поворот]. Пока нет места — стоит здесь; с местом приезжает своя. */
const LITTER = [['cooler', 0.9, 0, -1.2, 20], ['cooler', 10.2, 0, 0.2, -30], ['radio', 12.1, 0.47, 4.55, -60], ['gnome', 3.6, 0, -6.8, 10], ['gnome', 14.3, 0, -8.2, -20], ['gnome', -3, 0, 3.4, 60], ['lantern', 3.5, 0, -8.2, 0], ['lantern', 13, 0, -7.6, 0], ['lantern', 10, 0, 7.9, 0], ['lantern', -7.4, 0, 9, 0], ['bucket', 4.1, 0, 12.2, 0], ['bucket', 0.4, 0, 13.6, 0], ['ball', 14.8, 0, 2, 0], ['ball', 2.6, 0, 2.6, 0], ['rod', 12.3, 0.15, 17.5, 0], ['rod', 13.2, 0.15, 18.6, 30],
  ...Array.from({ length: 12 }, (_, i) => ['log', 9.9 + (i % 4) * 0.2, 0.17 * ((i / 4) | 0), 9.2, 0]), ...[[6.1, 2.2], [9.9, 4], [6.6, 5.6]].map(([x, z]) => ['mug', x, 0, z, 0]), ...[[3.9, -1.6], [6, -3.2]].map(([x, z], i) => ['can', x, 0, z, i * 9])];

/** Вещи дел: S — сцена (scene.js), big — вещь дела, place — место из Blender или null. */
export function build({ g, S, at, big, place }) {
  Object.assign(S, { chairs: [] }); if (!place) grey(g.world);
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
  S.socks = S.add({ id: 'socks', tag: 'socks', parts: SOCKS, at: DECOY.socks, yaw: 25, fixed: true, grab: false, mat: 'soft', mass: 0.3, data: { own: true } });
  // ---------- мелочь ----------
  if (!place) LITTER.forEach(([t, x, y, z, yaw], i) => S.item(t, [x, y, z], { id: `${t}-l${i}`, yaw }));
  else { for (const p of [...g.W.props]) if (p.place && /flamingo/.test(p.tag ?? p.id)) g.props.remove(p); const mine = ['table', 'grill', 'guitar', 'tent', 'outhouse', 'canoe', 'shirt', 'tripod']; for (const p of [...g.W.props]) if (p.place && !p.spec?.data?.own && mine.some((k) => Math.hypot(p.pos[0] - at(k)[0], p.pos[2] - at(k)[2]) < 0.9 && p.pos[1] < 1.4)) g.props.remove(p); }      // чужая мелочь не стоит в точках дел
}
export { TENT_FLAT, BIG_FLAT, OUTHOUSE };
