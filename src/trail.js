/* src/trail.js — след: светлячки летят по проходимой дороге к цели дела, а в тревогу — к ближайшему укрытию. Они же метка: тап по ним, по значку у цели и по стрелке у края ведёт сам.
   Видны после нового дела и если стоишь без дела. */
import { CFG } from './content.js';
const FLIES = 72, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export function createTrail({ g, T, tap }) {
  const { THREE, view, player: P } = g, S = { on: 0, until: 0, path: [], pts: [] }; let planAt = 0, still = 0, last = [...P.pos];
  // ---------- светлячки: мягкие точки, каждая мигает сама ----------
  const sg = new THREE.BufferGeometry(), sp = new Float32Array(FLIES * 3), sk = new Float32Array(FLIES); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('k', new THREE.BufferAttribute(sk, 1));
  const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { a: { value: 0 }, px: { value: 400 } },
    vertexShader: 'attribute float k; varying float v; uniform float px; void main(){ v = k; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; gl_PointSize = min(px * .2, px * (.05 + .05 * k) / max(.6, -p.z * .5)); }',
    fragmentShader: 'varying float v; uniform float a; void main(){ float d = length(gl_PointCoord - .5) * 2., core = smoothstep(.34, .1, d), halo = pow(max(1. - d, 0.), 2.4); gl_FragColor = vec4(mix(vec3(.9, .5, .06), vec3(1., .8, .3), core) * (halo * .7 + core * .9), a * v * (halo + core)); }' });
  const dots = new THREE.Points(sg, sm); dots.frustumCulled = false; dots.renderOrder = 7; view.scene.add(dots); const seeds = Array.from({ length: FLIES }, () => [g.rng(), g.rng() - 0.5, g.rng() - 0.5, 0.035 + g.rng() * 0.06, g.rng() * 6.28]);
  // ---------- значок у цели и стрелка у края ----------
  const e = Object.assign(document.createElement('button'), { className: 'trail-tag', type: 'button', innerHTML: '<i><svg viewBox="0 0 40 40"><path d="M9 6 31 20 9 34l5-14Z"/></svg></i><b></b>' }); g.hud.root.append(e); e.setAttribute('aria-label', 'Follow the fireflies'); const label = e.querySelector('b'); let ex = 0, ey = 0, shown = false;
  e.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); tap(); });
  S.call = (sec = CFG.show) => { S.until = Math.max(S.until, g.now + sec); planAt = 0; };
  g.on('card', () => g.after(0.1, () => S.call())); g.on('late', () => S.call(20));
  /** Точка дороги на доле k: сглажено, в воздухе, с волной. */
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(0, 0, 1)], false, 'centripetal'), v = new THREE.Vector3();
  const plan = (goal) => { const foot = T.foot() ?? goal, p = T.road.to(foot), f = [-Math.sin(P.yaw), -Math.cos(P.yaw)], y0 = P.pos[1] + P.eye, l = [new THREE.Vector3(P.pos[0] + f[0] * 1.3, y0 - 0.5, P.pos[2] + f[1] * 1.3), new THREE.Vector3(P.pos[0] + f[0] * 2.2, y0 - 0.6, P.pos[2] + f[1] * 2.2)]; const pts = [...p]; while (pts.length > 1 && flat(pts[0], P.pos) < 0.9) pts.shift(); pts.forEach((c, i) => { const end = i === pts.length - 1; if (end && flat(c, goal) < 0.2 || i === 0 && end) return; l.push(new THREE.Vector3(c[0], (c[1] || 0) + 1 + 0.25 * Math.sin(i * 2.1), c[2])); }); l.push(new THREE.Vector3(...goal)); if (flat(goal, P.pos) < 1.1) l.splice(1, l.length - 2); curve.points = l; curve.updateArcLengths(); S.len = curve.getLength(); S.hint = pts[0]; };
  /** Рядом ли палец с лентой на экране (px). */
  S.hit = (x, y) => S.on > 0.3 && S.pts.some((p) => Math.hypot(p[0] - x, p[1] - y) < 34);
  S.frame = (dt, now, hide) => {
    const goal = hide ? null : T.goal(); if (flat(last, P.pos) > 0.25) { last = [...P.pos]; still = now; } const wants = goal && (now < S.until || now - still > CFG.idle || T.go.on), near = goal && (flat(goal, P.pos) < 0.7 || !!T.now && T.plan === 'act'); S.want = !!wants; S.on += ((wants && !near ? 1 : 0) - S.on) * (1 - Math.exp(-dt / 0.18));
    dots.visible = S.on > 0.02 && !!goal; S.pts.length = 0;
    if (dots.visible) {
      if (now > planAt || P.move[0] || P.move[1]) { planAt = now + 0.2; plan(goal); } sm.uniforms.a.value = S.on; sm.uniforms.px.value = view.size[1] * view.renderer.getPixelRatio();
      for (let i = 0; i < FLIES; i++) { const [a, b, c, r, f] = seeds[i], k = (a + now * r) % 1, e = Math.min(1, k * 9, (1 - k) * 9); curve.getPointAt(k, v); v.x += b * 0.7 * e + Math.sin(now * 1.3 + f) * 0.1; v.y += c * 0.6 * e + Math.sin(now * 2.1 + f * 2) * 0.09; v.z += b * c * 1.4 * e + Math.cos(now * 1.1 + f) * 0.1; sp.set([v.x, v.y, v.z], i * 3); sk[i] = e * (0.35 + 0.65 * Math.max(0, Math.sin(now * 2.6 + f * 3))); if (i % 3 === 0) { const h = view.toScreen([v.x, v.y, v.z]); if (h.front) S.pts.push([h.x, h.y]); } }
      sg.attributes.position.needsUpdate = sg.attributes.k.needsUpdate = true;
    }
    // значок
    const on = !!goal && T.plan !== 'act' && T.plan !== 'run' && !T.cine && !P.seat && !T.busy; if (on !== shown) { shown = on; e.classList.toggle('on', on); } if (!on) return;
    // цель за стволом или шатром — значок стоит на повороте дороги, а не просвечивает сквозь стену
    if (now > (S.cornerAt ?? 0)) { S.cornerAt = now + 0.3; S.corner = null; if (CFG.hands.on && flat(goal, P.pos) > 4 && !g.W.ray([P.pos[0], P.pos[1] + P.eye, P.pos[2]], goal, { onlyStatic: true }).clear) { const l = T.road.to(T.foot() ?? goal), i = l.findIndex((q) => flat(q, P.pos) > 3.2); if (i >= 0 && i < l.length - 1) S.corner = [l[i][0], 1.3, l[i][2]]; } }
    const aim = S.corner ?? [goal[0], goal[1] + 0.35, goal[2]], [X, Y] = view.size, p = view.toScreen(aim), D = flat(goal, P.pos), yaw = Math.atan2(-(aim[0] - P.pos[0]), -(aim[2] - P.pos[2])) - P.yaw, right = Math.sin(yaw) < 0, inside = p.front && p.x > 70 && p.x < X - 190 && p.y > 96 && p.y < Y - 90, out = !inside && !(p.front && p.x > 70 && p.x < X - 190), tx = inside || !out ? Math.max(70, Math.min(X - 190, p.x)) : right ? X - 176 : 62, ty = out ? Y * 0.46 : Math.max(110, Math.min(Y - 90, p.y)), k = 1 - Math.exp(-dt * (out ? 14 : 26)); ex += (tx - ex) * k; ey += (ty - ey) * k;
    e.classList.toggle('out', out); e.style.setProperty('--a', out ? (right ? '0deg' : '180deg') : '90deg'); e.classList.toggle('run', !!T.refuge()); e.style.transform = `translate(${ex.toFixed(1)}px, ${ey.toFixed(1)}px)`; const w = T.go.on ? '' : g.lang === 'ru' ? 'Иди · ' : 'Go · ', txt = `${w}${D.toFixed(0)} ${g.lang === 'ru' ? 'м' : 'm'}`; if (txt !== S.txt) label.textContent = S.txt = txt;
  };
  return S;
}
