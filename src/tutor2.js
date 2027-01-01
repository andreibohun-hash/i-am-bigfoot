/* src/tutor2.js — начало главы 2: сбей дрон → встань вместо чучела → ЗАМРИ → вот так ты выглядишь в эфире. Провалить нельзя: Чед обернётся ещё раз. */
export function createTutorial({ g, core, T }) {
  const ru = g.lang === 'ru', fresh = core.count() === 0 && !g.flags.skiptutor && g.flags.go === null, root = g.hud.root, S = { on: fresh }, H = core.hunt;
  if (fresh) { const e = Object.assign(document.createElement('div'), { className: 'who', innerHTML: `<div><b>${ru ? 'ЧЕД ищет БИГФУТА' : 'CHAD is hunting BIGFOOT'}</b><span>${ru ? 'В прямом эфире. И ни разу не обернулся.' : 'Live. And he never once looked back.'}</span></div>` }); root.append(e); const off = () => { e.classList.add('off'); setTimeout(() => e.remove(), 600); }; g.on('button', off); g.on('paw', off); setTimeout(off, 3200); }
  const tag = () => { const e = root.querySelector('.trail-tag.on i'); if (!e) return 'btn:act'; const r = g.display.rect(e); return `screen:${((r.x + r.width / 2) / g.view.size[0]).toFixed(3)},${((r.y + r.height / 2) / g.view.size[1]).toFixed(3)}`; };
  if (!fresh) return S;
  g.tutorial([
    { id: 'drone', text: { en: 'SWIPE to swat the drone!', ru: 'ВЗМАХНИ — сбей дрон!' }, at: 'screen:0.5,0.56', do: 'look', dir: 1, when: () => core.isDone('drone') || !!T.S.drone.hit, wait: 1.3 },
    { id: 'go', text: { en: 'Go to Chad’s dummy', ru: 'Иди к чучелу Чеда' }, get at() { return tag(); }, do: 'tap', when: () => T.go.on || T.now?.deed === 'dummy' || !!T.D.dummy.down, need: () => core.card === 'dummy' && !T.scene && !T.busy, wait: 0.4 },
    { id: 'freeze', text: { en: 'FREEZE before the ring runs out!', ru: 'ЗАМРИ, пока кольцо не кончилось!' }, at: 'btn:act', do: 'tap', when: () => !!T.frozen || core.isDone('dummy'), need: () => H.on() && !T.frozen, wait: 0.2, early: true },
  ], { onDone: () => { S.on = false; } });
  return S;
}
