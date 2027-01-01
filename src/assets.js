/* src/assets.js — что уже приехало: место из Blender, модели цеха, люди. Чего нет — собирается из черновой геометрии и лепки, игра работает в любом наборе.
   Список — assets/ready.json: { place: true, models: ['ricky', …], people: ['gary', …] }. Новое — дописать туда, больше нигде. */
import { parseGlb, modelOf } from '../kit/glb.js';
export async function loadAssets(g) {
  let R = {}; try { const r = await fetch('assets/ready.json'); if (r.ok) R = await r.json(); } catch { /* списка нет — всё черновое */ }
  const people = new Set(R.people ?? []), models = new Set(R.models ?? []), get = (n) => fetch(`assets/models/${n}.glb`).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); });
  const [place] = await Promise.all([R.place ? g.world.place('assets/place/camp') : null, people.size && g.npc.clips('assets/anims/base'), ...[...people].map((n) => g.npc.load('assets/people/' + n)), ...[...models].map(async (n) => { const m = parseGlb(await get(n), n); await g.view.models.load(m); g.W.lib.set(n, modelOf(m, m.nodes.find((x) => x.mesh !== null))); })]);
  return { place, have: (id) => people.has(id), models: (look) => (models.has(look) ? look : null) };
}
