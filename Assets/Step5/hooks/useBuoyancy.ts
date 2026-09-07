import * as THREE from 'three';

export interface WaveSample {
  displacement: THREE.Vector3;
  normal: THREE.Vector3;
  tangent: THREE.Vector3;
  binormal: THREE.Vector3;
}

/**
 * Evaluates a single Gerstner wave octave, matching the GPU GLSL shader equation.
 */
function evaluateGerstnerWave(
  dirX: number,
  dirZ: number,
  A: number,
  S: number,
  L: number,
  time: number,
  x: number,
  z: number,
  disp: THREE.Vector3,
  tangent: THREE.Vector3,
  binormal: THREE.Vector3
) {
  const k = (2.0 * Math.PI) / L;
  const c = Math.sqrt(9.8 / k);
  const len = Math.hypot(dirX, dirZ) || 1.0;
  const dx = dirX / len;
  const dz = dirZ / len;

  const f = k * (dx * x + dz * z - c * time);
  const cosF = Math.cos(f);
  const sinF = Math.sin(f);
  const q = S / (k * A * 2.0);

  disp.x += q * A * dx * cosF;
  disp.z += q * A * dz * cosF;
  disp.y += A * sinF;

  tangent.x += -dx * dx * (S * sinF);
  tangent.y += dx * (S * cosF);
  tangent.z += -dx * dz * (S * sinF);

  binormal.x += -dx * dz * (S * sinF);
  binormal.y += dz * (S * cosF);
  binormal.z += -dz * dz * (S * sinF);
}

/**
 * Samples real-time ocean wave height and surface normal at any world (x, z) coordinate.
 * Mirrors the vertex shader for 1:1 synchronization between visuals and physics.
 */
export function sampleGerstnerWave(x: number, z: number, time: number): WaveSample {
  const disp = new THREE.Vector3(0, 0, 0);
  const tangent = new THREE.Vector3(1, 0, 0);
  const binormal = new THREE.Vector3(0, 0, 1);

  // Layer 1: Low-frequency, high-amplitude swell
  evaluateGerstnerWave(1.0, 0.3, 0.65, 0.45, 18.0, time * 0.8, x, z, disp, tangent, binormal);

  // Layer 2: High-frequency surface chop
  evaluateGerstnerWave(-0.4, 0.8, 0.18, 0.25, 4.5, time * 1.4, x, z, disp, tangent, binormal);

  const normal = new THREE.Vector3().crossVectors(binormal, tangent).normalize();

  return { displacement: disp, normal, tangent, binormal };
}
