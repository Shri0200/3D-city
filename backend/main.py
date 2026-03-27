import asyncio
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import json

# Corrected imports for running as a script or via uvicorn
from models import ZoneInput, PredictionOutput, ZoneState
from engine import CivicEngine
from websocket_manager import manager

app = FastAPI(title="Shield Gate Civic AI Engine")

# CORS Configuration
# Since we use allow_credentials=True, we MUST specify origins (no "*")
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI Engine
engine = CivicEngine()

# In-memory city state
city_state: Dict[str, ZoneState] = {}

@app.get("/")
async def root():
    return {"status": "online", "engine": "Shield Gate Civic AI v1.0"}

@app.post("/predict", response_model=PredictionOutput)
async def predict_zone(zone: ZoneInput):
    """
    Receives zone data and returns AI predictions.
    """
    prediction = engine.predict(zone)

    # Update state
    city_state[zone.zone_id] = ZoneState(
        **zone.dict(),
        last_updated=time.time(),
        predictions=prediction
    )

    return prediction

@app.get("/zones", response_model=List[ZoneState])
async def get_zones():
    """
    Returns the current state of all zones.
    """
    return list(city_state.values())

@app.websocket("/realtime")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# Background task to broadcast city state
async def broadcast_updates():
    while True:
        try:
            if city_state:
                updates = {
                    "timestamp": time.time(),
                    "zones": [z.dict() for z in city_state.values()]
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
    # Important: use "main:app" string for reload to work correctly
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)