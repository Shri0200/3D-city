'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, useMemo } from 'react';
import * as THREE from 'three';

interface CleanEffectProps {
  position: [number, number, number];
  onComplete: () => void;
}

export function CleanEffect({ position, onComplete }: CleanEffectProps) {
  const points = useRef<THREE.Points>(null);
  const particleCount = 100;

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const vel = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;
      
      vel[i * 3] = (Math.random() - 0.5) * 0.2;
      vel[i * 3 + 1] = Math.random() * 0.2 + 0.1;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return [pos, vel];
  }, []);

  const start = Date.now();

  useFrame(() => {
    if (!points.current) return;
    const elapsed = Date.now() - start;
    if (elapsed > 1000) {
      onComplete();
      return;
    }

    const posAttr = points.current.geometry.attributes.position;
    for (let i = 0; i < particleCount; i++) {
      posAttr.array[i * 3] += velocities[i * 3];
      posAttr.array[i * 3 + 1] += velocities[i * 3 + 1];
      posAttr.array[i * 3 + 2] += velocities[i * 3 + 2];
      
      // Gravity
      velocities[i * 3 + 1] -= 0.005;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={points} position={position}>
      <bufferGeometry attach="geometry">
        <bufferAttribute
          {...({
            attach: "attributes-position",
            count: particleCount,
            array: positions,
            itemSize: 3,
          } as any)}
        />
      </bufferGeometry>
      <pointsMaterial 
        attach="material" 
        size={0.15} 
        color="#00ffff" 
        transparent 
        opacity={0.8} 
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
