/* src/stream.js — прямой эфир Чеда правилами: какая камера в кадре, видит ли она тебя, насколько завёлся чат, сколько зрителей. Без картинки (она в feed.js) и без three.js: работает и у бота.
   Правило главы: эфир тебя показывает → чат заводится → «BEHIND YOU» → Чед оборачивается. Застыл до конца кольца — ты чучело. */
import { CAMS, STREAM } from './deeds2.js';
import { flat, clamp, diff, D2R } from './bits.js';

/** dead(id) — разбита ли камера; pause() — чат ждёт (дело, сцена, уже смотрят); live() — можно ли звать Чеда оборачиваться. */
export function createStream({ g, core, S, who, chad, pause, live, call }) {
  const { player: P, W, rng: R } = g, H = core.hunt, ids = Object.keys(CAMS), F = { cam: 'chad', at: 0, heat: 0, seen: false, calm: 0, dead: new Set(), face: null, lag: 0, shown: 0, clips: {}, viewers: 12 };
  /** Откуда и куда смотрит камера: точка, курс и наклон взгляда. */
  F.lens = (id) => { const c = CAMS[id]; if (id !== 'chad') { const p = S.cams[id]?.pos ?? S.spots[c.at]; const y = c.yaw * D2R; return { from: [p[0] + Math.sin(y) * 0.34, p[1] + 0.1, p[2] + Math.cos(y) * 0.34], yaw: c.yaw * D2R, pitch: c.pitch * D2R }; } const n = who[chad], a = n.yaw * D2R; return { from: [n.pos[0] + Math.sin(a) * 0.95 + Math.cos(a) * 0.46, 1.74, n.pos[2] + Math.cos(a) * 0.95 - Math.sin(a) * 0.46], yaw: a + Math.PI + 0.04, pitch: 0.03 }; };
  /** Видит ли камера точку p: дальность, полкадра, стены. */
  F.sees = (id, p = P.pos, h = 1.5) => { if (F.dead.has(id)) return false; const c = CAMS[id], l = F.lens(id), d = flat(l.from, p); if (d > c.far || d < 0.4) return false; if (Math.abs(diff(l.yaw, Math.atan2(p[0] - l.from[0], p[2] - l.from[2]))) > c.half * D2R) return false; return W.ray(l.from, [p[0], p[1] + h, p[2]], { onlyStatic: true }).clear; };
  /** Лицо крупно: эфир раскрывается на sec секунд и показывает Чеда. */
  F.close = (sec = 3) => { F.face = g.now + sec; };
  F.say = (pool, n = 3) => g.emit('chat', { pool, n });
  F.count = () => F.boost ?? (core.won ? 1e6 : Math.round(12 * 1.9 ** core.count()));
  let next = 0, lookAt = 0, sight = {};
  F.step = (dt) => {
    const t = g.now; F.viewers += (F.count() * (1 + 0.04 * Math.sin(t * 0.7)) - F.viewers) * (1 - Math.exp(-dt / 1.5)); if (F.face && t > F.face) F.face = null;
    if (t > lookAt) { lookAt = t + 0.12; for (const id of ids) sight[id] = F.sees(id); }
    // режиссёр: показывает ту камеру, где ты есть; нигде нет — снова Чед
    if (t > next) { const want = sight[F.cam] ? (F.cam !== 'chad' && sight.chad ? 'chad' : F.cam) : ids.find((id) => sight[id]) ?? 'chad'; if (want !== F.cam) { F.cam = want; next = t + STREAM.cut; g.emit('feed.cut', { id: want }); } }
    const was = F.seen; F.seen = !!sight[F.cam]; if (F.seen && !was && !pause()) F.say('see', 2);
    if (pause()) return; const cam = F.cam === 'chad';
    if (F.seen) { F.heat = Math.min(1, F.heat + dt / (cam ? STREAM.heat : STREAM.heatCam)); } else F.heat = Math.max(0, F.heat - dt / STREAM.cool);
    // попал в нарезку: первый раз у каждой камеры — дорого
    if (F.seen && F.heat >= STREAM.clip && t > (F.clips[F.cam] ?? -1e9) + 40) { F.clips[F.cam] = t; const o = core.shot({ who: 'cam:' + F.cam, kind: 'trap', r: { verdict: 'blurry', why: 'stream' } }); g.emit('clip', { id: F.cam, ...o }); }
    if (F.heat < 1) return; if (live() && H.ready(t)) { F.heat = 0.2; F.say(cam ? 'behind' : 'cam', 5); call({ id: 'behind', cam: F.cam }); } else { F.heat = 0.35; F.say('trust', 2); }
  };
  F.kill = (id) => { if (F.dead.has(id)) return; F.dead.add(id); sight[id] = false; next = g.now + 1.2; g.emit('feed.dead', { id }); F.say('dead', 3); };
  F.inShot = () => !!sight[F.cam] && F.cam; F.sight = sight; F.jolt = (k) => { F.heat = clamp(F.heat + k); }; void R;
  return F;
}
