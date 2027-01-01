/* src/chapters.js — главы по порядку и какая идёт сейчас: по ссылке (#go=дело), иначе по сохранению. Новая глава — одна строка import и имя в CHAPTERS.
   Глава отдаёт: BOOK (таблицы), THEME, build (вещи), create (дела), MENU — { places: { id: [en, ru, точка] }, intro: дела урока, card: слова карточки конца }. */
import * as CH1 from './ch1.js';
import * as CH2 from './ch2.js';
export const CHAPTERS = [CH1, CH2], SAVE = 'i-am-bigfoot';
const ids = (M) => [...M.BOOK.ORDER, M.BOOK.FINAL.id, ...Object.keys(M.MENU.places)];
/** Номер главы, которой принадлежит дело или место; 0 — ничья. */
export const chapterOf = (id) => CHAPTERS.findIndex((M) => ids(M).includes(id)) + 1;
/** С какой главы начать: до createGame, поэтому сохранение читаем сами. */
export function bootChapter(hash = location.hash) {
  const go = /(?:^|[#&])go=([\w-]+)/.exec(hash)?.[1], n = go ? chapterOf(go) : 0; if (n) return n;
  try { const ch = JSON.parse(localStorage.getItem(SAVE + '.v1') ?? '{}').ch; if (CHAPTERS[ch - 1]) return ch; } catch { /* приватный режим */ } return 1;
}
