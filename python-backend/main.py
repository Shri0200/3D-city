import asyncio
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import json

from models import ZoneInput, PredictionOutput, ZoneState
from engine import CivicEngine
from websocket_manager import manager

app = FastAPI(title="Shield Gate Civic AI Engine")

# Permissive CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request: Request, call_next):
    # Only log predict requests to avoid flooding terminal
    if request.url.path == "/predict":
        print(f"[{time.strftime('%H:%M:%S')}] POST /predict")
    return await call_next(request)

# Initialize AI Engine
engine = CivicEngine()
city_state: Dict[str, ZoneState] = {}

@app.get("/")
async def root():
    return {"status": "online", "message": "Backend running on 8000"}

@app.post("/predict", response_model=PredictionOutput)
async def predict_zone(zone: ZoneInput):
    prediction = engine.predict(zone)
    city_state[zone.zone_id] = ZoneState(
        **zone.dict(),
        last_updated=time.time(),
        predictions=prediction
    )
    return prediction

@app.get("/zones", response_model=List[ZoneState])
async def get_zones():
    return list(city_state.values())

@app.websocket("/realtime")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print(f"WS Client connected: {websocket.client}")
    await manager.connect(websocket)
    try:
        while True:
            # Receive to keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WS Error: {e}")
        manager.disconnect(websocket)

async def broadcast_updates():
    while True:
        try:
            if city_state:
                # OPTIMIZATION: Send compact data to stay under WebSocket payload limits (64KB)
                # This is critical for 100+ zones
                compact_zones = []
                for z in city_state.values():
                    compact_zones.append({
                        "id": z.zone_id,
                        "d": z.dirtLevel,
                        "r": z.predictions.risk_score if z.predictions else 0,
                        "a": z.predictions.is_anomaly if z.predictions else False
                    })
                
                updates = {
                    "t": time.time(),
                    "z": compact_zones
                }
                await manager.broadcast(json.dumps(updates))
        except Exception as e:
            print(f"Broadcast error: {e}")
        await asyncio.sleep(2)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(broadcast_updates())

if __name__ == "__main__":
    import uvicorn
    # Bind to 0.0.0.0 and increase max_size just in case
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True, ws_max_size=1024*1024)
