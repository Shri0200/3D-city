import { Zone } from '../store/useCityStore';

export class CivicAI {
  /**
   * Local heuristic to predict dirt probability (fallback for Python engine)
   */
  static predictDirtProbability(zone: Zone, timeOfDay: number): number {
    const isPeakHour = (timeOfDay >= 8 && timeOfDay <= 10) || (timeOfDay >= 17 && timeOfDay <= 19);
    let baseProb = (zone.trafficLevel / 5) * 0.5 + (zone.populationDensity * 0.3);
    if (isPeakHour) baseProb *= 1.5;
    return Math.min(100, baseProb * 100);
  }

  /**
   * Local heuristic to estimate time until dirt levels become critical
   */
  static estimateTimeToDirty(zone: Zone): { moderate: number; critical: number } {
    const growthRate = (zone.trafficLevel || 1) * 0.5;
    const timeToModerate = (50 - zone.dirtLevel) / growthRate;
    const timeToCritical = (80 - zone.dirtLevel) / growthRate;
    return {
      moderate: Math.max(0, timeToModerate),
      critical: Math.max(0, timeToCritical)
    };
  }

  /**
   * Local heuristic for risk score
   */
  static calculateRiskScore(zone: Zone): number {
    const score = (zone.dirtLevel * 0.4) + (zone.dirtProbability * 0.3) + (zone.trafficLevel * 6);
    return Math.min(100, score);
  }

  /**
   * Local heuristic for forecast text
   */
  static generateForecast(zone: Zone, timeToCritical: number, prob: number): string {
    if (zone.dirtLevel > 80) return "CRITICAL: Immediate cleanup required";
    if (timeToCritical < 30) return "URGENT: Pollution spike imminent";
    if (prob > 70) return "High chance of waste accumulation";
    return "Status: Stable";
  }

  /**
   * Local dirt growth simulator
   */
  static getUpdatedDirtLevel(
    zone: Zone, 
    isPeakHour: boolean, 
    govSupport: boolean,
    hasAgent: boolean,
    hasDustbins: boolean
  ): number {
    if (hasAgent) return Math.max(0, zone.dirtLevel - 2);

    let growth = (zone.trafficLevel / 10) * (zone.populationDensity + 0.5);
    if (isPeakHour) growth *= 2;
    if (hasDustbins) growth *= 0.7;
    if (govSupport) growth *= 0.9;

    return Math.min(100, zone.dirtLevel + growth);
  }

  /**
   * Anomaly detection heuristic
   */
  static detectAnomaly(zone: Zone, prevLevel: number): { detected: boolean; message: string } {
    const delta = zone.dirtLevel - prevLevel;
    if (delta > 30) {
      return { 
        detected: true, 
        message: `🚨 ANOMALY: Sudden dirt spike in ${zone.name}!` 
      };
    }
    return { detected: false, message: "" };
  }
}
