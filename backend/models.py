from pydantic import BaseModel
from typing import List, Optional

class ZoneInput(BaseModel):
    zone_id: str
    zone_type: str
    dirtLevel: float
    trafficLevel: int
    populationDensity: float
    cleaningEfficiency: float
    timestamp: float

class PredictionOutput(BaseModel):
    zone_id: str
    predicted_dirt_10min: float
    predicted_dirt_30min: float
    predicted_dirt_1hour: float
    probability: float
    time_to_critical: float
    risk_score: float
    recommendations: List[str]
    is_anomaly: bool

class ZoneState(BaseModel):
    zone_id: str
    zone_type: str
    dirtLevel: float
    trafficLevel: int
    populationDensity: float
    cleaningEfficiency: float
    last_updated: float
    predictions: Optional[PredictionOutput] = None
