/* src/paws.js — огромные лапы в кадре. Картинки вырезаны из целевого кадра (tools/art/cut.py), двигает их код: удар, хватка, шаг и — главное — жест: лапа идёт за пальцем игрока.
   Это слой поверх мира, под надписями: кадра не стоит. Вещь в лапе — настоящая, из мира. */
const art = (n) => new URL(`./art/${n}.webp`, import.meta.url).href, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export function createPaws({ g, T, core }) {
  const { view, player: P, THREE } = g, root = document.getElementById('iam'), box = Object.assign(document.createElement('div'), { className: 'paws', innerHTML: `<span class="l"><img src="${art('paw-open')}" alt=""><img class="h" src="${art('paw-hold')}" alt=""></span><span class="r"><img src="${art('paw-open-r')}" alt=""><img class="h" src="${art('paw-hold')}" alt=""></span>` }); root.insertBefore(box, g.hud.root);
  const E = [...box.children], D = { at: [-9, -9], kind: 'swat', walk: 0, x: 0, y: 0, hide: 0, gx: 0, gy: 0, g: 0, fist: [0, 0] }; let yaw = P.yaw, pitch = P.pitch;
  g.on('paw', (e) => { const i = e.side > 0 ? 1 : 0; D.at[i] = g.now; D.kind = e.kind; if (e.kind === 'big') D.at[1 - i] = g.now + 0.04; });
  const q = new THREE.Quaternion(), v = new THREE.Vector3(), e1 = new THREE.Euler();
  D.frame = (dt, now) => {
    const [X, Y] = view.size, k = (s) => 1 - Math.exp(-dt / s), dy = Math.atan2(Math.sin(P.yaw - yaw), Math.cos(P.yaw - yaw)), dp = P.pitch - pitch; yaw = P.yaw; pitch = P.pitch; if (dt > 0) { D.x += (clamp(dy / dt * 9, -40, 40) - D.x) * k(0.1); D.y += (clamp(-dp / dt * 7, -20, 20) - D.y) * k(0.1); }
    const sp = Math.hypot(P.vel?.[0] ?? 0, P.vel?.[2] ?? 0), mv = clamp(sp / 3); D.walk += sp * dt * 2.1; const cine = T.cine || P.hide || T.show ? 1 : 0; D.hide += (cine - D.hide) * k(0.18);
    const a = T.cur, F = T.F, drag = a?.per === 'drag' && F, pull = drag && (a.way === 'down' || a.way === 'up'), want = drag ? 1 : 0; D.g += (want - D.g) * k(0.09); if (drag) { D.gx += ((pull ? 0 : clamp(F.x, -0.6, 0.6) * Y) - D.gx) * k(0.03); D.gy += ((pull ? F.pull * (a.way === 'down' ? 1 : -1) : 0) - D.gy) * k(0.03); } else { D.gx *= Math.exp(-dt / 0.15); D.gy *= Math.exp(-dt / 0.15); }
    const S = Math.min(1.1, X / 844), squeeze = a?.icon === 'fist' ? clamp(T.k / a.need) : 0, run = T.dash ? 1 : 0;
    for (const [i, el] of E.entries()) {
      const s = i ? 1 : -1, t = now - D.at[i], len = D.kind === 'big' ? 0.5 : 0.36, h = t >= 0 && t < len ? Math.sin(t / len * Math.PI) : 0, w = Math.sin(D.walk + (i ? Math.PI : 0)), one = drag && !pull && i === 0 ? 0 : 1; let x = D.x * 0.6, y = 96 + D.y + Math.sin(now * 1.2 + i * 2) * 3, r = 0, z = 1;
      y += mv * (-26 * Math.max(0, w)); x += mv * s * -5 * w; if (run) { y -= 30 + 34 * w; }
      if (h) { if (D.kind === 'grab') { y -= 128 * h; x -= s * 60 * h; z = 1 + 0.1 * h; } else { const u = clamp(t / len) * 2 - 0.5; x -= s * (D.kind === 'big' ? 340 : 270) * clamp(u, 0, 1.2) * (h > 0 ? 1 : 0) * Math.min(1, h * 1.6); y -= (D.kind === 'big' ? 175 : 140) * h; r = -s * 30 * h; z = 1 + (D.kind === 'big' ? 0.28 : 0.16) * h; } }
      if (D.g > 0.01) { y += (one ? (pull ? -200 + D.gy * (a?.way === 'up' ? 80 : 165) : a?.way === 'strum' ? -64 : -118) : 20) * D.g; x += D.g * (pull ? -s * 74 : one ? -150 + D.gx : 0); r += D.g * (one && !pull ? D.gx * 0.05 : 0); } if (squeeze) { y -= 120; x -= s * 84 * (0.5 + squeeze * 0.5) - Math.sin(now * 40) * 3 * squeeze; }
      if (P.held && i) { y -= 84; x -= 60; } y += D.hide * 220;
      const reach = drag && !pull && i ? 1 : 0; if (reach !== D.reach && i) el.classList.toggle('reach', !!(D.reach = reach)); const fist = pull || squeeze > 0.3 || P.held && i || D.kind === 'grab' && h > 0.4 && t > len * 0.5 ? 1 : 0; if (fist !== D.fist[i]) { D.fist[i] = fist; el.classList.toggle('fist', !!fist); }
      if (fist) { x += s * 104; y += 26; } el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${(S * z).toFixed(3)})`;
    }
    const h = P.held; if (h) { const m = view.meshOf(h), c = view.camera, big = Math.max(0.12, h.size ?? 0.15); m.visible = true; v.set(0.16 + D.x * 0.0006, -0.1 - D.y * 0.0006 + Math.sin(D.walk) * 0.008 * mv, -0.5 - big * 0.5).applyQuaternion(c.quaternion).add(c.position); m.position.copy(v); m.quaternion.copy(c.quaternion).multiply(q.setFromEuler(e1.set(0.25, 0.5 + Math.sin(now * 2) * 0.06, 0.1))); m.updateMatrixWorld?.(); }
  };
  return D;
}
