// Packs the WebXR generic hand (MIT, see web/assets/cover/HAND_MODEL_LICENSE.md) into a small JSON the cover can fetch
// without a glTF loader: base64 typed arrays for the mesh, plus each joint's bind pose and inverse bind matrix.
// Usage: node tools/cover/pack-hand.mjs tools/cover/src/hand_right.glb web/assets/cover/hand_right.json
import { readFileSync, writeFileSync } from 'node:fs';

const [src, out] = process.argv.slice(2);
const buf = readFileSync(src);
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const bin = buf.subarray(20 + jsonLen + 8);
const COMPONENTS = { VEC2: 2, VEC3: 3, VEC4: 4, SCALAR: 1, MAT4: 16 };
const TYPES = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

function read(index) {
  const acc = gltf.accessors[index];
  const view = gltf.bufferViews[acc.bufferView];
  const Type = TYPES[acc.componentType];
  const n = COMPONENTS[acc.type];
  const start = (view.byteOffset || 0) + (acc.byteOffset || 0);
  const stride = view.byteStride || Type.BYTES_PER_ELEMENT * n;
  const result = new Type(acc.count * n);
  const dv = new DataView(bin.buffer, bin.byteOffset + start);
  for (let i = 0; i < acc.count; i++) for (let k = 0; k < n; k++) {
    const at = i * stride + k * Type.BYTES_PER_ELEMENT;
    result[i * n + k] = Type === Float32Array ? dv.getFloat32(at, true) : Type === Uint16Array ? dv.getUint16(at, true) : Type === Uint32Array ? dv.getUint32(at, true) : dv.getUint8(at);
  }
  return result;
}
const b64 = arr => Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength).toString('base64');

const prim = gltf.meshes[0].primitives[0];
const skin = gltf.skins[0];
const inverse = read(skin.inverseBindMatrices);
const packed = {
  source: '@webxr-input-profiles/assets generic-hand (MIT)',
  // The notice travels inside the file: the hosted build embeds .json but not .md.
  license: readFileSync(new URL('../../web/assets/cover/HAND_MODEL_LICENSE.md', import.meta.url), 'utf8').trim(),
  vertexCount: gltf.accessors[prim.attributes.POSITION].count,
  position: b64(read(prim.attributes.POSITION)),
  normal: b64(read(prim.attributes.NORMAL)),
  uv: b64(read(prim.attributes.TEXCOORD_0)),
  skinIndex: b64(read(prim.attributes.JOINTS_0)),
  skinWeight: b64(read(prim.attributes.WEIGHTS_0)),
  index: b64(new Uint16Array(read(prim.indices))),
  joints: skin.joints.map((nodeIndex, i) => {
    const node = gltf.nodes[nodeIndex];
    return { name: node.name, t: node.translation || [0, 0, 0], r: node.rotation || [0, 0, 0, 1], inverse: Array.from(inverse.subarray(i * 16, i * 16 + 16)) };
  }),
};
writeFileSync(out, JSON.stringify(packed));
console.log(out, packed.vertexCount, 'vertices', packed.joints.length, 'joints');
