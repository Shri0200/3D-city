'use client';

import { CityCanvas } from '@/components/3d/CityCanvas';
import { Dashboard } from '@/components/ui/Dashboard';
import { CivicDashboard } from '@/components/ui/CivicDashboard';
import { AlertManager } from '@/components/AlertManager';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#050505]">
      {/* 3D Scene Layer */}
      <div className="absolute inset-0 z-0">
        <CityCanvas />
      </div>

      {/* UI Overlay Layer */}
      <Dashboard />
      <CivicDashboard />

      {/* Logic Layers */}
      <AlertManager />

      {/* Initial Loading Overlay */}
      <motion.div 
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 1, delay: 1 }}
        onAnimationComplete={() => console.log('City Ready')}
        className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center pointer-events-none"
      >
        <motion.h1 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-4xl font-black tracking-tighter text-white"
        >
          SHIELD GATE <span className="text-blue-500">v1.0</span>
        </motion.h1>
        <p className="text-white/40 text-xs uppercase tracking-[0.5em] mt-4">Initializing Smart Civic Engine</p>
      </motion.div>
    </main>
  );
}
