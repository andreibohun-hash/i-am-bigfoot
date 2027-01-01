/* src/bits.js — мелкая арифметика, общая для мира и глав. */
export const D2R = Math.PI / 180, flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), diff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), add = (a, b) => a.map((v, i) => v + b[i]), V = (v) => ({ x: v[0], y: v[1], z: v[2] });
/** Поворот вокруг вертикали, рад. */
export const qYaw = (rad) => [0, Math.sin(rad / 2), 0, Math.cos(rad / 2)];
