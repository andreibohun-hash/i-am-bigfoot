/* src/lens.js — чёткость снимка: чистая функция без DOM и three.js. Одна и та же судит и настоящий щелчок, и подсказку до него.
   Вопрос один: сколько деталей тела можно разобрать.
     размер тела на кадре × открытая доля ÷ (след движения за выдержку + зерно) */
export const LENS = {
  height: 2.6,          // м: рост бигфута
  expoDark: 0.16,       // с: выдержка в темноте — след длиннее
  expoBright: 0.093,    // с: под фонарём
  grainBright: 0.006, grainDark: 0.012,      // рад: мельчайшая деталь
  half: 5.2,            // столько различимых деталей по росту = чёткость 0,5
  sharpAt: 0.5,         // с этого снимок чёткий
  hiddenAt: 0.75,       // закрыт сильнее — на снимке только куст
  traceMin: 0.1,       // след короче этой доли роста — не движение
  window: 0.22,         // с: движение меряем за столько до щелчка
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
/** dist м · omega рад/с поперёк кадра · cover 0–1 · light 0–1 · off рад от центра кадра. verdict: 'sharp' | 'blurry' | 'empty' (why: out, hidden, stump). */
export function photo({ dist, omega, cover = 0, light = 0.5, off = 0 }, cam = {}) {
  const P = LENS, L = Math.max(clamp(light), cam.night ?? 0), shown = 1 - clamp(cover), size = P.height / Math.max(dist, 0.5), expo = lerp(P.expoDark, P.expoBright, L) * (cam.exp ?? 1), smear = Math.abs(omega) * expo, detail = size * shown / (smear + lerp(P.grainDark, P.grainBright, L)), sharp = detail / (detail + P.half), trace = smear / size;
  if (off > (cam.half ?? 0.6)) return { sharp, verdict: 'empty', why: 'out', trace, expo };
  if (1 - shown > P.hiddenAt) return { sharp, verdict: 'empty', why: 'hidden', trace, expo };
  if (sharp >= P.sharpAt) return { sharp, verdict: 'sharp', why: trace < P.traceMin ? 'still' : 'slow', trace, expo };
  if (trace < P.traceMin) return { sharp, verdict: 'empty', why: 'stump', trace, expo };
  return { sharp, verdict: 'blurry', why: 'motion', trace, expo };
}
/** Угловая скорость поперёк взгляда камеры: бег на камеру и от неё не смазывает. */
export function omegaOf(from, p0, p1, dt) {
  if (dt <= 0) return 0; const rx = p1[0] - from[0], rz = p1[2] - from[2], d = Math.max(0.5, Math.hypot(rx, rz)), vx = (p1[0] - p0[0]) / dt, vz = (p1[2] - p0[2]) / dt, vy = (p1[1] - p0[1]) / dt;
  return Math.hypot(Math.abs(vx * rz - vz * rx) / d, vy) / d;
}
