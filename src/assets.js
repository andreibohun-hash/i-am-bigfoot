/* src/assets.js — что уже приехало: место из Blender, модели цеха, люди. Чего нет — собирается из черновой геометрии и лепки, игра работает в любом наборе.
   Список — assets/ready.json, у каждого места свой: { camp: { place: true, models: ['ricky', …], people: ['gary', …] }, trailer: … }. Новое — дописать туда, больше нигде. */
import { parseGlb, modelOf, M_ONE } from '../kit/glb.js';
export async function loadAssets(g, name) {
  let R = {}; try { const r = await fetch('assets/ready.json'); if (r.ok) R = (await r.json())[name] ?? {}; } catch { /* списка нет — всё черновое */ }
  const people = new Set(R.people ?? []), models = new Set(R.models ?? []), get = (n) => fetch(`assets/models/${n}.glb`).then((r) => { if (!r.ok) throw new Error(`${n}: ${r.status}`); return r.arrayBuffer(); });
  const [place] = await Promise.all([R.place ? g.world.place('assets/place/' + name) : null, people.size && g.npc.clips('assets/anims/base'), ...[...people].map((n) => g.npc.load('assets/people/' + n)), ...[...models].map(async (n) => { const m = parseGlb(await get(n), n); await g.view.models.load(m); 
    // в файле несколько вещей рядом (душ и бак, девять снимков и нитки) — целиком под именем файла и каждая отдельно: 'evidence/photo3'
    const top = m.nodes.filter((x) => x.up < 0); if (top.length > 1) for (const x of top) g.W.lib.set(`${n}/${x.name}`, modelOf(m, x));
    g.W.lib.set(n, modelOf(m, top.length > 1 ? { i: -1, name: n, mesh: null, kids: top.map((x) => x.i), w: M_ONE } : m.nodes.find((x) => x.mesh !== null))); })]);
  return { place, have: (id) => people.has(id), models: (look) => (models.has(String(look).split('/')[0]) ? look : null) };
}
