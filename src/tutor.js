/* src/tutor.js — первые две минуты: кто ты → снеси стол → иди на запах → сосиски → БЕГИ от снимка → светлячки → первое укрытие. Один шаг — одно действие, провалить нельзя: урок снимка ждёт бега. */
export function createTutorial({ g, core, T }) {
  const ru = g.lang === 'ru', fresh = core.count() === 0 && !g.flags.skiptutor && g.flags.go === null, root = g.hud.root, S = { on: fresh };
  if (fresh) { const e = Object.assign(document.createElement('div'), { className: 'who', innerHTML: `<div><b>${ru ? 'Ты — БИГФУТ' : 'You are BIGFOOT'}</b><span>${ru ? 'Они приехали в ТВОЙ лес. Без спроса.' : 'They’re camping in YOUR woods. Nobody asked you.'}</span></div>` }); root.append(e); const off = () => { e.classList.add('off'); setTimeout(() => e.remove(), 600); }; g.on('button', off); g.on('paw', off); setTimeout(off, 3000); }
  const tag = () => { const e = root.querySelector('.trail-tag.on i'); if (!e) return 'btn:act'; const r = g.display.rect(e); return `screen:${((r.x + r.width / 2) / g.view.size[0]).toFixed(3)},${((r.y + r.height / 2) / g.view.size[1]).toFixed(3)}`; }, H = core.hunt;
  g.tutorial([
    { id: 'smash', text: { en: 'SMASH the table!', ru: 'СНЕСИ стол!' }, at: 'btn:act', do: 'tap', when: () => core.isDone('table') || core.smashed > 0, wait: 1.3 },
    { id: 'smell', text: { en: 'Mmm… sausages! Walk to the smell', ru: 'М-м… сосиски! Иди на запах' }, do: 'walk', when: () => T.manual > 1 || T.go.on || T.now?.deed === 'sausage' || core.isDone('sausage'), need: () => core.card === 'sausage' && !T.scene && !T.busy, wait: 0.4 },
    { id: 'steal', text: { en: 'Grab the sausages!', ru: 'Хватай сосиски!' }, at: 'btn:act', do: 'tap', when: () => !!T.D.sausage.turn || core.isDone('sausage'), need: () => T.now?.deed === 'sausage', wait: 0.3 },
    { id: 'run', text: { en: 'RUN sideways — ruin the photo!', ru: 'БЕГИ вбок — испорти снимок!' }, at: 'screen:0.62,0.5', do: 'look', dir: 1, when: () => !!T.dash || core.isDone('sausage') || !!T.show, need: () => !!H.shot, wait: 0.1, early: true },
    { id: 'go', text: { en: 'Follow the fireflies', ru: 'Иди за светлячками' }, get at() { return tag(); }, do: 'tap', when: () => T.go.on || T.manual > 1.5 || T.now?.deed === 'chairs' || core.isDone('chairs'), need: () => core.card === 'chairs' && !T.scene && !T.busy, wait: 0.4, early: true },
    { id: 'hide', text: { en: 'HIDE before the ring runs out!', ru: 'СПРЯЧЬСЯ, пока кольцо не кончилось!' }, at: 'btn:act', do: 'tap', when: () => !!T.dive || !!g.player.hide, need: () => H.on() && !g.player.hide, wait: 0.2, early: true },
  ], { onDone: () => { S.on = false; } });
  return S;
}
