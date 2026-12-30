'use client';

import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { oceanVertexShader, oceanFragmentShader } from '../../shaders/oceanShaders';

export interface OceanSurfaceProps {
  size?: number;
  segments?: number;
  lightDirection?: [number, number, number];
  lightColor?: string;
  ripplePulseTrigger?: number;
  onPointerWave?: (point: THREE.Vector2) => void;
}

/**
 * OceanSurface - Real-time GPU Gerstner & Analytical Sum-of-Sines wave surface.
 * Evaluates 4 octaves in vertex shaders with dynamic mouse ripples and underwater grid illumination.
 */
export const OceanSurface: React.FC<OceanSurfaceProps> = ({
  size = 180,
  segments = 110,
  lightDirection = [0.4, 0.8, 0.3],
  lightColor = '#d8f0ff',
  ripplePulseTrigger = 0,
  onPointerWave,
}) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const mousePlaneHit = useRef<THREE.Vector2>(new THREE.Vector2(0, 0));
  const scratchRay = useMemo(() => new THREE.Ray(), []);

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

  // External ripple pulse excitation (e.g. from NPM copy or button interaction)
  useEffect(() => {
    if (ripplePulseTrigger > 0) {
      uniforms.uMouseStrength.value = 1.6;
    }
  }, [ripplePulseTrigger, uniforms]);

  useFrame((state, delta) => {
    // Tick wave time uniform
    uniforms.uTime.value = state.clock.getElapsedTime();

    // Raycast pointer against horizontal plane y = 0
    const { camera, pointer } = state;
    scratchRay.origin.setFromMatrixPosition(camera.matrixWorld);
    scratchRay.direction
      .set(pointer.x, pointer.y, 0.5)
      .unproject(camera)
      .sub(scratchRay.origin)
      .normalize();

    if (Math.abs(scratchRay.direction.y) > 1e-6) {
      const t = -scratchRay.origin.y / scratchRay.direction.y;
      if (t >= 0) {
        const hitX = scratchRay.origin.x + scratchRay.direction.x * t;
        const hitZ = scratchRay.origin.z + scratchRay.direction.z * t;
        
        // If pointer is moving across canvas, stir the water
        const dist = Math.hypot(hitX - mousePlaneHit.current.x, hitZ - mousePlaneHit.current.y);
        if (dist > 0.05) {
          mousePlaneHit.current.set(hitX, hitZ);
          uniforms.uMouseWave.value.set(hitX, hitZ);
          uniforms.uMouseStrength.value = Math.min(
            uniforms.uMouseStrength.value + dist * 0.4,
            1.2
          );
          if (onPointerWave) {
            onPointerWave(mousePlaneHit.current);
          }
        }
      }
    }

    // Smooth exponential decay of mouse disturbance ripples
    uniforms.uMouseStrength.value = THREE.MathUtils.lerp(
      uniforms.uMouseStrength.value,
      0.0,
      delta * 2.0
    );
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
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
