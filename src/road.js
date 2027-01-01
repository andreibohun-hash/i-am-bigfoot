/* src/road.js — дорога бигфута по лагерю: A* по сетке, каждая клетка проверена телом игрока против стен, лент, мебели и тяжёлых вещей.
   Этаж один, земля ровная. */
const C = 0.4, TTL = 6, MAX = 9000, LIFT = 0.13, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export function createRoad({ g, area }) {
  const W = g.W, P = g.player, R = W.R, cache = new Map(), q0 = { x: 0, y: 0, z: 0, w: 1 }; let owner = new Map(), seen = -9;
  const fresh = () => { if (W.t - seen < 1) return; seen = W.t; owner = new Map(W.props.map((p) => [p.body?.handle, p])); };
  const solid = (c) => { const b = c.parent(); if (c.handle === P.col.handle || c.isSensor()) return false; if (!b) return true; const p = owner.get(b.handle); return p ? p !== P.held && (p.fixed || p.size >= 0.42 || p.mass >= 5) && !p.spec.data?.soft : !W.npcs.some((n) => n.body?.handle === b.handle); };
  let body = null; const shape = (pad) => { const r = P.col.radius(), h = Math.max(0.02, P.col.halfHeight() - LIFT / 2); body ??= [0, 0.07].map((m) => Object.assign(Object.create(Object.getPrototypeOf(P.col.shape)), P.col.shape, { radius: r + m, halfHeight: h })); return body[pad]; };
  /** 0 — нельзя, 1 — тесно, 2 — свободно. */
  function free(ix, iz) {
    const key = ix * 4096 + iz, v = cache.get(key); if (v && W.t < v.t) return v.ok; const x = ix * C, z = iz * C; let ok = 0;
    if (x > area.x[0] && x < area.x[1] && z > area.z[0] && z < area.z[1]) { const f = W.ray([x, 0.25, z], [x, -0.3, z], { onlyStatic: true }); if (!f.clear && Math.abs(f.pos[1]) < 0.14) { const at = { x, y: P.height / 2 + LIFT / 2 + 0.02, z }, hit = (k) => R.intersectionWithShape(at, q0, shape(k), undefined, P.col.collisionGroups(), undefined, undefined, solid); ok = hit(0) ? 0 : hit(1) ? 1 : 2; } }
    cache.set(key, { ok, t: W.t + TTL * (0.7 + 0.6 * ((ix * 7 + iz * 13 & 15) / 15)) }); return ok;
  }
  const near = (p, r) => { let best = null, bd = 1e9; const gx = Math.round(p[0] / C), gz = Math.round(p[2] / C), n = Math.ceil(r / C); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const d = Math.hypot((gx + i) * C - p[0], (gz + j) * C - p[2]); if (d < bd && d <= r && free(gx + i, gz + j)) { bd = d; best = [gx + i, gz + j]; } } return best; };
  function find(a, b) {
    const s = near(a, 1.7), e = near(b, 2.4); if (!s || !e) return null; const key = (x, z) => x * 4096 + z, heap = [], push = (n) => { let i = heap.push(n) - 1; while (i) { const u = (i - 1) >> 1; if (heap[u].f <= heap[i].f) break; [heap[u], heap[i]] = [heap[i], heap[u]]; i = u; } }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let m = i * 2 + 1; if (m >= heap.length) break; if (heap[m + 1]?.f < heap[m].f) m++; if (heap[i].f <= heap[m].f) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
    const S = { x: s[0], z: s[1], g: 0, f: 0, up: null }, best = new Map([[key(...s), 0]]); push(S); let end = null, n = 0, close = S, cd = 1e9;
    while (heap.length && n++ < MAX) { const c = pop(); if (c.g > (best.get(key(c.x, c.z)) ?? 1e9) + 1e-6) continue; const left = Math.hypot(c.x - e[0], c.z - e[1]); if (left < cd) { cd = left; close = c; } if (left < 0.5) { end = c; break; }
      for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { if (!dx && !dz) continue; const x = c.x + dx, z = c.z + dz, o = free(x, z); if (!o || dx && dz && (!free(c.x + dx, c.z) || !free(c.x, c.z + dz))) continue; const gg = c.g + Math.hypot(dx, dz) * (o > 1 ? 1 : 1.9), k = key(x, z); if (gg >= (best.get(k) ?? 1e9)) continue; best.set(k, gg); push({ x, z, g: gg, f: gg + Math.hypot(x - e[0], z - e[1]), up: c }); } }
    const line = []; for (let c = end ?? close; c; c = c.up) line.unshift([c.x * C, 0, c.z * C]); const clear = (p, q) => { const d = flat(p, q), m = Math.ceil(d / (C * 0.5)); for (let i = 0; i <= m; i++) { const k = i / m || 0; if (free(Math.round((p[0] + (q[0] - p[0]) * k) / C), Math.round((p[2] + (q[2] - p[2]) * k) / C)) < 2) return false; } return true; };
    const out = [line[0]]; let i = 0; while (i < line.length - 1) { let j = line.length - 1; while (j > i + 1 && !clear(line[i], line[j])) j--; out.push(line[j]); i = j; } if (flat(out[0], a) < C * 1.5 && out.length > 1) out.shift(); out.ok = !!end; return out;
  }
  return { free, on: () => null, forget: () => cache.clear(),
    /** Углы дороги до точки; последний — место рядом с ней. */
    to(to) { fresh(); return find(P.pos, to) ?? [[...to]]; } };
}
