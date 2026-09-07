'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { oceanVertexShader, oceanFragmentShader } from '../../shaders/oceanShaders';

export interface OceanSurfaceProps {
  size?: number;
  segments?: number;
  lightDirection?: [number, number, number];
  lightColor?: string;
  onPointerWave?: (point: THREE.Vector2) => void;
}

/**
 * OceanSurface - Real-time GPU Gerstner wave displacement surface.
 * Evaluates two wave octaves and dynamic exponential mouse wakes directly in vertex shaders,
 * shaded by an abyssal Schlick-Fresnel gradient and Blinn-Phong specular moonlight highlight.
 */
export const OceanSurface: React.FC<OceanSurfaceProps> = ({
  size = 160,
  segments = 100,
  lightDirection = [0.4, 0.8, 0.3],
  lightColor = '#d8f0ff',
  onPointerWave,
}) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const mousePlaneHit = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));

  // Uniform bindings
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouseWave: { value: new THREE.Vector2(0, 0) },
      uMouseStrength: { value: 0.0 },
      uLightDirection: {
        value: new THREE.Vector3(...lightDirection).normalize(),
      },
      uLightColor: { value: new THREE.Color(lightColor) },
    }),
    [lightDirection, lightColor]
  );

  useFrame((state, delta) => {
    // Tick wave time uniform
    uniforms.uTime.value = state.clock.getElapsedTime();

    // Smoothly decay mouse disturbance ripples
    uniforms.uMouseStrength.value = THREE.MathUtils.lerp(
      uniforms.uMouseStrength.value,
      0.0,
      delta * 2.2
    );
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    // Stop propagation so parent raycasters don't fight
    e.stopPropagation();
    mousePlaneHit.current.set(e.point.x, e.point.z);
    uniforms.uMouseWave.value.copy(mousePlaneHit.current);
    uniforms.uMouseStrength.value = 1.0;
    if (onPointerWave) {
      onPointerWave(mousePlaneHit.current);
    }
  };

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
      onPointerMove={handlePointerMove}
      receiveShadow
    >
      {/* 100x100 segments = 20,000 tris, 1 draw call */}
      <planeGeometry args={[size, size, segments, segments]} />
      <shaderMaterial
        vertexShader={oceanVertexShader}
        fragmentShader={oceanFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={true}
      />
    </mesh>
  );
};
