'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// ---------------------------------------------------------------------------
// TYPES & WAVE DEFINITIONS (CLAUDE ZERO-ALLOCATION SPECIFICATION)
// ---------------------------------------------------------------------------

export interface WaveComponent {
  amplitude: number; // Peak amplitude in world units
  kx: number;        // Spatial frequency x (2pi / wavelength_x)
  kz: number;        // Spatial frequency z (2pi / wavelength_z)
  omega: number;     // Angular frequency (rad/s)
}

export interface BoatTelemetry {
  heading: number; // Degrees 0-360
  speed: number;   // Knots
  x: number;
  z: number;
  pitch: number;
  roll: number;
}

export interface PaperBoatProps {
  initialPosition?: [number, number, number];
  scale?: number;
  turnSpeed?: number;
  chaseSpeed?: number;
  stopDistance?: number;
  normalMapUrl?: string;
  onTelemetryUpdate?: (telemetry: BoatTelemetry) => void;
}

export const OCEAN_WAVES: readonly WaveComponent[] = [
  { amplitude: 0.35, kx: 0.15, kz: 0.12, omega: 1.4 },
  { amplitude: 0.18, kx: -0.22, kz: 0.18, omega: 2.1 },
  { amplitude: 0.08, kx: 0.35, kz: -0.28, omega: 3.2 },
  { amplitude: 0.04, kx: -0.50, kz: 0.45, omega: 4.8 },
] as const;

// ---------------------------------------------------------------------------
// ZERO-ALLOCATION WAVE SAMPLING
// ---------------------------------------------------------------------------

/**
 * Calculates wave height and spatial partial derivatives at (x, z, t).
 * Writes directly to out-parameters to guarantee zero GC pressure.
 */
export function evaluateOceanWave(
  x: number,
  z: number,
  time: number,
  waves: readonly WaveComponent[],
  out: { height: number; slopeX: number; slopeZ: number }
): void {
  let height = 0;
  let slopeX = 0;
  let slopeZ = 0;

  for (let i = 0; i < waves.length; i++) {
    const w = waves[i];
    const phase = w.kx * x + w.kz * z - w.omega * time;
    const sinP = Math.sin(phase);
    const cosP = Math.cos(phase);

    height += w.amplitude * sinP;
    slopeX += w.amplitude * w.kx * cosP;
    slopeZ += w.amplitude * w.kz * cosP;
  }

  out.height = height;
  out.slopeX = slopeX;
  out.slopeZ = slopeZ;
}

/**
 * Normalizes an angle difference to [-PI, PI] to prevent 360-degree spin flipping.
 */
function normalizeAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

// ---------------------------------------------------------------------------
// PROCEDURAL ORIGAMI BOAT GEOMETRY
// ---------------------------------------------------------------------------

/**
 * Procedural low-poly origami paper boat geometry.
 * Employs non-indexed triangle definitions with per-face normals to create
 * genuine, razor-sharp origami paper crease facets matching the SailorLabs concept.
 * Total budget: 36 triangles (< 750 budget, exactly 1 draw call).
 */
function createOrigamiBoatGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();

  const vertices = [
    // Sail Pyramid
    0, 1.85, -0.05,  // 0: Sail Apex
    -0.55, 0.35, 0.0, // 1: Sail Port Base
    0.55, 0.35, 0.0,  // 2: Sail Starboard Base
    0, 0.45, 0.85,   // 3: Sail Front Ridge
    0, 0.45, -0.85,  // 4: Sail Rear Ridge

    // Hull Peaks & Gunwales
    0, 0.95, 2.6,    // 5: Bow Tip
    0, 0.95, -2.6,   // 6: Stern Tip
    -1.3, 0.75, 0.0, // 7: Port Wing Apex
    1.3, 0.75, 0.0,  // 8: Starboard Wing Apex

    // Keel & Bottom Chines
    0, -0.15, 0.0,   // 9: Keel Center
    0, -0.05, 1.5,   // 10: Keel Bow Rise
    0, -0.05, -1.5,  // 11: Keel Stern Rise
    -0.6, -0.05, 0.0,// 12: Port Chine Mid
    0.6, -0.05, 0.0, // 13: Starboard Chine Mid
    -0.4, 0.0, 1.3,  // 14: Port Chine Bow
    0.4, 0.0, 1.3,   // 15: Starboard Chine Bow
    -0.4, 0.0, -1.3, // 16: Port Chine Stern
    0.4, 0.0, -1.3   // 17: Starboard Chine Stern
  ];

  const indices = [
    // Sail Pyramid
    0, 1, 3,
    0, 3, 2,
    0, 4, 1,
    0, 2, 4,

    // Hull Outer Wings - Port
    5, 7, 14,
    7, 6, 16,
    7, 12, 14,
    7, 16, 12,

    // Hull Outer Wings - Starboard
    5, 15, 8,
    8, 17, 6,
    8, 15, 13,
    8, 13, 17,

    // Bow Closure
    5, 14, 10,
    5, 10, 15,

    // Stern Closure
    6, 11, 16,
    6, 17, 11,

    // Bottom Keel Panels
    10, 14, 12,
    10, 12, 9,
    9, 12, 16,
    9, 16, 11,
    10, 13, 15,
    10, 9, 13,
    9, 17, 13,
    9, 11, 17,

    // Interior Valley Folds
    3, 14, 5,
    3, 5, 15,
    3, 1, 7,
    3, 7, 14,
    3, 8, 2,
    3, 15, 8,
    4, 6, 16,
    4, 17, 6,
    4, 7, 1,
    4, 16, 7,
    4, 2, 8,
    4, 8, 17
  ];

  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setIndex(indices);

  // De-index so vertices are unshared, giving sharp origami fold normals
  const flatGeom = geom.toNonIndexed();
  flatGeom.computeVertexNormals();

  // UV coordinates for parchment texture mapping
  const pos = flatGeom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    uvs[i * 2] = (x + 1.5) / 3.0;
    uvs[i * 2 + 1] = (z + 2.6) / 5.2;
  }
  flatGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  return flatGeom;
}

// ---------------------------------------------------------------------------
// PAPER BOAT COMPONENT WITH R3F PHYSICS LOOP
// ---------------------------------------------------------------------------

export const PaperBoat: React.FC<PaperBoatProps> = ({
  initialPosition = [0, 0, 0],
  scale = 1.0,
  turnSpeed = 4.5,
  chaseSpeed = 2.8,
  stopDistance = 0.6,
  normalMapUrl = '/textures/paper_normal.png',
  onTelemetryUpdate,
}) => {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const geometry = useMemo(() => createOrigamiBoatGeometry(), []);

  // Zero-allocation scratch structures retained across frames
  const scratch = useMemo(() => ({
    ray: new THREE.Ray(),
    cursorTarget: new THREE.Vector3(initialPosition[0], 0, initialPosition[2]),
    waveOutput: { height: 0, slopeX: 0, slopeZ: 0 },
    currentEuler: new THREE.Euler(0, 0, 0, 'YXZ'),
    targetQuat: new THREE.Quaternion(),
    currentYaw: 0,
    currentSpeed: 0,
    hasTarget: false,
    lastTelemetryEmit: 0,
  }), [initialPosition]);

  // Load parchment texture if present
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const loader = new THREE.TextureLoader();
    loader.load(
      normalMapUrl,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 4);
        if (meshRef.current) {
          const mat = meshRef.current.material as THREE.MeshStandardMaterial;
          mat.normalMap = tex;
          mat.normalScale.set(0.35, 0.35);
          mat.needsUpdate = true;
        }
      },
      undefined,
      () => {
        // Fallback gracefully
      }
    );
  }, [normalMapUrl]);

  useFrame((state, delta) => {
    const boat = groupRef.current;
    if (!boat) return;

    const { pointer, camera, clock } = state;
    const { ray, cursorTarget, waveOutput, currentEuler } = scratch;

    // Clamp delta to protect against tab switches
    const dt = Math.min(delta, 0.1);
    const time = clock.getElapsedTime();

    // 1. Normalized Raycasting onto Plane y = 0 without THREE.Raycaster allocation
    ray.origin.setFromMatrixPosition(camera.matrixWorld);
    ray.direction
      .set(pointer.x, pointer.y, 0.5)
      .unproject(camera)
      .sub(ray.origin)
      .normalize();

    // Direct intersection test against ocean plane y = 0
    if (Math.abs(ray.direction.y) > 1e-6) {
      const t = -ray.origin.y / ray.direction.y;
      if (t >= 0) {
        cursorTarget.copy(ray.origin).addScaledVector(ray.direction, t);
        // Constrain target within harbor bounds
        cursorTarget.x = THREE.MathUtils.clamp(cursorTarget.x, -25, 25);
        cursorTarget.z = THREE.MathUtils.clamp(cursorTarget.z, -25, 25);
        scratch.hasTarget = true;
      }
    }

    // 2. Translational Movement (Boat chases cursor wake)
    const dx = cursorTarget.x - boat.position.x;
    const dz = cursorTarget.z - boat.position.z;
    const distToTarget = Math.hypot(dx, dz);

    let instantSpeed = 0;
    if (distToTarget > stopDistance && scratch.hasTarget) {
      const step = Math.min(chaseSpeed * dt, distToTarget);
      boat.position.x += (dx / distToTarget) * step;
      boat.position.z += (dz / distToTarget) * step;
      instantSpeed = step / dt;

      // 3. Target Yaw towards movement direction (bow points along +Z)
      const targetYaw = Math.atan2(dx, dz);
      const yawDifference = normalizeAngle(targetYaw - scratch.currentYaw);

      // Frame-rate independent exponential smoothing
      const yawLerpFactor = 1.0 - Math.exp(-turnSpeed * dt);
      scratch.currentYaw += yawDifference * yawLerpFactor;
      scratch.currentYaw = normalizeAngle(scratch.currentYaw);
    } else {
      // Idle wave swaying
      const idleYaw = Math.sin(time * 0.4) * 0.08;
      scratch.currentYaw = THREE.MathUtils.lerp(
        scratch.currentYaw,
        scratch.currentYaw + idleYaw,
        dt * 0.5
      );
    }

    // Smooth speed gauge
    scratch.currentSpeed = THREE.MathUtils.lerp(
      scratch.currentSpeed,
      instantSpeed,
      dt * 4.0
    );

    // 4. Wave Elevation and Slope Sampling
    evaluateOceanWave(boat.position.x, boat.position.z, time, OCEAN_WAVES, waveOutput);

    // Exact wave displacement along Y with slight buoyant hull flotation offset
    const flotationOffset = 0.08;
    boat.position.y = waveOutput.height + flotationOffset;

    // 5. Pitch & Roll alignment from analytical surface slopes
    // Pitch corresponds to forward tilt (Z gradient), Roll to sideways tilt (X gradient)
    const targetPitch = Math.atan(waveOutput.slopeZ);
    const targetRoll = Math.atan(-waveOutput.slopeX);

    // Compose Euler angles using 'YXZ' order to decouple yaw heading from pitch/roll
    currentEuler.set(targetPitch, scratch.currentYaw, targetRoll, 'YXZ');
    boat.quaternion.setFromEuler(currentEuler);

    // 6. Telemetry emission (throttled to ~10Hz for smooth HUD updates)
    if (onTelemetryUpdate && time - scratch.lastTelemetryEmit >= 0.08) {
      scratch.lastTelemetryEmit = time;
      let headingDeg = Math.round((scratch.currentYaw * 180) / Math.PI);
      if (headingDeg < 0) headingDeg += 360;

      onTelemetryUpdate({
        heading: headingDeg,
        speed: Number((scratch.currentSpeed * 0.55).toFixed(1)),
        x: Number(boat.position.x.toFixed(1)),
        z: Number(boat.position.z.toFixed(1)),
        pitch: Number((targetPitch * (180 / Math.PI)).toFixed(1)),
        roll: Number((targetRoll * (180 / Math.PI)).toFixed(1)),
      });
    }
  });

  return (
    <group ref={groupRef} position={initialPosition} scale={scale}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#FAF8F5"
          roughness={0.78}
          metalness={0.02}
          flatShading={true}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
