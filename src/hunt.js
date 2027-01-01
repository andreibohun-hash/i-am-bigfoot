/* src/hunt.js — кто ищет и кто снимает. Чистые правила без картинки.
   Визит: idle → wake (услышал) → coming (идёт) → react (ахает) → scan (светит вокруг) → back. Увидел — писк камеры, щелчок, back.
   Камера отдельно: пищит одна за раз — человек, ловушка или штатив. Спрятался — не видит никто. Правило одно: сделал, что просит большая кнопка, до конца отсчёта — не поймают никогда; не сделал — поймают всегда. */
import { CFG } from './content.js';

export function createHunt({ emit = () => {}, cfg = CFG.hunt, cams = CFG.cam } = {}) {
  const H = { phase: 'idle', at: 0, who: null, pos: null, id: null, noiseAt: 0, last: -1e9, calmAt: -1e9, seen: 0, visits: 0, until: 0, shot: null, ran: 0, beeps: 0, off: false };
  const go = (phase, now, more = {}) => { H.phase = phase; H.at = now; emit('hunt', { phase, who: H.who, pos: H.pos, id: H.id, ...more }); };
  /** Ищут ли сейчас. */
  H.on = () => H.phase !== 'idle' && H.phase !== 'back';
  /** Можно ли звать с фонариком: прошлый визит был давно. */
  H.ready = (now) => !H.off && H.phase === 'idle' && !H.shot && now >= H.calmAt && now - H.last >= cfg.every;
  H.noise = (now, { id, who, pos }) => { if (!H.ready(now)) return false; Object.assign(H, { who, pos, id, noiseAt: now, last: now, seen: 0, until: now + (H.visits++ ? cfg.hide : cfg.hideFirst) }); go('wake', now); return true; };
  /** Камера пискнула. kind: person | growl | trap | tripod. lesson — щелчок ждёт, пока игрок не побежит. Самый первый писк человека тоже ждёт (wait): сделал хоть что-то — убежал. */
  H.beep = (now, { who, kind = 'person', lesson = false }) => { if (H.shot) return false; const c = cams[kind]; const wait = !H.beeps++ && !lesson && kind === 'person'; H.shot = { who, kind, at: now, clickAt: now + c.beep, lesson, wait }; H.ran = 0; emit('beep', { who, cam: kind, sec: c.beep, lesson }); return true; };
  /** Сделал хоть что-то, пока пищит: снимок уже смазан. */
  H.dodge = (now) => { const s = H.shot; if (!s) return false; if (!s.ok && (s.lesson || s.wait)) s.clickAt = now + 0.75; return s.ok = true; };
  /** Не спрятался: человек рядом и поднимает телефон. */
  H.spot = (now) => { H.seen = 0; emit('spotted', { who: H.who }); H.beep(now, { who: H.who }); };
  H.cancel = () => { if (H.shot) { H.shot = null; emit('beep.off', {}); } };
  /** Каждый такт. w: { near — дошёл до разгрома, hidden — сидит в укрытии, dive — нажал HIDE и бежит к укрытию, run — двигается сам, пока пищит } */
  H.step = (now, dt, w) => {
    const s = H.shot; if (s) { H.ran = w.run ? H.ran + dt : Math.max(0, H.ran - dt * 2); if (H.ran > cams.enough && !s.ok) H.dodge(now); if ((s.lesson || s.wait) && !s.ok) { if (now - s.at < (s.lesson ? cams.lessonMax : cams.firstMax)) s.clickAt = Math.max(s.clickAt, now + 0.35); } if (now >= s.clickAt) { H.shot = null; emit('click', { who: s.who, cam: s.kind, lesson: s.lesson, ok: !!s.ok }); if (H.on()) { H.seen = 0; go('back', now, { why: 'shot' }); } } return; }
    if (H.phase === 'idle') return; const d = now - H.at;
    if (H.phase === 'wake') { if (d >= cfg.wake) go('coming', now); return; }
    if (H.phase === 'back') { if (d >= cfg.post) { H.calmAt = now + cfg.rest; go('idle', now); H.who = null; } return; }
    // одно правило: нажал HIDE до конца отсчёта (и бежит к укрытию) — не найдут никогда; не успел — найдут всегда
    if (H.phase === 'coming') { if (now >= H.until + (w.hidden || w.dive ? 0 : cfg.grace)) { if (w.hidden) go('react', now); else if (!w.dive) H.spot(now); } else if (w.hidden && w.near) go('react', now); return; }
    H.seen = w.hidden ? 0 : H.seen + dt; if (H.seen > cfg.see) { H.spot(now); return; }      // вылез, пока ищут, — сам решил
    if (H.phase === 'react') { if (d >= cfg.react) go('scan', now); return; }
    if (H.phase === 'scan' && d >= cfg.scan) { emit('evaded', { who: H.who, hidden: w.hidden }); go('back', now, { why: 'lost' }); }
  };
  /** Рыкнул из куста: тот, кто искал, убегает сам. */
  H.flee = (now) => { if (!H.on() || H.shot) return false; emit('evaded', { who: H.who, hidden: true, fled: true }); go('back', now, { why: 'fled' }); return true; };
  H.clear = (now = 0) => { H.cancel(); const was = H.phase; Object.assign(H, { phase: 'idle', who: null, seen: 0, calmAt: now }); if (was !== 'idle') emit('hunt', { phase: 'idle', who: null }); };
  return H;
}
