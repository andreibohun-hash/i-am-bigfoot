/* I Am Bigfoot — сборка игры на ките: глава, правила, лапы, снимок, экран, урок, читы. Какая глава — chapters.js, мир — play.js, числа — content.js. Грузится одна глава: следующая — новой загрузкой страницы, память телефона свободна. */
import { createGame } from '../kit/index.js';
import { CHAPTERS, SAVE, bootChapter, chapterOf } from './chapters.js';
import { playerOf, buildScene } from './scene.js';
import { loadAssets } from './assets.js';
import { createCore } from './core.js';
import { createPlay } from './play.js';
import { createTrail } from './trail.js';
import { createPaws } from './paws.js';
import { createShots } from './shot.js';
import { createSound } from './sound.js';
import { createUi, ICON } from './ui.js';
import { createStall } from './stall.js';
import { createCue } from './cue.js';
import { GEAR } from './people.js';

const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('./ui.css', import.meta.url).href }), cssOk = new Promise((ok) => { css.onload = css.onerror = ok; });
const CHN = bootChapter(), CH = CHAPTERS[CHN - 1], { BOOK, MENU } = CH, { ORDER, FINAL, key: KEY } = BOOK;
const g = await createGame({
  id: SAVE, hook: 'I_AM_BIGFOOT', title: { en: 'I Am Bigfoot', ru: 'Я — Бигфут' }, langs: ['en', 'ru'], theme: CH.THEME, player: { ...playerOf(BOOK), arms: 'none', quickTurn: true }, seed: 7, save: { ch: 1, ...Object.fromEntries(CHAPTERS.map((M) => [M.BOOK.key, {}])) },
  buttons: [{ id: 'act', icon: ICON.paw, label: 'Act', key: 'e' }, { id: 'growl', icon: ICON.roar, label: 'Growl', key: 'f' }, { id: 'grab', icon: ICON.grab, label: 'Grab', key: 'q' }, 'jump'],
  text: { ru: { Growl: 'Рык', Jump: 'Прыжок', Grab: 'Взять' } },
});
document.documentElement.lang = g.lang; document.head.append(css); await cssOk;
const { player: P, W } = g, A = await loadAssets(g, BOOK.place), S = buildScene(g, { ...A, book: BOOK, build: CH.build }), nofail = () => !!g.nofail && !g.tutor?.active || !!g.save.data.nofail;
if (g.save.data.ch !== CHN) g.save.patch({ ch: CHN });
const core = createCore({ book: BOOK, emit: (k, d) => g.emit(k, d), save: g.save.data[KEY] ?? {}, nofail }), T = createPlay({ g, core, S, chapter: CH.create }); T.GEAR = GEAR; W.main = () => null; W.mainWill = () => null; W.tap = () => null; g.view.hideTarget = true;
const go = () => { if (T.seeking()) { T.sense(); return; } if (!T.go.on) { jam(); T.walk(); } }, trail = createTrail({ g, T, tap: go }), paws = createPaws({ g, T, core }), shots = createShots(g, { model: A.have('bigfoot') ? 'bigfoot' : null }), sound = createSound({ g, T, core }), ui = createUi({ g, core, T, trail, shots, tap: go }); createStall({ g }); const cue = createCue({ g, L: T.L }); const extra = CH.view?.({ g, core, T, S, shots });
/** Страховка: два тапа «иди», а с места не сдвинулся — «I’m stuck» сам. */
let J = null; function jam() { if (J && Math.hypot(J.p[0] - P.pos[0], J.p[2] - P.pos[2]) < 0.3 && g.now - J.t < 12 && !T.now) { if (++J.n >= 2 && !T.busy) { J = null; g.unstick?.(); } } else J = { p: [...P.pos], t: g.now, n: 1 }; }

// ---------- кнопки ----------
/** Новое касание главнее прошлого: потерянное «отпустил» не держит лапу занятой. */
const press = () => { if (T.holds) { T.flush(); T.release(true); } T.press(); };
g.on('button', (e) => { if (e.id === 'act') { if (e.down) press(); else T.release(); } if (!e.down) return; if (e.id === 'grab') T.hand(); if (e.id === 'growl') T.growl(); });

// ---------- палец: жест ведёт лапу, взмах во время писка — рывок, короткий тап по светлячкам — «иди» ----------
const cv = g.view.renderer.domElement, WALK = 0.4; let G = null, down = null, lookId = null;      // левее WALK рождается стик: там палец — это ноги
const gest = () => T.now?.per === 'drag' && T.plan === 'act';      // показали ладошку — жест работает, даже если это дело не с карточки
/** Пока пищит камера, любое касание — рывок: кнопка, стик, тап, взмах. Палец, который уже лежал на экране, тоже считается. */
const downs = new Set(); addEventListener('pointerdown', (e) => { if (e.target.closest?.('.menu-b, .overlay, .snap')) return; downs.add(e.pointerId); if (core.hunt.shot) T.run(); }, true); addEventListener('pointermove', (e) => { if (core.hunt.shot && e.buttons && downs.has(e.pointerId)) T.run(); }, true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, (e) => downs.delete(e.pointerId), true); g.on('beep', () => g.after(0.3, () => { if (downs.size && core.hunt.shot) T.run(); }));
/** «Замри» — большая кнопка или просто тап по экрану; палец лёг и не двигается — тоже. */
const still = () => core.hunt.on() && !core.hunt.shot && !T.frozen && !!T.C.shield?.(), ice = () => { press(); T.release(); };
const after = () => g.now - T.gripAt < 1.3 || T.busy;      // взмах вдогонку: дело только что сделано, а палец ещё машет — камеру он не крутит
addEventListener('pointerdown', (e) => {
  const [x, y] = g.display.at(e), btn = e.target.closest?.('.btn.main'), onCv = e.target === cv, free = !document.pointerLockElement; down = null;
  if (onCv && free && x > g.view.size[0] * WALK && (core.hunt.shot || gest())) { e.stopImmediatePropagation(); e.preventDefault(); T.go.stop('touch'); G = { id: e.pointerId, x, y, x0: x, own: true }; if (!core.hunt.shot) press(); return; }
  if (onCv && free && x > g.view.size[0] * WALK && after()) { e.stopImmediatePropagation(); e.preventDefault(); G = { id: e.pointerId, x, y, x0: x, own: true, idle: true }; return; }
  if (btn) { G = { id: e.pointerId, x, y, x0: x, own: false }; return; } if (!onCv) return; if (x <= g.view.size[0] * WALK || !T.go.on) T.go.stop('touch'); down = { x, y, t: e.timeStamp, on: still() && x > g.view.size[0] * WALK, id: e.pointerId }; if (x > g.view.size[0] * WALK) { lookId = e.pointerId; T.looking = true; }
}, true);
addEventListener('pointermove', (e) => { const Y = g.view.size[1]; if (document.pointerLockElement) { if (T.cur?.per === 'drag') T.finger(e.movementX / Y, e.movementY / Y); return; } if (down?.on && e.pointerId === down.id) { const [x, y] = g.display.at(e); if (Math.hypot(x - down.x, y - down.y) > 12) down.on = false; } if (!G || e.pointerId !== G.id) return; const [x, y] = g.display.at(e); if (G.own) e.stopImmediatePropagation(); if (G.idle && !core.hunt.shot) { if (!gest() || T.holds) return; G.idle = false; press(); } if (core.hunt.shot) { if (Math.abs(x - G.x0) > 34) T.run(Math.sign(x - G.x0)); } else T.finger((x - G.x) / Y, (y - G.y) / Y); G.x = x; G.y = y; }, true);
const up = (e) => { if (G && e.pointerId === G.id) { if (G.own) { if (!G.idle) T.release(); e.stopImmediatePropagation(); } G = null; return; } if (lookId === e.pointerId) { lookId = null; T.looking = false; } const d = down; down = null; if (e.type !== 'pointerup' || !d || e.timeStamp - d.t > 380) return; const [x, y] = g.display.at(e); if (Math.hypot(x - d.x, y - d.y) >= 12) return; if (still()) ice(); else if (trail.hit(x, y)) setTimeout(go, 0); }; addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
addEventListener('keydown', (e) => { if (core.hunt.shot && !e.repeat) T.run(); if (/^(Key[WASD]|Arrow)/.test(e.code)) { T.go.stop('key'); if (core.hunt.shot && /^(KeyA|KeyD|ArrowLeft|ArrowRight)$/.test(e.code)) T.run(/A$|Left$/.test(e.code) ? -1 : 1); } if (e.code === 'KeyG') go(); if (T.show && /^(KeyE|Space|Enter)$/.test(e.code)) T.closeShow(); }, true);

// ---------- следующее дело, сохранение ----------
let nextAt = g.now + 0.1, grabAt = 0; const keep = () => g.save.patch({ [KEY]: core.save() }); for (const k of ['deed', 'score', 'smashed', 'strike', 'nap', 'big.open', 'win']) g.on(k, keep);
g.onStep((dt, now) => { if (down?.on && performance.now() - down.t > 350) { down.on = false; if (still()) ice(); } if (!core.card && !core.won && !core.hunt.on() && !core.hunt.shot && !T.busy && !T.scene && now > nextAt) { T.next(); nextAt = now + 0.5; } if (now > grabAt) { grabAt = now + 0.15; T.grabbableNow = T.grabbable(); } });
g.onFrame((dt, now) => { T.mouse = !!document.pointerLockElement; bare(); paws.frame(dt, now); trail.frame(dt, now, T.over || T.busy || g.hud.opened || core.hunt.shot); sound.frame(dt, now); ui.frame(dt, now); cue.frame(now); extra?.frame(dt, now); zoom(dt); });
/** Ветки укрытия в ките — с ёлочными шариками и огоньками; в летнем лесу они ни к чему. */
const bare = () => { if (g.hides.phase || g.hides.near) g.view.front.getObjectByName('укрытие')?.traverse((o) => { if (o.isMesh && /^(Sphere|Cylinder)/.test(o.geometry.type)) o.visible = false; }); };
/** Зум сцены: «смотри на него». */
let zk = 0, zf = null; function zoom(dt) { const want = T.focus?.fov ?? (T.dash ? 78 : null); if (want) zf = want; zk += ((want ? 1 : 0) - zk) * (1 - Math.exp(-dt / 0.16)); g.view.fov = zk < 0.01 || !zf ? null : g.view.fovBase + (zf - g.view.fovBase) * zk; }

// ---------- конец главы ----------
const ru = g.lang === 'ru', LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V7.500a4 4 0 0 1 8 0v3"/></svg>', NEXT = CHAPTERS[CHN];
/** Другая глава — новой загрузкой: её место и люди вместо этих. go — сразу к делу. */
const enter = (n, go = null) => { keep(); g.save.patch({ ch: n }); location.hash = go ? 'skiptutor&go=' + go : ''; location.reload(); };
g.screen('win', async () => {
  const left = ORDER.length - core.count(), C = MENU.card(core), stay = { id: 'stay', label: left ? { en: `Keep going (${left} left)`, ru: `Дальше (ещё ${left})` } : { en: 'Smash some more', ru: 'Громить дальше' }, ...(NEXT && { kind: 'alt' }) };
  const r = await g.hud.card({ cls: 'end', image: ui.last?.toDataURL?.('image/jpeg', 0.85) ?? new URL('./art/loading.webp', import.meta.url).href, title: C.title, text: C.text, html: NEXT ? '' : `<div class="lock">${LOCK}<span>${C.soon[ru ? 1 : 0]}</span></div>`, buttons: [...(NEXT ? [{ id: 'next', label: { en: C.next[0], ru: C.next[1] } }] : []), stay, { id: 'again', label: { en: 'Play again', ru: 'Сначала' }, kind: 'alt' }] });
  if (r === 'next') enter(CHN + 1); else if (r === 'again') { g.save.patch({ [KEY]: {}, ...(CHN === 1 && { tutor: false }) }); location.hash = ''; location.reload(); } else free();
});
/** После победы место открыто: остальные дела и мелочь. */
function free() { T.resume(); const l = ORDER.find((id) => !core.isDone(id)); if (l) core.pick(l); g.goto('game'); }
g.on('chapter.end', () => { keep(); g.goto('win'); });

// ---------- читы ----------
const first = MENU.intro, quiet = () => { core.hunt.clear(g.now); T.go.stop(); g.hud.close?.(); if (g.tutor?.active) g.tutor.skip(); for (const id of first) if (!core.isDone(id)) core.finish(id); T.C.skip?.(); T.scene = null; };
const stand = (p, to) => { let at = null; for (const r of [1.5, 2, 2.6]) for (let i = 0; i < 16 && !at; i++) { const q = [p[0] + Math.sin(i * 0.393) * r, 0, p[2] + Math.cos(i * 0.393) * r], y = W.stand(q); if (y !== null && Math.abs(y) < 0.15) at = q; } at ??= S.spots.start; P.teleport(at, Math.atan2(-(to[0] - at[0]), -(to[2] - at[2])) * 180 / Math.PI); };
function jump(id) { if (id === 'start') { g.wipe(); return; } const n = chapterOf(id); if (n && n !== CHN) { enter(n, id); return; } const spot = MENU.places[id]?.[2]; if (spot) { quiet(); stand(S.spots[spot], S.spots[BOOK.lamp]); return; }
  if (first.includes(id)) { const i = ORDER.indexOf(id); g.save.patch({ [KEY]: { done: ORDER.slice(0, i) } }); location.hash = 'skiptutor'; location.reload(); return; } quiet();
  if (id === FINAL.id) { core.unlock(true); core.pick(id); stand(T.foot() ?? T.at(id), T.at(id)); return; }
  if (ORDER.includes(id)) { core.card = null; core.pick(id); const own = T.C.foot?.(id), f = own ?? T.foot(), p = T.at(id); if (f && (own || T.STEP[id]()?.stand)) P.teleport([f[0], 0, f[2]], Math.atan2(-(p[0] - f[0]), -(p[2] - f[2])) * 57.3); else stand(p, p); } }
g.cheats({
  go: () => CHAPTERS.flatMap((M, i) => [...[...M.BOOK.DEEDS, M.BOOK.FINAL].map((d) => ({ id: d.id, label: { en: d.title[0], ru: d.title[1] }, done: i + 1 === CHN ? core.isDone(d.id) : !!g.save.data[M.BOOK.key]?.done?.includes(d.id), group: { en: `Chapter ${i + 1}: pranks`, ru: `Глава ${i + 1}: пакости` } })), ...Object.entries(M.MENU.places).map(([id, [en, r]]) => ({ id, label: { en, ru: r }, group: { en: `Chapter ${i + 1}: places`, ru: `Глава ${i + 1}: места` } }))]), onGo: jump, onUnlock: (on) => { if (on) { quiet(); core.unlock(true); } }, onNofail: (on) => g.save.patch({ nofail: on }),
  extra: [{ id: 'visit', label: { en: 'Somebody’s coming', ru: 'Кто-то идёт' }, on: () => { core.hunt.last = -1e9; core.hunt.noise(g.now, { ...MENU.visit, pos: [...P.pos] }); } }, { id: 'photo', label: { en: 'Take a photo of me', ru: 'Сфоткайте меня' }, on: () => core.hunt.beep(g.now, { who: FINAL.owner, kind: 'person' }) }, { id: 'nap', label: { en: 'Ranger Rita', ru: 'Рейнджер Рита' }, on: () => T.nap() }, { id: 'legend60', label: { en: 'Legend 60 %', ru: 'Легенда 60 %' }, on: () => core.set(60) }],
});
if (core.count() === 0 && !core.won && g.flags.go === null) { core.pick(ORDER[0], true); } else if (!core.won) T.next(); else { const l = ORDER.find((id) => !core.isDone(id)); if (l) core.pick(l); }
const tutor = CH.tutor({ g, core, T, trail }); g.on('reset', () => location.reload());
Object.assign(window.I_AM_BIGFOOT ?? {}, { core, T, S, trail, paws, shots, ui, tutor, extra, free, jump }); await g.start(); if (window.I_AM_BIGFOOT) window.I_AM_BIGFOOT.ready = true;
