/* src/go.js — «иди сам»: герой идёт за светлячками, доворачивает взгляд и встаёт у дела. Без DOM: работает и у бота.
   Палец на экране или клавиша шага отменяют (main.js зовёт stop). */
import { CFG } from './content.js';
export const GO = { TURN: 0.2, RATE: 4.2, STUCK: 0.8, MAX: 40, FREE: 2 };
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), diff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export function createGo({ g, road, goal, aim = goal, ready, busy, near = () => false }) {
  const P = g.player, G = { on: false }; let A = null, jams = 0;
  G.stop = (why = 'stop') => { if (!A) return; A = null; G.on = false; P.move = [0, 0]; g.emit('go.end', { why }); };
  /** К цели карточки. short — не доводить: последние шаги и прицел за игроком. → false, если идти некуда или уже на месте. */
  G.start = (short = false) => { if (busy()) return false; const p = goal(); if (!p) return false; if (ready()) { G.face = { at: aim() ?? p, till: g.now + 0.5 }; return true; } if (short && near()) short = false; A = { short, to: [...p], path: road.to(p), t: 0, best: 1e9, at: 0, tries: 0 }; G.on = true; g.emit('go.start', {}); return true; };
  const turn = (dt, p, k = 1) => { const yaw = Math.atan2(-(p[0] - P.pos[0]), -(p[2] - P.pos[2])), d = diff(P.yaw, yaw); P.yaw += clamp(d * (1 - Math.exp(-dt / GO.TURN)), -GO.RATE * dt, GO.RATE * dt) * k; return Math.abs(d); };
  const pitch = (dt, p) => { const want = clamp(Math.atan2(p[1] - P.pos[1] - P.eye, Math.max(0.5, flat(p, P.pos))), -0.5, 0.6); P.pitch += (want - P.pitch) * (1 - Math.exp(-dt / 0.3)); };
  G.step = (dt) => {
    if (!A) { if (G.face) { const l = turn(dt, G.face.at); pitch(dt, G.face.at); if (l < 0.05 || g.now > G.face.till) G.face = null; } return; }
    if (busy()) return G.stop('busy'); const p = goal(); if (!p) return G.stop('gone'); if ((A.t += dt) > GO.MAX) return G.stop('long');
    if (ready()) { G.stop('there'); jams = 0; G.face = { at: aim() ?? p, till: g.now + 0.6 }; return; }
    if (A.short && A.path.length < 3 && near()) return G.stop('near');
    if (flat(p, A.to) > 0.5) { A.to = [...p]; A.path = road.to(p); A.best = 1e9; }
    while (A.path.length > 1 && flat(A.path[0], P.pos) < 0.3) { A.path.shift(); A.best = 1e9; } const q = A.path[0] ?? p, d = flat(q, P.pos);
    if (A.path.length === 1 && d < 0.16) { const e = flat(p, P.pos); A.path = e > 1.2 && A.tries++ < 2 ? road.to(p) : [[...p]]; }
    if (d < A.best - 0.1) { A.best = d; A.at = A.t; } else if (A.t - A.at > GO.STUCK) { A.at = A.t; A.best = 1e9; road.forget(); A.path = road.to(p); if (A.tries++ > 3) { G.stop('stuck'); if (++jams >= GO.FREE) { jams = 0; if (g.unstick?.()) g.after(0.3, () => G.start()); } return; } if (A.tries > 1) P.wantJump(); }
    const off = turn(dt, q), k = CFG.goPace * clamp(1.15 - off * 0.8, 0.25, 1); pitch(dt, flat(p, P.pos) < 3 ? p : [q[0], P.pos[1] + P.eye - 0.03, q[2]]);
    const dx = q[0] - P.pos[0], dz = q[2] - P.pos[2], l = Math.hypot(dx, dz) || 1, s = Math.sin(P.yaw), c = Math.cos(P.yaw); P.move = [(dx * c - dz * s) / l * k, (-dx * s - dz * c) / l * k];
  };
  return G;
}
