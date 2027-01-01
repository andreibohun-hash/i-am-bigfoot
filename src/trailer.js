/* src/trailer.js — поляна и трейлер Чеда (глава 2): черновая геометрия (пока нет места из Blender), вещи дел, мелочь под плечо и лапу. Точки — deeds2.js, общая сцена — scene.js. */
import { SPOTS, ROOM, CAMS, DECOY } from './deeds2.js';
import { ITEMS } from './parts.js';
import { ITEMS2, DUMMY, DRONE, GAMING, SHOWER, GENERATOR, FLOOD, EVIDENCE, BOWL, BATH, KEYS, PLUG, CAMERA } from './parts2.js';
import { GEAR } from './people.js';
Object.assign(ITEMS, ITEMS2); void GEAR;

export const THEME = {
  palette: { ground: '#3f4436', moss: '#3a4a30', bark: '#3b3038', leaf: '#22383a', leaf2: '#1b2d33', wood: '#6b4f3c', stone: '#5d6070', dark: '#221f2b', teal: '#2f8f8a', rust: '#9a5334', warm: '#e8b77a', cloth: '#e9ebf2' }, sky: ['#0f1738', '#33406e'], fov: 64,
  light: { hemi: { sky: '#7f95dd', ground: '#2c2a3a', power: 0.95 }, sun: { color: '#a9bcff', power: 0.9, dir: [-0.6, 0.6, -0.3] } }, fog: { near: 16, far: 52, color: '#1d2748' },
  hud: { ink: '#1b1830', accent: '#ffb648', good: '#4f9a4a', paper: '#fff4de', soft: '#8a7868', bad: '#d8442f', round: 14 },
};
const TREES = [[-13, -8], [-8, -10.5], [-16.5, 3], [-18, -4], [-13, 14], [-6, 13.5], [1, 14], [8, 13.8], [14, 13], [18.5, 5], [18, -3], [16.5, -10], [8, -13.5], [-3, -14.5], [2.5, -15], [-19, 9], [-17.5, 13.5], [20, 12], [13, -14], [-12, -13.5]];
/** Черновая поляна. Размеры — DESIGN.md, «Глава 2». */
function grey(w, S) {
  const tree = (x, z, r = 0.3, h = 11) => w.model({ at: [x, 0, z], parts: [{ g: 'c', c: 'bark', s: [r, h, r], p: [0, h / 2, 0], top: 0.6 }, ...[0, 1, 2].map((i) => ({ g: 'k', c: i % 2 ? 'leaf' : 'leaf2', s: [2.3 - i * 0.55, 3.6, 2.3 - i * 0.55], p: [0, 5 + i * 2.2, 0], ghost: 1 }))], solid: 'parts' });
  w.plane({ at: [0, 0, 0], size: [44, 34], color: 'ground' }); for (const [x, z] of TREES) tree(x, z); const wall = (x, z, sx, sz) => w.box({ at: [x, 0, z], size: [sx, 2.4, sz], color: 'leaf2', round: 0.3 }); wall(0, -15.5, 42, 1); wall(0, 15.5, 42, 1); wall(-20.5, 0, 1, 32); wall(20.5, 0, 1, 32);
  const t = (x0, x1, y0, y1, z0, z1, color = 'teal') => w.box({ at: [(x0 + x1) / 2, y0, (z0 + z1) / 2], size: [x1 - x0, y1 - y0, z1 - z0], color, round: 0.02 });
  t(-4.1, 4.1, 0, 0.1, -6.7, -3.5, 'wood'); t(-4.1, 4.1, 0.1, 3, -6.7, -6.6); t(-4.1, -4, 0.1, 3, -6.6, -3.5); t(-4, -1, 0.1, 3, -3.6, -3.5); t(0.8, 4.1, 0.1, 3, -3.6, -3.5); t(-1, 0.8, 2.85, 3, -3.6, -3.5); t(4, 4.1, 0.1, 3, -6.6, -6.1); t(4, 4.1, 0.1, 3, -4.1, -3.6); t(4, 4.1, 2.85, 3, -6.1, -4.1); t(-4.15, 4.15, 2.9, 3.05, -6.75, -3.45, 'rust');
  w.ramp?.({ at: [4.85, 0, -5.1], size: [2, 0.1, 1.5], yaw: 90, color: 'wood' });
  t(-4, -3.3, 0.8, 0.88, -6.4, -4.6, 'wood'); t(-1.5, 1.5, 0.95, 2.35, -6.6, -6.57, 'warm'); for (const y of [1, 1.5, 2]) t(1.9, 3.9, y - 0.03, y, -6.6, -6.25, 'wood'); t(1.2, 3.8, 0.1, 1, -4, -3.6, 'wood');
  for (const k of [1, 2, 3, 4, 5, 6]) { const p = SPOTS['mon_' + k]; w.box({ at: [p[0] - 0.06, p[1] - 0.2, p[2]], size: [0.08, 0.4, 0.58], color: 'dark' }); }
  for (const z of [-4.6, 1.6]) w.box({ at: [-14.05, 0, z], size: [0.12, 4.8, 0.12], color: 'wood' }); w.box({ at: [-14.05, 0.2, -1.5], size: [0.03, 4.5, 6], color: 'cloth' });
  w.box({ at: [4.5, 0, 6.8], size: [0.5, 0.7, 0.5], color: 'wood' }); w.box({ at: [8, 0, 9.16], size: [0.12, 2.95, 0.12], color: 'bark' }); w.box({ at: [11.62, 0, -9.62], size: [0.12, 2.95, 0.12], color: 'bark' }); w.box({ at: [-2.6, 0, -2.4], size: [1.8, 0.75, 0.7], color: 'wood' });
  S.rig = null;
}
/** Мелочь: [вещь, x, y, z, поворот]. С местом приезжает своя. */
const LITTER = [...[1, 1.5, 2].flatMap((y, j) => [2.1, 2.45, 2.8, 3.15, 3.5, 3.75].map((x, i) => [['jar', 'cast', 'book', 'toy', 'energy', 'merch'][(i * 5 + j * 2) % 6], x, y, -6.42, i * 11])), ...[1.4, 1.75, 2.95, 3.3, 3.6].map((x, i) => [['energy', 'jar', 'book', 'merch', 'toy'][i], x, 1, -3.8, 170 + i * 7]), ['tp', -3.6, 0.88, -4.75, 0], ['energy', -3.5, 0.88, -6.2, 0], ['energy', -3.7, 0.88, -6.3, 0],
  ...[-3.3, -2.95, -2.6, -2.25, -1.9].flatMap((x, i) => [[i % 2 ? 'merch' : 'toy', x, 0.75, -2.5, i * 20], [i % 2 ? 'toy' : 'merch', x + 0.1, 0.75, -2.2, i * 31]]), ...[[-8.5, 3.4], [-3, 7.4], [1.8, 5.6], [9.4, 5], [12.6, -3.4], [-9, -4.6]].map(([x, z]) => ['conus', x, 0, z, 0]), ...[[-7.2, 7.6, 160], [3.4, 9.2, 200], [13.6, 4.4, 250]].map(([x, z, y]) => ['cutout', x, 0, z, y]), ...[[6.2, -1.2], [6.7, -1.5], [6.4, -1.3]].map(([x, z], i) => ['box', x, i === 2 ? 0.38 : 0, z, i * 9]), ...[[2.6, 2.4], [-2.2, 2.2], [8.6, 0.2], [-10.6, 4.2], [0.9, 8.3], [5.6, 8.4]].flatMap(([x, z], i) => [['energy', x, 0, z, 0], ['energy', x + 0.3, 0, z + 0.2, i * 40]]), ['cooler', -5.9, 0, -2, 90], ['radio', 9.6, 0, -4, 30], ['lantern', 2.4, 0, -2.4, 0], ['lantern', -6.6, 0, 3.4, 0], ['bucket', 9.4, 0, 2.9, 0]];

/** Девять снимков на доске, от её середины. */
const PINS = [[-1.17, 0.93], [-0.62, 0.66], [-0.05, 0.95], [0.55, 0.72], [1.15, 0.96], [-1.13, 0.3], [-0.35, 0.24], [0.42, 0.22], [1.13, 0.31]].map(([x, y]) => [x, y - 0.6, 0.01]);
/** Вещи дел: S — сцена (scene.js), big — вещь дела, place — место из Blender или null. */
export function build({ g, S, at, big, place }) {
  if (!place) grey(g.world, S); S.cams = {}; S.room = ROOM;
  S.drone = big('drone', DRONE, at('drone'), { mat: 'plastic', mass: 1.2, yaw: 140 }); S.dummy = big('dummy', DUMMY, at('dummy'), { mat: 'soft', mass: 14, yaw: -40 });
  S.chair = big('gaming_chair', GAMING, at('chair'), { mat: 'soft', mass: 12, yaw: -90 }); S.shower = big('shower', SHOWER, at('shower'), { mat: 'metal', mass: 60, solid: false }); S.gen = big('generator', GENERATOR, at('gen'), { mat: 'metal', mass: 50 });
  S.flood = big('floodlight', FLOOD, [at('flood')[0], 0, at('flood')[2]], { mat: 'metal', mass: 12 }); S.evidence = S.real('evidence') ? null : big('evidence', EVIDENCE(0), at('board'), { mat: 'paper', mass: 1, solid: false }); S.keys = big('keyboard', KEYS, at('desk'), { mat: 'plastic', mass: 0.6, yaw: S.real('keyboard') ? 90 : 0 });
  S.bowl = big('dog_bowl', BOWL(0), at('bowl'), { mat: 'plastic', mass: 0.5 }); S.decoy = { cereal: big('cereal', BOWL(0, '#f2ece0'), DECOY.cereal.at, { mat: 'ceramic', mass: 0.4 }), bath: big('foot_bath', BATH(0), DECOY.bath.at, { mat: 'plastic', mass: 2 }), plug: big('power_strip', PLUG, DECOY.plug.at, { mat: 'plastic', mass: 0.5, yaw: 20 }) };
  // снимки цеха — каждый сам по себе: рывок сносит треть; off — место на доске
  S.clues = S.evidence ? null : [...PINS.map((off, i) => ['photo' + (i + 1), off, i % 3]), ...[0, 1, 2].map((i) => ['string' + (i + 1), [0, -0.6, 0.02], i])].map(([name, off, third]) => ({ off, third, name, p: big('clue_' + name, null, at('board').map((v, k) => v + off[k]), { look: 'evidence/' + name, mat: 'paper', mass: 0.05, solid: false }) }));
  for (const id of ['in', 'yard', 'back']) { const c = CAMS[id], p = at(c.at); S.cams[id] = S.add({ id: 'cam_' + id, tag: 'cam_' + id, look: 'stream_cam', parts: CAMERA, at: [p[0], p[1] - 0.1, p[2]], yaw: c.yaw, fixed: true, grab: 'one', mat: 'plastic', mass: 0.5, shape: 'box' }); }
  if (!place) LITTER.forEach(([t, x, y, z, yaw], i) => S.item(t, [x, y, z], { id: `${t}-l${i}`, yaw }));
}
