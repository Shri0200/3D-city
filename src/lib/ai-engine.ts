import { Zone, useCityStore } from '../store/useCityStore';

export interface Prediction {
  zoneId: string;
  predictedDirtLevel: number;
  timeToCritical: number; // minutes
}

export interface Recommendation {
  id: string;
  type: 'CLEAN' | 'BIN_PLACEMENT' | 'SCHEDULE_CHANGE';
  zoneId: string;
  description: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

export const analyzeCity = (zones: Zone[]): { predictions: Prediction[]; recommendations: Recommendation[] } => {
  const predictions: Prediction[] = [];
  const recommendations: Recommendation[] = [];

  zones.forEach((zone) => {
    // Predictive logic: risk = dirtLevel * trafficLevel * timeFactor
    const growthRate = zone.trafficLevel * 0.5; // Estimated growth per "hour"
    const predictedIn2Hours = Math.min(100, zone.dirtLevel + growthRate * 2);
    
    if (predictedIn2Hours > 80) {
      predictions.push({
        zoneId: zone.id,
        predictedDirtLevel: predictedIn2Hours,
        timeToCritical: Math.max(0, (90 - zone.dirtLevel) / (growthRate || 1) * 60),
      });

      recommendations.push({
        id: `rec-${zone.id}-clean`,
        type: 'CLEAN',
        zoneId: zone.id,
        description: `Zone ${zone.name} is projected to reach critical dirt levels soon. Immediate cleaning recommended.`,
        priority: zone.dirtLevel > 70 ? 'HIGH' : 'MEDIUM',
      });
    }

    // Recommendation for bin placement
    if (zone.trafficLevel >= 4 && zone.dirtLevel > 50) {
      recommendations.push({
        id: `rec-${zone.id}-bin`,
        type: 'BIN_PLACEMENT',
        zoneId: zone.id,
        description: `High traffic detected in ${zone.name}. Consider placing more dustbins.`,
        priority: 'MEDIUM',
      });
    }
  });

  return { predictions, recommendations };
};

export const getCityCleanlinessTrend = () => {
  // Mock data for charts
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    cleanliness: 70 + Math.random() * 30,
    pollution: 10 + Math.random() * 40,
  }));
};
