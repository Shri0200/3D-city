'use client';

import { useCityStore } from '../../store/useCityStore';
import { useEffect, useState } from 'react';
import { CivicService } from '../../lib/CivicService';

export function CivicDashboard() {
  const { 
    zones, 
    globalCleanliness, 
    timeOfDay, 
    isSimulating, 
    governmentSupportEnabled, 
    simulationSpeed,
    toggleSimulation,
    toggleGovernmentSupport,
    setSimulationSpeed,
    score,
    isBackendConnected,
    updateZone,
    triggerGarbageSpike
  } = useCityStore();

  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimeout: NodeJS.Timeout;
    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;
      
      ws = CivicService.createWebSocket(
        (data) => {
          // Process real-time updates if needed
          console.log('[Dashboard] WebSocket Update Received');
        },
        () => {
          // On Open
          console.log('[Dashboard] Connection Established');
        },
        () => {
          // On Close - Retry after 3s
          if (isMounted) {
            console.log('[Dashboard] Connection broken, retrying in 3s...');
            reconnectTimeout = setTimeout(connect, 3000);
          }
        }
      );
    };

    connect();

    // Chart history tick
    const historyInterval = setInterval(() => {
      if (isSimulating) {
        setHistory(prev => [...prev.slice(-19), globalCleanliness]);
      }
    }, 2000);

    return () => {
      isMounted = false;
      clearTimeout(reconnectTimeout);
      clearInterval(historyInterval);
      ws?.close();
    };
  }, [isSimulating, globalCleanliness]);

  const highRiskZones = [...zones]
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 3);

  return (
    <div className="fixed top-4 left-4 z-50 flex flex-col gap-4 w-80">
      {/* Main Stats */}
      <div className="bg-black/60 backdrop-blur-md border border-white/20 p-4 rounded-xl text-white shadow-2xl">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="text-blue-400">🏙</span> Civic Intel AI
          </h2>
          <div className={`flex items-center gap-1 text-[10px] uppercase font-bold ${isBackendConnected ? 'text-green-400' : 'text-red-400'}`}>
            <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
            {isBackendConnected ? 'Remote AI' : 'Local AI'}
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-white/5 p-2 rounded-lg border border-white/10">
            <div className="text-xs text-gray-400 uppercase">Cleanliness</div>
            <div className="text-2xl font-mono text-green-400">{Math.round(globalCleanliness)}%</div>
          </div>
          <div className="bg-white/5 p-2 rounded-lg border border-white/10">
            <div className="text-xs text-gray-400 uppercase">Civic Score</div>
            <div className="text-2xl font-mono text-yellow-400">{score}</div>
          </div>
        </div>

        {/* Mini Graph */}
        <div className="h-16 w-full bg-black/40 rounded flex items-end gap-1 p-1 mb-4 border border-white/5">
          {history.map((val, i) => (
            <div 
              key={i} 
              className="flex-1 bg-blue-500/50 rounded-t" 
              style={{ height: `${val}%`, minHeight: '2px' }}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <button 
            onClick={toggleSimulation}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${isSimulating ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-green-500/20 text-green-400 border border-green-500/50'}`}
          >
            {isSimulating ? '⏸ Pause Simulation' : '▶ Resume Simulation'}
          </button>
          
          <button 
            onClick={toggleGovernmentSupport}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${governmentSupportEnabled ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50' : 'bg-gray-500/20 text-gray-400 border border-gray-500/50'}`}
          >
            {governmentSupportEnabled ? '🛡 Gov Support: ON' : '🚫 Gov Support: OFF'}
          </button>

          <button 
            onClick={() => triggerGarbageSpike()}
            className="px-4 py-2 rounded-lg font-bold bg-yellow-600/20 text-yellow-500 border border-yellow-600/50 hover:bg-yellow-600/30 transition-all"
          >
            ☣ Trigger Garbage Dump
          </button>

          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs uppercase text-gray-400">Speed:</span>
            {[1, 2, 5].map(s => (
              <button 
                key={s}
                onClick={() => setSimulationSpeed(s)}
                className={`flex-1 py-1 rounded text-xs ${simulationSpeed === s ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400'}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Alert Panel */}
      <div className="bg-black/60 backdrop-blur-md border border-white/20 p-4 rounded-xl text-white shadow-2xl">
        <h3 className="text-sm font-bold mb-3 uppercase tracking-wider text-red-400 flex items-center gap-2">
          🚨 High Risk Zones
        </h3>
        <div className="flex flex-col gap-3">
          {highRiskZones.map(zone => (
            <div key={zone.id} className="bg-white/5 p-2 rounded border border-white/10">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold truncate">{zone.name}</span>
                <span className={`text-[10px] px-1 rounded ${zone.riskScore > 70 ? 'bg-red-500' : 'bg-orange-500'}`}>
                  {Math.round(zone.riskScore)}% Risk
                </span>
              </div>
              <div className="text-[10px] text-gray-400 italic">
                {zone.forecast}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-black/40 backdrop-blur-md border border-white/10 p-2 rounded-lg text-[10px] text-gray-500 text-center">
        Simulation Time: {Math.floor(timeOfDay).toString().padStart(2, '0')}:{(Math.floor((timeOfDay % 1) * 60)).toString().padStart(2, '0')}
      </div>
    </div>
  );
}
