'use client';

import { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox, Text, useCursor } from '@react-three/drei';
import * as THREE from 'three';
import { Zone, Dustbin, useCityStore } from '../../store/useCityStore';

import { Building } from './Building';
import { DustbinModel } from './DustbinModel';

interface ZoneTileProps {
  zone: Zone;
}

export function ZoneTile({ zone }: ZoneTileProps) {
  const cleanZone = useCityStore((state) => state.cleanZone);
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);

  const getZoneColor = (zone: Zone) => {
    // Base color from dirt level
    const dirtFactor = zone.dirtLevel / 100;
    const riskFactor = zone.riskScore / 100;
    
    // Mix dirt (reddish) and risk (yellowish/orange)
    const color = new THREE.Color().lerpColors(
      new THREE.Color('#4caf50'), // Clean green
      new THREE.Color('#f44336'), // Dirty red
      dirtFactor
    );

    // If risk is high, shift towards orange/yellow
    if (riskFactor > 0.5) {
      color.lerp(new THREE.Color('#ff9800'), (riskFactor - 0.5) * 2);
    }

    return color.lerp(new THREE.Color('#333'), 0.1);
  };

  const zoneColor = getZoneColor(zone);

  // Generate building positions for this zone
  const buildingPositions: [number, number, number][] = [
    [-3, 0, -3], [3, 0, -3], [-3, 0, 3], [3, 0, 3]
  ];

  return (
    <group position={zone.position}>
      {/* Zone Floor Tile */}
      <RoundedBox
        ref={meshRef}
        args={zone.size}
        radius={0.2}
        smoothness={4}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          cleanZone(zone.id);
        }}
      >
        <meshStandardMaterial 
          color={zoneColor} 
          roughness={0.7} 
          metalness={0.2}
          emissive={hovered ? zoneColor : '#000'}
          emissiveIntensity={hovered ? 0.3 : 0}
        />
      </RoundedBox>

      {/* Buildings */}
      {buildingPositions.map((pos, i) => (
        <Building 
          key={i} 
          type={zone.type} 
          position={pos} 
          seed={i + zone.id.length} 
        />
      ))}

      {/* Zone Label when hovered */}
      {hovered && (
        <Text
          position={[0, zone.size[1] + 10, 0]}
          fontSize={0.6}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#000000"
        >
          {zone.name}
          {`\nDirt: ${Math.round(zone.dirtLevel)}%`}
          {`\nRisk: ${Math.round(zone.riskScore)}%`}
          {`\nProb: ${Math.round(zone.dirtProbability)}%`}
          {`\nTo critical: ${Math.round(zone.timeToCritical)}m`}
          {`\n${zone.forecast}`}
        </Text>
      )}

      {/* Persistent Risk Indicators */}
      {zone.riskScore > 70 && (
        <group position={[0, 4, 0]}>
          <Text
            fontSize={1.2}
            color="#ff0000"
            anchorX="center"
            anchorY="middle"
          >
            ⚠
          </Text>
          <Text
            position={[0, -1, 0]}
            fontSize={0.4}
            color="#ff0000"
            anchorX="center"
            anchorY="middle"
          >
            HIGH RISK
          </Text>
        </group>
      )}

      {zone.dirtLevel > 50 && (
        <group position={[3, 4, 3]}>
          <Text
            fontSize={1.0}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
          >
            🧹
          </Text>
        </group>
      )}

      {/* Decorative Border for Zone */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[zone.size[0] + 0.2, zone.size[2] + 0.2]} />
        <meshBasicMaterial color="#444" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
