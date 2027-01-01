/* src/shot.js — снимок: главная шутка игры. Кадр глазами камеры, в нём бигфут в позе «меня застукали», вещь в лапе, смаз ровно по вердикту ядра,
   а сверху — плёнка того, кто снимал: телефон, ловушка, прибор ночного видения, семейный штатив.
   Китовый g.photo снимает тело игрока без позы и настроения, поэтому здесь своё тело (та же фигура кита) и view.shoot. */
import { bigfootLook } from './people.js';
const { hypot, atan2, sin, cos, max, min, PI } = Math, clamp = (v, a, b) => max(a, min(b, v)), lerp = (a, b, k) => a + (b - a) * k;

// поза и лицо: как двигался → что видно. Первое подходящее; внутри — по очереди, чтобы не повторялось
const ACTS = {
  sharp: [['wave', 'happy'], ['think', 'smug'], ['shrug', 'surprised'], ['crossed', 'smug'], ['cheer', 'happy'], ['point', 'suspicious'], ['surprised', 'surprised']],
  air: [['cheer', 'happy'], ['panic', 'panic'], ['dance', 'happy']],
  roar: [['cheer', 'angry']],
  run: [['panic', 'panic'], ['idle', 'happy'], ['cheer', 'surprised'], ['idle', 'surprised'], ['dance', 'happy'], ['fists', 'suspicious']],
  held: [['cheer', 'happy'], ['cheer', 'panic'], ['cheer', 'smug'], ['cheer', 'surprised']],
  still: [['idle', 'suspicious'], ['surprised', 'surprised']],
};
const FILM = { person: { tint: '#ff9a5a', k: 0.1, tilt: 5 }, tripod: { tint: '#ffb060', k: 0.16, tilt: 0 }, trap: { mono: '#9fd8c0', tilt: 0 }, night: { mono: '#7dff8a', tilt: 3 } };

/** have('bigfoot') — фигура цеха; нет её — лепная. Фигура живёт за краем леса и видна только в момент съёмки. */
export function createShots(g, { model = null } = {}) {
  const { W, view, THREE } = g, P = g.player, H = 2.6, far = [-60, 0, -60], me = g.npc.add({ id: 'me', tag: 'me', at: far, height: H, radius: 0.3, auto: false, voice: 'man', walk: 'stomp', ...(model ? { model } : { look: bigfootLook() }) }), hidden = []; let turn = 0, count = 0; me.show(false); me.item = null;
  const fig = () => me.figure.outer;
  const grain = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const v = 90 + g.rng() * 165; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; })();

  function pose(e) {
    const air = P.pos[1] > 0.3 || e.pos[1] > 0.3, item = P.held?.kind === 'prop' ? P.held : null, sharp = e.verdict === 'sharp', set = sharp && !item ? 'sharp' : e.roared ? 'roar' : air ? 'air' : item ? 'held' : e.verdict === 'empty' ? 'still' : 'run', list = ACTS[set], [arm, mood] = list[turn++ % list.length];
    const n = me.body, v = e.move, sp = hypot(v[0], v[2]), toCam = atan2(e.from[0] - e.pos[0], e.from[2] - e.pos[2]);
    // бежит боком к камере, а смотрит в неё — как на том самом кадре 1967 года
    n.pos = [...e.pos]; n.prev = [...e.pos]; n.yaw = n.prevYaw = sharp || sp < 0.12 ? toCam + 0.35 : atan2(v[0], v[2]); n.look = [e.from[0], e.from[1], e.from[2]]; n.vel = sp < 0.12 ? 0 : 5; n.gait = P.stepped;
    me.mood(mood).pose(arm); if (me.item) { me.item.removeFromParent(); me.item = null; }
    // добычу несёт над головой: видно с любой стороны, и это смешно само по себе
    if (item) { const m = view.modelMesh(item.model), b = item.model.box, big = max(...b.h) * 2, long = b.h[1] > max(b.h[0], b.h[2]) * 1.7, k = clamp(1 / big, 1, 4), hold = new THREE.Group(), tilt = new THREE.Group(); m.position.set(-b.c[0] * k, -b.c[1] * k, -b.c[2] * k); m.scale.setScalar(k); tilt.add(m); if (long) tilt.rotation.z = 1.15; hold.add(tilt); { const half = (long ? b.h[0] + 0.12 : b.h[1]) * k; hold.lift = H * 1.02 + half; hold.top = H * 1.04 + half * 2; } hold.rotation.y = n.yaw + (b.h[2] > b.h[0] * 1.4 ? 0 : PI / 2) + 0.25; view.scene.add(hold); me.item = hold; }
    for (let i = 0; i < 18; i++) me.frame(1, W.t + i * 0.03, 0.05);
    return { air, sp };
  }
  /** e — событие photo ядра. Возвращает готовую картинку-canvas. size — сторона в пикселях. */
  function take(q, { size = 640, film = true } = {}) {
    if (q.of) { const n = W.npc(q.of), d = hypot(n.pos[0] - q.from[0], n.pos[2] - q.from[2]), raw = view.shoot(W.lens({ from: q.from, at: [n.pos[0], n.height * 0.68, n.pos[2]], fov: clamp(2 * atan2(0.95, d) * 180 / PI, 16, 74), aspect: 1 }), { size: [size, size], frames: 1 }); return film ? develop(raw, { verdict: 'sharp', camKind: 'trap', cam: String(q.who), owner: q.who, id: ++count }, FILM.trap, size) : raw; }      // в кадре не бигфут
    const e = { verdict: q.r.verdict, why: q.r.why, pos: q.pos, from: q.from, move: q.vel.map((v) => v * 0.16), owner: q.who, camKind: q.cam === 'growl' ? 'person' : q.cam, cam: String(q.who), id: ++count, yaw: Math.atan2(q.pos[0] - q.from[0], q.pos[2] - q.from[2]), roared: q.cam === 'growl' && q.r.verdict === 'sharp' };
    if (q.gap && e.verdict === 'blurry') { const [u, v] = q.gap, m = [(u[0] + v[0]) / 2, (u[2] + v[2]) / 2], l = hypot(m[0] - e.from[0], m[1] - e.from[2]) || 1; e.pos = [m[0] + (m[0] - e.from[0]) / l * 1.1, 0, m[1] + (m[1] - e.from[2]) / l * 1.1]; }      // на семейном снимке бигфут — в просвете между Линдой и Джошем, а не за спиной
    // между камерой и бигфутом куст или гриль — шаг ближе: на снимке должен быть он, а не куст
    if (q.cam !== 'tripod') { const c = e.from, b = e.pos, full = hypot(b[0] - c[0], b[2] - c[2]); for (const k of [0, 0.15, 0.3, 0.45, 0.6, 0.7]) { const q0 = [lerp(c[0], b[0], k), c[1], lerp(c[2], b[2], k)]; if (k && full * (1 - k) < 2.3) break; e.from = q0; if ([0.7, 1.5, 2.2].every((h) => W.ray(q0, [b[0], b[1] + h, b[2]], { ignore: [q.who, ...(P.held ? [P.held.id] : [])] }).clear)) break; } }
    const { sp } = pose(e), n = me.body, loot = me.item, tall = loot ? loot.top : H, kind = e.owner === 'dale' && e.camKind === 'person' ? 'night' : e.camKind, F = FILM[kind] ?? FILM.person;
    const d = max(1.2, hypot(e.pos[0] - e.from[0], e.pos[2] - e.from[2])), out = e.why === 'out', wide = kind === 'tripod', side = e.move[0] * (e.from[2] - e.pos[2]) - e.move[2] * (e.from[0] - e.pos[0]) > 0 ? 1 : -1;
    const ux = (e.pos[0] - e.from[0]) / d, uz = (e.pos[2] - e.from[2]) / d, from = [e.from[0] + ux * min(0.4, d * 0.2), e.from[1], e.from[2] + uz * min(0.4, d * 0.2)], lead = out ? 0 : wide ? 0 : 0.35 * side;
    const at = q.group ? [q.group[0], 1.5, q.group[2]] : out ? [e.from[0] + sin(e.yaw) * 6, 1.4, e.from[2] + cos(e.yaw) * 6] : [e.pos[0] - uz * lead, e.pos[1] + tall * 0.52, e.pos[2] + ux * lead];
    let fit = 0; if (!q.group && !out && !wide) { const dd = max(0.9, d - min(0.4, d * 0.2)), up = atan2(e.pos[1] + (loot ? loot.top : H * 1.14) - from[1], dd), dn = atan2(e.pos[1] - from[1], dd); fit = clamp((up - dn) * 1.27 * 180 / PI, 13, 96); at[1] = from[1] + Math.tan((up + dn) / 2) * dd; }      // голова и ступни в кадре с любого расстояния
    const fov = fit ? fit : q.group ? 52 : out ? 64 : clamp(2 * atan2(tall / (wide ? 0.5 : 0.62) / 2, d) * 180 / PI, wide ? 34 : 13, 88), L = W.lens({ from, at, fov, aspect: 1 });
    const N = e.verdict === 'sharp' ? 1 : size > 400 ? 14 : 9, p0 = [...n.pos], g0 = n.gait, t0 = W.t + 0.6, len = hypot(...e.move) || 1, k = e.verdict === 'blurry' ? clamp(d * 0.085, 0.24, 0.6) / len : 1;      // смаз видно всегда, но силуэт, поза и вещь угадываются
    fig().visible = true; const was = hidden.map((o) => o.visible); hidden.forEach((o) => { o.visible = false; });
    me.frame(1, t0, 0.02); const o0 = fig().position.clone(); void g0; void p0;      // тело едет целиком: поза остаётся узнаваемой, смаз — ровно по ходу
    const raw = view.shoot(L, { size: [size, size], frames: N, before: (i) => { const u0 = N > 1 ? i / (N - 1) - 0.5 : 0, u = Math.sign(u0) * (2 * Math.abs(u0)) ** 3.4 / 2; fig().position.set(o0.x + e.move[0] * u * k, o0.y + e.move[1] * u * k, o0.z + e.move[2] * u * k); if (loot) loot.position.set(n.pos[0] + e.move[0] * u * k, n.pos[1] + loot.lift, n.pos[2] + e.move[2] * u * k); fig().updateMatrixWorld(true); } });
    fig().visible = false; n.pos = [...far]; n.prev = [...far]; n.look = null; n.vel = 0; if (loot) { loot.removeFromParent(); me.item = null; } hidden.forEach((o, i) => { o.visible = was[i]; });
    return film ? develop(raw, e, F, size) : raw;
  }
  // плёнка: наклон, цвет, зерно, вспышка, углы, штамп
  function develop(raw, e, F, S) {
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), tilt = (F.tilt ?? 0) * (e.id % 2 ? 1 : -1) * PI / 180, blurry = e.verdict === 'blurry';
    x.save(); x.translate(S / 2, S / 2); x.rotate(tilt); const z = 1 + Math.abs(tilt) * 1.9; x.scale(z, z); x.drawImage(raw, -S / 2, -S / 2, S, S);
    if (blurry && e.camKind !== 'tripod') { const s = max(24, S / 9 | 0), t = document.createElement('canvas'); t.width = t.height = s; const y = t.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(raw, 0, 0, s, s); x.globalAlpha = 0.26; x.imageSmoothingQuality = 'high'; x.drawImage(t, -S / 2, -S / 2, S, S); } x.restore();
    const fill = (mode, col, a) => { x.globalCompositeOperation = mode; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, S, S); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; };
    if (F.mono) { fill('saturation', '#808080', 1); fill('screen', '#ffffff', 0.12); fill('multiply', F.mono, 1); } else { fill('soft-light', F.tint, F.k * 2); if (e.camKind !== 'tripod') { const f = x.createRadialGradient(S / 2, S * 0.45, S * 0.05, S / 2, S / 2, S * 0.62); f.addColorStop(0, 'rgba(255,250,225,.30)'); f.addColorStop(1, 'rgba(255,250,225,0)'); x.globalCompositeOperation = 'screen'; x.fillStyle = f; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'source-over'; } }
    x.globalCompositeOperation = 'overlay'; x.globalAlpha = F.mono ? 0.3 : 0.16; x.fillStyle = x.createPattern(grain, 'repeat'); x.save(); x.scale(S / 420, S / 420); x.fillRect(0, 0, 420, 420); x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const v = x.createRadialGradient(S / 2, S / 2, S * 0.42, S / 2, S / 2, S * 0.74); v.addColorStop(0, 'rgba(20,10,35,0)'); v.addColorStop(1, 'rgba(20,10,35,.62)'); x.fillStyle = v; x.fillRect(0, 0, S, S);
    const u = S / 100, clock = `${9 + (e.id / 40 | 0) % 3}:${String((13 + e.id * 7) % 60).padStart(2, '0')} PM`; x.textBaseline = 'alphabetic';
    if (e.camKind === 'trap') { x.fillStyle = '#10130f'; x.fillRect(0, S - 12 * u, S, 12 * u); x.fillStyle = '#e9ffe9'; x.font = `800 ${5 * u}px ui-monospace, monospace`; x.textAlign = 'left'; x.fillText(`CAM ${e.cam.slice(-1)}  ●  48°F`, 3 * u, S - 5.2 * u); x.textAlign = 'right'; x.fillText(clock, S - 3 * u, S - 5.2 * u); }
    else if (F.mono) { x.strokeStyle = '#d8ffd8'; x.lineWidth = 0.7 * u; x.beginPath(); x.moveTo(S / 2 - 6 * u, S / 2); x.lineTo(S / 2 + 6 * u, S / 2); x.moveTo(S / 2, S / 2 - 6 * u); x.lineTo(S / 2, S / 2 + 6 * u); x.stroke(); x.fillStyle = '#d8ffd8'; x.font = `800 ${5 * u}px ui-monospace, monospace`; x.textAlign = 'left'; x.fillText('NIGHT-O-VISION 3000', 4 * u, 9 * u); }
    else { x.fillStyle = '#ffb13d'; x.font = `800 ${5 * u}px ui-monospace, monospace`; x.textAlign = 'right'; x.shadowColor = '#ff5a00'; x.shadowBlur = 1.5 * u; x.fillText(clock, S - 4 * u, S - 4.5 * u); x.shadowBlur = 0; }
    if (e.camKind === 'person' && (e.id * 7) % 5 === 0) { const t = x.createRadialGradient(S * 0.06, S * 0.94, 0, S * 0.02, S, S * 0.3); t.addColorStop(0, '#f0a07c'); t.addColorStop(0.72, '#e88f6c'); t.addColorStop(1, 'rgba(232,143,108,0)'); x.fillStyle = t; x.fillRect(0, 0, S, S); }      // палец на объективе
    return c;
  }
  return { take, hide: (o) => hidden.push(o), me };
}
