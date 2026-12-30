import { BufferAttribute } from 'three';

/** Marks each corner of each triangle, so a shader can find the edges and draw them as creases. */
export function barycentric(vertices: number) {
  const bary = new Float32Array(vertices * 3);
  for (let i = 0; i < vertices; i++) bary[i * 3 + (i % 3)] = 1;
  return new BufferAttribute(bary, 3);
}
