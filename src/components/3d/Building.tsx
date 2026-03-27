'use client';

import { Box, Cone, Cylinder, Sphere } from '@react-three/drei';
import { Zone } from '../../store/useCityStore';

interface BuildingProps {
  type: Zone['type'];
  position: [number, number, number];
  seed: number;
}

export function Building({ type, position, seed }: BuildingProps) {
  const height = 
    type === 'commercial' ? 10 + (seed % 8) : 
    type === 'residential' ? 4 + (seed % 4) : 
    type === 'police' ? 6 + (seed % 2) : 
    type === 'gym' ? 5 + (seed % 2) : 
    type === 'restaurant' ? 3 + (seed % 2) : 
    type === 'industrial' ? 4 + (seed % 3) : 
    1;
  const color = 
    type === 'commercial' ? '#446688' : 
    type === 'residential' ? '#aa8866' : 
    type === 'park' ? '#44aa44' : 
    type === 'police' ? '#1133aa' : 
    type === 'gym' ? '#44ffaa' : 
    type === 'restaurant' ? '#ff8844' : 
    '#888888';

  if (type === 'park') {
    // ... tree logic (same as before)
    return (
      <group position={position}>
        <Cylinder args={[0.1, 0.2, 0.5]} position={[0, 0.25, 0]}>
          <meshStandardMaterial color="#553311" />
        </Cylinder>
        <Sphere args={[0.4]} position={[0, 0.7, 0]}>
          <meshStandardMaterial color="#228822" />
        </Sphere>
      </group>
    );
  }

  return (
    <group position={position}>
      <Box args={[1.5, height, 1.5]} position={[0, height / 2, 0]}>
        <meshStandardMaterial color={color} roughness={0.3} metalness={0.5} />
      </Box>

      {/* Police Siren */}
      {type === 'police' && (
        <Box args={[0.4, 0.2, 0.4]} position={[0, height + 0.1, 0]}>
          <meshStandardMaterial color="#ff0000" emissive="#ff0000" emissiveIntensity={2} />
        </Box>
      )}

      {/* Restaurant Awning */}
      {type === 'restaurant' && (
        <Box args={[1.8, 0.1, 0.5]} position={[0, 1.2, 0.8]} rotation={[0.4, 0, 0]}>
           <meshStandardMaterial color="#ff4444" />
        </Box>
      )}

      {/* Gym Sign */}
      {type === 'gym' && (
        <group position={[0, height - 1, 0.8]}>
           <Cylinder args={[0.2, 0.2, 0.6]} rotation={[0, 0, Math.PI / 2]}>
              <meshStandardMaterial color="#333" />
           </Cylinder>
        </group>
      )}

      {/* Windows */}
      {!['industrial', 'park'].includes(type) && (
        <group position={[0, height / 2, 0.76]}>
          {Array.from({ length: Math.floor(height) }).map((_, i) => (
            <Box key={i} args={[0.8, 0.4, 0.01]} position={[0, -height/2 + 0.5 + i, 0]}>
              <meshStandardMaterial color="#ffffcc" emissive="#ffffcc" emissiveIntensity={0.5} />
            </Box>
          ))}
        </group>
      )}
    </group>
  );
}
