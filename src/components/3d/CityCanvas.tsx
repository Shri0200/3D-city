'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, Stars, Environment, ContactShadows } from '@react-three/drei';
import { Suspense, useEffect } from 'react';
import { useCityStore } from '../../store/useCityStore';
import { ZoneTile } from './ZoneTile';
import { CleaningBot } from './CleaningBot';
import { DustbinModel } from './DustbinModel';
import { PersonModel } from './PersonModel';

export function CityCanvas() {
  const { zones, agents, dustbins, persons, tick, isSimulating, timeOfDay } = useCityStore();

  // Run simulation tick
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulating) {
      interval = setInterval(() => {
        tick();
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isSimulating, tick]);

  // Map time to sun position
  const sunPosition: [number, number, number] = [
    Math.cos((timeOfDay / 24) * Math.PI * 2) * 50,
    Math.sin((timeOfDay / 24) * Math.PI * 2) * 50,
    0
  ];

  return (
    <div className="w-full h-full absolute inset-0 bg-[#0a0a0c]">
      <Canvas shadows dpr={[1, 2]}>
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[50, 40, 50]} fov={50} />
          <OrbitControls 
            maxPolarAngle={Math.PI / 2.1} 
            maxDistance={150} 
            minDistance={20}
            enableDamping
          />

          {/* Environment & Lighting */}
          <Sky 
            sunPosition={sunPosition} 
            turbidity={0.1} 
            rayleigh={2} 
            mieCoefficient={0.005} 
            mieDirectionalG={0.8} 
          />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Environment preset="city" />
          
          <ambientLight intensity={0.2} />
          <directionalLight 
            position={sunPosition} 
            intensity={timeOfDay > 6 && timeOfDay < 18 ? 1.5 : 0.1} 
            castShadow 
            shadow-mapSize={[1024, 1024]}
          />

          {/* City Grid */}
          <group>
            {zones.map((zone) => (
              <ZoneTile key={zone.id} zone={zone} />
            ))}
            {agents.map((agent) => (
              <CleaningBot key={agent.id} agent={agent} />
            ))}
            {dustbins.map((bin) => (
              <DustbinModel key={bin.id} dustbin={bin} />
            ))}
            {persons.map((person) => (
              <PersonModel key={person.id} person={person} />
            ))}
          </group>

          <ContactShadows 
            position={[0, -0.01, 0]} 
            opacity={0.4} 
            scale={150} 
            blur={2} 
            far={10} 
            resolution={512} 
            color="#000000" 
          />
        </Suspense>
      </Canvas>
    </div>
  );
}
