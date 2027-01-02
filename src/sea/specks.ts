import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector4, type Scene } from 'three';
import type { Shared } from './moment';
import { puffVertex, speckFragment, speckVertex } from './shaders';

const glowing = { transparent: true, depthWrite: false, blending: AdditiveBlending } as const;

/** A cloud of points with a place and a size each. */
function cloud(count: number, material: ShaderMaterial, order: number) {
  const points = new Points(new BufferGeometry(), material);
  points.geometry.setAttribute('position', new BufferAttribute(Float32Array.from({ length: count * 3 }, Math.random), 3));
  points.geometry.setAttribute('size', new BufferAttribute(Float32Array.from({ length: count }, () => Math.random() ** 2), 1));
  points.frustumCulled = false;
  points.renderOrder = order;
  return points;
}

/** What drifts in the water wherever you are, and the bubbles that come from a click. */
export function createSpecks(scene: Scene, shared: Shared, small: boolean) {
  const drifting = cloud(small ? 450 : 900, new ShaderMaterial({ vertexShader: speckVertex, fragmentShader: speckFragment, uniforms: shared, ...glowing }), 3);
  const uPuff = { value: new Vector4(0, 0, 0, 9) };
  const puff = cloud(26, new ShaderMaterial({ vertexShader: puffVertex, fragmentShader: speckFragment, uniforms: { ...shared, uPuff }, ...glowing }), 4);
  puff.visible = false;
  scene.add(drifting, puff);
  return {
    step(dt: number) {
      uPuff.value.w += dt;
      puff.visible = uPuff.value.w < 2.6;
    },
    puff(x: number, y: number, z: number) {
      uPuff.value.set(x, y, z, 0);
    },
    dispose() {
      for (const p of [drifting, puff]) {
        p.geometry.dispose();
        p.material.dispose();
      }
    },
  };
}
