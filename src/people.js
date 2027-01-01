/* src/people.js — лепная внешность людей и бигфута, вещи в руках. Запасная: приехала модель цеха — берётся она (scene.js). */
const B = (c, p, s, o) => ({ g: 'b', c, p, s, ...o }), C = (c, p, s, o) => ({ g: 'c', c, p, s, ...o }), O = (c, p, s, o) => ({ g: 's', c, p, s, ...o }), K = (c, p, s, o) => ({ g: 'k', c, p, s, ...o });

/* Правая ладонь: пальцы вдоль −x, тыльная сторона +y. Телефон крупнее настоящего: с десяти метров должно быть видно, кто снимает. */
const phone = (on) => [B('#231d33', [-0.1, -0.05, 0], [0.27, 0.03, 0.15], { round: 0.012 }), B('#9fdcff', [-0.1, -0.067, 0], [0.24, 0.006, 0.125], { glow: 0.6 }), O(on ? '#ff3344' : '#5a5470', [-0.19, -0.03, 0.035], [0.032, 0.02, 0.032], { glow: on ? 1 : 0 })];
export const GEAR = {
  phone: phone(false), phoneRec: phone(true),
  tongs: [B('#c8d0e0', [-0.08, -0.03, 0.16], [0.02, 0.02, 0.42], { round: 0.005 }), B('#e8486f', [-0.08, -0.03, -0.02], [0.035, 0.035, 0.12])],
  selfie: [C('#c8d0e0', [-0.07, -0.04, 0.36], [0.013, 0.8, 0.013], { r: [90, 0, 0] }), B('#231d33', [-0.07, -0.04, 0.78], [0.2, 0.12, 0.025]), B('#9fdcff', [-0.07, -0.04, 0.765], [0.18, 0.1, 0.006], { glow: 0.8 })],
  rod: [C('#8a5a3a', [-0.07, -0.04, 0.85], [0.012, 2, 0.012], { r: [78, 0, 0] })],
  dart: [B('#5f5c78', [-0.08, -0.05, 0.22], [0.05, 0.07, 0.62], { round: 0.02 }), C('#ff8a3d', [-0.08, -0.05, 0.56], [0.03, 0.08, 0.03], { r: [90, 0, 0] }), B('#8a5a3a', [-0.08, -0.09, -0.02], [0.045, 0.12, 0.14])],
};
const nvg = [O('#2c3a2c', [0.075, 0.035, 0.24], [0.07, 0.07, 0.075], { m: 1 }), C('#7dff9a', [0.075, 0.035, 0.315], [0.05, 0.012, 0.05], { r: [90, 0, 0], m: 1, glow: 0.8 }), B('#2c3a2c', [0, 0.07, 0.17], [0.4, 0.05, 0.06])];
const hatRanger = [C('#b08a52', [0, 0.13, -0.01], [0.38, 0.022, 0.36]), C('#b08a52', [0, 0.24, -0.01], [0.19, 0.2, 0.18], { top: 0.7 }), C('#6a4a2a', [0, 0.16, -0.01], [0.196, 0.04, 0.186]), O('#ffc24a', [0, 0.2, 0.165], [0.035, 0.035, 0.012])];
export const DAISY = [{ g: 'o', c: '#4a9a5c', p: [0, 0.14, -0.01], s: [0.205, 0.205, 0.014], r: [90, 0, 0] }, ...[0, 45, 90, 135, 180, 225, 270, 315].flatMap((a) => { const x = Math.sin(a / 57.3) * 0.21, z = Math.cos(a / 57.3) * 0.21 - 0.01; return [O('#ffffff', [x, 0.15, z], [0.052, 0.04, 0.052], { seg: 8 }), O('#ffc24a', [x * 1.14, 0.155, z * 1.14], 0.022, { seg: 7 })]; })];

export const LOOKS = {
  gary: { skin: '#f2b28c', hair: 'fringe', hairColor: '#8a5a3c', nose: 'big', top: '#e8486f', pants: '#c9a877', shoes: '#f4f0ea', sleeves: 'short', fat: 1.32, apron: '#fff3dc', wear: { face: ['mustache', '#6b4128'], head: ['cap', '#3f8fe8'] } },
  linda: { skin: '#f0b795', hair: 'bun', hairColor: '#b5562c', nose: 'small', top: '#2fb7ab', pants: '#3f4a86', shoes: '#e8486f', lips: '#c23a4e', fat: 1.05, wear: { face: ['glasses', '#7a2f5a'] } },
  josh: { skin: '#f0b795', hair: 'spiky', hairColor: '#b5562c', nose: 'long', top: '#7c5cd6', pants: '#28203f', shoes: '#ffc24a', fat: 0.86, wear: { head: ['beanie', '#ff8a3d'] } },
  lily: { skin: '#f6c2a0', hair: 'pony', hairColor: '#d9813f', nose: 'small', top: '#ffd23d', pants: '#ffd23d', shoes: '#e8486f', head: 1.22, fat: 1.12 },
  dale: { skin: '#dfa27c', hair: 'fringe', hairColor: '#9a948c', beard: true, nose: 'wide', top: '#6d7a4a', pants: '#55492f', shoes: '#3a3024', fat: 1.18, wear: { head: ['cap', '#4c5a34'], face: [nvg] } },
  chad: { skin: '#e9b08c', hair: 'spiky', hairColor: '#e8d27a', nose: 'long', top: '#ff8a2e', pants: '#2f3550', shoes: '#f4f0ea', fat: 0.96, wear: { face: ['shades', '#231d33'] } },
  rita: { skin: '#a8694a', hair: 'bun', hairColor: '#2c1e1a', nose: 'round', top: '#b9a06a', pants: '#4f6b4a', shoes: '#3a2a20', tie: '#4f6b4a', wear: { head: [hatRanger] } },
};
for (const l of Object.values(LOOKS)) for (const [k, w] of Object.entries(l.wear ?? {})) if (Array.isArray(w[0])) l.wear[k] = w[0];      // своя таблица деталей
const furBits = (c, d) => { const out = []; const put = (b, n, w, h, z, y0) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + y0, y = y0 + (i * 0.618 % 1) * h; out.push({ b, parts: [K(i % 3 ? c : d, [Math.sin(a) * w, y, Math.cos(a) * z], [0.045, 0.15, 0.03], { r: [180 - Math.cos(a) * 28, 0, Math.sin(a) * 28] })] }); } }; put('chest', 16, 0.18, 0.24, 0.135, -0.02); put('hips', 20, 0.235, 0.3, 0.19, -0.08); for (const s of ['L', 'R']) { const k = s === 'L' ? 1 : -1; for (let i = 0; i < 6; i++) { out.push({ b: 'fArm' + s, parts: [K(i % 2 ? c : d, [k * (0.02 + i * 0.035), -0.03, (i % 2 ? 1 : -1) * 0.045], [0.04, 0.13, 0.028], { r: [180, 0, k * 26] })] }, { b: 'shin' + s, parts: [K(i % 2 ? c : d, [(i % 2 ? 1 : -1) * 0.06, -0.05 - i * 0.03, (i % 3 - 1) * 0.055], [0.045, 0.13, 0.03], { r: [180, 0, 0] })] }); } } return out; };
export const FURS = { 'fur-cinnamon': ['#8a5232', '#6b3d25', '#d9a27c'], 'fur-ash': ['#77768a', '#5c5b70', '#c9b8b4'], 'fur-moss': ['#6d8a45', '#526c33', '#d3b184'], 'fur-snow': ['#eef1fa', '#cfd6ea', '#e8b7a4'] };
/** Бигфут на снимках: та же фигура, что у людей, но целиком из шерсти, с большими ступнями и довольной мордой. wear.shirt — рубашка Гэри. */
export const bigfootLook = (wear = {}) => { const [c, d, face] = FURS[wear.fur] ?? FURS['fur-cinnamon'];
  return { skin: face, blush: face, hair: 'curly', hairColor: c, beard: true, top: wear.shirt ? '#c8332f' : c, pants: c, shoes: d, gloves: c, nose: 'wide', fat: 1.42, jaw: 1.18, brow: 2, browColor: d, eyes: '#2c1a10', head: 1.08, extra: [...furBits(c, d), { b: 'footL', parts: [O(d, [0, -0.02, 0.09], [0.095, 0.05, 0.17])] }, { b: 'footR', parts: [O(d, [0, -0.02, 0.09], [0.095, 0.05, 0.17])] }, ...(wear.body === 'vest-ranger' ? [{ b: 'chest', parts: [B('#b9a06a', [0, 0.06, 0.12], [0.34, 0.34, 0.05], { round: 0.02 }), B('#b9a06a', [0, 0.06, -0.12], [0.36, 0.36, 0.05], { round: 0.02 }), O('#ffc24a', [0.09, 0.12, 0.15], [0.035, 0.035, 0.012])] }] : [])],
    wear: { ...(wear.head === 'crown-daisy' && { head: DAISY }), ...(wear.face === 'shades' && { face: ['shades', '#231d33'] }) } }; };

