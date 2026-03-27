'use client';

import { Cylinder, Box } from '@react-three/drei';
import { Dustbin } from '../../store/useCityStore';

interface DustbinModelProps {
  dustbin: Dustbin;
}

export function DustbinModel({ dustbin }: DustbinModelProps) {
  const isSaturated = dustbin.fillLevel > 80;
  
  return (
    <group position={dustbin.position}>
      {/* Container */}
      <Cylinder args={[0.3, 0.3, 0.8, 8]} position={[0, 0.4, 0]}>
        <meshStandardMaterial color={isSaturated ? "#ff3333" : "#444"} />
      </Cylinder>
      
      {/* Lid */}
      <Cylinder args={[0.35, 0.35, 0.1, 8]} position={[0, 0.85, 0]}>
        <meshStandardMaterial color="#222" />
      </Cylinder>

      {/* Fill Level Indicator */}
      <Box args={[0.1, (dustbin.fillLevel / 100) * 0.6, 0.1]} position={[0.35, 0.4, 0]}>
         <meshStandardMaterial color={isSaturated ? "#ff0000" : "#00ff00"} />
      </Box>
    </group>
  );
}
