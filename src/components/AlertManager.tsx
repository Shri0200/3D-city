'use client';

import { useEffect, useRef } from 'react';
import { useCityStore } from '../store/useCityStore';
import { useAudio } from '../hooks/useAudio';

export function AlertManager() {
  const { zones, dustbins } = useCityStore();
  const { playSound } = useAudio();
  
  const lastAlertTime = useRef<number>(0);
  const alertedZones = useRef<Set<string>>(new Set());

  useEffect(() => {
    const criticalZones = zones.filter(z => z.dirtLevel > 90);
    const overflowingBins = dustbins.filter(b => b.fillLevel > 95);

    // AI Logic: Auto-spawn bins if area is dirty
    useCityStore.getState().autoSpawnDustbins();

    const now = Date.now();
    // Throttle alerts to once every 10 seconds
    if (now - lastAlertTime.current < 10000) return;

    if (criticalZones.length > 0 || overflowingBins.length > 0) {
      // Find new critical zones we haven't alerted for yet
      const newCritical = criticalZones.filter(z => !alertedZones.current.has(z.id));
      
      if (newCritical.length > 0 || overflowingBins.length > 0) {
        playSound('ALERT');
        lastAlertTime.current = now;
        
        // Mark these as alerted
        newCritical.forEach(z => alertedZones.current.add(z.id));
      }
    }

    // Clean up alerted set if zones are no longer critical
    alertedZones.current.forEach(id => {
      if (!criticalZones.find(z => z.id === id)) {
        alertedZones.current.delete(id);
      }
    });

  }, [zones, dustbins, playSound]);

  return null;
}
