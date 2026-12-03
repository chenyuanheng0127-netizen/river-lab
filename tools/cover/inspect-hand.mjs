// Prints what hand.mjs needs to know about a packed hand: joint names, bind consistency, wrist cut, UV range.
import { readFileSync } from 'node:fs';
const h = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const f32 = s => { const b = Buffer.from(s, 'base64'); return new Float32Array(b.buffer, b.byteOffset, b.byteLength / 4); };
const pos = f32(h.position), nor = f32(h.normal), uv = f32(h.uv);
console.log(h.joints.map((j, i) => `${i}:${j.name}`).join(' '));
// inverse(IBM) translation vs node translation
const inv = m => { // rigid inverse of column-major 4x4
  const r = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]], t = [m[12], m[13], m[14]];
  return [-(r[0] * t[0] + r[1] * t[1] + r[2] * t[2]), -(r[3] * t[0] + r[4] * t[1] + r[5] * t[2]), -(r[6] * t[0] + r[7] * t[1] + r[8] * t[2])];
};
let worst = 0;
h.joints.forEach(j => { const w = inv(j.inverse); worst = Math.max(worst, Math.hypot(w[0] - j.t[0], w[1] - j.t[1], w[2] - j.t[2])); });
console.log('max |inverse(IBM).t - node.t| =', worst.toExponential(2));
const sc = h.joints.map(j => Math.hypot(j.inverse[0], j.inverse[1], j.inverse[2]));
console.log('IBM scale range', Math.min(...sc).toFixed(4), Math.max(...sc).toFixed(4));
// local axes of a few joints in model space (columns of the bind rotation = rows of the IBM rotation)
for (const i of [0, 1, 2, 3, 6, 7, 11, 21]) { const m = h.joints[i].inverse; console.log(h.joints[i].name.padEnd(36), 'X', [m[0], m[4], m[8]].map(v => v.toFixed(2)).join(','), ' Y', [m[1], m[5], m[9]].map(v => v.toFixed(2)).join(','), ' Z', [m[2], m[6], m[10]].map(v => v.toFixed(2)).join(',')); }
// wrist cut: slice of vertices past the wrist joint
for (const y0 of [0.045, 0.056, 0.066, 0.074]) {
  let minX = 9, maxX = -9, minZ = 9, maxZ = -9, n = 0;
  for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i + 1] - y0) < 0.004) { n++; minX = Math.min(minX, pos[i]); maxX = Math.max(maxX, pos[i]); minZ = Math.min(minZ, pos[i + 2]); maxZ = Math.max(maxZ, pos[i + 2]); }
  console.log(`slice y=${y0}: n=${n} x[${minX.toFixed(4)},${maxX.toFixed(4)}] z[${minZ.toFixed(4)},${maxZ.toFixed(4)}]`);
}
let u0 = 9, u1 = -9, v0 = 9, v1 = -9; for (let i = 0; i < uv.length; i += 2) { u0 = Math.min(u0, uv[i]); u1 = Math.max(u1, uv[i]); v0 = Math.min(v0, uv[i + 1]); v1 = Math.max(v1, uv[i + 1]); }
console.log('uv range', u0.toFixed(3), u1.toFixed(3), v0.toFixed(3), v1.toFixed(3));
let top = -9; for (let i = 1; i < pos.length; i += 3) top = Math.max(top, pos[i]);
let open = 0; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > top - 0.0015) open++;
console.log('max y', top.toFixed(4), 'verts at the cut', open);
