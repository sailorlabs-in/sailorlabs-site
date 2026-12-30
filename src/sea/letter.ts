import { AnimationClip, AnimationMixer, BufferAttribute, BufferGeometry, DoubleSide, type IUniform, Mesh, ShaderMaterial } from 'three';
import { barycentric } from './bary';
import { FOLDS, foldAt, sheetPlaces } from './fold';
import { plan, water } from './shaders';

/** Shapes kept for each fold. Halfway shapes matter: a corner has to swing round, not shrink through itself. */
const PER_FOLD = 9;

const letterVertex = /* glsl */ `
attribute vec3 bary;
attribute vec2 sheet;
varying vec3 vView;
varying vec3 vBary;
varying vec2 vSheet;
#include <morphtarget_pars_vertex>
void main() {
  #include <begin_vertex>
  #include <morphtarget_vertex>
  vec4 view = modelViewMatrix * vec4(transformed, 1.0);
  vView = view.xyz;
  vBary = bary;
  vSheet = sheet;
  gl_Position = projectionMatrix * view;
}`;

const letterFragment = /* glsl */ `
uniform float uWritten;
varying vec3 vView;
varying vec3 vBary;
varying vec2 vSheet;
${water}
${plan}
float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
/** Lines of writing, a word at a time, down as far as it has got. */
float writing(vec2 p) {
  float line = (1.16 - p.y) / 0.19;
  float row = floor(line);
  if (row < 0.0 || row > 11.0 || row == 1.0) return 0.0;
  float left = p.x + 0.78;
  float ends = row == 0.0 ? 0.55 : row == 11.0 ? 0.7 : 1.3 + 0.24 * dice(vec2(row, 3.0));
  float word = floor(left / 0.21);
  float gap = 0.55 + 0.33 * dice(vec2(word, row));
  float on = step(0.0, left) * step(left, ends) * step(fract(left / 0.21), gap);
  float wobble = 0.05 * sin(left * 90.0 + row * 7.0) + 0.03 * sin(left * 41.0);
  float width = max(fwidth(line), 0.02);
  float stroke = 1.0 - smoothstep(0.07, 0.07 + width * 1.5, abs(fract(line) - 0.5 + wobble));
  return on * stroke * step(row + left / 1.6, uWritten * 13.0);
}
void main() {
  vec3 n = normalize(cross(dFdx(vView), dFdy(vView)));
  if (dot(n, vView) > 0.0) n = -n;
  float lit = 0.5 + 0.55 * clamp(dot(n, normalize(vec3(-0.35, 0.6, 0.72))), 0.0, 1.0);
  // White where it's written on, yellow behind, so you can follow every fold.
  vec3 sheet = gl_FrontFacing ? vec3(1.0) : vec3(1.0, 0.65, 0.07);
  if (gl_FrontFacing) sheet = mix(sheet, vec3(0.02, 0.1, 0.42), writing(vSheet) * 0.85);
  vec3 c = sheet * mix(vec3(0.62, 0.76, 1.0), vec3(1.0), lit) * lit;
  c = mix(uWaterMid, c, exp(-max(0.0, -vView.z - 7.0) * 0.16));
  gl_FragColor = vec4(planned(c, edges(vBary), -vView.z), 1.0);
  #include <colorspace_fragment>
}`;

/** The message: one sheet of paper that folds itself into a boat, as a clip that the scroll position plays. */
export function createLetter(shared: Record<string, IUniform>) {
  const frames = Array.from({ length: FOLDS * PER_FOLD + 1 }, (_, i) => {
    const shape = new BufferAttribute(foldAt(i / PER_FOLD), 3);
    shape.name = `fold${i}`;
    return shape;
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', frames[0]);
  geometry.setAttribute('bary', barycentric(frames[0].count));
  geometry.setAttribute('sheet', new BufferAttribute(sheetPlaces(), 2));
  geometry.morphAttributes.position = frames;
  const written = { value: 0 };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: letterVertex, fragmentShader: letterFragment, uniforms: { ...shared, uWritten: written }, side: DoubleSide }));
  mesh.frustumCulled = false;
  mesh.visible = false;

  const mixer = new AnimationMixer(mesh);
  // One second of the clip is one fold.
  mixer.clipAction(AnimationClip.CreateFromMorphTargetSequence('fold', frames.map(({ name }) => ({ name, vertices: [] })), PER_FOLD, true)).play();

  return {
    mesh,
    /** Shows it with this many folds done, and this much of the message written. */
    pose(folds: number, ink: number) {
      // The very end of a clip counts as its start again.
      mixer.setTime(Math.min(FOLDS - 0.0001, folds));
      written.value = ink;
    },
    dispose() {
      mixer.stopAllAction();
      geometry.dispose();
      mesh.material.dispose();
    },
  };
}
