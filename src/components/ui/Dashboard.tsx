'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  CloudRain, 
  LayoutDashboard, 
  Map as MapIcon, 
  Settings, 
  Trash2, 
  TrendingUp,
  Zap
} from 'lucide-react';
import { useCityStore } from '../../store/useCityStore';
import { analyzeCity } from '../../lib/ai-engine';
import { useMemo } from 'react';

export function Dashboard() {
  const { zones, globalCleanliness, timeOfDay, score, isSimulating, toggleSimulation } = useCityStore();
  
  const { predictions, recommendations } = useMemo(() => analyzeCity(zones), [zones]);

  const formatTime = (time: number) => {
    const hours = Math.floor(time);
    const minutes = Math.floor((time % 1) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const criticalZones = zones.filter(z => z.dirtLevel > 70);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col p-6 text-white font-sans">
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="pointer-events-auto flex items-center gap-4 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10"
        >
          <div className="p-3 bg-blue-500/20 rounded-xl">
            <LayoutDashboard className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">SHIELD GATE</h1>
            <p className="text-xs text-white/50 uppercase tracking-widest">Smart Civic Sense Command</p>
          </div>
        </motion.div>

        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="pointer-events-auto flex items-center gap-6 bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10"
        >
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-2 text-blue-400 text-sm font-medium">
              <Clock className="w-4 h-4" />
              <span>{formatTime(timeOfDay)}</span>
            </div>
            <span className="text-[10px] text-white/40 uppercase">City Time</span>
          </div>
          
          <div className="w-px h-8 bg-white/10" />
          
          <div className="flex flex-col items-center">
            <div className="text-xl font-bold text-yellow-400">
              {score.toLocaleString()}
            </div>
            <span className="text-[10px] text-white/40 uppercase">Civic Score</span>
          </div>

          <button 
            onClick={toggleSimulation}
            className={`p-2 rounded-lg transition-colors ${isSimulating ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
          >
            <Activity className="w-5 h-5" />
          </button>
        </motion.div>
      </div>

      {/* Main Stats Left Panel */}
      <div className="mt-8 flex gap-6 flex-1 overflow-hidden">
        <motion.div 
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="pointer-events-auto flex flex-col gap-4 w-80"
        >
          {/* Global Cleanliness Card */}
          <div className="bg-black/40 backdrop-blur-md p-6 rounded-3xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <TrendingUp className="w-12 h-12" />
            </div>
            <h3 className="text-sm font-medium text-white/60 mb-1">Global Cleanliness</h3>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black">{Math.round(globalCleanliness)}%</span>
              <span className={`text-sm ${globalCleanliness > 80 ? 'text-green-400' : 'text-yellow-400'}`}>
                {globalCleanliness > 80 ? 'Excellent' : 'Stable'}
              </span>
            </div>
            <div className="mt-4 h-2 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                initial={{ width: 0 }}
                animate={{ width: `${globalCleanliness}%` }}
              />
            </div>
          </div>

          {/* AI Insights & Recommendations */}
          <div className="flex-1 bg-black/40 backdrop-blur-md p-6 rounded-3xl border border-white/10 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-yellow-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-white/80">AI Insights</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-4 custom-scrollbar">
              {recommendations.length > 0 ? (
                recommendations.map((rec) => (
                  <div key={rec.id} className="p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        rec.priority === 'HIGH' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {rec.priority}
                      </span>
                    </div>
                    <p className="text-xs text-white/70 leading-relaxed">{rec.description}</p>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white/30 text-center">
                  <CheckCircle className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-xs italic">All systems clear. City is thriving.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Alerts Center Bottom-Right */}
        <div className="flex-1" />
        
        <motion.div 
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="pointer-events-auto w-96 flex flex-col gap-4"
        >
          {/* Critical Zones Panel */}
          <div className="bg-black/40 backdrop-blur-md p-6 rounded-3xl border border-white/20">
             <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-red-400">Critical Alerts</h3>
              </div>
              <span className="text-xs bg-red-400 text-black px-2 py-0.5 rounded font-bold">
                {criticalZones.length}
              </span>
            </div>

            <div className="space-y-3">
              <AnimatePresence>
                {criticalZones.map((zone) => (
                  <motion.div 
                    key={zone.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-sm font-bold">{zone.name}</h4>
                      <p className="text-[10px] text-red-400/80 uppercase">Critical Dirt: {Math.round(zone.dirtLevel)}%</p>
                    </div>
                    <button 
                      onClick={() => useCityStore.getState().cleanZone(zone.id)}
                      className="p-2 bg-red-400 text-black rounded-lg hover:bg-white transition-colors pointer-events-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {criticalZones.length === 0 && (
                <p className="text-center text-xs text-white/30 italic py-4">No critical areas detected.</p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: MapIcon, label: 'Map View', color: 'blue' },
              { icon: Settings, label: 'Systems', color: 'purple' },
              { icon: Activity, label: 'Analytics', color: 'cyan' },
              { icon: CloudRain, label: 'Weather', color: 'indigo' }
            ].map((action, i) => (
              <button key={i} className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 hover:border-white/20 transition-all flex flex-col items-center gap-2 group">
                <action.icon className="w-5 h-5 text-white/40 group-hover:text-white transition-colors" />
                <span className="text-[10px] uppercase font-bold text-white/40 group-hover:text-white">{action.label}</span>
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
}
