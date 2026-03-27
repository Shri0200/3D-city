import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.linear_model import LogisticRegression
from datetime import datetime
from typing import List, Dict, Any
from models import ZoneInput, PredictionOutput

class CivicEngine:
    def __init__(self):
        # Initialize models (in a real app, these would be loaded from disk)
        self.dirt_model = RandomForestRegressor(n_estimators=10)
        self.anomaly_detector = IsolationForest(contamination=0.1)
        self.prob_model = LogisticRegression()
        
        # Training with synthetic data to "warm up" the models
        self._warm_up_models()
        
        # In-memory store for history (for anomaly detection and trends)
        self.history: Dict[str, List[Dict[str, Any]]] = {}

    def _warm_up_models(self):
        # Create synthetic training data
        # Features: [dirtLevel, trafficLevel, populationDensity, cleaningEfficiency]
        X = np.random.rand(100, 4)
        y_dirt = X[:, 0] * 1.2 + X[:, 1] * 0.5 - X[:, 3] * 0.3 + np.random.normal(0, 0.1, 100)
        y_prob = (y_dirt > 0.5).astype(int)
        
        self.dirt_model.fit(X, y_dirt)
        self.prob_model.fit(X, y_prob)
        self.anomaly_detector.fit(X)

    def predict(self, zone: ZoneInput) -> PredictionOutput:
        features = np.array([[
            zone.dirtLevel / 100.0, 
            zone.trafficLevel / 5.0, 
            zone.populationDensity, 
            zone.cleaningEfficiency
        ]])
        
        # 1. Dirt Prediction (next 10, 30, 60 mins)
        # Assuming growth logic similar to the frontend but modeled via regression
        base_prediction = self.dirt_model.predict(features)[0] * 100
        
        predicted_10 = min(100, zone.dirtLevel + (base_prediction * 0.16))
        predicted_30 = min(100, zone.dirtLevel + (base_prediction * 0.5))
        predicted_60 = min(100, zone.dirtLevel + base_prediction)
        
        # 2. Probability of dirt increase
        prob = self.prob_model.predict_proba(features)[0][1] * 100
        
        # 3. Time-to-critical (80%)
        growth_rate = (predicted_60 - zone.dirtLevel) / 60.0 # dirt per minute
        if growth_rate > 0:
            time_to_critical = (80 - zone.dirtLevel) / growth_rate
        else:
            time_to_critical = 999 # Stable
        
        # 4. Risk Score
        risk_score = (zone.dirtLevel * 0.4) + (zone.trafficLevel * 8) + (prob * 0.3)
        risk_score *= (1 - zone.cleaningEfficiency)
        risk_score = min(100, risk_score)
        
        # 5. Anomaly Detection
        is_anomaly = self.anomaly_detector.predict(features)[0] == -1
        
        # 6. Recommendations
        recs = self._generate_recommendations(zone, risk_score, prob, is_anomaly)
        
        # Store in history
        if zone.zone_id not in self.history:
            self.history[zone.zone_id] = []
        self.history[zone.zone_id].append({
            "timestamp": zone.timestamp,
            "dirtLevel": zone.dirtLevel
        })
        
        return PredictionOutput(
            zone_id=zone.zone_id,
            predicted_dirt_10min=round(predicted_10, 2),
            predicted_dirt_30min=round(predicted_30, 2),
            predicted_dirt_1hour=round(predicted_60, 2),
            probability=round(prob, 2),
            time_to_critical=round(max(0, time_to_critical), 2),
            risk_score=round(risk_score, 2),
            recommendations=recs,
            is_anomaly=is_anomaly
        )

    def _generate_recommendations(self, zone: ZoneInput, risk: float, prob: float, anomaly: bool) -> List[str]:
        recs = []
        if risk > 70:
            recs.append("CRITICAL: Deploy emergency cleaning agent")
        elif zone.dirtLevel > 50:
            recs.append("Schedule cleaning agent within next 30 mins")
            
        if prob > 80:
            recs.append("Increase persistent monitoring in this zone")
            
        if zone.trafficLevel >= 4 and zone.cleaningEfficiency < 0.5:
            recs.append("Install high-capacity smart dustbins")
            
        if anomaly:
            recs.append("🚨 INVESTIGATE: Unusual pollution spike detected")
            
        if not recs:
            recs.append("Maintain current cleaning schedule")
            
        return recs
