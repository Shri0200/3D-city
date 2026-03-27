import { create } from 'zustand';
import { CivicAI } from '../backend/CivicAI';
import { CivicService } from '../lib/CivicService';

export interface Zone {
  id: string;
  name: string;
  position: [number, number, number];
  size: [number, number, number];
  dirtLevel: number; // 0-100
  trafficLevel: number; // 1-5
  type: 'residential' | 'commercial' | 'park' | 'industrial' | 'police' | 'gym' | 'restaurant';
  lastCleaned: number;
  wasteGenerationRate: number;
  cleaningFrequency: number;
  populationDensity: number;
  dirtProbability: number;
  timeToModerate: number;
  timeToCritical: number;
  riskScore: number;
  forecast: string;
}

export interface Dustbin {
  id: string;
  zoneId: string;
  position: [number, number, number];
  fillLevel: number; // 0-100
}

export interface CleaningAgent {
  id: string;
  position: [number, number, number];
  targetZoneId: string | null;
  status: 'IDLE' | 'MOVING' | 'CLEANING';
  speed: number;
}

export interface Person {
  id: string;
  position: [number, number, number];
  targetPosition: [number, number, number];
  isSpitting: boolean;
  spitCooldown: number;
}

interface CityState {
  zones: Zone[];
  dustbins: Dustbin[];
  agents: CleaningAgent[];
  persons: Person[];
  globalCleanliness: number;
  timeOfDay: number; // 0-24
  score: number;
  isSimulating: boolean;
  governmentSupportEnabled: boolean;
  simulationSpeed: number;
  lastSyncTimestamp: number;
  isBackendConnected: boolean;
  
  // Actions
  setZones: (zones: Zone[]) => void;
  cleanZone: (zoneId: string) => void;
  updateZone: (zoneId: string, updates: Partial<Zone>) => void;
  syncWithBackend: () => Promise<void>;
  tick: () => void;
  spawnDustbin: (zoneId: string, position: [number, number, number]) => void;
  emptyDustbin: (dustbinId: string) => void;
  toggleSimulation: () => void;
  toggleGovernmentSupport: () => void;
  setSimulationSpeed: (speed: number) => void;
  addScore: (points: number) => void;
  autoSpawnDustbins: () => void;
  triggerGarbageSpike: (zoneId?: string) => void;
}

// Initial zone data (a 10x10 grid)
const INITIAL_ZONES: Zone[] = [];
const GRID_SIZE = 10;
const ZONE_GAP = 12;

for (let x = 0; x < GRID_SIZE; x++) {
  for (let z = 0; z < GRID_SIZE; z++) {
    const id = `zone-${x}-${z}`;
    const types: Zone['type'][] = ['residential', 'commercial', 'park', 'industrial', 'police', 'gym', 'restaurant'];
    const type = types[(x * GRID_SIZE + z) % types.length];
    
    // Assign properties based on type
    const wasteGenerationRate = type === 'commercial' ? 0.8 : type === 'park' ? 0.3 : 0.5;
    const cleaningFrequency = type === 'commercial' ? 5 : type === 'park' ? 2 : 3;
    const populationDensity = type === 'residential' ? 0.9 : type === 'commercial' ? 0.7 : 0.4;

    INITIAL_ZONES.push({
      id,
      name: `${type.charAt(0).toUpperCase() + type.slice(1)} Zone ${x},${z}`,
      position: [(x - (GRID_SIZE - 1) / 2) * ZONE_GAP, 0, (z - (GRID_SIZE - 1) / 2) * ZONE_GAP],
      size: [10, 0.5, 10],
      dirtLevel: Math.random() * 30,
      trafficLevel: 1 + Math.floor(Math.random() * 5),
      type,
      lastCleaned: Date.now(),
      wasteGenerationRate,
      cleaningFrequency,
      populationDensity,
      dirtProbability: 0,
      timeToModerate: 0,
      timeToCritical: 0,
      riskScore: 0,
      forecast: 'Calculating...',
    });
  }
}

// Initial dustbins: Exactly 2 bins per city zone tile
const INITIAL_DUSTBINS: Dustbin[] = [];

INITIAL_ZONES.forEach((zone) => {
  // Place two bins symmetrically within the 10x10 tile
  const offsets = [[-3, 0], [3, 0]]; 
  offsets.forEach(([dx, dz]) => {
    INITIAL_DUSTBINS.push({
      id: `bin-init-${zone.id}-${dx}-${dz}`,
      zoneId: zone.id,
      position: [zone.position[0] + dx, 0, zone.position[2] + dz],
      fillLevel: Math.random() * 20,
    });
  });
});

export const useCityStore = create<CityState>((set, get) => ({
  zones: INITIAL_ZONES,
  dustbins: INITIAL_DUSTBINS,
  agents: [
    { id: 'bot-1', position: [-20, 0, -20], targetZoneId: null, status: 'IDLE', speed: 0.2 },
    { id: 'bot-2', position: [20, 0, 20], targetZoneId: null, status: 'IDLE', speed: 0.25 },
    { id: 'bot-3', position: [-20, 0, 20], targetZoneId: null, status: 'IDLE', speed: 0.22 },
    { id: 'bot-4', position: [20, 0, -20], targetZoneId: null, status: 'IDLE', speed: 0.23 },
    { id: 'bot-5', position: [0, 0, 0], targetZoneId: null, status: 'IDLE', speed: 0.21 },
    { id: 'bot-6', position: [-40, 0, 0], targetZoneId: null, status: 'IDLE', speed: 0.24 },
    { id: 'bot-7', position: [40, 0, 0], targetZoneId: null, status: 'IDLE', speed: 0.2 },
    { id: 'bot-8', position: [0, 0, -40], targetZoneId: null, status: 'IDLE', speed: 0.26 },
    { id: 'bot-9', position: [0, 0, 40], targetZoneId: null, status: 'IDLE', speed: 0.22 },
    { id: 'bot-10', position: [30, 0, -30], targetZoneId: null, status: 'IDLE', speed: 0.25 }
  ],
  persons: Array.from({ length: 50 }, (_, i) => ({
    id: `person-${i}`,
    position: [(Math.random() - 0.5) * 100, 0, (Math.random() - 0.5) * 100],
    targetPosition: [(Math.random() - 0.5) * 100, 0, (Math.random() - 0.5) * 100],
    isSpitting: false,
    spitCooldown: 0,
  })),
  globalCleanliness: 100,
  timeOfDay: 8,
  score: 0,
  isSimulating: true,
  governmentSupportEnabled: true,
  simulationSpeed: 1,
  lastSyncTimestamp: 0,
  isBackendConnected: false,

  // Initial connection test
  _init: (() => {
    CivicService.testConnection();
  })(),

  setZones: (zones) => set({ zones }),
  
  cleanZone: (zoneId) => {
    set((state) => ({
      zones: state.zones.map((z) => 
        z.id === zoneId ? { ...z, dirtLevel: 0, lastCleaned: Date.now() } : z
      ),
      score: state.score + 100,
    }));
  },

  updateZone: (zoneId, updates) => {
    set((state) => ({
      zones: state.zones.map((z) => z.id === zoneId ? { ...z, ...updates } : z),
    }));
  },

  spawnDustbin: (zoneId, position) => {
    const newDustbin: Dustbin = {
      id: `bin-${Math.random().toString(36).substr(2, 9)}`,
      zoneId,
      position,
      fillLevel: 0,
    };
    set((state) => ({
      dustbins: [...state.dustbins, newDustbin],
    }));
  },

  emptyDustbin: (dustbinId) => {
    set((state) => ({
      dustbins: state.dustbins.map((b) => 
        b.id === dustbinId ? { ...b, fillLevel: 0 } : b
      ),
      score: state.score + 50,
    }));
  },

  toggleSimulation: () => set((state) => ({ isSimulating: !state.isSimulating })),
  toggleGovernmentSupport: () => set((state) => ({ governmentSupportEnabled: !state.governmentSupportEnabled })),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),
  autoSpawnDustbins: () => {
    // Disabled as dustbins are now uniformly distributed at 15m intervals
  },

  addScore: (points) => set((state) => ({ score: state.score + points })),

  triggerGarbageSpike: (zoneId) => {
    const { zones } = get();
    const targetId = zoneId || zones[Math.floor(Math.random() * zones.length)].id;
    
    set((state) => ({
      zones: state.zones.map((z) => 
        z.id === targetId ? { ...z, dirtLevel: Math.min(100, z.dirtLevel + 40) } : z
      ),
    }));
    
    console.warn(`[EVENT] Garbage Spike triggered in ${targetId}`);
  },

  syncWithBackend: async () => {
    const { zones, isSimulating } = get();
    if (!isSimulating) return;

    try {
      // Sync all zones in parallel for efficiency with larger grid sizes
      const predictionPromises = zones.map(zone => 
        CivicService.getPredictions({
          zone_id: zone.id,
          zone_type: zone.type,
          dirtLevel: zone.dirtLevel,
          trafficLevel: zone.trafficLevel,
          populationDensity: zone.populationDensity,
          cleaningEfficiency: 0.8, // Mock value
          timestamp: Date.now() / 1000
        })
      );

      const predictions = await Promise.all(predictionPromises);

      const updatedZones = zones.map((zone, i) => {
        const prediction = predictions[i];
        return {
          ...zone,
          dirtProbability: prediction.probability,
          timeToCritical: prediction.time_to_critical,
          riskScore: prediction.risk_score,
          forecast: prediction.recommendations[0] || zone.forecast,
        };
      });

      set({ zones: updatedZones, isBackendConnected: true, lastSyncTimestamp: Date.now() });
    } catch (error) {
      console.error('Failed to sync with backend:', error);
      if (error instanceof TypeError && error.message === 'Load failed') {
        console.warn('Network Error: Is the Python Backend running on http://localhost:8000?');
      }
      set({ isBackendConnected: false });
    }
  },

  tick: () => {
    if (!get().isSimulating) return;

    set((state) => {
      // Periodic backend sync (e.g., every 5 seconds of real time)
      const now = Date.now();
      if (now - state.lastSyncTimestamp > 5000) {
        // Trigger async sync without blocking tick
        setTimeout(() => get().syncWithBackend(), 0);
      }

      // Random Garbage Spike Event (0.1% chance per tick)
      if (Math.random() < 0.001) {
        setTimeout(() => get().triggerGarbageSpike(), 0);
      }

      // Advance time based on simulation speed
      const timeStep = 0.01 * state.simulationSpeed;
      const newTimeOfDay = (state.timeOfDay + timeStep) % 24;
      
      const isPeakHour = (newTimeOfDay >= 8 && newTimeOfDay <= 10) || (newTimeOfDay >= 17 && newTimeOfDay <= 19);

      const updatedZones = state.zones.map((zone) => {
        // AI Predictions
        const dirtProbability = CivicAI.predictDirtProbability(zone, newTimeOfDay);
        const { moderate, critical } = CivicAI.estimateTimeToDirty(zone);
        const riskScore = CivicAI.calculateRiskScore({ ...zone, dirtProbability });
        const forecast = CivicAI.generateForecast({ ...zone, dirtProbability }, critical, dirtProbability);

        // Check if a cleaning agent is active in this zone
        const hasAgent = state.agents.some(a => a.targetZoneId === zone.id && a.status === 'CLEANING');
        const hasDustbins = state.dustbins.some(d => d.zoneId === zone.id);

        // Compute next dirt level
        const nextDirt = CivicAI.getUpdatedDirtLevel(
          zone, 
          isPeakHour, 
          state.governmentSupportEnabled,
          hasAgent,
          hasDustbins
        );

        // Anomaly Detection
        const anomaly = CivicAI.detectAnomaly({ ...zone, dirtLevel: nextDirt }, zone.dirtLevel);
        if (anomaly.detected) {
          console.warn(anomaly.message);
          // In a real app, we might add this to an alerts state
        }

        return { 
          ...zone, 
          dirtLevel: nextDirt,
          dirtProbability,
          timeToModerate: moderate,
          timeToCritical: critical,
          riskScore,
          forecast,
        };
      });

      // Update dustbins
      const updatedDustbins = state.dustbins.map((bin) => {
        const zone = updatedZones.find((z) => z.id === bin.zoneId);
        const binFillRate = (zone?.trafficLevel || 1) * 0.1 * state.simulationSpeed;
        return { ...bin, fillLevel: Math.min(100, bin.fillLevel + binFillRate) };
      });

      // Global cleanliness calculation
      const avgDirt = updatedZones.reduce((acc, z) => acc + z.dirtLevel, 0) / updatedZones.length;
      const globalScore = 100 - avgDirt;

      // Update agents
      const updatedAgents = state.agents.map((agent): CleaningAgent => {
        // If gov support is disabled, bots stop working or work much slower
        if (!state.governmentSupportEnabled && Math.random() > 0.1) {
          return { ...agent, status: 'IDLE' };
        }

        if (!agent.targetZoneId) {
          // Find zone with highest risk or dirt level
          const highestRisk = [...updatedZones].sort((a, b) => b.riskScore - a.riskScore)[0];
          if (highestRisk && (highestRisk.riskScore > 40 || highestRisk.dirtLevel > 50)) {
            return { ...agent, targetZoneId: highestRisk.id, status: 'MOVING' };
          }
          return { ...agent, status: 'IDLE' };
        }

        const targetZone = updatedZones.find((z) => z.id === agent.targetZoneId);
        if (!targetZone) return { ...agent, targetZoneId: null, status: 'IDLE' };

        // Move towards target
        const dx = targetZone.position[0] - agent.position[0];
        const dz = targetZone.position[2] - agent.position[2];
        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < 1) {
          // Start cleaning if arrived
          if (targetZone.dirtLevel > 5) {
            return { ...agent, status: 'CLEANING' };
          } else {
            return { ...agent, targetZoneId: null, status: 'IDLE' };
          }
        }

        // Simple movement (scaled by simulation speed)
        const moveX = (dx / distance) * agent.speed * state.simulationSpeed;
        const moveZ = (dz / distance) * agent.speed * state.simulationSpeed;
        
        return {
          ...agent,
          position: [agent.position[0] + moveX, 0, agent.position[2] + moveZ],
          status: 'MOVING'
        };
      });

      // Update persons (citizens)
      const updatedPersons = state.persons.map((person): Person => {
        const dx = person.targetPosition[0] - person.position[0];
        const dz = person.targetPosition[2] - person.position[2];
        const distance = Math.sqrt(dx * dx + dz * dz);

        // Move towards target
        let newX = person.position[0];
        let newZ = person.position[2];
        let newTarget = person.targetPosition;
        let isSpitting = person.isSpitting;
        let spitCooldown = Math.max(0, person.spitCooldown - 1);

        if (distance < 1) {
          // Pick new random target
          newTarget = [(Math.random() - 0.5) * 100, 0, (Math.random() - 0.5) * 100];
        } else {
          newX += (dx / distance) * 0.05 * state.simulationSpeed;
          newZ += (dz / distance) * 0.05 * state.simulationSpeed;
        }

        // Random Spitting behavior
        if (!isSpitting && spitCooldown === 0 && Math.random() < 0.0005) {
          isSpitting = true;
          spitCooldown = 50; // Show spitting for 50 ticks
          
          // Find current zone and add dirt
          const currentZone = updatedZones.find(z => 
            Math.abs(z.position[0] - newX) < 6 && Math.abs(z.position[2] - newZ) < 6
          );
          if (currentZone) {
            currentZone.dirtLevel = Math.min(100, currentZone.dirtLevel + 5);
          }
        } else if (isSpitting && spitCooldown < 40) {
          isSpitting = false;
        }

        return {
          ...person,
          position: [newX, 0, newZ],
          targetPosition: newTarget,
          isSpitting,
          spitCooldown
        };
      });

      return {
        zones: updatedZones,
        dustbins: updatedDustbins,
        agents: updatedAgents,
        persons: updatedPersons,
        timeOfDay: newTimeOfDay,
        globalCleanliness: globalScore,
      };
    });
  },
}));
