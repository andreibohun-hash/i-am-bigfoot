/* src/stall.js — догрузка встала: вместо вечного ожидания — строка и кнопка. Здесь всё грузится до первого кадра, поэтому сторож один: потеряли контекст картинки. */
export function createStall({ g }) {
  const ru = g.lang === 'ru', box = Object.assign(document.createElement('div'), { className: 'stall' }), p = document.createElement('p'), b = Object.assign(document.createElement('button'), { type: 'button', textContent: ru ? 'Ещё раз' : 'Try again' }); p.textContent = ru ? 'Картинка ушла в лес. Позвать обратно?' : 'The picture wandered into the woods. Call it back?'; box.append(p, b); document.getElementById('iam').append(box);
  const cv = g.view.renderer.domElement; cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); box.classList.add('on'); }); cv.addEventListener('webglcontextrestored', () => box.classList.remove('on')); b.addEventListener('click', () => { g.save.flush?.(); location.reload(); }); return box;
}
