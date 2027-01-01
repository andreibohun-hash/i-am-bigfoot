/* src/core.js — правила главы без DOM и three.js: шкала «Legend», карточка дела, снимки и их авторы, счёт разбитого, сохранение.
   Наружу — события: score, card, deed, big.open, smashed, mark, shot, strike, nap, win. Кто ищет и кто снимает — hunt.js. */
import { CFG, MARKS } from './content.js';
import { createHunt } from './hunt.js';

/** book — таблицы главы (deeds1.js, deeds2.js). */
export function createCore({ book, emit = () => {}, save = {}, nofail = () => false }) {
  const { ORDER, FINAL } = book, cfg = { ...CFG.hunt, ...book.hunt }, K = { ...CFG.score, ...book.score }, C = { book, cfg, score: save.score ?? 0, done: new Set(save.done ?? []), card: null, smashed: save.smashed ?? 0, authors: new Set(save.authors ?? []), blurry: save.blurry ?? 0, evaded: save.evaded ?? 0, naps: save.naps ?? 0, wreck: save.wreck ?? 0, strikes: save.strikes ?? 0, won: !!save.won, unlocked: false };
  C.hunt = createHunt({ cfg, emit: (k, d) => { if (k === 'evaded' && C.evaded++ < K.evadeMax) add(K.evade, 'evade'); emit(k, d); } });
  const top = () => (C.won ? 100 : 99);
  function add(d, why) { const was = C.score; C.score = Math.max(0, Math.min(top(), C.score + d)); if (C.score !== was || why === 'nap') emit('score', { value: C.score, d: C.score - was, why }); if (!C.bigOpen && open()) { C.bigOpen = true; emit('big.open', {}); if (!C.won) C.pick(FINAL.id); } }
  const open = () => C.done.has(book.need) && (C.unlocked || C.score >= K.final || ORDER.every((id) => C.done.has(id)));
  C.goal = K.final; C.bigOpen = !!save.bigOpen || C.won; C.add = add;
  C.pick = (id, auto = false) => { if (!id || C.card === id || C.done.has(id)) return false; C.card = id; emit('card', { id, auto }); return true; };
  /** Следующее дело: первые три — по порядку, дальше ближнее из трёх. */
  C.next = (dist = () => 0) => { if (C.won) { C.card = null; emit('card', { id: null }); return null; } const l = C.bigOpen ? [FINAL.id] : ORDER.filter((id) => !C.done.has(id)).slice(0, 3), id = l.length < 3 || C.done.size < 3 ? l[0] : l.slice().sort((a, b) => dist(a) - dist(b))[0]; C.card = null; if (id) C.pick(id, true); return id ?? null; };
  C.finish = (id) => { if (C.done.has(id)) return false; C.done.add(id); if (id === FINAL.id) { C.won = true; add(100, 'big'); emit('win', {}); } else { emit('deed', { id, n: C.count(), of: ORDER.length }); add(K.deed, id); } if (C.card === id) C.card = null; return true; };
  C.isDone = (id) => C.done.has(id); C.count = () => ORDER.filter((id) => C.done.has(id)).length;
  /** Свободный погром: каждая per-я вещь, отметки и серии платят проценты, но не больше четверти шкалы. */
  const pay = C.pay = (d, why) => { d = Math.min(d, K.wreckMax - C.wreck); if (d > 0) { C.wreck += d; add(d, why); } };
  C.smash = (n = 1) => { if (n <= 0) return; const was = C.smashed; C.smashed += n; emit('smashed', { n: C.smashed }); for (const [m, name] of MARKS) if (was < m && C.smashed >= m) { emit('mark', { n: m, name }); pay(K.mark, 'mark'); } pay(Math.floor(C.smashed / K.per) - Math.floor(was / K.per), 'wreck'); };
  /** Снимок сделан. r — вердикт lens.js; who — автор; free — чёткий здесь не считается поимкой (семейный штатив, урок, дядя Боб). → очки */
  C.shot = ({ who, kind, r, free = false }) => {
    let d = 0, strike = 0; if (r.verdict === 'blurry') { const fresh = !C.authors.has(who); C.authors.add(who); d = fresh ? K.first : C.blurry < K.blurMax + C.authors.size ? K.blur : 0; C.blurry++; if (d) add(d, 'photo'); emit('shot', { who, cam: kind, verdict: 'blurry', fresh, d }); return { d, fresh, strike }; }
    if (r.verdict === 'sharp' && !free && !nofail()) { strike = ++C.strikes; emit('strike', { n: strike, left: CFG.hunt.strikes - strike }); } emit('shot', { who, cam: kind, verdict: r.verdict, why: r.why, fresh: false, d }); return { d, fresh: false, strike };
  };
  /** Рита уложила спать: чёткие снимки забыты, дела целы. */
  C.nap = () => { C.strikes = 0; C.naps++; add(-K.nap, 'nap'); emit('nap', { n: C.naps }); };
  C.unlock = (on = true) => { C.unlocked = on; add(0, 'unlock'); }; C.set = (v) => { C.score = v; add(0, 'nap'); };
  C.save = () => ({ score: C.score, done: [...C.done], smashed: C.smashed, authors: [...C.authors], blurry: C.blurry, evaded: C.evaded, naps: C.naps, wreck: C.wreck, strikes: C.strikes, won: C.won, bigOpen: C.bigOpen });
  return C;
}
