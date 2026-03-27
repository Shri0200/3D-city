'use client';

import { Box, Cylinder, Sphere } from '@react-three/drei';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CleaningAgent } from '../../store/useCityStore';

interface CleaningBotProps {
  agent: CleaningAgent;
}

export function CleaningBot({ agent }: CleaningBotProps) {
  const meshRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    
    // Smooth rotation towards movement direction if moving
    if (agent.status === 'MOVING') {
      // In a real impl, we'd calculate target rot, but let's just make it "float"
      meshRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.1;
    } else if (agent.status === 'CLEANING') {
      meshRef.current.rotation.y += 0.2;
      meshRef.current.position.y = 0.5;
    }
  });

  return (
    <group ref={meshRef} position={agent.position}>
      {/* Bot Body */}
      <Cylinder args={[0.6, 0.8, 0.4, 16]} position={[0, 0.2, 0]}>
        <meshStandardMaterial color="#33ddff" metalness={0.8} roughness={0.2} />
      </Cylinder>
      
      {/* Bot Dome */}
      <Sphere args={[0.4]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color="#000" metalness={1} roughness={0} transparent opacity={0.6} />
      </Sphere>

      {/* Internal Core Light */}
      <pointLight 
        color={agent.status === 'CLEANING' ? "#00ffff" : "#33ddff"} 
        intensity={1} 
        distance={3} 
      />

      {/* Cleaning Brush/Arm if cleaning */}
      {agent.status === 'CLEANING' && (
        <group rotation={[0, 0, Math.PI / 2]} position={[0.8, 0, 0]}>
           <Cylinder args={[0.1, 0.1, 1, 8]}>
             <meshStandardMaterial color="#888" />
           </Cylinder>
        </group>
      )}
    </group>
  );
}
