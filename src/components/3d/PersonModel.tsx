'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

interface PersonProps {
  person: {
    id: string;
    position: [number, number, number];
    isSpitting: boolean;
  };
}

export function PersonModel({ person }: PersonProps) {
  const meshRef = useRef<THREE.Group>(null);

  // Smooth position update
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.position.lerp(
        new THREE.Vector3(person.position[0], 0.5, person.position[2]),
        0.1
      );
    }
  });

  return (
    <group ref={meshRef}>
      {/* Human-like shape (simplified) */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <capsuleGeometry args={[0.3, 1, 4, 8]} />
        <meshStandardMaterial color="#6366f1" />
      </mesh>
      
      {/* Head */}
      <mesh castShadow receiveShadow position={[0, 0.8, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#fcd34d" />
      </mesh>

      {/* Spitting Indicator */}
      {person.isSpitting && (
        <Html distanceFactor={10} position={[0, 1.5, 0]}>
          <div className="flex flex-col items-center pointer-events-none select-none">
            <div className="animate-bounce bg-red-500 text-white text-[10px] px-1 rounded shadow-lg font-bold border border-white">
              💦 SPITTING
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}
