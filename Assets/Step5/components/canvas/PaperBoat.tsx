'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { sampleGerstnerWave } from '../../hooks/useBuoyancy';

export interface PaperBoatProps {
  initialPosition?: [number, number, number];
  scale?: number;
  normalMapUrl?: string;
  enableBuoyancy?: boolean;
  driftSpeed?: number;
  interactiveSteering?: boolean;
}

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

/**
 * PaperBoat - 3D Origami Paper Boat with real-time buoyancy and physics.
 * Evaluates the analytical GPU wave displacement function to bob, pitch,
 * and roll in mathematical synchrony with visible water waves.
 */
export const PaperBoat: React.FC<PaperBoatProps> = ({
  initialPosition = [0, 0, 0],
  scale = 1.0,
  normalMapUrl = '/textures/paper_normal.png',
  enableBuoyancy = true,
  driftSpeed = 0.3,
  interactiveSteering = true,
}) => {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const normalMapRef = useRef<THREE.Texture | null>(null);

  // Generate procedural origami geometry once
  const geometry = useMemo(() => createOrigamiBoatGeometry(), []);

  // Load subtle parchment paper normal texture if available
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      normalMapUrl,
      (tex) => {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(2, 4);
        normalMapRef.current = tex;
        if (meshRef.current) {
          const mat = meshRef.current.material as THREE.MeshStandardMaterial;
          mat.normalMap = tex;
          mat.normalScale.set(0.4, 0.4);
          mat.needsUpdate = true;
        }
      },
      undefined,
      () => {
        // Fallback gracefully without normal map
      }
    );
  }, [normalMapUrl]);

  // Orientation targets for smooth interpolation
  const currentPos = useRef(new THREE.Vector3(...initialPosition));
  const currentRot = useRef(new THREE.Euler(0, 0, 0));
  const targetQuat = useRef(new THREE.Quaternion());

  useFrame((state, delta) => {
    if (!groupRef.current || !enableBuoyancy) return;

    const t = state.clock.getElapsedTime();

    // Gentle orbital drift around harbor center
    const driftAngle = t * 0.08 * driftSpeed;
    const targetX = initialPosition[0] + Math.sin(driftAngle) * 3.5;
    const targetZ = initialPosition[2] + Math.cos(driftAngle) * 2.0;

    currentPos.current.x = THREE.MathUtils.lerp(
      currentPos.current.x,
      targetX,
      delta * 1.5
    );
    currentPos.current.z = THREE.MathUtils.lerp(
      currentPos.current.z,
      targetZ,
      delta * 1.5
    );

    // Sample ocean wave height and normal at boat world coordinates
    const wave = sampleGerstnerWave(
      currentPos.current.x,
      currentPos.current.z,
      t
    );

    // Real-time buoyancy height (+ 0.12 water displacement offset)
    const targetY = wave.displacement.y + 0.12;
    currentPos.current.y = THREE.MathUtils.lerp(
      currentPos.current.y,
      targetY,
      delta * 8.0
    );

    groupRef.current.position.copy(currentPos.current);

    // Compute boat orientation from ocean surface normal
    // Pitch: rotation around X axis (pointing bow up/down)
    // Roll: rotation around Z axis (rocking port/starboard)
    // Yaw: heading angle aligned with travel trajectory + wave flow
    const normal = wave.normal;
    const pitch = -Math.atan2(normal.z, normal.y) * 0.85;
    const roll = Math.atan2(normal.x, normal.y) * 0.85;

    // Steering yaw: face heading trajectory
    let yaw = driftAngle + Math.PI / 2;
    if (interactiveSteering) {
      // Subtle cursor tracking in yaw
      const mouseX = state.pointer.x;
      yaw += mouseX * 0.25;
    }

    // Gentle secondary rocking bob
    const subtleBob = Math.sin(t * 2.2) * 0.03;

    // Smoothly slerp orientation to eliminate jitter
    const euler = new THREE.Euler(pitch + subtleBob, yaw, roll, 'YXZ');
    targetQuat.current.setFromEuler(euler);
    groupRef.current.quaternion.slerp(targetQuat.current, delta * 5.0);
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
          color="#F4F0EA"
          roughness={0.88}
          metalness={0.0}
          flatShading={true}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
};
