'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export interface OceanParticlesProps {
  count?: number;
  color?: string;
  spread?: [number, number, number];
}

/**
 * OceanParticles - Single-draw-call bioluminescent plankton micro-fauna.
 * Employs hardware instanced buffers to render 250+ floating glowing particles
 * drifting with harmonic ocean currents without CPU geometry overhead.
 */
export const OceanParticles: React.FC<OceanParticlesProps> = ({
  count = 250,
  color = '#64FFDA',
  spread = [70, 3.5, 70],
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate deterministic seeds for floating drift paths
  const seeds = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * spread[0],
        y: Math.random() * spread[1] - 0.8,
        z: (Math.random() - 0.5) * spread[2],
        speedX: 0.3 + Math.random() * 0.7,
        speedY: 0.5 + Math.random() * 1.2,
        speedZ: 0.4 + Math.random() * 0.8,
        scaleBase: 0.08 + Math.random() * 0.12,
        pulseFreq: 1.5 + Math.random() * 3.0,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return data;
  }, [count, spread]);

  useFrame((state) => {
    if (!meshRef.current) return;

    const t = state.clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      // Organic drifting paths
      const px = p.x + Math.sin(t * 0.3 * p.speedX + p.phase) * 1.8;
      const py = p.y + Math.sin(t * 0.8 * p.speedY + p.phase) * 0.45;
      const pz = p.z + Math.cos(t * 0.3 * p.speedZ + p.phase) * 1.8;

      dummy.position.set(px, py, pz);

      // Bioluminescent pulsing scale
      const pulse = 0.8 + 0.35 * Math.sin(t * p.pulseFreq + p.phase);
      dummy.scale.setScalar(p.scaleBase * pulse);

      dummy.rotation.x = t * 0.2 + p.phase;
      dummy.rotation.y = t * 0.3 + p.phase;

      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      {/* 4 triangles per particle = 1,000 tris total for 250 particles */}
      <tetrahedronGeometry args={[0.3, 0]} />
      <meshBasicMaterial
        color={color}
        blending={THREE.AdditiveBlending}
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </instancedMesh>
  );
};
